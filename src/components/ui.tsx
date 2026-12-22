import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Icone } from './icons'
import { ir, voltar } from '../app/router'
import { baixar, blobTexto, config, estado, novaFoto, useEstado } from '../app/store'
import { um } from '../storage/db'
import type { PhotoMeta, Risco } from '../domain/types'
import { ROTULO_RISCO, type Decisao } from '../domain/risk'
import { lerNumero, num } from '../domain/util'
import { termo } from '../content/glossario'

export function Link({ a, className, children, rotulo }: { a: string; className?: string; children: ReactNode; rotulo?: string }) { return <a href={'#' + a} className={className} aria-label={rotulo} onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); ir(a) }}>{children}</a> }
export function Botao({ children, tipo = 'sec', icone, onClick, disabled, submit, largo, motivo, pressionado, rotulo }: { children?: ReactNode; tipo?: 'pri' | 'sec' | 'terra' | 'texto' | 'perigo'; icone?: string; onClick?: () => void; disabled?: boolean; submit?: boolean; largo?: boolean; motivo?: string; pressionado?: boolean; rotulo?: string }) {
  return <><button type={submit ? 'submit' : 'button'} className={`bt ${tipo}${largo ? ' largo' : ''}${children ? '' : ' so'}`} onClick={onClick} disabled={disabled} aria-pressed={pressionado} aria-label={rotulo} title={rotulo}>{icone && <Icone n={icone} t={20} />}{children && <span>{children}</span>}</button>{disabled && motivo && <small className="motivo">{motivo}</small>}</>
}
export function Topo({ titulo, sub, volta, acoes }: { titulo: string; sub?: ReactNode; volta?: string; acoes?: ReactNode }) {
  useEffect(() => { document.title = `${titulo} · CasaMestre` }, [titulo])
  return <header className="topo">{volta !== undefined && <button type="button" className="bt texto so" aria-label="Voltar" onClick={() => voltar(volta)}><Icone n="volta" /></button>}<div className="topo-t"><h1 tabIndex={-1}>{titulo}</h1>{sub && <p>{sub}</p>}</div>{acoes && <div className="topo-a">{acoes}</div>}</header>
}
const IC: Record<Risco, string> = { baixo: 'certo', moderado: 'alerta', especializado: 'pessoa', indeterminado: 'duvida' }
export const Selo = ({ r }: { r: Risco }) => <span className={`selo r-${r}`}><Icone n={IC[r]} t={16} />{ROTULO_RISCO[r]}</span>
export function Aviso({ tom = 'info', titulo, children }: { tom?: 'info' | 'cuidado' | 'pare' | 'bom'; titulo?: string; children?: ReactNode }) { return <div className={`aviso a-${tom}`} role={tom === 'pare' ? 'alert' : undefined}><Icone n={{ info: 'duvida', cuidado: 'alerta', pare: 'pare', bom: 'certo' }[tom]} /><div>{titulo && <strong>{titulo}</strong>}{children}</div></div> }
/** RiskPanel: resposta única para qualquer entrada bloqueada pelo guardião. */
export function PainelRisco({ d }: { d: Decisao }) {
  if (!d.bloqueia) return null
  return <section className={`risco${d.emergencia ? ' emerg' : ''}`} role="alert"><h2><Icone n={d.emergencia ? 'pare' : 'pessoa'} />{d.titulo}</h2><p>{d.orientacao}</p>{d.emergencia && <p className="fones"><a className="bt perigo" href="tel:193">193 Bombeiros</a><a className="bt perigo" href="tel:192">192 SAMU</a></p>}{d.preparar.length > 0 && <><h3>O que você pode fazer</h3><ul>{d.preparar.map(x => <li key={x}>{x}</li>)}</ul></>}</section>
}
export function Vazio({ icone, titulo, children }: { icone: string; titulo: string; children?: ReactNode }) { return <div className="vazio"><Icone n={icone} t={36} /><h2>{titulo}</h2><div>{children}</div></div> }
export function Dialogo({ aberto, fechar, titulo, children }: { aberto: boolean; fechar: () => void; titulo: string; children: ReactNode }) {
  const r = useRef<HTMLDialogElement>(null), id = useId()
  useEffect(() => { const d = r.current!; if (aberto && !d.open) d.showModal(); if (!aberto && d.open) d.close() }, [aberto])
  return <dialog ref={r} aria-labelledby={id} onClose={fechar} onClick={e => { if (e.target === r.current) fechar() }}>{aberto && <div className="dlg"><header><h2 id={id}>{titulo}</h2><Botao tipo="texto" icone="fecha" rotulo="Fechar" onClick={fechar} /></header>{children}</div>}</dialog>
}
export function Confirmar({ rotulo, titulo, texto, acao, icone = 'lixo', tipo = 'texto', sim = 'Apagar', so }: { rotulo: string; so?: boolean; titulo: string; texto: string; acao: () => void; icone?: string; tipo?: 'texto' | 'sec' | 'perigo'; sim?: string }) {
  const [a, set] = useState(false)
  return <><Botao tipo={tipo} icone={icone} rotulo={so ? rotulo : undefined} onClick={() => set(true)}>{so ? undefined : rotulo}</Botao><Dialogo aberto={a} fechar={() => set(false)} titulo={titulo}><p>{texto}</p><div className="linha fim"><Botao onClick={() => set(false)}>Cancelar</Botao><Botao tipo="perigo" onClick={() => { set(false); acao() }}>{sim}</Botao></div></Dialogo></>
}
export function Campo({ nome, ajuda, erro, children }: { nome: string; ajuda?: ReactNode; erro?: string | null; children: (p: { id: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }) => ReactNode }) {
  const id = useId(); return <div className="campo"><label htmlFor={id}>{nome}</label>{children({ id, 'aria-describedby': ajuda || erro ? id + 'd' : undefined, 'aria-invalid': erro ? true : undefined })}<div id={id + 'd'}>{erro ? <p className="erro">{erro}</p> : ajuda && <p className="ajuda">{ajuda}</p>}</div></div>
}
export const Texto = ({ nome, ajuda, valor, set, linhas, tipo = 'text', max = 4000, exemplo }: { nome: string; ajuda?: ReactNode; valor: string; set: (v: string) => void; linhas?: number; tipo?: string; max?: number; exemplo?: string }) => <Campo nome={nome} ajuda={ajuda}>{p => linhas ? <textarea {...p} rows={linhas} maxLength={max} value={valor} placeholder={exemplo} onChange={e => set(e.target.value)} /> : <input {...p} type={tipo} maxLength={max} value={valor} placeholder={exemplo} onChange={e => set(e.target.value)} />}</Campo>
export const Opcao = ({ nome, ajuda, valor, set, op }: { nome: string; ajuda?: ReactNode; valor: string; set: (v: string) => void; op: { v: string; nome: string }[] }) => <Campo nome={nome} ajuda={ajuda}>{p => <select {...p} value={valor} onChange={e => set(e.target.value)}>{op.map(o => <option key={o.v} value={o.v}>{o.nome}</option>)}</select>}</Campo>

