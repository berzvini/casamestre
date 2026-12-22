import { describe, expect, it } from 'vitest'
import { compilar, comparar, invariantes, ordenar, padroes, travas, cenaDoProjeto, vazio } from '../src/domain/compiler'
import { TEMPLATES, modelo, type Params } from '../src/domain/templates'
import { acertar, aplicarMudanca, divergencias, novoProjeto, plano, reservar, sos } from '../src/domain/project'
import { cenarios, compararCotacoes, custos, lista, sugerir } from '../src/domain/shopping'
import { colisoes, foraDoAmbiente } from '../src/domain/geometry'
import { briefing, csvCompras, ics, portfolio } from '../src/domain/exportar'
import { lerBackup } from '../src/domain/backup'
import { situacao } from '../src/domain/manutencao'
import type { InventoryItem, TaskNode } from '../src/domain/types'

const NUM: Record<string, number> = { largura: 4000, profundidade: 3000, altura: 2600, aberturas: 3, rendimento: 10, caixa: 2.5, saco: 20, vaos: 800, lux: 200, lumens: 800 }
const cheio = (id: string, extra: Params = {}): Params => { const t = modelo(id)!, p = padroes(t); for (const d of t.params) if (vazio(p[d.k])) p[d.k] = d.k === 'comprimento' ? Math.min(d.max!, 2000) : d.k === 'profundidade' && t.cena === 'objeto' ? 400 : d.k === 'comprimento' ? 500 : NUM[d.k] ?? d.min!; return { ...p, ...extra } }
const conf = (id: string) => modelo(id)!.params.filter(d => d.confirmar).map(d => d.k)
const item = (x: Partial<InventoryItem>): InventoryItem => ({ id: 'i', nome: 'Item', tipo: 'material', spec: '', unidade: 'chapa', qtd: 1, condicao: 'bom', local: '', demo: false, criadoEm: '', ...x })

