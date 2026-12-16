import { Maximize2, Minimize2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { frameFor, RATIOS } from '../frame'
import type { Framing } from '../types'
import { Img } from './Img'
import { SlideImg } from './SlideImg'

/** Choose the post format: aspect ratio, fill (crop) vs fit with padding, and drag to reposition. */
export function FramingEditor({
  ids,
  framing,
  onChange,
}: {
  ids: string[]
  framing: Framing
  onChange: (f: Framing) => void
}) {
  const [cur, setCur] = useState(0)
  const drag = useRef<{ x: number; y: number; fx: number; fy: number } | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const id = ids[Math.min(cur, ids.length - 1)]
  const contain = framing.fit === 'contain'

  const setRatio = async (key: Framing['ratioKey']) => {
    onChange({ ...framing, ratioKey: key, frame: await frameFor(key, ids[0]) })
  }

  return (
    <div className="framing">
      <div
        ref={box}
        className={`framing-box ${contain ? '' : 'movable'}`}
        style={{ aspectRatio: String(framing.frame) }}
        onPointerDown={(e) => {
          if (contain) return
          const [fx, fy] = framing.focus[id] ?? [50, 50]
          drag.current = { x: e.clientX, y: e.clientY, fx, fy }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d || !box.current) return
          const w = box.current.clientWidth
          const h = box.current.clientHeight
          const clamp = (v: number) => Math.max(0, Math.min(100, v))
          const fx = clamp(d.fx - ((e.clientX - d.x) / w) * 150)
          const fy = clamp(d.fy - ((e.clientY - d.y) / h) * 150)
          onChange({ ...framing, focus: { ...framing.focus, [id]: [fx, fy] } })
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        <SlideImg id={id} framing={framing} />
        <div className="framing-grid" />
        <button
          className="framing-fit"
          onClick={() => onChange({ ...framing, fit: contain ? 'cover' : 'contain' })}
          onPointerDown={(e) => e.stopPropagation()}
          aria-label={contain ? 'Заповнити рамку' : 'Показати фото повністю'}
        >
          {contain ? <Maximize2 size={18} /> : <Minimize2 size={18} />}
        </button>
      </div>

      <div className="seg four">
        {RATIOS.map((r) => (
          <button key={r.key} className={framing.ratioKey === r.key ? 'on' : ''} onClick={() => setRatio(r.key)}>
            {r.label}
          </button>
        ))}
      </div>
      <div className="seg">
        <button className={!contain ? 'on' : ''} onClick={() => onChange({ ...framing, fit: 'cover' })}>
          Заповнити
        </button>
        <button className={contain ? 'on' : ''} onClick={() => onChange({ ...framing, fit: 'contain' })}>
          Повністю, з полями
        </button>
      </div>
      {contain && (
        <div className="seg">
          <button className={framing.pad === 'white' ? 'on' : ''} onClick={() => onChange({ ...framing, pad: 'white' })}>
            Білі поля
          </button>
          <button className={framing.pad === 'black' ? 'on' : ''} onClick={() => onChange({ ...framing, pad: 'black' })}>
            Чорні поля
          </button>
        </div>
      )}
      <p className="hint">
        {contain
          ? 'Фото видно повністю, порожні місця заповнюються полями.'
          : 'Фото заповнює рамку. Пересунь його пальцем, щоб вибрати, яка частина видна.'}
      </p>

      {ids.length > 1 && (
        <div className="framing-thumbs">
          {ids.map((tid, i) => (
            <button key={tid + i} className={i === cur ? 'on' : ''} onClick={() => setCur(i)}>
              <Img id={tid} className="fill" />
              <span>{i + 1}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
