import { Plus } from 'lucide-react'
import { useActiveProfile, useStore } from '../store'
import { uid } from '../util'
import { Img } from './Img'

export function Highlights({ onOpen }: { onOpen: (id: string, edit: boolean) => void }) {
  const p = useActiveProfile()
  const addHighlight = useStore((s) => s.addHighlight)
  return (
    <div className="highlights">
      {p.highlights.map((h) => (
        <button key={h.id} className="hl" onClick={() => onOpen(h.id, h.storyIds.length === 0)}>
          <div className="hl-ring">
            <Img id={h.coverId ?? h.storyIds[0] ?? null} className="hl-img" />
          </div>
          <span>{h.title || ' '}</span>
        </button>
      ))}
      <button
        className="hl"
        onClick={() => {
          const id = uid()
          addHighlight({ id, title: 'Актуальне', coverId: null, storyIds: [] })
          onOpen(id, true)
        }}
      >
        <div className="hl-ring hl-new">
          <Plus size={28} strokeWidth={1.5} />
        </div>
        <span>Нове</span>
      </button>
    </div>
  )
}
