import { dims } from './modulos'
import { ladoDe } from './regras'
import type { Mod, Montagem } from './tipos'
/* Base de bancada em blocos, calculada com o bloco que a pessoa tem na mão. O mesmo cálculo desenha o 3D, conta as peças e escreve o passo a passo. Não é cálculo estrutural. */
export interface Bloco { c: number; e: number; h: number; j: number }
export const BLOCO: Bloco = { c: 190, e: 90, h: 190, j: 10 }
export const BLOCOS: { nome: string; b: Bloco }[] = [{ nome: 'Bloco 9 × 19 × 19', b: BLOCO }, { nome: 'Bloco 9 × 19 × 39', b: { c: 390, e: 90, h: 190, j: 10 } }, { nome: 'Bloco 14 × 19 × 39', b: { c: 390, e: 140, h: 190, j: 10 } }, { nome: 'Tijolo maciço 9 × 5 × 19', b: { c: 190, e: 90, h: 50, j: 10 } }]
export const blocoDe = (g: Montagem): Bloco => g.real?.bloco ?? BLOCO
export const ALV = new Set(['bancada-tijolo', 'bancada-tijolo-pia', 'balcao', 'banco-tijolo', 'lenheiro', 'mureta', 'floreira-tijolo'])
/** Parede de bloco que termina sem tampo. */
export const SEM_TAMPO = new Set(['mureta', 'floreira-tijolo'])
export const TC = 60 // tampo de concreto feito na obra
const acTampo = (m: Mod, g: Montagem) => m.ac?.tampo ?? g.ac.tampo
export const espTampo = (m: Mod, g: Montagem) => SEM_TAMPO.has(m.t) ? 0 : m.t === 'balcao' ? 45 : acTampo(m, g) === 'concreto' ? TC : 35
/** Onde fica a cuba, no eixo da bancada. O 3D e a base usam a mesma conta. */
export const cubaDe = (w: number, d: number) => ({ x: w > 1180 ? -w * .12 : 0, w: Math.min(560, w * .5), d: Math.min(400, d - 170) })
/** Centro de cada apoio: vãos de até 90 cm e nenhum apoio embaixo da cuba. */
export function centros(w: number, e: number, pia: boolean, d = 600): number[] {
  const n = Math.max(1, Math.ceil((w - e) / (900 + e) - .001)), c = Array.from({ length: n + 1 }, (_, i) => -w / 2 + e / 2 + i * (w - e) / n); if (!pia) return c
  const q = cubaDe(w, d), f = q.w / 2 + e / 2 + 20, bate = (x: number) => Math.abs(x - q.x) < f - .5, livres = c.filter((x, i) => i === 0 || i === n || !bate(x)); if (livres.length === c.length) return c
  const cabe = (x: number) => x > c[0] + e + 60 && x < c[n] - e - 60, folga = (a: number[]) => Math.max(...a.slice(1).map((x, i) => x - a[i] - e)), op = [[q.x - f], [q.x + f], [q.x - f, q.x + f]].map(o => [...livres, ...o.filter(cabe)].sort((a, b) => a - b))
  return op.find(o => folga(o) <= 900) ?? op[2]
}
/** Só vira concreto feito pela própria pessoa a bancada apoiada em paredes de bloco, sem balanço. */
export const deConcreto = (m: Mod, g: Montagem) => /^bancada-tijolo|^banco-tijolo|^lenheiro/.test(m.t) && acTampo(m, g) === 'concreto' && baseAlvenaria(m, g).vao <= 900
/** Quantidades do tampo de concreto. Medidas de partida, que um profissional confirma antes. Não é cálculo estrutural. */
export function concreto(m: Mod, g: Montagem) {
  const { w, d } = dims(m), L = w - 50, P = d - 50, nl = Math.ceil(P / 150) + 1, nc = Math.ceil(L / 150) + 1, pia = m.t.endsWith('-pia'), q = cubaDe(w, d), x = centros(w, blocoDe(g).e, pia, d), vaos = x.slice(1).map((v, i) => v - x[i] - blocoDe(g).e), esc = vaos.reduce((s, v) => s + 2 * Math.max(1, Math.ceil(v / 500)), 0), ref = pia ? 2 * (q.w + 400) + 2 * P : 0
  return { L, P, nl, nc, pia, vol: w * d * TC / 1e9, ferro: (nl * L + nc * P + ref) / 1000, nos: nl * nc, calcos: Math.ceil(L / 400) * Math.ceil(P / 400) + 2, esc, lados: (w + 2 * d) / 1000, area: w * d / 1e6, peso: w * d * TC / 1e9 * 2500, cuba: q }
}
export interface Muro { nome: string; /** centro e tamanho, no eixo do módulo */ x: number; z: number; w: number; d: number }
export interface Peca { x: number; y: number; z: number; w: number; h: number; d: number; fiada: number }
export interface Base { muros: Muro[]; alvo: number; fiadas: number; sobra: number; pecas: Peca[]; vao: number; volume: number }
export function baseAlvenaria(m: Mod, g: Montagem): Base {
  const { w, d, h } = dims(m), b = blocoDe(g), alvo = h - espTampo(m, g), cs = centros(w, b.e, m.t.endsWith('-pia'), d), n = cs.length - 1, vao = SEM_TAMPO.has(m.t) ? 0 : Math.max(...cs.slice(1).map((x, i) => x - cs[i] - b.e)), muros: Muro[] = [], px = (i: number) => cs[i]
  if (m.t === 'mureta') muros.push({ nome: 'Parede da mureta', x: 0, z: 0, w, d: b.e })
  else if (m.t === 'floreira-tijolo') { for (const k of [1, -1]) muros.push({ nome: k > 0 ? 'Parede da frente' : 'Parede de trás', x: 0, z: k * (d - b.e) / 2, w, d: b.e }); for (const k of [-1, 1]) muros.push({ nome: k < 0 ? 'Lado esquerdo' : 'Lado direito', x: k * (w - b.e) / 2, z: 0, w: b.e, d: d - 2 * b.e }) }
  else if (m.t === 'balcao') { const f = Math.round(d * .55), z0 = -d * .12 - f / 2; muros.push({ nome: 'Parede da frente', x: 0, z: z0 + f - b.e / 2, w, d: b.e }); for (let i = 0; i <= n; i++) muros.push({ nome: `Apoio ${i + 1}`, x: px(i), z: z0 + (f - b.e) / 2, w: b.e, d: f - b.e }) }
  else { const atras = g.paredes[ladoDe(m.rot)] !== 'cheia', c = d - 30 - (atras ? b.e : 0); if (atras) muros.push({ nome: 'Parede de trás', x: 0, z: -d / 2 + b.e / 2, w, d: b.e }); for (let i = 0; i <= n; i++) muros.push({ nome: `Apoio ${i + 1}`, x: px(i), z: -d / 2 + (atras ? b.e : 0) + c / 2, w: b.e, d: c }) }
  const passo = b.h + b.j, fiadas = Math.max(1, Math.floor((alvo + 2) / passo)), pecas: Peca[] = []
  for (let k = 0; k < fiadas; k++) for (const u of muros) { const v = u.d > u.w, L = v ? u.d : u.w, ini = -L / 2; let p = 0, prim = k % 2 === 1; while (p < L - 25) { const t = Math.min(prim ? (b.c - b.j) / 2 : b.c, L - p); prim = false; if (t >= 25) pecas.push({ x: v ? u.x : u.x + ini + p + t / 2, z: v ? u.z + ini + p + t / 2 : u.z, y: k * passo + b.j, w: v ? b.e : t, d: v ? t : b.e, h: b.h, fiada: k }); p += t + b.j } }
  return { muros, alvo, fiadas, sobra: Math.round(alvo - fiadas * passo), pecas, vao, volume: muros.reduce((s, u) => s + u.w * u.d, 0) * alvo / 1e9 }
}
/** Volume das juntas, em m³: volume da parede menos o volume dos blocos. */
export const volumeJuntas = (b: Base) => Math.max(0, b.muros.reduce((s, u) => s + u.w * u.d, 0) * (b.alvo - b.sobra) / 1e9 - b.pecas.reduce((s, p) => s + p.w * p.h * p.d, 0) / 1e9)
