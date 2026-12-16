import { ArrowLeft, Bookmark, Heart, MessageCircle, MoreHorizontal, Pencil, Pin, Send, Trash2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useActiveProfile, useStore } from '../store'
import { useFraming } from '../useFraming'
import { Avatar } from './Avatar'
import { Carousel } from './Carousel'
import { Sheet } from './Sheet'

export function PostViewer({ postId, onClose, onEdit }: { postId: string; onClose: () => void; onEdit: () => void }) {
  const p = useActiveProfile()
  const { updatePost, removePost } = useStore()
  const post = p.posts.find((x) => x.id === postId)
  const framing = useFraming(post)
  const [idx, setIdx] = useState(0)
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])
  useEffect(() => {
    if (!post) onClose()
  }, [post, onClose])
  if (!post) return null

  const ids = [post.imageId, ...(post.extraIds ?? [])]
  const cur = Math.min(idx, ids.length - 1)

  const deletePhoto = () => {
    const next = ids.filter((_, i) => i !== cur)
    const coverChanged = cur === 0
    updatePost(post.id, {
      imageId: next[0],
      extraIds: next.slice(1),
      ...(coverChanged ? { posX: 50, posY: 50, zoom: 1 } : {}),
    })
    setIdx(Math.max(0, cur - (cur === ids.length - 1 ? 1 : 0)))
    setMenu(false)
  }
  const deletePost = () => {
    if (!confirm('Видалити цей пост?')) return
    setMenu(false)
    removePost(post.id)
    onClose()
  }

  return (
    <div className="post-view">
      <header className="topbar">
        <button className="icon-btn" onClick={onClose} aria-label="Назад">
          <ArrowLeft size={26} />
        </button>
        <b>Публікація</b>
        <span style={{ width: 38 }} />
      </header>
      <div className="post-author">
        <Avatar id={p.avatarId} size={32} ring={p.hasStory} />
        <b>{p.username}</b>
        <div className="spacer" />
        <button className="icon-btn" onClick={() => setMenu(true)} aria-label="Дії з постом">
          <MoreHorizontal size={24} />
        </button>
      </div>
      <Carousel ids={ids} framing={framing} index={cur} onIndex={setIdx} />
      <div className={`post-actions ${ids.length > 1 ? 'with-dots' : ''}`}>
        <Heart size={24} />
        <MessageCircle size={24} />
        <Send size={24} />
        <div className="spacer" />
        <Bookmark size={24} />
      </div>

      {menu && (
        <Sheet title="Дії з постом" onClose={() => setMenu(false)}>
          <div className="menu">
            <button
              onClick={() => {
                setMenu(false)
                onEdit()
              }}
            >
              <Pencil size={20} /> Редагувати
            </button>
            <button
              onClick={() => {
                updatePost(post.id, { pinned: !post.pinned })
                setMenu(false)
              }}
            >
              <Pin size={20} /> {post.pinned ? 'Відкріпити' : 'Закріпити в профілі'}
            </button>
            {ids.length > 1 && (
              <button className="danger" onClick={deletePhoto}>
                <X size={20} /> Видалити це фото ({cur + 1} з {ids.length})
              </button>
            )}
            <button className="danger" onClick={deletePost}>
              <Trash2 size={20} /> Видалити пост
            </button>
          </div>
        </Sheet>
      )}
    </div>
  )
}
