import type { Lado, Mod, Montagem } from './tipos'
import { dims, tipo } from './modulos'
import { compLado, porEsquerda } from './regras'
import { uid } from '../domain/util'
/* Desenhos de partida. A pessoa escolhe o mais parecido e só acerta as medidas. */
type P = Montagem['paredes']
export interface Molde { id: string; nome: string; dentro: boolean; p: P; /** tipo, lado e posição de 0 (canto esquerdo) a 1 (canto direito) */ m: [string, Lado, number][] }
const p = (fundo: P[Lado], esq: P[Lado], dir: P[Lado], frente: P[Lado]): P => ({ fundo, esq, dir, frente }), N = 'nao', M = 'meia', C = 'cheia'
export const MOLDES: Molde[] = [
  { id: 'aberto', nome: 'Aberto dos quatro lados', dentro: false, p: p(N, N, N, N), m: [] },
  { id: 'fundo', nome: 'Uma parede no fundo', dentro: false, p: p(C, N, N, N), m: [] },
  { id: 'embutida', nome: 'Parede com churrasqueira embutida', dentro: false, p: p(C, N, N, N), m: [['boca-churrasqueira', 'fundo', .5]] },
  { id: 'embutida-l', nome: 'Embutida e mureta do lado', dentro: false, p: p(C, M, N, N), m: [['boca-churrasqueira', 'fundo', .5]] },
  { id: 'canto', nome: 'Duas paredes, em L', dentro: false, p: p(C, C, N, N), m: [] },
  { id: 'tres', nome: 'Três paredes, frente aberta', dentro: false, p: p(C, C, C, N), m: [] },
  { id: 'mureta', nome: 'Parede no fundo e mureta em volta', dentro: false, p: p(C, M, M, M), m: [['passagem', 'frente', .5]] },
  { id: 'corredor', nome: 'Paredes só dos lados', dentro: false, p: p(N, C, C, N), m: [] },
  { id: 'fechado', nome: 'Fechado, porta e janela', dentro: true, p: p(C, C, C, C), m: [['porta', 'frente', .8], ['janela', 'fundo', .5]] },
  { id: 'porta-lado', nome: 'Porta no lado e janela', dentro: true, p: p(C, C, C, C), m: [['porta', 'dir', .85], ['janela', 'fundo', .5]] },
  { id: 'americana', nome: 'Aberto para a sala, com mureta', dentro: true, p: p(C, C, C, M), m: [['passagem', 'frente', .9], ['janela', 'fundo', .5]] },
  { id: 'passa', nome: 'Com passa-prato', dentro: true, p: p(C, C, C, C), m: [['porta', 'frente', .9], ['passa-prato', 'esq', .5], ['janela', 'fundo', .5]] },
  { id: 'sem-frente', nome: 'Sem parede na frente', dentro: true, p: p(C, C, C, N), m: [['janela', 'fundo', .5]] }
]
/** Põe no desenho uma coisa que já existe, com medidas guardadas para não mudarem depois. */
export function existente(t: string, g: Montagem, l: Lado, k: number): Mod { const q = tipo(t)!, w = Math.min(q.w, compLado(g, l) - 100), m = porEsquerda({ id: uid(), t, x: 0, y: 0, rot: 0, w, fixo: true }, g, l, Math.round(k * (compLado(g, l) - w) / 10) * 10), d = dims(m); return { ...m, w: d.w, d: d.d, h: Math.min(d.h, g.h - (q.z ?? 0) - (q.z ? 100 : 0)), ...(q.z !== undefined ? { z: q.z } : {}) } }
export function aplicarMolde(m: Molde, g: Montagem): Montagem { const n = { ...g, paredes: m.p, mods: g.mods.filter(x => tipo(x.t)?.onde !== 'vao') }; return { ...n, mods: [...n.mods, ...m.m.map(([t, l, k]) => existente(t, n, l, k))] } }
export const moldesDe = (g: Montagem) => MOLDES.filter(m => m.dentro === (g.base === 'interno'))
