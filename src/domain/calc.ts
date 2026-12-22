/* Funções puras de cálculo. Lançam CalcError para entrada impossível — nunca devolvem número enganoso. */
export class CalcError extends Error {}
const pos = (n: number, nome: string) => { if (!Number.isFinite(n) || n <= 0) throw new CalcError(`${nome} precisa ser maior que zero.`); return n }
const nn = (n: number, nome: string) => { if (!Number.isFinite(n) || n < 0) throw new CalcError(`${nome} não pode ser negativo.`); return n }
/** ceil tolerante a ruído de ponto flutuante: 3.0000000001 → 3 */
export const teto = (n: number) => Math.ceil(n - 1e-9) || 0

export const area = (a: number, b: number) => pos(a, 'A largura') * pos(b, 'O comprimento')
export const perimetro = (a: number, b: number) => 2 * (pos(a, 'A largura') + pos(b, 'O comprimento'))
export const volume = (a: number, b: number, c: number) => area(a, b) * pos(c, 'A altura')
export const comPerda = (n: number, perdaPct: number) => n * (1 + nn(perdaPct, 'A perda') / 100)

/** m em todas as medidas; aberturas em m² */
export function areaParedes(perim: number, alt: number, aberturas = 0) {
  const bruta = pos(perim, 'O comprimento das paredes') * pos(alt, 'A altura')
  const liq = bruta - nn(aberturas, 'A área de aberturas')
  if (liq <= 0) throw new CalcError('As aberturas são maiores que a parede. Confira as medidas.')
  return liq
}
/** quantas embalagens inteiras comprar e quanto sobra */
export function embalagens(precisa: number, conteudo: number) {
  nn(precisa, 'A quantidade'); pos(conteudo, 'O conteúdo da embalagem')
  const n = teto(precisa / conteudo)
  return { comprar: n, sobra: Math.max(0, n * conteudo - precisa) }
}
/** rendimento em m² por litro. base 'demao': o rótulo informa por demão; 'total': já é acabado. */
export function litrosTinta(m2: number, demaos: number, rendimento: number, base: 'demao' | 'total') {
  pos(m2, 'A área'); pos(rendimento, 'O rendimento')
  if (!Number.isInteger(demaos) || demaos < 1 || demaos > 10) throw new CalcError('O número de demãos precisa ser inteiro, de 1 a 10.')
  return base === 'demao' ? (m2 * demaos) / rendimento : m2 / rendimento
}
export function rodape(perim: number, vaos: number, peca: number, perda: number) {
  const util = pos(perim, 'O perímetro') - nn(vaos, 'A largura dos vãos')
  if (util <= 0) throw new CalcError('Os vãos são maiores que o perímetro.')
  const total = comPerda(util, perda)
  return { util, total, pecas: teto(total / pos(peca, 'O comprimento da peça')) }
}
/** blocos por m² de face, com junta. medidas em mm */
export function blocosPorM2(comp: number, alt: number, junta: number) {
  return 1_000_000 / ((pos(comp, 'O comprimento do bloco') + nn(junta, 'A junta')) * (pos(alt, 'A altura do bloco') + junta))
}
/** paginação em grade alinhada a um canto: inteiras e cortadas. mm */
export function paginacao(w: number, d: number, pw: number, pd: number, junta: number) {
  pos(w, 'A largura'); pos(d, 'A profundidade'); pos(pw, 'A largura da peça'); pos(pd, 'O comprimento da peça'); nn(junta, 'A junta')
  const eixo = (t: number, p: number) => {
    const cheias = Math.floor((t + junta) / (p + junta) + 1e-9)
    const resto = t - cheias * (p + junta)
    return { cheias, corte: resto > 1 ? resto : 0 }
  }
  const x = eixo(w, pw), y = eixo(d, pd)
  const cols = x.cheias + (x.corte ? 1 : 0), lins = y.cheias + (y.corte ? 1 : 0)
  if (cols * lins > 200_000) throw new CalcError('Peças demais para essa área. Confira as unidades.')
  const inteiras = x.cheias * y.cheias
  return { cols, lins, inteiras, cortadas: cols * lins - inteiras, corteX: x.corte, corteY: y.corte }
}
export function papelParede(perim: number, alt: number, rolo: number, largura: number, rapport: number, sobraCorte = 0.1) {
  const faixas = teto(pos(perim, 'O comprimento da parede') / pos(largura, 'A largura do rolo'))
  let corte = pos(alt, 'A altura') + sobraCorte
  if (nn(rapport, 'A repetição do desenho') > 0) corte = teto(corte / rapport) * rapport
  const porRolo = Math.floor(pos(rolo, 'O comprimento do rolo') / corte + 1e-9)
  if (porRolo < 1) throw new CalcError('O rolo é mais curto que uma faixa. Confira as medidas.')
  return { faixas, corte, porRolo, rolos: teto(faixas / porRolo) }
}

