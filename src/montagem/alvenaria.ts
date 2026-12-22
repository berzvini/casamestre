import { dims } from './modulos'
import { ladoDe } from './regras'
import type { Mod, Montagem } from './tipos'
/* Base de bancada em blocos, calculada com o bloco que a pessoa tem na mão. O mesmo cálculo desenha o 3D, conta as peças e escreve o passo a passo. Não é cálculo estrutural. */
export interface Bloco { c: number; e: number; h: number; j: number }
export const BLOCO: Bloco = { c: 190, e: 90, h: 190, j: 10 }
export const BLOCOS: { nome: string; b: Bloco }[] = [{ nome: 'Bloco 9 × 19 × 19', b: BLOCO }, { nome: 'Bloco 9 × 19 × 39', b: { c: 390, e: 90, h: 190, j: 10 } }, { nome: 'Bloco 14 × 19 × 39', b: { c: 390, e: 140, h: 190, j: 10 } }, { nome: 'Tijolo maciço 9 × 5 × 19', b: { c: 190, e: 90, h: 50, j: 10 } }]
export const blocoDe = (g: Montagem): Bloco => g.real?.bloco ?? BLOCO
export const ALV = new Set(['bancada-tijolo', 'bancada-tijolo-pia', 'balcao'])
export const espTampo = (m: Mod) => m.t === 'balcao' ? 45 : 35
export interface Muro { nome: string; /** centro e tamanho, no eixo do módulo */ x: number; z: number; w: number; d: number }
export interface Peca { x: number; y: number; z: number; w: number; h: number; d: number; fiada: number }
export interface Base { muros: Muro[]; alvo: number; fiadas: number; sobra: number; pecas: Peca[]; vao: number; volume: number }
export function baseAlvenaria(m: Mod, g: Montagem): Base {
  const { w, d, h } = dims(m), b = blocoDe(g), alvo = h - espTampo(m), n = Math.max(1, Math.round(w / 900)), vao = (w - b.e * (n + 1)) / n, muros: Muro[] = [], px = (i: number) => -w / 2 + b.e / 2 + i * (vao + b.e)
  if (m.t === 'balcao') { const f = Math.round(d * .55), z0 = -d * .12 - f / 2; muros.push({ nome: 'Parede da frente', x: 0, z: z0 + f - b.e / 2, w, d: b.e }); for (let i = 0; i <= n; i++) muros.push({ nome: `Apoio ${i + 1}`, x: px(i), z: z0 + (f - b.e) / 2, w: b.e, d: f - b.e }) }
  else { const atras = g.paredes[ladoDe(m.rot)] !== 'cheia', c = d - 30 - (atras ? b.e : 0); if (atras) muros.push({ nome: 'Parede de trás', x: 0, z: -d / 2 + b.e / 2, w, d: b.e }); for (let i = 0; i <= n; i++) muros.push({ nome: `Apoio ${i + 1}`, x: px(i), z: -d / 2 + (atras ? b.e : 0) + c / 2, w: b.e, d: c }) }
  const passo = b.h + b.j, fiadas = Math.max(1, Math.floor((alvo + 2) / passo)), pecas: Peca[] = []
  for (let k = 0; k < fiadas; k++) for (const u of muros) { const v = u.d > u.w, L = v ? u.d : u.w, ini = -L / 2; let p = 0, prim = k % 2 === 1; while (p < L - 25) { const t = Math.min(prim ? (b.c - b.j) / 2 : b.c, L - p); prim = false; if (t >= 25) pecas.push({ x: v ? u.x : u.x + ini + p + t / 2, z: v ? u.z + ini + p + t / 2 : u.z, y: k * passo + b.j, w: v ? b.e : t, d: v ? t : b.e, h: b.h, fiada: k }); p += t + b.j } }
  return { muros, alvo, fiadas, sobra: Math.round(alvo - fiadas * passo), pecas, vao, volume: muros.reduce((s, u) => s + u.w * u.d, 0) * alvo / 1e9 }
}
/** Volume das juntas, em m³: volume da parede menos o volume dos blocos. */
export const volumeJuntas = (b: Base) => Math.max(0, b.muros.reduce((s, u) => s + u.w * u.d, 0) * (b.alvo - b.sobra) / 1e9 - b.pecas.reduce((s, p) => s + p.w * p.h * p.d, 0) / 1e9)
