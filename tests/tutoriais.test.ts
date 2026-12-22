import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { ANIMADAS } from '../src/content/anima'
import { AULAS, aula } from '../src/content/aulas'
import { TODAS_FIGURAS, figuraDa, figurasDa } from '../src/content/figuras'
import { FERRAMENTAS, ferramentaDe, imagemMaterial, kitDe } from '../src/content/ferramentas'
import { GUIAS } from '../src/content'
import { PRONTOS } from '../src/montagem/modelos'
import { planoMontagem } from '../src/montagem/plano'
import { DESEJOS, sugerir } from '../src/montagem/ideias'
import { baseAlvenaria, centros, concreto, cubaDe, deConcreto } from '../src/montagem/alvenaria'
import { porEsquerda } from '../src/montagem/regras'
import { invariantes } from '../src/domain/compiler'
import type { Mod, Montagem } from '../src/montagem/tipos'
import { quiosque } from './quiosque'
const tem = (f: string) => existsSync(`public/figuras/${f}.webp`)
const com = (g: Montagem, ...m: Mod[]) => ({ ...g, mods: [...g.mods, ...m] })
let feitos: ReturnType<typeof calcula> | undefined; const planos = () => feitos ??= calcula(), calcula = () => { const g = quiosque(); return DESEJOS.flatMap(d => { const r = sugerir(d, g).ideias; return r.flatMap(i => [i.mods, i.mods.map(m => ({ ...m, ac: { ...m.ac, tampo: 'concreto' } }))]).map(ms => planoMontagem(com(g, ...ms))) }) }
const conc = (w: number, t = 'bancada-tijolo-pia') => { const g = quiosque(), m = { ...porEsquerda({ id: 'b', t, x: 0, y: 0, rot: 0, w, d: 600, h: 900 }, g, 'fundo', 100), ac: { tampo: 'concreto' } } as Mod; return { g: com(g, m), m } }
beforeAll(() => { planos() }, 30000)
describe('tutoriais ilustrados', () => {
  it('toda figura citada existe', () => { for (const f of [...TODAS_FIGURAS, ...AULAS.flatMap(a => a.quadros.map(q => q.f)), ...FERRAMENTAS.map(x => x.img)]) expect(tem(f), f).toBe(true) })
  it('toda ação que a própria pessoa faz na obra tem figura', () => {
    const falta = new Set<string>(); for (const p of planos()) for (const t of p.tarefas) if (!t.profissional && t.id !== 'antes') for (const a of t.acoes) if (!figuraDa(a)) falta.add(`${t.id}: ${a}`)
    expect([...falta]).toEqual([])
  })
  it('a mesma figura não se repete na etapa', () => { const f = figurasDa(['Alise com o dedo molhado', 'Alise com o dedo de novo']); expect(f).toEqual(['sil-alisar', undefined]) })
  it('as aulas das etapas existem', () => { for (const p of planos()) for (const t of p.tarefas) for (const a of t.aulas ?? []) expect(aula(a), a).toBeTruthy() })
})
describe('animações', () => {
  it('todo quadro de todo tutorial tem animação', () => { expect(AULAS.flatMap(a => a.quadros.filter(q => !ANIMADAS.has(q.f)).map(q => `${a.id}: ${q.f}`))).toEqual([]) })
  it('todo gesto usado nas etapas tem animação; só ferramenta e material ficam parados', () => { expect(TODAS_FIGURAS.filter(f => !/^[fm]-/.test(f) && !ANIMADAS.has(f))).toEqual([]) })
  it('a lista bate com os arquivos, e cada filme tem figura parada', () => { expect(readdirSync('public/anima').sort()).toEqual([...ANIMADAS].map(f => f + '.webm').sort()); for (const f of ANIMADAS) expect(tem(f), f).toBe(true) })
  it('os filmes são WebM e leves', () => { let t = 0; for (const f of ANIMADAS) { const p = `public/anima/${f}.webm`, n = statSync(p).size; expect(readFileSync(p).subarray(0, 4).toString('hex'), f).toBe('1a45dfa3'); expect(n, f).toBeGreaterThan(2000); expect(n, f).toBeLessThan(200_000); t += n } expect(t).toBeLessThan(6_000_000) })
  it('a página deixa tocar o filme guardado no aparelho', () => { expect(readFileSync('index.html', 'utf8')).toMatch(/media-src 'self' blob:/) })
})
describe('ferramentas', () => {
  it('toda ferramenta pedida em obra, modelo ou guia tem ficha e alternativa', () => {
    const n = new Set([...planos(), ...PRONTOS.map(p => planoMontagem(p.g))].flatMap(p => p.tarefas.flatMap(t => t.ferramentas ?? [])).concat(GUIAS.flatMap(g => g.passos.flatMap(s => s.ferramentas ?? []))))
    expect([...n].filter(x => !ferramentaDe(x))).toEqual([]); for (const f of FERRAMENTAS) { expect(f.sem.length, f.id).toBeGreaterThan(10); if (f.epi) expect(f.sem, f.id).toContain('Não tem substituto') }
  })
  it('nomes parecidos caem na ficha certa', () => { for (const [n, id] of [['Martelo de borracha', 'borracha'], ['Martelo', 'martelo'], ['Desempenadeira dentada', 'dentada'], ['Nível comprido ou régua reta', 'nivel'], ['Pano seco', 'pano'], ['Papel e lápis', 'lapis'], ['Pá', 'pa'], ['Luvas grossas', 'luvas'], ['Linha', 'linha'], ['Lona ou papelão', 'lona']]) expect(ferramentaDe(n)?.id, n).toBe(id) })
  it('o kit junta repetidas', () => { expect(kitDe(['Pano', 'Pano seco', 'Trena']).map(k => k.f.id)).toEqual(['pano', 'trena']) })
  it('todo material da obra tem imagem que existe', () => { for (const p of planos()) for (const r of p.requisitos) { const i = imagemMaterial(r.spec); expect(i && existsSync('public' + i.slice(1)), `${r.spec} ${i}`).toBe(true) } })
})
describe('tampo de concreto', () => {
  it('nenhum apoio fica embaixo da cuba e nenhum vão passa de 90 cm', () => { for (let w = 900; w <= 4000; w += 50) for (const e of [90, 140]) { const q = cubaDe(w, 600), c = centros(w, e, [q]); for (const x of c.slice(1, -1)) expect(Math.abs(x - q.x), `${w}`).toBeGreaterThanOrEqual(q.w / 2 + e / 2); for (const pia of [true, false]) { const k = centros(w, e, pia ? [q] : []); for (let i = 1; i < k.length; i++) { expect(k[i] - k[i - 1] - e, `${w} ${e} ${pia}`).toBeLessThanOrEqual(901); expect(k[i] - k[i - 1]).toBeGreaterThan(e) } } } })
  it('conta conferida à mão: 1,50 × 0,60 m sem pia', () => { const { g, m } = conc(1500, 'bancada-tijolo'), c = concreto(m, g); expect(c.vol).toBeCloseTo(.054); expect([c.nl, c.nc, c.L, c.P]).toEqual([5, 11, 1450, 550]); expect(c.ferro).toBeCloseTo(5 * 1.45 + 11 * .55); expect(c.nos).toBe(55); expect(c.peso).toBeCloseTo(135); expect(baseAlvenaria(m, g).alvo).toBe(840) })
  it('ordem segura: profissional confirma antes, escora sai depois da cura', () => {
    const { g } = conc(1800), p = planoMontagem(g), o = p.tarefas.map(t => t.id), i = (x: string) => o.indexOf(x + '-b'); expect(invariantes(p)).toEqual([])
    const seq = ['base-topo', 'conc-ok', 'forma', 'ferro', 'malha', 'concreta', 'cura', 'desforma', 'sela'].map(i); expect(seq.every((v, k) => v >= 0 && (!k || v > seq[k - 1])), seq.join()).toBe(true); expect(o).not.toContain('pedra'); expect(p.tarefas.find(t => t.id === 'conc-ok-b')!.profissional).toBe(true)
    expect(p.requisitos.map(r => r.id)).toEqual(expect.arrayContaining(['concreto', 'ferro', 'arame', 'calco', 'forma', 'escora', 'selador'])); expect(p.requisitos.some(r => r.id === 'tampo-concreto')).toBe(false)
    expect(o.indexOf('pia')).toBeGreaterThan(i('sela'))
  })
  it('não inventa prazo de cura nem de escora', () => { const { g } = conc(1800); const t = planoMontagem(g).tarefas.filter(x => /^(cura|desforma|conc)/.test(x.id)).flatMap(x => [...x.acoes, ...(x.observar ?? []), x.espera ?? '']).join(' '); expect(t).not.toMatch(/\d+ dias/) })
  it('vão maior que 90 cm não vira concreto caseiro', () => { for (let w = 900; w <= 4000; w += 50) { const { g, m } = conc(w), b = { ...g, real: { ...g.real!, bloco: { c: 390, e: 140, h: 190, j: 10 } } }; if (deConcreto(m, b)) expect(baseAlvenaria(m, b).vao).toBeLessThanOrEqual(900) } })
  it('balcão com balanço e ilha não viram concreto caseiro', () => { const g = quiosque(); for (const t of ['balcao', 'ilha', 'bancada']) expect(deConcreto({ id: 'x', t, x: 2000, y: 2000, rot: 0, ac: { tampo: 'concreto' } }, g)).toBe(false) })
})
