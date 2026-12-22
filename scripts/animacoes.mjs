// Gera os filmes curtos dos tutoriais a partir do 3D do app (src/render/animacoes.ts). Precisa do ffmpeg.
// Uso: npx vite --port 5199  (em outra janela; não edite arquivos durante a gravação)  e  node scripts/animacoes.mjs [id…]
// Conferir sem gravar o filme: PROVA=pasta node scripts/animacoes.mjs [id…]  (6 momentos de cada um)
import { createRequire } from 'node:module'; import { execSync, spawn } from 'node:child_process'; import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
let pw; try { pw = createRequire(import.meta.url)('playwright') } catch { pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright') }
const sel = process.argv.slice(2), prova = process.env.PROVA, b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); mkdirSync(prova ?? 'public/anima', { recursive: true })
let fila, falhas = 0; const abre = async () => { const c = await b.newPage(); await c.goto('http://localhost:5199/estudio.html'); await c.waitForFunction('window.quadro', null, { timeout: 60000 }); fila ??= (await c.evaluate('animas')).filter(i => (!sel.length || sel.includes(i)) && !(process.env.FALTAM && existsSync(`public/anima/${i}.webm`))); return c }
const filma = async (c, id) => {
  const n = await c.evaluate(i => window.quadrosDe(i), id), pega = async (k, r) => Buffer.from((await c.evaluate(([i, q, p]) => window.quadro(i, q, p), [id, k, r])).split(',')[1], 'base64')
  if (prova) { for (let k = 0; k < 6; k++) writeFileSync(`${prova}/${id}-${k}.jpg`, await pega(Math.floor(n * (k + .5) / 6), .7)); return }
  const f = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '15', '-c:v', 'mjpeg', '-i', '-', '-an', '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuv420p', '-crf', '40', '-b:v', '0', '-g', '120', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '1', `public/anima/${id}.webm`], { stdio: ['pipe', 'inherit', 'inherit'] }), fim = new Promise((ok, no) => f.on('close', x => x ? no(new Error(`ffmpeg ${id} ${x}`)) : ok()))
  for (let k = 0; k < n; k++) { try { f.stdin.write(await pega(k, 4 / 3)) } catch (e) { f.kill(); fim.catch(() => 0); rmSync(`public/anima/${id}.webm`, { force: true }); throw e } } f.stdin.end(); await fim
}
await Promise.all([0, 1, 2, 3].map(async () => { const c = await abre(); for (let id; (id = fila.shift());) { try { await filma(c, id) } catch (e) { falhas++; console.log('ERRO', id, String(e).split('\n')[0]) } } })); await b.close()
if (!prova) writeFileSync('src/content/anima.ts', `/* Gerado por scripts/animacoes.mjs: figuras que têm filme em public/anima. */\nexport const ANIMADAS = new Set<string>([\n${readdirSync('public/anima').filter(x => x.endsWith('.webm')).sort().map(x => `  '${x.slice(0, -5)}'`).join(',\n')}\n])\n`)
console.log('pronto', falhas ? `com ${falhas} falhas: rode de novo com FALTAM=1` : ''); process.exitCode = falhas ? 1 : 0
