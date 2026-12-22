import { describe, expect, it } from 'vitest'
import { camera, focoDe, medirFoto, naReta, noPlano, projeta, type Marcas, type P3 } from '../src/foto3d/camera'
import { endireita, fim, limita, montar, ponto3, qualParede, tocou, type Visto } from '../src/foto3d/montar'
import { acharCaixa, cinza } from '../src/foto3d/achar'
import { zMontagem, type Lado } from '../src/montagem/tipos'
import { planta } from '../src/montagem/modulos'
import { vazia } from '../src/montagem/modelos'
const novoEspaco = (t: string) => ({ ...vazia('interno', 4000, 3000, 2600), real: { tipo: t, muros: {}, conferidas: false, sinais: [], duvidas: [] } })
import { lente35 } from '../src/foto3d/exif'

const W = 1600, H = 1200
const sorte = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647
/** Ambiente de medida conhecida, fotografado por uma câmera conhecida, com marcas tremidas. */
function cena(m: 'frente' | 'canto', L: number, A: number, D: number, g: number, b: number, c: P3, f35 = 26, treme = 0, s = 1) {
  const k = camera(g, b, .01, c, focoDe(W, H, f35), W, H), r = sorte(s), P: Record<string, P3> = m === 'frente' ? { te: [0, A, 0], td: [L, A, 0], bd: [L, 0, 0], be: [0, 0, 0], pe: [0, 0, D], pd: [L, 0, D], ce: [0, A, D], cd: [L, A, D] } : { c0: [0, 0, 0], c1: [0, A, 0], e0: [0, 0, D], e1: [0, A, D], d0: [L, 0, 0], d1: [L, A, 0] }
  const pts: Marcas = {}; for (const [n, p] of Object.entries(P)) { const q = projeta(k, p); if (q) pts[n] = [q[0] + (r() - .5) * 2 * treme, q[1] + (r() - .5) * 2 * treme] } return { pts, k }
}
const perto = (a: number, b: number, p: number) => expect(Math.abs(a / b - 1), `${a} em vez de ${b}`).toBeLessThan(p)

