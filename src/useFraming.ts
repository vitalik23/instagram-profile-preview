import { useEffect, useState } from 'react'
import { defaultFraming, framingOf } from './frame'
import type { Framing, Post } from './types'

export function useFraming(post: Post | undefined): Framing {
  const [legacy, setLegacy] = useState<Framing | null>(null)
  useEffect(() => {
    if (!post || post.framing) return
    let alive = true
    framingOf(post).then((f) => alive && setLegacy(f))
    return () => {
      alive = false
    }
  }, [post])
  return post?.framing ?? legacy ?? defaultFraming()
}
