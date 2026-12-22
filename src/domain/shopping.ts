import type { InventoryItem, Plan, PriceQuote, Project, Requirement } from './types'
import { comPerda, cortar, embalagens, type Corte } from './calc'
import { compilar } from './compiler'
import type { Params, Template } from './templates'
import { hojeISO } from './util'

export const comprometido = (itemId: string, projetos: Project[], menos?: string) =>
  projetos.filter(p => p.id !== menos && !p.acertoFeito).flatMap(p => p.reservas).filter(r => r.itemId === itemId).reduce((s, r) => s + r.qtd, 0)
export const disponivel = (i: InventoryItem, projetos: Project[], menos?: string) => Math.max(0, i.qtd - comprometido(i.id, projetos, menos))

/** null = pode usar. Texto = motivo da recusa. Condição desconhecida sempre recusa. */
export function incompativel(i: InventoryItem, r: Requirement): string | null {
  if (!i.spec || i.spec !== r.spec) return 'Especificação diferente da pedida.'
  if (i.condicao === 'desconhecida') return 'Condição desconhecida: inspecione antes de usar.'
  if (i.condicao !== 'novo' && i.condicao !== 'bom') return `Material ${i.condicao}: não entra em projeto.`
  if (i.validade && i.validade < hojeISO()) return 'Validade vencida.'
  if (r.pecas) {
    if (!i.larg || !i.comp) return 'Informe as medidas do retalho.'
    const cabe = r.pecas.some(p => { const [a, b] = [Math.max(p.w, p.h), Math.min(p.w, p.h)]; return a <= Math.max(i.larg!, i.comp!) && b <= Math.min(i.larg!, i.comp!) })
    return cabe ? null : 'Pequeno demais para as peças deste projeto.'
  }
  return i.unidade === r.unidade ? null : `Unidade diferente: ${i.unidade} e ${r.unidade}.`
}

export interface Linha {
  req: Requirement; precisa: number; doEstoque: number; faltam: number
  embalagem: number | null; comprar: number | null; sobra: number | null
  preco: PriceQuote | null; custo: number | null; corte?: Corte; pendencia?: string
}
export function lista(plan: Plan, pj: Pick<Project, 'reservas' | 'precos'>, estoque: InventoryItem[]): Linha[] {
  return plan.requisitos.map(req => {
    const preco = pj.precos[req.spec] ?? null, res = pj.reservas.filter(r => r.reqId === req.id)
    const itens = res.flatMap(r => { const i = estoque.find(x => x.id === r.itemId); return i && !incompativel(i, req) ? [{ i, qtd: r.qtd }] : [] })
    const precisa = comPerda(req.uso, req.perda)
    if (req.pecas) {
      const ret = itens.flatMap(({ i, qtd }) => Array.from({ length: Math.floor(qtd) }, (_, n) => ({ id: `${i.id}#${n}`, w: i.larg!, h: i.comp! })))
      const nova = preco?.larg && preco?.comp ? { w: preco.larg, h: preco.comp } : null
      const corte = cortar(req.pecas, ret, nova, req.corte ?? 0)
      const doEstoque = corte.pecas.filter(p => corte.usadas[p.chapa].retalho).reduce((s, p) => s + p.w * p.h, 0) / 1e6
      const novas = corte.usadas.filter(u => !u.retalho).length
      if (corte.naoCabem.length) return { req, precisa, doEstoque, faltam: Math.max(0, precisa - doEstoque), embalagem: null, comprar: null, sobra: null, preco, custo: null, corte, pendencia: nova ? `Não cabe na chapa: ${[...new Set(corte.naoCabem)].join(', ')}.` : 'Informe o tamanho da chapa à venda.' }
      const sobra = nova ? novas * nova.w * nova.h / 1e6 - (precisa - doEstoque) : 0
      return { req, precisa, doEstoque, faltam: Math.max(0, precisa - doEstoque), embalagem: nova ? nova.w * nova.h / 1e6 : null, comprar: novas, sobra: novas ? sobra : 0, preco, custo: novas === 0 ? 0 : preco ? novas * preco.preco : null, corte }
    }
    const doEstoque = Math.min(precisa, itens.reduce((s, x) => s + x.qtd, 0)), faltam = Math.max(0, precisa - doEstoque)
    const emb = preco?.embalagem ?? req.embalagem ?? null
    if (faltam < 1e-9) return { req, precisa, doEstoque, faltam: 0, embalagem: emb, comprar: 0, sobra: 0, preco, custo: 0 }
    if (!emb) return { req, precisa, doEstoque, faltam, embalagem: null, comprar: null, sobra: null, preco, custo: null, pendencia: 'Informe o tamanho da embalagem.' }
    const { comprar, sobra } = embalagens(faltam, emb)
    return { req, precisa, doEstoque, faltam, embalagem: emb, comprar, sobra, preco, custo: preco ? comprar * preco.preco : null }
  })
}

export interface Custos { conhecido: number; semPreco: string[]; completo: boolean; contingencia: number; previsto: number; pago: number; projecao: number; saldo: number | null; estourou: boolean }
/** Itens sem preço nunca contam como zero: o total sai marcado como parcial. */
export function custos(linhas: Linha[], pj: Pick<Project, 'compras' | 'gastos' | 'contingencia' | 'orcamento'>): Custos {
  const conhecido = linhas.reduce((s, l) => s + (l.custo ?? 0), 0), semPreco = linhas.filter(l => l.custo == null && !pj.compras[l.req.id]).map(l => l.req.nome)
  const extras = pj.gastos.reduce((s, g) => s + g.valor, 0), pago = Object.values(pj.compras).reduce((s, c) => s + c.pago, 0) + extras
  const contingencia = conhecido * pj.contingencia / 100, previsto = conhecido + contingencia
  const resta = linhas.filter(l => !pj.compras[l.req.id]).reduce((s, l) => s + (l.custo ?? 0), 0)
  const projecao = pago + resta * (1 + pj.contingencia / 100)
  return { conhecido, semPreco, completo: !semPreco.length, contingencia, previsto, pago, projecao, saldo: pj.orcamento == null ? null : pj.orcamento - pago, estourou: pj.orcamento != null && projecao > pj.orcamento }
}

