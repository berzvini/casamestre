/* Página de desenvolvimento: gera as miniaturas dos modelos. Não entra no aplicativo publicado. */
import { Palco, type Opcoes, type Vista } from './palco'
import { PRONTOS } from '../montagem/modelos'
import { vazia } from '../montagem/modelos'
import { TIPOS } from '../montagem/modulos'
import { ACABAMENTOS } from '../montagem/acabamentos'
import { material } from './texturas'
import { figura, idsFiguras } from './figuras'
import { idsAnima, quadro, quadrosDe } from './animacoes'
const el = document.getElementById('q')!; let p: Palco | null = null
Object.assign(window, {
  figs: idsFiguras, figura, animas: idsAnima, quadro, quadrosDe,
  ids: PRONTOS.map(x => x.id), tipos: TIPOS.map(x => x.id),
  foto: (id: string, v: Vista = 'geral', op: Opcoes = {}, mime = 'image/webp') => { const m = PRONTOS.find(x => x.id === id)!; p?.fechar(); p = new Palco(el); p.mostrar(m.g, op); p.ver(v); if (v === 'geral') p.zoom(m.g.base === 'interno' ? .84 : .8); const f = p.foto(mime); return { f, ...p.estatistica() } },
  /** foto de um ambiente com câmera conhecida, para conferir a medição por foto */
  cenario: (id: string, c: { gira: number; sobe: number; tomba: number; x: number; y: number; z: number; f35: number }, mods = true) => { const m = structuredClone(PRONTOS.find(x => x.id === id)!.g); if (!mods) m.mods = m.mods.filter(q => ['porta', 'janela', 'passagem'].includes(q.t)); p?.fechar(); p = new Palco(el); p.mostrar(m, {}); const f = p.sonda(c); return { f, w: m.w / 1000, d: m.d / 1000, h: m.h / 1000 } },
  acabs: ACABAMENTOS.map(x => x.id),
  modulo: (id: string) => { const t = TIPOS.find(q => q.id === id)!, solto = t.onde === 'livre' || t.onde === 'teto', g = vazia('interno', Math.max(900, t.w + 260), Math.max(700, t.d + (solto ? 260 : 120)), t.onde === 'teto' ? 1500 : t.onde === 'vao' ? Math.min(t.z ?? 0, 300) + t.h + 220 : t.onde === 'alto' ? Math.max(1500, t.h + 900) : Math.max(1200, t.h + 160)); g.paredes = { fundo: solto && t.onde !== 'teto' ? 'nao' : 'cheia', dir: 'nao', frente: 'nao', esq: 'nao' }; g.cobertura = 'nenhuma'; g.pilares = false; g.ac.parede = 'tinta-branca'; g.ac.piso = 'porcelanato'; if (/tijolo|churrasqueira$|mureta|lareira|parrilla|lenh|casinha|lenha|pizza|fogueira|balcao/.test(id)) g.ac.revest = 'tijolo'; if (t.onde === 'vao' && t.serv.includes('pedreiro')) g.ac.parede = 'tijolo'; if (id === 'guarda-corpo' || id === 'casinha-gas') g.ac.metal = 'preto'; if (id.includes('pia') || id === 'balcao') g.ac.tampo = 'granito-preto'; const h = t.h; g.mods = [{ id: 'm', t: id, x: g.w / 2, y: solto ? g.d / 2 : t.onde === 'vao' ? 0 : t.d / 2, rot: 0, ...(t.onde === 'vao' && t.z ? { z: 300 } : {}), ...(t.onde === 'alto' ? { z: (g.h - h) / 2 } : {}) }]; p?.fechar(); p = new Palco(el); p.mostrar(g); p.ver('geral'); p.zoom(t.onde === 'vao' ? .86 : t.onde === 'teto' || /varal|coifa/.test(id) ? .98 : .74); return p.foto('image/webp', .82) },
  amostra: (id: string) => { const m = material(id), c = document.createElement('canvas'), x = c.getContext('2d')!; c.width = c.height = 96; const im = m.map?.image as HTMLCanvasElement | undefined; if (im) { const q = Math.min(im.width, im.height), k = q > 400 ? q / 1.5 : q; x.drawImage(im, 0, 0, k, k, 0, 0, 96, 96) } else { x.fillStyle = '#' + m.color.getHexString(); x.fillRect(0, 0, 96, 96) } return c.toDataURL('image/webp', .8) },
  peca: (ids: string[]) => { const g = vazia('externo', 5200, 1500, 2700); g.paredes = { fundo: 'cheia', dir: 'nao', frente: 'nao', esq: 'nao' }; g.cobertura = 'nenhuma'; g.pilares = false; g.ac.parede = 'tinta-branca'; g.ac.piso = 'porcelanato-cinza'; let x = 100; for (const id of ids) { const t = TIPOS.find(q => q.id === id)!; g.mods.push({ id: 'p' + id, t: id, x: x + t.w / 2, y: t.onde === 'livre' || t.onde === 'teto' ? 750 : t.onde === 'vao' ? 0 : t.d / 2, rot: 0 }); x += t.w + 150 } g.w = Math.max(1500, x); p?.fechar(); p = new Palco(el); p.mostrar(g); p.ver('frente'); return p.foto('image/png') }
})
