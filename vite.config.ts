import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// Ganti lewat env VITE_BASE_PATH bila nama repo GitHub Pages berbeda.
// Untuk situs di root (username.github.io) pakai VITE_BASE_PATH=/.
const BUILD_BASE = process.env.VITE_BASE_PATH ?? '/pencatat-keuangan/'

export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? BUILD_BASE : '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'Pencatat Keuangan',
        short_name: 'Keuangan',
        description:
          'Catat pengeluaran operasional dan dana masuk, jaga saldo tidak minus, lalu salin ke Excel.',
        lang: 'id',
        dir: 'ltr',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#16171D',
        theme_color: '#16171D',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true
      }
    })
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}']
  }
}))
