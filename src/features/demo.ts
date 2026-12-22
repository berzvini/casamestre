import type { Component, InventoryItem, Maintenance, Room } from '../domain/types'
import { agora, hojeISO, uid } from '../domain/util'
import { pronto } from '../montagem/modelos'
import { novoProjeto, projetoMontagem } from '../domain/project'
import { modelo } from '../domain/templates'
import { padroes } from '../domain/compiler'
import { estado, salvarLote } from '../app/store'
/* Casa fictícia para experimentar os três fluxos. Tudo leva demo: true e pode ser apagado de uma vez. */
export async function carregarDemo() {
  const em = agora(), m = (valor: number) => ({ valor, origem: 'usuario' as const, verificacao: 'confirmada' as const, data: em, nota: 'Exemplo' }), c = (nome: string, kind: Component['kind'], x: number, y: number, w: number, d: number, h: number, protegido = false): Component => ({ id: uid(), nome, kind, x, y, z: 0, w, d, h, rot: 0, layer: 'existente', protegido, nota: '' })
  const b = { andar: '', restricoes: '', desconhecido: '', fotoIds: [], demo: true, criadoEm: em, atualizadoEm: em }
  const q: Room = { ...b, id: uid(), nome: 'Quiosque (exemplo)', tipo: 'quiosque', largura: m(4000), profundidade: m(3000), altura: m(2600), piso: 'Cimento liso', paredes: 'Uma parede de alvenaria', forro: 'Telha aparente', naoPodeMudar: 'Churrasqueira e pilares', desconhecido: 'Por onde passa a água', cena: { w: 4000, d: 3000, h: 2600, itens: [c('Churrasqueira', 'objeto', 3200, 0, 800, 700, 2200, true), c('Pilar', 'pilar', 0, 2800, 200, 200, 2600, true), c('Pilar', 'pilar', 3800, 2800, 200, 200, 2600, true)] }, fatos: [] }
  const s: Room = { ...b, id: uid(), nome: 'Sala (exemplo)', tipo: 'sala', largura: m(4200), profundidade: m(3500), altura: m(2700), piso: 'Laminado', paredes: 'Pintura fosca', forro: 'Laje', naoPodeMudar: '', cena: { w: 4200, d: 3500, h: 2700, itens: [c('Sofá', 'movel', 200, 2500, 2100, 900, 850), c('Porta', 'porta', 3300, 0, 800, 100, 2100)] }, fatos: [{ id: uid(), tipo: 'tinta', titulo: 'Tinta das paredes', valor: 'Areia clara, acabamento fosco, código fictício EX-01', origem: 'usuario', verificacao: 'confirmada', data: em }] }
  const inv: InventoryItem[] = [{ id: uid(), nome: 'Retalho de MDF 15 mm', tipo: 'material', spec: 'mdf-15', unidade: 'chapa', qtd: 1, condicao: 'bom', larg: 600, comp: 1000, local: 'Garagem', demo: true, criadoEm: em }, { id: uid(), nome: 'Trena de 5 m', tipo: 'ferramenta', spec: '', unidade: 'un', qtd: 1, condicao: 'bom', local: 'Gaveta', demo: true, criadoEm: em }]
  const tq = modelo('quiosque')!, tc = modelo('caixa')!, conf = (t: typeof tq) => t.params.filter(p => p.confirmar).map(p => p.k)
  const pq = novoProjeto({ nome: 'Quiosque da família (exemplo)', objetivo: 'Pintar, ganhar uma bancada e iluminar para usar à noite.', origem: { tipo: 'modelo', id: 'quiosque' }, room: q, params: { ...padroes(tq), largura: 4000, profundidade: 3000, altura: 2600, aberturas: 18, rendimento: 10 }, confirmados: conf(tq), orcamento: 4000, demo: true })
  const pc = novoProjeto({ nome: 'Caixa dos controles (exemplo)', objetivo: 'Usar o retalho da garagem.', origem: { tipo: 'modelo', id: 'caixa' }, params: { ...padroes(tc), material: 'mdf-15' }, confirmados: conf(tc), demo: true })
  const pm = { ...projetoMontagem('Quiosque novo (exemplo)', structuredClone(pronto('quiosque-tijolo')!.g), 'quiosque-tijolo'), demo: true, atualizadoEm: new Date(Date.now() + 1000).toISOString() }
  const man: Maintenance = { id: uid(), titulo: 'Limpar filtro do ar-condicionado (exemplo)', intervaloDias: 30, fonte: 'Exemplo fictício', roomId: s.id, inicio: hojeISO(), feitos: [], demo: true }
  return salvarLote({ gravar: { rooms: [q, s], inventory: inv, projects: [pc, pq, pm], maintenance: [man] } })
}
export function apagarDemo() { const e = estado(), ids = (x: { id: string; demo: boolean }[]) => x.filter(y => y.demo).map(y => y.id), inv = new Set(ids(e.inventory)); return salvarLote({ apagar: { rooms: ids(e.rooms), projects: ids(e.projects), inventory: [...inv], maintenance: ids(e.maintenance) }, gravar: { projects: e.projects.filter(p => !p.demo && p.reservas.some(r => inv.has(r.itemId))).map(p => ({ ...p, reservas: p.reservas.filter(r => !inv.has(r.itemId)) })) } }) }
