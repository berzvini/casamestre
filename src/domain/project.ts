import type { InventoryItem, Issue, Plan, Project, Room, TaskNode } from './types'
import { comparar, compilar, planoDeGuia, type Diff } from './compiler'
import { custos, disponivel, incompativel, lista } from './shopping'
import { modelo, type Params } from './templates'
import { guia } from '../content'
import { agora, num, uid } from './util'
import { avaliar } from './risk'
import { planoMontagem } from '../montagem/plano'
import type { Montagem } from '../montagem/tipos'

export const plano = (pj: Pick<Project, 'origem' | 'params' | 'confirmados' | 'sinais' | 'montagem'>): Plan => {
  if (pj.origem.tipo === 'montagem') { if (!pj.montagem) throw new Error('O desenho deste projeto não foi encontrado.'); return planoMontagem(pj.montagem as Montagem, pj.sinais) }
  if (pj.origem.tipo === 'guia') { const g = guia(pj.origem.id); if (!g) throw new Error('Guia não encontrado.'); return planoDeGuia(g, pj.sinais) }
  return compilar(pj.origem.id, pj.params, pj)
}
export const medidasDoAmbiente = (r: Room) => ({ w: r.largura.valor ?? undefined, d: r.profundidade.valor ?? undefined, h: r.altura.valor ?? undefined })
export function novoProjeto(d: { nome: string; objetivo?: string; origem: Project['origem']; params?: Params; confirmados?: string[]; room?: Room; sinais?: string[]; orcamento?: number | null; demo?: boolean }): Project {
  const em = agora(), r = d.room
  const amb = r?.largura.valor && r.profundidade.valor && r.altura.valor ? { w: r.largura.valor, d: r.profundidade.valor, h: r.altura.valor } : undefined
  const p: Project = { id: uid(), nome: d.nome, objetivo: d.objetivo ?? '', origem: d.origem, roomId: r?.id, estado: 'ativo', params: d.params ?? {}, confirmados: d.confirmados ?? [], ambiente: amb, existente: r ? structuredClone(r.cena) : undefined, posicoes: {}, extras: [], etapas: {}, versoes: [], precos: {}, compras: {}, reservas: [], gastos: [], cotacoes: [], orcamento: d.orcamento ?? null, contingencia: 10, problemas: [], diario: [], profissionais: [], sinais: d.sinais ?? [], demo: d.demo ?? false, acertoFeito: false, criadoEm: em, atualizadoEm: em }
  p.versoes = [{ n: 1, data: em, motivo: 'Plano inicial', params: p.params, mudancas: [], custo: null }]
  return p
}
export function projetoMontagem(nome: string, g: Montagem, modelo: string): Project { const p = novoProjeto({ nome, origem: { tipo: 'montagem', id: modelo } }); return { ...p, montagem: g, versoes: [{ ...p.versoes[0], montagem: g }] } }
/** Só o lugar: o que foi comprado e o jeito de fazer são do projeto. */
const soLugar = (r?: Montagem['real']) => { if (!r) return r; const { bloco: _b, compras: _c, simples: _s, ...x } = r; return x }
const chaveEsp = (g: Montagem) => JSON.stringify([g.w, g.d, g.h, g.paredes, g.cobertura, g.pilares, g.ac.piso, g.ac.parede, soLugar(g.real), g.mods.filter(m => m.fixo).map(m => ({ ...m, sai: 0 }))])
/** O espaço salvo mudou depois que este projeto foi criado? */
export const espacoMudou = (pj: Project, r?: Room) => !!(pj.montagem?.real && r?.espaco) && chaveEsp(pj.montagem as Montagem) !== chaveEsp(r.espaco as Montagem)
/** Traz o espaço atual para o projeto e mantém o que é novo e o que foi marcado para sair. */
export function comEspacoAtual(pj: Project, r: Room): Montagem { const a = pj.montagem as Montagem, e = structuredClone(r.espaco) as Montagem, sai = new Set(a.mods.filter(m => m.sai).map(m => m.id)); return { ...e, ac: { ...a.ac, piso: e.ac.piso, parede: e.ac.parede, pilar: e.ac.pilar, telha: e.ac.telha }, real: { ...e.real!, bloco: a.real?.bloco, compras: a.real?.compras, simples: a.real?.simples }, mods: [...e.mods.map(m => sai.has(m.id) ? { ...m, sai: true } : m), ...a.mods.filter(m => !m.fixo)] } }
/** Grava um desenho alterado. Etapas já feitas que dependem do tamanho ou do que mudou voltam para conferência. */
export function trocarMontagem(pj: Project, g: Montagem, motivo: string): Project {
  const a = pj.montagem as Montagem, antes = plano(pj), novo = { ...pj, montagem: g }, dep = plano(novo), c = (p: Plan) => new Map(p.propostos.map(x => [x.id, x])), A = c(antes), B = c(dep), med = (['w', 'd', 'h'] as const).some(k => a[k] !== g[k]), etapas = structuredClone(pj.etapas)
  const texto = new Map(antes.tarefas.map(t => [t.id, JSON.stringify([t.titulo, t.acoes, t.componentes.map(i => { const x = A.get(i); return x && [x.x, x.y, x.z, x.w, x.d, x.h, x.rot] })])])); for (const t of dep.tarefas) if (etapas[t.id]?.feita && texto.get(t.id) !== JSON.stringify([t.titulo, t.acoes, t.componentes.map(i => { const x = B.get(i); return x && [x.x, x.y, x.z, x.w, x.d, x.h, x.rot] })])) etapas[t.id].reavaliar = med ? 'As medidas do desenho mudaram.' : 'O desenho mudou nesta parte.'
  const mud = [...(med ? [`Espaço: ${num(g.w / 1000)} × ${num(g.d / 1000)} × ${num(g.h / 1000)} m`] : []), ...[...B.values()].filter(x => !A.has(x.id)).map(x => `Novo: ${x.nome}`), ...[...A.values()].filter(x => !B.has(x.id)).map(x => `Saiu: ${x.nome}`)]
  const reservas = pj.reservas.filter(r => dep.requisitos.some(x => x.id === r.reqId)); return { ...novo, etapas, reservas, atualizadoEm: agora(), versoes: [...pj.versoes, { n: (pj.versoes.at(-1)?.n ?? 0) + 1, data: agora(), motivo, params: {}, mudancas: mud, custo: null, montagem: g }] }
}
const q = (n: number, u: string) => `${num(n)} ${u}`
/** Prévia da mudança, para a pessoa decidir antes de aplicar. */
export function preverMudanca(pj: Project, params: Params, confirmados = pj.confirmados): { antes: Plan; depois: Plan; diff: Diff } {
  const antes = plano(pj), depois = plano({ ...pj, params, confirmados })
  return { antes, depois, diff: comparar(antes, depois, Object.keys(pj.etapas).filter(k => pj.etapas[k].feita), q) }
}
export function aplicarMudanca(pj: Project, params: Params, confirmados: string[], motivo: string, estoque: InventoryItem[]): Project {
  const { depois, diff } = preverMudanca(pj, params, confirmados)
  const etapas = structuredClone(pj.etapas)
  for (const r of diff.reavaliar) etapas[r.id].reavaliar = r.motivo
  // reservas que deixaram de servir são liberadas, nunca mantidas em silêncio
  const reservas = pj.reservas.filter(r => { const req = depois.requisitos.find(x => x.id === r.reqId), i = estoque.find(x => x.id === r.itemId); return req && i && !incompativel(i, req) })
  const novo = { ...pj, params, confirmados, etapas, reservas, atualizadoEm: agora() }
  const c = custos(lista(depois, novo, estoque), novo)
  const mudancas = [...diff.novos.map(x => `Novo: ${x}`), ...diff.removidos.map(x => `Saiu: ${x}`), ...diff.alterados, ...diff.etapasNovas.map(x => `Etapa nova: ${x}`), ...diff.etapasRemovidas.map(x => `Etapa removida: ${x}`), ...diff.reavaliar.map(x => `Rever: ${x.titulo}`), ...(reservas.length < pj.reservas.length ? ['Reservas do estoque que não servem mais foram liberadas.'] : [])]
  return { ...novo, versoes: [...pj.versoes, { n: (pj.versoes.at(-1)?.n ?? 0) + 1, data: agora(), motivo, params, mudancas, custo: c.completo ? c.previsto : null }] }
}
export function reservar(pj: Project, item: InventoryItem, reqId: string, qtd: number, projetos: Project[]): Project {
  const req = plano(pj).requisitos.find(r => r.id === reqId)
  if (!req) throw new Error('Este material não faz parte do plano.')
  const m = incompativel(item, req); if (m) throw new Error(m)
  const outros = pj.reservas.filter(r => r.itemId === item.id && r.reqId !== reqId).reduce((s, r) => s + r.qtd, 0)
  const livre = disponivel(item, projetos, pj.id) - outros
  if (!(qtd > 0)) throw new Error('Escolha uma quantidade maior que zero.')
  if (qtd > livre + 1e-9) throw new Error(livre > 0 ? `Só há ${num(livre)} ${item.unidade} livre. O resto está reservado.` : 'Este item já está reservado para outro projeto.')
  return { ...pj, reservas: [...pj.reservas.filter(r => !(r.itemId === item.id && r.reqId === reqId)), { itemId: item.id, reqId, qtd }], atualizadoEm: agora() }
}
/** Medidas do ambiente mudaram depois do planejamento? */
export function divergencias(pj: Project, r?: Room): string[] {
  if (!r || !pj.ambiente) return []
  const m = medidasDoAmbiente(r)
  return ([['w', 'Largura'], ['d', 'Profundidade'], ['h', 'Altura']] as const).filter(([k]) => m[k] !== undefined && m[k] !== pj.ambiente![k]).map(([k, n]) => `${n}: era ${num(pj.ambiente![k] / 1000)} m, agora é ${num(m[k]! / 1000)} m`)
}

