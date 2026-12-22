/* Medir um ambiente por uma foto. O ambiente é uma caixa: x da esquerda para a direita, y para cima, z do fundo para quem olha. Metros.
   A pessoa marca cantos; o app acha a posição da câmera e o tamanho da caixa que melhor explicam as marcas. Escala vem de uma medida conhecida. */
export type P2 = [number, number]
export type P3 = [number, number, number]
export type Modo = 'frente' | 'canto'
export interface Camera { c: P3; r: P3; u: P3; f: P3; foco: number; x0: number; y0: number }
/** frente: te td bd be = cantos da parede do fundo; pe pd = piso junto das laterais; ce cd = teto junto das laterais. canto: c0 c1 = quina embaixo e em cima; e0 e1 d0 d1 = pontas das duas paredes. */
export type Marcas = Record<string, P2>
export interface Sabe { larg?: number; alt?: number; prof?: number; cel?: number }
export interface Entrada { modo: Modo; pts: Marcas; w: number; h: number; /** lente equivalente a 35 mm, lida da foto */ f35?: number; sabe: Sabe }
export interface Caixa { cam: Camera; larg: number; alt: number; prof: number; /** margem, em metros */ mais: { larg: number; alt: number; prof: number }; /** distância média entre a marca e a caixa, em % da diagonal */ erro: number; /** a marca que mais destoa das outras */ pior: string; ok: boolean }

const pt = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], soma = (a: P3, b: P3, k: number): P3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], vezes = (a: P3, k: number): P3 => [a[0] * k, a[1] * k, a[2] * k]
export const focoDe = (w: number, h: number, f35 = 26) => f35 / 43.27 * Math.hypot(w, h)
/** gira = para a esquerda; sobe = para cima; tomba = inclinada de lado */
export function camera(gira: number, sobe: number, tomba: number, c: P3, foco: number, w: number, h: number): Camera {
  const f0: P3 = [-Math.sin(gira), 0, -Math.cos(gira)], r0: P3 = [Math.cos(gira), 0, -Math.sin(gira)], up: P3 = [0, 1, 0], f = soma(vezes(f0, Math.cos(sobe)), up, Math.sin(sobe)), u0 = soma(vezes(up, Math.cos(sobe)), f0, -Math.sin(sobe))
  return { c, f, r: soma(vezes(r0, Math.cos(tomba)), u0, Math.sin(tomba)), u: soma(vezes(u0, Math.cos(tomba)), r0, -Math.sin(tomba)), foco, x0: w / 2, y0: h / 2 }
}
export function projeta(k: Camera, p: P3): P2 | null { const d = soma(p, k.c, -1), z = pt(d, k.f); return z < .05 ? null : [k.x0 + k.foco * pt(d, k.r) / z, k.y0 - k.foco * pt(d, k.u) / z] }
/** Onde o raio que passa por este ponto da foto bate no plano eixo = v. */
export function noPlano(k: Camera, q: P2, eixo: 0 | 1 | 2, v: number): P3 | null {
  const d = soma(soma(k.f, k.r, (q[0] - k.x0) / k.foco), k.u, -(q[1] - k.y0) / k.foco), t = (v - k.c[eixo]) / d[eixo]; return Number.isFinite(t) && t > .02 ? soma(k.c, d, t) : null
}
/** Ponto da reta (a + t·dir) mais perto do raio da foto. */
export function naReta(k: Camera, q: P2, a: P3, dir: 0 | 1 | 2): number | null {
  const d = soma(soma(k.f, k.r, (q[0] - k.x0) / k.foco), k.u, -(q[1] - k.y0) / k.foco), w = soma(a, k.c, -1), dd = pt(d, d), b = d[dir], den = dd - b * b; if (den < 1e-6) return null
  return (pt(d, w) * b - w[dir] * dd) / den
}

