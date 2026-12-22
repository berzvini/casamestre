// Gera as imagens dos modelos, módulos e acabamentos a partir do próprio 3D do app.
// Uso: npx vite --port 5199  (em outra janela)  e  node scripts/miniaturas.mjs [modelos|modulos|acabamentos] [id…]
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { existsSync, writeFileSync, mkdirSync } from 'node:fs'
let pw; try { pw = createRequire(import.meta.url)('playwright') } catch { pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright') }
const [, , so, ...sel] = process.argv, b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const roda = async (pasta, lista, w, h, f) => { if (so && so !== pasta) return; mkdirSync(`public/${pasta}`, { recursive: true }); const c = await b.newPage({ viewport: { width: w, height: h } }); await c.goto('http://localhost:5199/estudio.html'); await c.waitForFunction('window.foto', null, { timeout: 60000 }); let n = 0; for (const i of await c.evaluate(lista)) { if ((sel.length && !sel.includes(i)) || (process.env.FALTAM && existsSync(`public/${pasta}/${i}.webp`))) continue; const u = await c.evaluate(f, i); writeFileSync(`public/${pasta}/${i}.webp`, Buffer.from(u.split(',')[1], 'base64')); n++ } console.log(pasta, n); await c.close() }
await Promise.all([
  roda('modelos', 'ids', 720, 540, i => window.foto(i, 'geral', {}, 'image/webp').f),
  ...[0, 1, 2].map(k => roda('figuras', `figs.filter((_, i) => i % 3 === ${k})`, 480, 360, i => window.figura(i))),
  roda('modulos', 'tipos', 240, 180, i => window.modulo(i)),
  roda('acabamentos', 'acabs', 100, 100, i => window.amostra(i))
]); await b.close()
