import type { Component, Guide, Plan, Project, Requirement, Risco, Scene, TaskNode } from './types'
import { modelo, type ParamDef, type Params, type Template } from './templates'
import { CalcError } from './calc'
import { maior } from './risk'

export class PlanError extends Error {}

/** Ordena por dependência mantendo a ordem original entre etapas independentes. Ciclo ou dependência inexistente é erro. */
export function ordenar(tarefas: TaskNode[]): TaskNode[] {
  const ids = new Set(tarefas.map(x => x.id))
  if (ids.size !== tarefas.length) throw new PlanError('Etapas com identificador repetido.')
  for (const x of tarefas) for (const d of x.depende) if (!ids.has(d)) throw new PlanError(`A etapa “${x.id}” depende de “${d}”, que não existe.`)
  const out: TaskNode[] = [], feito = new Set<string>(); let resta = [...tarefas]
  while (resta.length) {
    const i = resta.findIndex(x => x.depende.every(d => feito.has(d)))
    if (i < 0) throw new PlanError('As etapas dependem umas das outras em círculo.')
    const [x] = resta.splice(i, 1); out.push(x); feito.add(x.id); resta = [...resta]
  }
  return out
}
/** Soma apenas requisitos com a mesma especificação, unidade e embalagem. Listas de corte ficam separadas. */
export function consolidar(rs: Requirement[]): Requirement[] {
  const m = new Map<string, Requirement>()
  for (const x of rs) {
    const k = x.pecas ? x.id : [x.spec, x.unidade, x.embalagem ?? '', x.perda].join('|')
    const y = m.get(k)
    if (!y) m.set(k, { ...x })
    else m.set(k, { ...y, uso: y.uso + x.uso, formula: `${y.formula} + ${x.formula}`, componentes: [...new Set([...y.componentes, ...x.componentes])], etapas: [...new Set([...y.etapas, ...x.etapas])] })
  }
  return [...m.values()]
}
/** Garantias que todo plano precisa cumprir. Usada pelo compilador e pelos testes do catálogo. */
export function invariantes(p: Pick<Plan, 'tarefas' | 'requisitos' | 'propostos'>): string[] {
  const e: string[] = [], T = new Set(p.tarefas.map(x => x.id)), C = new Set(p.propostos.map(x => x.id))
  for (const r of p.requisitos) {
    if (!Number.isFinite(r.uso) || r.uso < 0) e.push(`${r.id}: quantidade inválida`)
    r.etapas.forEach(x => T.has(x) || e.push(`${r.id}: etapa ${x} não existe`))
    r.componentes.forEach(x => C.has(x) || e.push(`${r.id}: componente ${x} não existe`))
    r.pecas?.forEach(q => { if (!(q.w > 0 && q.h > 0 && q.qtd > 0)) e.push(`${r.id}: peça ${q.nome} com medida inválida`); if (q.componente && !C.has(q.componente)) e.push(`${r.id}: peça sem componente`) })
  }
  for (const t of p.tarefas) {
    t.componentes.forEach(x => C.has(x) || e.push(`${t.id}: componente ${x} não existe`))
    if (t.profissional && t.risco !== 'especializado') e.push(`${t.id}: tarefa profissional sem risco especializado`)
    if (t.risco === 'especializado' && !t.profissional) e.push(`${t.id}: tarefa especializada sem profissional`)
    if (t.risco === 'moderado' && !t.parar?.length) e.push(`${t.id}: tarefa moderada sem condição de parada`)
  }
  return e
}

export const vazio = (v: unknown) => v === undefined || v === '' || v === null || (typeof v === 'number' && !Number.isFinite(v))
export function padroes(t: Template): Params { const p: Params = {}; for (const d of t.params) if (d.padrao !== undefined) p[d.k] = d.padrao; return p }
export function erroParam(d: ParamDef, v: unknown): string | null {
  if (vazio(v)) return null
  if (d.tipo === 'op') return d.op!.some(o => o.v === v) ? null : `${d.nome}: opção desconhecida.`
  const n = Number(v)
  if (!Number.isFinite(n)) return `${d.nome}: digite um número.`
  if (d.inteiro && !Number.isInteger(n)) return `${d.nome}: use número inteiro.`
  if (d.min !== undefined && n < d.min) return `${d.nome}: o mínimo é ${d.un === 'mm' ? d.min / 10 + ' cm' : d.min}.`
  if (d.max !== undefined && n > d.max) return `${d.nome}: o máximo é ${d.un === 'mm' ? d.max / 10 + ' cm' : d.max}.`
  return null
}

