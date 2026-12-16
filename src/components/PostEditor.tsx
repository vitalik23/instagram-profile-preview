import { ArrowLeft, ArrowRight, ImagePlus, RefreshCw, Star, Trash2, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { putImage } from '../db'
import { compressImage } from '../image'
import { useActiveProfile, useStore } from '../store'
import { uid } from '../util'
import { FilePicker } from './FilePicker'
import { Img } from './Img'
import { GridThumb } from './GridThumb'
import { Sheet } from './Sheet'
import { FramingEditor } from './FramingEditor'
import { useFraming } from '../useFraming'

export function PostEditor({ postId, onClose }: { postId: string; onClose: () => void }) {
  const p = useActiveProfile()
  const aspect = useStore((s) => s.data.aspect)
  const { updatePost, removePost } = useStore()
  const input = useRef<HTMLInputElement>(null)
  const addInput = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const post = p.posts.find((x) => x.id === postId)
  const framing = useFraming(post)
  if (!post) return null
  const up = (patch: Parameters<typeof updatePost>[1]) => updatePost(post.id, patch)
  const slides = [post.imageId, ...(post.extraIds ?? [])]
  const setSlides = (ids: string[]) => {
    const coverChanged = ids[0] !== post.imageId
    up({ imageId: ids[0], extraIds: ids.slice(1), ...(coverChanged ? { posX: 50, posY: 50, zoom: 1 } : {}) })
  }
  const move = (i: number, d: number) => {
    const j = i + d
    if (j < 0 || j >= slides.length) return
    const next = [...slides]
    ;[next[i], next[j]] = [next[j], next[i]]
    setSlides(next)
  }
  const addSlides = async (files: File[]) => {
    setBusy(true)
    try {
      const ids: string[] = []
      for (const f of files) {
        const id = uid()
        await putImage(id, await compressImage(f))
        ids.push(id)
      }
      const cur = useStore.getState().data.profiles.find((x) => x.id === p.id)?.posts.find((x) => x.id === post.id)
      updatePost(post.id, { extraIds: [...(cur?.extraIds ?? []), ...ids] })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Sheet title="Редагувати пост" onClose={onClose}>
      <h3>Формат поста</h3>
      <FramingEditor ids={slides} framing={framing} onChange={(f) => up({ framing: f })} />
      <h3>Мініатюра в сітці</h3>
      <div className={`crop-preview ${aspect === '4:5' ? 'r45' : 'r11'}`}>
        <GridThumb post={post} />
      </div>
      <p className="hint">Так пост виглядатиме в сітці профілю ({aspect}).{framing.fit === 'contain' ? ' Для постів з полями повзунки нижче не діють.' : ''}</p>
      <label className="field">
        <span>По горизонталі</span>
        <input type="range" min={0} max={100} value={post.posX} onChange={(e) => up({ posX: +e.target.value })} />
      </label>
      <label className="field">
        <span>По вертикалі</span>
        <input type="range" min={0} max={100} value={post.posY} onChange={(e) => up({ posY: +e.target.value })} />
      </label>
      <label className="field">
        <span>Масштаб</span>
        <input type="range" min={1} max={3} step={0.05} value={post.zoom} onChange={(e) => up({ zoom: +e.target.value })} />
      </label>
      <button className="btn small" onClick={() => up({ posX: 50, posY: 50, zoom: 1 })}>
        Скинути кадрування
      </button>

      <h3>Фото в пості ({slides.length})</h3>
      <p className="hint">Перше фото показується в сітці. ★ робить фото першим, стрілки міняють порядок.</p>
      <div className="slides">
        {slides.map((sid, i) => (
          <div key={sid + i} className="slide-thumb">
            <Img id={sid} className="fill" />
            <span className="slide-num">{i + 1}</span>
            {i > 0 && (
              <button className="thumb-btn left" onClick={() => setSlides([sid, ...slides.filter((_, j) => j !== i)])} aria-label="Зробити першим">
                <Star size={14} />
              </button>
            )}
            {slides.length > 1 && (
              <button className="thumb-btn right" onClick={() => setSlides(slides.filter((_, j) => j !== i))} aria-label="Прибрати фото">
                <X size={14} />
              </button>
            )}
            <div className="slide-move">
              <button onClick={() => move(i, -1)} disabled={i === 0} aria-label="Лівіше">
                <ArrowLeft size={14} />
              </button>
              <button onClick={() => move(i, 1)} disabled={i === slides.length - 1} aria-label="Правіше">
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
      <button className="btn" onClick={() => addInput.current?.click()} disabled={busy || slides.length >= 20}>
        <ImagePlus size={18} /> {busy ? 'Додаю…' : 'Додати фото в пост'}
      </button>
      <FilePicker ref={addInput} multiple onFiles={addSlides} />

      <label className="switch">
        <input type="checkbox" checked={post.pinned} onChange={(e) => up({ pinned: e.target.checked })} />
        <span>Закріплено</span>
      </label>
      <label className="switch">
        <input type="checkbox" checked={post.reel} onChange={(e) => up({ reel: e.target.checked })} />
        <span>Це відео (значок)</span>
      </label>
      <label className="field">
        <span>Перегляди (необов'язково)</span>
        <input inputMode="text" value={post.views} placeholder="напр. 1 736" onChange={(e) => up({ views: e.target.value })} />
      </label>

      <div className="row gap">
        <button className="btn" onClick={() => input.current?.click()}>
          <RefreshCw size={18} /> Замінити перше
        </button>
        <button
          className="btn danger"
          onClick={() => {
            removePost(post.id)
            onClose()
          }}
        >
          <Trash2 size={18} /> Видалити пост
        </button>
      </div>
      <FilePicker
        ref={input}
        onFiles={async ([f]) => {
          const id = uid()
          await putImage(id, await compressImage(f))
          up({ imageId: id, posX: 50, posY: 50, zoom: 1 })
        }}
      />
    </Sheet>
  )
}
