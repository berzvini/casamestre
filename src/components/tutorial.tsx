import { useState } from 'react'
import { ANIMADAS } from '../content/anima'
import { Filme } from './filme'
import { aula, type Aula } from '../content/aulas'
import { DISPENSA, ferramentaDe, type Ferramenta } from '../content/ferramentas'
import { config, estado, useEstado } from '../app/store'
import { Botao, Dialogo } from './ui'
import { Icone } from './icons'

/** quadro que vira capa do cartão */
const CAPA: Record<string, number> = { amarrar: 3, bloco: 3, rebocar: 5, pintar: 5, fixar: 3 }
const pequena = (f: string) => /^[fm]-/.test(f)
const Parada = ({ f, alt = '' }: { f: string; alt?: string }) => <img className={`figu${pequena(f) ? ' peq' : ''}`} src={`./figuras/${f}.webp`} alt={alt} loading="lazy" width={pequena(f) ? 240 : 480} height={pequena(f) ? 180 : 360} />
export const Figura = ({ f, alt }: { f: string; alt?: string }) => ANIMADAS.has(f) ? <Filme key={f} f={f} alt={alt} /> : <Parada f={f} alt={alt} />
export const Quadros = ({ a }: { a: Aula }) => <>{a.cuidado && <p className="aula-c"><Icone n="alerta" />{a.cuidado}</p>}<ol className="quadros">{a.quadros.map((q, i) => <li key={i}><Figura f={q.f} /><p><b>{i + 1}</b>{q.t}</p></li>)}</ol>{a.erro && <p className="aula-e"><strong>Erro comum:</strong> {a.erro}</p>}</>
export const Cartao = ({ a }: { a: Aula }) => <><img src={`./figuras/${a.quadros[Math.min(a.quadros.length - 1, CAPA[a.id] ?? 1)].f}.webp`} alt="" loading="lazy" width={480} height={360} /><i className="selo-f" aria-hidden="true" /><span><strong>{a.titulo}</strong><small>{a.quadros.length} passos</small></span></>
/** Tutoriais da etapa. Abrem por cima, sem perder o lugar. */
export function VerAulas({ ids }: { ids: string[] }) {
  const [on, set] = useState<Aula | null>(null), as = ids.map(aula).filter((a): a is Aula => !!a); if (!as.length) return null
  return <section><h2>Nunca fez? Veja como</h2><div className="aulas fila">{as.map(a => <button type="button" key={a.id} onClick={() => set(a)}><Cartao a={a} /></button>)}</div><Dialogo aberto={!!on} fechar={() => set(null)} titulo={on?.titulo ?? ''}>{on && <><Quadros a={on} /><Botao tipo="pri" largo onClick={() => set(null)}>Entendi, voltar à etapa</Botao></>}</Dialogo></section>
}
const marca = (id: string, v: boolean) => { const t = { ...estado().settings.tenho }; if (t[id] === v) delete t[id]; else t[id] = v; void config({ tenho: t }) }
const Tenho = ({ f, v }: { f: Ferramenta; v?: boolean }) => <div className="tenho" role="group" aria-label={f.nome}><button type="button" aria-pressed={v === true} onClick={() => marca(f.id, true)}>Tenho</button><button type="button" aria-pressed={v === false} onClick={() => marca(f.id, false)}>Não tenho</button></div>
const Sem = ({ f }: { f: Ferramenta }) => <p className={`sem${f.epi ? ' epi' : ''}`}><strong>{f.epi ? 'Não comece sem.' : 'Se não tem, faça assim:'}</strong> {f.sem}</p>
function Ficha({ f }: { f: Ferramenta }) { const v = useEstado(e => e.settings.tenho?.[f.id]); return <div className="ficha"><Figura f={f.img} /><p className="grande">{f.serve}</p><p><strong>Como usar:</strong> {f.usa}</p><Tenho f={f} v={v} /><Sem f={f} /></div> }
/** Ferramentas de uma etapa, com foto. As que faltam já mostram a saída. */
export function Ferramentas({ nomes }: { nomes: string[] }) {
  const tenho = useEstado(e => e.settings.tenho), [ab, setAb] = useState<Ferramenta | null>(null), it = nomes.map(n => ({ n, f: ferramentaDe(n) })), falta = [...new Set(it.flatMap(x => x.f && tenho?.[x.f.id] === false ? [x.f] : []))]
  return <><ul className="ferrs">{it.map(({ n, f }) => <li key={n}>{f ? <button type="button" aria-haspopup="dialog" className={tenho?.[f.id] === false ? 'nao' : tenho?.[f.id] ? 'sim' : ''} onClick={() => setAb(f)}><img src={`./figuras/${f.img}.webp`} alt="" loading="lazy" width={240} height={180} /><span>{n}</span></button> : <span>{n}</span>}</li>)}</ul>{falta.length === 0 && <p className="ajuda">Falta alguma? Toque nela e veja o que usar no lugar.</p>}{falta.map(f => <div key={f.id} className="falta"><b>{f.nome}</b><Sem f={f} /></div>)}<Dialogo aberto={!!ab} fechar={() => setAb(null)} titulo={ab?.nome ?? ''}>{ab && <Ficha f={ab} />}</Dialogo></>
}
/** Lista completa: marcar o que tem e ver a saída para o que falta. */
export function KitLista({ kit }: { kit: { f: Ferramenta; nomes: string[] }[] }) {
  const tenho = useEstado(e => e.settings.tenho), [ab, setAb] = useState<Ferramenta | null>(null)
  return <>{([['Precisa ter', kit.filter(k => !DISPENSA.has(k.f.id))], ['Dá para fazer sem', kit.filter(k => DISPENSA.has(k.f.id))]] as const).filter(([, l]) => l.length).map(([n, l]) => <section key={n}><h2>{n}</h2><ul className="kit">{l.map(({ f }) => <li key={f.id}><button type="button" className="kit-i" aria-haspopup="dialog" aria-label={`Ver ${f.nome}`} onClick={() => setAb(f)}><img src={`./figuras/${f.img}.webp`} alt="" loading="lazy" width={240} height={180} /></button><div><strong>{f.nome}</strong><p>{f.serve}</p><Tenho f={f} v={tenho?.[f.id]} />{tenho?.[f.id] === false && <Sem f={f} />}</div></li>)}</ul></section>)}<Dialogo aberto={!!ab} fechar={() => setAb(null)} titulo={ab?.nome ?? ''}>{ab && <Ficha f={ab} />}</Dialogo></>
}