export type Objetivo = 'custo' | 'desperdicio' | 'rapidez' | 'reaproveitar'
export const OBJETIVOS: { id: Objetivo; nome: string }[] = [{ id: 'custo', nome: 'Gastar menos' }, { id: 'desperdicio', nome: 'Sobrar menos' }, { id: 'rapidez', nome: 'Terminar antes' }, { id: 'reaproveitar', nome: 'Usar o que tenho' }]
export interface CenarioCalc { id: string; nome: string; porque: string; compromisso: string; params: Params; plan: Plan; linhas: Linha[]; custo: number; semPreco: number; minutos: number; aproveita: number; desperdicio: number | null; valido: boolean }
/** Calcula todos os cenários válidos com os mesmos dados. O estoque compatível é simulado, sem reservar. */
export function cenarios(t: Template, params: Params, pj: Pick<Project, 'precos' | 'confirmados' | 'sinais'> & { id?: string }, estoque: InventoryItem[], projetos: Project[]): CenarioCalc[] {
  return (t.cenarios ?? []).map(c => {
    const p = { ...params, ...c.muda }, plan = compilar(t.id, p, pj), usado: Record<string, number> = {}
    const reservas = plan.requisitos.flatMap(r => { let falta = r.pecas ? Infinity : comPerda(r.uso, r.perda); return estoque.filter(i => !incompativel(i, r)).flatMap(i => { const q = Math.min(disponivel(i, projetos, pj.id) - (usado[i.id] ?? 0), falta); if (q <= 0) return []; falta -= q; usado[i.id] = (usado[i.id] ?? 0) + q; return [{ itemId: i.id, reqId: r.id, qtd: q }] }) })
    const linhas = lista(plan, { precos: pj.precos, reservas }, estoque), area = linhas.filter(l => l.sobra != null && l.precisa > 0)
    return { id: c.id, nome: c.nome, porque: c.porque, compromisso: c.compromisso, params: p, plan, linhas, valido: plan.tarefas.length > 0, custo: linhas.reduce((s, l) => s + (l.custo ?? 0), 0), semPreco: linhas.filter(l => l.custo == null).length, minutos: plan.tarefas.filter(x => !x.profissional).reduce((s, x) => s + (x.min ?? 0), 0), aproveita: linhas.filter(l => l.doEstoque > 0).length, desperdicio: area.length === linhas.length && linhas.length ? area.reduce((s, l) => s + l.sobra! / l.precisa, 0) / area.length : null }
  })
}
/** Sugere um cenário e diz por quê. Sem dados suficientes, não sugere nada. */
export function sugerir(cs: CenarioCalc[], o: Objetivo): { id: string; motivo: string } | { id: null; motivo: string } {
  const v = cs.filter(c => c.valido)
  if (v.length < 2) return { id: null, motivo: 'Não há duas opções válidas para comparar.' }
  const melhor = (f: (c: CenarioCalc) => number) => { const o2 = [...v].sort((a, b) => f(a) - f(b)); return f(o2[0]) === f(o2[1]) ? null : o2[0] }
  if (o === 'custo') { if (v.some(c => c.semPreco)) return { id: null, motivo: 'Faltam preços. Preencha a cotação dos itens de cada opção para comparar custo.' }; const m = melhor(c => c.custo); return m ? { id: m.id, motivo: 'Menor custo com os preços que você informou.' } : { id: null, motivo: 'As opções custam o mesmo.' } }
  if (o === 'desperdicio') { if (v.some(c => c.desperdicio == null)) return { id: null, motivo: 'Informe embalagens e chapas de cada opção para comparar sobras.' }; const m = melhor(c => c.desperdicio!); return m ? { id: m.id, motivo: 'Menor sobra média em relação ao que será usado.' } : { id: null, motivo: 'As sobras são iguais.' } }
  if (o === 'rapidez') { const m = melhor(c => c.minutos); return m ? { id: m.id, motivo: 'Menos tempo de mão na massa, pela estimativa do modelo. Secagem não entra na conta.' } : { id: null, motivo: 'As opções levam o mesmo tempo.' } }
  const m = melhor(c => -c.aproveita); return m && m.aproveita ? { id: m.id, motivo: 'Usa mais itens do seu estoque.' } : { id: null, motivo: 'Seu estoque não muda o resultado entre as opções.' }
}

/** Compara propostas item a item, pela mesma lista. Proposta incompleta nunca vence. */
export function compararCotacoes(pj: Pick<Project, 'cotacoes'>, linhas: Linha[]) {
  const itens = linhas.filter(l => l.comprar !== 0)
  const r = pj.cotacoes.map(q => { const faltam = itens.filter(l => q.itens[l.req.spec] == null || l.comprar == null).map(l => l.req.nome); return { id: q.id, fornecedor: q.fornecedor, subtotal: itens.reduce((s, l) => s + (q.itens[l.req.spec] ?? 0) * (l.comprar ?? 0), 0), frete: q.frete, faltam, completa: !faltam.length && q.frete != null, total: 0 } }).map(x => ({ ...x, total: x.subtotal + (x.frete ?? 0) }))
  const c = r.filter(x => x.completa).sort((a, b) => a.total - b.total)
  return { propostas: r, melhor: c.length > 1 && c[0].total < c[1].total ? c[0].id : null }
}
