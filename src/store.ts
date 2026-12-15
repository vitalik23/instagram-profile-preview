import { create } from 'zustand'
import { gcImages, loadData, saveData } from './db'
import type { AppData, Aspect, Highlight, Post, Profile, Theme } from './types'
import { uid } from './util'

export function newProfile(draftName = 'Чернетка 1'): Profile {
  return {
    id: uid(),
    draftName,
    username: 'your_username',
    displayName: "Ваше ім'я",
    avatarId: null,
    hasStory: false,
    bio: 'Опис профілю ✨\nДругий рядок',
    link: '',
    postsOverride: '',
    followers: '0',
    following: '0',
    highlights: [],
    posts: [],
  }
}

function defaultData(): AppData {
  const p = newProfile()
  return { version: 1, profiles: [p], activeId: p.id, theme: 'dark', aspect: '4:5' }
}

export function usedImageIds(d: AppData) {
  const s = new Set<string>()
  for (const p of d.profiles) {
    if (p.avatarId) s.add(p.avatarId)
    for (const post of p.posts) {
      s.add(post.imageId)
      post.extraIds?.forEach((i) => s.add(i))
    }
    for (const h of p.highlights) {
      if (h.coverId) s.add(h.coverId)
      h.storyIds.forEach((i) => s.add(i))
    }
  }
  return s
}

export function isValidData(d: unknown): d is AppData {
  const x = d as AppData
  return !!x && Array.isArray(x.profiles) && x.profiles.length > 0 && typeof x.activeId === 'string'
}

interface Store {
  ready: boolean
  data: AppData
  init: () => Promise<void>
  replaceData: (d: AppData) => Promise<void>
  setTheme: (t: Theme) => void
  setAspect: (a: Aspect) => void
  updateProfile: (patch: Partial<Profile>) => void
  addPosts: (imageIds: string[], asCarousel?: boolean) => void
  updatePost: (id: string, patch: Partial<Post>) => void
  removePost: (id: string) => void
  movePost: (fromId: string, toId: string) => void
  addHighlight: (h: Highlight) => void
  updateHighlight: (id: string, patch: Partial<Highlight>) => void
  removeHighlight: (id: string) => void
  moveHighlight: (id: string, dir: -1 | 1) => void
  switchDraft: (id: string) => void
  createDraft: (copyFromActive: boolean) => void
  renameDraft: (id: string, name: string) => void
  deleteDraft: (id: string) => void
}

export const useStore = create<Store>((set) => {
  const setData = (fn: (d: AppData) => AppData) => set((s) => ({ data: fn(s.data) }))
  const setProfile = (fn: (p: Profile) => Profile) =>
    setData((d) => ({ ...d, profiles: d.profiles.map((p) => (p.id === d.activeId ? fn(p) : p)) }))

  return {
    ready: false,
    data: defaultData(),
    async init() {
      try {
        const d = await loadData()
        if (isValidData(d)) {
          set({ data: d })
          gcImages(usedImageIds(d)).catch(() => {})
        }
      } catch (e) {
        console.error(e)
      }
      set({ ready: true })
    },
    async replaceData(d) {
      set({ data: d })
      await saveData(d)
      await gcImages(usedImageIds(d))
    },
    setTheme: (theme) => setData((d) => ({ ...d, theme })),
    setAspect: (aspect) => setData((d) => ({ ...d, aspect })),
    updateProfile: (patch) => setProfile((p) => ({ ...p, ...patch })),
    addPosts: (imageIds, asCarousel = false) =>
      setProfile((p) => {
        const mk = (imageId: string, extraIds: string[] = []): Post => ({
          id: uid(),
          imageId,
          extraIds,
          pinned: false,
          reel: false,
          views: '',
          posX: 50,
          posY: 50,
          zoom: 1,
        })
        const fresh = asCarousel ? [mk(imageIds[0], imageIds.slice(1))] : imageIds.map((i) => mk(i))
        return { ...p, posts: [...fresh, ...p.posts] }
      }),
    updatePost: (id, patch) =>
      setProfile((p) => ({ ...p, posts: p.posts.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
    removePost: (id) => setProfile((p) => ({ ...p, posts: p.posts.filter((x) => x.id !== id) })),
    movePost: (fromId, toId) =>
      setProfile((p) => {
        const posts = [...p.posts]
        const from = posts.findIndex((x) => x.id === fromId)
        const to = posts.findIndex((x) => x.id === toId)
        if (from < 0 || to < 0) return p
        const [m] = posts.splice(from, 1)
        posts.splice(to, 0, m)
        return { ...p, posts }
      }),
    addHighlight: (h) => setProfile((p) => ({ ...p, highlights: [...p.highlights, h] })),
    updateHighlight: (id, patch) =>
      setProfile((p) => ({
        ...p,
        highlights: p.highlights.map((h) => (h.id === id ? { ...h, ...patch } : h)),
      })),
    removeHighlight: (id) => setProfile((p) => ({ ...p, highlights: p.highlights.filter((h) => h.id !== id) })),
    moveHighlight: (id, dir) =>
      setProfile((p) => {
        const hs = [...p.highlights]
        const i = hs.findIndex((h) => h.id === id)
        const j = i + dir
        if (i < 0 || j < 0 || j >= hs.length) return p
        ;[hs[i], hs[j]] = [hs[j], hs[i]]
        return { ...p, highlights: hs }
      }),
    switchDraft: (id) => setData((d) => ({ ...d, activeId: id })),
    createDraft: (copy) =>
      setData((d) => {
        const active = d.profiles.find((p) => p.id === d.activeId)!
        const name = `Чернетка ${d.profiles.length + 1}`
        const p: Profile = copy
          ? {
              ...structuredClone(active),
              id: uid(),
              draftName: `${active.draftName} (копія)`,
            }
          : { ...newProfile(name) }
        return { ...d, profiles: [...d.profiles, p], activeId: p.id }
      }),
    renameDraft: (id, name) =>
      setData((d) => ({ ...d, profiles: d.profiles.map((p) => (p.id === id ? { ...p, draftName: name } : p)) })),
    deleteDraft: (id) =>
      setData((d) => {
        if (d.profiles.length <= 1) return d
        const profiles = d.profiles.filter((p) => p.id !== id)
        return { ...d, profiles, activeId: d.activeId === id ? profiles[0].id : d.activeId }
      }),
  }
})

export const useActiveProfile = () =>
  useStore((s) => s.data.profiles.find((p) => p.id === s.data.activeId) ?? s.data.profiles[0])

// Persist every change (debounced) once the stored data has been loaded.
let timer: ReturnType<typeof setTimeout> | undefined
useStore.subscribe((s, prev) => {
  if (!s.ready || s.data === prev.data) return
  clearTimeout(timer)
  timer = setTimeout(() => saveData(useStore.getState().data).catch(console.error), 250)
})
