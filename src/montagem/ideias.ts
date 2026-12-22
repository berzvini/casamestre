import type { Lado, Mod, Montagem } from './tipos'
import { LADOS } from './tipos'
import { base, dims, fundoUtil, nivel, nomeMod, passaGente, planta, parte, soltar, temAgua, temFogo, temGas, temPia, itens, tipo, tipoItem } from './modulos'
import { ALV, blocoDe, eixos, noEixo } from './alvenaria'
import { ativos, beiras, compLado, conferir, daEsquerda, ladoDe, livreNaFrente, longe, pegada, perto1, porEsquerda, rotDe, type Ponto } from './regras'
import { CONJUNTOS, colocar } from './colocar'
import { trena, uid } from '../domain/util'
/* Sugestões calculadas em cima do espaço real. Cada motivo exibido vem de uma medida do desenho; nada é opinião solta. */
export interface Desejo { id: string; nome: string; img: string; tipos: string[]; grupo: string; larguras?: number[]; modo: 'parede' | 'balcao' | 'livre' | 'conjunto' | 'vao' | 'canto'; /** só em lado aberto */ aberto?: boolean; /** só fora de casa */ fora?: string; busca?: string; /** largura que o app prefere: nada de ocupar a parede toda sem pedir */ pref?: number; /** já vem com isto em cima, solto para mudar */ com?: string[] }
const D = (id: string, nome: string, img: string, grupo: string, modo: Desejo['modo'], tipos: string[], x: Partial<Desejo> = {}): Desejo => ({ id, nome, img, grupo, modo, tipos, ...x })
export const GRUPOS_D = ['Pia e bancada', 'Fogo', 'Abrir na parede', 'Feito de tijolo', 'Mesas e bancos', 'Guardar', 'Aparelhos e lavanderia', 'Jardim e lazer', 'Banheiro', 'Acabar e enfeitar']
export const DESEJOS: Desejo[] = [
  D('bancada', 'Bancada', 'bancada-tijolo', 'Pia e bancada', 'parede', ['bancada-tijolo', 'bancada'], { larguras: [600, 800, 1000, 1200, 1500, 2000], pref: 1200, busca: 'balcão apoio pia cooktop' }),
  D('solta', 'Balcão solto ou ilha de tijolo', 'bancada-tijolo-solta', 'Pia e bancada', 'livre', ['bancada-tijolo-solta'], { busca: 'península ilha bancada sob medida meio' }),
  D('pia', 'Pia', 'bancada-tijolo-pia', 'Pia e bancada', 'parede', ['bancada-tijolo', 'bancada'], { larguras: [700, 800, 1000, 1200, 1500], pref: 1000, com: ['cuba'], busca: 'cuba torneira' }),
  D('balcao', 'Balcão', 'balcao', 'Pia e bancada', 'balcao', ['balcao'], { larguras: [1000, 1200, 1500, 2000, 2500], pref: 1500, busca: 'bar' }),
  D('churrasqueira', 'Churrasqueira', 'churrasqueira', 'Fogo', 'parede', ['churrasqueira', 'churrasqueira-moderna'], { larguras: [900, 1000, 1200] }),
  D('embutida', 'Churrasqueira embutida', 'boca-churrasqueira', 'Fogo', 'vao', ['boca-churrasqueira'], { larguras: [600, 800, 1000], busca: 'quadrado buraco boca parede' }),
  D('fogao', 'Fogão', 'fogao', 'Fogo', 'parede', ['fogao'], { larguras: [600, 750] }),
  D('cooktop', 'Cooktop na bancada', 'bancada-cooktop', 'Pia e bancada', 'parede', ['bancada-tijolo', 'bancada'], { larguras: [800, 900, 1000, 1200, 1500], pref: 1000, com: ['cooktop'], busca: 'fogão gás' }),
  D('bancada-l', 'Bancada em L', 'bancada-tijolo', 'Pia e bancada', 'canto', ['bancada-tijolo', 'bancada-tijolo-pia'], { busca: 'canto' }),
  D('completa', 'Parede completa', 'churrasqueira', 'Pia e bancada', 'conjunto', []),
  D('ilha', 'Ilha', 'ilha', 'Pia e bancada', 'livre', ['ilha']), D('ilha-fogo', 'Ilha com cooktop', 'ilha-cooktop', 'Pia e bancada', 'livre', ['ilha'], { com: ['cooktop'] }),
  D('fogao-lenha', 'Fogão a lenha', 'fogao-lenha', 'Fogo', 'parede', ['fogao-lenha'], { larguras: [1200, 1400] }),
  D('parrilla', 'Grelha argentina', 'parrilla', 'Fogo', 'parede', ['parrilla'], { larguras: [1000, 1300, 1500], busca: 'parrilla' }),
  D('forno', 'Forno de pizza', 'forno-pizza', 'Fogo', 'livre', ['forno-pizza']),
  D('lareira', 'Lareira', 'lareira', 'Fogo', 'parede', ['lareira'], { larguras: [1000, 1300, 1600] }),
  D('fogueira', 'Fogueira de piso', 'fogueira', 'Fogo', 'livre', ['fogueira'], { fora: 'Fogueira só em lugar aberto. Escolha um quintal ou quiosque.' }),
  D('lenheiro', 'Lenheiro', 'lenheiro', 'Fogo', 'parede', ['lenheiro'], { pref: 1000, larguras: [800, 1000, 1200, 1600], busca: 'lenha carvão guardar' }),
  D('casinha-gas', 'Casinha do botijão', 'casinha-gas', 'Fogo', 'parede', ['casinha-gas'], { larguras: [800, 1200], fora: 'O botijão fica do lado de fora da casa, em lugar ventilado. Desenhe o quintal ou a área externa.', busca: 'gás' }),
  D('abertura', 'Abertura na parede', 'abertura', 'Abrir na parede', 'vao', ['abertura'], { larguras: [600, 1000, 1500, 2000], busca: 'quadrado buraco vão' }),
  D('nicho', 'Nicho', 'nicho', 'Abrir na parede', 'vao', ['nicho'], { larguras: [400, 600, 900, 1200], busca: 'prateleira embutida' }),
  D('passa-prato', 'Passa-prato', 'passa-prato', 'Abrir na parede', 'vao', ['passa-prato'], { larguras: [1000, 1500, 2000], busca: 'janela balcão' }),
  D('cobogo', 'Cobogó', 'cobogo', 'Abrir na parede', 'vao', ['cobogo'], { larguras: [600, 1000, 1600], busca: 'elemento vazado' }),
  D('janela', 'Janela', 'janela', 'Abrir na parede', 'vao', ['janela', 'janela-alta'], { larguras: [600, 1000, 1200, 1500] }),
  D('porta', 'Porta ou passagem', 'porta', 'Abrir na parede', 'vao', ['porta', 'passagem', 'porta-vidro']),
  D('mureta', 'Mureta', 'mureta', 'Feito de tijolo', 'parede', ['mureta'], { larguras: [1000, 1500, 2000, 2500], aberto: true, busca: 'muro' }),
  D('floreira', 'Floreira de tijolo', 'floreira-tijolo', 'Feito de tijolo', 'parede', ['floreira-tijolo'], { pref: 1500, larguras: [1000, 1500, 2000], fora: 'Floreira de tijolo molha a base. Faça do lado de fora.', busca: 'jardineira plantas' }),
  D('banco-tijolo', 'Banco de tijolo', 'banco-tijolo', 'Feito de tijolo', 'parede', ['banco-tijolo'], { pref: 1500, larguras: [1000, 1500, 2000, 2500], busca: 'alvenaria assento' }),
  D('mesa-tijolo', 'Mesa fixa de tijolo', 'mesa-tijolo', 'Feito de tijolo', 'livre', ['mesa-tijolo']),
  D('mesa', 'Mesa', 'mesa-bancos', 'Mesas e bancos', 'livre', ['mesa-bancos', 'mesa-redonda', 'mesa-bistro']),
  D('mesa-dobravel', 'Mesa dobrável', 'mesa-dobravel', 'Mesas e bancos', 'parede', ['mesa-dobravel'], { pref: 900, larguras: [600, 900, 1200] }),
  D('banco', 'Banco comprido', 'banco', 'Mesas e bancos', 'livre', ['banco']),
  D('armario', 'Armário ou despensa', 'despensa', 'Guardar', 'parede', ['despensa', 'armario-alto', 'prateleiras'], { pref: 800, larguras: [600, 800, 1200, 1600] }),
  D('prateleiras', 'Prateleiras', 'prateleiras', 'Guardar', 'parede', ['prateleiras'], { pref: 900, larguras: [600, 900, 1200, 1600] }),
  D('oficina', 'Bancada de oficina', 'bancada-oficina', 'Guardar', 'parede', ['bancada-oficina', 'painel-ferramentas', 'estante-metal']),
  D('geladeira', 'Geladeira ou frigobar', 'geladeira', 'Aparelhos e lavanderia', 'parede', ['geladeira', 'frigobar']),
  D('adega', 'Adega', 'adega', 'Aparelhos e lavanderia', 'parede', ['adega'], { busca: 'vinho' }), D('coifa', 'Coifa', 'coifa', 'Aparelhos e lavanderia', 'parede', ['coifa']),
  D('lavanderia', 'Tanque e máquina', 'tanque', 'Aparelhos e lavanderia', 'parede', ['tanque', 'maquina', 'lava-seca']),
  D('horta', 'Horta', 'horta', 'Jardim e lazer', 'livre', ['horta']), D('canteiro', 'Canteiro', 'canteiro', 'Jardim e lazer', 'parede', ['canteiro']), D('jardim-vertical', 'Jardim vertical', 'jardim-vertical', 'Jardim e lazer', 'parede', ['jardim-vertical']),
  D('pergolado', 'Pergolado', 'pergolado-mod', 'Jardim e lazer', 'livre', ['pergolado-mod'], { fora: 'Pergolado é para fora de casa.' }), D('deck', 'Deck', 'deck-mod', 'Jardim e lazer', 'livre', ['deck-mod'], { fora: 'Deck é para fora de casa.' }),
  D('ducha', 'Ducha', 'ducha', 'Jardim e lazer', 'parede', ['ducha'], { fora: 'Esta ducha é de jardim. Desenhe a área externa.' }), D('rede', 'Rede', 'rede', 'Jardim e lazer', 'livre', ['rede']), D('balanco', 'Balanço', 'balanco', 'Jardim e lazer', 'livre', ['balanco']),
  D('cachorro', 'Casa de cachorro', 'casa-cachorro', 'Jardim e lazer', 'livre', ['casa-cachorro'], { busca: 'pet canil' }),
  D('lavatorio', 'Lavatório', 'lavatorio', 'Banheiro', 'parede', ['lavatorio'], { busca: 'lavabo pia' }), D('box', 'Box com chuveiro', 'box', 'Banheiro', 'parede', ['box']), D('sanitario', 'Vaso sanitário', 'vaso', 'Banheiro', 'parede', ['vaso']),
  D('ripado', 'Painel ripado', 'painel-ripado', 'Acabar e enfeitar', 'parede', ['painel-ripado'], { larguras: [1000, 1500, 2000, 2500], busca: 'madeira parede' }),
  D('guarda-corpo', 'Guarda-corpo', 'guarda-corpo', 'Acabar e enfeitar', 'parede', ['guarda-corpo'], { larguras: [1000, 1500, 2000, 2500], aberto: true, busca: 'grade proteção' }),
  D('luz', 'Luzes', 'varal-luz', 'Acabar e enfeitar', 'livre', ['varal-luz', 'pendente', 'spots'])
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
    if (t.onde === 'vao') { if (meu && (passaGente(m) || (zb < z + alt - 5 && zb + q.h > z + 5))) poe(planta(m)); else if (!meu && passaGente(m)) { const p = planta(m), s = ladoDe(m.rot), k = 800, e: R = s === 'fundo' ? { ...p, y: 0, d: k } : s === 'frente' ? { ...p, y: g.d - k, d: k } : s === 'esq' ? { ...p, x: 0, w: k } : { ...p, x: g.w - k, w: k }; if (bate(e, faixa)) poe(e) } continue }
    if (m.t === 'plataforma') { for (const r of [planta(m)]) if (bate(r, faixa)) { const a = hz ? r.x : r.y, b = a + (hz ? r.w : r.d); for (const v of [a, b]) if (v > 5 && v < L - 5) { const e = l === 'fundo' || l === 'dir' ? v : L - v; oc.push([e, e]) } if (hz ? r.y > faixa.y + 5 && r.y < faixa.y + faixa.d - 5 || r.y + r.d > faixa.y + 5 && r.y + r.d < faixa.y + faixa.d - 5 : r.x > faixa.x + 5 && r.x < faixa.x + faixa.w - 5 || r.x + r.w > faixa.x + 5 && r.x + r.w < faixa.x + faixa.w - 5) poe(r) } continue }
    if (m.t === 'quadro-luz' && meu && alt > 1300) { poe(planta(m), 100); continue }
    if (t.chato || t.onde === 'teto' || zb >= z + alt || zb + q.h <= z) continue
    for (const r of pegada(m)) if (bate(r, faixa)) poe(r)
  }
  oc.sort((a, b) => a[0] - b[0]); const o: [number, number][] = []; let p = 0; for (const [a, b] of oc) { if (a - p > 50) o.push([Math.max(0, p), Math.min(L, a)]); p = Math.max(p, b) } if (L - p > 50) o.push([p, L]); return o
}
const AT: Record<string, string> = { 'guarda-corpo': 'Onde há risco de queda, altura e resistência seguem norma. O serralheiro confirma.', mureta: 'Mureta não substitui guarda-corpo onde há risco de queda.', 'casinha-gas': 'O profissional de gás confirma o lugar e a ventilação antes de construir.', 'mesa-dobravel': 'A parede precisa aguentar bucha e peso. Em parede de gesso, precisa de reforço.', lareira: 'A chaminé precisa passar pelo telhado ou pela parede. Um profissional define o caminho.' }, d0 = (t: string): string | undefined => AT[t]
const cm = (v: number) => trena(Math.round(v / 10) * 10)
function avaliar(g: Montagem, novos: Mod[], extra = 0): { nota: number; porque: string[]; atencao: string[]; erro?: string } {
  const n: Montagem = { ...g, mods: [...g.mods, ...novos] }, ids = new Set(novos.map(m => m.id)), antes = new Set(conferir(g).map(p => p.texto)), pts = conferir(n).filter((p: Ponto) => p.nivel !== 'bom' && (p.ids.some(i => ids.has(i)) || (!antes.has(p.texto) && p.nivel === 'erro'))), erro = pts.find(p => p.nivel === 'erro')
  if (erro) return { nota: -1e6, porque: [], atencao: [], erro: erro.texto }
  let nota = 100 + extra - pts.length * 12; const porque: string[] = [], atencao = pts.map(p => p.texto)
  for (const m of novos) {
    const t = tipo(m.t)!, l = ladoDe(m.rot), nm = nomeMod(m)
    const mp = parte(m, 'cuba'), mc = parte(m, 'cooktop'); if (temAgua(m)) { const a = perto1(n, mp, 'ponto-agua'), e = perto1(n, mp, 'ponto-esgoto'); if (!a) atencao.push('Você ainda não marcou onde chega a água. Marque no espaço para eu comparar os lugares.'); else if (a.d < 600) { nota += 26 - a.d / 20; porque.push(a.d < 120 ? 'O ponto de água já fica atrás dela.' : `O ponto de água está a ${cm(a.d)}.`) } else { nota -= a.d / 130; atencao.push(`A água está a ${cm(a.d)}: o encanador precisa trazer o cano até aqui.`) } if (e) { if (e.d < 600) { nota += 22; porque.push('A saída de esgoto está perto.') } else { nota -= e.d / 90; atencao.push(`O esgoto está a ${cm(e.d)}. O cano precisa de caimento até lá.`) } } }
    if (temGas(m)) { const p = perto1(n, mc, 'ponto-gas'); if (p) { if (p.d < 1200) { nota += 20; porque.push(p.d < 40 ? 'O ponto de gás já fica atrás.' : `O ponto de gás está a ${cm(p.d)}.`); if (p.d < 40 && ladoDe(p.p.rot) === l) atencao.push('O registro fica atrás da peça. Peça ao profissional para deixar onde dá para fechar sem passar o braço por cima do fogo.') } else { nota -= p.d / 150; atencao.push(`O gás está a ${cm(p.d)}: quem decide o caminho é o profissional de gás.`) } } }
    if (temFogo(m)) {
      const brasa = !!t.fogo && t.serv.includes('pedreiro'); if (n.mods.some(x => !x.sai && x.id !== m.id && temFogo(x) && (brasa ? temGas(x) : tipo(x.t)!.serv.includes('pedreiro')) && longe(parte(x, 'cooktop'), mc) < 300)) nota -= 45
      const jan = n.mods.find(x => x.t === 'cortina' && longe(x, mc) < 600); if (jan) nota -= 30
      if (t.onde === 'parede' && g.paredes[l] === 'cheia') { nota += 14; porque.push('Tem parede atrás, que protege a chama do vento.') } else if (t.onde === 'parede' && brasa) { nota -= 10; atencao.push('Sem parede inteira atrás, o vento pode jogar a fumaça para dentro.') } else if (t.onde === 'parede') { nota -= 16; atencao.push('Sem parede inteira atrás, o vento atrapalha a chama. Pode pedir um anteparo que não queime.') }
      for (const v of [ladoDe(m.rot) === 'fundo' || ladoDe(m.rot) === 'frente' ? ['esq', 'dir'] : ['fundo', 'frente']].flat() as Lado[]) { const p = planta(mc), f = v === 'esq' ? p.x : v === 'dir' ? g.w - p.x - p.w : v === 'fundo' ? p.y : g.d - p.y - p.d; if (g.paredes[v] === 'cheia' && f < 150) { nota -= 10; atencao.push('Está colado no canto: falta lugar para o cabo da panela. Afaste se puder.'); break } }
      const ap = n.mods.filter(x => x.id !== m.id && !x.sai && /^bancada|^ilha/.test(x.t) && longe(m, x) < 60); if (m.t === 'fogao') { if (ap.length) { nota += 16; porque.push('Tem bancada ao lado para apoiar a panela quente.') } else atencao.push('Não há apoio ao lado. Pense em 30 cm de bancada para a panela quente.') }
      const pia = n.mods.filter(x => !x.sai && temPia(x) && x.id !== m.id).map(x => longe(mc, parte(x, 'cuba'))).sort((a, b) => a - b)[0]; if (pia !== undefined) { if (pia >= 300 && pia <= 2200) { nota += 10; porque.push(`Fica a ${cm(pia)} da pia: perto sem respingar.`) } else if (pia < 100 && m.t === 'fogao') { nota -= 6; atencao.push('Está encostado na pia. Água pode espirrar em panela com óleo.') } }
      if (n.cobertura === 'sape') nota -= 40
    } else if (temPia(m)) { const f = n.mods.filter(x => !x.sai && temFogo(x) && x.id !== m.id).map(x => longe(mp, parte(x, 'cooktop'))).sort((a, b) => a - b)[0]; if (f !== undefined && f >= 300 && f <= 2200) { nota += 10; porque.push(`Fica a ${cm(f)} do fogo: perto sem respingar.`) } }
    if (temPia(m) || m.t === 'tanque') { const j = n.mods.find(x => x.t === 'janela' && !x.sai && ladoDe(x.rot) === l && longe(x, mp) < 700); if (j) { nota += 9; porque.push('Fica embaixo da janela, com luz natural.') } else if (g.paredes[l] === 'nao') { nota += 3; porque.push('Fica no lado aberto, com bastante luz.') } }
    if (t.frente) { const v = livreNaFrente(n, m); if (v >= 1200) { nota += 6; porque.push(v >= 4000 ? 'A frente fica totalmente livre.' : `Sobram ${cm(v)} livres na frente.`) } else if (v >= t.frente) porque.push(`Sobram ${cm(v)} livres na frente.`) }
    if (t.onde === 'parede' && !temFogo(m) && g.paredes[l] === 'cheia' && !/balcao/.test(m.t)) nota += 5
    if (t.serv.includes('comprar') && (m.t.startsWith('geladeira') || m.t === 'frigobar')) { const p = perto1(n, m, 'tomada'); if (p && p.d < 900) { nota += 12; porque.push(`Há tomada a ${cm(p.d)}.`) } else atencao.push('Não há tomada marcada por perto. O eletricista precisa pôr uma.') }
    if (g.base !== 'interno' && g.paredes[l] === 'nao' && t.onde === 'parede' && (/geladeira|frigobar|maquina|adega|lava/.test(m.t) || t.serv.includes('marceneiro'))) { nota -= 14; atencao.push('No lado aberto pega sol e chuva de vento. Móvel e aparelho estragam mais rápido.') }
    if (t.onde === 'vao') { const q = dims(m), sai = q.d - 130, em = n.mods.find(x => !x.sai && x.id !== m.id && /^bancada|^ilha|^balcao/.test(x.t) && ladoDe(x.rot) === l && Math.abs(daEsquerda(x, n) + dims(x).w / 2 - daEsquerda(m, n) - q.w / 2) < (q.w + dims(x).w) / 2 - 60)
      if (em && !passaGente(m)) { nota += 12; porque.push(`Fica em cima de ${nomeMod(em).toLowerCase()}, que serve de apoio.`) } if (['boca-churrasqueira', 'nicho'].includes(m.t) && sai > 0) atencao.push(`Atrás da parede a caixa avança uns ${cm(sai)}. Veja se o outro lado está livre e é seu.`)
      atencao.push('Abrir parede é com profissional: ela pode segurar o telhado ou ter cano dentro.') }
    else { const bc = n.mods.find(x => x.t === 'boca-churrasqueira' && !x.sai && !novos.includes(x) && ladoDe(x.rot) === l && daEsquerda(m, n) <= daEsquerda(x, n) + 60 && daEsquerda(m, n) + dims(m).w >= daEsquerda(x, n) + dims(x).w - 60 && dims(m).h <= base(x, n) + 20); if (bc && /^bancada-tijolo/.test(m.t)) { nota += 14; porque.push('Fica embaixo da churrasqueira embutida: serve de apoio para a carne e segura a cinza.') } }
    if (d0(m.t)) atencao.push(d0(m.t)!)
    const h = nivel(n, m.x, m.y); if (h && t.onde !== 'vao') porque.push(`${nm} fica inteira na parte mais alta do piso.`)
  }
  return { nota, porque: [...new Set(porque)], atencao: [...new Set(atencao)] }
}
/** Posições que valem a pena testar num trecho: pontas, meio, junto da água, do gás e do fogo. */
function posicoes(g: Montagem, l: Lado, [a, b]: [number, number], w: number): number[] {
  const s = new Set([a, b - w, (a + b - w) / 2]), L = compLado(g, l); for (const m of ativos(g)) { const t = tipo(m.t)!; if (!(t.ponto || t.fogo || t.agua || m.t === 'janela')) continue; const p = planta(m), c = l === 'fundo' ? p.x + p.w / 2 : l === 'frente' ? L - p.x - p.w / 2 : l === 'dir' ? p.y + p.d / 2 : L - p.y - p.d / 2, q = l === 'fundo' || l === 'frente' ? p.w / 2 : p.d / 2; s.add(c - w / 2); if (t.fogo || t.agua) { s.add(c + q + 400); s.add(c - q - 400 - w) } }
  return [...new Set([...s].map(v => v <= a ? a : v >= b - w ? b - w : Math.round(v / 10) * 10))]
}
/** Lugar livre em cima da bancada para mais uma peça: perto do cano ou do gás, e com pia longe do fogo. */
export function porItem(m: Mod, t: string, g: Montagem, fixo?: { w: number; d: number }): Mod | null {
  const q = tipoItem(t)!, { w } = dims(m), d = fundoUtil(m), [be, bd] = q.furo ? beiras(m, g) : [0, 0], ex = q.furo && m.sob?.ap && ALV.has(m.t) ? eixos(m, g).x.map(v => v + w / 2) : [], eb = blocoDe(g).e, its = itens(m), op = fixo ? [fixo] : [{ w: q.w, d: q.d }, ...[...q.tam].reverse().map(([, a, c]) => ({ w: a, d: c })).filter(x => x.w < q.w), { w: Math.max(q.lw[0], Math.floor((w - be - bd) / 10) * 10), d: Math.max(q.ld[0], Math.min(q.d, d - q.folga)) }], ao = (p: string) => { const x = g.mods.filter(k => k.t === p && !k.sai && ladoDe(k.rot) === ladoDe(m.rot)).map(k => noEixo(m, k.x, k.y) + w / 2).sort((i, j) => Math.abs(i - w / 2) - Math.abs(j - w / 2))[0]; return x === undefined ? undefined : Math.min(w, Math.max(0, x)) }
  for (const o of op) { if (o.d > d - q.folga) o.d = d - q.folga; if (o.d < q.ld[0]) continue; const outro = its.find(i => i.t === (t === 'cuba' ? 'cooktop' : 'cuba')), alvo = (t === 'cuba' ? ao('ponto-agua') : t === 'cooktop' ? ao('ponto-gas') : undefined) ?? (outro ? (outro.x > w / 2 ? 0 : w) : its.length ? w : w >= 1500 ? w * .3 : w / 2); let best = -1, nota = 9e9
    for (let x = Math.ceil((be + o.w / 2) / 10) * 10; x <= w - bd - o.w / 2; x += 10) { let n = Math.abs(x - alvo); if (ex.some(v => Math.abs(v - x) < (o.w + eb) / 2)) n = 9e9; for (const i of its) { const v = Math.abs(x - i.x) - (o.w + i.w) / 2; if (v < 40) n = 9e9; else if (v < 300 && t !== i.t && ['cuba', 'cooktop'].includes(t) && ['cuba', 'cooktop'].includes(i.t)) n += 5000 - v } if (n < nota && n < 9e9) { nota = n; best = x } }
    if (best >= 0 && nota < 9e9) return { ...m, em: [...its, { id: uid(), t, x: best, w: o.w, d: o.d }] } }
  return null
}
/** Depois de mudar o tamanho da bancada, traz de volta para dentro o que ficou para fora. */
export function ajeitar(m: Mod, g: Montagem): Mod { if (!m.em?.length && !m.sob?.ap) return m; const w = dims(m).w, [e, d] = beiras(m, g), ap = m.sob?.ap?.filter(v => v > e && v < w - d); return { ...m, ...(m.sob?.ap ? { sob: { ...m.sob, ap, vaos: m.sob.vaos?.slice(0, ap!.length + 1) } } : {}), ...(m.em ? { em: m.em.map(i => { const f = tipoItem(i.t)?.furo, a = (f ? e : 0) + i.w / 2, b = w - (f ? d : 0) - i.w / 2; return { ...i, x: a > b ? (a + b) / 2 : Math.min(b, Math.max(a, i.x)) } }) } : {}) } }
export function sugerir(d: Desejo, g: Montagem, max = 6): { ideias: Ideia[]; nao?: string } {
  if (d.fora && g.base === 'interno') return { ideias: [], nao: d.fora }
  const o: Ideia[] = []; let motivo = ''
  const poe = (chave: string, titulo: string, lado: Lado | null, ms0: Mod[], extra = 0) => { const mods = ms0.map(soltar); for (const t of d.com ?? []) { const c = porItem(mods[0], t, g); if (!c) return; mods[0] = c } const a = avaliar(g, mods, extra); if (a.erro) { motivo ||= a.erro; return } const m = mods[0], i: Ideia = { id: chave, titulo, lado, mods, nota: a.nota, porque: a.porque, atencao: a.atencao, medidas: mods.length === 1 ? `${trena(dims(m).w)} de largura, ${trena(dims(m).d)} de fundo, ${trena(dims(m).h)} de altura` : mods.map(x => `${nomeMod(x)} ${trena(dims(x).w)}`).join(' + ') }, k = o.findIndex(x => x.id === chave); if (k < 0) o.push(i); else if (o[k].nota < i.nota) o[k] = i }
  if (d.modo === 'livre') { for (const t of d.tipos) { const m = colocar(t, g); if (tipo(t)!.fogo) for (const l of LADOS) for (const s of trechos(g, l, tipo(t)!.d, tipo(t)!.h)) if (s[1] - s[0] >= tipo(t)!.w) for (const e of posicoes(g, l, s, tipo(t)!.w)) poe(`${t}-${l}`, `${tipo(t)!.nome} ${NOME_LADO[l]}`, l, [porEsquerda({ id: uid(), t, x: 0, y: 0, rot: 0 }, g, l, e)], 12 + (g.paredes[l] === 'cheia' ? 14 : 0) + (e <= s[0] || e >= s[1] - tipo(t)!.w ? 6 : 0)); if (m) poe(t, `${tipo(t)!.nome}${tipo(t)!.fogo ? ', solto no espaço' : ''}`, null, [m]) } }
  else if (d.modo === 'balcao') {
    for (const l of LADOS) {
      if (g.paredes[l] === 'meia') { const h = g.real?.muros[l]?.h ?? 1000; if (h >= 800 && h <= 1200) for (const s of trechos(g, l, 350, h + 60, h - 60)) { const w = Math.min(s[1] - s[0], 4000); if (w >= 700) { const m = porEsquerda({ id: uid(), t: 'tampo-mureta', x: 0, y: 0, rot: 0, w: Math.floor(w / 10) * 10, z: h + 35 }, g, l, s[0] + (s[1] - s[0] - w) / 2); poe('mureta-' + l, `Tampo na mureta ${NOME_LADO[l]}`, l, [m], 34); const y = o.find(i => i.id === 'mureta-' + l); if (y && !y.porque[0]?.startsWith('Aproveita')) y.porque.unshift('Aproveita a mureta que você já tem: só falta o tampo.') } } continue }
      if (g.paredes[l] !== 'nao') continue
      for (const s of trechos(g, l, 450, 1100)) for (const w of [...tipo('balcao')!.lw![1] < s[1] - s[0] ? [] : [Math.floor((s[1] - s[0]) / 50) * 50], ...d.larguras!]) { if (w < 1000 || w > s[1] - s[0]) continue; for (const e of new Set([s[0], s[1] - w])) { const b = porEsquerda({ id: uid(), t: 'balcao', x: 0, y: 0, rot: 0, w }, g, l, e), livre = compLado(g, l) - w; poe('balcao-' + l, `Balcão estreito ${NOME_LADO[l]}`, l, [{ ...b, rot: (rotDe[l] + 180) % 360 }], -Math.abs(w - d.pref!) / 60 + (livre >= 800 ? 12 : 0) + (l === 'frente' ? 5 : 0)); const y = o.find(i => i.id === 'balcao-' + l); if (y && y.mods[0].id === b.id) { y.porque.unshift('Fica no lado aberto: dá para servir quem está fora.'); if (livre >= 700) y.porque.push(`Ainda sobram ${cm(livre)} de passagem desse lado.`) } } }
    }
    for (const l of LADOS) if (g.paredes[l] === 'nao') for (const s of trechos(g, l, 600, 900)) for (const w of d.larguras!) if (w <= s[1] - s[0]) for (const e of new Set([s[0], s[1] - w])) { const k = 'largo-' + l, b = porEsquerda({ id: uid(), t: 'bancada-tijolo', x: 0, y: 0, rot: 0, w }, g, l, e); poe(k, `Balcão largo ${NOME_LADO[l]}, cabe pia e cooktop`, l, [b], -Math.abs(w - d.pref!) / 60 - 3); const y = o.find(i => i.id === k); if (y?.mods[0].id === b.id) y.porque.unshift('Fica no lado aberto: você trabalha por dentro e serve quem está fora.') }
    const m = colocar('balcao', g); if (m) poe('balcao-solto', 'Balcão solto, dividindo o espaço', null, [m], -6)
  } else if (d.modo === 'conjunto') {
    const lugar = /lavanderia|garagem/.test(g.real?.tipo ?? '') ? 'servico' as const : g.real?.tipo === 'cozinha' ? 'cozinha' as const : 'quiosque' as const
    for (const l of LADOS) for (const c of CONJUNTOS.filter(c => c.para.includes(lugar))) for (const inv of [false, true]) {
      const fundo = Math.max(...c.base.map(([t]) => tipo(t)!.d)), alt = Math.max(...c.base.map(([t]) => tipo(t)!.h)); for (const s of trechos(g, l, fundo, alt)) { const L = s[1] - s[0]; if (L < c.min) continue; const fixo = c.base.reduce((a, b) => a + (b[2] ? 0 : b[1]), 0), el = c.base.filter(b => b[2]).length, ws = c.base.map(([t, w, e]) => { if (!e) return w; const q = tipo(t)!.lw!; return Math.min(q[1], 2600, Math.max(q[0], Math.floor((L - fixo) / el / 50) * 50)) }), tot = ws.reduce((a, b) => a + b, 0); if (tot > L + 1) continue
        let p = s[0] + (L - tot) / 2; const seq = c.base.map(([t], i) => ({ t, w: ws[i] })); if (inv) seq.reverse(); const ms = seq.map(({ t, w }) => { const m = porEsquerda({ id: uid(), t, x: 0, y: 0, rot: 0, w }, g, l, p); p += w; return m }); poe(`${c.id}-${l}`, `${c.nome}, ${NOME_LADO[l]}`, l, ms) }
    }
  } else if (d.modo === 'vao') {
    for (const t of d.tipos) for (const l of LADOS) { const q = tipo(t)!, w0 = d.larguras?.filter(w => !q.lw || (w >= q.lw[0] && w <= q.lw[1])) ?? [q.w]; if (g.paredes[l] === 'nao' || (g.paredes[l] === 'meia' && !['passagem', 'porta'].includes(t))) continue
      const h = Math.min(q.h, g.h - (q.z ?? 0) - 150); if (h < (q.lh?.[0] ?? q.h)) continue
      for (const s of trechos(g, l, 100, h, q.z ?? 0)) for (const w of q.lw ? w0 : [q.w]) if (w + 200 <= s[1] - s[0]) for (const e of posicoes(g, l, [s[0] + 100, s[1] - 100], w)) { const m = porEsquerda({ id: uid(), t, x: 0, y: 0, rot: 0, w, h, ...(q.z !== undefined ? { z: q.z } : {}) }, g, l, e), x = Math.min(w, q.w) / 150; poe(`${t}-${l}`, `${q.nome} ${NOME_LADO[l]}`, l, [m], x)
        if (t === 'boca-churrasqueira') { const L = Math.min(2400, Math.max(w, 1200)); for (const [a, b] of trechos(g, l, 600, 900)) if (b - a >= L) { const ini = Math.min(Math.max(a, e + w / 2 - L / 2), b - L); if (ini <= e && ini + L >= e + w) poe(`${t}-ban-${l}`, `Embutida com bancada embaixo, ${NOME_LADO[l]}`, l, [m, porEsquerda({ id: uid(), t: 'bancada-tijolo', x: 0, y: 0, rot: 0, w: L }, g, l, ini)], x + 14) } } } }
  } else if (d.modo === 'canto') {
    for (const l of LADOS) { const v = LADOS[(LADOS.indexOf(l) + 1) % 4]; for (const [A, B] of [['bancada-tijolo-pia', 'bancada-tijolo'], ['bancada-tijolo', 'bancada-tijolo']]) for (const s of trechos(g, l, 600, 900)) { if (s[1] < compLado(g, l) - 5) continue; for (const r of trechos(g, v, 600, 900)) { if (r[0] > 5) continue; const a = Math.min(2400, Math.floor((s[1] - s[0]) / 50) * 50), b = Math.min(2000, Math.floor((r[1] - 600) / 50) * 50); if (a < 1200 || b < 600) continue; poe(`${A}-${l}`, `${A.endsWith('pia') ? 'Em L com pia' : 'Em L'}, ${NOME_LADO[l]} e ${NOME_LADO[v]}`, l, [porEsquerda({ id: uid(), t: A, x: 0, y: 0, rot: 0, w: a }, g, l, s[1] - a), porEsquerda({ id: uid(), t: B, x: 0, y: 0, rot: 0, w: b }, g, v, 600)], a / 200 + (A.endsWith('pia') ? 4 : 0)) } } }
  } else for (const t of d.tipos) for (const l of LADOS) {
    if (d.aberto && g.paredes[l] !== 'nao') continue
    const q = tipo(t)!; if (q.onde === 'alto' && g.paredes[l] !== 'cheia') continue; const z = q.z ?? 0, pref = d.pref ?? (q.serv.includes('comprar') || t === 'fogao' ? q.w : undefined)
    for (const s of trechos(g, l, q.d, q.h, z)) { const L = s[1] - s[0], ws = q.lw ? [...new Set([...(d.larguras ?? [q.w]), ...(pref ? (L < Math.min(...(d.larguras ?? [q.w])) ? [Math.floor(L / 10) * 10] : []) : [Math.floor(L / 50) * 50])])].filter(w => w >= q.lw![0] && w <= Math.min(q.lw![1], 2600) && w <= L) : q.w <= L ? [q.w] : []; for (const w of ws) for (const e of posicoes(g, l, s, w)) poe(`${t}-${l}`, `${q.nome} ${NOME_LADO[l]}`, l, [porEsquerda({ id: uid(), t, x: 0, y: 0, rot: 0, ...(q.lw ? { w } : {}) }, g, l, e)], q.lw && pref ? -Math.abs(w - pref) / 60 : q.lw && !q.fogo ? Math.min(w, 1800) / 150 : 0) }
  }
  o.sort((a, b) => b.nota - a.nota); const lista = o.slice(0, max); if (lista.length) return { ideias: lista }
  if (d.modo === 'vao' && LADOS.every(l => g.paredes[l] !== 'cheia')) return { ideias: [], nao: 'Precisa de uma parede inteira para abrir. O seu espaço não tem nenhuma.' }
  if (d.modo === 'canto') return { ideias: [], nao: motivo || 'Precisa de um canto livre: 1,2 m de um lado e 1,2 m do outro.' }
  if (d.aberto && LADOS.every(l => g.paredes[l] !== 'nao')) return { ideias: [], nao: 'Isso vai num lado aberto, e o seu espaço não tem nenhum.' }
  const q = d.tipos.map(t => tipo(t)!).filter(Boolean); if (!['livre', 'vao'].includes(d.modo) && q.length) { const maior = Math.max(0, ...LADOS.flatMap(l => trechos(g, l, q[0].d, q[0].h, q[0].z ?? 0).map(s => s[1] - s[0]))), min = Math.min(...q.map(x => x.lw?.[0] ?? x.w)); if (maior < min) return { ideias: [], nao: `Precisa de ${trena(min)} livres seguidos. O maior trecho livre do seu espaço tem ${cm(maior)}.` }; if (q.every(x => x.h > g.h)) return { ideias: [], nao: `A peça tem ${trena(q[0].h)} de altura e o seu espaço tem ${trena(g.h)}.` } }
  return { ideias: [], nao: motivo || 'Não achei um lugar em que caiba e ainda sobre passagem. Tire algo do espaço ou escolha outra peça.' }
}
/** Onde a peça fica, em palavras e medidas, como se marca com a trena. */
export function onde(m: Mod, g: Montagem): string {
  const t = tipo(m.t)!, p = planta(m); if (t.onde === 'livre' || t.onde === 'teto') { const h = (v: number, n: string) => v < 15 ? `encostado ${n === 'fundo' ? 'no fundo' : 'na esquerda'}` : `a ${trena(Math.round(v))} ${n === 'fundo' ? 'do fundo' : 'da esquerda'}`; return `${h(p.x, 'esquerda')} e ${h(p.y, 'fundo')}` }
  const l = ladoDe(m.rot), e = daEsquerda(m, g); return `${{ fundo: 'lado do fundo', dir: 'lado direito', frente: 'lado da frente', esq: 'lado esquerdo' }[l]}, ${e < 8 ? 'encostada no canto esquerdo' : `a ${trena(e)} do canto esquerdo`}`
}
