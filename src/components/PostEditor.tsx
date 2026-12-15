import { RefreshCw, Trash2 } from 'lucide-react'
import { useRef } from 'react'
import { putImage } from '../db'
import { compressImage } from '../image'
import { useActiveProfile, useStore } from '../store'
import { uid } from '../util'
import { FilePicker } from './FilePicker'
import { Img } from './Img'
import { Sheet } from './Sheet'

export function PostEditor({ postId, onClose }: { postId: string; onClose: () => void }) {
  const p = useActiveProfile()
  const aspect = useStore((s) => s.data.aspect)
  const { updatePost, removePost } = useStore()
  const input = useRef<HTMLInputElement>(null)
  const post = p.posts.find((x) => x.id === postId)
  if (!post) return null
  const up = (patch: Parameters<typeof updatePost>[1]) => updatePost(post.id, patch)

  return (
    <Sheet title="Публікація" onClose={onClose}>
      <div className={`crop-preview ${aspect === '4:5' ? 'r45' : 'r11'}`}>
        <Img
          id={post.imageId}
          className="tile-img"
          style={{
            objectPosition: `${post.posX}% ${post.posY}%`,
            transform: `scale(${post.zoom})`,
            transformOrigin: `${post.posX}% ${post.posY}%`,
          }}
        />
      </div>
      <p className="hint">Так фото виглядатиме в сітці ({aspect}). Підлаштуй кадрування:</p>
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
          <RefreshCw size={18} /> Замінити фото
        </button>
        <button
          className="btn danger"
          onClick={() => {
            removePost(post.id)
            onClose()
          }}
        >
          <Trash2 size={18} /> Видалити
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