/** Caminhos do SOS. Só devolve alternativa quando ela está escrita no modelo. */
export interface Saida { titulo: string; texto: string; acao: 'voltar' | 'medidas' | 'materiais' | 'alternativa' | 'pausar' | 'profissional' | 'explicar' }
export function sos(tipo: Issue['tipo'], texto: string, t: TaskNode, anterior?: TaskNode): { seguranca: boolean; saidas: Saida[]; aviso?: { titulo: string; texto: string; emergencia: boolean } } {
  const d = avaliar(texto)
  if (tipo === 'risco' || d.bloqueia) return { seguranca: true, aviso: { titulo: d.titulo || 'Pare por aqui', texto: d.orientacao || 'Afaste-se do que parece perigoso e não tente consertar sozinho. Esta etapa fica travada até alguém qualificado avaliar no local.', emergencia: d.emergencia }, saidas: [{ titulo: 'Procurar um profissional', texto: 'Gere o briefing com o que você já registrou.', acao: 'profissional' }, { titulo: 'Pausar o projeto', texto: 'Nada se perde. Você retoma quando for seguro.', acao: 'pausar' }] }
  const S: Record<Exclude<Issue['tipo'], 'risco'>, Saida[]> = {
    duvida: [{ titulo: 'Ver outra explicação', texto: t.ajuda ?? 'Releia o objetivo e os termos desta etapa.', acao: 'explicar' }],
    erro: [], encaixe: [{ titulo: 'Conferir as medidas', texto: 'Compare a peça real com a lista antes de forçar o encaixe.', acao: 'medidas' }],
    medida: [{ titulo: 'Corrigir a medida', texto: 'O app mostra o que muda nos materiais e nas etapas antes de aplicar.', acao: 'medidas' }],
    ferramenta: [], material: [{ titulo: 'Ajustar a lista', texto: 'Veja o que falta comprar ou o que há no seu estoque.', acao: 'materiais' }]
  }
  const saidas = [...S[tipo as Exclude<Issue['tipo'], 'risco'>]]
  if ((tipo === 'ferramenta' || tipo === 'material')) saidas.push(t.alternativa ? { titulo: 'Usar a alternativa prevista', texto: t.alternativa, acao: 'alternativa' } : { titulo: 'Sem alternativa validada', texto: 'Não temos substituto conferido para esta etapa. É melhor pausar do que improvisar.', acao: 'pausar' })
  if (anterior && (tipo === 'erro' || tipo === 'encaixe' || tipo === 'medida')) saidas.push({ titulo: `Voltar a “${anterior.titulo}”`, texto: 'Refaça a conferência da etapa anterior.', acao: 'voltar' })
  saidas.push({ titulo: 'Pedir ajuda qualificada', texto: 'Se a causa não está clara, mostre a alguém no local.', acao: 'profissional' })
  if (!saidas.some(s => s.acao === 'pausar')) saidas.push({ titulo: 'Pausar aqui', texto: 'O registro fica guardado nesta etapa.', acao: 'pausar' })
  return { seguranca: false, saidas }
}

/** Consumo no fim da obra: baixa do estoque o que foi usado e libera o resto. */
export function acertar(pj: Project, usos: Record<string, number>, estoque: InventoryItem[]): { projeto: Project; estoque: InventoryItem[] } {
  const muda: InventoryItem[] = []
  for (const i of estoque) { const res = pj.reservas.filter(r => r.itemId === i.id).reduce((s, r) => s + r.qtd, 0); if (!res) continue; const u = usos[i.id] ?? res; if (u < 0 || u > i.qtd + 1e-9) throw new Error(`${i.nome}: a quantidade usada precisa ficar entre 0 e ${num(i.qtd)}.`); muda.push({ ...i, qtd: Math.max(0, i.qtd - u) }) }
  return { projeto: { ...pj, acertoFeito: true, atualizadoEm: agora() }, estoque: muda }
}
export const usaMedidas = (pj: Project) => pj.origem.tipo === 'modelo' && !!modelo(pj.origem.id)
