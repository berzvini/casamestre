import type { Lado, Mod, Montagem } from './tipos'
import { LADOS } from './tipos'
import { base, dims, planta, tipo } from './modulos'
import { medida } from '../domain/util'

const lim = (v: number, a: number, b: number) => Math.min(Math.max(v, a), Math.max(a, b))
export const rotDe: Record<Lado, number> = { fundo: 0, dir: 90, frente: 180, esq: 270 }
export const ladoDe = (rot: number): Lado => LADOS[(Math.round((((rot % 360) + 360) % 360) / 90)) % 4]
/** Encosta o módulo num lado, na posição p (mm ao longo da parede). */
export function encostar(m: Mod, g: Montagem, l: Lado, p?: number): Mod {
  const n = { ...m, rot: rotDe[l] }, a = planta(n), v = tipo(m.t)?.onde === 'vao'
  if (l === 'fundo' || l === 'frente') return { ...n, x: lim(p ?? m.x, a.w / 2, g.w - a.w / 2), y: v ? (l === 'fundo' ? 0 : g.d) : l === 'fundo' ? a.d / 2 : g.d - a.d / 2 }
  return { ...n, y: lim(p ?? m.y, a.d / 2, g.d - a.d / 2), x: v ? (l === 'esq' ? 0 : g.w) : l === 'esq' ? a.w / 2 : g.w - a.w / 2 }
}
/** Posição válida mais próxima: encaixa de 5 em 5 cm, gruda na parede e no vizinho e não sai do espaço. */
export function assentar(m: Mod, g: Montagem, alvo?: { x: number; y: number }): Mod {
  const t = tipo(m.t); if (!t) return m; const q = { x: alvo?.x ?? m.x, y: alvo?.y ?? m.y }
  if (t.onde === 'vao' || t.onde === 'alto' || (t.onde === 'parede' && alvo)) {
    const ds: [Lado, number][] = [['fundo', q.y], ['esq', q.x], ['dir', g.w - q.x], ['frente', g.d - q.y]], cand = ds.filter(([l]) => t.onde === 'parede' || g.paredes[l] === 'cheia').sort((a, b) => a[1] - b[1])[0]
    if (cand && (t.onde !== 'parede' || cand[1] < dims(m).d / 2 + 450)) return vizinho(encostar({ ...m, ...q }, g, cand[0]), g, cand[0])
  }
  const a = planta({ ...m, ...q }), e = (v: number) => Math.round(v / 50) * 50
  let x = lim(e(q.x), a.w / 2, g.w - a.w / 2), y = lim(e(q.y), a.d / 2, g.d - a.d / 2)
  if (x - a.w / 2 < 90) x = a.w / 2; if (g.w - x - a.w / 2 < 90) x = g.w - a.w / 2; if (y - a.d / 2 < 90) y = a.d / 2; if (g.d - y - a.d / 2 < 90) y = g.d - a.d / 2
  return { ...m, x, y }
}
function vizinho(m: Mod, g: Montagem, l: Lado): Mod {
  const h = l === 'fundo' || l === 'frente', a = planta(m), meio = h ? a.w / 2 : a.d / 2, c = h ? m.x : m.y; let melhor = Math.round(c / 50) * 50, d = 70
  for (const o of g.mods) { if (o.id === m.id || ladoDe(o.rot) !== l || tipo(o.t)?.onde === 'vao') continue; const b = planta(o), i = h ? b.x : b.y, f = i + (h ? b.w : b.d); for (const p of [i - meio, f + meio, i + meio, f - meio]) if (Math.abs(p - c) < d) { d = Math.abs(p - c); melhor = p } }
  return encostar({ ...m, ...(h ? { x: melhor } : { y: melhor }) }, g, l)
}
type R = { x: number; y: number; w: number; d: number }
const cruza = (a: R, b: R, f = 5) => a.x + f < b.x + b.w && b.x + f < a.x + a.w && a.y + f < b.y + b.d && b.y + f < a.y + a.d
/** Faixa de uso à frente do módulo. */
export function frente(m: Mod, dist: number): R { const p = planta(m), l = ladoDe(m.rot); return l === 'fundo' ? { x: p.x, y: p.y + p.d, w: p.w, d: dist } : l === 'frente' ? { x: p.x, y: p.y - dist, w: p.w, d: dist } : l === 'esq' ? { x: p.x + p.w, y: p.y, w: dist, d: p.d } : { x: p.x - dist, y: p.y, w: dist, d: p.d } }
/** Retângulos realmente ocupados: o sofá em L deixa o canto interno livre. */
export function pegada(m: Mod): R[] {
  if (m.t !== 'sofa-l') return [planta(m)]; const { w, d } = dims(m), a = -m.rot * Math.PI / 180, c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a))
  return [[-w / 2, -d / 2, w / 2, -d / 2 + 930], [w / 2 - 1000, -d / 2, w / 2, d / 2]].map(([x0, z0, x1, z1]) => { const p = [x0 * c + z0 * s, x1 * c + z1 * s], q = [-x0 * s + z0 * c, -x1 * s + z1 * c]; return { x: m.x + Math.min(...p), y: m.y + Math.min(...q), w: Math.abs(p[1] - p[0]), d: Math.abs(q[1] - q[0]) } })
}
const bate = (a: Mod, b: Mod) => { const B = pegada(b); return pegada(a).some(x => B.some(y => cruza(x, y))) }
/** Quanto da largura útil do módulo fica tapado (0 a 1). */
const tapa = (m: Mod, f: R, o: Mod) => { const v = Math.round(m.rot / 90) % 2 !== 0; return Math.max(0, ...pegada(o).filter(q => cruza(f, q, 25)).map(q => v ? (Math.min(f.y + f.d, q.y + q.d) - Math.max(f.y, q.y)) / f.d : (Math.min(f.x + f.w, q.x + q.w) - Math.max(f.x, q.x)) / f.w)) }
const canto = (a: Mod, b: Mod) => /^bancada/.test(a.t) && /^bancada/.test(b.t) && Math.round((a.rot - b.rot) / 90) % 2 !== 0
export interface Ponto { nivel: 'erro' | 'aviso' | 'bom'; texto: string; ids: string[] }
const PUXA = new Set(['mesa', 'mesa-redonda', 'mesa-bancos', 'mesa-bistro', 'banquetas', 'banco', 'escrivaninha', 'espreguicadeira', 'poltrona', 'mesa-centro', 'planta'])
/** Conferência geométrica. As distâncias são recomendações usuais de projeto, não norma técnica. */
export function conferir(g: Montagem): Ponto[] {
  const o: Ponto[] = [], ms = g.mods.filter(m => tipo(m.t)), N = (m: Mod) => tipo(m.t)!.nome, V = (m: Mod) => tipo(m.t)!.onde === 'vao'
  const vol = (m: Mod) => ({ p: planta(m), z: base(m, g), h: dims(m).h })
  for (const m of ms) {
    const t = tipo(m.t)!, { p, z, h } = vol(m)
    if (!V(m) && (p.x < -6 || p.y < -6 || p.x + p.w > g.w + 6 || p.y + p.d > g.d + 6)) o.push({ nivel: 'erro', texto: `${t.nome} passa do limite do espaço.`, ids: [m.id] })
    if (z + h > g.h + 6 && !(g.base !== 'interno' && (t.fogo || t.id === 'arvore' || t.id === 'palmeira'))) o.push({ nivel: 'erro', texto: `${t.nome} é mais alto que o pé-direito.`, ids: [m.id] })
    if ((V(m) || t.onde === 'alto') && g.paredes[ladoDe(m.rot)] !== 'cheia') o.push({ nivel: 'erro', texto: `${t.nome} precisa de uma parede inteira atrás.`, ids: [m.id] })
  }
  for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++) {
    const a = ms[i], b = ms[j], A = tipo(a.t)!, B = tipo(b.t)!; if (A.chato || B.chato) continue; const p = vol(a), q = vol(b)
    if (V(a) && V(b)) { if (ladoDe(a.rot) === ladoDe(b.rot) && cruza(p.p, q.p)) o.push({ nivel: 'erro', texto: `${N(a)} e ${N(b)} estão no mesmo lugar.`, ids: [a.id, b.id] }); continue }
    if (V(a) || V(b)) { const [v, m] = V(a) ? [a, b] : [b, a], pv = vol(v), pm = vol(m); if (cruza(pv.p, pm.p) && pm.z + 6 < pv.z + pv.h && !(v.t === 'janela' && pm.z + pm.h < pv.z + 320) && pv.z + 6 < pm.z + pm.h) o.push({ nivel: v.t === 'janela' ? 'aviso' : 'erro', texto: `${N(m)} está na frente da ${N(v).toLowerCase()}.`, ids: [m.id, v.id] }); continue }
    if (bate(a, b) && p.z + 6 < q.z + q.h && q.z + 6 < p.z + p.h) o.push({ nivel: 'erro', texto: `${N(a)} e ${N(b)} ocupam o mesmo lugar.`, ids: [a.id, b.id] })
  }
  for (const m of ms) {
    const t = tipo(m.t)!, solido = (x: Mod) => x.id !== m.id && !V(x) && !tipo(x.t)!.chato && tipo(x.t)!.onde !== 'teto' && base(x, g) < 1000 && !PUXA.has(x.t)
    if (t.frente) { const f = frente(m, t.frente), b = ms.find(x => solido(x) && !canto(m, x) && tapa(m, f, x) > .5); if (b) o.push({ nivel: 'aviso', texto: `Pouco espaço em frente: ${t.nome} pede cerca de ${medida(t.frente)} livres até ${N(b).toLowerCase()}.`, ids: [m.id, b.id] }); else if (f.x < -25 || f.y < -25 || f.x + f.w > g.w + 25 || f.y + f.d > g.d + 25) { const l = LADOS[(LADOS.indexOf(ladoDe(m.rot)) + 2) % 4]; if (g.paredes[l] !== 'nao') o.push({ nivel: 'aviso', texto: `Pouco espaço em frente: ${t.nome} pede cerca de ${medida(t.frente)} livres até a parede.`, ids: [m.id] }) } }
    if (m.t === 'porta' || m.t === 'porta-vidro' || m.t === 'passagem') { const f = frente({ ...m }, 750), b = ms.find(x => solido(x) && tapa(m, f, x) > .35); if (b) o.push({ nivel: 'aviso', texto: `${N(b)} atrapalha a entrada pela ${t.nome.toLowerCase()}.`, ids: [m.id, b.id] }) }
    if (t.fogo && g.cobertura === 'sape') o.push({ nivel: 'aviso', texto: `${t.nome} sob cobertura de sapê: risco de incêndio. Só com projeto de profissional.`, ids: [m.id] })
    if (t.fogo && ms.some(x => x.t === 'cortina' && cruza({ x: planta(m).x - 600, y: planta(m).y - 600, w: planta(m).w + 1200, d: planta(m).d + 1200 }, planta(x)))) o.push({ nivel: 'aviso', texto: `Cortina perto demais de ${t.nome.toLowerCase()}.`, ids: [m.id] })
    if (t.fogo && ms.some(x => (x.t.startsWith('geladeira') || x.t === 'frigobar') && cruza({ x: planta(m).x - 60, y: planta(m).y - 60, w: planta(m).w + 120, d: planta(m).d + 120 }, planta(x)))) o.push({ nivel: 'aviso', texto: `Geladeira encostada em ${t.nome.toLowerCase()}. Deixe um módulo entre os dois.`, ids: [m.id] })
  }
  if (g.base === 'interno' && !ms.some(m => ['porta', 'porta-vidro', 'passagem'].includes(m.t)) && LADOS.every(l => g.paredes[l] === 'cheia')) o.push({ nivel: 'erro', texto: 'Falta uma porta ou passagem.', ids: [] })
  if (!o.some(x => x.nivel === 'erro')) o.push({ nivel: 'bom', texto: 'Tudo cabe: nenhum módulo bate em outro nem sai do espaço.', ids: [] })
  return o
}
/** Muda o tamanho do espaço levando junto o que estava encostado nas paredes. */
export function redimensionar(g: Montagem, w: number, d: number, h: number): Montagem {
  const n: Montagem = { ...g, w, d, h }
  n.mods = g.mods.map(m => {
    const t = tipo(m.t), p = planta(m), c = { ...m }; if (!t) return c; const lado = ladoDe(m.rot), presoX = p.x < 60 ? 'i' : g.w - p.x - p.w < 60 ? 'f' : '', presoY = p.y < 60 ? 'i' : g.d - p.y - p.d < 60 ? 'f' : ''
    if (t.onde === 'vao') return encostar({ ...c, x: m.x * w / g.w, y: m.y * d / g.d }, n, lado)
    if (h !== g.h && t.lh && dims(m).h > g.h - 120) c.h = lim(dims(m).h + h - g.h, t.lh[0], t.lh[1])
    c.x = presoX === 'i' ? m.x : presoX === 'f' ? w - (g.w - m.x) : m.x * w / g.w; c.y = presoY === 'i' ? m.y : presoY === 'f' ? d - (g.d - m.y) : m.y * d / g.d
    c.x = lim(c.x, p.w / 2, w - p.w / 2); c.y = lim(c.y, p.d / 2, d - p.d / 2); return c
  }); return n
}
