import { vazia } from '../src/montagem/modelos'
import { porEsquerda } from '../src/montagem/regras'
import type { Lado, Mod, Montagem } from '../src/montagem/tipos'
/** Quiosque medido, usado em mais de um teste. */
export const real = { tipo: 'quiosque', muros: {}, conferidas: true, sinais: [], duvidas: [] }
export function quiosque(): Montagem {
  const g: Montagem = { ...vazia('aberto', 5000, 3500, 2600), cobertura: 'duas', real: { ...real, muros: { esq: { h: 1000 } } } }; g.paredes = { fundo: 'cheia', dir: 'nao', frente: 'nao', esq: 'meia' }
  const a = (t: string, l: Lado, e: number, x: Partial<Mod> = {}) => g.mods.push({ ...porEsquerda({ id: t + e, t, x: 0, y: 0, rot: 0, ...x }, g, l, e), fixo: true })
  a('churrasqueira', 'fundo', 3800, { w: 1000 }); a('ponto-agua', 'fundo', 900); a('ponto-esgoto', 'fundo', 1050); a('janela', 'fundo', 600, { w: 1200 }); a('ponto-gas', 'fundo', 3000)
  g.mods.push({ id: 'pl', t: 'plataforma', x: 4000, y: 2700, rot: 0, w: 2000, d: 1600, h: 150, fixo: true }); return g
}