describe('medir por foto', () => {
  it('parede de frente: marcas perfeitas dão a medida certa', () => {
    for (const [g, b, x] of [[0, 0, 2], [.3, -.15, 2.8], [-.25, -.2, 1.2]]) { const { pts, k } = cena('frente', 4.2, 2.7, 2.2, g, b, [x, 1.5, 4.5]), r = medirFoto({ modo: 'frente', pts, w: W, h: H, f35: 26, sabe: { larg: 4.2 } })!; expect(r.ok).toBe(true); perto(r.alt, 2.7, .005); perto(r.prof, 2.2, .01); perto(r.cam.c[2], k.c[2], .01) }
  })
  it('canto com duas paredes', () => {
    for (const g of [.6, .8, 1]) { const { pts } = cena('canto', 3.4, 2.6, 2.6, g, -.1, [2.9 * Math.sin(g) + .6, 1.5, 2.9 * Math.cos(g) + .8]), r = medirFoto({ modo: 'canto', pts, w: W, h: H, f35: 26, sabe: { alt: 2.6 } })!; expect(r.ok).toBe(true); perto(r.larg, 3.4, .01); perto(r.prof, 2.6, .01) }
  })
  it('dedo tremido: o erro fica pequeno e quase sempre dentro da margem informada', () => {
    let fora = 0, n = 0, pior = 0
    for (let s = 1; s <= 30; s++) { const m = s % 2 ? 'frente' as const : 'canto' as const, { pts } = m === 'frente' ? cena(m, 4, 2.6, 2, .2, -.12, [2.5, 1.5, 4.3], 26, 5, s) : cena(m, 3.4, 2.6, 2.6, .8, -.1, [2.7, 1.5, 2.9], 26, 5, s), r = medirFoto({ modo: m, pts, w: W, h: H, f35: 26, sabe: { alt: 2.6 } })!; for (const [v, c, q] of [[r.larg, m === 'frente' ? 4 : 3.4, r.mais.larg], [r.prof, m === 'frente' ? 2 : 2.6, r.mais.prof]]) { n++; pior = Math.max(pior, Math.abs(v / c - 1)); if (Math.abs(v - c) > q) fora++ } }
    expect(pior).toBeLessThan(.12); expect(fora / n).toBeLessThan(.1)
  })
  it('sem dado da lente a margem cresce; sem trena, usa a altura do celular e avisa mais margem', () => {
    const { pts } = cena('frente', 4, 2.6, 2, 0, 0, [2, 1.5, 4.3], 24), a = medirFoto({ modo: 'frente', pts, w: W, h: H, f35: 24, sabe: { larg: 4 } })!, b = medirFoto({ modo: 'frente', pts, w: W, h: H, sabe: { larg: 4 } })!, c = medirFoto({ modo: 'frente', pts, w: W, h: H, f35: 24, sabe: { cel: 1.5 } })!
    expect(b.mais.prof).toBeGreaterThan(a.mais.prof * 1.5); expect(Math.abs(b.prof - 2)).toBeLessThan(b.mais.prof); perto(c.larg, 4, .03); expect(c.mais.larg).toBeGreaterThan(a.mais.larg * 3)
  })
  it('duas medidas conhecidas corrigem a lente errada', () => { const { pts } = cena('frente', 4, 2.6, 2, 0, -.1, [2, 1.5, 4.3], 30), r = medirFoto({ modo: 'frente', pts, w: W, h: H, sabe: { larg: 4, prof: 2 } })!; perto(r.cam.c[2], 4.3, .02) })
  it('marcas que não formam um ambiente são recusadas', () => { const { pts } = cena('frente', 4, 2.6, 2, 0, 0, [2, 1.5, 4.3]); expect(medirFoto({ modo: 'frente', pts: { ...pts, te: [900, 900], pd: [100, 100] }, w: W, h: H, sabe: { larg: 4 } })?.ok ?? false).toBe(false); expect(medirFoto({ modo: 'frente', pts: { te: [0, 0] }, w: W, h: H, sabe: {} })).toBeNull() })
  it('ponto da foto volta para o lugar certo na parede, no piso e na beira', () => { const { k } = cena('frente', 4, 2.6, 2, .2, -.1, [2.4, 1.5, 4.3]); const q = projeta(k, [1.3, .9, 0])!, a = noPlano(k, q, 2, 0)!; expect(a[0]).toBeCloseTo(1.3, 6); expect(a[1]).toBeCloseTo(.9, 6); expect(noPlano(k, projeta(k, [1, 0, .7])!, 1, 0)![2]).toBeCloseTo(.7, 6); expect(naReta(k, projeta(k, [1, 1.8, .7])!, [1, 0, .7], 1)).toBeCloseTo(1.8, 6) })
  it('lê a lente do JPEG e não quebra com arquivo estranho', () => {
    const b = new Uint8Array(80), v = new DataView(b.buffer); v.setUint16(0, 0xFFD8); v.setUint16(2, 0xFFE1); v.setUint16(4, 70); v.setUint32(6, 0x45786966); const t = 12; v.setUint16(t, 0x4949); v.setUint16(t + 2, 42, true); v.setUint32(t + 4, 8, true); v.setUint16(t + 8, 1, true); v.setUint16(t + 10, 0x8769, true); v.setUint32(t + 18, 30, true); v.setUint16(t + 30, 1, true); v.setUint16(t + 32, 0xA405, true); v.setUint16(t + 40, 24, true)
    expect(lente35(b.buffer)).toBe(24); expect(lente35(new Uint8Array(5).buffer)).toBeUndefined(); expect(lente35(b.slice(0, 40).buffer)).toBeUndefined()
  })
})