const PONTAS: Record<Modo, [string, (m: number, L: number, H: number) => P3][]> = {
  frente: [['pe', m => [0, 0, m]], ['pd', (m, L) => [L, 0, m]], ['ce', (m, _, H) => [0, H, m]], ['cd', (m, L, H) => [L, H, m]]],
  canto: [['e0', m => [0, 0, m]], ['e1', (m, _, H) => [0, H, m]], ['d0', m => [m, 0, 0]], ['d1', (m, _, H) => [m, H, 0]]]
}
type Obs = (v: number[], k: Camera) => [string, P3][]
const N = 8 // gira, sobe, tomba, cx, cy, cz, ln foco, ln altura

function resolve(A: number[][], b: number[]) { // Gauss com pivô
  const n = b.length, M = A.map((l, i) => [...l, b[i]])
  for (let i = 0; i < n; i++) { let p = i; for (let j = i + 1; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; if (Math.abs(M[p][i]) < 1e-14) return null; [M[i], M[p]] = [M[p], M[i]]; for (let j = 0; j < n; j++) if (j !== i) { const f = M[j][i] / M[i][i]; if (f) for (let c = i; c <= n; c++) M[j][c] -= f * M[i][c] } }
  return M.map((l, i) => l[n] / l[i])
}
export function medirFoto(e: Entrada): Caixa | null {
  const { pts, modo } = e, diag = Math.hypot(e.w, e.h), sig = diag * .003, fr = modo === 'frente', pontas = PONTAS[modo].filter(([n]) => pts[n]), np = N + (fr ? 1 : 0), f0 = focoDe(e.w, e.h, e.f35), sf = e.f35 ? .03 : .12
  if (fr ? !['te', 'td', 'bd', 'be'].every(n => pts[n]) : !['c0', 'c1', 'e0', 'd0'].every(n => pts[n])) return null
  const obs: Obs = v => { const H = Math.exp(v[7]), L = fr ? Math.exp(v[N]) : 0; return [...(fr ? [['be', [0, 0, 0]], ['bd', [L, 0, 0]], ['te', [0, H, 0]], ['td', [L, H, 0]]] : [['c0', [0, 0, 0]], ['c1', [0, H, 0]]]) as [string, P3][], ...pontas.map(([n, f], i): [string, P3] => [n, f(Math.exp(v[np + i]), L, H)])] }
  const cam = (v: number[]) => camera(v[0], v[1], v[2], [v[3], v[4], v[5]], Math.exp(v[6]), e.w, e.h)
  const media = (v: number[], a: string) => { const xs = pontas.map(([n], i) => [n, Math.exp(v[np + i])] as const).filter(([n]) => n[0] === a || (a === 'z' && n[1] !== undefined)).map(x => x[1]); return xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 1 }
  const larg = (v: number[]) => fr ? Math.exp(v[N]) : media(v, 'd'), alt = (v: number[]) => Math.exp(v[7]), temP = !fr || pontas.some(([n]) => n[0] === 'p'), prof = (v: number[]) => fr ? Math.max(0, ...pontas.map(([n], i) => n[0] === 'p' ? Math.exp(v[np + i]) : 0)) : media(v, 'e')
  const s = e.sabe, temMedida = !!(s.larg || s.alt || s.prof)
  const res = (v: number[]) => {
    const k = cam(v), o: number[] = []
    for (const [n, p] of obs(v, k)) { const q = projeta(k, p); if (q) o.push((q[0] - pts[n][0]) / sig, (q[1] - pts[n][1]) / sig); else o.push(900, 900) }
    o.push((v[6] - Math.log(f0)) / sf, v[2] / .06, v[1] / .5, (v[4] - (s.cel ?? 1.5)) / (temMedida ? .6 : .08))
    if (s.larg) o.push(Math.log(larg(v) / s.larg) / .004); if (s.alt) o.push(Math.log(alt(v) / s.alt) / .004); if (s.prof && temP) o.push(Math.log(prof(v) / s.prof) / .004)
    if (!fr) for (const a of ['e', 'd']) { const i = pontas.findIndex(([n]) => n === a + '0'), j = pontas.findIndex(([n]) => n === a + '1'); if (i >= 0 && j >= 0) o.push((v[np + i] - v[np + j]) / .08) } // a ponta de cima e a de baixo ficam na mesma linha de prumo
    return o
  }
  const custo = (r: number[]) => r.reduce((a, x) => a + x * x, 0)
  const jac = (v: number[], r: number[]) => { const J: number[][] = []; for (let i = 0; i < v.length; i++) { const h = 1e-6, w = [...v]; w[i] += h; const q = res(w); J.push(r.map((x, k) => (q[k] - x) / h)) } return J }
  const normal = (J: number[][]) => J.map(a => J.map(b => a.reduce((t, x, i) => t + x * b[i], 0)))
  let melhor: { v: number[]; c: number } | null = null
  const altPx = fr ? (Math.hypot(pts.te[0] - pts.be[0], pts.te[1] - pts.be[1]) + Math.hypot(pts.td[0] - pts.bd[0], pts.td[1] - pts.bd[1])) / 2 : Math.hypot(pts.c1[0] - pts.c0[0], pts.c1[1] - pts.c0[1]), largPx = fr ? Math.hypot(pts.td[0] - pts.te[0], pts.td[1] - pts.te[1]) : 0
  const H0 = s.alt ?? 2.6, dist = f0 * H0 / Math.max(altPx, 1), L0 = fr ? largPx / Math.max(altPx, 1) * H0 : 0
  for (const g of fr ? [0, .45, -.45] : [.785, .4, 1.17]) for (const b of [0, -.25]) {
    const c: P3 = fr ? [L0 / 2 + Math.sin(g) * dist, 1.5, Math.cos(g) * dist] : [Math.sin(g) * dist, 1.5, Math.cos(g) * dist]
    let v = [g, b, 0, ...c, Math.log(f0), Math.log(H0), ...(fr ? [Math.log(Math.max(L0, .3))] : []), ...pontas.map(() => Math.log(Math.max(.3, dist * (fr ? .5 : .7))))], r = res(v), q = custo(r), lam = 1e-2
    for (let i = 0; i < 90; i++) {
      const J = jac(v, r), A = normal(J), B = J.map(a => -a.reduce((t, x, k) => t + x * r[k], 0)); let andou = false
      for (let t = 0; t < 7; t++) { const d = resolve(A.map((l, x) => l.map((y, z) => x === z ? y * (1 + lam) + 1e-9 : y)), B); if (d) { const w = v.map((x, k) => x + Math.max(-.6, Math.min(.6, d[k]))), rr = res(w), qq = custo(rr); if (qq < q) { const p = q - qq; v = w; r = rr; q = qq; lam = Math.max(1e-9, lam / 6); andou = p > 1e-9 * q; break } } lam *= 5 }
      if (!andou) break
    }
    if (!melhor || q < melhor.c) melhor = { v, c: q }
  }
  if (!melhor || !Number.isFinite(melhor.c)) return null
  const v = melhor.v, k = cam(v), r = res(v), J = jac(v, r), A = normal(J), n = v.length
  // margem: o quanto a medida muda se as marcas estiverem um pouco fora. Mais 1% pela curvatura da lente.
  const margem = (f: (v: number[]) => number) => { const x = f(v), g = v.map((_, i) => { const w = [...v]; w[i] += 1e-5; return (f(w) - x) / 1e-5 }), y = resolve(A.map((l, i) => l.map((a, j) => i === j ? a * (1 + 1e-10) : a)), g); return y ? 2 * Math.sqrt(Math.max(0, g.reduce((t, a, i) => t + a * y[i], 0))) + x * .01 : x }
  const ds = obs(v, k).map(([nm, p]) => { const q = projeta(k, p); return q ? Math.hypot(q[0] - pts[nm][0], q[1] - pts[nm][1]) : diag }), erro = ds.reduce((a, x) => a + x, 0) / ds.length / diag * 100
  const pior = obs(v, k)[ds.indexOf(Math.max(...ds))][0]; void n; // se só fecha com uma lente muito diferente da real, as marcas estão erradas
  const dentro = k.c[1] > .2 && k.c[2] > 0 && Math.abs(v[6] - Math.log(f0)) < 3 * sf && Math.abs(v[2]) < .3
  return { cam: k, larg: larg(v), alt: alt(v), prof: prof(v), mais: { larg: margem(larg), alt: margem(alt), prof: margem(prof) }, erro, pior, ok: erro < 1.2 && dentro }
}
