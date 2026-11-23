import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/inter/latin-700.css'
import './index.css'
import App from './App'
import { pastikanPengaturan } from './db'

const akar = document.getElementById('root')
if (!akar) throw new Error('Elemen #root tidak ditemukan.')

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
