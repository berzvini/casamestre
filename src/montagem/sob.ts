import { ALV, blocoDe, deMadeira, eixos, paredeEm, partes } from './alvenaria'
import { ajeitar } from './ideias'
import { dims, sobraDe, tipo } from './modulos'
import { conferir, daEsquerda, ladoDe, porEsquerda } from './regras'
import type { Mod, Montagem } from './tipos'
import { uid } from '../domain/util'
/* Bancada sob medida: a pessoa decide apoios, vãos, sobra do tampo e continuação. Cada função devolve a peça nova. */
const MIN = 100
/** Grossura do apoio. Em móvel, a divisão é só uma linha. */
export const grossura = (m: Mod, g: Montagem) => deMadeira(m) ? 0 : blocoDe(g).e
/** Meio de cada apoio, com as pontas, a partir da ponta esquerda do tampo. */
export const apoiosDe = (m: Mod, g: Montagem): number[] => { const w = dims(m).w; if (deMadeira(m)) { const p = partes(m, g); return [0, ...p.map(v => v.b)] } return eixos(m, g).x.map(x => Math.round(x + w / 2)) }
/** Grava a posição de agora, para nada mudar de lugar sozinho depois. */
const prende = (m: Mod, g: Montagem) => ({ ap: apoiosDe(m, g).slice(1, -1), vaos: partes(m, g).map(v => v.t) })
const grava = (m: Mod, ap: number[], vaos: string[]): Mod => ({ ...m, sob: { ...m.sob, ap, vaos } })
export const poeVao = (m: Mod, g: Montagem, i: number, t: string): Mod => { const p = prende(m, g); return grava(m, p.ap, p.vaos.map((v, k) => k === i ? t : v)) }
/** Divide um vão ao meio. Sem escolha, divide o maior. */
export function poeApoio(m: Mod, g: Montagem, i?: number): Mod | null {
  const p = prende(m, g), v = partes(m, g), k = i ?? v.reduce((a, x, n) => x.w > v[a].w ? n : a, 0), e = grossura(m, g); if (!v[k] || v[k].w < 2 * MIN + e || p.ap.length > 18) return null
  const x = Math.round((v[k].a + v[k].b) / 2); return grava(m, [...p.ap.slice(0, k), x, ...p.ap.slice(k)], [...p.vaos.slice(0, k + 1), p.vaos[k], ...p.vaos.slice(k + 1)])
}
/** n = número do apoio, contando a ponta esquerda como zero. As pontas ficam. */
export function tiraApoio(m: Mod, g: Montagem, n: number): Mod { const p = prende(m, g); if (n < 1 || n > p.ap.length) return m; return grava(m, p.ap.filter((_, k) => k !== n - 1), p.vaos.filter((_, k) => k !== n)) }
export const limApoio = (m: Mod, g: Montagem, n: number): [number, number] => { const a = apoiosDe(m, g), e = grossura(m, g); return [a[n - 1] + e + MIN, a[n + 1] - e - MIN] }
export function moveApoio(m: Mod, g: Montagem, n: number, x: number): Mod { const p = prende(m, g); if (n < 1 || n > p.ap.length) return m; const [a, b] = limApoio(m, g, n); return grava(m, p.ap.map((v, k) => k === n - 1 ? Math.round(Math.max(a, Math.min(b, x))) : v), p.vaos) }
/** Deixa um vão com a largura exata: serve para encaixar aparelho. */
export const limVao = (m: Mod, g: Montagem, i: number): [number, number] => { const v = partes(m, g); if (v.length < 2) return [v[0].w, v[0].w]; const o = i < v.length - 1 ? v[i + 1] : v[i - 1]; return [MIN, Math.round(v[i].w + o.w - MIN)] }
export function larguraVao(m: Mod, g: Montagem, i: number, w: number): Mod { const v = partes(m, g), a = apoiosDe(m, g), dif = w - v[i].w; if (v.length < 2) return m; return i < v.length - 1 ? moveApoio(m, g, i + 1, a[i + 1] + dif) : moveApoio(m, g, i, a[i] - dif) }
/** Volta a deixar o app escolher o lugar dos apoios, sem perder o resto. */
export function arrumar(m: Mod, g: Montagem): Mod { const v = m.sob?.vaos, n: Mod = { ...m, sob: { ...m.sob, ap: undefined, vaos: undefined } }, k = partes(n, g).length; return { ...n, sob: { ...n.sob, vaos: v && Array.from({ length: k }, (_, i) => v[Math.min(i, v.length - 1)]) } } }
export type LadoT = 'frente' | 'tras' | 'esq' | 'dir'
/** O tampo pode passar da base deste lado? Encostado na parede, não. */
export const podeSobrar = (m: Mod, g: Montagem, k: LadoT) => /^bancada-tijolo/.test(m.t) && (k === 'frente' || !paredeEm(m, g, k === 'tras' ? 'fundo' : k))
export function limSobra(m: Mod, k: LadoT): [number, number] { const t = tipo(m.t)!, q = dims(m), s = sobraDe(m)[k], [v, l] = k === 'esq' || k === 'dir' ? [q.w, t.lw!] : [q.d, t.ld!]; return [0, Math.max(s, Math.min(600, s + l[1] - v))] }
/** Aumenta só o tampo: a base fica do mesmo tamanho e no mesmo lugar. */
export function comSobra(m: Mod, g: Montagem, k: LadoT, v0: number): Mod {
  const [a, b] = limSobra(m, k), v = Math.max(a, Math.min(b, v0)), s = sobraDe(m), dv = v - s[k], q = dims(m), lado = k === 'esq' || k === 'dir', dx = k === 'esq' ? dv : 0; if (!dv) return m
  const n: Mod = { ...m, ...(lado ? { w: q.w + dv } : { d: q.d + dv }), ...(m.em ? { em: m.em.map(i => ({ ...i, x: i.x + dx })) } : {}), sob: { ...m.sob, ...(m.sob?.ap ? { ap: m.sob.ap.map(x => x + dx) } : {}), sobra: { ...m.sob?.sobra, [k]: v } } }
  if (tipo(m.t)!.onde === 'parede') { const l = ladoDe(m.rot); return porEsquerda(n, g, l, Math.max(0, daEsquerda(m, g) - dx)) }
  const r = -m.rot * Math.PI / 180, c = Math.round(Math.cos(r)), z = Math.round(Math.sin(r)), X = k === 'esq' ? -dv / 2 : k === 'dir' ? dv / 2 : 0, Z = k === 'tras' ? -dv / 2 : k === 'frente' ? dv / 2 : 0
  return { ...n, x: m.x + X * c + Z * z, y: m.y - X * z + Z * c }
}
const graves = (g: Montagem) => conferir(g).filter(p => p.nivel === 'erro').length
/** Continua a bancada fazendo canto, para a esquerda ou para a direita de quem está de frente. */
export function continuar(m: Mod, g: Montagem, k: 'esq' | 'dir'): Mod | null {
  const q = dims(m), r = -m.rot * Math.PI / 180, c = Math.round(Math.cos(r)), z = Math.round(Math.sin(r)), s = k === 'esq' ? -1 : 1, rot = (m.rot + (k === 'esq' ? 270 : 90)) % 360, antes = graves(g)
  for (const w of [2000, 1500, 1200, 1000, 800, 600, 400]) {
    const d = Math.min(q.d, 1200), X = s * (q.w - d) / 2, Z = q.d / 2 + w / 2, n: Mod = { id: uid(), t: 'bancada-tijolo-solta', x: m.x + X * c + Z * z, y: m.y - X * z + Z * c, rot, w, d, h: q.h, ...(m.ac ? { ac: m.ac } : {}) }, l = ladoDe(rot), hz = l === 'fundo' || l === 'frente', dist = l === 'fundo' ? n.y - d / 2 : l === 'frente' ? g.d - n.y - d / 2 : l === 'esq' ? n.x - d / 2 : g.w - n.x - d / 2
    if (hz ? n.x - w / 2 < -5 || n.x + w / 2 > g.w + 5 : n.y - w / 2 < -5 || n.y + w / 2 > g.d + 5) continue
    const encosta = Math.abs(dist) < 30, f: Mod = encosta ? { ...n, t: deMadeira(m) ? 'bancada' : 'bancada-tijolo' } : deMadeira(m) ? n : { ...n, sob: { tras: true } }
    if (graves({ ...g, mods: [...g.mods, f] }) <= antes) return f
  } return null
}
/** O balcão pronto vira bancada solta, com o mesmo tamanho e tampo para sentar do lado de fora. */
export const abrirBalcao = (m: Mod, g: Montagem): Mod => { const q = dims(m), fora = Math.round(q.d * .3); return ajeitar({ ...m, t: 'bancada-tijolo-solta', w: q.w, d: q.d, h: q.h, rot: (m.rot + 180) % 360, sob: { tras: true, sobra: { tras: Math.min(fora, 200) } }, ...(m.em ? { em: m.em.map(i => ({ ...i, x: q.w - i.x })) } : {}) }, g) }
export const sobMedida = (m: Mod) => /^bancada(-tijolo|-tijolo-solta)?$|^balcao$|^banco-tijolo$|^lenheiro$/.test(m.t) && (ALV.has(m.t) || deMadeira(m))