export interface OpcoesPlano { confirmados?: string[]; sinais?: string[] }
export function compilar(modeloId: string, params: Params, op: OpcoesPlano = {}): Plan {
  const t = modelo(modeloId)
  if (!t) throw new PlanError('Modelo não encontrado.')
  const erros = t.params.map(d => erroParam(d, params[d.k])).filter((x): x is string => !!x)
  const faltaDados = t.params.filter(d => vazio(params[d.k]))
  const aConfirmar = t.params.filter(d => d.confirmar && !vazio(params[d.k]) && !op.confirmados?.includes(d.k))
  const base = { modeloId, modeloVersao: t.versao, params, risco: t.risco }
  const nada = { tarefas: [], requisitos: [], propostos: [], premissas: [], limitacoes: [...t.contra], conferencia: [], resumo: [] }
  if (erros.length) return { ...base, ...nada, status: 'bloqueado', faltando: erros }
  try {
    const incompat = t.validar(params)
    if (incompat.length) return { ...base, ...nada, status: 'bloqueado', faltando: incompat }
    const s = t.montar(params)
    // sem as medidas ainda não há desenho: a etapa existe, mas não aponta para peça nenhuma
    const existe = new Set(s.propostos.map(c => c.id))
    const brutas = faltaDados.length ? s.tarefas.map(x => ({ ...x, componentes: x.componentes.filter(c => existe.has(c)) })) : s.tarefas
    const propostos = s.propostos, tarefas = ordenar(brutas), requisitos = consolidar(s.requisitos)
    const inv = invariantes({ tarefas, requisitos, propostos })
    if (inv.length) throw new PlanError(`Plano inconsistente: ${inv.join('; ')}`)
    const faltando = [...faltaDados.map(d => `Informe: ${d.nome}.`), ...aConfirmar.map(d => `Confirme: ${d.nome}.`)]
    return {
      ...base, tarefas, requisitos, propostos, premissas: s.premissas, limitacoes: [...s.limitacoes, ...t.contra], conferencia: s.conferencia, resumo: s.resumo, faltando,
      status: op.sinais?.length ? 'bloqueado' : faltando.length ? 'preliminar' : 'pronto',
      risco: tarefas.reduce<Risco>((a, x) => maior(a, x.risco), 'baixo')
    }
  } catch (e) {
    if (e instanceof CalcError) return { ...base, ...nada, status: 'bloqueado', faltando: [e.message] }
    throw e
  }
}
/** Um guia também vira projeto: as etapas entram no mesmo motor, sem cálculo de material. */
export function planoDeGuia(g: Guide, sinais: string[] = []): Plan {
  const tarefas: TaskNode[] = g.passos.map((s, i) => ({ ...s, fase: 'Executar', depende: i ? [g.passos[i - 1].id] : [], componentes: [], materiais: [], params: [], risco: g.risco === 'especializado' || g.risco === 'indeterminado' ? 'moderado' : g.risco, parar: s.parar ?? ['Algo diferente do descrito aconteceu.'] }))
  return { modeloId: g.id, modeloVersao: g.versao, params: {}, tarefas, requisitos: [], propostos: [], premissas: [], limitacoes: g.contra, conferencia: [], resumo: [], faltando: [], risco: g.risco, status: sinais.length ? 'bloqueado' : 'pronto' }
}

