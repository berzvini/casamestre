import { base, centroZ, cubaDe, dims, itens, planta, sobraDe, temPia, tipo, tipoItem } from './modulos'
import { ladoDe } from './regras'
import { ehInox, feitoDe } from './tampos'
import { LADOS, type Lado, type Mod, type Montagem } from './tipos'
/* Base de bancada em blocos, calculada com o bloco que a pessoa tem na mão. O mesmo cálculo desenha o 3D, conta as peças e escreve o passo a passo. Não é cálculo estrutural. */
export interface Bloco { c: number; e: number; h: number; j: number }
export const BLOCO: Bloco = { c: 190, e: 90, h: 190, j: 10 }
export const BLOCOS: { nome: string; b: Bloco }[] = [{ nome: 'Bloco 9 × 19 × 19', b: BLOCO }, { nome: 'Bloco 9 × 19 × 39', b: { c: 390, e: 90, h: 190, j: 10 } }, { nome: 'Bloco 14 × 19 × 39', b: { c: 390, e: 140, h: 190, j: 10 } }, { nome: 'Tijolo maciço 9 × 5 × 19', b: { c: 190, e: 90, h: 50, j: 10 } }]
export const blocoDe = (g: Montagem): Bloco => g.real?.bloco ?? BLOCO
export const ALV = new Set(['bancada-tijolo', 'bancada-tijolo-solta', 'bancada-tijolo-pia', 'bancada-tijolo-inox', 'balcao', 'banco-tijolo', 'lenheiro', 'mureta', 'floreira-tijolo'])
/** Parede de bloco que termina sem tampo. */
export const SEM_TAMPO = new Set(['mureta', 'floreira-tijolo'])
export const TC = 60 // tampo de concreto feito na obra
const acTampo = (m: Mod, g: Montagem) => m.ac?.tampo ?? g.ac.tampo
export const espTampo = (m: Mod, g: Montagem) => SEM_TAMPO.has(m.t) ? 0 : ehInox(m.t) ? g.real?.compras?.tampo ?? 30 : feitoDe(m, g) ? g.real?.compras?.tampo ?? feitoDe(m, g)!.e : deConcreto(m, g) ? TC : g.real?.compras?.tampo ?? (m.t === 'balcao' ? 45 : acTampo(m, g) === 'concreto' ? TC : 35)
export { cubaDe }
export interface Furo { t: string; x: number; z: number; w: number; d: number }
/** Buracos do tampo, no eixo da bancada. O 3D, a base e o tampo usam a mesma conta. */
export const furosDe = (m: Mod): Furo[] => itens(m).filter(i => tipoItem(i.t)!.furo).map(i => ({ t: i.t, x: i.x - dims(m).w / 2, z: (i.t === 'cuba' ? 25 : 0) + centroZ(m), w: i.w, d: i.d })).sort((a, b) => a.x - b.x)
export type Ponta = 'esq' | 'dir'
/** Parede que encosta no fundo ou nas pontas da bancada, vista de quem fica de frente para ela. */
export function paredeEm(m: Mod, g: Montagem, k: 'fundo' | Ponta): Lado | null {
  if (tipo(m.t)?.onde !== 'parede') return null; const l = ladoDe(m.rot), i = LADOS.indexOf(l), s = k === 'fundo' ? l : LADOS[(i + (k === 'esq' ? 3 : 1)) % 4], p = planta(m), f = s === 'fundo' ? p.y : s === 'frente' ? g.d - p.y - p.d : s === 'esq' ? p.x : g.w - p.x - p.w
  return f < 30 && (g.paredes[s] === 'cheia' || (g.paredes[s] === 'meia' && (g.real?.muros[s]?.h ?? 1000) >= base(m, g) + dims(m).h - 45)) ? s : null
}
/** A parede que já existe faz o papel do fundo? Sem resposta, vale para parede inteira. */
export const usaFundo = (m: Mod, g: Montagem) => { const l = paredeEm(m, g, 'fundo'); return !!l && !sobraDe(m).tras && (m.usa?.fundo ?? g.paredes[l] === 'cheia') }
/** Constrói parede de trás? Em lado aberto a pessoa escolhe. */
export const temTras = (m: Mod, g: Montagem) => !usaFundo(m, g) && (!!paredeEm(m, g, 'fundo') || m.sob?.tras !== false)
export const usaPonta = (m: Mod, g: Montagem, k: Ponta) => !sobraDe(m)[k] && m.usa?.[k] === true && !SEM_TAMPO.has(m.t) && m.t !== 'balcao' && !!paredeEm(m, g, k)
/** Centro de cada apoio: vãos de até 90 cm e nenhum apoio embaixo de buraco do tampo. Ponta presa na parede tem centro fora da bancada. */
export function centros(w: number, e: number, furos: { x: number; w: number }[] = [], usa: { esq?: boolean; dir?: boolean } = {}): number[] {
  const a = -w / 2 + (usa.esq ? -e / 2 : e / 2), b = w / 2 + (usa.dir ? e / 2 : -e / 2), P = 900 + e, nao = furos.map(q => [q.x - q.w / 2 - e / 2 - 20, q.x + q.w / 2 + e / 2 + 20]), pode = (x: number) => x >= a + e + 60 && x <= b - e - 60 && !nao.some(([i, f]) => x > i + .5 && x < f - .5), beira = nao.flat().filter(pode), n0 = Math.max(1, Math.ceil((b - a) / P - .001)), folga = (c: number[]) => Math.max(...c.slice(1).map((x, i) => x - c[i]))
  for (let n = n0; n < n0 + 3; n++) { const c = [a]; for (let i = 1; i < n; i++) { const x = a + i * (b - a) / n, v = pode(x) ? x : [...beira].sort((p, q) => Math.abs(p - x) - Math.abs(q - x))[0]; if (v !== undefined && v - c[c.length - 1] >= e + 60) c.push(v) } c.push(b); if (folga(c) <= P + .5) return c }
  const c = [a]; for (let k = 0; k < 40 && b - c[c.length - 1] > P + .5; k++) { const p = c[c.length - 1], op = [p + P, ...beira].filter(x => pode(x) && x >= p + e + 60), v = op.filter(x => x <= p + P + .5).sort((x, y) => y - x)[0] ?? op.sort((x, y) => x - y)[0]; if (v === undefined) break; c.push(v) } return [...c, b]
}
/** Onde caem os apoios desta bancada, já desviando da cuba, do cooktop e dos canos marcados na parede. */
export function eixos(m: Mod, g: Montagem): { x: number[]; esq: boolean; dir: boolean } {
  const { w: W, h } = dims(m), sb = sobraDe(m), w = Math.max(200, W - sb.esq - sb.dir), dx = (sb.esq - sb.dir) / 2, e = blocoDe(g).e, l = ladoDe(m.rot), canos = temPia(m) && usaFundo(m, g) ? g.mods.filter(p => !p.sai && ['ponto-agua', 'ponto-esgoto'].includes(p.t) && ladoDe(p.rot) === l && base(p, g) < base(m, g) + h).map(p => ({ x: noEixo(m, p.x, p.y) - dx, w: 60 })).filter(p => Math.abs(p.x) < w / 2) : [], furos = furosDe(m).map(q => ({ ...q, x: q.x - dx })), mao = m.sob?.ap, f0 = (u: { esq?: boolean; dir?: boolean }) => { const todos = centros(w, e, [...furos, ...canos], u); return canos.length && Math.max(...todos.slice(1).map((x, i) => x - todos[i] - e)) > 900 ? centros(w, e, furos, u) : todos }
  const f = (u: { esq?: boolean; dir?: boolean }) => { if (!mao) return f0(u).map(x => x + dx); const a = dx - w / 2 + (u.esq ? -e / 2 : e / 2), b = dx + w / 2 + (u.dir ? e / 2 : -e / 2), c = [a]; for (const v of mao.map(v => v - W / 2).sort((p, q) => p - q)) if (v - c[c.length - 1] >= e + 40 && b - v >= e + 40) c.push(v); return [...c, b] }
  const u = { esq: usaPonta(m, g, 'esq'), dir: usaPonta(m, g, 'dir') }, x = f(u); return x.length - Number(u.esq) - Number(u.dir) > 0 ? { x, ...u } : { x: f({}), esq: false, dir: false }
}
/** Posição de um ponto do espaço ao longo da bancada, com zero no meio dela. */
export const noEixo = (m: Mod, x: number, y: number) => { const a = -m.rot * Math.PI / 180; return (x - m.x) * Math.round(Math.cos(a)) - (y - m.y) * Math.round(Math.sin(a)) }
/** Só vira concreto feito pela própria pessoa a bancada apoiada em paredes de bloco, sem balanço. */
export const deConcreto = (m: Mod, g: Montagem) => { if (!/^bancada-tijolo|^banco-tijolo|^lenheiro/.test(m.t) || ehInox(m.t) || acTampo(m, g) !== 'concreto') return false; const k = eixos(m, g); const s = sobraDe(m); return !k.esq && !k.dir && !s.esq && !s.dir && !s.tras && s.frente <= 30 && vaos(m, g).every(v => v <= 900) }
/** Espaço livre entre um apoio e outro, da esquerda para a direita. */
export const vaos = (m: Mod, g: Montagem) => { const { x } = eixos(m, g), e = blocoDe(g).e; return x.slice(1).map((v, i) => v - x[i] - e) }
/** Quantidades do tampo de concreto. Medidas de partida, que um profissional confirma antes. Não é cálculo estrutural. */
export function concreto(m: Mod, g: Montagem) {
  const { w, d } = dims(m), L = w - 50, P = d - 50, nl = Math.ceil(P / 150) + 1, nc = Math.ceil(L / 150) + 1, furos = furosDe(m), esc = vaos(m, g).reduce((s, v) => s + 2 * Math.max(1, Math.ceil(v / 500)), 0), ref = furos.reduce((s, q) => s + 2 * (q.w + 400) + 2 * P, 0)
  return { L, P, nl, nc, furos, vol: w * d * TC / 1e9, ferro: (nl * L + nc * P + ref) / 1000, nos: nl * nc, calcos: Math.ceil(L / 400) * Math.ceil(P / 400) + 2, esc, lados: (w + 2 * d) / 1000, area: w * d / 1e6, peso: w * d * TC / 1e9 * 2500 }
}
export interface Vao { /** começo e fim do espaço livre, a partir da ponta esquerda */ a: number; b: number; w: number; t: string }
const MAD = /^bancada(-pia|-cooktop|-inox)?$/
/** Dá para escolher o que vai em cada vão? */
export const temVaos = (m: Mod) => MAD.test(m.t) || /^bancada-tijolo/.test(m.t)
export const deMadeira = (m: Mod) => MAD.test(m.t)
/** Cada espaço embaixo do tampo, da esquerda para a direita. */
export function partes(m: Mod, g: Montagem): Vao[] {
  const { w } = dims(m), t = m.sob?.vaos ?? []; if (deMadeira(m)) { const n = Math.max(1, Math.round(w / 500)), c = [0, ...(m.sob?.ap ?? Array.from({ length: n - 1 }, (_, i) => Math.round((i + 1) * w / n))).filter(v => v > 60 && v < w - 60).sort((p, q) => p - q), w]; return c.slice(1).map((b, i) => ({ a: c[i], b, w: b - c[i], t: t[i] ?? (m.sob?.ap || w <= 1000 || i < c.length - 2 ? 'portas' : 'gavetas') })) }
  const x = eixos(m, g).x, e = blocoDe(g).e; return x.slice(1).map((b, i) => ({ a: x[i] + (w + e) / 2, b: b + (w - e) / 2, w: b - x[i] - e, t: t[i] ?? 'livre' }))
}
/** Fundo livre dentro do vão, da parede de trás até a frente do apoio. */
export const vaoFundo = (m: Mod, g: Montagem) => baseAlvenaria(m, g).muros.find(u => u.nome.startsWith('Apoio'))?.d ?? dims(m).d
export interface Muro { nome: string; /** centro e tamanho, no eixo do módulo */ x: number; z: number; w: number; d: number }
export interface Peca { x: number; y: number; z: number; w: number; h: number; d: number; fiada: number }
export interface Base { muros: Muro[]; alvo: number; fiadas: number; sobra: number; pecas: Peca[]; vao: number; volume: number }
export function baseAlvenaria(m: Mod, g: Montagem): Base {
  const { w, d, h } = dims(m), b = blocoDe(g), alvo = h - espTampo(m, g), ex = eixos(m, g), cs = ex.x.slice(ex.esq ? 1 : 0, ex.dir ? -1 : undefined), n = cs.length - 1, vao = SEM_TAMPO.has(m.t) ? 0 : Math.max(...vaos(m, g)), muros: Muro[] = [], px = (i: number) => cs[i]
  if (m.t === 'mureta') muros.push({ nome: 'Parede da mureta', x: 0, z: 0, w, d: b.e })
  else if (m.t === 'floreira-tijolo') { for (const k of [1, -1]) muros.push({ nome: k > 0 ? 'Parede da frente' : 'Parede de trás', x: 0, z: k * (d - b.e) / 2, w, d: b.e }); for (const k of [-1, 1]) muros.push({ nome: k < 0 ? 'Lado esquerdo' : 'Lado direito', x: k * (w - b.e) / 2, z: 0, w: b.e, d: d - 2 * b.e }) }
  else if (m.t === 'balcao') { const f = Math.round(d * .55), z0 = -d * .12 - f / 2; muros.push({ nome: 'Parede da frente', x: 0, z: z0 + f - b.e / 2, w, d: b.e }); for (let i = 0; i <= n; i++) muros.push({ nome: `Apoio ${i + 1}`, x: px(i), z: z0 + (f - b.e) / 2, w: b.e, d: f - b.e }) }
  else { const s = sobraDe(m), atras = temTras(m, g), z0 = -d / 2 + s.tras, c = Math.max(b.e, d - s.frente - s.tras - (atras ? b.e : 0)), bw = Math.max(200, w - s.esq - s.dir), bx = (s.esq - s.dir) / 2; if (atras) muros.push({ nome: 'Parede de trás', x: bx, z: z0 + b.e / 2, w: bw, d: b.e })
    m.sob?.vaos?.forEach((v, i) => { const a = ex.x[i], q = ex.x[i + 1]; if (v === 'fechado' && q !== undefined && q - a - b.e - 2 * b.j > 40) muros.push({ nome: `Frente do vão ${i + 1}`, x: (a + q) / 2, z: d / 2 - s.frente - b.e / 2, w: q - a - b.e - 2 * b.j, d: b.e }) }); for (let i = 0; i <= n; i++) muros.push({ nome: `Apoio ${i + 1}`, x: px(i), z: z0 + (atras ? b.e : 0) + c / 2, w: b.e, d: c }) }
  const passo = b.h + b.j, fiadas = Math.max(1, Math.floor((alvo + 2) / passo)), pecas: Peca[] = []
  for (let k = 0; k < fiadas; k++) for (const u of muros) { const v = u.d > u.w, L = v ? u.d : u.w, ini = -L / 2; let p = 0, prim = k % 2 === 1; while (p < L - 25) { const t = Math.min(prim ? (b.c - b.j) / 2 : b.c, L - p); prim = false; if (t >= 25) pecas.push({ x: v ? u.x : u.x + ini + p + t / 2, z: v ? u.z + ini + p + t / 2 : u.z, y: k * passo + b.j, w: v ? b.e : t, d: v ? t : b.e, h: b.h, fiada: k }); p += t + b.j } }
  return { muros, alvo, fiadas, sobra: Math.round(alvo - fiadas * passo), pecas, vao, volume: muros.reduce((s, u) => s + u.w * u.d, 0) * alvo / 1e9 }
}
/** Volume das juntas, em m³: volume da parede menos o volume dos blocos. */
export const volumeJuntas = (b: Base) => Math.max(0, b.muros.reduce((s, u) => s + u.w * u.d, 0) * (b.alvo - b.sobra) / 1e9 - b.pecas.reduce((s, p) => s + p.w * p.h * p.d, 0) / 1e9)
