import type { Framing } from '../types'
import { Img } from './Img'

/** One photo inside a post frame: either fills it (cropped) or fits whole with padding. */
export function SlideImg({ id, framing }: { id: string; framing: Pick<Framing, 'fit' | 'pad' | 'focus'> }) {
  const [x, y] = framing.focus[id] ?? [50, 50]
  const contain = framing.fit === 'contain'
  return (
    <div className="slide-img" style={{ background: contain ? (framing.pad === 'white' ? '#fff' : '#000') : undefined }}>
      <Img
        id={id}
        className="fill"
        style={contain ? { objectFit: 'contain' } : { objectFit: 'cover', objectPosition: `${x}% ${y}%` }}
      />
    </div>
  )
}
