import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import './index.css'
import App from './App.tsx'
import { useStore } from './store'

registerSW({ immediate: true })
// Ask the browser not to evict our photos under storage pressure.
navigator.storage?.persist?.().catch(() => {})
useStore.getState().init()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
