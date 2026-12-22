import { camera, focoDe, projeta, type Camera, type Marcas, type Modo, type P2, type P3 } from './camera'
/* Procura as beiras do ambiente na foto: testa muitas câmeras e tamanhos possíveis e fica com a caixa cujas arestas caem em cima de linhas longas e retas da imagem. É um palpite: a pessoa confere. */
export interface Cinza { w: number; h: number; d: Float32Array }
export interface Achado { pts: Marcas; /** 0 a 1: quanto das arestas ficou em cima de linha de verdade */ nota: number }
export function cinza(px: Uint8ClampedArray, w: number, h: number): Cinza {
  const a = new Float32Array(w * h), b = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = px[i * 4] * .3 + px[i * 4 + 1] * .59 + px[i * 4 + 2] * .11
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0, n = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < w && Y < h) { const p = (i ? 1 : 2) * (j ? 1 : 2); s += a[Y * w + X] * p; n += p } } b[y * w + x] = s / n } return { w, h, d: b }
}
/** Corta o segmento na borda da foto. */
export function recorta(a: P2, b: P2, w: number, h: number, m = 0): [P2, P2] | null {
  let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1]; for (const [p, q] of [[-dx, a[0] - m], [dx, w - m - a[0]], [-dy, a[1] - m], [dy, h - m - a[1]]]) { if (!p) { if (q < 0) return null } else { const r = q / p; if (p < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r) } } return t0 < t1 ? [[a[0] + dx * t0, a[1] + dy * t0], [a[0] + dx * t1, a[1] + dy * t1]] : null
}
type A3 = [P3, P3, number]
/** Arestas visíveis da caixa. A que vem na direção de quem olha para antes de chegar na câmera. */
function arestas(modo: Modo, L: number, H: number, D: number, k: Camera): A3[] {
  const z = Math.max(.1, k.c[2] - .15), x = Math.max(.1, k.c[0] - .15) + 3
  return modo === 'frente' ? [[[0, 0, 0], [L, 0, 0], 1.3], [[0, H, 0], [L, H, 0], 1.2], [[0, 0, 0], [0, H, 0], 1], [[L, 0, 0], [L, H, 0], 1], [[0, 0, 0], [0, 0, z], 1], [[L, 0, 0], [L, 0, z], 1], [[0, H, 0], [0, H, z], 1], [[L, H, 0], [L, H, z], 1]]
    : [[[0, 0, 0], [0, H, 0], 1.4], [[0, 0, 0], [Math.min(x, L), 0, 0], 1.2], [[0, H, 0], [Math.min(x, L), H, 0], 1.2], [[0, 0, 0], [0, 0, Math.min(z, D)], 1.2], [[0, H, 0], [0, H, Math.min(z, D)], 1.2]]
}
export function acharCaixa(im: Cinza, modo: Modo, f35?: number, semente = 11): Achado | null {
  const { w, h, d } = im, foco = focoDe(w, h, f35), gx = new Float32Array(w * h), gy = new Float32Array(w * h); let soma = 0
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; gx[i] = d[i + 1] - d[i - 1]; gy[i] = d[i + w] - d[i - w]; soma += Math.hypot(gx[i], gy[i]) } const base = 4 + soma / (w * h) * .5
  let s = semente; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, minimo = Math.hypot(w, h) * .05
  // linha de verdade muda de claro para escuro sempre do mesmo lado; textura de tijolo ou piso se anula na média
  const linha = (a: P2, b: P2) => { const c = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(6, Math.min(60, Math.round(c / 4))), nx = -(b[1] - a[1]) / c, ny = (b[0] - a[0]) / c; let m = 0; for (let o = -1; o <= 1; o++) { let t = 0, pos = 0, neg = 0; for (let i = 0; i < n; i++) { const k = (i + .5) / n, x = Math.round(a[0] + (b[0] - a[0]) * k + nx * o), y = Math.round(a[1] + (b[1] - a[1]) * k + ny * o); if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) continue; const g = gx[y * w + x] * nx + gy[y * w + x] * ny, q = Math.max(-1, Math.min(1, g / base / 2.5)); t += q; if (q > .25) pos++; else if (q < -.25) neg++ } m = Math.max(m, .5 * Math.abs(t) / n + .5 * Math.max(pos, neg) / n) } return m }
  const cam = (v: number[]) => camera(v[0], v[1], v[2], [v[3] * v[6], v[4], v[5]], foco * v[8], w, h)
  const nota = (v: number[]) => {
    const k = cam(v); let t = 0, p = 0, vis = 0
    for (const [a, b, c] of arestas(modo, v[6], 2.6, v[7], k)) { const A = projeta(k, a), B = projeta(k, b); p += c; if (!A || !B) continue; const q = recorta(A, B, w, h, 1); if (!q) continue; const l = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]); if (l < minimo) continue; vis++; t += c * linha(...q) * Math.min(1, .55 + l / w) } return vis < 4 ? 0 : t / p - Math.abs(v[2]) * .3 - Math.abs(v[8] - 1) * .3
  }
  const fr = modo === 'frente', faixa: [number, number][] = fr ? [[-.55, .55], [-.4, .12], [-.03, .03], [.08, .92], [1.1, 1.75], [1.3, 7.5], [1.3, 7], [9, 9], [.94, 1.06]] : [[.3, 1.25], [-.4, .12], [-.03, .03], [.5, .5], [1.1, 1.75], [.8, 5], [1.2, 9], [9, 9], [.94, 1.06]]
  const livre = faixa.map(([a, b], i) => b > a ? i : -1).filter(i => i >= 0), pr = (v: number[]) => v.map((x, i) => Math.min(faixa[i][1] + (i < 3 ? .05 : 0), Math.max(faixa[i][0] - (i < 3 ? .05 : 0), x)))
  let ps: { v: number[]; n: number }[] = []; const novo = () => faixa.map(([a, b]) => a + (b - a) * r())
  for (let i = 0; i < 90000; i++) { const v = novo(); if (!fr) { v[6] = 6; v[3] = (.8 + 4.2 * r()) / 6 } const n = nota(v); if (n > 0) ps.push({ v, n }) } ps.sort((a, b) => b.n - a.n)
  // guarda candidatos diferentes entre si e refina cada um
  const vist: { v: number[]; n: number }[] = []; for (const p of ps) { if (vist.length >= 90) break; if (vist.every(q => livre.reduce((t, i) => t + Math.abs(p.v[i] - q.v[i]) / (faixa[i][1] - faixa[i][0]), 0) > .45)) vist.push(p) } ps = vist
  for (const p of ps) { let e = .09; for (let i = 0; i < 420; i++) { const v = [...p.v], q = 1 + Math.floor(r() * 3); for (let j = 0; j < q; j++) { const k = livre[Math.floor(r() * livre.length)]; v[k] += (r() - .5) * 2 * e * (faixa[k][1] - faixa[k][0]) } const u = pr(v), n = nota(u); if (n > p.n) { p.v = u; p.n = n } else e = Math.max(.004, e * .991) } } ps.sort((a, b) => b.n - a.n)
  const m = ps[0]; if (!m) return null; const k = cam(m.v), L = m.v[6], H = 2.6, P = (p: P3) => projeta(k, p), pts: Marcas = {}, longe = (a: P3, b: P3) => { const A = P(a), B = P(b); if (!A || !B) return; const q = recorta(A, B, w, h, w * .03); return q && Math.hypot(q[1][0] - A[0], q[1][1] - A[1]) > Math.hypot(w, h) * .07 ? q[1] : undefined }
  const poe = (n: string, p?: P2 | null) => { if (p) pts[n] = p }, z = Math.max(.2, k.c[2] - .15)
  if (fr) { poe('te', P([0, H, 0])); poe('td', P([L, H, 0])); poe('bd', P([L, 0, 0])); poe('be', P([0, 0, 0])); poe('pe', longe([0, 0, 0], [0, 0, z])); poe('pd', longe([L, 0, 0], [L, 0, z])); poe('ce', longe([0, H, 0], [0, H, z])); poe('cd', longe([L, H, 0], [L, H, z])) }
  else { poe('c0', P([0, 0, 0])); poe('c1', P([0, H, 0])); poe('e0', longe([0, 0, 0], [0, 0, z])); poe('e1', longe([0, H, 0], [0, H, z])); poe('d0', longe([0, 0, 0], [L, 0, 0])); poe('d1', longe([0, H, 0], [L, H, 0])) }
  return { pts, nota: Math.max(0, Math.min(1, m.n)) }
}