describe('catálogo de modelos', () => {
  it.each(TEMPLATES.map(t => t.id))('%s: completo fica pronto e respeita invariantes', id => {
    const p = cheio(id), plan = compilar(id, p, { confirmados: conf(id) })
    expect(plan.faltando, plan.faltando.join()).toEqual([]); expect(plan.status).toBe('pronto'); expect(invariantes(plan)).toEqual([]); expect(plan.requisitos.length).toBeGreaterThan(0)
  })
  it.each(TEMPLATES.map(t => t.id))('%s: só com padrões não quebra', id => { const plan = compilar(id, padroes(modelo(id)!)); expect(['preliminar', 'pronto', 'bloqueado']).toContain(plan.status); if (conf(id).length) expect(plan.status).not.toBe('pronto') })
  it('varredura: extremos de cada parâmetro nunca geram número inválido', () => {
    let n = 0
    for (const t of TEMPLATES) for (const d of t.params) for (const v of d.tipo === 'op' ? d.op!.map(o => o.v) : [d.min!, d.max!, d.min! - 1, d.max! + 1]) {
      const plan = compilar(t.id, cheio(t.id, { [d.k]: v }), { confirmados: conf(t.id) }); n++
      if (d.tipo === 'num' && (Number(v) < d.min! || Number(v) > d.max!)) expect(plan.status, `${t.id}.${d.k}=${v}`).toBe('bloqueado')
      if (plan.status !== 'bloqueado') { expect(invariantes(plan), `${t.id}.${d.k}=${v}`).toEqual([]); for (const c of plan.propostos) expect(c.w > 0 && c.d > 0 && c.h > 0, `${t.id}.${d.k}=${v} ${c.id}`).toBe(true) }
    }
    expect(n).toBeGreaterThan(300)
  })
  it('caixa: as peças do corte batem com o desenho', () => {
    const plan = compilar('caixa', cheio('caixa', { comprimento: 400, profundidade: 300, altura: 200, divisorias: 1, material: 'mdf-15' }), {})
    const pecas = plan.requisitos.find(r => r.pecas)!.pecas!; for (const p of pecas) { const c = plan.propostos.find(x => x.id === p.componente)!, dims = [c.w, c.d, c.h].sort((a, b) => b - a); expect([Math.max(p.w, p.h), Math.min(p.w, p.h)]).toEqual([dims[0], dims[1]]) }
    expect(plan.propostos).toHaveLength(6); expect(pecas.find(p => p.nome === 'Frente e fundo')!.w).toBe(370)
  })
  it('tinta não multiplica demãos quando o rótulo já é total', () => { const a = compilar('pintura', cheio('pintura', { base: 'demao' })), b = compilar('pintura', cheio('pintura', { base: 'total' })); expect(a.requisitos.find(r => r.id === 'tinta')!.uso).toBeCloseTo(2 * b.requisitos.find(r => r.id === 'tinta')!.uso) })
  it('sem rendimento: plano preliminar, sem inventar litros', () => { const p = cheio('pintura'); delete p.rendimento; const plan = compilar('pintura', p, { confirmados: conf('pintura') }); expect(plan.status).toBe('preliminar'); expect(plan.requisitos.some(r => r.id === 'tinta')).toBe(false) })
})
describe('grafo', () => {
  const t = (id: string, depende: string[] = []) => ({ id, depende } as TaskNode)
  it('ordena, detecta ciclo e dependência ausente', () => { expect(ordenar([t('b', ['a']), t('a')]).map(x => x.id)).toEqual(['a', 'b']); expect(() => ordenar([t('a', ['b']), t('b', ['a'])])).toThrow(/círculo/); expect(() => ordenar([t('a', ['z'])])).toThrow(/não existe/) })
})
describe('projeto', () => {
  const quiosque = () => novoProjeto({ nome: 'Q', origem: { tipo: 'modelo', id: 'quiosque' }, params: cheio('quiosque'), confirmados: conf('quiosque') })
  it('trava por dependência, profissional e sinal de risco', () => {
    const pj = quiosque(), plan = plano(pj), T = (id: string) => plan.tarefas.find(x => x.id === id)!
    expect(travas(plan, pj, T('medir'))).toEqual([]); expect(travas(plan, pj, T('comprar'))[0].tipo).toBe('dependencia'); expect(travas(plan, pj, T('prof-luz')).some(x => x.tipo === 'profissional')).toBe(true)
    const s = { ...pj, sinais: ['fios'], etapas: Object.fromEntries(plan.tarefas.map(x => [x.id, { feita: x.id !== 'pint-demao1', checks: [], fotoIds: [] }])) }
    expect(travas(plano(s), s, T('pint-demao1')).map(x => x.tipo)).toEqual(['sinal'])
    expect(T('prof-luz').acoes.join()).not.toMatch(/fio |conecte|disjuntor/i)
  })
  it('mudar medida gera versão, diff e reavaliação sem apagar progresso', () => {
    let pj = quiosque(); pj.etapas = { medir: { feita: true, checks: [0], fotoIds: [] }, comprar: { feita: true, checks: [], fotoIds: [] } }
    const antes = pj.versoes[0].params; pj = aplicarMudanca(pj, { ...pj.params, largura: 4200 }, pj.confirmados, 'Medi de novo', [])
    expect(pj.versoes).toHaveLength(2); expect(pj.versoes[0].params).toEqual(antes); expect(pj.etapas.medir).toMatchObject({ feita: true, reavaliar: expect.stringContaining('Largura') }); expect(pj.etapas.comprar.reavaliar).toBeUndefined(); expect(pj.versoes[1].mudancas.join()).toMatch(/→/)
  })
  it('protegido e colisão', () => {
    const pj = quiosque(); pj.existente = { w: 4000, d: 3000, h: 2600, itens: [{ id: 'p', nome: 'Pilar', kind: 'pilar', x: 100, y: 100, z: 0, w: 200, d: 200, h: 2600, rot: 0, layer: 'existente', protegido: true, nota: '' }] }
    const c = cenaDoProjeto(plano(pj), pj); expect(colisoes(c.itens)).toEqual([{ a: 'Pilar', b: 'Bancada', protegido: true }]); pj.posicoes.bancada = { x: 1000, y: 2400, rot: 0 }; expect(colisoes(cenaDoProjeto(plano(pj), pj).itens)).toEqual([]); expect(foraDoAmbiente(c)).toEqual([]); expect(pj.existente.itens[0]).toMatchObject({ x: 100, w: 200 })
  })
  it('divergência com o ambiente', () => { const m = (v: number) => ({ valor: v }); const r = { largura: m(4100), profundidade: m(3000), altura: m(2600) } as never; const pj = quiosque(); pj.ambiente = { w: 4000, d: 3000, h: 2600 }; expect(divergencias(pj, r)).toHaveLength(1) })
  it('SOS: segurança não vira atalho; sem alternativa, pausa', () => { const t = plano(quiosque()).tarefas[0]; expect(sos('erro', 'tem um fio aparecendo', t).seguranca).toBe(true); expect(sos('risco', '', t).saidas.every(s => s.acao !== 'voltar')).toBe(true); expect(sos('ferramenta', 'não tenho', t).saidas.some(s => s.titulo.includes('Sem alternativa'))).toBe(true) })
})
describe('estoque, compras e custos', () => {
  const P = { comprimento: 400, profundidade: 300, altura: 200, divisorias: 1, material: 'mdf-15', acabamento: 'nao' }
  const caixa = () => novoProjeto({ nome: 'C', origem: { tipo: 'modelo', id: 'caixa' }, params: cheio('caixa', P) })
  const ret = item({ id: 'ret', spec: 'mdf-15', larg: 1000, comp: 600 })
  it('retalho atende o corte e elimina a compra', () => { const pj = reservar(caixa(), ret, 'chapa', 1, []); const l = lista(plano(pj), pj, [ret])[0]; expect(l.comprar).toBe(0); expect(l.custo).toBe(0) })
  it('impede dupla reserva', () => { const a = reservar(caixa(), ret, 'chapa', 1, []); expect(() => reservar(caixa(), ret, 'chapa', 1, [a])).toThrow(/reservado/) })
  it.each([[{ condicao: 'desconhecida' }, /desconhecida/], [{ condicao: 'contaminado' }, /contaminado/], [{ spec: 'compensado-15' }, /Especificação/], [{ validade: '2020-01-01' }, /Validade/], [{ larg: 50, comp: 50 }, /pequeno/i], [{ larg: undefined }, /medidas/]] as const)('recusa %o', (x, re) => expect(() => reservar(caixa(), { ...ret, ...x } as InventoryItem, 'chapa', 1, [])).toThrow(re))
  it('sem preço não vale zero', () => { const pj = caixa(), c = custos(lista(plano(pj), pj, []), pj); expect(c.completo).toBe(false); expect(c.semPreco.length).toBeGreaterThan(2); expect(c.conhecido).toBe(0) })
  it('total, contingência, gasto e projeção', () => {
    const pj = caixa(), pl = plano(pj); for (const r of pl.requisitos) pj.precos[r.spec] = { preco: 10, embalagem: r.pecas ? null : 1, ...(r.pecas ? { larg: 2750, comp: 1840 } : {}), data: '2026-01-01', fonte: 'Loja' }
    pj.orcamento = 100; const l = lista(pl, pj, []), c = custos(l, pj); expect(c.completo).toBe(true); const soma = l.reduce((s, x) => s + x.custo!, 0); expect(soma).toBe(10 + 10 + 20 + 40); expect(c.previsto).toBeCloseTo(88)
    pj.compras.chapa = { qtd: 1, pago: 15, data: '' }; pj.gastos.push({ id: 'g', descricao: 'Frete', valor: 20, data: '', tipo: 'frete' }); const d = custos(l, pj); expect(d.pago).toBe(35); expect(d.projecao).toBeCloseTo(35 + 70 * 1.1); expect(d.saldo).toBe(65); expect(d.estourou).toBe(true)
  })
  it('trocar material libera reserva que não serve', () => { const pj = reservar(caixa(), ret, 'chapa', 1, []); expect(aplicarMudanca(pj, { ...pj.params, material: 'pinus-18' }, [], 'x', [ret]).reservas).toEqual([]) })
  it('cenários: não sugere custo sem preços; reaproveitar explica', () => { const pj = caixa(), cs = cenarios(modelo('caixa')!, pj.params, pj, [ret], [pj]); expect(cs).toHaveLength(3); expect(sugerir(cs, 'custo').id).toBeNull(); expect(sugerir(cs, 'reaproveitar').id).toBe('economico'); expect(sugerir(cs, 'rapidez').id).toBe('economico') })
  it('cotação incompleta nunca vence', () => {
    const pj = caixa(), pl = plano(pj); pj.precos['mdf-15'] = { preco: 1, embalagem: null, larg: 2750, comp: 1840, data: '', fonte: '' }; const todos = Object.fromEntries(pl.requisitos.map(r => [r.spec, 10]))
    const q = (id: string, itens: Record<string, number>, frete: number | null) => ({ id, fornecedor: id, frete, condicoes: '', itens, data: '' }); pj.cotacoes = [q('barata', { 'mdf-15': 1 }, 0), q('b', todos, 5), q('c', todos, 0)]
    const r = compararCotacoes(pj, lista(pl, pj, [])); expect(r.melhor).toBe('c'); expect(r.propostas[0].completa).toBe(false)
  })
  it('acerto baixa o consumo real', () => { const pj = reservar(caixa(), ret, 'chapa', 1, []), r = acertar(pj, { ret: 1 }, [ret]); expect(r.estoque[0].qtd).toBe(0); expect(r.projeto.acertoFeito).toBe(true); expect(() => acertar(pj, { ret: 5 }, [ret])).toThrow() })
})
describe('exportações e dados', () => {
  const pj = novoProjeto({ nome: '<img src=x onerror=alert(1)>', origem: { tipo: 'modelo', id: 'quiosque' }, params: cheio('quiosque') }), pl = plano(pj), l = lista(pl, pj, [])
  it('escapa HTML', () => { for (const h of [briefing(pj, pl, l), portfolio(pj, pl, l, {})]) { expect(h).not.toContain('<img src=x'); expect(h).toContain('&lt;img') } })
  it('CSV marca sem cotação', () => expect(csvCompras(l, pj)).toContain('sem cotação'))
  it('ics', () => expect(ics([{ id: '1', titulo: 'Limpar; calha', data: '2026-01-02', intervaloDias: 30 }])).toMatch(/DTSTART;VALUE=DATE:20260102[\s\S]*INTERVAL=30[\s\S]*Limpar\\; calha/))
  it('backup malformado é recusado', () => { expect(lerBackup('oi').ok).toBe(false); expect(lerBackup('{}').ok).toBe(false); expect(lerBackup('{"app":"casamestre","formato":99}')).toMatchObject({ ok: false, erro: expect.stringContaining('mais nova') }); const b = { app: 'casamestre', formato: 1, data: '', rooms: [], projects: [pj], inventory: [], maintenance: [], solutions: [], photos: [] }; expect(lerBackup(JSON.stringify(b)).ok).toBe(true); expect(lerBackup(JSON.stringify({ ...b, projects: [{ ...pj, estado: 'hack' }] })).ok).toBe(false); expect(lerBackup(JSON.stringify({ ...b, photos: [{ id: 'a', nome: '', data: '', w: 1, h: 1, marcas: [], dados: 'data:text/html;base64,AAAA' }] })).ok).toBe(false) })
  it('manutenção', () => { const m = { id: '', titulo: 'x', intervaloDias: 30, fonte: '', inicio: '2026-01-01', feitos: ['2026-01-10T10:00:00Z'], demo: false }; expect(situacao(m, '2026-02-10')).toMatchObject({ data: '2026-02-09', estado: 'vencido' }); expect(situacao(m, '2026-02-05').estado).toBe('breve') })
  it('comparar planos iguais não acusa mudança', () => expect(comparar(pl, pl, ['medir'], String)).toMatchObject({ novos: [], removidos: [], alterados: [], reavaliar: [] }))
})
