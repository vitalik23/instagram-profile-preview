import { ArrowLeft, ArrowRight, ImagePlus, Star, Trash2, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { putImage } from '../db'
import { compressImage } from '../image'
import { useActiveProfile, useStore } from '../store'
import { uid } from '../util'
import { FilePicker } from './FilePicker'
import { Img } from './Img'
import { Sheet } from './Sheet'

export function HighlightEditor({ highlightId, onClose }: { highlightId: string; onClose: () => void }) {
  const p = useActiveProfile()
  const h = p.highlights.find((x) => x.id === highlightId)
  const { updateHighlight, removeHighlight, moveHighlight } = useStore()
  const storiesInput = useRef<HTMLInputElement>(null)
  const coverInput = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  if (!h) return null

  const addStories = async (files: File[]) => {
    setBusy(true)
    try {
      const ids: string[] = []
      for (const f of files) {
        const id = uid()
        await putImage(id, await compressImage(f, 1920))
        ids.push(id)
      }
      const cur = useStore.getState().data.profiles.find((x) => x.id === p.id)?.highlights.find((x) => x.id === h.id)
      updateHighlight(h.id, { storyIds: [...(cur?.storyIds ?? []), ...ids] })
    } finally {
      setBusy(false)
    }
  }

  const setCover = async ([f]: File[]) => {
    const id = uid()
    await putImage(id, await compressImage(f, 480))
    updateHighlight(h.id, { coverId: id })
  }

  return (
    <Sheet title="Актуальне" onClose={onClose}>
      <label className="field">
        <span>Назва</span>
        <input value={h.title} maxLength={16} onChange={(e) => updateHighlight(h.id, { title: e.target.value })} />
      </label>

      <div className="row gap">
        <button className="btn" onClick={() => storiesInput.current?.click()} disabled={busy}>
          <ImagePlus size={18} /> {busy ? 'Додаю…' : 'Додати історії'}
        </button>
        <button className="btn" onClick={() => coverInput.current?.click()}>
          Обкладинка з галереї
        </button>
      </div>
      <FilePicker ref={storiesInput} multiple onFiles={addStories} />
      <FilePicker ref={coverInput} onFiles={setCover} />

      {h.coverId && (
        <div className="row gap center">
          <div className="hl-ring small">
            <Img id={h.coverId} className="hl-img" />
          </div>
          <button className="btn small" onClick={() => updateHighlight(h.id, { coverId: null })}>
            Прибрати обкладинку
          </button>
        </div>
      )}

      <p className="hint">Натисни ★, щоб зробити історію обкладинкою.</p>
      <div className="story-thumbs">
        {h.storyIds.map((sid, i) => (
          <div key={sid + i} className="story-thumb">
            <Img id={sid} className="fill" />
            <button
              className={`thumb-btn left ${h.coverId === sid ? 'on' : ''}`}
              onClick={() => updateHighlight(h.id, { coverId: sid })}
              aria-label="Обкладинка"
            >
              <Star size={14} />
            </button>
            <button
              className="thumb-btn right"
              onClick={() =>
                updateHighlight(h.id, {
                  storyIds: h.storyIds.filter((_, j) => j !== i),
                  coverId: h.coverId === sid ? null : h.coverId,
                })
              }
              aria-label="Видалити"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>

      <div className="row gap">
        <button className="btn" onClick={() => moveHighlight(h.id, -1)}>
          <ArrowLeft size={18} /> Лівіше
        </button>
        <button className="btn" onClick={() => moveHighlight(h.id, 1)}>
          Правіше <ArrowRight size={18} />
        </button>
      </div>
      <button
        className="btn danger"
        onClick={() => {
          if (confirm('Видалити це актуальне?')) {
            removeHighlight(h.id)
            onClose()
          }
        }}
      >
        <Trash2 size={18} /> Видалити актуальне
      </button>
    </Sheet>
  )
}
