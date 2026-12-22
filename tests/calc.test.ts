import { describe, expect, it } from 'vitest'
import * as C from '../src/domain/calc'
import { lerNumero } from '../src/domain/util'

describe('entrada pt-BR', () => {
  it.each([['2,5', 2.5], ['2.5', 2.5], ['1.234,5', 1234.5], ['1.000', 1000], ['0.125', 0.125], [' R$ 12,90 ', 12.9], ['-3', -3], ['0', 0]])('%s', (t, n) => expect(lerNumero(t)).toBe(n))
  it.each(['', '  ', 'abc', '1,2,3', '--2', '1e5'])('rejeita “%s” sem virar zero', t => expect(lerNumero(t)).toBeNull())
})
describe('cálculos', () => {
  it('parede desconta aberturas e recusa negativo', () => { expect(C.areaParedes(14, 2.5, 5)).toBe(30); expect(() => C.areaParedes(4, 2, 9)).toThrow(C.CalcError); expect(() => C.areaParedes(4, 2, -1)).toThrow() })
  it('tinta por demão e total não se confundem', () => { expect(C.litrosTinta(20, 2, 10, 'demao')).toBe(4); expect(C.litrosTinta(20, 2, 5, 'total')).toBe(4) })
  it('demãos inteiras', () => { expect(() => C.litrosTinta(20, 1.5, 10, 'demao')).toThrow(); expect(() => C.litrosTinta(20, 0, 10, 'demao')).toThrow() })
  it('embalagem arredonda para cima sem ruído', () => { expect(C.embalagens(4, 3.6).comprar).toBe(2); expect(C.embalagens(0.1 + 0.2, 0.3)).toEqual({ comprar: 1, sobra: 0 }); expect(C.embalagens(0, 2).comprar).toBe(0); expect(() => C.embalagens(3, 0)).toThrow() })
  it('rodapé', () => { const r = C.rodape(14, 0.8, 2.4, 10); expect(r.util).toBeCloseTo(13.2); expect(r.pecas).toBe(7); expect(() => C.rodape(2, 3, 2.4, 0)).toThrow() })
  it('blocos', () => expect(C.blocosPorM2(390, 190, 10)).toBeCloseTo(12.5))
  it('paginação exata e com recorte', () => { expect(C.paginacao(1200, 1200, 600, 600, 0)).toMatchObject({ cols: 2, lins: 2, inteiras: 4, cortadas: 0 }); expect(C.paginacao(3000, 4000, 600, 600, 3)).toMatchObject({ cols: 5, lins: 7, inteiras: 4 * 6 }) })
  it('papel com repetição', () => expect(C.papelParede(4, 2.6, 10, 0.53, 0.64)).toMatchObject({ faixas: 8, porRolo: 3, rolos: 3 }))
  it('conversão entre grandezas diferentes é erro', () => { expect(C.converter(250, 'cm', 'm')).toBe(2.5); expect(C.converter(1, 'm³', 'L')).toBeCloseTo(1000); expect(() => C.converter(1, 'kg', 'm')).toThrow() })
  it('valores impossíveis', () => { for (const v of [0, -1, NaN, Infinity]) expect(() => C.area(v, 2)).toThrow(C.CalcError) })
  it('grandes valores não travam', () => expect(() => C.paginacao(200000, 200000, 30, 30, 0)).toThrow(/unidades/))
})
describe('corte de chapas', () => {
  const pecas = [{ nome: 'A', w: 400, h: 300, qtd: 1 }, { nome: 'B', w: 300, h: 185, qtd: 2 }]
  const sobrepoe = (r: C.Corte) => r.pecas.some((a, i) => r.pecas.some((b, j) => j > i && a.chapa === b.chapa && a.x < b.x + b.w - 1e-6 && b.x < a.x + a.w - 1e-6 && a.y < b.y + b.h - 1e-6 && b.y < a.y + a.h - 1e-6))
  it('usa retalho antes de chapa nova, dentro dos limites e sem sobrepor', () => {
    const r = C.cortar(pecas, [{ id: 'r', w: 700, h: 400 }], { w: 2750, h: 1840 }, 4)
    expect(r.pecas).toHaveLength(3); expect(r.naoCabem).toEqual([]); expect(r.usadas[0].retalho).toBe(true); expect(sobrepoe(r)).toBe(false)
    for (const p of r.pecas) { expect(p.x + p.w).toBeLessThanOrEqual(r.usadas[p.chapa].w); expect(p.y + p.h).toBeLessThanOrEqual(r.usadas[p.chapa].h) }
  })
  it('sem chapa informada, avisa o que não cabe', () => expect(C.cortar(pecas, [], null, 4).naoCabem).toHaveLength(3))
  it('muitas peças: nunca sobrepõe', () => { const r = C.cortar([{ nome: 'x', w: 333, h: 217, qtd: 40 }, { nome: 'y', w: 520, h: 90, qtd: 25 }], [], { w: 1600, h: 1100 }, 3); expect(r.pecas).toHaveLength(65); expect(sobrepoe(r)).toBe(false) })
  it('peça maior que a chapa', () => expect(C.cortar([{ nome: 'G', w: 3000, h: 100, qtd: 1 }], [], { w: 2750, h: 1840 }, 0).naoCabem).toEqual(['G']))
})
