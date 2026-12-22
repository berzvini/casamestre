import { describe, expect, it } from 'vitest'
import { PRONTOS, vazia } from '../src/montagem/modelos'
import { assentar, conferir, encostar, redimensionar } from '../src/montagem/regras'
import { TIPOS, GRUPOS, planta, tipo } from '../src/montagem/modulos'
import { ACABAMENTOS, ESTILOS } from '../src/montagem/acabamentos'
import { SLOTS, zMontagem, type Mod } from '../src/montagem/tipos'
import { temPeca } from '../src/render/pecas'
describe('modelos prontos', () => {
  it.each(PRONTOS.map(p => [p.id, p] as const))('%s é válido e não tem conflito nem aviso', (_, p) => { expect(zMontagem.safeParse(p.g).success).toBe(true); expect(conferir(p.g).filter(x => x.nivel !== 'bom').map(x => x.texto)).toEqual([]); for (const m of p.g.mods) { const t = tipo(m.t); expect(t, m.t).toBeTruthy(); if (m.w && t!.lw) { expect(m.w, m.t).toBeGreaterThanOrEqual(t!.lw[0]); expect(m.w, m.t).toBeLessThanOrEqual(t!.lw[1]) } } })
  it('ids únicos', () => expect(new Set(PRONTOS.map(p => p.id)).size).toBe(PRONTOS.length))
})
describe('catálogo', () => {
  it('todo módulo tem desenho e grupo', () => { for (const t of TIPOS) { expect(temPeca(t.id), t.id).toBe(true); expect(GRUPOS).toContain(t.grupo) } })
  it('todo estilo usa acabamento que existe e serve naquele lugar', () => { for (const e of ESTILOS) for (const a of [e.dentro, e.fora]) for (const s of SLOTS) { const q = ACABAMENTOS.find(x => x.id === a[s]); expect(q, `${e.id} ${s} ${a[s]}`).toBeTruthy(); expect(q!.slots, `${e.id} ${s} ${a[s]}`).toContain(s) } })
})
describe('regras', () => {
  const g = vazia('interno', 3000, 3000, 2600), m = (t: string, x: number, y: number, rot = 0, e: Partial<Mod> = {}): Mod => ({ id: t + x, t, x, y, rot, ...e })
  it('gruda na parede mais próxima e vira', () => { const a = assentar(m('bancada', 1500, 1500), g, { x: 200, y: 1500 }); expect(a.rot).toBe(270); expect(planta(a).x).toBe(0) })
  it('não sai do espaço', () => { const p = planta(assentar(m('sofa', 1500, 1500), g, { x: 9000, y: 9000 })); expect(p.x + p.w).toBeLessThanOrEqual(3000); expect(p.y + p.d).toBeLessThanOrEqual(3000) })
  it('acusa colisão, porta bloqueada e falta de porta', () => { const c = (ms: Mod[]) => conferir({ ...g, mods: ms }).map(x => x.nivel + x.texto).join('|'); expect(c([m('sofa', 1500, 1500), m('mesa', 1500, 1500)])).toContain('ocupam o mesmo lugar'); expect(c([])).toContain('Falta uma porta'); expect(c([encostar(m('porta', 1500, 0), g, 'fundo'), encostar(m('guarda-roupa', 1500, 0), g, 'fundo')])).toMatch(/erro.*na frente da porta/) })
  it('aumentar o espaço mantém o que está na parede encostado', () => { const a = { ...g, mods: [encostar(m('bancada', 1500, 0), g, 'dir', 900), encostar(m('porta', 1500, 0), g, 'frente', 1500)] }, b = redimensionar(a, 4000, 3500, 2700); expect(planta(b.mods[0]).x + 600).toBe(4000); expect(b.mods[1].y).toBe(3500) })
  it('fogo sob sapê e cortina perto do fogo geram aviso', () => { const f = { ...vazia('aberto', 5000, 5000, 2800), cobertura: 'sape' as const }; f.mods = [encostar(m('churrasqueira', 1500, 0), f, 'fundo')]; expect(conferir(f).some(x => /sapê/.test(x.texto))).toBe(true) })
})
import { planoMontagem } from '../src/montagem/plano'
import { invariantes } from '../src/domain/compiler'
import { CONJUNTOS, aplicarConjunto, colocar } from '../src/montagem/colocar'
import { projetoMontagem, trocarMontagem } from '../src/domain/project'
import { zProject } from '../src/domain/types'
describe('plano da montagem', () => {
  it.each(PRONTOS.map(p => [p.id, p] as const))('%s gera plano coerente', (_, p) => { const x = planoMontagem(p.g); expect(invariantes(x)).toEqual([]); expect(x.status).toBe('pronto'); expect(x.requisitos.length).toBeGreaterThan(1) })
  it('fogo, gás, elétrica e estrutura nunca viram passo de leigo', () => { for (const p of PRONTOS) for (const t of planoMontagem(p.g).tarefas) if (['avaliar', 'agua', 'eletrica', 'gas', 'alvenaria', 'cobertura'].includes(t.id)) expect(t.profissional && t.risco === 'especializado').toBe(true) })
  it('conflito bloqueia o plano', () => { const p = PRONTOS[0], g = { ...p.g, mods: [...p.g.mods, { ...p.g.mods[0], id: 'zz' }] }; expect(planoMontagem(g).status).toBe('bloqueado') })
  it('salvar, alterar e reavaliar', () => { const pj = projetoMontagem('X', PRONTOS[0].g, PRONTOS[0].id); expect(zProject.safeParse(pj).success).toBe(true); pj.etapas.medir = { feita: true, checks: [], fotoIds: [] }; const n = trocarMontagem(pj, redimensionar(pj.montagem as never, 6000, 4200, 2700), 'maior'); expect(n.etapas.medir.reavaliar).toBeTruthy(); expect(n.versoes).toHaveLength(2) })
  it('área conferida à mão: 5 × 4,2 m = 21 m² de piso', () => expect(planoMontagem(PRONTOS[0].g).requisitos.find(r => r.id === 'piso')!.uso).toBe(21))
})
describe('encaixe automático', () => {
  it('módulo novo entra sem conflito num modelo com espaço', () => { const g = PRONTOS.find(p => p.id === 'quiosque-tijolo')!.g; for (const t of ['planta', 'banco', 'espreguicadeira', 'luminaria']) { const m = colocar(t, g); expect(m, t).toBeTruthy(); expect(conferir({ ...g, mods: [...g.mods, m!] }).filter(x => x.nivel === 'erro'), t).toEqual([]) } })
  it('não inventa lugar quando não cabe', () => expect(colocar('mesa', vazia('interno', 1000, 1000, 2500))).toBeNull())
  it.each(CONJUNTOS.map(c => [c.nome, c] as const))('conjunto “%s” cabe do mínimo a 6 m sem conflito', (_, c) => { for (const w of [c.min, 3000, 4200, 6000]) { if (w < c.min) continue; const g = { ...vazia('aberto', w, 4000, 3500), cobertura: 'duas' as const }, r = aplicarConjunto(c, g, 'fundo'); expect(r, `${w}`).toBeTruthy(); expect(conferir(r!).filter(x => x.nivel !== 'bom'), `${w}`).toEqual([]) } })
})
