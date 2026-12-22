import type { Project, Room } from '../domain/types'
import type { Lote } from '../storage/db'

/** O que o desfazer sabe guardar. Fotos são lidas do aparelho na hora de apagar. */
export const COLS = ['rooms', 'projects', 'inventory', 'maintenance', 'solutions'] as const
export type Col = typeof COLS[number]
type Reg = { id: string; nome?: string; titulo?: string; demo?: boolean }
export type Dados = { [K in Col]: { id: string }[] }
export interface Passo { nome: string; ids: string[]; antes: Lote; depois: Lote; t: number; junta: boolean }

const OQUE: Record<Col, string> = { rooms: 'espaço', projects: 'projeto', inventory: 'item do estoque', maintenance: 'lembrete', solutions: 'registro' }
const MUITOS: Record<Col, string> = { rooms: 'espaços', projects: 'projetos', inventory: 'itens do estoque', maintenance: 'lembretes', solutions: 'registros' }
const chama = (r: Reg) => `“${r.nome ?? r.titulo ?? ''}”`
const igual = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b)

/** Campos que a pessoa digita: letras seguidas contam como uma ação só. */
const DIGITA = new Set(['nome do projeto', 'objetivo', 'orçamento', 'reserva para imprevistos', 'anotação do problema', 'cotação'])
const CAMPO: [keyof Project, string][] = [['diario', 'diário'], ['gastos', 'gasto'], ['cotacoes', 'cotação'], ['compras', 'compra'], ['precos', 'preço'], ['reservas', 'reserva do estoque'], ['problemas', 'problema'], ['montagem', 'mudança no desenho'], ['params', 'mudança nas medidas'], ['posicoes', 'croqui'], ['extras', 'croqui'], ['nome', 'nome do projeto'], ['objetivo', 'objetivo'], ['orcamento', 'orçamento'], ['contingencia', 'reserva para imprevistos'], ['capa', 'capa do projeto'], ['sinais', 'sinais no local'], ['confirmados', 'medidas confirmadas'], ['ambiente', 'aviso de medidas']]
const ESTADO: Record<Project['estado'], string> = { ativo: 'retomar o projeto', pausado: 'pausar o projeto', concluido: 'encerrar o projeto', arquivado: 'arquivar o projeto' }

function noProjeto(a: Project, d: Project) {
  if (a.estado !== d.estado) return ESTADO[d.estado]
  if (!igual(a.etapas, d.etapas)) {
    const k = [...new Set([...Object.keys(a.etapas), ...Object.keys(d.etapas)])].find(k => !igual(a.etapas[k], d.etapas[k])), x = k ? a.etapas[k] : undefined, y = k ? d.etapas[k] : undefined
    if (igual(a.montagem, d.montagem) && igual(a.params, d.params)) return !!x?.feita !== !!y?.feita ? (y?.feita ? 'etapa concluída' : 'etapa reaberta') : (x?.fotoIds.length ?? 0) !== (y?.fotoIds.length ?? 0) ? 'foto da etapa' : !igual(x?.checks ?? [], y?.checks ?? []) ? 'item marcado' : 'registro da etapa'
  }
  for (const [k, n] of [['diario', 'registro do diário'], ['gastos', 'gasto'], ['cotacoes', 'cotação'], ['problemas', 'problema']] as const) if (a[k].length !== d[k].length) return `${a[k].length > d[k].length ? 'excluir' : 'incluir'} ${n}`
  const cs = Object.keys(d.compras).length - Object.keys(a.compras).length; if (cs) return cs > 0 ? 'compra marcada' : 'compra desmarcada'
  return CAMPO.find(([k]) => !igual(a[k], d[k]))?.[1] ?? 'mudança no projeto'
}
const noEspaco = (a: Room, d: Room) => !igual(a.fatos, d.fatos) ? 'anotação do espaço' : !igual(a.espaco, d.espaco) ? 'desenho do espaço' : !igual(a.cena, d.cena) ? 'croqui' : !igual(a.fotoIds, d.fotoIds) ? 'foto do espaço' : 'dados do espaço'

/** Prepara o caminho de volta. null = nada que valha desfazer (configuração, foto solta, limpar tudo). */
export function passoDe(l: Lote, e: Dados, t: number): Passo | null {
  if (l.limpar?.length) return null
  const antes: Lote = { gravar: {}, apagar: {} }, novos: [Col, Reg][] = [], fora: [Col, Reg][] = [], muda: [Col, Reg, Reg][] = []
  for (const c of COLS) {
    const era = new Map(e[c].map(x => [x.id, x as Reg])), volta: Reg[] = [], tira: string[] = []
    for (const x of (l.gravar?.[c] ?? []) as Reg[]) { const o = era.get(x.id); if (!o) { novos.push([c, x]); tira.push(x.id) } else if (o !== x) { muda.push([c, o, x]); volta.push(o) } }
    for (const id of l.apagar?.[c] ?? []) { const o = era.get(id); if (o) { fora.push([c, o]); volta.push(o) } }
    if (volta.length) (antes.gravar as Record<string, unknown>)[c] = volta
    if (tira.length) antes.apagar![c] = tira
  }
  const ids = [...novos, ...fora, ...muda].map(x => x[1].id); if (!ids.length) return null
  // com exclusão ou criação no meio, é ela que dá o nome
  const varios = (xs: [Col, Reg][], um: string, demo: string) => { const [c, r] = xs[0]; return xs.length === 1 ? `${um} ${OQUE[c]} ${chama(r)}` : xs.every(x => x[1].demo) ? `${demo} a casa de exemplo` : xs.every(x => x[0] === c) ? `${um} ${xs.length} ${MUITOS[c]}` : `${um} ${xs.length} registros` }
  const [c, a, d] = muda[0] ?? [], nome = fora.length ? varios(fora, 'excluir', 'apagar') : novos.length ? varios(novos, 'criar', 'abrir') : muda.length > 1 ? (muda.some(m => m[0] === 'projects') ? noProjeto((muda.find(m => m[0] === 'projects')!)[1] as unknown as Project, (muda.find(m => m[0] === 'projects')!)[2] as unknown as Project) : `mudança em ${muda.length} registros`)
    : c === 'projects' ? noProjeto(a as unknown as Project, d as unknown as Project) : c === 'rooms' ? noEspaco(a as unknown as Room, d as unknown as Room)
      : c === 'solutions' && (a as { nota?: string }).nota !== (d as { nota?: string }).nota ? 'anotação do problema' : `mudança no ${OQUE[c!]} ${chama(d!)}`
  return { nome, ids, antes, depois: { gravar: { ...l.gravar }, apagar: { ...l.apagar } }, t, junta: DIGITA.has(nome) }
}
/** Letras digitadas em seguida no mesmo campo viram um passo só. */
export const continua = (a: Passo | undefined, n: Passo) => !!a && a.junta && n.junta && a.nome === n.nome && a.ids.join() === n.ids.join() && n.t - a.t < 3000
/** Problema de segurança registrado não some por engano: daí para trás o desfazer é zerado. */
export const semVolta = (l: Lote, e: Dados) => (l.gravar?.projects ?? []).some(p => { const o = e.projects.find(x => x.id === p.id) as Project | undefined; return !!o && p.problemas.some(i => i.seguranca && !o.problemas.some(j => j.id === i.id)) })
