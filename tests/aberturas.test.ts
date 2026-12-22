import { describe, expect, it } from 'vitest'
import { DESEJOS, GRUPOS_D, sugerir, trechos } from '../src/montagem/ideias'
import { MOLDES, aplicarMolde } from '../src/montagem/moldes'
import { conferir, daEsquerda, porEsquerda } from '../src/montagem/regras'
import { dims, tipo } from '../src/montagem/modulos'
import { baseAlvenaria } from '../src/montagem/alvenaria'
import { planoMontagem } from '../src/montagem/plano'
import { invariantes } from '../src/domain/compiler'
import { vazia } from '../src/montagem/modelos'
import { quiosque, real } from './quiosque'
import { LADOS, zMontagem, type Lado, type Mod, type Montagem } from '../src/montagem/tipos'
const mais = (g: Montagem, ...m: Mod[]) => ({ ...g, mods: [...g.mods, ...m] }), txt = (g: Montagem, n?: string) => conferir(g).filter(p => !n || p.nivel === n).map(p => p.texto).join('|')
const novo = (g: Montagem, t: string, l: Lado, e: number, x: Partial<Mod> = {}) => porEsquerda({ id: t + e, t, x: 0, y: 0, rot: 0, ...x }, g, l, e)
const limpo = () => { const g = quiosque(); g.mods = []; return g }, desejo = (id: string) => DESEJOS.find(d => d.id === id)!
describe('aberturas na parede', () => {
  it('uma em cima da outra é aceita; na mesma altura é erro', () => { const g = limpo(), b = novo(g, 'boca-churrasqueira', 'fundo', 1000, { z: 900, h: 600 }), n = novo(g, 'nicho', 'fundo', 1000, { z: 1700 }); expect(txt(mais(g, b, n), 'erro')).toBe(''); expect(txt(mais(g, b, { ...n, z: 1200 }), 'erro')).toContain('no mesmo lugar') })
  it('bancada de 90 cm cabe embaixo da boca; geladeira na frente é erro', () => { const g = limpo(), b = { ...novo(g, 'boca-churrasqueira', 'fundo', 1000), fixo: true }; expect(txt(mais(g, b, novo(g, 'bancada-tijolo', 'fundo', 700)), 'erro')).toBe(''); expect(txt(mais(g, b, novo(g, 'geladeira', 'fundo', 1000)), 'erro')).toContain('embutida'); expect(txt(mais(g, b, novo(g, 'fogao', 'fundo', 1000)), 'erro')).toContain('cai brasa') })
  it('só passa gente por abertura que vai até o chão', () => { const f: Montagem = { ...vazia('interno', 3000, 3000, 2600), real }; f.paredes = { fundo: 'cheia', dir: 'cheia', frente: 'cheia', esq: 'cheia' }; const a = novo(f, 'abertura', 'frente', 500, { fixo: true }); expect(txt(mais(f, a), 'erro')).toContain('por onde entrar'); expect(txt(mais(f, { ...a, z: 0, w: 900, h: 2100 }), 'erro')).toBe('') })
  it('abertura no alto não ocupa o lugar da bancada, passagem ocupa', () => { const g = limpo(); expect(trechos(mais(g, novo(g, 'abertura', 'fundo', 2000)), 'fundo', 600, 900)).toEqual([[0, 5000]]); expect(trechos(mais(g, novo(g, 'passagem', 'fundo', 2000)), 'fundo', 600, 900)).toHaveLength(2) })
  it('embutida que já existe ganha bancada embaixo', () => { const g = limpo(); g.mods.push({ ...novo(g, 'boca-churrasqueira', 'fundo', 2000), fixo: true }); expect(sugerir(desejo('bancada'), g).ideias.some(i => i.porque.join().includes('embaixo da churrasqueira embutida'))).toBe(true) })
  it('abrir parede é sempre com profissional, depois de avaliar', () => { const g = limpo(); for (const d of DESEJOS.filter(d => d.modo === 'vao')) for (const i of sugerir(d, g).ideias) { const p = planoMontagem(mais(g, ...i.mods)), av = p.tarefas.find(t => t.id === 'parede-ok')!, ab = p.tarefas.filter(t => t.id === 'abrir' || t.id.startsWith('fogo-')); expect(av.profissional && av.risco === 'especializado').toBe(true); expect(ab.length, d.id).toBe(1); expect(ab[0].profissional && ab[0].risco === 'especializado').toBe(true); expect(ab[0].depende).toContain('parede-ok') } })
})
describe('pontos de partida', () => {
  it.each(MOLDES.map(m => [m.nome, m] as const))('%s: válido e sem conflito em vários tamanhos', (_, m) => { for (const [w, d, h] of [[2200, 2000, 2400], [4000, 3000, 2600], [9000, 6000, 3500]]) { const g = aplicarMolde(m, { ...vazia(m.dentro ? 'interno' : 'aberto', w, d, h), real }); expect(zMontagem.safeParse(g).success).toBe(true); expect(conferir(g).filter(p => p.nivel !== 'bom'), `${w}`).toEqual([]) } })
})
describe('construções', () => {
  const casa = (): Montagem => { const g: Montagem = { ...vazia('interno', 5000, 4500, 2700), real }; g.paredes = { fundo: 'cheia', dir: 'cheia', frente: 'cheia', esq: 'cheia' }; g.mods = [{ ...novo(g, 'porta', 'frente', 300), fixo: true }]; return g }
  it('cada uma tem grupo e módulos que existem', () => { expect(DESEJOS.length).toBeGreaterThanOrEqual(45); expect(new Set(DESEJOS.map(d => d.id)).size).toBe(DESEJOS.length); for (const d of DESEJOS) { expect(GRUPOS_D).toContain(d.grupo); for (const t of [...(d.img.startsWith('m-tp-') ? [] : [d.img]), ...d.tipos]) expect(tipo(t), t).toBeTruthy() } })
  it.each(DESEJOS.map(d => [d.nome, d] as const))('%s: cabe em espaço vazio, fora ou dentro, ou explica', (_, d) => { let deu = 0; for (const g of [limpo(), casa()]) { const r = sugerir(d, g); if (!r.ideias.length) expect(r.nao).toBeTruthy(); for (const i of r.ideias) { deu++; expect(txt(mais(g, ...i.mods), 'erro'), i.id).toBe(''); expect(invariantes(planoMontagem(mais(g, ...i.mods))), i.id).toEqual([]) } } expect(deu, d.nome).toBeGreaterThan(0) })
  it('bancada em L fecha o canto', () => { const g = limpo(), i = sugerir(desejo('bancada-l'), g).ideias[0]; expect(i.mods).toHaveLength(2); expect(daEsquerda(i.mods[1], g)).toBe(600) })
  it('mureta de 2 m: conta feita à mão e texto sem apoio', () => { const g = limpo(), m = novo(g, 'mureta', 'frente', 0, { w: 2000, h: 800 }), b = baseAlvenaria(m, g); expect(b.fiadas).toBe(4); expect(b.pecas.length).toBe(42); const p = planoMontagem(mais(g, m)), ts = p.tarefas.filter(t => t.id.startsWith('base-') || t.id.startsWith('revest-')); expect(ts.length).toBeGreaterThan(4); for (const t of ts) expect([t.titulo, t.objetivo, ...t.acoes, ...(t.observar ?? []), ...(t.parar ?? [])].join(' '), t.id).not.toMatch(/apoios?\b|tampo/i); expect(p.tarefas.some(t => t.id.startsWith('firme-') && t.profissional)).toBe(true) })
  it('floreira: proteção e terra calculadas por dentro', () => { const g = limpo(), m = novo(g, 'floreira-tijolo', 'frente', 0, { w: 1800, d: 500, h: 500 }), r = planoMontagem(mais(g, m)).requisitos; expect(r.find(x => x.id.startsWith('terra-'))!.uso).toBeCloseTo(1.62 * .32 * .37, 2); expect(r.find(x => x.id.startsWith('imper-'))!.uso).toBeCloseTo(1.62 * .32 + 2 * 1.94 * .5, 2) })
  it('nada de medida negativa', () => { for (const d of DESEJOS) for (const i of sugerir(d, limpo()).ideias) for (const m of i.mods) expect(Math.min(dims(m).w, dims(m).h, m.z ?? 0)).toBeGreaterThanOrEqual(0); expect(LADOS).toHaveLength(4) }, 30000)
})
