import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { aula } from '../src/content/aulas'
import { figuraDa } from '../src/content/figuras'
import { ferramentaDe, imagemMaterial } from '../src/content/ferramentas'
import { invariantes } from '../src/domain/compiler'
import { acabamento } from '../src/montagem/acabamentos'
import { FAZ, contaFaz, fazEu } from '../src/montagem/fazer'
import { TIPOS_LUGAR, novoEspaco } from '../src/montagem/lugares'
import { dims, planta, tipo } from '../src/montagem/modulos'
import { planoMontagem } from '../src/montagem/plano'
import { LOOKS, RECEITAS, montar, receitasDe, resumir, vestir } from '../src/montagem/prontas'
import { conferir, porEsquerda } from '../src/montagem/regras'
import { zMontagem, type Mod, type Montagem } from '../src/montagem/tipos'
import { quiosque } from './quiosque'
const TAM: [number, number][] = [[1500, 2200], [2400, 1800], [3200, 2600], [4500, 3500], [7000, 5000]]
const espaco = (t: string, w: number, d: number): Montagem => { const g = novoEspaco(t, w, d, 2600); if (g.base === 'interno') g.mods = [{ ...porEsquerda({ id: 'pt', t: 'porta', x: 0, y: 0, rot: 0 }, g, 'frente', 200), fixo: true }]; return g }
const peca = (t: string, w?: number): { g: Montagem; m: Mod } => { const g = espaco('sala', 5000, 4000), m = { ...porEsquerda({ id: 'p', t, x: 0, y: 0, rot: 0, ...(w ? { w } : {}) }, g, 'fundo', 300), eu: true }; return { g: { ...g, mods: [...g.mods, m] }, m } }
describe('ideias prontas na medida', () => {
  for (const { v } of TIPOS_LUGAR) it(`${v}: tudo que aparece cabe, não traz aviso novo e tem plano completo`, () => {
    let n = 0; for (const [w, d] of TAM) { const g = espaco(v, w, d), antes = new Set(conferir(g).map(p => p.texto)); for (const r of receitasDe(g)) for (const [i, p] of montar(r, g).entries()) {
      n++; const id = `${r.id} ${w}x${d} ${p.lado}`, mods = vestir(p.mods, p.estilos[0], g), cheio = { ...g, mods: [...g.mods, ...mods] }
      expect(conferir(cheio).filter(x => x.nivel !== 'bom' && !antes.has(x.texto) && !/ainda não marcou|sol e chuva|Compre a pia/.test(x.texto)).map(x => x.texto), id).toEqual([])
      for (const m of mods) { const q = planta(m); expect(q.x >= -5 && q.y >= -5 && q.x + q.w <= g.w + 5 && q.y + q.d <= g.d + 5, `${id} ${m.t} fora`).toBe(true); for (const a of Object.values(m.ac ?? {})) expect(acabamento(a), a).toBeTruthy() }
      if (i) continue; expect(zMontagem.safeParse(cheio).success, id).toBe(true); const pl = planoMontagem(cheio), falta = new Set<string>(); expect(invariantes(pl), id).toEqual([])
      for (const t of pl.tarefas) if (!t.profissional && t.id !== 'antes') { for (const a of t.acoes) if (!figuraDa(a)) falta.add(`${t.id}: ${a}`); for (const f of t.ferramentas ?? []) if (!ferramentaDe(f)) falta.add('ferramenta ' + f); for (const a of t.aulas ?? []) if (!aula(a)) falta.add('aula ' + a) }
      for (const q of pl.requisitos) { const im = imagemMaterial(q.spec); if (!im || !existsSync('public' + im.slice(1))) falta.add('imagem ' + q.spec) } expect([...falta], id).toEqual([])
      const s = resumir(mods, g); expect(s.prof.length > 0, id).toBe(pl.tarefas.some(t => t.profissional)); if (!mods.some(m => m.em?.length)) expect(s.prof, id).toEqual([]) } }
    expect(n).toBeGreaterThan(5)
  }, 90000)
  it('respeita o que já existe e a passagem da porta', () => { const g = quiosque(), fixos = JSON.stringify(g.mods); for (const r of receitasDe(g)) for (const p of montar(r, g)) { const c = conferir({ ...g, mods: [...g.mods, ...p.mods] }); expect(c.filter(x => x.nivel === 'erro' && x.ids.some(i => p.mods.some(m => m.id === i))), r.id).toEqual([]) } expect(JSON.stringify(g.mods)).toBe(fixos) })
  it('água continua com encanador, em qualquer visual', () => { const g = espaco('quiosque', 4500, 3500), p = montar(RECEITAS.find(r => r.id === 'gourmet-pia')!, g)[0]; for (const l of LOOKS) expect(resumir(vestir(p.mods, l.id, g), g).prof.join(), l.id).toMatch(/água/i) })
  it('ao ar livre, sem cobertura, o tampo de madeira deixa a chuva passar', () => { const g = espaco('externa', 6000, 5000), p = montar(RECEITAS.find(r => r.id === 'churrasco')!, g)[0]; expect(vestir(p.mods, 'noite', g).find(m => m.t === 'bancada-tijolo')!.ac!.tampo).toBe('mad-ripado') })
  it('as medidas das peças soltas são redondas, fáceis de marcar no chão', () => { const g = espaco('quiosque', 4500, 3500); for (const r of receitasDe(g)) for (const p of montar(r, g)) for (const m of p.mods) { const q = planta(m); expect([Math.abs(Math.round(q.x) % 5), Math.abs(Math.round(q.y) % 5)], `${r.id} ${m.t} ${q.x} ${q.y}`).toEqual([0, 0]) } })
  it('receitas e visuais usam peças e materiais que existem', () => { for (const r of RECEITAS) { for (const x of [...r.fila, ...r.mais]) expect(tipo(x.t), x.t).toBeTruthy(); for (const e of r.estilos) expect(LOOKS.some(l => l.id === e), e).toBe(true) } expect(new Set(RECEITAS.map(r => r.id)).size).toBe(RECEITAS.length) })
})
describe('peças que a própria pessoa faz', () => {
  for (const t of Object.keys(FAZ)) it(`${t}: lista de corte positiva e plano sem marceneiro`, () => {
    const [a, b] = tipo(t)!.lw!; for (let w = a; w <= Math.min(b, FAZ[t].max); w += 50) { const { g, m } = peca(t, w), k = contaFaz(m, g); expect(k.cortes.length).toBeGreaterThan(0); for (const c of k.cortes) { expect(Math.min(c.n, c.c, c.l, c.e), `${t} ${w} ${c.nome}`).toBeGreaterThan(0); expect(Number.isInteger(c.n)).toBe(true); expect(c.c, `${t} ${w} ${c.nome}`).toBeLessThanOrEqual(Math.max(dims(m).w, Math.hypot(dims(m).h, dims(m).d)) + 80) } }
    const { g } = peca(t), p = planoMontagem(g), meu = p.tarefas.filter(x => x.id.startsWith('fz-')); expect(p.tarefas.filter(x => x.profissional)).toEqual([]); expect(meu.length).toBeGreaterThanOrEqual(4); for (const x of meu) if (x.risco === 'moderado') { expect(x.parar?.length, x.id).toBeGreaterThan(0); expect(x.ferramentas!.some(f => /Óculos|Luvas/.test(f)), x.id).toBe(true) }
    expect(meu.flatMap(x => [...x.acoes, x.espera ?? '']).join(' ')).not.toMatch(/\d+ (horas|dias|minutos)/)
  })
  it('conta conferida à mão: banco de 1,50 m', () => { const { g, m } = peca('banco', 1500), k = contaFaz(m, g), q = dims(m); expect(k.cortes[0]).toMatchObject({ n: 3, c: 1500, e: 40 }); expect(k.cortes[1]).toMatchObject({ n: 2, c: q.h - 40 }); expect(k.cortes[2]).toMatchObject({ n: 1, c: 1180 }); expect(k.cortes[0].l * 3).toBeLessThanOrEqual(q.d) })
  it('quem furar a parede vê onde não pode furar', () => { for (const [t, f] of Object.entries(FAZ)) if (f.parede) { const { g, m } = peca(t); expect(contaFaz(m, g).fixa!.join(' '), t).toMatch(/canos e fios/) } })
  it('grande demais ou já existente não vira passo a passo próprio', () => { const { m } = peca('estante', 1800); expect(fazEu(m)).toBe(true); expect(fazEu({ ...m, w: 2400 })).toBe(false); expect(fazEu({ ...m, fixo: true })).toBe(false) })
  it('sem escolher fazer, continua como antes', () => { const { g, m } = peca('estante'), p = planoMontagem({ ...g, mods: g.mods.map(x => x === m ? { ...x, eu: undefined } : x) }); expect(p.tarefas.some(t => t.id.startsWith('fz-'))).toBe(false) })
})
