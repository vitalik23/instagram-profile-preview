import { useRef, useState } from 'react'
import type { Framing } from '../types'
import { SlideImg } from './SlideImg'

/**
 * Swipeable multi-photo post. Photos follow the finger only horizontally and
 * always settle on exactly one photo (one photo per swipe).
 */
export function Carousel({
  ids,
  framing,
  index,
  onIndex,
}: {
  ids: string[]
  framing: Framing
  index: number
  onIndex: (i: number) => void
}) {
  const [dx, setDx] = useState(0)
  const [dragging, setDragging] = useState(false)
  const g = useRef<{ x: number; y: number; t: number; axis: 'x' | 'y' | null; id: number } | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const last = ids.length - 1
  const idx = Math.min(index, last)

  const end = () => {
    const s = g.current
    g.current = null
    setDragging(false)
    if (!s || s.axis !== 'x') return setDx(0)
    const w = box.current?.clientWidth || 1
    const v = dx / Math.max(1, performance.now() - s.t)
    let n = idx
    if (dx < -w * 0.18 || v < -0.35) n = Math.min(last, idx + 1)
    else if (dx > w * 0.18 || v > 0.35) n = Math.max(0, idx - 1)
    setDx(0)
    if (n !== idx) onIndex(n)
  }

  return (
    <div className="carousel">
      <div
        ref={box}
        className="carousel-box"
        style={{ aspectRatio: String(framing.frame) }}
        onPointerDown={(e) => {
          if (ids.length < 2) return
          g.current = { x: e.clientX, y: e.clientY, t: performance.now(), axis: null, id: e.pointerId }
        }}
        onPointerMove={(e) => {
          const s = g.current
          if (!s || s.id !== e.pointerId) return
          const mx = e.clientX - s.x
          const my = e.clientY - s.y
          if (!s.axis) {
            if (Math.abs(mx) > 6 && Math.abs(mx) > Math.abs(my)) {
              s.axis = 'x'
              s.t = performance.now()
              e.currentTarget.setPointerCapture(e.pointerId)
              setDragging(true)
            } else if (Math.abs(my) > 6) {
              g.current = null
              return
            }
          }
          if (s.axis === 'x') {
            const edge = (idx === 0 && mx > 0) || (idx === last && mx < 0)
            setDx(edge ? mx / 4 : mx)
          }
        }}
        onPointerUp={end}
        onPointerCancel={end}
      >
        <div
          className="carousel-track"
          style={{
            transform: `translate3d(calc(${-idx * 100}% + ${dx}px), 0, 0)`,
            transition: dragging ? 'none' : 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)',
          }}
        >
          {ids.map((id, i) => (
            <div key={id + i} className="carousel-slide">
              <SlideImg id={id} framing={framing} />
            </div>
          ))}
        </div>
        {ids.length > 1 && (
          <span className="carousel-count">
            {idx + 1}/{ids.length}
          </span>
        )}
      </div>
      {ids.length > 1 && (
        <div className="carousel-dots">
          {ids.map((id, i) => (
            <span key={id + i} className={i === idx ? 'on' : ''} />
          ))}
        </div>
      )}
    </div>
  )
}
