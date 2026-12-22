import type { Lado, Mod, Montagem } from '../montagem/tipos'
import { existente } from '../montagem/moldes'
import { compLado, porEsquerda } from '../montagem/regras'
import { tipo } from '../montagem/modulos'
import { noPlano, projeta, type Caixa, type Camera, type Modo, type P2, type P3 } from './camera'
/* Da foto medida para o espaço em 3D. Metros aqui dentro; mm no espaço. */
/** a, b = ao longo da parede, em metros: a partir da esquerda no fundo, a partir do fundo nas laterais. */
export interface Visto { id: string; t: string; l: Lado; a: number; b: number; z0: number; z1: number }
export interface Fim { w: number; d: number; /** a ponta apareceu inteira na foto */ vistoW: boolean; vistoD: boolean }
/** Tamanho do ambiente. Se a bolinha da ponta não é o fim da parede, o lugar vai pelo menos até onde a pessoa estava. */
export function fim(c: Caixa, modo: Modo, acaba: { w?: boolean; d?: boolean }): Fim {
  const vai = (v: number, cam: number, visto?: boolean) => visto ? v : Math.max(v, cam + .3), vistoW = modo === 'frente' || !!acaba.w
  return { w: modo === 'frente' ? c.larg : vai(c.larg, c.cam.c[0], acaba.w), d: vai(c.prof, c.cam.c[2], acaba.d && c.prof > 0), vistoW, vistoD: !!acaba.d && c.prof > 0 }
}
export const paredesVistas = (m: Modo): Lado[] => m === 'canto' ? ['fundo', 'esq'] : ['fundo', 'esq', 'dir']
export const comp = (l: Lado, f: { w: number; d: number }) => l === 'fundo' || l === 'frente' ? f.w : f.d
/** O que tem fundo é marcado pela face da frente. */
export const recuo = (t: string) => { const q = tipo(t); return !q || q.onde === 'vao' || q.ponto ? 0 : q.d / 1000 }
export const ponto3 = (l: Lado, s: number, z: number, r: number, w: number): P3 => l === 'fundo' ? [s, z, r] : l === 'esq' ? [r, z, s] : [w - r, z, s]
export function tocou(k: Camera, q: P2, l: Lado, r: number, w: number): [number, number] | null { const p = l === 'fundo' ? noPlano(k, q, 2, r) : noPlano(k, q, 0, l === 'esq' ? r : w - r); return p && [l === 'fundo' ? p[0] : p[2], p[1]] }
/** Parede que aparece neste ponto da foto. */
export function qualParede(k: Camera, q: P2, m: Modo, w: number): Lado { let r: Lado = 'fundo', d = Infinity; for (const l of paredesVistas(m)) { const p = tocou(k, q, l, 0, w); if (!p || p[0] < -.02) continue; const P = ponto3(l, p[0], p[1], 0, w), x = Math.hypot(P[0] - k.c[0], P[1] - k.c[1], P[2] - k.c[2]); if (x < d) { d = x; r = l } } return r }
export const quadro = (k: Camera, v: Visto, w: number) => ([[v.a, v.z1], [v.b, v.z1], [v.b, v.z0], [v.a, v.z0]] as P2[]).map(([s, z]) => projeta(k, ponto3(v.l, s, z, recuo(v.t), w)))
/** Coisa nova, com tamanho comum, centrada onde a pessoa tocou. */
export function novoVisto(id: string, t: string, l: Lado, s: number, z: number, L: number, H: number): Visto {
  const q = tipo(t)!, w = Math.min(q.w / 1000, L), a = Math.min(Math.max(0, s - w / 2), L - w), h = Math.min(q.h / 1000, H), z0 = q.z === undefined ? 0 : Math.min(Math.max(0, z - h / 2), H - h); return { id, t, l, a, b: a + w, z0, z1: z0 + h }
}
export function limita(v: Visto, L: number, H: number): Visto {
  const q = tipo(v.t)!, lim = (x: number, a: number, b: number) => Math.min(Math.max(x, a), Math.max(a, b)); if (q.ponto) { const w = q.w / 1000, h = q.h / 1000, a = lim(v.a, 0, L - w), z = lim(v.z0, 0, H - h); return { ...v, a, b: a + w, z0: z, z1: z + h } }
  const a = lim(v.a, 0, L - .05), z0 = q.z === undefined ? 0 : lim(v.z0, 0, H - .05); return { ...v, a, b: lim(v.b, a + .05, L), z0, z1: lim(v.z1, z0 + .05, H) }
}
const mm = (v: number) => Math.round(v * 100) * 10
export function montar(base: Montagem, c: { w: number; d: number; h: number }, itens: Visto[], lados: Partial<Record<Lado, boolean>>): Montagem {
  const g: Montagem = { ...base, w: Math.max(800, mm(c.w)), d: Math.max(800, mm(c.d)), h: Math.max(1800, mm(c.h)), paredes: { ...base.paredes }, mods: [] }
  for (const l of Object.keys(lados) as Lado[]) g.paredes[l] = lados[l] ? 'cheia' : 'nao'
  for (const v of itens) { const q = tipo(v.t); if (!q || (q.onde === 'vao' && !q.ponto && g.paredes[v.l] === 'nao')) continue; const L = compLado(g, v.l), w = q.ponto ? q.w : Math.min(L, Math.max(q.lw?.[0] ?? 50, mm(v.b - v.a))), h = q.ponto ? q.h : Math.min(g.h, Math.max(q.lh?.[0] ?? 50, mm(v.z1 - v.z0))), e = v.l === 'esq' ? L - mm(v.b) : mm(v.a), m: Mod = { ...existente(v.t, g, v.l, 0), id: v.id, w, h, ...(q.z !== undefined ? { z: Math.min(mm(v.z0), Math.max(0, g.h - h)) } : {}) }; g.mods.push(porEsquerda(m, g, v.l, Math.min(Math.max(0, e), L - w))) }
  return g
}
export interface Pixels { w: number; h: number; d: Uint8ClampedArray }
/** Estica a parede ou o piso da foto até ficar de frente. O que não apareceu na foto recebe a cor da mesma altura. */
export function endireita(k: Camera, im: Pixels, sup: Lado | 'piso', f: { w: number; d: number; h: number }, escala = 1): { px: Uint8ClampedArray<ArrayBuffer>; w: number; h: number; visto: number; cor: [number, number, number] } {
  const L = sup === 'piso' ? f.w : comp(sup, f), H = sup === 'piso' ? f.d : f.h, q = Math.min(220, 1024 / Math.max(L, H)) * escala, w = Math.max(8, Math.round(L * q)), h = Math.max(8, Math.round(H * q)), px = new Uint8ClampedArray(w * h * 4), ok = new Uint8Array(w * h), t = [0, 0, 0]; let n = 0
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = (x + .5) / q, v = (y + .5) / q, p = projeta(k, sup === 'piso' ? [s, 0, H - v] : ponto3(sup, s, H - v, 0, f.w)); if (!p || p[0] < 0 || p[1] < 0 || p[0] >= im.w - 1 || p[1] >= im.h - 1) continue; const X = Math.floor(p[0]), Y = Math.floor(p[1]), fx = p[0] - X, fy = p[1] - Y, i = (Y * im.w + X) * 4, o = (y * w + x) * 4; for (let c = 0; c < 3; c++) { const r = (im.d[i + c] * (1 - fx) + im.d[i + 4 + c] * fx) * (1 - fy) + (im.d[i + im.w * 4 + c] * (1 - fx) + im.d[i + im.w * 4 + 4 + c] * fx) * fy; px[o + c] = r; t[c] += r } px[o + 3] = 255; ok[y * w + x] = 1; n++ }
  const cor = (n ? t.map(v => Math.round(v / n)) : [201, 194, 180]) as [number, number, number]
  for (let y = 0; y < h; y++) { const s = [0, 0, 0]; let m = 0; for (let x = 0; x < w; x++) if (ok[y * w + x]) { const o = (y * w + x) * 4; for (let c = 0; c < 3; c++) s[c] += px[o + c]; m++ } const u = Math.min(1, m / (w * .25)); for (let x = 0; x < w; x++) if (!ok[y * w + x]) { const o = (y * w + x) * 4; for (let c = 0; c < 3; c++) px[o + c] = m && sup !== 'piso' ? s[c] / m * u + cor[c] * (1 - u) : cor[c]; px[o + 3] = 255 } }
  // a beira do piso é o que aparece na espessura dele: cor lisa, sem risco
  if (sup === 'piso') for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < 6 || y < 6 || x > w - 7 || y > h - 7) for (let c = 0; c < 3; c++) px[(y * w + x) * 4 + c] = cor[c]
  return { px, w, h, visto: n / (w * h), cor }
}
