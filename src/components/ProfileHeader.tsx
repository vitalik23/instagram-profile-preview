import { Link2, Plus } from 'lucide-react'
import { useRef } from 'react'
import { putImage } from '../db'
import { compressImage } from '../image'
import { useActiveProfile, useStore } from '../store'
import { uid } from '../util'
import { Avatar } from './Avatar'
import { FilePicker } from './FilePicker'

function BioText({ text }: { text: string }) {
  const parts = text.split(/([#@][\p{L}\p{N}_.]+)/u)
  return (
    <div className="bio">
      {parts.map((p, i) => (/^[#@]/.test(p) ? <span key={i} className="tag">{p}</span> : p))}
    </div>
  )
}

export function ProfileHeader({ onEdit, onShare }: { onEdit: () => void; onShare: () => void }) {
  const p = useActiveProfile()
  const updateProfile = useStore((s) => s.updateProfile)
  const input = useRef<HTMLInputElement>(null)
  const postsCount = p.postsOverride.trim() || String(p.posts.length)

  const setAvatar = async ([f]: File[]) => {
    const id = uid()
    await putImage(id, await compressImage(f, 640))
    updateProfile({ avatarId: id })
  }

  return (
    <section className="profile-head">
      <div className="profile-top">
        <button className="avatar-btn" onClick={() => input.current?.click()} aria-label="Змінити аватар">
          <Avatar id={p.avatarId} size={86} ring={p.hasStory} />
          <span className="avatar-plus">
            <Plus size={14} strokeWidth={3} />
          </span>
        </button>
        <FilePicker ref={input} onFiles={setAvatar} />
        <div className="profile-right">
          <div className="display-name">{p.displayName}</div>
          <div className="stats">
            <div>
              <b>{postsCount}</b>
              <span>публікації</span>
            </div>
            <div>
              <b>{p.followers}</b>
              <span>підписники</span>
            </div>
            <div>
              <b>{p.following}</b>
              <span>стежить</span>
            </div>
          </div>
        </div>
      </div>
      {p.bio && <BioText text={p.bio} />}
      {p.link && (
        <div className="link">
          <Link2 size={16} /> {p.link.replace(/^https?:\/\//, '')}
        </div>
      )}
      <div className="actions">
        <button className="btn" onClick={onEdit}>
          Редагувати профіль
        </button>
        <button className="btn" onClick={onShare}>
          Скріншот профілю
        </button>
      </div>
    </section>
  )
}
