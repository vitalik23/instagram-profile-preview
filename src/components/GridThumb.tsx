import { useStore } from '../store'
import type { Post } from '../types'
import { useFraming } from '../useFraming'
import { Img } from './Img'
import { SlideImg } from './SlideImg'

/** What the post looks like as a tile in the profile grid. */
export function GridThumb({ post }: { post: Post }) {
  const aspect = useStore((s) => s.data.aspect)
  const framing = useFraming(post)
  if (framing.fit === 'contain') {
    // A padded post shows its padding in the grid too: the framed post, centred and cropped to the tile.
    const tile = aspect === '4:5' ? 0.8 : 1
    const wide = framing.frame >= tile
    return (
      <div className="thumb-frame" style={{ aspectRatio: String(framing.frame), [wide ? 'height' : 'width']: '100%' }}>
        <SlideImg id={post.imageId} framing={framing} />
      </div>
    )
  }
  return (
    <Img
      id={post.imageId}
      className="tile-img"
      style={{
        objectPosition: `${post.posX}% ${post.posY}%`,
        transform: post.zoom !== 1 ? `scale(${post.zoom})` : undefined,
        transformOrigin: `${post.posX}% ${post.posY}%`,
      }}
    />
  )
}
