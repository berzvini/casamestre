import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import type { Lado, Mod, Montagem } from '../montagem/tipos'
import { dims, nomeMod } from '../montagem/modulos'
import { onde } from '../montagem/ideias'
import { podeFazer } from '../montagem/fazer'
import { LOOKS, montar, receitasDe, resumir, vestir, type Pronta } from '../montagem/prontas'
import { projetoMontagem } from '../domain/project'
import { medida, trena } from '../domain/util'
import { Aviso, Botao, Escolhas, Link, Topo, Vazio } from '../components/ui'
import { Icone } from '../components/icons'
import { avisar, salvar, useEstado } from '../app/store'
import { ir, useRota } from '../app/router'
import { PalcoVista, Ponte } from './galeria'
import { capaDe } from './espaco'

/* Guarda o que já foi montado e fotografado enquanto o app está aberto. */
const contas = new Map<string, Map<string, Pronta[]>>(), fotos = new Map<string, string>()
const contaDe = (esp: string) => { let c = contas.get(esp); if (!c) { contas.clear(); fotos.clear(); contas.set(esp, c = new Map()) } return c }
const pausa = (ms: number) => new Promise(r => setTimeout(r, ms))
/** Monta uma ideia por vez, para a tela não travar. */
function useProntas(esp: Montagem | undefined) {
  const chave = useMemo(() => esp ? JSON.stringify(esp) : '', [esp]), rs = useMemo(() => esp ? receitasDe(esp) : [], [esp]), [n, setN] = useState(0)
  useEffect(() => { if (!esp) return; let vivo = true; void (async () => { const c = contaDe(chave); for (const [i, r] of rs.entries()) { if (!vivo) return; if (!c.has(r.id)) { await pausa(16); if (!vivo) return; c.set(r.id, montar(r, esp)) } setN(i + 1) } })(); return () => { vivo = false } }, [chave]) // eslint-disable-line
  const c = contas.get(chave); return { chave, lista: rs.flatMap(r => { const x = c?.get(r.id); return x?.[0] ? [x] : [] }), feitas: n, total: rs.length }
}
/** Tira a foto de cada ideia dentro do espaço da pessoa, uma de cada vez, com um palco só. */
function useFotos(esp: Montagem | undefined, pedidos: { k: string; mods: Mod[]; lado: Lado }[], pronto: boolean) {
  const [, muda] = useState(0), falta = pronto ? pedidos.filter(p => !fotos.has(p.k)) : [], j = falta.map(p => p.k).join()
  useEffect(() => {
    if (!esp || !falta.length) return; let vivo = true, fecha = () => {}
    void (async () => { try {
      const { Palco } = await import('../render/palco'); if (!vivo) return
      const el = document.createElement('div'); el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'position:fixed;left:-3000px;top:0;width:640px;height:480px;pointer-events:none'; document.body.append(el); const p = new Palco(el, {}, { leve: true }); fecha = () => { p.fechar(); el.remove() }
      for (const x of falta) { p.mostrar({ ...esp, mods: [...esp.mods, ...x.mods] }, { coberta: false }); await pausa(120); if (!vivo) return; p.vitrine(x.lado); const f = await capaDe(p.foto('image/jpeg', .9)); if (!vivo) return; if (f) { fotos.set(x.k, f); muda(n => n + 1) } }
    } catch { /* sem 3D: fica a imagem das peças */ } finally { fecha(); fecha = () => {} } })()
    return () => { vivo = false; fecha(); fecha = () => {} }
  }, [j, esp]) // eslint-disable-line
}
const Selo = ({ prof }: { prof: string[] }) => <span className={`selo-p ${prof.length ? 'tem' : ''}`}><Icone n={prof.length ? 'alerta' : 'certo'} t={18} />{!prof.length ? 'Sem profissional' : prof.every(t => /água|torneira/i.test(t)) ? 'Só a água é com encanador' : 'Uma parte é com profissional'}</span>
const Capa = ({ f, mods, nome }: { f?: string; mods: Mod[]; nome: string }) => f ? <img src={f} alt={`${nome} no seu espaço`} width={640} height={480} /> : <span className="cp-esp">{mods.slice(0, 4).map(m => <img key={m.id} src={`./modulos/${m.t}.webp`} alt="" loading="lazy" />)}</span>

