import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/plus-jakarta-sans/latin-400.css'
import '@fontsource/plus-jakarta-sans/latin-500.css'
import '@fontsource/plus-jakarta-sans/latin-600.css'
import '@fontsource/plus-jakarta-sans/latin-700.css'
import '@fontsource/plus-jakarta-sans/latin-800.css'
import './index.css'
import App from './App'
import { pastikanPengaturan } from './db'

const akar = document.getElementById('root')
if (!akar) throw new Error('Elemen #root tidak ditemukan.')

// Mode uji render: ?uji=solid|noshadow|square|nogradient|polos
const uji = new URLSearchParams(window.location.search).get('uji')
if (uji) document.documentElement.dataset.uji = uji

const render = createRoot(akar)

pastikanPengaturan()
  .then(() => {
    render.render(
      <StrictMode>
        <App />
      </StrictMode>
    )
  })
  .catch((error: unknown) => {
    render.render(
      <div className="info-muat">
        <p>Data tidak bisa dibuka di browser ini.</p>
        <p>{String(error)}</p>
      </div>
    )
  })
