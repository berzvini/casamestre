import { describe, expect, it } from 'vitest'
import { vazia } from '../src/montagem/modelos'
import { conferir, daEsquerda, porEsquerda } from '../src/montagem/regras'
import { base, dims, planta, tipo } from '../src/montagem/modulos'
import { DESEJOS, onde, sugerir, trechos } from '../src/montagem/ideias'
import { baseAlvenaria, BLOCOS } from '../src/montagem/alvenaria'
import { planoMontagem } from '../src/montagem/plano'
import { ERROS, errosDe, graves } from '../src/montagem/erros'
import { invariantes } from '../src/domain/compiler'
import { projetoMontagem } from '../src/domain/project'
import { zProject } from '../src/domain/types'
import { LADOS, zMontagem, type Lado, type Mod, type Montagem } from '../src/montagem/tipos'

const real = { tipo: 'quiosque', muros: {}, conferidas: true, sinais: [], duvidas: [] }
export function quiosque(): Montagem {
  const g: Montagem = { ...vazia('aberto', 5000, 3500, 2600), cobertura: 'duas', real: { ...real, muros: { esq: { h: 1000 } } } }; g.paredes = { fundo: 'cheia', dir: 'nao', frente: 'nao', esq: 'meia' }
  const a = (t: string, l: Lado, e: number, x: Partial<Mod> = {}) => g.mods.push({ ...porEsquerda({ id: t + e, t, x: 0, y: 0, rot: 0, ...x }, g, l, e), fixo: true })
  a('churrasqueira', 'fundo', 3800, { w: 1000 }); a('ponto-agua', 'fundo', 900); a('ponto-esgoto', 'fundo', 1050); a('janela', 'fundo', 600, { w: 1200 }); a('ponto-gas', 'fundo', 3000)
  g.mods.push({ id: 'pl', t: 'plataforma', x: 4000, y: 2700, rot: 0, w: 2000, d: 1600, h: 150, fixo: true }); return g
}
const mais = (g: Montagem, ...m: Mod[]) => ({ ...g, mods: [...g.mods, ...m] }), txt = (g: Montagem, n?: string) => conferir(g).filter(p => !n || p.nivel === n).map(p => p.texto).join('|')
describe('espaço real', () => {
  it('é válido, fecha e guarda o que existe', () => { const g = quiosque(); expect(zMontagem.safeParse(g).success).toBe(true); expect(txt(g, 'erro')).toBe('') })
  it('medir do canto esquerdo vai e volta nos quatro lados', () => { const g = quiosque(); for (const l of LADOS) { const m = porEsquerda({ id: 'a', t: 'fogao', x: 0, y: 0, rot: 0 }, g, l, 700); expect(daEsquerda(m, g), l).toBe(700) } })
  it('peça em cima da parte alta sobe junto; metade no degrau é erro', () => { const g = quiosque(), alto = { id: 'x', t: 'geladeira', x: 4600, y: 2700, rot: 90 } as Mod; expect(base(alto, g)).toBe(150); expect(txt(mais(g, { ...alto, x: 3000, y: 2700 }), 'erro')).toContain('metade em cima do degrau') })
  it('quadro de luz, ralo e entrada fechada são acusados', () => {
    const g = quiosque(), q = { ...porEsquerda({ id: 'q', t: 'quadro-luz', x: 0, y: 0, rot: 0 }, g, 'fundo', 2300), fixo: true }, ge = porEsquerda({ id: 'g', t: 'geladeira', x: 0, y: 0, rot: 0 }, g, 'fundo', 2200); expect(txt(mais(g, q, ge), 'erro')).toContain('quadro de luz')
    expect(txt(mais(g, { id: 'r', t: 'ralo', x: 300, y: 300, rot: 0, fixo: true }, porEsquerda({ id: 'b', t: 'bancada', x: 0, y: 0, rot: 0 }, g, 'fundo', 0)))).toContain('tapa o ralo')
    const f = { ...vazia('interno', 3000, 3000, 2600), real }; f.paredes = { fundo: 'cheia', dir: 'cheia', frente: 'cheia', esq: 'cheia' }; expect(txt(f, 'erro')).toContain('por onde entrar'); expect(txt(mais(f, { ...porEsquerda({ id: 'p', t: 'porta', x: 0, y: 0, rot: 0 }, f, 'frente', 500), fixo: true }), 'erro')).toBe('')
  })
  it('acusa peça sem passagem de 60 cm', () => { const f: Montagem = { ...vazia('interno', 2000, 4000, 2600), real }; f.paredes = { fundo: 'cheia', dir: 'cheia', frente: 'cheia', esq: 'cheia' }; const g = mais(f, { ...porEsquerda({ id: 'p', t: 'porta', x: 0, y: 0, rot: 0 }, f, 'frente', 600), fixo: true }, { id: 'pm', t: 'parede-meio', x: 800, y: 2000, rot: 0, w: 1600, h: 2600, fixo: true }, porEsquerda({ id: 'b', t: 'bancada-pia', x: 0, y: 0, rot: 0 }, f, 'fundo', 0)); expect(txt(g, 'erro')).toContain('passagem de 60 cm') })
  it('passagem numa mureta é aceita', () => { const g = quiosque(); expect(txt(mais(g, { ...porEsquerda({ id: 'p', t: 'passagem', x: 0, y: 0, rot: 0 }, g, 'esq', 500), fixo: true }))).not.toContain('parede inteira') })
  it('peça que vai sair não atrapalha', () => { const g = quiosque(), m = porEsquerda({ id: 'n', t: 'fogao-lenha', x: 0, y: 0, rot: 0 }, g, 'fundo', 3600); expect(txt(mais(g, m), 'erro')).toContain('ocupam o mesmo lugar'); const s = mais(g, m); s.mods = s.mods.map(x => x.t === 'churrasqueira' ? { ...x, sai: true } : x); expect(txt(s, 'erro')).toBe(''); expect(planoMontagem(s).tarefas.some(t => t.id === 'retirar')).toBe(true) })
})
describe('sugestões', () => {
  it('trechos livres conferidos à mão', () => expect(trechos(quiosque(), 'fundo', 600, 900).map(s => s.map(Math.round))).toEqual([[0, 3800], [4800, 5000]]))
  it.each(DESEJOS.map(d => [d.nome, d] as const))('%s: toda opção cabe sem conflito, no limite da peça', (_, d) => { const g = quiosque(), r = sugerir(d, g); if (!r.ideias.length) expect(r.nao).toBeTruthy(); for (const i of r.ideias) { const n = mais(g, ...i.mods); expect(txt(n, 'erro'), i.id).toBe(''); for (const m of i.mods) { const q = dims(m), t = tipo(m.t)!, p = planta(m); if (t.lw) { expect(q.w).toBeGreaterThanOrEqual(t.lw[0]); expect(q.w).toBeLessThanOrEqual(t.lw[1]) } expect(p.x).toBeGreaterThanOrEqual(-1); expect(p.x + p.w).toBeLessThanOrEqual(g.w + 1); expect(onde(m, g)).toBeTruthy() } } })
  it('a pia vai para perto da água e o fogão para perto do gás', () => { const g = quiosque(), p = sugerir(DESEJOS.find(d => d.id === 'pia')!, g).ideias[0], f = sugerir(DESEJOS.find(d => d.id === 'fogao')!, g).ideias[0]; expect(p.lado).toBe('fundo'); expect(p.porque.join()).toContain('água'); expect(f.lado).toBe('fundo'); expect(f.porque.join()).toContain('gás') })
  it('fogão a gás não é sugerido colado na churrasqueira', () => { const g = quiosque(), r = sugerir(DESEJOS.find(d => d.id === 'fogao')!, g); expect(r.ideias[0].atencao.join()).not.toContain('mangueira'); const c = porEsquerda({ id: 'f', t: 'fogao', x: 0, y: 0, rot: 0 }, g, 'fundo', 3200); expect(txt(mais(g, c), 'aviso')).toContain('mangueira') })
  it('quando não cabe, diz quanto falta', () => { const g = { ...vazia('interno', 900, 1200, 2500), real }; const r = sugerir(DESEJOS.find(d => d.id === 'churrasqueira')!, g); expect(r.ideias).toEqual([]); expect(r.nao).toBeTruthy() })
})
describe('base de alvenaria', () => {
  const g = quiosque(), m = porEsquerda({ id: 'b', t: 'bancada-tijolo-pia', x: 0, y: 0, rot: 0, w: 1800 }, g, 'fundo', 0)
  it('conta conferida à mão: 1,80 m com bloco 9×19×19', () => { const b = baseAlvenaria(m, g); expect(b.alvo).toBe(865); expect(b.fiadas).toBe(4); expect(b.sobra).toBe(65); expect(b.muros).toHaveLength(3); expect(b.vao).toBe(765); /* apoio de 57 cm: fiada par 190+190+170, ímpar 90+190+190+70 */ expect(b.pecas).toHaveLength(3 * (3 + 4 + 3 + 4)) })
  it('nenhuma peça passa do bloco nem sai da base, em todos os blocos', () => { for (const x of BLOCOS) for (const t of ['bancada-tijolo', 'balcao']) for (const w of [1000, 1730, 2600, 4000]) { const k = { ...m, t, w }, b = baseAlvenaria(k, { ...g, real: { ...g.real!, bloco: x.b } }); expect(b.vao).toBeGreaterThan(300); expect(b.sobra).toBeGreaterThanOrEqual(-2); expect(b.sobra).toBeLessThan(x.b.h + x.b.j); for (const p of b.pecas) { expect(Math.max(p.w, p.d)).toBeLessThanOrEqual(x.b.c + .01); expect(Math.abs(p.x) + p.w / 2).toBeLessThanOrEqual(w / 2 + .01) } } })
})
describe('plano da obra no espaço real', () => {
  const PROF = ['avaliar', 'agua', 'eletrica', 'gas', 'pedra', 'pia', 'fogao-ligar']
  it.each(DESEJOS.map(d => [d.nome, d] as const))('%s: plano coerente e só com o que é novo', (_, d) => { const g = quiosque(); for (const i of sugerir(d, g).ideias) { const n = mais(g, ...i.mods), p = planoMontagem(n); expect(invariantes(p), i.id).toEqual([]); expect(p.propostos.map(x => x.id).sort()).toEqual(i.mods.map(m => m.id).sort()); expect(p.requisitos.some(r => /^Piso|telha/i.test(r.nome))).toBe(false); expect(p.status).toBe('pronto'); for (const t of p.tarefas) { if (PROF.includes(t.id) || t.id.startsWith('fogo-')) expect(t.profissional, t.id).toBe(true); expect(JSON.stringify(t)).not.toMatch(/NaN|undefined|null/) } expect(zProject.safeParse(projetoMontagem('X', n, 'espaco')).success).toBe(true); const falta = i.mods.filter(m => !p.tarefas.some(t => !['marcar', 'final'].includes(t.id) && t.componentes.includes(m.id))); expect(falta.map(m => m.t)).toEqual([]) } })
  it('etapas de gás e elétrica não têm instrução de execução para leigo', () => { const g = quiosque(), i = sugerir(DESEJOS.find(d => d.id === 'fogao')!, g).ideias[0]; for (const t of planoMontagem(mais(g, ...i.mods)).tarefas.filter(t => !t.profissional)) expect(t.acoes.join(' ')).not.toMatch(/(conecte|rosqueie|enrosque|emende|ligue) .*(gás|mangueira|fio|disjuntor)/i) })
  it('sinal de risco e medida não conferida mudam o estado', () => { const g = quiosque(), m = sugerir(DESEJOS[0], g).ideias[0].mods, n = mais(g, ...m); expect(planoMontagem({ ...n, real: { ...n.real!, sinais: ['rachadura'] } }).status).toBe('bloqueado'); expect(planoMontagem({ ...n, real: { ...n.real!, conferidas: false } }).status).toBe('preliminar') })
})
describe('erros comuns', () => {
  it('ids únicos, textos completos e etapa conhecida', () => { expect(new Set(ERROS.map(e => e.id)).size).toBe(ERROS.length); for (const e of ERROS) for (const k of ['t', 'evite', 'sinal', 'corrija'] as const) expect(e[k].length, e.id).toBeGreaterThan(8) })
  it('só aparece o que vale para a obra', () => { const g = quiosque(), pia = mais(g, ...sugerir(DESEJOS[0], g).ideias[0].mods), mesa = mais(g, ...sugerir(DESEJOS.find(d => d.id === 'mesa')!, g).ideias[0].mods); expect(errosDe(pia, 'agua').length).toBeGreaterThan(3); expect(errosDe(mesa, 'agua')).toEqual([]); expect(graves(mesa).some(e => /gás|botijão/i.test(e.t))).toBe(false) })
})