export function Prontas({ id }: { id: string }) {
  const room = useEstado(e => e.rooms.find(r => r.id === id)), esp = room?.espaco as Montagem | undefined, { query } = useRota(), qual = query.get('i'), P = useProntas(esp), acabou = P.feitas >= P.total
  if (!room || !esp) return <><Topo titulo="Ideias prontas" volta="/espaco" /><Vazio icone="planta" titulo="Primeiro desenhe o espaço"><Botao tipo="pri" onClick={() => ir(room ? `/espaco/${id}` : '/espaco/novo')}>Desenhar agora</Botao></Vazio></>
  const x = qual ? P.lista.find(l => l[0].id === qual) : undefined
  if (x) return <Uma key={qual} id={id} nomeE={room.nome} capa={room.capa} esp={esp} ops={x} />
  if (qual && !acabou) return <><Topo titulo="Ideias prontas" volta={`/prontas/${id}`} /><Ponte /></>
  return <Lista id={id} nomeE={room.nome} esp={esp} P={P} acabou={acabou} />
}
function Lista({ id, nomeE, esp, P, acabou }: { id: string; nomeE: string; esp: Montagem; P: ReturnType<typeof useProntas>; acabou: boolean }) {
  const [so, setSo] = useState<'todas' | 'eu'>('todas'), itens = useMemo(() => P.lista.map(([p]) => { const mods = vestir(p.mods, p.estilos[0], esp); return { p, mods, r: resumir(mods, esp), k: p.id, lado: p.lado } }), [P.lista.length, esp]) // eslint-disable-line
  useFotos(esp, itens, acabou); const vis = itens.filter(x => so === 'todas' || !x.r.prof.length), fora = P.total - P.lista.length
  return <article className="pronto prontas"><Topo titulo="Ideias prontas" sub={`${nomeE}, ${medida(esp.w)} × ${medida(esp.d)}`} volta={`/ambiente/${id}`} />
    <p>Já montadas na medida do seu espaço. Escolha a que você mais gostou.</p>
    {itens.some(x => x.r.prof.length) && <Escolhas rotulo="Mostrar" valor={so} set={setSo} op={[{ v: 'todas', nome: 'Todas' }, { v: 'eu', nome: 'Só sem profissional' }]} />}
    <div className="ip-g">{vis.map(({ p, mods, r, k }) => <Link key={p.id} a={`/prontas/${id}?i=${p.id}`} className="ip"><Capa f={fotos.get(k)} mods={mods} nome={p.nome} /><span className="ip-t"><strong>{p.nome}</strong><span>{p.frase}</span><small><Selo prof={r.prof} />{r.nivel} · {r.etapas} etapas</small></span></Link>)}</div>
    <p role="status" className="ajuda">{!acabou ? `Montando ideias no seu espaço: ${P.feitas} de ${P.total}.` : !P.lista.length ? '' : fora ? `${fora} ${fora > 1 ? 'ideias não cabem' : 'ideia não cabe'} bem aqui e ${fora > 1 ? 'ficaram' : 'ficou'} de fora.` : ''}</p>
    {acabou && !P.lista.length && <Vazio icone="planta" titulo="Nenhuma ideia completa coube">Veja se as medidas estão certas, ou escolha uma coisa por vez.</Vazio>}
    <Botao icone="cubo" largo onClick={() => ir(`/ideias/${id}`)}>Prefiro criar do meu jeito</Botao></article>
}
function Uma({ id, nomeE, capa, esp, ops }: { id: string; nomeE: string; capa?: string; esp: Montagem; ops: Pronta[] }) {
  const [n, setN] = useState(0), [look, setLook] = useState(ops[0].estilos[0]), [tira, setTira] = useState<string[]>([]), [compra, setCompra] = useState<string[]>([]), [hoje, setHoje] = useState(false), [oc, setOc] = useState(false), p = ops[n], g = esp
  const todos = useMemo(() => vestir(p.mods, look, g).map(m => compra.includes(m.id) ? { ...m, eu: undefined } : m), [p, look, compra, g]), mods = useMemo(() => todos.filter(m => !tira.includes(m.id)), [todos, tira]), cheio = useMemo(() => ({ ...g, mods: [...g.mods, ...mods] }), [g, mods]), r = useMemo(() => mods.length ? resumir(mods, g) : null, [mods, g]), topo = useRef<HTMLDivElement>(null)
  const looks = [...p.estilos, ...LOOKS.map(l => l.id).filter(l => !p.estilos.includes(l))].map(i => LOOKS.find(l => l.id === i)!), usa = (s: 'tampo' | 'revest' | 'movel' | 'tecido') => mods.some(m => m.ac?.[s])
  const criar = async () => { setOc(true); const q = { ...projetoMontagem(`${p.nome}, ${nomeE}`.slice(0, 80), structuredClone(cheio), 'espaco'), roomId: id }; if (await salvar('projects', q)) { avisar('Plano pronto.'); ir(`/projeto/${q.id}`) } setOc(false) }
  const mexer = () => { try { const c = `casamestre:ideias:${id}`; localStorage.setItem(c, JSON.stringify({ esp: JSON.stringify(esp), r: { quero: '', aceitos: mods, sai: [], comp: { bloco: esp.real?.bloco, compras: esp.real?.compras }, ed: null, sel: 0, mods: null, cor: {} } })); ir(`/ideias/${id}`) } catch { avisar('Faltou espaço no aparelho para guardar.', { erro: true }) } }
  const grupo = (tit: string, ms: Mod[]) => ms.length > 0 && <section><h2>{tit}</h2><ul className="ip-l">{ms.map(m => { const fora = tira.includes(m.id); return <li key={m.id} className={fora ? 'fora' : ''}><img src={`./modulos/${m.t}.webp`} alt="" loading="lazy" width={72} height={54} /><span><strong>{nomeMod(m)}</strong><small>{trena(dims(m).w)} de largura, {onde(m, g)}</small>{podeFazer(m) && !fora && <button type="button" className="lk" onClick={() => setCompra(compra.includes(m.id) ? compra.filter(i => i !== m.id) : [...compra, m.id])}>{m.eu ? 'Prefiro comprar pronto' : 'Quero fazer eu mesmo'}</button>}</span><Botao tipo="texto" icone={fora ? 'mais' : 'fecha'} rotulo={`${fora ? 'Pôr de volta' : 'Tirar'}: ${nomeMod(m)}`} onClick={() => setTira(fora ? tira.filter(i => i !== m.id) : [...tira, m.id])} /></li> })}</ul></section>
  const minhas = todos.filter(m => m.eu || /tijolo|^balcao|^lenheiro/.test(m.t)), outras = todos.filter(m => !minhas.includes(m))
  return <article className="pronto prontas"><Topo titulo={p.nome} sub={nomeE} volta={`/prontas/${id}`} />
    <div className="pal-g gruda-t" ref={topo}><Suspense fallback={<Ponte />}><PalcoVista g={hoje ? g : cheio} coberta={false} lado={p.lado} capa={fotos.get(p.id) ?? capa} rotulo={`${p.nome} em 3D, no seu espaço`} /></Suspense><div className="seg pal-m" role="group" aria-label="Mostrar">{([[true, 'Hoje'], [false, 'Pronto']] as const).map(([v, t]) => <button type="button" key={t} aria-pressed={hoje === v} onClick={() => setHoje(v)}>{t}</button>)}</div></div>
    <div className="pilha"><p>{p.frase}</p>{r && <p className="ip-s"><Selo prof={r.prof} /><span>{r.nivel}</span><span>{r.etapas} etapas com desenho</span></p>}</div>
    <Botao tipo="terra" icone="seta" largo disabled={oc || !mods.length} motivo={mods.length ? undefined : 'Ponha pelo menos uma peça de volta.'} onClick={() => void criar()}>Quero esta: me ensine</Botao>
    <section><h2>Escolha o visual</h2><div className="estilos" role="group" aria-label="Visual">{looks.map(l => <button type="button" key={l.id} aria-pressed={look === l.id} onClick={() => { setLook(l.id); setHoje(false) }}><span>{([['tampo', l.tampo], ['revest', l.revest], ['movel', l.movel], ['tecido', l.tecido]] as const).filter(([s]) => usa(s)).slice(0, 3).map(([s, a]) => <img key={s} src={`./acabamentos/${a}.webp`} alt="" loading="lazy" />)}</span><strong>{l.nome}</strong></button>)}</div>
      {ops.length > 1 && <><h3>Onde fica</h3><Escolhas rotulo="Onde fica" valor={String(n)} set={v => { setN(Number(v)); setTira([]); setCompra([]); setHoje(false) }} op={ops.map((o, i) => ({ v: String(i), nome: { fundo: 'Fundo', frente: 'Frente', esq: 'Esquerda', dir: 'Direita' }[o.lado] }))} /></>}</section>
    {grupo('O que você faz', minhas)}{grupo('O que você compra ou planta', outras)}
    {!!r?.prof.length && <Aviso tom="cuidado" titulo="Só isto é com profissional"><ul>{r.prof.map(t => <li key={t}>{t}</li>)}</ul></Aviso>}
    <Aviso><p>As medidas foram conferidas no seu desenho. O app não calcula peso nem conhece o seu chão e a sua parede: siga os avisos de cada etapa.</p></Aviso>
    <Botao icone="editar" largo disabled={!mods.length} onClick={mexer}>Mudar tamanhos e peças</Botao></article>
}
