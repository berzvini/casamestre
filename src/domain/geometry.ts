import type { Component, Scene } from './types'

export const caixa = (c: Pick<Component, 'x' | 'y' | 'w' | 'd' | 'rot'>) => {
  const q = Math.round((((c.rot % 360) + 360) % 360) / 90) % 2
  return q ? { x: c.x, y: c.y, w: c.d, d: c.w } : { x: c.x, y: c.y, w: c.w, d: c.d }
}
const SOBREPOE = new Set(['zona', 'nota', 'luz', 'peca'])
export interface Colisao { a: string; b: string; protegido: boolean }

/** Sobreposição de caixas em planta e altura. Conferência geométrica simples, não certificação. */
export function colisoes(itens: Component[]): Colisao[] {
  const out: Colisao[] = []
  for (let i = 0; i < itens.length; i++) for (let j = i + 1; j < itens.length; j++) {
    const a = itens[i], b = itens[j]
    if (SOBREPOE.has(a.kind) || SOBREPOE.has(b.kind)) continue
    if (a.layer === 'existente' && b.layer === 'existente') continue
    const p = caixa(a), q = caixa(b), e = 1
    if (p.x + e < q.x + q.w && q.x + e < p.x + p.w && p.y + e < q.y + q.d && q.y + e < p.y + p.d && a.z + e < b.z + b.h && b.z + e < a.z + a.h)
      out.push({ a: a.nome, b: b.nome, protegido: a.protegido || b.protegido })
  }
  return out
}
export const foraDoAmbiente = (s: Scene) => s.itens.filter(c => { if (c.kind === 'nota') return false; const b = caixa(c); return b.x < -1 || b.y < -1 || b.x + b.w > s.w + 1 || b.y + b.d > s.d + 1 }).map(c => c.nome)
export const encaixar = (v: number, passo = 50) => Math.round(v / passo) * passo
export const limitar = (c: Component, s: Scene): Component => {
  const b = caixa(c)
  return { ...c, x: Math.min(Math.max(0, c.x), Math.max(0, s.w - b.w)), y: Math.min(Math.max(0, c.y), Math.max(0, s.d - b.d)) }
}

/** Projeção isométrica → polígonos SVG. Usada na vista em perspectiva 2D (funciona sem WebGL). */
export interface Face { id: string; pts: string; tom: 0 | 1 | 2; ordem: number }
export function isometrica(itens: Component[]): { faces: Face[]; box: [number, number, number, number] } {
  const C = Math.cos(Math.PI / 6), S = 0.5
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  const P = (x: number, y: number, z: number) => { const a = (x - y) * C, b = (x + y) * S - z; x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); return `${a.toFixed(1)},${b.toFixed(1)}` }
  const ord = [...itens].sort((a, b) => {
    const p = caixa(a), q = caixa(b), e = 0.5
    // a atrás de b se termina antes em algum eixo
    if (p.x + p.w <= q.x + e || p.y + p.d <= q.y + e || a.z + a.h <= b.z + e) return -1
    if (q.x + q.w <= p.x + e || q.y + q.d <= p.y + e || b.z + b.h <= a.z + e) return 1
    return p.x + p.y - q.x - q.y
  })
  const faces: Face[] = []
  ord.forEach((c, i) => {
    const { x, y, w, d } = caixa(c), z = c.z, t = c.z + c.h
    faces.push({ id: c.id, tom: 0, ordem: i, pts: [P(x, y, t), P(x + w, y, t), P(x + w, y + d, t), P(x, y + d, t)].join(' ') })
    faces.push({ id: c.id, tom: 1, ordem: i, pts: [P(x, y + d, t), P(x + w, y + d, t), P(x + w, y + d, z), P(x, y + d, z)].join(' ') })
    faces.push({ id: c.id, tom: 2, ordem: i, pts: [P(x + w, y, t), P(x + w, y + d, t), P(x + w, y + d, z), P(x + w, y, z)].join(' ') })
  })
  return { faces, box: [x0, y0, x1 - x0, y1 - y0] }
}
