import type { InventoryItem, Plan, Project, Room } from './types'
import { SINAIS } from './risk'
import { dataBR, esc, medida, num, reais } from './util'
import type { Linha } from './shopping'
import { custos } from './shopping'
import { cenaDoProjeto } from './compiler'

/** Aspas e proteção contra fórmula: célula que começa com = + - @ vira texto em planilhas. */
const cel = (v: string | number | null) => { let s = v == null ? '' : typeof v === 'number' ? String(v).replace('.', ',') : v; if (typeof v === 'string' && /^[=+\-@\t]/.test(s)) s = `'${s}`; return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }
export function csvCompras(linhas: Linha[], pj: Project): string {
  const L: (string | number | null)[][] = [['Item', 'Fase', 'Usar', 'Unidade', 'Do estoque', 'Embalagem', 'Comprar', 'Sobra prevista', 'Preço unitário', 'Custo', 'Fonte do preço', 'Data do preço', 'Situação']]
  const r = (n: number | null) => n == null ? null : Math.round(n * 1000) / 1000
  for (const l of linhas) L.push([l.req.nome, l.req.fase, r(l.precisa), l.req.unidade, r(l.doEstoque), r(l.embalagem), l.comprar, r(l.sobra), l.preco?.preco ?? null, l.custo, l.preco?.fonte ?? '', l.preco ? dataBR(l.preco.data) : '', pj.compras[l.req.id] ? 'comprado' : l.custo == null ? 'sem cotação' : 'a comprar'])
  return '\ufeff' + L.map(x => x.map(cel).join(';')).join('\r\n')
}
export function textoCompras(linhas: Linha[], pj: Project): string {
  const f = linhas.filter(l => l.comprar !== 0 && !pj.compras[l.req.id])
  return `Lista de compras: ${pj.nome}\n\n${f.map(l => `☐ ${l.req.nome}: ${l.comprar != null ? `${l.comprar} ${l.req.embalagemNome ?? (l.req.pecas ? 'chapa(s)' : 'un')}` : `${num(l.faltam)} ${l.req.unidade}`}${l.req.pecas ? `\n${l.req.pecas.map(p => `   ${p.qtd} × ${p.nome}: ${medida(p.w)} × ${medida(p.h)}`).join('\n')}` : ''}`).join('\n') || 'Nada a comprar.'}`
}
const doc = (t: string, corpo: string) => `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(t)}</title><style>body{font:16px/1.5 system-ui,sans-serif;color:#202A26;max-width:760px;margin:24px auto;padding:0 16px}h1{color:#174D3D;line-height:1.2}h2{margin-top:32px;border-bottom:1px solid #DFE3DA}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #DFE3DA;padding:6px 8px 6px 0;text-align:left;vertical-align:top}img{max-width:100%;border-radius:6px}svg{max-width:100%;height:auto}.n{color:#56635c;font-size:14px}</style><body>${corpo}</body></html>`
const ul = (a: string[]) => a.length ? `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="n">Nada registrado.</p>'

/** Planta simples em SVG, a partir da mesma cena do editor. */
export function plantaSVG(pj: Project, plan: Plan): string {
  const s = cenaDoProjeto(plan, pj), k = 700 / Math.max(s.w, s.d)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -30 ${s.w * k + 40} ${s.d * k + 60}" width="700"><rect width="${s.w * k}" height="${s.d * k}" fill="#fff" stroke="#202A26" stroke-width="3"/>${s.itens.filter(i => i.kind !== 'zona').map(i => { const q = Math.round(i.rot / 90) % 2 !== 0, w = (q ? i.d : i.w) * k, d = (q ? i.w : i.d) * k; return `<rect x="${i.x * k}" y="${i.y * k}" width="${w}" height="${d}" fill="${i.layer === 'existente' ? '#DFE3DA' : '#F3D9C9'}" stroke="${i.layer === 'existente' ? '#56635c' : '#C86C37'}"/><text x="${i.x * k + w / 2}" y="${i.y * k + d / 2}" font-size="12" text-anchor="middle" font-family="sans-serif">${esc(i.nome)}</text>` }).join('')}<text x="0" y="-10" font-size="14" font-family="sans-serif">${medida(s.w)} de largura × ${medida(s.d)} de profundidade</text></svg>`
}
/** Briefing: prepara a contratação. Não é projeto técnico. */
export function briefing(pj: Project, plan: Plan, linhas: Linha[], room?: Room, fotos: { src: string; nota: string }[] = []): string {
  const prof = plan.tarefas.filter(t => t.profissional), itens = linhas.filter(l => prof.some(t => l.req.etapas.includes(t.id)))
  const exist = pj.existente?.itens ?? []
  return doc(`Briefing: ${pj.nome}`, `<h1>${esc(pj.nome)}</h1><p class="n">Briefing para orçamento, preparado pelo proprietário em ${dataBR(new Date().toISOString())}. Medidas informadas por leigo: confirme no local. Não é projeto estrutural, elétrico, hidráulico ou de gás.${pj.demo ? ' DADOS FICTÍCIOS DE DEMONSTRAÇÃO.' : ''}</p>
<h2>Objetivo</h2><p>${esc(pj.objetivo || 'Não informado.')}</p>
<h2>Serviços a avaliar</h2>${prof.map(t => `<p><strong>${esc(t.titulo)}</strong><br>${esc(t.objetivo)}</p>`).join('') || '<p>Avaliação geral do local.</p>'}
<h2>Medidas informadas</h2><table>${plan.resumo.map(r => `<tr><th>${esc(r.rotulo)}</th><td>${esc(r.valor)}</td></tr>`).join('')}${pj.params.largura ? `<tr><th>Ambiente</th><td>${medida(Number(pj.params.largura))} × ${medida(Number(pj.params.profundidade))}${pj.params.altura ? ` × ${medida(Number(pj.params.altura))} de altura` : ''}</td></tr>` : ''}</table>
<h2>Croqui conceitual</h2>${plantaSVG(pj, plan)}
<h2>O que já existe</h2>${ul(exist.map(i => `${i.nome}${i.protegido ? ' (não pode mudar)' : ''}: ${medida(i.w)} × ${medida(i.d)}${i.nota ? `. ${i.nota}` : ''}`))}${room?.naoPodeMudar ? `<p><strong>Não pode mudar:</strong> ${esc(room.naoPodeMudar)}</p>` : ''}
<h2>O que não sabemos</h2>${ul([...(room?.desconhecido ? [room.desconhecido] : []), ...plan.faltando, 'O que há dentro de paredes, piso e teto.'])}
<h2>Sinais observados</h2>${ul([...pj.sinais.map(s => SINAIS.find(x => x.id === s)?.texto ?? s), ...pj.problemas.filter(p => p.estado === 'aberta').map(p => p.texto)])}
<h2>Materiais a decidir</h2>${ul(itens.map(l => `${l.req.nome}: cerca de ${num(l.precisa)} ${l.req.unidade}. ${l.req.nota ?? ''}`))}
<h2>Perguntas para comparar propostas</h2>${ul(['O que está incluído e o que não está?', 'Material e mão de obra podem vir separados?', 'Qual o prazo e a ordem dos serviços?', 'Quem responde tecnicamente e qual documento será emitido, quando exigido?', 'Qual a garantia e como acionar?', 'O que acontece se aparecer um imprevisto?'])}
${fotos.length ? `<h2>Fotos escolhidas</h2>${fotos.map(f => `<figure><img src="${f.src}" alt=""><figcaption>${esc(f.nota)}</figcaption></figure>`).join('')}` : ''}`)
}
/** Portfólio e diário: legível em qualquer navegador, fora do app. */
export function portfolio(pj: Project, plan: Plan, linhas: Linha[], fotos: Record<string, string>): string {
  const c = custos(linhas, pj)
  return doc(pj.nome, `<h1>${esc(pj.nome)}</h1><p>${esc(pj.objetivo)}</p>${pj.demo ? '<p class="n">Projeto de demonstração, com dados fictícios.</p>' : ''}${plantaSVG(pj, plan)}
<h2>Etapas</h2><table>${plan.tarefas.map(t => { const e = pj.etapas[t.id]; return `<tr><td>${e?.feita ? '✓' : '–'}</td><td>${esc(t.titulo)}</td><td>${e?.feitaEm ? dataBR(e.feitaEm) : ''}</td></tr>` }).join('')}</table><p class="n">“Feita” significa marcada pelo usuário. Não é certificação.</p>
<h2>Materiais</h2><table>${linhas.map(l => `<tr><td>${esc(l.req.nome)}</td><td>${num(l.precisa)} ${l.req.unidade}</td><td>${reais(l.custo)}</td></tr>`).join('')}</table>
<h2>Custos</h2><p>Pago: ${reais(c.pago)}. Previsto com os preços conhecidos: ${reais(c.previsto)}${c.completo ? '' : ` (parcial: ${c.semPreco.length} sem cotação)`}.</p>
<h2>Diário</h2>${pj.diario.map(d => `<h3>${dataBR(d.data)}</h3><p>${esc(d.texto)}</p>${d.fotoIds.map(f => fotos[f] ? `<img src="${fotos[f]}" alt="">` : '').join('')}`).join('') || '<p class="n">Sem registros.</p>'}`)
}
/** Arquivo de calendário: o lembrete toca pelo app de agenda do celular, mesmo com o CasaMestre fechado. */
export function ics(ev: { id: string; titulo: string; data: string; intervaloDias: number }[]): string {
  const e = (s: string) => s.replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n')
  const carimbo = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '')
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//CasaMestre//PT-BR', ...ev.flatMap(x => ['BEGIN:VEVENT', `UID:${x.id}@casamestre`, `DTSTAMP:${carimbo}`, `DTSTART;VALUE=DATE:${x.data.slice(0, 10).replace(/-/g, '')}`, `RRULE:FREQ=DAILY;INTERVAL=${x.intervaloDias}`, `SUMMARY:${e(x.titulo)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT9H', `DESCRIPTION:${e(x.titulo)}`, 'END:VALARM', 'END:VEVENT']), 'END:VCALENDAR'].join('\r\n')
}
export const csvEstoque = (it: InventoryItem[]) => '\ufeff' + [['Item', 'Tipo', 'Quantidade', 'Unidade', 'Condição', 'Local'], ...it.map(i => [i.nome, i.tipo, i.qtd, i.unidade, i.condicao, i.local])].map(x => x.map(cel).join(';')).join('\r\n')