/** Número pt-BR. Vazio e inválido viram undefined, com explicação; nunca zero. */
export function Numero({ nome, ajuda, valor, set, un, min, max, erro }: { nome: string; ajuda?: ReactNode; valor: number | null | undefined; set: (n: number | undefined) => void; un?: string; min?: number; max?: number; erro?: string | null }) {
  const [t, setT] = useState(valor == null ? '' : num(valor, 4).replace(/\./g, '')), foco = useRef(false)
  useEffect(() => { if (!foco.current) setT(valor == null ? '' : num(valor, 4).replace(/\./g, '')) }, [valor])
  const n = lerNumero(t), e = erro ?? (t.trim() && n == null ? 'Use só números. Exemplo: 2,5' : n != null && min !== undefined && n < min ? `O mínimo é ${num(min)}.` : n != null && max !== undefined && n > max ? `O máximo é ${num(max)}.` : null)
  return <Campo nome={nome} ajuda={ajuda} erro={e}>{p => <div className="num"><input {...p} inputMode="decimal" autoComplete="off" value={t} onFocus={() => { foco.current = true }} onBlur={() => { foco.current = false }} onChange={x => { setT(x.target.value); const v = lerNumero(x.target.value); set(v == null || (min !== undefined && v < min) || (max !== undefined && v > max) ? undefined : v) }} />{un && <span>{un}</span>}</div>}</Campo>
}
type UM = 'm' | 'cm' | 'mm'; const F: Record<UM, number> = { m: 1000, cm: 10, mm: 1 }
/** MeasurementField: guarda milímetros, mostra na unidade escolhida e avisa quando parece unidade trocada. */
export function Medida({ nome, ajuda, mm, set, padrao = 'm', min = 1, max = 200000, selo }: { nome: string; ajuda?: ReactNode; mm: number | null | undefined; set: (n: number | undefined) => void; padrao?: UM; min?: number; max?: number; selo?: ReactNode }) {
  const [u, setU] = useState<UM>(padrao), f = F[u], mostra = (v: number | null | undefined, x: number) => v == null ? '' : num(v / x, 4).replace(/\./g, '')
  const [t, setT] = useState(mostra(mm, f)), foco = useRef(false)
  useEffect(() => { if (!foco.current) setT(mostra(mm, f)) }, [mm, f])
  const n = lerNumero(t), v = n == null ? null : Math.round(n * f * 10) / 10, dica = (l: number) => `${num(l / f, 3)} ${u}`
  const erro = t.trim() && v == null ? 'Use só números. Exemplo: 2,5' : v != null && v < min ? `Parece pequeno demais. O mínimo é ${dica(min)}. Confira a unidade.` : v != null && v > max ? `Parece grande demais. O máximo é ${dica(max)}. Confira a unidade.` : null
  return <Campo nome={nome} ajuda={<>{ajuda} {selo}</>} erro={erro}>{p => <div className="num"><input {...p} inputMode="decimal" autoComplete="off" value={t} onFocus={() => { foco.current = true }} onBlur={() => { foco.current = false }} onChange={e => { setT(e.target.value); const y = lerNumero(e.target.value), z = y == null ? undefined : Math.round(y * f * 10) / 10; set(z == null || z < min || z > max ? undefined : z) }} /><select aria-label={`Unidade de ${nome}`} value={u} onChange={e => { const nu = e.target.value as UM; setU(nu); foco.current = false; if (v != null && !erro) setT(mostra(v, F[nu])) }}>{(['m', 'cm', 'mm'] as UM[]).map(x => <option key={x}>{x}</option>)}</select></div>}</Campo>
}
export function Marcavel({ on, set, children, disabled }: { on: boolean; set: (v: boolean) => void; children: ReactNode; disabled?: boolean }) { return <label className={`marca${on ? ' on' : ''}`}><input type="checkbox" checked={on} disabled={disabled} onChange={e => set(e.target.checked)} /><span>{children}</span></label> }
export function Escolhas<T extends string>({ valor, set, op, rotulo }: { valor: T; set: (v: T) => void; op: { v: T; nome: string }[]; rotulo: string }) { return <div className="seg" role="group" aria-label={rotulo}>{op.map(o => <button type="button" key={o.v} aria-pressed={valor === o.v} onClick={() => set(o.v)}>{o.nome}</button>)}</div> }
export function Termos({ ids }: { ids?: string[] }) { const [a, set] = useState<string | null>(null), x = a ? termo(a) : null; return ids?.length ? <div className="termos">{ids.map(i => { const t = termo(i); return t && <button type="button" key={i} aria-expanded={a === i} onClick={() => set(a === i ? null : i)}>O que é {t.nome.toLowerCase()}?</button> })}{x && <p role="status"><strong>{x.nome}.</strong> {x.texto}</p>}</div> : null }
export const Procedencia = ({ o, v }: { o: string; v: string }) => <span className={`proc v-${v}`}>{v === 'confirmada' ? 'Confirmada' : v === 'aproximada' ? 'Aproximada' : 'Pendente'} · {{ usuario: 'informada por você', calculado: 'calculada', 'foto-ia': 'vista em foto', fabricante: 'do fabricante', pendente: 'sem dado' }[o] ?? o}</span>
export function Favorito({ id }: { id: string }) { const f = useEstado(e => e.settings.favoritos.includes(id)); return <button type="button" className={`bt texto so fav${f ? ' on' : ''}`} aria-pressed={f} aria-label={f ? 'Tirar dos favoritos' : 'Guardar nos favoritos'} onClick={() => void config({ favoritos: f ? estado().settings.favoritos.filter(x => x !== id) : [...estado().settings.favoritos, id] })}><Icone n="estrela" /></button> }

