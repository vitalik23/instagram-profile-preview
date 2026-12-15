import { UserRound } from 'lucide-react'
import { useImageUrl } from '../useImageUrl'

export function Avatar({ id, size, ring }: { id: string | null; size: number; ring?: boolean }) {
  const url = useImageUrl(id)
  return (
    <div className={`avatar ${ring ? 'avatar-ring' : ''}`} style={{ width: size, height: size }}>
      <div className="avatar-inner">
        {url ? <img src={url} alt="" draggable={false} /> : <UserRound size={size * 0.55} strokeWidth={1.4} />}
      </div>
    </div>
  )
}
