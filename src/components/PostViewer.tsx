import { ArrowLeft, Bookmark, Heart, MessageCircle, Pencil, Send } from 'lucide-react'
import { useEffect } from 'react'
import { useActiveProfile } from '../store'
import { Avatar } from './Avatar'
import { Carousel } from './Carousel'

export function PostViewer({ postId, onClose, onEdit }: { postId: string; onClose: () => void; onEdit: () => void }) {
  const p = useActiveProfile()
  const post = p.posts.find((x) => x.id === postId)
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])
  if (!post) return null
  const ids = [post.imageId, ...(post.extraIds ?? [])]
  return (
    <div className="post-view">
      <header className="topbar">
        <button className="icon-btn" onClick={onClose} aria-label="Назад">
          <ArrowLeft size={26} />
        </button>
        <b>Публікація</b>
        <button className="icon-btn" onClick={onEdit} aria-label="Редагувати">
          <Pencil size={22} />
        </button>
      </header>
      <div className="post-author">
        <Avatar id={p.avatarId} size={32} ring={p.hasStory} />
        <b>{p.username}</b>
      </div>
      <Carousel ids={ids} />
      <div className="post-actions">
        <Heart size={24} />
        <MessageCircle size={24} />
        <Send size={24} />
        <div className="spacer" />
        <Bookmark size={24} />
      </div>
      {ids.length > 1 && <p className="hint post-hint">Гортай фото вліво-вправо.</p>}
    </div>
  )
}