/* ---------- fotos ---------- */
export function useFoto(id?: string) {
  const [f, set] = useState<{ url: string; meta: PhotoMeta } | null>(null)
  useEffect(() => { if (!id) { set(null); return } let u = '', vivo = true; void um('photos', id).then(p => { if (!p || !vivo) return; u = URL.createObjectURL(p.blob); set({ url: u, meta: p }) }); return () => { vivo = false; if (u) URL.revokeObjectURL(u) } }, [id])
  return f
}
export function Foto({ id, alt = 'Foto registrada', abrir = true }: { id: string; alt?: string; abrir?: boolean }) { const f = useFoto(id); if (!f) return <span className="foto espera" />; const i = <img src={f.url} alt={f.meta.nota || alt} loading="lazy" />; return abrir ? <Link a={`/foto/${id}`} className="foto" rotulo={`Abrir e anotar: ${f.meta.nota || alt}`}>{i}</Link> : <span className="foto">{i}</span> }
export function PegarFoto({ pronto, rotulo = 'Tirar foto' }: { pronto: (id: string) => void; rotulo?: string }) {
  const c = useRef<HTMLInputElement>(null), g = useRef<HTMLInputElement>(null), [ocupado, set] = useState(false)
  const pega = async (l: FileList | null) => { if (!l?.length) return; set(true); for (const f of [...l]) { const i = await novaFoto(f); if (i) pronto(i) } set(false); if (c.current) c.current.value = ''; if (g.current) g.current.value = '' }
  return <div className="linha"><input ref={c} hidden type="file" accept="image/*" capture="environment" aria-label="Câmera" onChange={e => void pega(e.target.files)} /><input ref={g} hidden type="file" accept="image/*" multiple aria-label="Galeria" onChange={e => void pega(e.target.files)} /><Botao icone="camera" disabled={ocupado} onClick={() => c.current?.click()}>{ocupado ? 'Salvando…' : rotulo}</Botao><Botao tipo="texto" icone="enviar" disabled={ocupado} onClick={() => g.current?.click()}>Da galeria</Botao></div>
}
export { baixar, blobTexto }

