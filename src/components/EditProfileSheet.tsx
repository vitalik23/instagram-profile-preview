import { useRef } from 'react'
import { putImage } from '../db'
import { compressImage } from '../image'
import { useActiveProfile, useStore } from '../store'
import { uid } from '../util'
import { Avatar } from './Avatar'
import { FilePicker } from './FilePicker'
import { Sheet } from './Sheet'

export function EditProfileSheet({ onClose }: { onClose: () => void }) {
  const p = useActiveProfile()
  const updateProfile = useStore((s) => s.updateProfile)
  const input = useRef<HTMLInputElement>(null)

  const text = (key: 'username' | 'displayName' | 'link' | 'followers' | 'following' | 'postsOverride', label: string, placeholder = '') => (
    <label className="field">
      <span>{label}</span>
      <input value={p[key]} placeholder={placeholder} onChange={(e) => updateProfile({ [key]: e.target.value })} />
    </label>
  )

  return (
    <Sheet title="Редагувати профіль" onClose={onClose}>
      <div className="center col">
        <Avatar id={p.avatarId} size={86} ring={p.hasStory} />
        <div className="row gap">
          <button className="btn small" onClick={() => input.current?.click()}>
            Змінити фото
          </button>
          {p.avatarId && (
            <button className="btn small" onClick={() => updateProfile({ avatarId: null })}>
              Прибрати
            </button>
          )}
        </div>
      </div>
      <FilePicker
        ref={input}
        onFiles={async ([f]) => {
          const id = uid()
          await putImage(id, await compressImage(f, 640))
          updateProfile({ avatarId: id })
        }}
      />
      <label className="switch">
        <input type="checkbox" checked={p.hasStory} onChange={(e) => updateProfile({ hasStory: e.target.checked })} />
        <span>Кільце історії навколо аватара</span>
      </label>
      {text('username', 'Нікнейм')}
      {text('displayName', "Ім'я")}
      <label className="field">
        <span>Опис</span>
        <textarea rows={4} value={p.bio} maxLength={150} onChange={(e) => updateProfile({ bio: e.target.value })} />
        <small className="hint">{p.bio.length}/150</small>
      </label>
      {text('link', 'Посилання', 'example.com')}
      <div className="row gap three">
        {text('postsOverride', 'Публікації', String(p.posts.length))}
        {text('followers', 'Підписники')}
        {text('following', 'Стежить')}
      </div>
      <p className="hint">Публікації рахуються автоматично, якщо поле порожнє.</p>
    </Sheet>
  )
}
