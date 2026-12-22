import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Step } from '../domain/types'
import { Botao, Dialogo, Link, Marcavel, Termos, calar, falar, temDitado, temVoz, useDitado } from '../components/ui'
import { Ilustra, temIlustra } from '../components/ilustra'
import { Icone } from '../components/icons'
import { avisar } from '../app/store'
import { Voltas } from '../components/voltas'
import { norm } from '../domain/util'
import { licao } from '../content/licoes'
import { figurasDa } from '../content/figuras'
import { Figura, Ferramentas, VerAulas } from '../components/tutorial'

const CHAVE = 'casamestre:relogio'
/** Relógio por horário de término: continua certo mesmo se a tela apagar. Não afirma que secou ou curou. */
function Relogio({ id, rotulo }: { id: string; rotulo: string }) {
  const ler = () => { try { const x = JSON.parse(localStorage.getItem(CHAVE) ?? 'null') as { id: string; fim: number } | null; return x?.id === id ? x.fim : null } catch { return null } }
  const [fim, setFim] = useState<number | null>(ler), [ag, setAg] = useState(Date.now), [min, setMin] = useState(''), tocou = useRef(false)
  useEffect(() => { setFim(ler()); tocou.current = false }, [id]) // eslint-disable-line
  useEffect(() => { if (!fim) return; const t = setInterval(() => setAg(Date.now()), 1000); return () => clearInterval(t) }, [fim])
  const falta = fim ? Math.ceil((fim - ag) / 1000) : 0
  useEffect(() => { if (fim && falta <= 0 && !tocou.current) { tocou.current = true; navigator.vibrate?.([300, 150, 300]); avisar('O tempo que você marcou terminou. Confira o rótulo e o aspecto antes de seguir.') } }, [fim, falta])
  const f = (n: number) => `${n >= 3600 ? Math.floor(n / 3600) + ' h ' : ''}${Math.floor((n % 3600) / 60)} min ${String(n % 60).padStart(2, '0')} s`
  return <div className="relogio"><Icone n="relogio" /><div><strong>{rotulo}</strong>{fim ? <p>{falta > 0 ? f(falta) : 'Terminou. Confira antes de seguir.'}</p> : <form onSubmit={e => { e.preventDefault(); const m = Number(min.replace(',', '.')); if (!(m > 0 && m <= 20160)) return; const x = Date.now() + m * 60000; localStorage.setItem(CHAVE, JSON.stringify({ id, fim: x })); tocou.current = false; setAg(Date.now()); setFim(x) }}><input inputMode="decimal" aria-label="Minutos indicados no rótulo" placeholder="minutos" value={min} onChange={e => setMin(e.target.value)} /><Botao submit>Marcar</Botao></form>}<small>O tempo certo é o do rótulo. O relógio não confirma secagem.</small></div>{fim && <Botao tipo="texto" icone="fecha" rotulo="Parar relógio" onClick={() => { localStorage.removeItem(CHAVE); setFim(null) }} />}</div>
}
function useTelaAcesa(on: boolean) {
  useEffect(() => { if (!on || !('wakeLock' in navigator)) return; let s: WakeLockSentinel | null = null, vivo = true; const p = () => { if (document.visibilityState === 'visible') navigator.wakeLock.request('screen').then(x => { if (vivo) s = x; else void x.release() }).catch(() => {}) }; p(); document.addEventListener('visibilitychange', p); return () => { vivo = false; document.removeEventListener('visibilitychange', p); void s?.release() } }, [on])
}
export interface PlayerProps {
  etapa: Step; n: number; total: number; checks: number[]; feita: boolean; setChecks: (c: number[]) => void
  concluir: () => void; reabrir?: () => void; ant?: () => void; prox?: () => void; sos: (tipo?: 'duvida') => void; sair: () => void
  onde?: ReactNode; separar?: ReactNode; travas?: string[]; alerta?: ReactNode; extra?: ReactNode; profissional?: boolean; voltas?: boolean; feitas?: boolean[]
}
/** StepPlayer: uma etapa por vez, igual para guias e projetos. */
export function Player(p: PlayerProps) {
  const { etapa: e } = p, [ajuda, setAjuda] = useState(false), [maos, setMaos] = useState(false), topo = useRef<HTMLHeadingElement>(null), primeira = useRef(true)
  useEffect(() => { setAjuda(false); calar(); if (primeira.current) { primeira.current = false; return } topo.current?.focus({ preventScroll: true }); window.scrollTo(0, 0); if (maos) falar(texto()) }, [e.id]) // eslint-disable-line
  useEffect(() => () => calar(), []); useTelaAcesa(maos)
  const texto = () => `${e.titulo}. ${e.objetivo} ${e.acoes.map((a, i) => `${i + 1}. ${a}`).join(' ')} ${e.parar?.length ? 'Pare se: ' + e.parar.join(' ') : ''}`
  const v = useDitado(t => { const x = norm(t); if (/repet|ler|leia/.test(x)) falar(texto()); else if (/paus|parar|para$/.test(x)) { calar(); avisar('Leitura pausada.') } else if (/nao entendi|ajuda/.test(x)) { setAjuda(true); falar(e.ajuda ?? 'Esta etapa não tem outra explicação. Releia as ações ou abra o SOS.') } else if (/proxim|seguinte|avanc/.test(x)) { if (p.profissional) avisar('Etapa de profissional não avança por voz.'); else if (!p.feita) avisar('Toque em “Concluí” antes. Por voz eu só mudo de tela.'); else p.prox?.() } else if (/volt|anterior/.test(x)) p.ant?.(); else avisar(`Ouvi “${t}”. Tente: próxima etapa, repetir, pausar ou não entendi.`) })
  const travada = !!p.travas?.length, figs = useMemo(() => e.figuras ? figurasDa(e.acoes) : [], [e.acoes, e.figuras]), temFig = figs.some(Boolean)
  return <article className={`player${maos ? ' maos' : ''}`}>
    <div className="player-t"><Botao tipo="texto" icone="fecha" rotulo="Sair das etapas" onClick={p.sair} /><p>Etapa {p.n} de {p.total}</p>{p.voltas && <Voltas />}<Botao tipo="texto" icone="som" pressionado={maos} rotulo="Modo mãos livres" onClick={() => { if (maos) calar(); else falar(texto()); setMaos(!maos) }} /></div>
    <div className="trilho" role="img" aria-label={`Etapa ${p.n} de ${p.total}`}>{Array.from({ length: p.total }, (_, i) => <i key={i} className={`${p.feitas?.[i] ? 'f' : ''}${i === p.n - 1 ? ' a' : ''}`} />)}</div>
    <h1 ref={topo} tabIndex={-1}>{e.titulo}</h1><p className="obj">{e.objetivo}</p>
    {p.alerta}
    {maos && <div className="maos-b"><Botao icone="som" onClick={() => falar(texto())} disabled={!temVoz()} motivo="Este navegador não lê em voz alta.">Repetir</Botao><Botao icone="pausa" onClick={calar}>Pausar</Botao>{temDitado() && <Botao icone="mic" pressionado={v.on} onClick={v.alternar}>{v.on ? 'Ouvindo…' : 'Falar comando'}</Botao>}<p>{v.erro || 'Tela acesa e letra maior. O microfone só abre quando você toca; no Chrome, a fala pode ser processada pelo Google.'}</p></div>}
    {p.onde ?? (!temFig && temIlustra(e.ilustra) && <Ilustra n={e.ilustra} />)}
    {(p.separar || !!e.ferramentas?.length) && <section className="separe"><h2>Separe antes</h2>{p.separar}{!!e.ferramentas?.length && <Ferramentas nomes={e.ferramentas} />}</section>}
    {!!e.aulas?.length && <VerAulas ids={e.aulas} />}
    <section><h2>{p.profissional ? 'Sua parte' : 'Faça assim'}</h2><div className={`acoes${temFig ? ' com-fig' : ''}`}>{e.acoes.map((a, i) => <Marcavel key={i} on={p.checks.includes(i) || p.feita} disabled={p.feita} set={on => p.setChecks(on ? [...p.checks, i] : p.checks.filter(x => x !== i))}>{figs[i] && <Figura f={figs[i]!} />}<span className="ac-t">{temFig && <b>{i + 1}</b>}{a}</span></Marcavel>)}</div></section>
    <Termos ids={e.termos} />
    {e.espera && <Relogio id={e.id} rotulo={e.espera} />}
    {!!e.observar?.length && <section className="observar"><h2>Pode avançar quando</h2><ul>{e.observar.map(x => <li key={x}>{x}</li>)}</ul></section>}
    {!!e.erros?.length && <section className="erros"><h2><Icone n="alerta" />Erros comuns aqui</h2>{e.erros.map(x => <details key={x.t}><summary>{x.t}</summary><dl><dt>Como evitar</dt><dd>{x.evite}</dd><dt>Como perceber</dt><dd>{x.sinal}</dd><dt>Se já aconteceu</dt><dd>{x.corrija}</dd></dl></details>)}</section>}
    {!!e.parar?.length && <section className="parar"><h2><Icone n="pare" />Pare se</h2><ul>{e.parar.map(x => <li key={x}>{x}</li>)}</ul></section>}
    {e.licao && licao(e.licao) && <Link a={`/treino/${e.licao}`} className="lk">Pratique primeiro: {licao(e.licao)!.titulo.toLowerCase()}</Link>}
    {p.extra}
    <div className="ajudas"><Botao icone="duvida" onClick={() => { setAjuda(true); if (maos && e.ajuda) falar(e.ajuda) }}>Não entendi</Botao><Botao tipo="terra" icone="alerta" onClick={() => p.sos()}>Algo deu errado</Botao></div>
    <div className="player-b">{p.ant ? <Botao icone="volta" rotulo="Etapa anterior" onClick={p.ant} /> : <span />}
      {p.feita ? <><span className="ok"><Icone n="certo" />Marcada como feita</span>{p.reabrir && <Botao tipo="texto" onClick={p.reabrir}>Reabrir</Botao>}{p.prox ? <Botao tipo="pri" icone="seta" onClick={p.prox}>Próxima</Botao> : <Botao tipo="pri" onClick={p.sair}>Finalizar</Botao>}</> : <><Botao tipo="pri" icone="certo" largo disabled={travada} onClick={p.concluir}>Concluí esta etapa</Botao>{p.prox && <Botao icone="seta" rotulo="Ver a próxima sem concluir" onClick={p.prox} />}</>}
      {travada && !p.feita && <ul className="travas">{p.travas!.map(t => <li key={t}><Icone n="cadeado" t={16} />{t}</li>)}</ul>}</div>
    <Dialogo aberto={ajuda} fechar={() => setAjuda(false)} titulo="De outro jeito"><p className="grande">{e.ajuda ?? 'Esta etapa não tem uma segunda explicação escrita. Releia o objetivo, veja os termos ou registre sua dúvida.'}</p>{temIlustra(e.ilustra) && <Ilustra n={e.ilustra} />}<Termos ids={e.termos} />{e.licao && <Link a={`/treino/${e.licao}`} className="lk">Praticar com um exemplo</Link>}<div className="linha fim"><Botao onClick={() => { setAjuda(false); p.sos('duvida') }}>Ainda tenho dúvida</Botao><Botao tipo="pri" onClick={() => setAjuda(false)}>Entendi</Botao></div></Dialogo>
  </article>
}
