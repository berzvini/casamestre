import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// base relativa + rotas por hash: o mesmo build funciona em qualquer
// hospedagem estática (GitHub Pages em subpasta, Netlify, Cloudflare Pages).
export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      manifest: {
        id: './', name: 'CasaMestre', short_name: 'CasaMestre', lang: 'pt-BR', dir: 'ltr',
        description: 'Da ideia ao feito. Sua casa, passo a passo.',
        start_url: './', scope: './', display: 'standalone', orientation: 'any',
        theme_color: '#174D3D', background_color: '#F7F7F2',
        categories: ['productivity', 'lifestyle', 'utilities'],
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: 'maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ],
        shortcuts: [
          { name: 'Resolver agora', url: './#/resolver', icons: [{ src: 'icon-192.png', sizes: '192x192' }] },
          { name: 'Meus projetos', url: './#/projetos', icons: [{ src: 'icon-192.png', sizes: '192x192' }] }
        ]
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,webp,webm,woff2}'], cleanupOutdatedCaches: true }
    })
  ],
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
  test: { include: ['tests/**/*.test.ts'], environment: 'node' }
})
