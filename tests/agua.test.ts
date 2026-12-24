import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { AGUA, barrados, contaAgua, escolhe, perda, sugerido } from '../src/domain/agua'
import { compilar, invariantes, padroes } from '../src/domain/compiler'
import { FERRAMENTAS, ferramentaDe, imagemMaterial } from '../src/content/ferramentas'
import { figuraDa } from '../src/content/figuras'
import { ANIMADAS } from '../src/content/anima'
import { aula } from '../src/content/aulas'
import { DOCS } from '../src/content'
import { buscar } from '../src/domain/search'
import { avaliar } from '../src/domain/risk'
import { fonte } from '../src/content/fontes'
import type { Params } from '../src/domain/templates'
const base = (x: Params = {}): Params => ({ ...padroes(AGUA), r1: 12000, ...x }), plano = (x: Params = {}) => compilar('agua', base(x), { confirmados: ['r1'], sinais: [] })
const uso = (pl: ReturnType<typeof plano>, id: string) => pl.requisitos.find(r => r.id === id)?.uso
/** todas as combinações que mudam peças ou etapas */
const todas = () => { const r: Params[] = []; for (const liga of ['te', 'ponta', 'torneira']) for (const pos of ['deitado', 'empe', 'chao']) for (const mexe of ['sim', 'nao']) for (const tubo of ['20', '25', '32']) for (const novo of ['20', '25', '32']) for (const mais of ['nao', 'torneira', 'pia']) for (const fim of ['parede', 'poste']) for (const solo of ['pedra', 'limpa']) { if (liga === 'torneira' && novo === '32') continue; r.push({ liga, pos, mexe, tubo, novo, mais, fim, solo, r2: mais === 'pia' ? 7000 : 0 }) } return r }
describe('água até o quiosque', () => {
  it('conta conferida à mão: 12 m + 5 m, tê em cano deitado a 40 cm, torneira a 60 cm', () => {
    const p = base({ r2: 5000 }), c = contaAgua(p), pl = compilar('agua', p, { confirmados: ['r1'], sinais: [] })
    // desce 0,40 + 0,30; caminho 17; sobe 0,30 + 0,60
    expect(c.tubo).toBe(18600); expect(c.vala).toBe(380); expect(c.joelhos).toBe(3 - 0); expect(c.emendas).toBe(1)
    // 3 joelhos × 2 + tê 3 + azul 1 + registro 2 = 12 encaixes; cola 12 × 1 + emenda 2; limpeza 12 × 2 + 3
    expect([c.juntas, c.cola, c.limpa]).toEqual([12, 14, 27]); expect(c.terra).toBeCloseTo(.2 * .38 * 17); expect(c.areia).toBeCloseTo((200 * 75 - Math.PI * 625 / 4) * 17000 / 1e6)
    expect(pl.status).toBe('pronto'); expect(uso(pl, 'tubo')).toBeCloseTo(18.6); expect(uso(pl, 'te-liga')).toBe(1); expect(uso(pl, 'correr')).toBe(1); expect(uso(pl, 'azul')).toBe(1)
  })
  it('perda de carga bate com a fórmula do manual', () => { expect(perda(1, '25')).toBeCloseTo(.0238, 3); expect(perda(1, '20')).toBeCloseTo(.0746, 3); expect([5, 30, 60].map(sugerido)).toEqual(['20', '25', '32']) })
  it('cano novo sugerido evita redução e respeita a torneira', () => { expect(escolhe(5, '25', 'te', '1/2')).toBe('25'); expect(escolhe(5, '20', 'te', '1/2')).toBe('20'); expect(escolhe(5, '20', 'te', '3/4')).toBe('25'); expect(escolhe(30, '20', 'te', '1/2')).toBe('25'); expect(escolhe(60, '32', 'torneira', '1/2')).toBe('25'); expect(escolhe(30, '32', 'te', '1/2')).toBe('25') })
  it('quanto mais peso em cima, mais fundo', () => { expect(['gente', 'calcada', 'carro'].map(passa => contaAgua(base({ passa })).cob)).toEqual([300, 600, 800]) })
  it('caso perigoso trava o plano, sem etapa nem compra, e diz o que fazer', () => {
    for (const x of [{ origem: 'antes' }, { origem: 'naosei' }, { cano: 'outro' }, { fecha: 'nao' }, { livre: 'nao' }] as Params[]) { const pl = plano(x); expect(pl.status, JSON.stringify(x)).toBe('bloqueado'); expect(pl.tarefas).toEqual([]); expect(pl.requisitos).toEqual([]); expect(barrados(base(x))[0].faca.length).toBeGreaterThan(1) }
  })
  it('toda combinação dá plano pronto e coerente', () => { for (const x of todas()) { const q = { ...x, rosca: x.novo === '20' ? '1/2' : '3/4' }, pl = plano(q); expect(pl.status, JSON.stringify(q) + pl.limitacoes).toBe('pronto'); expect(invariantes(pl), JSON.stringify(q)).toEqual([]) } })
  it('toda ação tem figura, todo material tem imagem e toda ferramenta tem ficha', () => {
    const f = new Set<string>(); for (const x of todas()) { const pl = plano(x); for (const t of pl.tarefas) { for (const a of t.acoes) { const g = figuraDa(a); if (!g) f.add(`sem figura: ${t.id}: ${a}`); else if (!/^[fm]-/.test(g) && !ANIMADAS.has(g)) f.add(`sem filme ${g}`) } for (const k of t.ferramentas ?? []) if (!ferramentaDe(k)) f.add(`sem ficha: ${k}`); for (const a of t.aulas ?? []) if (!aula(a)) f.add(`sem aula ${a}`) } for (const r of pl.requisitos) { const i = imagemMaterial(r.spec); if (!i || !existsSync('public' + i.slice(1))) f.add(`sem imagem ${r.spec}`) } }
    expect([...f]).toEqual([]); expect(ferramentaDe('Enxadão ou cavadeira')?.id).toBe('cavadeira'); expect(ferramentaDe('Enxada')?.id).toBe('enxada'); expect(ferramentaDe('Chave ajustável')?.id).toBe('ajustavel'); expect(new Set(FERRAMENTAS.map(x => x.id)).size).toBe(FERRAMENTAS.length)
  })
  it('ordem segura: cola antes de ligar, espera antes do teste, teste antes de tampar', () => {
    const pl = plano(), o = pl.tarefas.map(t => t.id); expect(['vala', 'colar', 'fechar-agua', 'ligar', 'testar', 'tampar'].map(i => o.indexOf(i)).every((v, k, a) => v >= 0 && (!k || v > a[k - 1]))).toBe(true)
    expect(pl.tarefas.find(t => t.id === 'ligar')!.espera).toMatch(/rótulo.*12 horas/); expect(pl.tarefas.find(t => t.id === 'vala')!.parar!.join()).toMatch(/fio.*gás/); expect(pl.tarefas.filter(t => t.id !== 'fechar-agua').every(t => t.id === 'riscar' || !!t.erros?.length)).toBe(true)
  })
  it('acha pela busca e não é barrado como risco', () => { for (const q of ['puxar água até o quiosque', 'cano enterrado', 'torneira no quiosque', 'instalação hidráulica']) { expect(buscar(DOCS, q, 5).map(x => x.doc.id), q).toContain('modelo:agua'); expect(avaliar(q).bloqueia, q).toBe(false) } })
  it('fontes lidas têm data', () => { for (const i of ['tigre-2025', 'plastubos-soldavel']) expect(fonte(i)).toMatchObject({ situacao: 'consultada', acesso: '2026-12-24' }); expect(readFileSync('src/domain/agua.ts', 'utf8')).not.toMatch(/R\$/) })
})
