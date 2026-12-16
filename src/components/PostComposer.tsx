import { ArrowLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import { defaultFraming, frameFor } from '../frame'
import { useStore } from '../store'
import type { Framing } from '../types'
import { FramingEditor } from './FramingEditor'

/** "New post" screen shown after photos are picked. */
export function PostComposer({ ids, carousel, onClose }: { ids: string[]; carousel: boolean; onClose: () => void }) {
  const addPosts = useStore((s) => s.addPosts)
  const [framing, setFraming] = useState<Framing>(defaultFraming)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    frameFor('original', ids[0]).then((frame) => setFraming((f) => ({ ...f, frame })))
  }, [ids])

  const done = async () => {
    setBusy(true)
    if (carousel) {
      addPosts([{ ids, framing }])
    } else {
      // Separate posts: same settings, but "original" follows each photo's own shape.
      const items = []
      for (const id of [...ids].reverse()) {
        const frame = framing.ratioKey === 'original' ? await frameFor('original', id) : framing.frame
        items.push({ ids: [id], framing: { ...framing, frame, focus: { [id]: framing.focus[id] ?? [50, 50] } } })
      }
      addPosts(items)
    }
    onClose()
  }

  return (
    <div className="post-view">
      <header className="topbar">
        <button className="icon-btn" onClick={onClose} aria-label="Скасувати">
          <ArrowLeft size={26} />
        </button>
        <b>{carousel ? `Новий пост · ${ids.length} фото` : `Нові пости · ${ids.length}`}</b>
        <button className="text-btn" onClick={done} disabled={busy}>
          Готово
        </button>
      </header>
      <div className="composer">
        <FramingEditor ids={ids} framing={framing} onChange={setFraming} />
      </div>
    </div>
  )
}
