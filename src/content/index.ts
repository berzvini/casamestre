import { AULAS } from './aulas'
import type { Doc } from '../domain/search'
import type { Room, InventoryItem } from '../domain/types'
import { TEMPLATES } from '../domain/templates'
import { CATS, PRONTOS } from '../montagem/modelos'
import { GUIAS } from './guias'
import { PROBLEMAS } from './problemas'
import { GLOSSARIO } from './glossario'
import { LICOES } from './licoes'
import { CALCS } from './calculadoras'
import { nomeCat, nomeLocal } from './taxonomia'

export const guia = (id: string) => GUIAS.find(g => g.id === id)
export const DOCS: Doc[] = [
  ...AULAS.map((a): Doc => ({ id: `aula:${a.id}`, tipo: 'licao', titulo: a.titulo, resumo: a.resumo, tags: ['tutorial', 'imagens', 'como fazer', ...a.quadros.map(q => q.f.replace('-', ' '))], rota: `/aula/${a.id}` })),
  ...PROBLEMAS.map((p): Doc => ({ id: `problema:${p.id}`, tipo: 'problema', titulo: p.titulo, resumo: p.resumo, tags: p.tags, rota: `/resolver/${p.id}` })),
  ...PRONTOS.map((p): Doc => ({ id: `pronto:${p.id}`, tipo: 'modelo', titulo: p.nome, resumo: p.resumo, tags: [...p.tags, CATS.find(c => c.id === p.cat)!.nome, 'modelo pronto', '3d'], rota: `/pronto/${p.id}` })),
  ...TEMPLATES.map((t): Doc => ({ id: `modelo:${t.id}`, tipo: 'modelo', titulo: t.titulo, resumo: t.resumo, tags: [...t.tags, nomeCat(t.categoria), ...t.locais.map(nomeLocal)], rota: `/modelo/${t.id}` })),
  ...GUIAS.map((g): Doc => ({ id: `guia:${g.id}`, tipo: g.tipo === 'referencia' ? 'referencia' : 'guia', titulo: g.titulo, resumo: g.resumo, tags: [...g.tags, nomeCat(g.categoria), ...g.locais.map(nomeLocal)], rota: `/guia/${g.id}` })),
  ...CALCS.map((c): Doc => ({ id: `calc:${c.id}`, tipo: 'calculadora', titulo: `Calculadora: ${c.nome}`, resumo: c.resumo, tags: c.tags, rota: `/calculadora/${c.id}` })),
  ...LICOES.map((l): Doc => ({ id: `licao:${l.id}`, tipo: 'licao', titulo: l.titulo, resumo: l.resumo, tags: ['aprender', 'praticar'], rota: `/treino/${l.id}` })),
  ...GLOSSARIO.map((t): Doc => ({ id: `termo:${t.id}`, tipo: 'glossario', titulo: t.nome, resumo: t.texto, tags: t.tags, rota: `/glossario/${t.id}` }))
]
/** Registros reais da casa entram na mesma busca: “qual foi a tinta da sala?” */
export const docsDaCasa = (rooms: Room[], estoque: InventoryItem[]): Doc[] => [
  ...rooms.flatMap((r): Doc[] => [{ id: `casa:${r.id}`, tipo: 'casa', titulo: r.nome, resumo: 'Ambiente da sua casa', tags: ['ambiente'], rota: `/ambiente/${r.id}` }, ...r.fatos.map((f): Doc => ({ id: `casa:${r.id}:${f.id}`, tipo: 'casa', titulo: `${f.titulo} · ${r.nome}`, resumo: f.valor, tags: [f.tipo, r.nome], rota: `/ambiente/${r.id}` }))]),
  ...estoque.map((i): Doc => ({ id: `estoque:${i.id}`, tipo: 'casa', titulo: i.nome, resumo: `No estoque${i.local ? ': ' + i.local : ''}`, tags: ['estoque', i.tipo], rota: '/estoque' }))
]
export { GUIAS, PROBLEMAS, GLOSSARIO, LICOES, CALCS, TEMPLATES }
