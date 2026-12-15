import { createStore, del, get, keys, set } from 'idb-keyval'
import type { AppData } from './types'

const imageStore = createStore('grid-preview-images', 'images')
const stateStore = createStore('grid-preview-state', 'state')

const urlCache = new Map<string, string>()
const pending = new Map<string, Promise<string | null>>()

export async function putImage(id: string, blob: Blob) {
  await set(id, blob, imageStore)
}

export function getImage(id: string) {
  return get<Blob>(id, imageStore)
}

export function cachedUrl(id: string) {
  return urlCache.get(id) ?? null
}

export function imageUrl(id: string): Promise<string | null> {
  const c = urlCache.get(id)
  if (c) return Promise.resolve(c)
  let p = pending.get(id)
  if (!p) {
    p = getImage(id).then((b) => {
      pending.delete(id)
      if (!b) return null
      const u = URL.createObjectURL(b)
      urlCache.set(id, u)
      return u
    })
    pending.set(id, p)
  }
  return p
}

/** Remove photos that no draft references any more. */
export async function gcImages(used: Set<string>) {
  const all = (await keys(imageStore)) as string[]
  for (const k of all) {
    if (used.has(k)) continue
    await del(k, imageStore)
    const u = urlCache.get(k)
    if (u) {
      URL.revokeObjectURL(u)
      urlCache.delete(k)
    }
  }
}

export function loadData() {
  return get<AppData>('app', stateStore)
}

export function saveData(d: AppData) {
  return set('app', d, stateStore)
}
