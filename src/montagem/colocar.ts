import type { Lado, Mod, Montagem } from './tipos'
import { LADOS } from './tipos'
import { dims, planta, tipo } from './modulos'
import { assentar, conferir, encostar, ladoDe } from './regras'
import { uid } from '../domain/util'
const nota = (g: Montagem, id: string) => conferir(g).reduce((s, p) => s + (p.ids.includes(id) ? p.nivel === 'erro' ? 100 : p.nivel === 'aviso' ? 8 : 0 : 0), 0)
/** Acha o melhor lugar livre para um módulo novo. Se não couber, devolve null. */
export function colocar(t: string, g: Montagem, pref?: Lado): Mod | null {
  const q = tipo(t); if (!q) return null; const m: Mod = { id: uid(), t, x: g.w / 2, y: g.d / 2, rot: 0 }; let melhor: Mod | null = null, n = 1e9
  const testa = (c: Mod, extra: number) => { const v = nota({ ...g, mods: [...g.mods, c] }, c.id) + extra; if (v < n) { n = v; melhor = c } }
  if (q.onde === 'teto' || q.onde === 'livre') { const passo = Math.max(150, Math.min(g.w, g.d) / 14); for (let y = passo / 2; y < g.d; y += passo) for (let x = passo / 2; x < g.w; x += passo) for (const rot of [0, 90]) { const c = assentar({ ...m, rot }, g, { x, y }); testa(c, Math.hypot(c.x - g.w / 2, c.y - g.d / 2) / 4000 + rot / 900) } }
  else for (const l of [...LADOS].sort((a, b) => Number(b === pref) - Number(a === pref))) { const cheia = g.paredes[l] === 'cheia'; if (!cheia && q.onde !== 'parede') continue; const L = l === 'fundo' || l === 'frente' ? g.w : g.d, w = dims(m).w; for (let p = w / 2; p <= L - w / 2 + 1; p += 50) testa(encostar(m, g, l, p), (cheia ? 0 : 4) + (l === pref ? 0 : l === 'fundo' ? .5 : l === 'frente' ? 2 : 1) + p / 1e5) }
  return n < 100 ? melhor : null
}
export interface Conjunto { id: string; nome: string; para: ('quiosque' | 'cozinha' | 'banheiro' | 'sala' | 'quarto' | 'servico')[]; min: number; /** [tipo, largura, estica?] */ base: [string, number, boolean?][]; alto?: [string, number, number][] }
/** Paredes que já funcionam: a ordem dos módulos foi pensada para o uso; a parte elástica se ajusta à largura. */
export const CONJUNTOS: Conjunto[] = [
  { id: 'churras-1', nome: 'Pia, churrasqueira e apoio', para: ['quiosque'], min: 2700, base: [['bancada-tijolo-pia', 1200, true], ['churrasqueira', 1000], ['bancada-tijolo', 800]] },
  { id: 'churras-2', nome: 'Churrasqueira no meio e geladeira', para: ['quiosque'], min: 3500, base: [['bancada-pia', 1200, true], ['churrasqueira-moderna', 1100], ['bancada', 600], ['geladeira', 700]] },
  { id: 'churras-3', nome: 'Fogão a lenha com bancada', para: ['quiosque'], min: 3400, base: [['bancada-tijolo-pia', 1200, true], ['fogao-lenha', 1400], ['bancada-tijolo', 800]] },
  { id: 'bar', nome: 'Parede de bar', para: ['quiosque'], min: 2500, base: [['frigobar', 500], ['bancada-pia', 1200, true], ['adega', 450]] },
  { id: 'coz-1', nome: 'Geladeira, pia e cooktop', para: ['cozinha'], min: 2700, base: [['geladeira', 700], ['bancada-pia', 1100, true], ['bancada-cooktop', 900]] },
  { id: 'coz-2', nome: 'Torre, pia, cooktop e geladeira', para: ['cozinha'], min: 3600, base: [['torre-forno', 650], ['bancada-pia', 1100, true], ['bancada-cooktop', 900], ['bancada-gavetas', 400], ['geladeira', 700]] },
  { id: 'coz-3', nome: 'Fogão de piso e gavetas', para: ['cozinha'], min: 2700, base: [['bancada-gavetas', 600], ['fogao', 600], ['bancada-pia', 1100, true], ['geladeira', 700]] },
  { id: 'coz-4', nome: 'Despensa e bancada de apoio', para: ['cozinha'], min: 1700, base: [['despensa', 800], ['bancada', 900, true]] },
  { id: 'ban-1', nome: 'Vaso e lavatório', para: ['banheiro'], min: 1350, base: [['vaso', 380], ['lavatorio', 700, true]] },
  { id: 'sala-1', nome: 'Rack entre estantes', para: ['sala'], min: 2800, base: [['estante', 800], ['rack', 1200, true], ['estante', 800]] },
  { id: 'sala-2', nome: 'Painel ripado inteiro', para: ['sala'], min: 1400, base: [['painel-tv', 1400, true]] },
  { id: 'sala-3', nome: 'Estante de parede inteira', para: ['sala', 'quarto'], min: 900, base: [['estante', 900, true]] },
  { id: 'qua-1', nome: 'Cama com dois criados', para: ['quarto'], min: 2700, base: [['criado', 450], ['cama-casal', 1700], ['criado', 450]] },
  { id: 'qua-2', nome: 'Guarda-roupa inteiro', para: ['quarto'], min: 900, base: [['guarda-roupa', 900, true]] },
  { id: 'qua-3', nome: 'Closet inteiro', para: ['quarto'], min: 900, base: [['closet', 900, true]] },
  { id: 'ser-1', nome: 'Tanque, máquina e bancada', para: ['servico'], min: 1700, base: [['tanque', 600], ['maquina', 620], ['bancada', 450, true]] },
  { id: 'ser-2', nome: 'Bancada de oficina e estante', para: ['servico'], min: 2100, base: [['bancada-oficina', 1000, true], ['estante-metal', 1000]] }
]
export const larguraLado = (g: Montagem, l: Lado) => l === 'fundo' || l === 'frente' ? g.w : g.d
/** Troca o que está encostado num lado pelo conjunto. Portas e janelas ficam. */
export function aplicarConjunto(c: Conjunto, g: Montagem, l: Lado): Montagem | null {
  const L = larguraLado(g, l); if (L < c.min) return null; const fixo = c.base.reduce((s, b) => s + (b[2] ? 0 : b[1]), 0), el = c.base.filter(b => b[2]).length
  const lim = (t: string, w: number) => { const q = tipo(t)!.lw; return q ? Math.min(q[1], Math.max(q[0], w)) : w }, ws = c.base.map(([t, w, e]) => e ? lim(t, Math.floor((L - fixo) / el / 50) * 50) : w), tot = ws.reduce((a, b) => a + b, 0); if (tot > L + 1) return null
  const folga = L - tot, ini = el ? 0 : folga / 2, n = { ...g, mods: g.mods.filter(m => !(ladoDe(m.rot) === l && tipo(m.t)?.onde === 'parede' && noLado(m, g, l))) }; let p = ini
  const novos = c.base.map(([t], i): Mod => { const m = encostar({ id: uid(), t, x: 0, y: 0, rot: 0, w: ws[i] }, g, l, p + ws[i] / 2); p += ws[i]; return m }); return { ...n, mods: [...n.mods, ...novos] }
}
function noLado(m: Mod, g: Montagem, l: Lado) { const p = planta(m); return l === 'fundo' ? p.y < 80 : l === 'esq' ? p.x < 80 : l === 'dir' ? p.x + p.w > g.w - 80 : p.y + p.d > g.d - 80 }
