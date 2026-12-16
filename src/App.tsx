import { ChevronDown, Clapperboard, Grid3x3, Images, Layers, Menu, Plus, Repeat2, SquareUser } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { screenshot } from './backup'
import { DraftsSheet } from './components/DraftsSheet'
import { EditProfileSheet } from './components/EditProfileSheet'
import { FilePicker } from './components/FilePicker'
import { Grid } from './components/Grid'
import { HighlightEditor } from './components/HighlightEditor'
import { Highlights } from './components/Highlights'
import { PostEditor } from './components/PostEditor'
import { PostViewer } from './components/PostViewer'
import { PostComposer } from './components/PostComposer'
import { Sheet } from './components/Sheet'
import { ProfileHeader } from './components/ProfileHeader'
import { SettingsSheet } from './components/SettingsSheet'
import { StoryViewer } from './components/StoryViewer'
import { putImage } from './db'
import { compressImage } from './image'
import { useActiveProfile, useStore } from './store'
import { uid } from './util'

type Modal =
  | { kind: 'edit' }
  | { kind: 'drafts' }
  | { kind: 'settings' }
  | { kind: 'add' }
  | { kind: 'compose'; ids: string[]; carousel: boolean }
  | { kind: 'view'; id: string }
  | { kind: 'post'; id: string }
  | { kind: 'story'; id: string }
  | { kind: 'highlight'; id: string }
  | null

export default function App() {
  const ready = useStore((s) => s.ready)
  const theme = useStore((s) => s.data.theme)
  const p = useActiveProfile()
  const [modal, setModal] = useState<Modal>(null)
  const [progress, setProgress] = useState<string | null>(null)
  const postsInput = useRef<HTMLInputElement>(null)
  const carouselRef = useRef(false)
  const pickPhotos = (asCarousel: boolean) => {
    carouselRef.current = asCarousel
    setModal(null)
    postsInput.current?.click()
  }
  const capture = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme === 'dark' ? '#0b0b0e' : '#ffffff')
  }, [theme])

  const onAddPosts = async (files: File[]) => {
    const ids: string[] = []
    try {
      for (let i = 0; i < files.length; i++) {
        setProgress(`Обробка фото ${i + 1}/${files.length}…`)
        const id = uid()
        await putImage(id, await compressImage(files[i]))
        ids.push(id)
      }
    } catch (e) {
      alert('Не вдалося додати фото: ' + (e as Error).message)
    } finally {
      // Selected order = gallery order; the first picked photo ends up top-left.
      if (ids.length) setModal({ kind: 'compose', ids, carousel: carouselRef.current && ids.length > 1 })
      setProgress(null)
    }
  }

  const doScreenshot = async () => {
    setModal(null)
    if (!capture.current) return
    setProgress('Роблю скріншот…')
    await new Promise((r) => setTimeout(r, 350))
    try {
      await screenshot(capture.current)
    } catch (e) {
      alert((e as Error).message)
    } finally {
      setProgress(null)
    }
  }

  if (!ready) return <div className="loading" />

  return (
    <div className="app">
      <header className="topbar">
        <button className="icon-btn" onClick={() => setModal({ kind: 'add' })} aria-label="Додати фото">
          <Plus size={28} />
        </button>
        <button className="username" onClick={() => setModal({ kind: 'drafts' })}>
          {p.username} <ChevronDown size={18} />
        </button>
        <button className="icon-btn" onClick={() => setModal({ kind: 'settings' })} aria-label="Меню">
          <Menu size={28} />
        </button>
      </header>
      <FilePicker ref={postsInput} multiple onFiles={onAddPosts} />

      <div ref={capture} className="capture">
        <ProfileHeader onEdit={() => setModal({ kind: 'edit' })} onShare={doScreenshot} />
        <Highlights onOpen={(id, edit) => setModal({ kind: edit ? 'highlight' : 'story', id })} />
        <nav className="tabs">
          <span className="on">
            <Grid3x3 size={26} />
          </span>
          <span>
            <Clapperboard size={26} />
          </span>
          <span>
            <Repeat2 size={26} />
          </span>
          <span>
            <SquareUser size={26} />
          </span>
        </nav>
        <Grid onOpen={(id) => setModal({ kind: 'view', id })} onAdd={() => setModal({ kind: 'add' })} />
      </div>
      {p.posts.length > 0 && <p className="hint footer-hint">Утримуй фото, щоб перетягнути. Тапни, щоб відкрити.</p>}

      {modal?.kind === 'edit' && <EditProfileSheet onClose={() => setModal(null)} />}
      {modal?.kind === 'drafts' && <DraftsSheet onClose={() => setModal(null)} />}
      {modal?.kind === 'settings' && <SettingsSheet onClose={() => setModal(null)} onScreenshot={doScreenshot} />}
      {modal?.kind === 'add' && (
        <Sheet title="Додати" onClose={() => setModal(null)}>
          <button className="btn big" onClick={() => pickPhotos(true)}>
            <Layers size={20} /> Один пост з кількох фото
          </button>
          <button className="btn big" onClick={() => pickPhotos(false)}>
            <Images size={20} /> Кожне фото окремим постом
          </button>
          <p className="hint">Фото йдуть у тому порядку, в якому ти їх вибрав. Порядок у пості можна змінити потім.</p>
        </Sheet>
      )}
      {modal?.kind === 'compose' && (
        <PostComposer ids={modal.ids} carousel={modal.carousel} onClose={() => setModal(null)} />
      )}
      {modal?.kind === 'view' && (
        <PostViewer postId={modal.id} onClose={() => setModal(null)} onEdit={() => setModal({ kind: 'post', id: modal.id })} />
      )}
      {modal?.kind === 'post' && <PostEditor postId={modal.id} onClose={() => setModal(null)} />}
      {modal?.kind === 'highlight' && <HighlightEditor highlightId={modal.id} onClose={() => setModal(null)} />}
      {modal?.kind === 'story' && (
        <StoryViewer
          highlightId={modal.id}
          onClose={() => setModal(null)}
          onEdit={() => setModal({ kind: 'highlight', id: modal.id })}
        />
      )}
      {progress && <div className="toast">{progress}</div>}
    </div>
  )
}
