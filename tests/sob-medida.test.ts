import { describe, expect, it } from 'vitest'
import { baseAlvenaria, deConcreto, eixos, partes } from '../src/montagem/alvenaria'
import { ajeitar, porItem } from '../src/montagem/ideias'
import { dims, planta, sobraDe } from '../src/montagem/modulos'
import { planoObra } from '../src/montagem/obra'
import { conferir, ladoDe, porEsquerda } from '../src/montagem/regras'
import { abrirBalcao, apoiosDe, arrumar, comSobra, continuar, larguraVao, moveApoio, poeApoio, poeVao, tiraApoio } from '../src/montagem/sob'
import { zMontagem, type Mod, type Montagem } from '../src/montagem/tipos'
import { figuraDa } from '../src/content/figuras'
import { ferramentaDe, imagemMaterial } from '../src/content/ferramentas'
import { vazia } from '../src/montagem/modelos'
import { real } from './quiosque'
const casa = (): Montagem => ({ ...vazia('aberto', 6000, 5000, 2600), real: { ...real }, paredes: { fundo: 'cheia', dir: 'nao', frente: 'nao', esq: 'cheia' }, mods: [] }) as Montagem
const na = (g: Montagem, x: Partial<Mod> = {}, e = 1000) => porEsquerda({ id: 'b', t: 'bancada-tijolo', x: 0, y: 0, rot: 0, w: 2000, ...x }, g, 'fundo', e), com = (g: Montagem, ...m: Mod[]) => ({ ...g, mods: [...g.mods, ...m] }), solta = (x: Partial<Mod> = {}): Mod => ({ id: 's', t: 'bancada-tijolo-solta', x: 3000, y: 2500, rot: 0, w: 2000, d: 700, h: 900, ...x })
describe('apoios à mão', () => {
  it('pôr, mover e tirar conserva as pontas e o que está em cada vão', () => {
    const g = casa(); let m = poeVao(na(g), g, 0, 'lenha'); const n = partes(m, g).length; m = poeApoio(m, g, 0)!; expect(partes(m, g).map(v => v.t).slice(0, 2)).toEqual(['lenha', 'lenha']); expect(partes(m, g)).toHaveLength(n + 1)
    const a = apoiosDe(m, g)[1]; m = moveApoio(m, g, 1, a + 60); expect(apoiosDe(m, g)[1]).toBe(a + 60); m = moveApoio(m, g, 1, -900); expect(partes(m, g)[0].w).toBeGreaterThanOrEqual(99); m = tiraApoio(m, g, 1); expect(partes(m, g)).toHaveLength(n); expect(tiraApoio(m, g, 0)).toBe(m)
  })
  it('largura exata do vão, no primeiro e no último', () => { const g = casa(), m = poeApoio(na(g), g)!, k = partes(m, g).length - 1; expect(partes(larguraVao(m, g, 0, 500), g)[0].w).toBeCloseTo(500, 0); expect(partes(larguraVao(m, g, k, 450), g)[k].w).toBeCloseTo(450, 0) })
  it('vão largo avisa, apoio embaixo do furo impede, e arrumar resolve', () => {
    const g = casa(); let m = na(g, { em: [{ id: 'c', t: 'cuba', x: 1000, w: 500, d: 400 }] }); m = { ...m, sob: { ap: [1000] } }; expect(conferir(com(g, m)).some(p => p.nivel === 'erro' && /embaixo: pia|embaixo/.test(p.texto))).toBe(true); const n = arrumar(m, g); expect(conferir(com(g, n)).filter(p => p.nivel === 'erro')).toEqual([])
    const l = { ...na(g), sob: { ap: [] } }; expect(conferir(com(g, l)).some(p => p.nivel === 'aviso' && /90 cm/.test(p.texto))).toBe(true)
  })
  it('nova pia desvia do apoio posto à mão', () => { const g = casa(), m = { ...na(g), sob: { ap: [1000] } }, n = porItem(m, 'cuba', g)!; expect(Math.abs(n.em![0].x - 1000)).toBeGreaterThanOrEqual(n.em![0].w / 2 + 45 - 1); expect(conferir(com(g, n)).filter(p => p.nivel === 'erro')).toEqual([]) })
  it('diminuir a bancada não deixa apoio fora', () => { const g = casa(), m = ajeitar({ ...na(g), sob: { ap: [500, 1500], vaos: ['prat', 'lenha', 'livre'] }, w: 1000 }, g); expect(m.sob!.ap).toEqual([500]); expect(eixos(m, g).x.every(x => Math.abs(x) <= 500)).toBe(true) })
})
describe('tampo que passa da base', () => {
  for (const rot of [0, 90, 180, 270]) for (const k of ['frente', 'tras', 'esq', 'dir'] as const) it(`${k}, girada ${rot}: a base não sai do lugar`, () => {
    const g = casa(), m = solta({ rot }), n = comSobra(m, g, k, k === 'frente' ? 330 : 300), pe = (q: Mod) => { const a = -q.rot * Math.PI / 180, c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a)); return baseAlvenaria(q, g).muros.map(u => [q.x + u.x * c + u.z * s, q.y - u.x * s + u.z * c].map(Math.round)) }; expect(pe(n)).toEqual(pe(m)); expect(sobraDe(n)[k]).toBe(k === 'frente' ? 330 : 300); expect(planta(n).w * planta(n).d).toBeGreaterThan(planta(m).w * planta(m).d)
  })
  it('na parede, cresce para a frente e a base fica encostada', () => { const g = casa(), n = comSobra(na(g), g, 'frente', 330); expect(dims(n).d).toBe(900); expect(planta(n).y).toBe(0); expect(baseAlvenaria(n, g).muros[0].d).toBe(baseAlvenaria(na(g), g).muros[0].d) })
  it('com sobra não vira concreto feito em casa', () => { const g = casa(), m = na(g, { w: 900, ac: { tampo: 'concreto' } }); expect(deConcreto(m, g)).toBe(true); expect(deConcreto(comSobra(m, g, 'frente', 300), g)).toBe(false) })
  it('avisa que quem faz o tampo define o suporte', () => { const g = casa(); expect(conferir(com(g, comSobra(na(g), g, 'frente', 330))).some(p => /faz o tampo define/.test(p.texto))).toBe(true) })
})
describe('solta, canto e balcão', () => {
  it('atrás aberto tira a parede e chama quem sabe o que trava', () => { const g = casa(), m = solta({ sob: { tras: false } }); expect(baseAlvenaria(m, g).muros.some(u => /trás/.test(u.nome))).toBe(false); expect(baseAlvenaria(solta(), g).muros.some(u => /trás/.test(u.nome))).toBe(true); expect(planoObra(com(g, m)).tarefas.find(t => t.id === 'firme-s')?.profissional).toBe(true) })
  it('vão fechado conta mais blocos', () => { const g = casa(), m = na(g); expect(baseAlvenaria(poeVao(m, g, 0, 'fechado'), g).pecas.length).toBeGreaterThan(baseAlvenaria(m, g).pecas.length) })
  it('canto encosta sem sobrepor e sem erro novo', () => {
    const g = casa(), m = na(g), d = continuar(m, com(g, m), 'dir')!, p = planta(m), q = planta(d); expect(d.t).toBe('bancada-tijolo-solta'); expect(q.y).toBeCloseTo(p.y + p.d, 0); expect(q.x + q.w).toBeCloseTo(p.x + p.w, 0); expect(ladoDe(d.rot)).toBe('dir')
    const e = na(g, {}, 0), k = continuar(e, com(g, e), 'esq')!; expect(k.t).toBe('bancada-tijolo'); expect(planta(k).x).toBeCloseTo(0, 0); expect(conferir(com(g, e, k)).filter(x => x.nivel === 'erro')).toEqual([])
  })
  it('sem lugar, não inventa canto', () => { const g = { ...casa(), d: 900 }, m = na(g); expect(continuar(m, com(g, m), 'dir')).toBeNull() })
  it('o balcão pronto vira peça livre do mesmo tamanho', () => { const g = casa(), m: Mod = { id: 'k', t: 'balcao', x: 3000, y: 2500, rot: 0 }, n = abrirBalcao(m, g); expect(dims(n)).toEqual(dims(m)); expect(n.rot).toBe(180); expect(conferir(com(g, n)).filter(p => p.nivel === 'erro')).toEqual([]) })
})
describe('conteúdo dos vãos no plano', () => {
  const g = casa(), v = ['prat2', 'lenha', 'aparelho', 'portas', 'fechado'], m = { ...na(g, { w: 3500 }, 500), sob: { ap: [700, 1400, 2100, 2800], vaos: v } }, G = com(g, m), P = planoObra(G)
  it('grava e lê de volta', () => expect(zMontagem.parse(JSON.parse(JSON.stringify(G))).mods[0].sob).toEqual(m.sob))
  it('cada escolha vira etapa ou profissional', () => { const t = P.tarefas.find(t => t.id === 'vaos-b')!, a = t.acoes.join(' '); expect(a).toMatch(/vão 1/); expect(a).toMatch(/Vão 2, para lenha/); expect(a).toMatch(/Vão 3, para aparelho/); expect(P.tarefas.find(t => t.id === 'portas-b')?.profissional).toBe(true); expect(P.tarefas.find(t => t.id === 'eletrica')?.acoes.join(' ')).toMatch(/vão 3/); expect(P.tarefas.find(t => t.id === 'base-marca-b')!.acoes.join(' ')).toMatch(/frente do vão 5/) })
  it('compra prateleira, sarrafo e bucha na conta certa', () => { expect(P.requisitos.find(r => r.id === 'prat-b-1')!.uso).toBe(2); expect(P.requisitos.find(r => r.id === 'bucha-b')!.uso).toBe(12) })
  it('tudo tem imagem e ferramenta conhecida', () => { for (const q of [G, com(g, solta({ sob: { tras: false, sobra: { esq: 300, tras: 300 }, vaos: ['prat'] } }))]) { const p = planoObra(q); for (const t of p.tarefas) { if (!t.profissional && t.id !== 'antes') for (const a of t.acoes) expect(figuraDa(a), a).toBeTruthy(); for (const f of t.ferramentas ?? []) expect(ferramentaDe(f), f).toBeTruthy() } for (const r of p.requisitos) expect(imagemMaterial(r.spec), r.spec).toBeTruthy() } })
  it('lenha embaixo do cooktop é erro', () => { const n = { ...na(g), em: [{ id: 'f', t: 'cooktop', x: 500, w: 560, d: 480 }], sob: { ap: [1000], vaos: ['lenha', 'livre'] } }; expect(conferir(com(g, n)).some(p => p.nivel === 'erro' && /lenha/.test(p.texto))).toBe(true) })
  it('móvel de madeira também divide', () => { const b = na(g, { t: 'bancada' }), n = poeVao(poeApoio(b, g)!, g, 0, 'gavetas'); expect(partes(n, g)[0].t).toBe('gavetas'); expect(planoObra(com(g, n)).tarefas.find(t => t.id === 'movel')!.acoes.join(' ')).toMatch(/Parte 1, da esquerda: gavetas/) })
})
