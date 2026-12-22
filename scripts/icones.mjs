// Gera os PNGs do manifest a partir do favicon. Uso: node scripts/icones.mjs (requer playwright)
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
const { chromium } = createRequire(import.meta.url)('playwright')
const svg = readFileSync('public/favicon.svg', 'utf8'), b = await chromium.launch(), p = await b.newPage()
for (const [nome, t, mask] of [['icon-192', 192, 0], ['icon-512', 512, 0], ['maskable-192', 192, 1], ['maskable-512', 512, 1]]) {
  await p.setViewportSize({ width: t, height: t })
  await p.setContent(`<style>body{margin:0;${mask ? 'background:#174D3D;' : ''}display:grid;place-items:center;height:100vh}svg{width:${mask ? 72 : 100}%;height:${mask ? 72 : 100}%}</style>${svg}`)
  await p.screenshot({ path: `public/${nome}.png`, omitBackground: true })
}
await b.close()