export interface Trava { motivo: string; tipo: 'dependencia' | 'dados' | 'sinal' | 'problema' | 'profissional' }
/** Por que uma etapa ainda não pode ser concluída. Falha fechada: qualquer dúvida mantém travada. */
export function travas(plan: Plan, pj: Project, t: TaskNode): Trava[] {
  const out: Trava[] = []
  for (const d of t.depende) if (!pj.etapas[d]?.feita) { const x = plan.tarefas.find(y => y.id === d); out.push({ tipo: 'dependencia', motivo: `Antes, conclua “${x?.titulo ?? d}”.` }) }
  if (pj.sinais.length && t.fase !== 'Planejar' && !t.profissional) out.push({ tipo: 'sinal', motivo: 'Você marcou um sinal de risco neste projeto. A execução fica parada até uma avaliação no local.' })
  if (t.fase !== 'Planejar' && !t.profissional) {
    const tpl = modelo(plan.modeloId)
    for (const k of t.params) {
      const d = tpl?.params.find(x => x.k === k)
      if (!d) continue
      if (vazio(pj.params[k])) out.push({ tipo: 'dados', motivo: `Falta informar: ${d.nome}.` })
      else if (d.confirmar && !pj.confirmados.includes(k)) out.push({ tipo: 'dados', motivo: `Falta confirmar: ${d.nome}.` })
    }
  }
  if (pj.problemas.some(i => i.etapaId === t.id && i.estado === 'aberta' && i.seguranca)) out.push({ tipo: 'problema', motivo: 'Há um problema de segurança aberto nesta etapa.' })
  if (t.profissional && !pj.etapas[t.id]?.profissional) out.push({ tipo: 'profissional', motivo: 'Registre quem avaliou ou executou esta parte.' })
  return out
}
export const proxima = (plan: Plan, pj: Project) => plan.tarefas.find(t => !pj.etapas[t.id]?.feita || pj.etapas[t.id]?.reavaliar)
export const progresso = (plan: Plan, pj: Project) => ({ feitas: plan.tarefas.filter(t => pj.etapas[t.id]?.feita && !pj.etapas[t.id]?.reavaliar).length, total: plan.tarefas.length })

export interface Diff { novos: string[]; removidos: string[]; alterados: string[]; etapasNovas: string[]; etapasRemovidas: string[]; reavaliar: { id: string; titulo: string; motivo: string }[] }
/** O que muda entre duas versões. Nunca apaga etapa concluída: marca para reavaliar. */
export function comparar(a: Plan, b: Plan, feitas: string[], fmt: (n: number, un: string) => string): Diff {
  const A = new Map(a.requisitos.map(x => [x.spec + x.id, x])), B = new Map(b.requisitos.map(x => [x.spec + x.id, x])), t = modelo(b.modeloId)
  const mudou = new Set([...Object.keys(a.params), ...Object.keys(b.params)].filter(k => a.params[k] !== b.params[k]))
  const TA = new Set(a.tarefas.map(x => x.id)), TB = new Set(b.tarefas.map(x => x.id))
  return {
    novos: [...B].filter(([k]) => !A.has(k)).map(([, x]) => `${x.nome}: ${fmt(x.uso, x.unidade)}`), removidos: [...A].filter(([k]) => !B.has(k)).map(([, x]) => x.nome),
    alterados: [...B].flatMap(([k, x]) => { const y = A.get(k); return y && Math.abs(y.uso - x.uso) > 1e-6 ? [`${x.nome}: ${fmt(y.uso, y.unidade)} → ${fmt(x.uso, x.unidade)}`] : [] }),
    etapasNovas: b.tarefas.filter(x => !TA.has(x.id)).map(x => x.titulo), etapasRemovidas: a.tarefas.filter(x => !TB.has(x.id)).map(x => x.titulo),
    reavaliar: b.tarefas.filter(x => feitas.includes(x.id)).flatMap(x => { const ks = x.params.filter(k => mudou.has(k)); return ks.length ? [{ id: x.id, titulo: x.titulo, motivo: `Mudou: ${ks.map(k => t?.params.find(d => d.k === k)?.nome ?? k).join(', ')}.` }] : [] })
  }
}

/** Cena do projeto = cópia do ambiente existente + peças do plano (com posições escolhidas) + extras da pessoa. */
export function cenaDoProjeto(plan: Plan, pj: Pick<Project, 'montagem' | 'existente' | 'posicoes' | 'extras' | 'params'>): Scene {
  const props = plan.propostos.map((x): Component => { const p = pj.posicoes[x.id]; return p ? { ...x, ...p } : x })
  if (pj.montagem) return { w: pj.montagem.w, d: pj.montagem.d, h: pj.montagem.h, itens: plan.propostos }
  const obj = modelo(plan.modeloId)?.cena === 'objeto'
  const itens = [...(obj ? [] : pj.existente?.itens ?? []), ...props, ...pj.extras]
  const ext = (k: 'x' | 'y', s: 'w' | 'd') => Math.max(1, ...props.map(i => i[k] + i[s]))
  if (obj) return { w: ext('x', 'w'), d: ext('y', 'd'), h: Math.max(1, ...props.map(i => i.z + i.h)), itens }
  const n = (k: string, alt?: number) => vazio(pj.params[k]) ? alt : Number(pj.params[k])
  return { w: n('largura', pj.existente?.w) ?? 3000, d: n('profundidade', pj.existente?.d) ?? 3000, h: n('altura', pj.existente?.h) ?? 2500, itens }
}
