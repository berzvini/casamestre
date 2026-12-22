import type { Lado, Mod, Montagem } from './tipos'
import { LADOS } from './tipos'
import { feitoDe } from './tampos'
import { folgaDe, base, dims, nivel, nomeMod, passaGente, planta, fundoUtil, itens, parte, sobraDe, temAgua, temFogo, temGas, tipo, tipoItem, tipoVao } from './modulos'
import { ALV, SEM_TAMPO, blocoDe, eixos, furosDe, noEixo, partes, temVaos, vaos } from './alvenaria'
import { medida } from '../domain/util'

const lim = (v: number, a: number, b: number) => Math.min(Math.max(v, a), Math.max(a, b))
export const rotDe: Record<Lado, number> = { fundo: 0, dir: 90, frente: 180, esq: 270 }
export const ladoDe = (rot: number): Lado => LADOS[(Math.round((((rot % 360) + 360) % 360) / 90)) % 4]
/** Encosta o módulo num lado, na posição p (mm ao longo da parede). */
export function encostar(m: Mod, g: Montagem, l: Lado, p?: number): Mod {
  const n = { ...m, rot: rotDe[l] }, a = planta(n), v = tipo(m.t)?.onde === 'vao'
  if (l === 'fundo' || l === 'frente') return { ...n, x: lim(p ?? m.x, a.w / 2, g.w - a.w / 2), y: v ? (l === 'fundo' ? 0 : g.d) : l === 'fundo' ? a.d / 2 : g.d - a.d / 2 }
  return { ...n, y: lim(p ?? m.y, a.d / 2, g.d - a.d / 2), x: v ? (l === 'esq' ? 0 : g.w) : l === 'esq' ? a.w / 2 : g.w - a.w / 2 }
}
/** Posição válida mais próxima: encaixa de 5 em 5 cm, gruda na parede e no vizinho e não sai do espaço. */
export function assentar(m: Mod, g: Montagem, alvo?: { x: number; y: number }): Mod {
  const t = tipo(m.t); if (!t) return m; const q = { x: alvo?.x ?? m.x, y: alvo?.y ?? m.y }
  if (t.onde === 'vao' || t.onde === 'alto' || (t.onde === 'parede' && alvo)) {
    const ds: [Lado, number][] = [['fundo', q.y], ['esq', q.x], ['dir', g.w - q.x], ['frente', g.d - q.y]], cand = ds.filter(([l]) => t.onde === 'parede' || t.ponto || g.paredes[l] === 'cheia' || (vaza(m.t) && g.paredes[l] === 'meia')).sort((a, b) => a[1] - b[1])[0]
    if (cand && (t.onde !== 'parede' || cand[1] < dims(m).d / 2 + 450)) return vizinho(encostar({ ...m, ...q }, g, cand[0]), g, cand[0])
  }
  const a = planta({ ...m, ...q }), e = (v: number) => Math.round(v / 50) * 50
  let x = lim(e(q.x), a.w / 2, g.w - a.w / 2), y = lim(e(q.y), a.d / 2, g.d - a.d / 2)
  if (x - a.w / 2 < 90) x = a.w / 2; if (g.w - x - a.w / 2 < 90) x = g.w - a.w / 2; if (y - a.d / 2 < 90) y = a.d / 2; if (g.d - y - a.d / 2 < 90) y = g.d - a.d / 2
  return { ...m, x, y }
}
function vizinho(m: Mod, g: Montagem, l: Lado): Mod {
  const h = l === 'fundo' || l === 'frente', a = planta(m), meio = h ? a.w / 2 : a.d / 2, c = h ? m.x : m.y; let melhor = Math.round(c / 50) * 50, d = 70
  for (const o of g.mods) { if (o.id === m.id || ladoDe(o.rot) !== l || tipo(o.t)?.onde === 'vao') continue; const b = planta(o), i = h ? b.x : b.y, f = i + (h ? b.w : b.d); for (const p of [i - meio, f + meio, i + meio, f - meio]) if (Math.abs(p - c) < d) { d = Math.abs(p - c); melhor = p } }
  return encostar({ ...m, ...(h ? { x: melhor } : { y: melhor }) }, g, l)
}
type R = { x: number; y: number; w: number; d: number }
const cruza = (a: R, b: R, f = 5) => a.x + f < b.x + b.w && b.x + f < a.x + a.w && a.y + f < b.y + b.d && b.y + f < a.y + a.d
/** Faixa de uso à frente do módulo. */
export function frente(m: Mod, dist: number): R { const p = planta(m), l = ladoDe(m.rot); return l === 'fundo' ? { x: p.x, y: p.y + p.d, w: p.w, d: dist } : l === 'frente' ? { x: p.x, y: p.y - dist, w: p.w, d: dist } : l === 'esq' ? { x: p.x + p.w, y: p.y, w: dist, d: p.d } : { x: p.x - dist, y: p.y, w: dist, d: p.d } }
/** Retângulos realmente ocupados: o sofá em L deixa o canto interno livre. */
export function pegada(m: Mod): R[] {
  if (m.t !== 'sofa-l') return [planta(m)]; const { w, d } = dims(m), a = -m.rot * Math.PI / 180, c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a))
  return [[-w / 2, -d / 2, w / 2, -d / 2 + 930], [w / 2 - 1000, -d / 2, w / 2, d / 2]].map(([x0, z0, x1, z1]) => { const p = [x0 * c + z0 * s, x1 * c + z1 * s], q = [-x0 * s + z0 * c, -x1 * s + z1 * c]; return { x: m.x + Math.min(...p), y: m.y + Math.min(...q), w: Math.abs(p[1] - p[0]), d: Math.abs(q[1] - q[0]) } })
}
const bate = (a: Mod, b: Mod) => { const B = pegada(b); return pegada(a).some(x => B.some(y => cruza(x, y))) }
/** Quanto da largura útil do módulo fica tapado (0 a 1). */
const tapa = (m: Mod, f: R, o: Mod) => { const v = Math.round(m.rot / 90) % 2 !== 0; return Math.max(0, ...pegada(o).filter(q => cruza(f, q, 25)).map(q => v ? (Math.min(f.y + f.d, q.y + q.d) - Math.max(f.y, q.y)) / f.d : (Math.min(f.x + f.w, q.x + q.w) - Math.max(f.x, q.x)) / f.w)) }
const canto = (a: Mod, b: Mod) => /^bancada/.test(a.t) && /^bancada/.test(b.t) && Math.round((a.rot - b.rot) / 90) % 2 !== 0
export interface Ponto { nivel: 'erro' | 'aviso' | 'bom'; texto: string; ids: string[] }
const PUXA = new Set(['mesa', 'mesa-redonda', 'mesa-bancos', 'mesa-bistro', 'banquetas', 'banco', 'escrivaninha', 'espreguicadeira', 'poltrona', 'mesa-centro', 'planta', 'puff', 'mesa-lateral', 'cadeira-escritorio', 'fruteira', 'carrinho-cozinha', 'tabua-passar', 'bicicleta', 'aquecedor-piso', 'cabideiro'])
/** Porta, passagem, buraco e nicho também cabem numa mureta. */
export const vaza = (t: string) => ['passagem', 'porta', 'abertura', 'nicho'].includes(t)
export const ativos = (g: Montagem) => g.mods.filter(m => !m.sai && tipo(m.t))
/** Conferência geométrica. As distâncias são recomendações usuais de projeto, não norma técnica. */
/** Pia, cooktop e o resto cabem nesta bancada, sem um em cima do outro? */
function emCima(m: Mod, g: Montagem): Ponto[] {
  if (!m.em?.length) return []; const o: Ponto[] = [], { w } = dims(m), d = fundoUtil(m), [be, bd] = beiras(m, g), its = itens(m), N = (t: string) => tipoItem(t)!.nome, P = (nivel: Ponto['nivel'], texto: string) => o.push({ nivel, texto, ids: [m.id] })
  for (const i of its) { const q = tipoItem(i.t)!, b0 = q.furo ? be : 0, b1 = q.furo ? bd : 0; const fo = folgaDe(m, q); if (i.d > d - fo + 1) P('erro', `${N(i.t)} de ${medida(i.d)} de fundo não cabe numa bancada de ${medida(d)}. Precisa de ${medida(i.d + fo)}.`); else if (i.x - i.w / 2 < b0 - 1 || i.x + i.w / 2 > w - b1 + 1) P('erro', `${N(i.t)} fica em cima do apoio da ponta ou sai da bancada. Mude o lugar ou aumente a bancada.`) }
  for (let a = 0; a < its.length; a++) for (let b = a + 1; b < its.length; b++) { const p = its[a], q = its[b], v = Math.abs(p.x - q.x) - (p.w + q.w) / 2; if (v < 40) P('erro', `${N(p.t)} e ${N(q.t).toLowerCase()} estão perto demais: precisa sobrar pelo menos 4 cm de tampo entre os dois.`); else if (v < 300 && [p.t, q.t].sort().join() === 'cooktop,cuba') P('aviso', `A pia está a ${medida(v)} do cooktop. Com menos de 30 cm, respinga água na panela quente.`) }
  const v = ALV.has(m.t) && !SEM_TAMPO.has(m.t) ? Math.max(...vaos(m, g)) : 0; if (v > 901 && !m.sob?.ap) P('aviso', `Um pedaço de ${medida(v)} fica sem apoio embaixo, porque os furos estão juntos. O app pede até 90 cm. Afaste um do outro ou use peças menores.`)
  return o
}
/** O que a pessoa escolheu à mão nos apoios, nos vãos e no tampo. */
function sobMedida(m: Mod, g: Montagem): Ponto[] {
  if (!m.sob) return []; const o: Ponto[] = [], P = (nivel: Ponto['nivel'], texto: string) => o.push({ nivel, texto, ids: [m.id] }), { w, d } = dims(m), s = sobraDe(m), fs = furosDe(m), N = (t: string) => tipoItem(t)!.nome.toLowerCase()
  if (ALV.has(m.t) && !SEM_TAMPO.has(m.t)) {
    const e = blocoDe(g).e, x = eixos(m, g).x; if (d - s.frente - s.tras < e * 2) P('erro', `A base ficou com ${medida(Math.max(0, d - s.frente - s.tras))} de fundo. Diminua o que o tampo passa ou aumente o fundo.`); if (w - s.esq - s.dir < e * 2 + 100) P('erro', 'A base ficou curta demais para dois apoios. Diminua o que o tampo passa para os lados.')
    for (const f of fs) if (x.some(v => Math.abs(v - f.x) < (f.w + e) / 2 - 1)) P('erro', `Um apoio fica bem embaixo: ${N(f.t)}. Arraste o apoio, mude o lugar da peça ou toque em Arrumar sozinho.`)
    if (m.sob.ap) { const v = Math.max(...vaos(m, g)); if (v > 901) P('aviso', `Um vão ficou com ${medida(v)}. O app pede até 90 cm: ponha mais um apoio ou confirme com quem faz o tampo.`); for (const p of g.mods.filter(p => !p.sai && ['ponto-agua', 'ponto-esgoto'].includes(p.t) && ladoDe(p.rot) === ladoDe(m.rot) && longe(m, p) < 60 && base(p, g) < base(m, g) + dims(m).h)) if (x.some(v => Math.abs(v - noEixo(m, p.x, p.y)) < e / 2 + 20)) P('aviso', `Um apoio cai em cima do cano que você marcou: ${nomeMod(p).toLowerCase()}. Mova o apoio.`) }
    const fora = ([['frente', 'na frente'], ['tras', 'atrás'], ['esq', 'à esquerda'], ['dir', 'à direita']] as const).filter(([k]) => s[k] > 50); if (fora.length) P('aviso', `O tampo passa da base ${fora.map(([k, n]) => `${medida(s[k])} ${n}`).join(', ')}. Quem faz o tampo define se precisa de suporte embaixo.`)
  }
  if (temVaos(m) && m.sob.vaos) partes(m, g).forEach((v, i) => { const em = (t: string) => itens(m).some(q => q.t === t && q.x + q.w / 2 > v.a + 20 && q.x - q.w / 2 < v.b - 20), n = tipoVao(v.t).nome.toLowerCase()
    if (em('cuba') && v.t === 'gavetas') P('aviso', `Vão ${i + 1}: gavetas embaixo da pia. A cuba e o sifão ocupam esse lugar. Portas funcionam melhor.`); if (em('cuba') && v.t === 'fechado') P('aviso', `Vão ${i + 1}: fechado com tijolo embaixo da pia. Ninguém alcança o sifão para limpar ou consertar.`); if (em('cuba') && v.t === 'aparelho') P('aviso', `Vão ${i + 1}: aparelho elétrico embaixo da pia. Um vazamento cai em cima dele. Escolha outro vão.`)
    if (em('cooktop') && v.t === 'lenha') P('erro', `Vão ${i + 1}: lenha embaixo do cooktop pode pegar fogo. Escolha outro vão.`); if (em('cooktop') && ['portas', 'gavetas', 'fechado', 'aparelho'].includes(v.t)) P('aviso', `Vão ${i + 1}: ${n} embaixo do cooktop. Pergunte ao profissional de gás sobre ventilação e acesso ao registro.`); if (v.w < 150 && v.t !== 'fechado') P('aviso', `O vão ${i + 1} tem só ${medida(Math.round(v.w))}. É difícil de limpar e de assentar os blocos.`) })
  return o
}
/** Quanto o buraco precisa ficar longe da ponta: a grossura do apoio e mais 2 cm. */
export const beiras = (m: Mod, g: Montagem): [number, number] => { const s = sobraDe(m), b = /tijolo|^balcao/.test(m.t) ? (g.real?.bloco?.e ?? 90) + 20 : 40; return [s.esq + b, s.dir + b] }
export const beiraItem = (m: Mod, g: Montagem) => Math.max(...beiras(m, g))
export function conferir(g: Montagem): Ponto[] {
  const o: Ponto[] = [], ms = ativos(g), N = nomeMod, V = (m: Mod) => tipo(m.t)!.onde === 'vao'
  const vol = (m: Mod) => ({ p: planta(m), z: base(m, g), h: dims(m).h })
  for (const m of ms) {
    const t = tipo(m.t)!, { p, z, h } = vol(m)
    if (!V(m) && (p.x < -6 || p.y < -6 || p.x + p.w > g.w + 6 || p.y + p.d > g.d + 6)) o.push({ nivel: 'erro', texto: `${N(m)} passa do limite do espaço.`, ids: [m.id] })
    if (z + h > g.h + 6 && !(g.base !== 'interno' && (temFogo(m) || t.id === 'arvore' || t.id === 'palmeira'))) o.push({ nivel: 'erro', texto: `${N(m)} é mais alto que o pé-direito.`, ids: [m.id] })
    if ((V(m) || t.onde === 'alto') && !t.ponto && g.paredes[ladoDe(m.rot)] !== 'cheia' && !(vaza(m.t) && g.paredes[ladoDe(m.rot)] === 'meia')) o.push({ nivel: 'erro', texto: `${N(m)} precisa de uma parede inteira atrás.`, ids: [m.id] })
  }
  for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++) {
    const a = ms[i], b = ms[j], A = tipo(a.t)!, B = tipo(b.t)!; if (A.chato || B.chato) continue; const p = vol(a), q = vol(b)
    if (V(a) && V(b)) { if (ladoDe(a.rot) === ladoDe(b.rot) && cruza(p.p, q.p) && p.z + 6 < q.z + q.h && q.z + 6 < p.z + p.h) o.push({ nivel: 'erro', texto: `${N(a)} e ${N(b)} estão no mesmo lugar.`, ids: [a.id, b.id] }); continue }
    if (V(a) || V(b)) { const [v, m] = V(a) ? [a, b] : [b, a], pv = vol(v), pm = vol(m); if (cruza(pv.p, pm.p) && pm.z + 6 < pv.z + pv.h && !(!passaGente(v) && pm.z + pm.h < pv.z + (v.t === 'janela' ? 320 : 20)) && pv.z + 6 < pm.z + pm.h) o.push({ nivel: passaGente(v) || v.t === 'boca-churrasqueira' ? 'erro' : 'aviso', texto: ['porta', 'porta-vidro', 'passagem', 'janela'].includes(v.t) ? `${N(m)} está na frente da ${N(v).toLowerCase()}.` : `${N(m)} tapa parte de: ${N(v).toLowerCase()}.`, ids: [m.id, v.id] }); continue }
    if (bate(a, b) && p.z + 6 < q.z + q.h && q.z + 6 < p.z + p.h) o.push({ nivel: 'erro', texto: `${N(a)} e ${N(b)} ocupam o mesmo lugar.`, ids: [a.id, b.id] })
  }
  for (const m of ms) {
    const t = tipo(m.t)!, solido = (x: Mod) => x.id !== m.id && !V(x) && !tipo(x.t)!.chato && tipo(x.t)!.onde !== 'teto' && base(x, g) < 1000 && !PUXA.has(x.t)
    if (t.frente) { const f = frente(m, t.frente), b = ms.find(x => solido(x) && !canto(m, x) && tapa(m, f, x) > .5); if (b) o.push({ nivel: 'aviso', texto: `Pouco espaço em frente: ${t.nome} pede cerca de ${medida(t.frente)} livres até ${N(b).toLowerCase()}.`, ids: [m.id, b.id] }); else if (f.x < -25 || f.y < -25 || f.x + f.w > g.w + 25 || f.y + f.d > g.d + 25) { const l = LADOS[(LADOS.indexOf(ladoDe(m.rot)) + 2) % 4]; if (g.paredes[l] !== 'nao') o.push({ nivel: 'aviso', texto: `Pouco espaço em frente: ${t.nome} pede cerca de ${medida(t.frente)} livres até a parede.`, ids: [m.id] }) } }
    if (passaGente(m)) { const f = frente({ ...m }, 750), b = ms.find(x => solido(x) && tapa(m, f, x) > .35); if (b) o.push({ nivel: 'aviso', texto: `${N(b)} atrapalha a entrada pela ${t.nome.toLowerCase()}.`, ids: [m.id, b.id] }) }
    if (temFogo(m) && g.cobertura === 'sape') o.push({ nivel: 'aviso', texto: `${t.nome} sob cobertura de sapê: risco de incêndio. Só com projeto de profissional.`, ids: [m.id] })
    const mf = parte(m, 'cooktop'); if (temFogo(m) && ms.some(x => x.t === 'cortina' && cruza({ x: planta(mf).x - 600, y: planta(mf).y - 600, w: planta(mf).w + 1200, d: planta(mf).d + 1200 }, planta(x)))) o.push({ nivel: 'aviso', texto: `Cortina perto demais de ${t.nome.toLowerCase()}.`, ids: [m.id] })
    if (temFogo(m) && ms.some(x => (x.t.startsWith('geladeira') || x.t === 'frigobar') && cruza({ x: planta(mf).x - 60, y: planta(mf).y - 60, w: planta(mf).w + 120, d: planta(mf).d + 120 }, planta(x)))) o.push({ nivel: 'aviso', texto: `Geladeira encostada em ${t.nome.toLowerCase()}. Deixe um módulo entre os dois.`, ids: [m.id] })
  }
  for (const m of ms) o.push(...emCima(m, g), ...sobMedida(m, g), ...tampoFeito(m, g, ms), ...brasaDentro(m, g))
  if (g.real) return doLugar(g, ms, o)
  if (g.base === 'interno' && !ms.some(passaGente) && LADOS.every(l => g.paredes[l] === 'cheia')) o.push({ nivel: 'erro', texto: 'Falta uma porta ou passagem.', ids: [] })
  if (!o.some(x => x.nivel === 'erro')) o.push({ nivel: 'bom', texto: 'Tudo cabe: nenhum módulo bate em outro nem sai do espaço.', ids: [] })
  return o
}
/** Tampo de madeira perto de calor, e tampos que não combinam com furo. */
function tampoFeito(m: Mod, g: Montagem, ms: Mod[]): Ponto[] {
  const f = feitoDe(m, g), fs = furosDe(m), o: Ponto[] = [], P = (nivel: Ponto['nivel'], texto: string, ids = [m.id]) => o.push({ nivel, texto, ids }); if (!f || m.fixo) return o
  if (f.semFuro && fs.length) P('erro', `Tampo de ripas com fresta não serve para ${fs.map(i => tipoItem(i.t)!.nome.toLowerCase()).join(' e ')}. Escolha tábuas coladas ou uma placa.`)
  if (f.fam === 'madeira' || f.id === 'mad-espinha') { if (fs.some(i => i.t === 'cooktop')) P('aviso', 'Cooktop em tampo de madeira: só se o manual do aparelho aceitar. Siga a folga e a proteção que ele pede.'); const q = ms.find(x => x.id !== m.id && tipo(x.t)!.fogo && tipo(x.t)!.onde !== 'vao' && dist(planta(m), planta(x)) < 300); if (q) P('aviso', `Tampo de madeira a menos de 30 cm de ${nomeMod(q).toLowerCase()}. Afaste ou use material que não queima nesse pedaço.`, [m.id, q.id]) }
  if (g.base !== 'interno' && f.id !== 'mad-ripado' && f.fam === 'madeira' && g.cobertura === 'nenhuma') P('aviso', 'Tampo de madeira sem cobertura: sol e chuva abrem as emendas. Prefira as ripas com fresta ou outro material.'); return o
}
/** Carvão e lenha soltam um gás sem cheiro que mata em lugar fechado. */
const brasaDentro = (m: Mod, g: Montagem): Ponto[] => g.base === 'interno' && !m.fixo && /^churrasqueira-(tambor|bafo)|^defumador|^disco-fogo/.test(m.t) ? [{ nivel: 'erro', texto: `${nomeMod(m)} só pode ser usada do lado de fora. Brasa em lugar fechado solta um gás sem cheiro que mata.`, ids: [m.id] }] : []
const dist = (a: R, b: R) => Math.hypot(Math.max(0, a.x - b.x - b.w, b.x - a.x - a.w), Math.max(0, a.y - b.y - b.d, b.y - a.y - a.d))
export const longe = (a: Mod, b: Mod) => dist(planta(a), planta(b))
export const doTipo = (g: Montagem, ...ts: string[]) => ativos(g).filter(m => ts.includes(m.t))
export const perto1 = (g: Montagem, m: Mod, t: string) => doTipo(g, t).map(p => ({ p, d: longe(m, p) })).sort((a, b) => a.d - b.d)[0]
/** Regras que só fazem sentido no espaço real: degrau, ralo, quadro de luz, pontos e entrada. */
function doLugar(g: Montagem, ms: Mod[], o: Ponto[]): Ponto[] {
  const novo = (m: Mod) => !m.fixo, P: Ponto[] = [], V = (m: Mod) => tipo(m.t)!.onde === 'vao'
  // o que já existe não é erro da obra: vira pedido para conferir a medida
  for (const p of o) { const q = p.ids.map(i => ms.find(m => m.id === i)!).filter(Boolean); if (q.length && q.every(m => m.fixo)) { if (p.nivel === 'erro') P.push({ ...p, nivel: 'aviso', texto: `${p.texto} Confira a medida do que já existe.` }) } else P.push(p) }
  const plat = ms.filter(m => m.t === 'plataforma'), corpo = ms.filter(m => novo(m) && !V(m) && !tipo(m.t)!.chato && !['alto', 'teto'].includes(tipo(m.t)!.onde) && m.t !== 'tampo-mureta')
  for (const m of corpo) {
    const t = tipo(m.t)!, r = planta(m), n = nomeMod(m)
    for (const p of plat) { const q = planta(p), h = dims(p).h; if (cruza(r, q, 8) && !(r.x >= q.x - 8 && r.y >= q.y - 8 && r.x + r.w <= q.x + q.w + 8 && r.y + r.d <= q.y + q.d + 8)) P.push({ nivel: 'erro', texto: `${n} fica metade em cima do degrau de ${medida(h)}. Mude para um lado só.`, ids: [m.id, p.id] })
      else if (t.frente) { const f = frente(m, Math.min(700, t.frente)), dentro = nivel(g, m.x, m.y) >= h - 1 && cruza(r, q); if (dentro ? f.x < q.x - 60 && q.x > 60 || f.y < q.y - 60 && q.y > 60 || f.x + f.w > q.x + q.w + 60 && q.x + q.w < g.w - 60 || f.y + f.d > q.y + q.d + 60 && q.y + q.d < g.d - 60 : cruza(f, q, 60)) P.push({ nivel: 'aviso', texto: `O degrau de ${medida(h)} fica bem onde a pessoa pisa para usar ${n.toLowerCase()}. Risco de tropeço${temFogo(m) ? ' com panela quente' : ''}.`, ids: [m.id, p.id] }) } }
    for (const p of ms.filter(x => x.t === 'ralo' && !x.sai)) if (cruza(r, planta(p), 0)) P.push({ nivel: 'aviso', texto: `${n} tapa o ralo. Sem acesso, não dá para limpar nem ver entupimento.`, ids: [m.id, p.id] })
    for (const p of ms.filter(x => x.t === 'quadro-luz')) { const f = frente(p, 700); if (cruza(r, planta(p), 0) || cruza(r, f, 60)) P.push({ nivel: dims(m).h > 1300 || temFogo(m) || temAgua(m) ? 'erro' : 'aviso', texto: `${n} fica na frente do quadro de luz. Ele precisa ficar livre para desligar numa emergência.`, ids: [m.id, p.id] }) }
    for (const ag of [true, false]) if (ag ? temAgua(m) : temFogo(m)) for (const p of ms.filter(x => x.t === 'tomada')) if (longe(parte(m, ag ? 'cuba' : 'cooktop'), p) < (ag ? 300 : 20) && (ag || base(p, g) + 60 > base(m, g))) P.push({ nivel: 'aviso', texto: ag ? `Há uma tomada a menos de 30 cm da ${itens(m).length ? 'pia' : n.toLowerCase()}. Mostre ao eletricista antes de começar.` : `Há uma tomada atrás ou em cima do calor de ${n.toLowerCase()}. Mostre ao eletricista antes de começar.`, ids: [m.id, p.id] })
    if (temGas(m)) for (const x of ms) if (tipo(x.t)!.fogo && tipo(x.t)!.serv.includes('pedreiro') && longe(parte(m, 'cooktop'), x) < 300) P.push({ nivel: 'aviso', texto: `${n} a menos de 30 cm de ${nomeMod(x).toLowerCase()}: o calor pode estragar a mangueira e o registro do gás. Afaste e confirme a distância no manual.`, ids: [m.id, x.id] })
    if (temFogo(m) && t.onde === 'parede') { const r = planta(parte(m, 'cooktop')), j = ms.find(x => x.t === 'janela' && ladoDe(x.rot) === ladoDe(m.rot) && cruza(planta(x), { x: r.x - 20, y: r.y - 20, w: r.w + 40, d: r.d + 40 }, 0)); if (j) P.push({ nivel: 'aviso', texto: `${n} embaixo da janela: o vento apaga a chama e cortina pega fogo.`, ids: [m.id, j.id] }) }
  }
  // boca de fogo na parede: embaixo dela cai brasa e cinza
  for (const b of ms.filter(m => m.t === 'boca-churrasqueira')) for (const m of ms) if (m !== b && (novo(m) || novo(b)) && !V(m) && ladoDe(m.rot) === ladoDe(b.rot) && tipo(m.t)!.onde === 'parede' && cruza(planta(parte(m, 'cooktop')), planta(b)) && (temGas(m) || !/^bancada-tijolo|^lenheiro|^mureta/.test(m.t))) { const ruim = temGas(m) || /geladeira|frigobar|adega|maquina|lava|casinha/.test(m.t); P.push({ nivel: ruim ? 'erro' : 'aviso', texto: ruim ? `${nomeMod(m)} não pode ficar embaixo da churrasqueira embutida: cai brasa e esquenta.` : `${nomeMod(m)} fica embaixo da churrasqueira embutida. Cai brasa: use material que não queima.`, ids: [m.id, b.id] }) }
  P.push(...entrada(g, ms))
  if (!P.some(x => x.nivel === 'erro')) P.push({ nivel: 'bom', texto: ms.some(novo) ? 'Tudo cabe no seu espaço, com as medidas que você informou.' : 'As medidas do espaço fecham.', ids: [] })
  return P
}
/** Dá para entrar e chegar até cada peça? Malha de 10 cm com passagem de 60 cm de largura. */
function entrada(g: Montagem, ms: Mod[]): Ponto[] {
  const C = 100, F = 300, nx = Math.max(1, Math.round(g.w / C)), ny = Math.max(1, Math.round(g.d / C)), X = (i: number) => (i + .5) * g.w / nx, Y = (j: number) => (j + .5) * g.d / ny
  const ob = ms.filter(m => { const t = tipo(m.t)!; return !t.chato && ['parede', 'livre'].includes(t.onde) && !PUXA.has(m.t) && base(m, g) - nivel(g, m.x, m.y) < 1000 }).flatMap(pegada), cheio = new Uint8Array(nx * ny), folga = (l: Lado) => g.paredes[l] === 'nao' ? -1 : F - 20
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = X(i), y = Y(j); if (x < folga('esq') || g.w - x < folga('dir') || y < folga('fundo') || g.d - y < folga('frente') || ob.some(r => x > r.x - F + 20 && x < r.x + r.w + F - 20 && y > r.y - F + 20 && y < r.y + r.d + F - 20)) cheio[j * nx + i] = 1 }
  const visto = new Uint8Array(nx * ny), fila: number[] = [], poe = (i: number, j: number) => { const k = j * nx + i; if (i >= 0 && j >= 0 && i < nx && j < ny && !cheio[k] && !visto[k]) { visto[k] = 1; fila.push(k) } }
  if (g.paredes.fundo === 'nao') for (let i = 0; i < nx; i++) poe(i, 0); if (g.paredes.frente === 'nao') for (let i = 0; i < nx; i++) poe(i, ny - 1); if (g.paredes.esq === 'nao') for (let j = 0; j < ny; j++) poe(0, j); if (g.paredes.dir === 'nao') for (let j = 0; j < ny; j++) poe(nx - 1, j)
  for (const m of ms) if (passaGente(m)) { const l = ladoDe(m.rot), q = 380, x = l === 'esq' ? q : l === 'dir' ? g.w - q : m.x, y = l === 'fundo' ? q : l === 'frente' ? g.d - q : m.y; for (let a = -2; a <= 2; a++) poe(Math.floor((x + (l === 'fundo' || l === 'frente' ? a * C : 0)) / g.w * nx), Math.floor((y + (l === 'esq' || l === 'dir' ? a * C : 0)) / g.d * ny)) }
  const novos = ms.some(m => !m.fixo); if (!fila.length) return [{ nivel: 'erro', texto: novos ? 'Do jeito que está, ninguém consegue entrar. Deixe pelo menos 60 cm de passagem.' : 'Não há por onde entrar. Falta uma porta, uma passagem ou um lado aberto.', ids: [] }]
  while (fila.length) { const k = fila.pop()!, i = k % nx, j = (k - i) / nx; poe(i + 1, j); poe(i - 1, j); poe(i, j + 1); poe(i, j - 1) }
  const o: Ponto[] = []; for (const m of ms) { const t = tipo(m.t)!; if (!t.frente || t.chato) continue; const f = frente(m, 750); let ok = false; for (let j = 0; j < ny && !ok; j++) for (let i = 0; i < nx && !ok; i++) if (visto[j * nx + i] && X(i) > f.x - 60 && X(i) < f.x + f.w + 60 && Y(j) > f.y - 60 && Y(j) < f.y + f.d + 60) ok = true; const fora = f.x + f.w < C || f.y + f.d < C || f.x > g.w - C || f.y > g.d - C; if (!ok && !fora && novos) o.push({ nivel: 'erro', texto: `Não sobra passagem de 60 cm até ${nomeMod(m).toLowerCase()}.`, ids: [m.id] }) }
  return o
}
/** Quanto fica livre em frente ao módulo até a próxima coisa fixa ou parede. */
export function livreNaFrente(g: Montagem, m: Mod): number { for (let d = 100; d <= 4000; d += 100) { const f = frente(m, d); if (ativos(g).some(x => x.id !== m.id && !tipo(x.t)!.chato && ['parede', 'livre'].includes(tipo(x.t)!.onde) && !PUXA.has(x.t) && pegada(x).some(q => cruza(f, q, 25)))) return d - 100; const l = LADOS[(LADOS.indexOf(ladoDe(m.rot)) + 2) % 4]; if (f.x < -25 || f.y < -25 || f.x + f.w > g.w + 25 || f.y + f.d > g.d + 25) return g.paredes[l] === 'nao' ? 4000 : d - 100 } return 4000 }
/** Posição medida como a pessoa mede: de frente para a parede, a partir do canto esquerdo até o começo da peça. */
export function daEsquerda(m: Mod, g: Montagem): number { const p = planta(m), l = ladoDe(m.rot); return Math.round(l === 'fundo' ? p.x : l === 'dir' ? p.y : l === 'frente' ? g.w - p.x - p.w : g.d - p.y - p.d) }
export function porEsquerda(m: Mod, g: Montagem, l: Lado, e: number): Mod { const w = dims(m).w, c = e + w / 2; return encostar(m, g, l, l === 'fundo' || l === 'dir' ? c : (l === 'frente' ? g.w : g.d) - c) }
export const compLado = (g: Montagem, l: Lado) => l === 'fundo' || l === 'frente' ? g.w : g.d
/** Muda o tamanho do espaço levando junto o que estava encostado nas paredes. */
export function redimensionar(g: Montagem, w: number, d: number, h: number): Montagem {
  const n: Montagem = { ...g, w, d, h }
  n.mods = g.mods.map(m => {
    const t = tipo(m.t), p = planta(m), c = { ...m }; if (!t) return c; const lado = ladoDe(m.rot), presoX = p.x < 60 ? 'i' : g.w - p.x - p.w < 60 ? 'f' : '', presoY = p.y < 60 ? 'i' : g.d - p.y - p.d < 60 ? 'f' : ''
    if (t.onde === 'vao') return encostar({ ...c, x: m.x * w / g.w, y: m.y * d / g.d }, n, lado)
    if (h !== g.h && t.lh && dims(m).h > g.h - 120) c.h = lim(dims(m).h + h - g.h, t.lh[0], t.lh[1])
    c.x = presoX === 'i' ? m.x : presoX === 'f' ? w - (g.w - m.x) : m.x * w / g.w; c.y = presoY === 'i' ? m.y : presoY === 'f' ? d - (g.d - m.y) : m.y * d / g.d
    c.x = lim(c.x, p.w / 2, w - p.w / 2); c.y = lim(c.y, p.d / 2, d - p.d / 2); return c
  }); return n
}