export type Unidade = 'mm' | 'cm' | 'm' | 'cm²' | 'm²' | 'L' | 'mL' | 'm³' | 'g' | 'kg'
const FATOR: Record<Unidade, [string, number]> = { mm: ['c', 0.001], cm: ['c', 0.01], m: ['c', 1], 'cm²': ['a', 1e-4], 'm²': ['a', 1], mL: ['v', 1e-6], L: ['v', 1e-3], 'm³': ['v', 1], g: ['p', 0.001], kg: ['p', 1] }
export const UNIDADES = Object.keys(FATOR) as Unidade[]
export function converter(v: number, de: Unidade, para: Unidade) {
  const [ga, fa] = FATOR[de], [gb, fb] = FATOR[para]
  if (ga !== gb) throw new CalcError(`Não dá para converter ${de} em ${para}: são grandezas diferentes.`)
  if (!Number.isFinite(v)) throw new CalcError('Digite um número.')
  return (v * fa) / fb
}

/* ---- corte de chapas: prateleiras, primeira que couber (FFD). Simples e verificável, não ótimo. ---- */
export interface Chapa { id: string; w: number; h: number }
export interface Colocada { nome: string; x: number; y: number; w: number; h: number; chapa: number }
export interface Corte { usadas: { id: string; w: number; h: number; retalho: boolean }[]; pecas: Colocada[]; naoCabem: string[] }
export function cortar(pecas: { nome: string; w: number; h: number; qtd: number }[], retalhos: Chapa[], nova: { w: number; h: number } | null, serra: number): Corte {
  nn(serra, 'A perda do corte')
  const fila = pecas.flatMap(p => { pos(p.w, p.nome); pos(p.h, p.nome); return Array.from({ length: p.qtd }, () => ({ nome: p.nome, w: Math.max(p.w, p.h), h: Math.min(p.w, p.h) })) })
    .sort((a, b) => b.h - a.h || b.w - a.w)
  type P = { y: number; h: number; x: number }
  const chapas: { id: string; w: number; h: number; retalho: boolean; pr: P[]; topo: number; n: number }[] =
    retalhos.map(r => ({ id: r.id, w: Math.max(r.w, r.h), h: Math.min(r.w, r.h), retalho: true, pr: [], topo: 0, n: 0 }))
  const out: Colocada[] = [], naoCabem: string[] = []
  const tentar = (c: (typeof chapas)[number], i: number, p: { nome: string; w: number; h: number }) => {
    for (const [w, h] of [[p.w, p.h], [p.h, p.w]] as const) {
      for (const s of c.pr) if (h <= s.h + 1e-6 && s.x + w <= c.w + 1e-6) { out.push({ nome: p.nome, x: s.x, y: s.y, w, h, chapa: i }); s.x += w + serra; c.n++; return true }
      if (w <= c.w + 1e-6 && c.topo + h <= c.h + 1e-6) { out.push({ nome: p.nome, x: 0, y: c.topo, w, h, chapa: i }); c.pr.push({ y: c.topo, h, x: w + serra }); c.topo += h + serra; c.n++; return true }
    }
    return false
  }
  for (const p of fila) {
    if (chapas.some((c, i) => tentar(c, i, p))) continue
    if (!nova) { naoCabem.push(p.nome); continue }
    const c = { id: `nova-${chapas.length}`, w: Math.max(nova.w, nova.h), h: Math.min(nova.w, nova.h), retalho: false, pr: [], topo: 0, n: 0 }
    chapas.push(c)
    if (!tentar(c, chapas.length - 1, p)) { chapas.pop(); naoCabem.push(p.nome) }
  }
  // reindexa ignorando retalhos que não receberam peça
  const mapa = new Map<number, number>(); const usadas = chapas.filter((c, i) => { if (!c.n) return false; mapa.set(i, mapa.size); return true })
  return { usadas: usadas.map(({ id, w, h, retalho }) => ({ id, w, h, retalho })), pecas: out.map(p => ({ ...p, chapa: mapa.get(p.chapa)! })), naoCabem }
}
