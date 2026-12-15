import type { CSSProperties } from 'react'
import { useImageUrl } from '../useImageUrl'

export function Img({ id, className, style, alt = '' }: { id: string | null; className?: string; style?: CSSProperties; alt?: string }) {
  const url = useImageUrl(id)
  if (!url) return <div className={`img-placeholder ${className ?? ''}`} style={style} />
  return <img src={url} className={className} style={style} alt={alt} draggable={false} />
}
