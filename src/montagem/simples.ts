import type { Plan, TaskNode } from '../domain/types'
import { ALV, baseAlvenaria, blocoDe, deConcreto } from './alvenaria'
import { cortes } from './perguntas'
import { feitoDe } from './tampos'
import type { Mod, Montagem } from './tipos'
/* Jeito mais simples: tira do desenho o que não é necessário e troca ferramenta difícil por uma comum ou por peça já cortada. Nunca mexe em proteção, em aviso de parar nem em etapa de profissional. */
export type Linha = 'tampo' | 'revest' | 'vaos'
type Antes = NonNullable<NonNullable<NonNullable<Montagem['real']>['simples']>['antes']>[number]
export const TAMPO_PRONTO = 'granito-cinza', A_VISTA = 'bloco', PAINEL = 'mad-painel'
/** Tampo mais fácil que substitui o escolhido. */
export const facil = (m: Mod, g: Montagem) => feitoDe(m, g)?.fam === 'madeira' || feitoDe(m, g)?.id === 'mad-espinha' ? PAINEL : TAMPO_PRONTO
const EXTRA = new Set(['portas', 'gavetas', 'prat', 'prat2']), minha = (m: Mod) => !m.fixo && !m.sai && ALV.has(m.t), trocaT = (m: Mod, g: Montagem) => !m.fixo && !m.sai && (deConcreto(m, g) || !!feitoDe(m, g) && feitoDe(m, g)!.nivel !== 'Fácil')
const poeAc = (m: Mod, k: string, v?: string): Mod => { const ac = { ...m.ac }; if (v === undefined) delete ac[k]; else ac[k] = v; const { ac: _, ...r } = m; return Object.keys(ac).length ? { ...r, ac } : r }
/** Volta ao desenho completo. O que a pessoa mudou à mão depois fica como ela deixou. */
export function completo(g: Montagem): Montagem {
  if (!g.real?.simples) return g; const { simples, ...real } = g.real, A = new Map(simples.antes.map(a => [a.id, a]))
  return { ...g, real, mods: g.mods.map(m0 => { const a = A.get(m0.id); let m = m0; if (!a) return m; if (a.tampo !== undefined && (m.ac?.tampo === TAMPO_PRONTO || m.ac?.tampo === PAINEL)) m = poeAc(m, 'tampo', a.tampo || undefined); if (a.revest !== undefined && m.ac?.revest === A_VISTA) m = poeAc(m, 'revest', a.revest || undefined); if (a.vaos && m.sob?.vaos?.length === a.vaos.length) m = { ...m, sob: { ...m.sob, vaos: m.sob.vaos.map((v, i) => v === 'livre' ? a.vaos![i] : v) } }; return m }) }
}
const cabe: Record<Linha, (m: Mod, g: Montagem) => boolean> = { tampo: trocaT, revest: (m, g) => minha(m) && (m.ac?.revest ?? g.ac.revest) !== A_VISTA, vaos: m => minha(m) && !!m.sob?.vaos?.some(v => EXTRA.has(v)) }
/** O que dá para simplificar neste desenho. */
export const linhas = (g0: Montagem): Linha[] => { const g = completo(g0); return (['tampo', 'revest', 'vaos'] as const).filter(k => g.mods.some(m => cabe[k](m, g))) }
export function simplificar(g0: Montagem, manter: string[] = []): Montagem {
  const g = completo(g0); if (!g.real) return g0; const antes: Antes[] = [], faz = (k: Linha, m: Mod) => !manter.includes(k) && cabe[k](m, g)
  const mods = g.mods.map(m0 => { if (m0.fixo || m0.sai) return m0; let m = m0; const a: Antes = { id: m.id }
    if (faz('tampo', m0)) { a.tampo = m0.ac?.tampo ?? ''; m = poeAc(m, 'tampo', facil(m0, g)) } if (faz('revest', m0)) { a.revest = m0.ac?.revest ?? ''; m = poeAc(m, 'revest', A_VISTA) } if (faz('vaos', m0)) { a.vaos = m0.sob!.vaos; m = { ...m, sob: { ...m.sob, vaos: m0.sob!.vaos!.map(v => EXTRA.has(v) ? 'livre' : v) } } }
    if (Object.keys(a).length > 1) antes.push(a); return m })
  return { ...g, mods, real: { ...g.real, simples: { manter, antes } } }
}
/** Meios blocos, que a loja já vende prontos. */
const meios = (m: Mod, g: Montagem) => { const b = blocoDe(g); return baseAlvenaria(m, g).pecas.filter(p => Math.abs((Math.max(p.w, p.d) === b.e ? Math.min(p.w, p.d) : Math.max(p.w, p.d)) - (b.c - b.j) / 2) <= 6).length }
const MASSA = ['Enxada', 'Caixa de massa', 'Martelo', 'Martelo de borracha', 'Talhadeira', 'Esquadro']
/** Por etapa: o que sai da lista de ferramentas. */
const TIRA: [RegExp, string[]][] = [[/^marcar$/, ['Esquadro']], [/^base-/, MASSA], [/^revest-/, ['Martelo de borracha']], [/^vedar$/, ['Aplicador']], [/^vaos-/, ['Serrote', 'Parafusadeira']], [/^forma-/, ['Serrote', 'Grampos ou sargentos']], [/^ferro-/, ['Serra de arco', 'Dobrador de ferro']], [/^concreta-/, ['Carrinho de mão', 'Pá']]]
const POE: [RegExp, string[]][] = [[/^base-(parede|prep)-/, ['Colher de pedreiro']], [/^vaos-/, ['Chave de fenda']], [/^ferro-/, ['Lixa']]]
const NOVO: Record<string, string> = { 'Régua de pedreiro': 'Régua ou tábua reta', Linha: 'Linha ou barbante', 'Lona ou papelão': 'Papelão', 'Lápis ou giz de linha': 'Lápis ou giz' }
const FRASE: [RegExp, RegExp, string][] = [
  [/^base-/, /cabo do martelo/g, 'cabo da colher'], [/^base-/, /martelo de borracha/g, 'cabo da colher'], [/^base-/, /no saco\. Pouca por vez\./, 'no saco. Misture no balde, com a colher, pouca por vez.'], [/^base-/, /nível deitado, nível em pé e esquadro\./, 'nível deitado e nível em pé. No canto, encoste uma folha de papel para ver se está reto.'],
  [/^vaos-/, /^Corte (cada prateleira|a prateleira) com 5 mm/, 'Peça $1 na madeireira, já cortada, com 5 mm'], [/^forma-/, /^Corte as chapas/, 'Peça já cortadas as chapas'], [/^ferro-/, /^Serre cada barra presa num apoio firme\. Lime ou lixe/, 'Peça cada barra já cortada na loja, com essas medidas. Lixe'], [/^ferro-/, /dobre com o cano, devagar e de uma vez só\./, 'peça a dobra na loja também.']
]
/** Reescreve as etapas da própria pessoa com o mínimo de ferramenta. */
export function facilitar(p: Plan, g: Montagem): Plan {
  const casa = <V,>(l: [RegExp, V[]][], id: string) => l.filter(([r]) => r.test(id)).flatMap(([, v]) => v)
  const muda = (t: TaskNode): TaskNode => {
    if (t.profissional) return t; const tira = casa(TIRA, t.id), ferr = t.ferramentas && [...new Set([...t.ferramentas.filter(x => !tira.includes(x)).map(x => NOVO[x] ?? x), ...casa(POE, t.id).filter(x => x !== 'Chave de fenda' || t.ferramentas!.includes('Parafusadeira'))])], fr = (s: string) => FRASE.filter(([r]) => r.test(t.id)).reduce((a, [, r, v]) => a.replace(r, v), s)
    let acoes = t.acoes.map(fr); const m = /^base-1-/.test(t.id) ? g.mods.find(x => t.id === `base-1-${x.id}`) : undefined
    if (m) { const n = cortes(m, g), k = meios(m, g); acoes = acoes.map(a => a.startsWith('Veja onde precisa cortar.') ? `Veja onde precisa cortar.${k ? ` ${k === 1 ? 'Um é meio bloco' : `${k} são meio bloco`}: compre pronto.` : ''}${n ? ` Outros ${n} têm medida própria: anote e peça cortados na loja. Se ela não corta, use martelo e talhadeira, com óculos.` : ''}` : a) }
    return { ...t, ferramentas: ferr, acoes, ajuda: t.ajuda && fr(t.ajuda), titulo: /^ferro-/.test(t.id) ? 'Separar o ferro já cortado' : t.titulo }
  }
  return { ...p, tarefas: p.tarefas.map(muda), requisitos: p.requisitos.map(r => r.id === 'silicone' ? { ...r, nota: `Em bisnaga, você aperta com a mão. ${r.nota ?? ''}`.trim() } : r), premissas: [...p.premissas, 'Jeito mais simples: menos ferramentas, peças cortadas na loja e só o acabamento necessário.', ...(g.mods.some(m => minha(m) && m.ac?.revest === A_VISTA) ? ['Bloco à vista absorve água e gordura. Dá para revestir depois.'] : [])] }
}
