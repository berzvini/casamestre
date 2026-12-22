import type { Mod, Montagem } from './tipos'
import { ALV, SEM_TAMPO, baseAlvenaria, blocoDe, espTampo, noEixo, paredeEm, usaFundo, usaPonta, type Ponta } from './alvenaria'
import { nomeAcab } from './acabamentos'
import { base, dims, itens, temPia, tipo, tipoItem, folgaDe } from './modulos'
import { beiras, compLado, conferir, daEsquerda, ladoDe, porEsquerda } from './regras'
import { ajeitar, porItem, trechos } from './ideias'
import { trena } from '../domain/util'
/* O app olha o desenho, nota o que dá para aproveitar e pergunta. Cada resposta já é a peça pronta com aquela escolha. */
export interface Opcao { nome: string; nota?: string; /** vale agora */ on: boolean; m: Mod }
export interface Pergunta { id: string; titulo: string; texto?: string; op: Opcao[]; /** a resposta não muda a peça: some depois de respondida */ some?: boolean }
const cm = (v: number) => trena(Math.round(v)), blocos = (m: Mod, g: Montagem) => baseAlvenaria(m, g).pecas.length
/** Quantos blocos precisam ser cortados, fora os meios blocos. */
export const cortes = (m: Mod, g: Montagem) => { const b = blocoDe(g); return baseAlvenaria(m, g).pecas.filter(p => { const L = Math.max(p.w, p.d) === b.e ? Math.min(p.w, p.d) : Math.max(p.w, p.d); return Math.abs(L - b.c) > 6 && Math.abs(L - (b.c - b.j) / 2) > 6 }).length }
const semErro = (m: Mod, g: Montagem) => !conferir({ ...g, mods: g.mods.map(x => x.id === m.id ? m : x) }).some(p => p.nivel === 'erro' && p.ids.includes(m.id))
/** g já precisa ter a peça m dentro. */
export function perguntas(m: Mod, g: Montagem): Pergunta[] {
  if (!g.real || m.fixo) return []; const o: Pergunta[] = [], t = tipo(m.t)!, q = dims(m), l = ladoDe(m.rot), alv = ALV.has(m.t) && !SEM_TAMPO.has(m.t) && m.t !== 'balcao', parede = t.onde === 'parede'
  if (alv) {
    const f = paredeEm(m, g, 'fundo'), usa = (k: 'fundo' | Ponta, v: boolean): Mod => ({ ...m, usa: { ...m.usa, [k]: v } })
    if (f) { const mat = g.real.muros[f]?.mat ?? (g.destaque === f ? g.ac.destaque : g.ac.parede), sim = usa('fundo', true), nao = usa('fundo', false), on = usaFundo(m, g); o.push({ id: 'fundo', titulo: `Já tem ${/tijolo/.test(mat) ? 'uma parede de tijolo' : g.paredes[f] === 'meia' ? 'uma mureta' : 'uma parede'} atrás. Usar ela como fundo?`, texto: /tijolo|cimento|pedra/.test(mat) ? undefined : `Parede marcada: ${nomeAcab(mat).toLowerCase()}. Se for de gesso ou madeira, não encoste a obra nela sem perguntar.`, op: [{ nome: 'Sim, só faço as laterais', nota: `${blocos(sim, g)} blocos`, on, m: sim }, { nome: 'Não, faço um fundo novo', nota: `${blocos(nao, g)} blocos`, on: !on, m: nao }] }) }
    for (const k of ['esq', 'dir'] as const) if (paredeEm(m, g, k)) { const sim = usa(k, true), nao = usa(k, false), on = usaPonta(m, g, k); if (!usaPonta(sim, g, k) || baseAlvenaria(sim, g).muros.length >= baseAlvenaria(nao, g).muros.length) continue; o.push({ id: k, titulo: `A ponta ${k === 'esq' ? 'esquerda' : 'direita'} encosta na parede. Precisa de lateral ali?`, op: [{ nome: 'Fazer a lateral', nota: `${blocos(nao, g)} blocos`, on: !on, m: nao }, { nome: 'Apoiar na parede', nota: `${blocos(sim, g)} blocos. Um profissional define o suporte`, on, m: sim }] }) }
  }
  if (parede && t.lw) {
    const L = compLado(g, l), e = daEsquerda(m, g), sem = { ...g, mods: g.mods.filter(x => x.id !== m.id) }, s = trechos(sem, l, q.d, q.h, base(m, g)).find(([a, b]) => a <= e + 6 && b >= e + q.w - 6)
    if (s) for (const [k, v] of [['esquerda', e - s[0]], ['direita', s[1] - e - q.w]] as const) if (v > 15 && v < 350 && q.w + v <= t.lw[1]) { const esq = k === 'esquerda', n = porEsquerda({ ...m, w: q.w + v, ...(m.em && esq ? { em: m.em.map(i => ({ ...i, x: i.x + v })) } : {}), ...(m.sob?.ap && esq ? { sob: { ...m.sob, ap: m.sob.ap.map(x => x + v) } } : {}) }, g, l, esq ? s[0] : e); if (semErro(n, g)) o.push({ id: 'folga-' + k, some: true, titulo: `Sobram ${cm(v)} à ${k}. Fechar esse espaço?`, texto: 'Fresta estreita junta sujeira e é difícil de limpar.', op: [{ nome: `Esticar até ${(esq ? s[0] < 6 : s[1] > L - 6) ? 'a parede' : 'encostar'}`, nota: `${cm(q.w + v)} de largura`, on: false, m: n }, { nome: 'Deixar assim', on: false, m }] }) }
  }
  if (alv && t.lh) {
    const b = blocoDe(g), B = baseAlvenaria(m, g), passo = b.h + b.j, op = [B.fiadas, B.fiadas + 1].map(n => n * passo + espTampo(m, g)).filter(h => h >= t.lh![0] && h <= t.lh![1]).sort((x, y) => Math.abs(x - q.h) - Math.abs(y - q.h))[0]
    if (B.sobra > 4 && op && Math.abs(op - q.h) > 4) { const n = { ...m, h: op }; if (semErro(n, g)) o.push({ id: 'altura', some: true, titulo: `Com ${cm(op)} de altura, fecha em blocos inteiros. Mudar?`, texto: `Com ${cm(q.h)}, falta completar ${cm(B.sobra)} no topo.`, op: [{ nome: `Usar ${cm(op)}`, on: false, m: n }, { nome: `Manter ${cm(q.h)}`, on: false, m }] }) }
    if (t.ld) { const c0 = cortes(m, g), mais = Math.max(0, ...itens(m).map(i => i.d + folgaDe(m, tipoItem(i.t)!))); let melhor: Mod | null = null, c1 = c0; for (let v = Math.max(t.ld[0], mais, q.d - 60); v <= Math.min(t.ld[1], q.d + 60); v += 10) { const n0 = { ...m, d: v }, n = parede ? porEsquerda(n0, g, l, daEsquerda(m, g)) : n0, c = cortes(n, g); if (c < c1 || (c === c1 && melhor && Math.abs(v - q.d) < Math.abs(dims(melhor).d - q.d))) { c1 = c; melhor = n } } if (melhor && c0 - c1 >= 6 && c1 <= c0 * .5 && semErro(melhor, g)) o.push({ id: 'corte', some: true, titulo: `Com ${cm(dims(melhor).d)} de fundo, corta menos bloco. Mudar?`, op: [{ nome: `Usar ${cm(dims(melhor).d)}`, nota: `${c1} cortes`, on: false, m: melhor }, { nome: `Manter ${cm(q.d)}`, nota: `${c0} cortes`, on: false, m }] }) }
  }
  if (m.em && temPia(m)) {
    const i = m.em.find(x => x.t === 'cuba')!, a = g.mods.filter(p => p.t === 'ponto-agua' && !p.sai && ladoDe(p.rot) === l).map(p => noEixo(m, p.x, p.y) + q.w / 2).sort((x, y) => Math.abs(x - i.x) - Math.abs(y - i.x))[0], n = porItem({ ...m, em: m.em.filter(x => x.id !== i.id) }, 'cuba', g, { w: i.w, d: i.d }), x = n?.em?.at(-1)?.x
    if (a !== undefined && a > -400 && a < q.w + 400 && n && x !== undefined && Math.abs(i.x - a) - Math.abs(x - a) > 80) o.push({ id: 'agua', some: true, titulo: `A água chega a ${cm(Math.abs(i.x - a))} do meio da pia. Pôr a pia mais perto do cano?`, op: [{ nome: 'Sim, mudar a pia', on: false, m: ajeitar(n, g) }, { nome: 'Deixar onde está', on: false, m }] })
  }
  if (m.em) {
    const c = m.em.find(x => x.t === 'cuba'), f = m.em.find(x => x.t === 'cooktop'); if (c && f) { const [a, b] = c.x < f.x ? [c, f] : [f, c], v = b.x - a.x - (a.w + b.w) / 2, [ke, kd] = beiras(m, g), xa = Math.ceil(ke + a.w / 2), xb = Math.floor(q.w - kd - b.w / 2), n = { ...m, em: m.em.map(i => i.id === a.id ? { ...i, x: xa } : i.id === b.id ? { ...i, x: xb } : i) }, v1 = xb - xa - (a.w + b.w) / 2; if (v < 300 && v1 > v + 40 && semErro(n, g)) o.push({ id: 'perto', some: true, titulo: `Pia e cooktop estão a ${cm(v)}. Afastar para não respingar?`, op: [{ nome: `Afastar para ${cm(v1)}`, on: false, m: n }, { nome: 'Deixar assim', on: false, m }] }) }
  }
  return o
}
