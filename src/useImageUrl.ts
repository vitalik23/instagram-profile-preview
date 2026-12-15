import { useEffect, useState } from 'react'
import { cachedUrl, imageUrl } from './db'

export function useImageUrl(id: string | null | undefined): string | null {
  const [state, setState] = useState<{ id: string; url: string | null } | null>(null)
  useEffect(() => {
    if (!id || cachedUrl(id)) return
    let alive = true
    imageUrl(id).then((url) => alive && setState({ id, url }))
    return () => {
      alive = false
    }
  }, [id])
  if (!id) return null
  return cachedUrl(id) ?? (state?.id === id ? state.url : null)
}
