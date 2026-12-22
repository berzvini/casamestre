import { estilo } from './acabamentos'
import { vazia } from './modelos'
import type { Montagem } from './tipos'
/* Tipos de lugar que a pessoa pode desenhar e o ponto de partida de cada um. */
export const TIPOS_LUGAR = [{ v: 'quiosque', nome: 'Quiosque', b: 'aberto' }, { v: 'varanda', nome: 'Varanda', b: 'externo' }, { v: 'externa', nome: 'Quintal', b: 'aberto' }, { v: 'cozinha', nome: 'Cozinha', b: 'interno' }, { v: 'lavanderia', nome: 'Lavanderia', b: 'interno' }, { v: 'garagem', nome: 'Garagem', b: 'interno' }, { v: 'banheiro', nome: 'Banheiro', b: 'interno' }, { v: 'sala', nome: 'Sala', b: 'interno' }, { v: 'quarto', nome: 'Quarto', b: 'interno' }] as const
export function novoEspaco(t: string, w = 4000, d = 3000, h = 2600): Montagem {
  const b = TIPOS_LUGAR.find(x => x.v === t)?.b ?? 'interno', g = vazia(b, w, d, h), dentro = b === 'interno'
  return { ...g, paredes: dentro ? { fundo: 'cheia', dir: 'cheia', frente: 'cheia', esq: 'cheia' } : { fundo: t === 'externa' ? 'nao' : 'cheia', dir: 'nao', frente: 'nao', esq: 'nao' }, destaque: '', cobertura: dentro || t === 'externa' ? 'nenhuma' : t === 'varanda' ? 'uma' : 'duas', pilares: t === 'quiosque' || t === 'varanda', ac: { ...estilo('claro', dentro), parede: 'tinta-branca', piso: dentro ? 'porcelanato' : 'cimento', pilar: 'rustica', telha: 'telha-ceramica', ...(dentro ? {} : { revest: 'tijolo', tampo: 'granito-preto' }) }, mods: [], real: { tipo: t, muros: {}, conferidas: false, sinais: [], duvidas: [] } }
}
