import { useEffect, useRef, useState } from 'react'
import { useImageUrl } from '../useImageUrl'
import { Img } from './Img'

/** Swipeable multi-photo post. Height follows the first photo, clamped between 4:5 and 1.91:1. */
export function Carousel({ ids, startIndex = 0 }: { ids: string[]; startIndex?: number }) {
  const [idx, setIdx] = useState(startIndex)
  const [ratio, setRatio] = useState(4 / 5)
  const track = useRef<HTMLDivElement>(null)
  const firstUrl = useImageUrl(ids[0])

  useEffect(() => {
    if (!firstUrl) return
    const img = new Image()
    img.onload = () => setRatio(Math.min(1.91, Math.max(0.8, img.naturalWidth / img.naturalHeight)))
    img.src = firstUrl
  }, [firstUrl])

  useEffect(() => {
    const el = track.current
    if (el && startIndex) el.scrollLeft = startIndex * el.clientWidth
  }, [startIndex])

  const safeIdx = Math.min(idx, ids.length - 1)

  return (
    <div className="carousel">
      <div
        ref={track}
        className="carousel-track"
        style={{ aspectRatio: String(ratio) }}
        onScroll={(e) => {
          const el = e.currentTarget
          setIdx(Math.round(el.scrollLeft / el.clientWidth))
        }}
      >
        {ids.map((id, i) => (
          <div key={id + i} className="carousel-slide">
            <Img id={id} className="fill" />
          </div>
        ))}
      </div>
      {ids.length > 1 && (
        <>
          <span className="carousel-count">
            {safeIdx + 1}/{ids.length}
          </span>
          <div className="carousel-dots">
            {ids.map((id, i) => (
              <span key={id + i} className={i === safeIdx ? 'on' : ''} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
