import { imageUrl } from './db'
import type { Framing, Post, RatioKey } from './types'

export const RATIOS: { key: RatioKey; label: string; value?: number }[] = [
  { key: 'original', label: 'Оригінал' },
  { key: '1:1', label: '1:1', value: 1 },
  { key: '4:5', label: '4:5', value: 4 / 5 },
  { key: '16:9', label: '16:9', value: 16 / 9 },
]

/** Post frames are limited to 4:5 (tallest) … 1.91:1 (widest). */
export const clampFrame = (r: number) => Math.min(1.91, Math.max(0.8, r))

const natCache = new Map<string, number>()
export async function naturalRatio(id: string): Promise<number> {
  const c = natCache.get(id)
  if (c) return c
  const url = await imageUrl(id)
  if (!url) return 1
  const r = await new Promise<number>((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img.naturalWidth / img.naturalHeight || 1)
    img.onerror = () => resolve(1)
    img.src = url
  })
  natCache.set(id, r)
  return r
}

export async function frameFor(key: RatioKey, firstId: string) {
  const r = RATIOS.find((x) => x.key === key)?.value
  return r ?? clampFrame(await naturalRatio(firstId))
}

export function defaultFraming(): Framing {
  return { ratioKey: 'original', frame: 1, fit: 'cover', pad: 'white', focus: {} }
}

/** Old posts (before framing existed) behave like "original + fill". */
export async function framingOf(post: Post): Promise<Framing> {
  if (post.framing) return post.framing
  return { ...defaultFraming(), frame: await frameFor('original', post.imageId) }
}
