import { Check, Copy, Plus, Trash2 } from 'lucide-react'
import { useStore } from '../store'
import { Avatar } from './Avatar'
import { Sheet } from './Sheet'

export function DraftsSheet({ onClose }: { onClose: () => void }) {
  const { data, switchDraft, createDraft, renameDraft, deleteDraft } = useStore()
  return (
    <Sheet title="Чернетки профілю" onClose={onClose}>
      <p className="hint">Кожна чернетка має свою сітку, опис і актуальне. Зручно порівнювати варіанти.</p>
      <div className="drafts">
        {data.profiles.map((p) => (
          <div key={p.id} className={`draft ${p.id === data.activeId ? 'active' : ''}`}>
            <button className="draft-main" onClick={() => switchDraft(p.id)}>
              <Avatar id={p.avatarId} size={40} />
              <div className="draft-text">
                <input
                  value={p.draftName}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => renameDraft(p.id, e.target.value)}
                />
                <small className="muted">
                  @{p.username} · {p.posts.length} фото
                </small>
              </div>
              {p.id === data.activeId && <Check size={20} />}
            </button>
            {data.profiles.length > 1 && (
              <button
                className="icon-btn"
                aria-label="Видалити"
                onClick={() => confirm(`Видалити «${p.draftName}»?`) && deleteDraft(p.id)}
              >
                <Trash2 size={18} />
              </button>
            )}
          </div>
        ))}
      </div>
      <div className="row gap">
        <button className="btn" onClick={() => createDraft(true)}>
          <Copy size={18} /> Копія поточної
        </button>
        <button className="btn" onClick={() => createDraft(false)}>
          <Plus size={18} /> Порожня
        </button>
      </div>
    </Sheet>
  )
}