describe('da foto para o espaço', () => {
  const { pts, k } = cena('frente', 4, 2.7, 2, .1, -.1, [2.2, 1.5, 4.2]), r = medirFoto({ modo: 'frente', pts, w: W, h: H, f35: 26, sabe: { alt: 2.7 } })!
  it('o lugar vai até onde a pessoa estava, ou até a bolinha se ela for o fim', () => { expect(fim(r, 'frente', {}).d).toBeCloseTo(4.5, 1); expect(fim(r, 'frente', { d: true }).d).toBeCloseTo(2, 1) })
  it('sem beira do piso ainda mede a parede', () => { const q = { ...pts }; for (const n of ['pe', 'pd', 'ce', 'cd']) delete q[n]; const x = medirFoto({ modo: 'frente', pts: q, w: W, h: H, f35: 26, sabe: { alt: 2.7 } })!; expect(x.ok).toBe(true); perto(x.larg, 4, .03); expect(fim(x, 'frente', { d: true }).vistoD).toBe(false) })
  it('coisas marcadas nas três paredes caem no lugar e no lado certos', () => {
    const base = novoEspaco('cozinha'), v = (t: string, l: Lado, a: number, b: number, z0: number, z1: number): Visto => ({ id: t + l, t, l, a, b, z0, z1 }), g = montar(base, { w: 4, d: 4.5, h: 2.7 }, [v('janela', 'fundo', 1, 2.2, 1, 2), v('porta', 'esq', 3, 3.8, 0, 2.1), v('porta', 'dir', 1, 1.8, 0, 2.1), v('geladeira', 'fundo', 3.2, 3.9, 0, 1.8), v('tomada', 'dir', 2.5, 2.6, .3, .4)], {})
    expect(zMontagem.safeParse(g).success).toBe(true); const m = (i: string) => g.mods.find(x => x.id === i)!, p = (i: string) => planta(m(i)); expect(p('janelafundo').x).toBe(1000); expect(m('janelafundo')).toMatchObject({ w: 1200, h: 1000, z: 1000, rot: 0 }); expect(p('portaesq').y).toBe(3000); expect(m('portaesq').rot).toBe(270); expect(p('portadir').y).toBe(1000); expect(m('portadir').rot).toBe(90); expect(p('geladeirafundo').x).toBe(3200); expect(p('geladeirafundo').y).toBe(0); expect(m('tomadadir').rot).toBe(90); expect(g.real!.conferidas).toBe(false)
  })
  it('parede aberta não recebe porta, e o que passa da parede é cortado', () => { const b = novoEspaco('cozinha'); expect(montar(b, { w: 4, d: 3, h: 2.7 }, [{ id: 'a', t: 'porta', l: 'dir', a: 1, b: 2, z0: 0, z1: 2 }], { dir: false }).mods).toHaveLength(0); const l = limita({ id: 'a', t: 'janela', l: 'fundo', a: -1, b: 9, z0: -1, z1: 9 }, 4, 2.7); expect([l.a, l.b, l.z0, l.z1]).toEqual([0, 4, 0, 2.7]) })
  it('o toque acha a parede certa', () => { const q = (p: P3) => qualParede(r.cam, projeta(k, p)!, 'frente', 4); expect(q([2, 1, 0])).toBe('fundo'); expect(q([0, 1, 1])).toBe('esq'); expect(q([4, 1, 1])).toBe('dir'); const n = tocou(k, projeta(k, ponto3('dir', 1, 1.2, .6, 4))!, 'dir', .6, 4)!; expect(n[0]).toBeCloseTo(1, 5); expect(n[1]).toBeCloseTo(1.2, 5) })
  it('endireita a parede sem virar a imagem: vermelho à esquerda, azul à direita', () => {
    const w = 400, h = 300, kk = camera(.1, -.1, 0, [2, 1.5, 4.2], focoDe(w, h, 26), w, h), d = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = noPlano(kk, [x, y], 2, 0), i = (y * w + x) * 4; if (p && p[0] < 2) d[i] = 200; else d[i + 2] = 200; if (p && p[1] > 1.35) d[i + 1] = 100; d[i + 3] = 255 }
    const q = endireita(kk, { w, h, d }, 'fundo', { w: 4, d: 4.5, h: 2.7 }), px = (a: number, b: number) => [...q.px.slice((Math.floor(b * q.h) * q.w + Math.floor(a * q.w)) * 4, (Math.floor(b * q.h) * q.w + Math.floor(a * q.w)) * 4 + 3)]; expect(px(.3, .3)).toEqual([200, 100, 0]); expect(px(.7, .7)).toEqual([0, 0, 200]); expect(q.visto).toBeGreaterThan(.7) })
  it('acha as beiras de um lugar vazio pintado de tons diferentes', () => {
    const w = 240, h = 180, kk = camera(.12, -.1, 0, [2, 1.5, 4.3], focoDe(w, h, 26), w, h), px = new Uint8ClampedArray(w * h * 4), s = sorte(3); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let t = Infinity, c = 0; for (const [e, v, cor] of [[2, 0, 190], [0, 0, 150], [0, 4, 215], [1, 0, 95], [1, 2.6, 240]] as const) { const p = noPlano(kk, [x, y], e, v); if (p && Math.hypot(p[0] - 2, p[1] - 1.5, p[2] - 4.3) < t) { t = Math.hypot(p[0] - 2, p[1] - 1.5, p[2] - 4.3); c = cor } } const i = (y * w + x) * 4; px[i] = px[i + 1] = px[i + 2] = c + (s() - .5) * 14 }
    const a = acharCaixa(cinza(px, w, h), 'frente', 26)!; expect(a.nota).toBeGreaterThan(.63); for (const [n, p] of [['te', [0, 2.6, 0]], ['td', [4, 2.6, 0]], ['bd', [4, 0, 0]], ['be', [0, 0, 0]]] as [string, P3][]) { const q = projeta(kk, p)!; expect(Math.hypot(a.pts[n][0] - q[0], a.pts[n][1] - q[1]), n).toBeLessThan(6) } })
})
