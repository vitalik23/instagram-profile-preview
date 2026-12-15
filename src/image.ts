function loadImg(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = (e) => {
      URL.revokeObjectURL(url)
      reject(e)
    }
    img.src = url
  })
}

function toBlob(canvas: HTMLCanvasElement, type: string, q: number): Promise<Blob | null> {
  return new Promise((r) => canvas.toBlob(r, type, q))
}

/** Downscale a photo so the phone storage doesn't fill up. */
export async function compressImage(file: Blob, maxSide = 1440, quality = 0.86): Promise<Blob> {
  let src: ImageBitmap | HTMLImageElement
  try {
    src = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    src = await loadImg(file)
  }
  const w = src.width
  const h = src.height
  const s = Math.min(1, maxSide / Math.max(w, h))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * s)
  canvas.height = Math.round(h * s)
  const ctx = canvas.getContext('2d')
  if (!ctx) return file
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(src, 0, 0, canvas.width, canvas.height)
  if ('close' in src) src.close()
  let out = await toBlob(canvas, 'image/webp', quality)
  if (!out || out.type !== 'image/webp') out = await toBlob(canvas, 'image/jpeg', quality)
  if (!out) return file
  // Keep the original if it is already smaller (e.g. a small screenshot)
  return out.size < file.size || s < 1 ? out : file
}
