import { Camera, Download, Moon, Sun, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { exportBackup, importBackup } from '../backup'
import { useStore } from '../store'
import { FilePicker } from './FilePicker'
import { Sheet } from './Sheet'

function fmt(bytes: number) {
  return bytes > 1e9 ? `${(bytes / 1e9).toFixed(1)} ГБ` : `${Math.round(bytes / 1e6)} МБ`
}

export function SettingsSheet({ onClose, onScreenshot }: { onClose: () => void; onScreenshot: () => void }) {
  const { data, setTheme, setAspect } = useStore()
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [persisted, setPersisted] = useState<boolean | null>(null)
  const [usage, setUsage] = useState<string>('')

  useEffect(() => {
    navigator.storage?.persisted?.().then(setPersisted)
    navigator.storage?.estimate?.().then((e) => e.usage != null && setUsage(`${fmt(e.usage)} з ${fmt(e.quota ?? 0)}`))
  }, [])

  const run = async (label: string, fn: () => Promise<void>) => {
    setBusy(label)
    try {
      await fn()
    } catch (e) {
      alert((e as Error).message)
    } finally {
      setBusy(null)
    }
  }

  return (
    <Sheet title="Налаштування" onClose={onClose}>
      <div className="seg">
        <button className={data.theme === 'dark' ? 'on' : ''} onClick={() => setTheme('dark')}>
          <Moon size={16} /> Темна
        </button>
        <button className={data.theme === 'light' ? 'on' : ''} onClick={() => setTheme('light')}>
          <Sun size={16} /> Світла
        </button>
      </div>
      <div className="seg">
        <button className={data.aspect === '4:5' ? 'on' : ''} onClick={() => setAspect('4:5')}>
          Сітка 4:5
        </button>
        <button className={data.aspect === '1:1' ? 'on' : ''} onClick={() => setAspect('1:1')}>
          Сітка 1:1
        </button>
      </div>

      <button className="btn" onClick={onScreenshot}>
        <Camera size={18} /> Скріншот усієї сторінки
      </button>

      <h3>Бекап</h3>
      <p className="hint">
        Усе зберігається лише в цьому браузері. Браузер (особливо Safari на iPhone) може очистити дані, якщо застосунком довго не
        користуватися, тож час від часу роби бекап.
      </p>
      <div className="row gap">
        <button className="btn" disabled={!!busy} onClick={() => run('export', exportBackup)}>
          <Download size={18} /> {busy === 'export' ? 'Готую…' : 'Експорт ZIP'}
        </button>
        <button className="btn" disabled={!!busy} onClick={() => input.current?.click()}>
          <Upload size={18} /> {busy === 'import' ? 'Імпортую…' : 'Імпорт ZIP'}
        </button>
      </div>
      <FilePicker
        ref={input}
        accept=".zip,application/zip"
        onFiles={([f]) => {
          if (!confirm('Імпорт замінить усі поточні чернетки. Продовжити?')) return
          run('import', () => importBackup(f).then(onClose))
        }}
      />
      <p className="hint">
        Сховище: {persisted ? 'захищене від автоочищення' : persisted === false ? 'звичайне (може очищатися)' : '—'}
        {usage && ` · зайнято ${usage}`}
      </p>
      <p className="hint">
        Порада: на iPhone відкрий сайт у Safari → «Поділитися» → «На екран Додому», щоб він працював як застосунок і офлайн.
      </p>
    </Sheet>
  )
}
