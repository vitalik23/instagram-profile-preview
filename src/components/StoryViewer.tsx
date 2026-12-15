import { Pencil, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useActiveProfile } from '../store'
import { Avatar } from './Avatar'
import { Img } from './Img'

const DURATION = 5000

export function StoryViewer({ highlightId, onClose, onEdit }: { highlightId: string; onClose: () => void; onEdit: () => void }) {
  const p = useActiveProfile()
  const h = p.highlights.find((x) => x.id === highlightId)
  const stories = h?.storyIds ?? []
  const [idx, setIdx] = useState(0)
  const [progress, setProgress] = useState(0)
  const paused = useRef(false)
  const pressAt = useRef(0)

  const go = useCallback(
    (d: 1 | -1) => {
      setIdx((i) => {
        const n = i + d
        if (n >= stories.length) {
          onClose()
          return i
        }
        return Math.max(0, n)
      })
    },
    [stories.length, onClose],
  )

  useEffect(() => {
    if (!stories.length) return
    let raf = 0
    let last = performance.now()
    let prog = 0
    setProgress(0)
    const tick = (t: number) => {
      const dt = t - last
      last = t
      if (!paused.current) {
        prog += dt / DURATION
        if (prog >= 1) {
          go(1)
          return
        }
        setProgress(prog)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [idx, stories.length, go])

  if (!h) return null
  return (
    <div className="story">
      <div className="story-bars">
        {stories.map((s, i) => (
          <div key={s + i} className="story-bar">
            <div style={{ width: `${i < idx ? 100 : i === idx ? progress * 100 : 0}%` }} />
          </div>
        ))}
      </div>
      <div className="story-head">
        <Avatar id={p.avatarId} size={32} />
        <b>{p.username}</b>
        <span className="muted">{h.title}</span>
        <div className="spacer" />
        <button className="icon-btn" onClick={onEdit} aria-label="Редагувати">
          <Pencil size={22} />
        </button>
        <button className="icon-btn" onClick={onClose} aria-label="Закрити">
          <X size={26} />
        </button>
      </div>
      <div
        className="story-media"
        onPointerDown={() => {
          paused.current = true
          pressAt.current = Date.now()
        }}
        onPointerUp={(e) => {
          paused.current = false
          if (Date.now() - pressAt.current > 300) return
          const x = e.clientX / window.innerWidth
          go(x < 0.33 ? -1 : 1)
        }}
        onPointerCancel={() => (paused.current = false)}
        onContextMenu={(e) => e.preventDefault()}
      >
        {stories[idx] && <Img id={stories[idx]} className="story-img" />}
      </div>
    </div>
  )
}
