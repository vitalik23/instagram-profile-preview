import JSZip from 'jszip'
import { toBlob } from 'html-to-image'
import { getImage, putImage } from './db'
import { isValidData, usedImageIds, useStore } from './store'
import { shareOrDownload, today } from './util'

const EXT: Record<string, string> = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif' }
const MIME: Record<string, string> = Object.fromEntries(Object.entries(EXT).map(([m, e]) => [e, m]))

export async function exportBackup() {
  const data = useStore.getState().data
  const zip = new JSZip()
  zip.file('data.json', JSON.stringify(data, null, 1))
  for (const id of usedImageIds(data)) {
    const b = await getImage(id)
    if (b) zip.file(`images/${id}.${EXT[b.type] ?? 'bin'}`, b)
  }
  const blob = await zip.generateAsync({ type: 'blob', mimeType: 'application/zip' })
  await shareOrDownload(blob, `grid-preview-backup-${today()}.zip`)
}

export async function importBackup(file: File) {
  const zip = await JSZip.loadAsync(file)
  const json = zip.file('data.json')
  if (!json) throw new Error('У ZIP немає data.json')
  const data = JSON.parse(await json.async('string'))
  if (!isValidData(data)) throw new Error('Невірний формат бекапу')
  const imgs = zip.folder('images')
  const entries: JSZip.JSZipObject[] = []
  imgs?.forEach((_, f) => !f.dir && entries.push(f))
  for (const f of entries) {
    const name = f.name.split('/').pop()!
    const dot = name.lastIndexOf('.')
    const id = name.slice(0, dot)
    const ext = name.slice(dot + 1)
    const buf = await f.async('arraybuffer')
    await putImage(id, new Blob([buf], { type: MIME[ext] ?? 'application/octet-stream' }))
  }
  if (!data.profiles.some((p) => p.id === data.activeId)) data.activeId = data.profiles[0].id
  await useStore.getState().replaceData(data)
}

export async function screenshot(node: HTMLElement) {
  const bg = getComputedStyle(document.body).backgroundColor
  const blob = await toBlob(node, { pixelRatio: Math.min(3, window.devicePixelRatio || 2), backgroundColor: bg, cacheBust: false })
  if (!blob) throw new Error('Не вдалося зробити скріншот')
  await shareOrDownload(blob, `grid-preview-${today()}.png`)
}
