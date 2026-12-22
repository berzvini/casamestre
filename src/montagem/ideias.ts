import type { Lado, Mod, Montagem } from './tipos'
import { LADOS } from './tipos'
import { base, dims, nivel, nomeMod, planta, tipo } from './modulos'
import { ativos, compLado, conferir, daEsquerda, ladoDe, livreNaFrente, longe, pegada, perto1, porEsquerda, rotDe, type Ponto } from './regras'
import { CONJUNTOS, colocar } from './colocar'
import { trena, uid } from '../domain/util'
/* Sugestões calculadas em cima do espaço real. Cada motivo exibido vem de uma medida do desenho; nada é opinião solta. */
export interface Desejo { id: string; nome: string; img: string; tipos: string[]; larguras?: number[]; modo: 'parede' | 'balcao' | 'mureta' | 'livre' | 'conjunto' }
export const DESEJOS: Desejo[] = [
  { id: 'pia', nome: 'Pia', img: 'bancada-tijolo-pia', tipos: ['bancada-tijolo-pia', 'bancada-pia'], larguras: [1000, 1200, 1500, 1800, 2400], modo: 'parede' },
  { id: 'balcao', nome: 'Balcão', img: 'balcao', tipos: ['balcao'], larguras: [1200, 1500, 2000, 2500, 3000], modo: 'balcao' },
  { id: 'fogao', nome: 'Fogão', img: 'fogao', tipos: ['fogao'], larguras: [600, 750], modo: 'parede' },
  { id: 'cooktop', nome: 'Cooktop na bancada', img: 'bancada-cooktop', tipos: ['bancada-cooktop'], larguras: [900, 1200, 1500], modo: 'parede' },
  { id: 'bancada', nome: 'Bancada de apoio', img: 'bancada-tijolo', tipos: ['bancada-tijolo', 'bancada', 'bancada-gavetas'], larguras: [800, 1000, 1200, 1500, 2000], modo: 'parede' },
  { id: 'completa', nome: 'Parede completa', img: 'churrasqueira', tipos: [], modo: 'conjunto' },
  { id: 'churrasqueira', nome: 'Churrasqueira', img: 'churrasqueira', tipos: ['churrasqueira', 'churrasqueira-moderna'], larguras: [900, 1000, 1200], modo: 'parede' },
  { id: 'fogao-lenha', nome: 'Fogão a lenha', img: 'fogao-lenha', tipos: ['fogao-lenha'], larguras: [1200, 1400], modo: 'parede' },
  { id: 'forno', nome: 'Forno de pizza', img: 'forno-pizza', tipos: ['forno-pizza'], modo: 'livre' },
  { id: 'geladeira', nome: 'Geladeira ou frigobar', img: 'geladeira', tipos: ['geladeira', 'frigobar'], modo: 'parede' },
  { id: 'mesa', nome: 'Mesa', img: 'mesa-bancos', tipos: ['mesa-bancos', 'mesa-redonda', 'mesa-bistro'], modo: 'livre' },
  { id: 'ilha', nome: 'Ilha', img: 'ilha', tipos: ['ilha'], modo: 'livre' },
  { id: 'armario', nome: 'Armário ou despensa', img: 'despensa', tipos: ['despensa', 'armario-alto', 'prateleiras'], larguras: [600, 800, 1200, 1600], modo: 'parede' },
  { id: 'lavanderia', nome: 'Tanque e máquina', img: 'tanque', tipos: ['tanque', 'maquina'], modo: 'parede' }
]
export interface Ideia { id: string; titulo: string; lado: Lado | null; mods: Mod[]; nota: number; porque: string[]; atencao: string[]; medidas: string }
export const NOME_LADO: Record<Lado, string> = { fundo: 'no fundo', dir: 'na direita', frente: 'na frente', esq: 'na esquerda' }
type R = { x: number; y: number; w: number; d: number }
const bate = (a: R, b: R) => a.x + 5 < b.x + b.w && b.x + 5 < a.x + a.w && a.y + 5 < b.y + b.d && b.y + 5 < a.y + a.d
/** Trechos livres de um lado, medidos do canto esquerdo, para uma peça com esse fundo e essa altura. */
export function trechos(g: Montagem, l: Lado, fundo: number, alt: number, z = 0): [number, number][] {
  const L = compLado(g, l), hz = l === 'fundo' || l === 'frente', faixa: R = l === 'fundo' ? { x: 0, y: 0, w: g.w, d: fundo } : l === 'frente' ? { x: 0, y: g.d - fundo, w: g.w, d: fundo } : l === 'esq' ? { x: 0, y: 0, w: fundo, d: g.d } : { x: g.w - fundo, y: 0, w: fundo, d: g.d }, oc: [number, number][] = []
  const poe = (r: R, f = 0) => { let a = hz ? r.x : r.y, b = a + (hz ? r.w : r.d); a -= f; b += f; oc.push(l === 'fundo' || l === 'dir' ? [a, b] : [L - b, L - a]) }
  for (const m of ativos(g)) {
    const t = tipo(m.t)!, q = dims(m), zb = base(m, g), meu = ladoDe(m.rot) === l
    if (t.onde === 'vao') { if (meu && (m.t !== 'janela' || zb < z + alt - 5)) poe(planta(m)); else if (!meu && m.t !== 'janela') { const p = planta(m), s = ladoDe(m.rot), k = 800, e: R = s === 'fundo' ? { ...p, y: 0, d: k } : s === 'frente' ? { ...p, y: g.d - k, d: k } : s === 'esq' ? { ...p, x: 0, w: k } : { ...p, x: g.w - k, w: k }; if (bate(e, faixa)) poe(e) } continue }
    if (m.t === 'plataforma') { for (const r of [planta(m)]) if (bate(r, faixa)) { const a = hz ? r.x : r.y, b = a + (hz ? r.w : r.d); for (const v of [a, b]) if (v > 5 && v < L - 5) { const e = l === 'fundo' || l === 'dir' ? v : L - v; oc.push([e, e]) } if (hz ? r.y > faixa.y + 5 && r.y < faixa.y + faixa.d - 5 || r.y + r.d > faixa.y + 5 && r.y + r.d < faixa.y + faixa.d - 5 : r.x > faixa.x + 5 && r.x < faixa.x + faixa.w - 5 || r.x + r.w > faixa.x + 5 && r.x + r.w < faixa.x + faixa.w - 5) poe(r) } continue }
    if (m.t === 'quadro-luz' && meu && alt > 1300) { poe(planta(m), 100); continue }
    if (t.chato || t.onde === 'teto' || zb >= z + alt || zb + q.h <= z) continue
    for (const r of pegada(m)) if (bate(r, faixa)) poe(r)
  }
  oc.sort((a, b) => a[0] - b[0]); const o: [number, number][] = []; let p = 0; for (const [a, b] of oc) { if (a - p > 50) o.push([Math.max(0, p), Math.min(L, a)]); p = Math.max(p, b) } if (L - p > 50) o.push([p, L]); return o
}
const cm = (v: number) => trena(Math.round(v / 10) * 10)
function avaliar(g: Montagem, novos: Mod[], extra = 0): { nota: number; porque: string[]; atencao: string[]; erro?: string } {
  const n: Montagem = { ...g, mods: [...g.mods, ...novos] }, ids = new Set(novos.map(m => m.id)), antes = new Set(conferir(g).map(p => p.texto)), pts = conferir(n).filter((p: Ponto) => p.nivel !== 'bom' && (p.ids.some(i => ids.has(i)) || (!antes.has(p.texto) && p.nivel === 'erro'))), erro = pts.find(p => p.nivel === 'erro')
  if (erro) return { nota: -1e6, porque: [], atencao: [], erro: erro.texto }
  let nota = 100 + extra - pts.length * 12; const porque: string[] = [], atencao = pts.map(p => p.texto)
  for (const m of novos) {
    const t = tipo(m.t)!, l = ladoDe(m.rot), nm = nomeMod(m)
    if (t.agua) { const a = perto1(n, m, 'ponto-agua'), e = perto1(n, m, 'ponto-esgoto'); if (!a) atencao.push('Você ainda não marcou onde chega a água. Marque no espaço para eu comparar os lugares.'); else if (a.d < 600) { nota += 26; porque.push(a.d < 60 ? 'O ponto de água já fica atrás dela.' : `O ponto de água está a ${cm(a.d)}.`) } else { nota -= a.d / 130; atencao.push(`A água está a ${cm(a.d)}: o encanador precisa trazer o cano até aqui.`) } if (e) { if (e.d < 600) { nota += 22; porque.push('A saída de esgoto está perto.') } else { nota -= e.d / 90; atencao.push(`O esgoto está a ${cm(e.d)}. O cano precisa de caimento até lá.`) } } }
    if (m.t === 'fogao' || m.t === 'bancada-cooktop' || m.t === 'ilha-cooktop') { const p = perto1(n, m, 'ponto-gas'); if (p) { if (p.d < 1200) { nota += 20; porque.push(p.d < 40 ? 'O ponto de gás já fica atrás.' : `O ponto de gás está a ${cm(p.d)}.`); if (p.d < 40 && ladoDe(p.p.rot) === l) atencao.push('O registro fica atrás da peça. Peça ao profissional para deixar onde dá para fechar sem passar o braço por cima do fogo.') } else { nota -= p.d / 150; atencao.push(`O gás está a ${cm(p.d)}: quem decide o caminho é o profissional de gás.`) } } }
    if (t.fogo) {
      const brasa = t.serv.includes('pedreiro'); if (n.mods.some(x => !x.sai && x.id !== m.id && tipo(x.t)?.fogo && (brasa ? /^fogao$|cooktop/.test(x.t) : tipo(x.t)!.serv.includes('pedreiro')) && longe(x, m) < 300)) nota -= 45
      const jan = n.mods.find(x => x.t === 'cortina' && longe(x, m) < 600); if (jan) nota -= 30
      if (t.onde === 'parede' && g.paredes[l] === 'cheia') { nota += 14; porque.push('Tem parede atrás, que protege a chama do vento.') } else if (t.onde === 'parede' && t.serv.includes('pedreiro')) { nota -= 10; atencao.push('Sem parede inteira atrás, o vento pode jogar a fumaça para dentro.') } else if (t.onde === 'parede') { nota -= 16; atencao.push('Sem parede inteira atrás, o vento atrapalha a chama. Pode pedir um anteparo que não queime.') }
      for (const v of [ladoDe(m.rot) === 'fundo' || ladoDe(m.rot) === 'frente' ? ['esq', 'dir'] : ['fundo', 'frente']].flat() as Lado[]) { const p = planta(m), f = v === 'esq' ? p.x : v === 'dir' ? g.w - p.x - p.w : v === 'fundo' ? p.y : g.d - p.y - p.d; if (g.paredes[v] === 'cheia' && f < 150) { nota -= 10; atencao.push('Está colado no canto: falta lugar para o cabo da panela. Afaste se puder.'); break } }
      const ap = n.mods.filter(x => x.id !== m.id && !x.sai && /^bancada|^ilha/.test(x.t) && longe(m, x) < 60); if (m.t === 'fogao') { if (ap.length) { nota += 16; porque.push('Tem bancada ao lado para apoiar a panela quente.') } else atencao.push('Não há apoio ao lado. Pense em 30 cm de bancada para a panela quente.') }
      const pia = n.mods.filter(x => !x.sai && /pia/.test(x.t)).map(x => longe(m, x)).sort((a, b) => a - b)[0]; if (pia !== undefined) { if (pia >= 300 && pia <= 2200) { nota += 10; porque.push(`Fica a ${cm(pia)} da pia: perto sem respingar.`) } else if (pia < 100 && m.t !== 'bancada-cooktop') { nota -= 6; atencao.push('Está encostado na pia. Água pode espirrar em panela com óleo.') } }
      if (n.cobertura === 'sape') nota -= 40
    } else if (/pia/.test(m.t)) { const f = n.mods.filter(x => !x.sai && tipo(x.t)?.fogo && x.id !== m.id).map(x => longe(m, x)).sort((a, b) => a - b)[0]; if (f !== undefined && f >= 300 && f <= 2200) { nota += 10; porque.push(`Fica a ${cm(f)} do fogo: perto sem respingar.`) } }
    if (/pia|tanque/.test(m.t)) { const j = n.mods.find(x => x.t === 'janela' && !x.sai && ladoDe(x.rot) === l && longe(x, m) < 700); if (j) { nota += 9; porque.push('Fica embaixo da janela, com luz natural.') } else if (g.paredes[l] === 'nao') { nota += 3; porque.push('Fica no lado aberto, com bastante luz.') } }
    if (t.frente) { const v = livreNaFrente(n, m); if (v >= 1200) { nota += 6; porque.push(v >= 4000 ? 'A frente fica totalmente livre.' : `Sobram ${cm(v)} livres na frente.`) } else if (v >= t.frente) porque.push(`Sobram ${cm(v)} livres na frente.`) }
    if (t.onde === 'parede' && !t.fogo && g.paredes[l] === 'cheia' && !/balcao/.test(m.t)) nota += 5
    if (t.serv.includes('comprar') && (m.t.startsWith('geladeira') || m.t === 'frigobar')) { const p = perto1(n, m, 'tomada'); if (p && p.d < 900) { nota += 12; porque.push(`Há tomada a ${cm(p.d)}.`) } else atencao.push('Não há tomada marcada por perto. O eletricista precisa pôr uma.') }
    if (g.base !== 'interno' && g.paredes[l] === 'nao' && t.onde === 'parede' && (/geladeira|frigobar|maquina|adega|lava/.test(m.t) || t.serv.includes('marceneiro'))) { nota -= 14; atencao.push('No lado aberto pega sol e chuva de vento. Móvel e aparelho estragam mais rápido.') }
    const h = nivel(n, m.x, m.y); if (h) porque.push(`${nm} fica inteira na parte mais alta do piso.`)
  }
  return { nota, porque: [...new Set(porque)], atencao: [...new Set(atencao)] }
}
/** Posições que valem a pena testar num trecho: pontas, meio, junto da água, do gás e do fogo. */
function posicoes(g: Montagem, l: Lado, [a, b]: [number, number], w: number): number[] {
  const s = new Set([a, b - w, (a + b - w) / 2]), L = compLado(g, l); for (const m of ativos(g)) { const t = tipo(m.t)!; if (!(t.ponto || t.fogo || t.agua || m.t === 'janela')) continue; const p = planta(m), c = l === 'fundo' ? p.x + p.w / 2 : l === 'frente' ? L - p.x - p.w / 2 : l === 'dir' ? p.y + p.d / 2 : L - p.y - p.d / 2, q = l === 'fundo' || l === 'frente' ? p.w / 2 : p.d / 2; s.add(c - w / 2); if (t.fogo || t.agua) { s.add(c + q + 400); s.add(c - q - 400 - w) } }
  return [...new Set([...s].map(v => v <= a ? a : v >= b - w ? b - w : Math.round(v / 10) * 10))]
}
export function sugerir(d: Desejo, g: Montagem, max = 6): { ideias: Ideia[]; nao?: string } {
  const o: Ideia[] = []; let motivo = ''
  const poe = (chave: string, titulo: string, lado: Lado | null, mods: Mod[], extra = 0) => { const a = avaliar(g, mods, extra); if (a.erro) { motivo ||= a.erro; return } const m = mods[0], i: Ideia = { id: chave, titulo, lado, mods, nota: a.nota, porque: a.porque, atencao: a.atencao, medidas: mods.length === 1 ? `${trena(dims(m).w)} de largura, ${trena(dims(m).d)} de fundo, ${trena(dims(m).h)} de altura` : mods.map(x => `${nomeMod(x)} ${trena(dims(x).w)}`).join(' + ') }, k = o.findIndex(x => x.id === chave); if (k < 0) o.push(i); else if (o[k].nota < i.nota) o[k] = i }
  if (d.modo === 'livre') { for (const t of d.tipos) { const m = colocar(t, g); if (tipo(t)!.fogo) for (const l of LADOS) for (const s of trechos(g, l, tipo(t)!.d, tipo(t)!.h)) if (s[1] - s[0] >= tipo(t)!.w) for (const e of posicoes(g, l, s, tipo(t)!.w)) poe(`${t}-${l}`, `${tipo(t)!.nome} ${NOME_LADO[l]}`, l, [porEsquerda({ id: uid(), t, x: 0, y: 0, rot: 0 }, g, l, e)], 12 + (g.paredes[l] === 'cheia' ? 14 : 0) + (e <= s[0] || e >= s[1] - tipo(t)!.w ? 6 : 0)); if (m) poe(t, `${tipo(t)!.nome}${tipo(t)!.fogo ? ', solto no espaço' : ''}`, null, [m]) } }
  else if (d.modo === 'balcao') {
    for (const l of LADOS) {
      if (g.paredes[l] === 'meia') { const h = g.real?.muros[l]?.h ?? 1000; if (h >= 800 && h <= 1200) for (const s of trechos(g, l, 350, h + 60, h - 60)) { const w = Math.min(s[1] - s[0], 4000); if (w >= 700) { const m = porEsquerda({ id: uid(), t: 'tampo-mureta', x: 0, y: 0, rot: 0, w: Math.floor(w / 10) * 10, z: h + 35 }, g, l, s[0] + (s[1] - s[0] - w) / 2); poe('mureta-' + l, `Tampo na mureta ${NOME_LADO[l]}`, l, [m], 34); const y = o.find(i => i.id === 'mureta-' + l); if (y && !y.porque[0]?.startsWith('Aproveita')) y.porque.unshift('Aproveita a mureta que você já tem: só falta o tampo.') } } continue }
      if (g.paredes[l] !== 'nao') continue
      for (const s of trechos(g, l, 450, 1100)) for (const w of [...tipo('balcao')!.lw![1] < s[1] - s[0] ? [] : [Math.floor((s[1] - s[0]) / 50) * 50], ...d.larguras!]) { if (w < 1000 || w > s[1] - s[0]) continue; for (const e of new Set([s[0], s[1] - w])) { const b = porEsquerda({ id: uid(), t: 'balcao', x: 0, y: 0, rot: 0, w }, g, l, e), livre = compLado(g, l) - w; poe('balcao-' + l, `Balcão ${NOME_LADO[l]}`, l, [{ ...b, rot: (rotDe[l] + 180) % 360 }], Math.min(w, 2500) / 200 + (livre >= 800 ? 12 : 0) + (l === 'frente' ? 5 : 0)); const y = o.find(i => i.id === 'balcao-' + l); if (y && y.mods[0].id === b.id) { y.porque.unshift('Fica no lado aberto: dá para servir quem está fora.'); if (livre >= 700) y.porque.push(`Ainda sobram ${cm(livre)} de passagem desse lado.`) } } }
    }
    const m = colocar('balcao', g); if (m) poe('balcao-solto', 'Balcão solto, dividindo o espaço', null, [m], -6)
  } else if (d.modo === 'conjunto') {
    const lugar = /lavanderia|garagem/.test(g.real?.tipo ?? '') ? 'servico' as const : g.real?.tipo === 'cozinha' ? 'cozinha' as const : 'quiosque' as const
    for (const l of LADOS) for (const c of CONJUNTOS.filter(c => c.para.includes(lugar))) for (const inv of [false, true]) {
      const fundo = Math.max(...c.base.map(([t]) => tipo(t)!.d)), alt = Math.max(...c.base.map(([t]) => tipo(t)!.h)); for (const s of trechos(g, l, fundo, alt)) { const L = s[1] - s[0]; if (L < c.min) continue; const fixo = c.base.reduce((a, b) => a + (b[2] ? 0 : b[1]), 0), el = c.base.filter(b => b[2]).length, ws = c.base.map(([t, w, e]) => { if (!e) return w; const q = tipo(t)!.lw!; return Math.min(q[1], 2600, Math.max(q[0], Math.floor((L - fixo) / el / 50) * 50)) }), tot = ws.reduce((a, b) => a + b, 0); if (tot > L + 1) continue
        let p = s[0] + (L - tot) / 2; const seq = c.base.map(([t], i) => ({ t, w: ws[i] })); if (inv) seq.reverse(); const ms = seq.map(({ t, w }) => { const m = porEsquerda({ id: uid(), t, x: 0, y: 0, rot: 0, w }, g, l, p); p += w; return m }); poe(`${c.id}-${l}`, `${c.nome}, ${NOME_LADO[l]}`, l, ms) }
    }
  } else for (const t of d.tipos) for (const l of LADOS) {
    const q = tipo(t)!; if (q.onde === 'alto' && g.paredes[l] !== 'cheia') continue; const z = q.z ?? 0
    for (const s of trechos(g, l, q.d, q.h, z)) { const L = s[1] - s[0], ws = q.lw ? [...new Set([...(d.larguras ?? [q.w]), Math.floor(L / 50) * 50])].filter(w => w >= q.lw![0] && w <= Math.min(q.lw![1], 2600) && w <= L) : q.w <= L ? [q.w] : []; for (const w of ws) for (const e of posicoes(g, l, s, w)) poe(`${t}-${l}`, `${q.nome} ${NOME_LADO[l]}`, l, [porEsquerda({ id: uid(), t, x: 0, y: 0, rot: 0, ...(q.lw ? { w } : {}) }, g, l, e)], q.lw && !q.fogo ? Math.min(w, 1800) / 150 : 0) }
  }
  o.sort((a, b) => b.nota - a.nota); const lista = o.slice(0, max); if (lista.length) return { ideias: lista }
  const q = d.tipos.map(t => tipo(t)!).filter(Boolean); if (d.modo !== 'livre' && q.length) { const maior = Math.max(0, ...LADOS.flatMap(l => trechos(g, l, q[0].d, q[0].h, q[0].z ?? 0).map(s => s[1] - s[0]))), min = Math.min(...q.map(x => x.lw?.[0] ?? x.w)); if (maior < min) return { ideias: [], nao: `Precisa de ${trena(min)} livres seguidos. O maior trecho livre do seu espaço tem ${cm(maior)}.` }; if (q.every(x => x.h > g.h)) return { ideias: [], nao: `A peça tem ${trena(q[0].h)} de altura e o seu espaço tem ${trena(g.h)}.` } }
  return { ideias: [], nao: motivo || 'Não achei um lugar em que caiba e ainda sobre passagem. Tire algo do espaço ou escolha outra peça.' }
}
/** Onde a peça fica, em palavras e medidas, como se marca com a trena. */
export function onde(m: Mod, g: Montagem): string {
  const t = tipo(m.t)!, p = planta(m); if (t.onde === 'livre' || t.onde === 'teto') { const h = (v: number, n: string) => v < 15 ? `encostado ${n === 'fundo' ? 'no fundo' : 'na esquerda'}` : `a ${trena(Math.round(v))} ${n === 'fundo' ? 'do fundo' : 'da esquerda'}`; return `${h(p.x, 'esquerda')} e ${h(p.y, 'fundo')}` }
  const l = ladoDe(m.rot), e = daEsquerda(m, g); return `${{ fundo: 'lado do fundo', dir: 'lado direito', frente: 'lado da frente', esq: 'lado esquerdo' }[l]}, ${e < 8 ? 'encostada no canto esquerdo' : `a ${trena(e)} do canto esquerdo`}`
}
