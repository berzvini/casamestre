import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ACABAMENTOS } from '../src/montagem/acabamentos'
import { ITENS, TIPOS, dims, itens, podeItem, tipo } from '../src/montagem/modulos'
import { baseAlvenaria, espTampo, deConcreto, furosDe } from '../src/montagem/alvenaria'
import { FEITOS, JUNTAS, aceitaFeito, ehInox, feito, feitoDe } from '../src/montagem/tampos'
import { contaFeito, ultimaFeito } from '../src/montagem/passos'
import { conferir, porEsquerda } from '../src/montagem/regras'
import { DESEJOS, sugerir } from '../src/montagem/ideias'
import { planoMontagem } from '../src/montagem/plano'
import { invariantes } from '../src/domain/compiler'
import { completo, simplificar } from '../src/montagem/simples'
import { zMontagem, type Mod, type Montagem } from '../src/montagem/tipos'
import { figuraDa } from '../src/content/figuras'
import { ferramentaDe, imagemMaterial } from '../src/content/ferramentas'
import { aula } from '../src/content/aulas'
import { quiosque } from './quiosque'
const com = (m: Partial<Mod> & { t: string }, x = 100) => { const g = quiosque(), q = porEsquerda({ id: 'b', x: 0, y: 0, rot: 0, ...m } as Mod, g, 'fundo', x); return { g: { ...g, mods: [...g.mods, q] } as Montagem, m: q } }
const cuba = { id: 'c', t: 'cuba', x: 800, w: 450, d: 350 }
describe('tampos sem concreto', () => {
  for (const t of ['bancada-tijolo', 'bancada', 'balcao']) for (const f of FEITOS) for (const pia of [false, true]) {
    if (pia && (f.semFuro || t === 'balcao')) continue
    it(`${t} com ${f.id}${pia ? ' e pia' : ''}: passos completos, sem concreto nem marmoraria`, () => {
      const { g, m } = com({ t, w: 1200, d: 600, h: 900, em: pia ? [cuba] : [], ac: { tampo: f.id, junta: 'cavilha' } }), p = planoMontagem(g), tm = p.tarefas.filter(x => x.id.startsWith('tm-'))
      expect(invariantes(p)).toEqual([]); expect(deConcreto(m, g)).toBe(false); expect(tm.length).toBeGreaterThan(1); expect(p.tarefas.some(x => x.id === ultimaFeito(m, g))).toBe(true)
      const txt = JSON.stringify(p.tarefas.filter(x => !x.profissional).map(x => [x.titulo, x.acoes])); expect(txt).not.toMatch(/undefined|NaN|marmoraria/i)
      expect(p.tarefas.some(x => /^conc-|^ferro|^forma/.test(x.id))).toBe(false)
      for (const x of tm) { for (const a of x.acoes) expect(figuraDa(a), `${x.id}: ${a}`).toBeTruthy(); for (const n of x.ferramentas ?? []) expect(ferramentaDe(n), n).toBeTruthy(); for (const a of x.aulas ?? []) expect(aula(a), a).toBeTruthy() }
      for (const r of p.requisitos.filter(r => r.id.startsWith('tm-'))) { const i = imagemMaterial(r.spec); expect(i, r.spec).toBeTruthy(); expect(existsSync(`public/${i!.slice(2)}`), i).toBe(true) }
    })
  }
  it('cada junta muda o passo a passo', () => { const v = JUNTAS.map(j => { const { g } = com({ t: 'bancada-tijolo', w: 1200, em: [], ac: { tampo: 'mad-tabuas', junta: j.id } }); return JSON.stringify(planoMontagem(g).tarefas.filter(t => t.id === 'tm-junta-b')) }); expect(v[0]).toBe('[]'); expect(new Set(v).size).toBe(5) })
  it('as tábuas cobrem o fundo inteiro', () => { for (const f of FEITOS.filter(f => f.lt)) for (const d of [450, 600, 730]) { const { g, m } = com({ t: 'bancada-tijolo', w: 1200, d, em: [], ac: { tampo: f.id } }), n = contaFeito(m, g).n, v = f.id === 'mad-ripado' ? 6 : f.id === 'mad-filete' ? 15 : 0; expect(n * f.lt! + (n - 1) * v).toBeGreaterThanOrEqual(dims(m).d) } })
  it('ripas com fresta não aceitam pia', () => { const { g } = com({ t: 'bancada-tijolo', w: 1200, em: [cuba], ac: { tampo: 'mad-ripado' } }); expect(conferir(g).some(p => p.nivel === 'erro' && /fresta/.test(p.texto))).toBe(true) })
  it('cooktop na madeira avisa do manual', () => { const { g } = com({ t: 'bancada-tijolo', w: 1500, em: [{ id: 'k', t: 'cooktop', x: 700, w: 560, d: 480 }], ac: { tampo: 'mad-tabuas' } }); expect(conferir(g).some(p => /manual do aparelho/.test(p.texto))).toBe(true) })
  it('todo tampo tem acabamento, e todo acabamento tem imagem', () => { for (const f of FEITOS) expect(ACABAMENTOS.find(a => a.id === f.id)?.slots, f.id).toContain('tampo'); for (const a of ACABAMENTOS) expect(existsSync(`public/acabamentos/${a.id}.webp`), a.id).toBe(true) })
  it('o jeito mais simples troca madeira difícil por painel pronto', () => { const { g } = com({ t: 'bancada-tijolo', w: 1200, em: [], ac: { tampo: 'mad-espinha' } }), s = simplificar(g); expect(feitoDe(s.mods.at(-1)!, s)?.nivel).toBe('Fácil'); expect(planoMontagem(s).tarefas.length).toBeLessThan(planoMontagem(completo(s)).tarefas.length + 1) })
})
describe('pia de inox inteira', () => {
  for (const { id } of TIPOS.filter(t => ehInox(t.id))) it(`${id}: mede antes, testa e assenta`, () => {
    const { g, m } = com({ t: id, w: 1200 }), p = planoMontagem(g), i = (x: string) => p.tarefas.findIndex(t => t.id === x)
    expect(invariantes(p)).toEqual([]); expect(itens(m).filter(x => x.t === 'cuba')).toHaveLength(1); expect(i('in-medir-b')).toBeGreaterThanOrEqual(0); expect(i('in-assenta-b')).toBeGreaterThan(i('in-medir-b')); expect(espTampo(m, g)).toBe(30); expect(deConcreto(m, g)).toBe(false); expect(aceitaFeito(id)).toBe(false)
    expect(p.tarefas.some(t => /^tampo-pedir|^tm-/.test(t.id))).toBe(false); for (const t of p.tarefas.filter(t => t.id.startsWith('in-'))) for (const a of t.acoes) expect(figuraDa(a), `${t.id}: ${a}`).toBeTruthy()
    expect(p.requisitos.filter(r => r.spec.startsWith(`mont-un-${id}`))).toHaveLength(1); expect(podeItem(id, ITENS.find(x => x.id === 'cooktop')!)).toBe(false)
  })
})
describe('catálogo', () => {
  it('todo módulo tem miniatura e cabe nos próprios limites', () => { for (const t of TIPOS) { expect(existsSync(`public/modulos/${t.id}.webp`), t.id).toBe(true); for (const [v, l] of [[t.w, t.lw], [t.d, t.ld], [t.h, t.lh]] as const) if (l) { expect(v, t.id).toBeGreaterThanOrEqual(l[0]); expect(v, t.id).toBeLessThanOrEqual(l[1]) } } })
  it('ids não se repetem', () => { for (const l of [TIPOS, DESEJOS, ITENS, ACABAMENTOS, FEITOS]) expect(new Set(l.map(x => x.id)).size).toBe(l.length) })
  it('todo desejo aponta para peças e imagem que existem', () => { for (const d of DESEJOS) { for (const t of d.tipos) expect(tipo(t), `${d.id}: ${t}`).toBeTruthy(); expect(existsSync(`public/modulos/${d.img}.webp`), d.img).toBe(true) } })
  it('num espaço grande e aberto, todo desejo acha um lugar', () => {
    const g = { ...quiosque(), w: 6000, d: 5500, mods: [] } as Montagem, falta = DESEJOS.filter(d => { const r = sugerir(d, g); return !r.ideias.length }).map(d => d.id); expect(falta).toEqual([])
  }, 40000)
  it('aparelhos em cima salvam e abrem', () => { const em = ITENS.map((i, k) => ({ id: 'i' + k, t: i.id, x: 300, w: i.w, d: i.d })).slice(0, 8), { g } = com({ t: 'bancada-tijolo', w: 1200, em, ac: { tampo: 'mad-filete', junta: 'meia' } }); expect(zMontagem.parse(JSON.parse(JSON.stringify(g)))).toEqual(g); expect(feito(g.mods.at(-1)!.ac?.tampo)?.junta).toBe(true) })
  it('carvão dentro de casa é erro', () => { const { g } = com({ t: 'churrasqueira-tambor' }); expect(conferir({ ...g, base: 'interno' }).some(p => p.nivel === 'erro' && /gás sem cheiro/.test(p.texto))).toBe(true) })
})
describe('cuba e apoio', () => {
  it('na pia de inox com base de tijolo, a cuba nunca fica em cima de um apoio', () => {
    for (const w of [900, 1000, 1200, 1400, 1500, 1600, 1800, 2000]) { const { g, m } = com({ t: 'bancada-tijolo-inox', w }), W = dims(m).w, B = baseAlvenaria(m, g); for (const f of furosDe(m)) for (const u of B.muros.filter(u => u.nome.startsWith('Apoio'))) expect(Math.abs(u.x - f.x), `${w}/${W}: ${u.nome}`).toBeGreaterThanOrEqual(u.w / 2 + f.w / 2 - 1) }
  })
  it('se a cuba da pessoa cai em cima do apoio da ponta, o app avisa', () => { const { g } = com({ t: 'bancada-tijolo-inox', w: 1200, em: [{ id: 'c', t: 'cuba', x: 930, w: 500, d: 380 }] }); expect(conferir(g).filter(p => p.nivel !== 'bom' && p.ids.includes('b')).map(p => p.texto).join(' ')).toMatch(/apoio/i) })
})