/* ---------- voz ---------- */
export const temVoz = () => 'speechSynthesis' in window
export function falar(t: string) { if (!temVoz()) return; const s = window.speechSynthesis; s.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'pt-BR'; const v = s.getVoices(); u.voice = v.find(x => x.voiceURI === estado().settings.voz) ?? v.find(x => x.lang.replace('_', '-').startsWith('pt-BR')) ?? null; s.speak(u) }
export const calar = () => { if (temVoz()) window.speechSynthesis.cancel() }
interface Rec { lang: string; continuous: boolean; interimResults: boolean; start(): void; stop(): void; abort(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null }
const RecC = () => { const w = window as unknown as Record<string, new () => Rec>; return w.SpeechRecognition ?? w.webkitSpeechRecognition }
export const temDitado = () => !!RecC()
/** Uma escuta por toque. O microfone nunca fica aberto sozinho. */
export function useDitado(ouviu: (t: string) => void) {
  const [on, set] = useState(false), [erro, setErro] = useState(''), r = useRef<Rec | null>(null), cb = useRef(ouviu); cb.current = ouviu
  useEffect(() => () => r.current?.abort(), [])
  const alternar = () => { if (on) return r.current?.stop(); const C = RecC(); if (!C) return; calar(); const x = new C(); r.current = x; x.lang = 'pt-BR'; x.continuous = false; x.interimResults = false; x.onresult = e => cb.current(e.results[0][0].transcript); x.onend = () => set(false); x.onerror = e => { set(false); setErro(e.error === 'not-allowed' ? 'Microfone não autorizado. Use os botões.' : e.error === 'network' ? 'O reconhecimento de voz precisa de internet neste navegador.' : e.error === 'aborted' ? '' : 'Não entendi. Tente de novo ou use os botões.') }; setErro(''); try { x.start(); set(true) } catch { setErro('Não foi possível abrir o microfone.') } }
  return { on, erro, alternar }
}
export function Busca({ inicial = '', aoBuscar, foco, exemplo = 'O que você quer fazer em casa?' }: { inicial?: string; aoBuscar: (t: string) => void; foco?: boolean; exemplo?: string }) {
  const [t, set] = useState(inicial), d = useDitado(x => { set(x); aoBuscar(x) })
  useEffect(() => set(inicial), [inicial])
  return <form className="busca" role="search" onSubmit={e => { e.preventDefault(); if (t.trim()) aoBuscar(t.trim()) }}><Icone n="busca" /><input type="search" enterKeyHint="search" aria-label={exemplo} placeholder={exemplo} value={t} autoFocus={foco} maxLength={300} onChange={e => set(e.target.value)} />{temDitado() && <button type="button" className={`bt texto so${d.on ? ' ouvindo' : ''}`} aria-label={d.on ? 'Parar de ouvir' : 'Ditar'} onClick={d.alternar}><Icone n="mic" /></button>}<button className="bt pri" type="submit" aria-label="Buscar"><span>Buscar</span><Icone n="seta" t={20} /></button>{(d.on || d.erro) && <p role="status">{d.on ? 'Ouvindo… fale agora.' : d.erro}</p>}</form>
}
