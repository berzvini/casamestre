import { describe, expect, it } from 'vitest'
import { FERRAMENTAS, ferramentaDe, kitDe } from '../src/content/ferramentas'
import { figuraDa } from '../src/content/figuras'
import { invariantes } from '../src/domain/compiler'
import { comEspacoAtual, espacoMudou, plano, projetoMontagem, trocarMontagem } from '../src/domain/project'
import type { Plan, Room } from '../src/domain/types'
import { DESEJOS, porItem, sugerir } from '../src/montagem/ideias'
import { planoMontagem } from '../src/montagem/plano'
import { conferir, porEsquerda } from '../src/montagem/regras'
import { completo, linhas, simplificar } from '../src/montagem/simples'
import { zMontagem, type Mod, type Montagem } from '../src/montagem/tipos'
import { quiosque } from './quiosque'
const com = (g: Montagem, ...m: Mod[]) => ({ ...g, mods: [...g.mods, ...m] })
const cheia = (tampo = 'concreto') => { const g = quiosque(), m = porItem({ ...porEsquerda({ id: 'b', t: 'bancada-tijolo', x: 0, y: 0, rot: 0, w: 2400 }, g, 'fundo', 0), ac: { tampo, revest: 'metro-branco' } }, 'cuba', g)!; return com(g, { ...m, sob: { vaos: ['portas', 'prat2', 'livre', 'lenha'] } }) }
const fer = (p: Plan) => kitDe(p.tarefas.filter(t => !t.profissional).flatMap(t => t.ferramentas ?? [])).map(k => k.f.id), epi = new Set(FERRAMENTAS.filter(f => f.epi).map(f => f.id))
const todos = DESEJOS.flatMap(d => sugerir(d, quiosque()).ideias.flatMap(i => [i.mods, i.mods.map(m => ({ ...m, ac: { ...m.ac, tampo: 'concreto' } }))])).map(ms => com(quiosque(), ...ms))
describe('jeito mais simples', () => {
  it('troca concreto por tampo pronto, tira revestimento e o que é extra', () => {
    const g = cheia(), a = planoMontagem(g), b = planoMontagem(simplificar(g)), id = (p: Plan) => p.tarefas.map(t => t.id); expect(linhas(g)).toEqual(['tampo', 'revest', 'vaos'])
    expect(id(a)).toEqual(expect.arrayContaining(['forma-b', 'revest-b', 'portas-b'])); for (const x of ['forma-b', 'ferro-b', 'malha-b', 'concreta-b', 'revest-b', 'portas-b']) expect(id(b), x).not.toContain(x); expect(id(b)).toContain('pedra')
    expect(b.requisitos.some(r => /^(ferro|concreto|forma|escora|rev-|prat-)/.test(r.id))).toBe(false); expect(b.requisitos.length).toBeLessThan(a.requisitos.length)
    for (const x of ['enxada', 'masseira', 'talhadeira', 'martelo', 'borracha', 'esquadro', 'serra', 'dobrador', 'torques', 'dentada', 'furadeira', 'parafusadeira', 'serrote', 'silicone']) expect(fer(b), x).not.toContain(x)
  })
  it('proteção do plano completo continua no simples', () => { let n = 0; for (const g of [cheia(), ...todos]) { const e = (p: Plan) => fer(p).filter(x => epi.has(x)).sort(); if (g.mods.some(m => !m.fixo && m.t.startsWith('bancada-tijolo'))) { n++; expect(e(planoMontagem(simplificar(g)))).toEqual(e(planoMontagem(g))) } } expect(n).toBeGreaterThan(5) })
  it('manter uma parte guarda só ela', () => { const p = planoMontagem(simplificar(cheia(), ['tampo'])); expect(p.tarefas.some(t => t.id === 'forma-b')).toBe(true); expect(p.tarefas.some(t => t.id === 'conc-ok-b' && t.profissional)).toBe(true); expect(p.tarefas.some(t => t.id === 'revest-b')).toBe(false); for (const x of ['serra', 'dobrador', 'serrote']) expect(fer(p)).not.toContain(x); for (const x of ['enxada', 'masseira', 'torques']) expect(fer(p), x).toContain(x) })
  it('ida e volta deixa o desenho igual, e repetir não acumula', () => { for (const g of [cheia(), cheia('granito-preto'), cheia('granito-cinza'), ...todos]) { const s = simplificar(g); expect(completo(s)).toEqual(g); expect(simplificar(s)).toEqual(s); expect(zMontagem.parse(s).real!.simples).toEqual(s.real!.simples) } })
  it('o que a pessoa muda depois não é desfeito', () => { const s = simplificar(cheia()), n = { ...s, mods: s.mods.map(m => m.id === 'b' ? { ...m, ac: { ...m.ac, tampo: 'quartzo' } } : m) }, v = completo(n).mods.find(m => m.id === 'b')!; expect(v.ac!.tampo).toBe('quartzo'); expect(v.ac!.revest).toBe('metro-branco') })
  it('em toda construção: plano válido, sem ferramenta nova difícil, com figura, e segurança intacta', () => {
    for (const g of todos) for (const manter of [[], ['tampo', 'revest', 'vaos']]) {
      const s = simplificar(g, manter), a = planoMontagem(completo(s)), b = planoMontagem(s), A = new Map(planoMontagem({ ...s, real: { ...s.real!, simples: undefined } }).tarefas.map(t => [t.id, t])); expect(invariantes(b)).toEqual([]); expect(b.status).toBe(a.status); expect(fer(b).length).toBeLessThanOrEqual(fer(a).length)
      expect(conferir(s).filter(p => p.nivel === 'erro').length).toBeLessThanOrEqual(conferir(g).filter(p => p.nivel === 'erro').length)
      for (const t of b.tarefas) { const o = A.get(t.id)!; expect(t.risco).toBe(o.risco); expect(t.parar).toEqual(o.parar); expect(t.profissional).toBe(o.profissional); expect(t.depende).toEqual(o.depende); if (t.profissional) expect(t).toEqual(o); const e = (x?: string[]) => (x ?? []).filter(n => epi.has(ferramentaDe(n)?.id ?? '')); expect(e(t.ferramentas)).toEqual(e(o.ferramentas)); for (const n of t.ferramentas ?? []) expect(ferramentaDe(n), n).toBeTruthy(); if (!t.profissional && t.id !== 'antes') for (const x of t.acoes) expect(figuraDa(x), x).toBeTruthy() }
      for (const t of a.tarefas) if (['agua', 'gas', 'eletrica', 'avaliar', 'parede-ok', 'fogao-ligar', 'pia'].includes(t.id)) expect(b.tarefas.some(x => x.id === t.id), t.id).toBe(true)
      const txt = b.tarefas.filter(t => !t.profissional && /^base-/.test(t.id)).flatMap(t => [...t.acoes, t.ajuda ?? '']).join(' '); expect(txt).not.toMatch(/martelo de borracha|cabo do martelo|esquadro/)
    }
  }, 40000)
  it('projeto: vira versão nova, revê só o que mudou e não acusa espaço diferente', () => {
    const g = cheia(), room = { espaco: quiosque() } as unknown as Room, p0 = projetoMontagem('x', g, 'espaco'), p = { ...p0, etapas: { medir: { feita: true, checks: [], notas: '', fotoIds: [] } } } as unknown as typeof p0, n = trocarMontagem(p, simplificar(g), 'Jeito mais simples'); expect(n.versoes).toHaveLength(2); expect(n.etapas.medir.reavaliar).toBeUndefined(); expect(plano(n).tarefas.length).toBeLessThan(plano(p).tarefas.length); expect(espacoMudou(n, room)).toBe(false)
    const c = { ...n, montagem: { ...n.montagem!, real: { ...n.montagem!.real!, compras: { massa: 10 } } } } as typeof n; expect(espacoMudou(c, room)).toBe(false); const e = comEspacoAtual(c, room); expect(e.real!.compras).toEqual({ massa: 10 }); expect(e.real!.simples).toEqual(n.montagem!.real!.simples)
  })
})
