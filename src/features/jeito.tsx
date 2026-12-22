import { useMemo } from 'react'
import type { Montagem } from '../montagem/tipos'
import { feitoDe } from '../montagem/tampos'
import { completo, facil, linhas, simplificar, type Linha } from '../montagem/simples'
import { planoMontagem } from '../montagem/plano'
import { kitDe } from '../content/ferramentas'
import { Icone } from '../components/icons'
/* Escolha entre o jeito mais simples e o completo. Os números saem dos dois planos de verdade. */
export interface Jeito { on: boolean; manter: string[] }
export const COMPLETO: Jeito = { on: false, manter: [] }
export const comJeito = (g: Montagem, j: Jeito) => j.on ? simplificar(g, j.manter) : completo(g)
const TXT: Record<Linha, [string, string]> = {
  tampo: ['Tampo de pedra já pronto', 'Sem fôrma, ferro nem concreto. A marmoraria mede e instala. Compare o preço.'],
  revest: ['Bloco à vista, sem revestir', 'Absorve água e gordura e suja mais. Dá para revestir depois.'],
  vaos: ['Vãos abertos', 'Sem portas, gavetas nem prateleiras embaixo.']
}
const conta = (g: Montagem) => { const p = planoMontagem(g); return { fer: kitDe(p.tarefas.filter(t => !t.profissional).flatMap(t => t.ferramentas ?? [])).map(k => k.f), mat: p.requisitos.length, et: p.tarefas.length } }
export function EscolhaJeito({ g, j, set }: { g: Montagem; j: Jeito; set: (j: Jeito) => void }) {
  const ls = useMemo(() => linhas(g), [g]), a = useMemo(() => conta(completo(g)), [g]), b = useMemo(() => conta(simplificar(g, j.manter)), [g, j.manter]), fora = a.fer.filter(f => !f.epi && !b.fer.some(x => x.id === f.id)), n = (c: typeof a) => `${c.et} etapas, ${c.fer.length} ferramentas, ${c.mat} materiais`
  const soMad = completo(g).mods.some(m => !m.fixo && feitoDe(m, completo(g))) && completo(g).mods.filter(m => !m.fixo && feitoDe(m, completo(g))).every(m => facil(m, completo(g)) === 'mad-painel')
  return <section className="jeito" aria-label="Jeito de fazer"><h2>Como você quer fazer?</h2><div className="jeito-2" role="group" aria-label="Jeito de fazer"><button type="button" aria-pressed={j.on} onClick={() => set({ ...j, on: true })}><strong>Mais simples</strong><small>Só o necessário</small><span>{n(b)}</span></button><button type="button" aria-pressed={!j.on} onClick={() => set({ ...j, on: false })}><strong>Completo</strong><small>Com todo o acabamento</small><span>{n(a)}</span></button></div>
    {j.on && <>{ls.length > 0 && <div className="acoes">{ls.map(k => { const on = !j.manter.includes(k); return <label key={k} className={`marca${on ? ' on' : ''}`}><input type="checkbox" checked={on} onChange={() => set({ on: true, manter: on ? [...j.manter, k] : j.manter.filter(x => x !== k) })} /><span><strong>{k === 'tampo' && soMad ? 'Painel de madeira pronto' : TXT[k][0]}</strong><small>{k === 'tampo' && soMad ? 'Já vem colado e cortado na loja. Você só protege e prende.' : TXT[k][1]}</small></span></label> })}</div>}
      {fora.length > 0 && <><h3>Você não precisa de</h3><ul className="ferrs fora" tabIndex={0} aria-label="Ferramentas que ficaram de fora">{fora.map(f => <li key={f.id}><div><img src={`./figuras/${f.img}.webp`} alt="" loading="lazy" width={240} height={180} /><span>{f.nome}</span></div></li>)}</ul><p className="ajuda">O passo a passo já troca por coisa comum ou por peça cortada na loja.</p></>}
      <p className="jeito-s"><Icone n="certo" t={18} />Óculos, luvas, máscara e calçado fechado continuam. Gás, luz e água continuam com profissional.</p></>}</section>
}
