import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { CATS, PRONTOS, pronto, type Pronto } from '../montagem/modelos'
import { ESTILOS, acabamento, estilo, nomeAcab } from '../montagem/acabamentos'
import { conferir } from '../montagem/regras'
import { tipo } from '../montagem/modulos'
import { NOME_COB, tamanho } from '../montagem/plano'
import { SLOTS, type Montagem, type Slot } from '../montagem/tipos'
import { TEMPLATES } from '../domain/templates'
import { projetoMontagem } from '../domain/project'
import { norm, num } from '../domain/util'
import { Aviso, Botao, Favorito, Link, Topo, Vazio } from '../components/ui'
import { Icone } from '../components/icons'
import { avisar, salvar, useEstado } from '../app/store'
import { ir, useRota } from '../app/router'
import type { PalcoRef } from '../components/palco-vista'
import { CartaoModelo } from './explorar'
export const PalcoVista = lazy(() => import('../components/palco-vista'))
export const capa = (id: string) => `./modelos/${id}.webp`
export const Ponte = ({ id }: { id?: string }) => <div className="palco">{id && <img src={capa(id)} alt="" />}<p className="palco-c">Montando o 3D…</p></div>
export const tam = (g: Montagem) => `${num(g.w / 1000)} × ${num(g.d / 1000)} m`
export const Cartao = ({ p, grande }: { p: Pronto; grande?: boolean }) => <Link a={`/pronto/${p.id}`} className={`gm${grande ? ' g' : ''}`}><img src={capa(p.id)} alt="" loading="lazy" width={720} height={540} /><span><strong>{p.nome}</strong><small>{tam(p.g)}</small></span></Link>

export function Galeria() {
  const fav = useEstado(e => e.settings.favoritos), { query } = useRota(), cat = query.get('cat') ?? '', [q, setQ] = useState(''), v = PRONTOS.filter(p => (!cat || (cat === 'fav' ? fav.includes(`pronto:${p.id}`) : p.cat === cat)) && (!q || norm([p.nome, p.resumo, ...p.tags].join(' ')).includes(norm(q))))
  return <><Topo titulo="Modelos prontos" sub="Escolha um, troque o que quiser e veja como fica." />
    <label className="busca"><Icone n="busca" /><input type="search" aria-label="Procurar modelo" placeholder="Pia, ilha, pizza, pequeno…" value={q} onChange={e => setQ(e.target.value)} /></label>
    <nav className="abas" aria-label="Tipo de ambiente">{[{ id: '', nome: 'Todos' }, ...CATS, ...(fav.some(f => f.startsWith('pronto:')) ? [{ id: 'fav', nome: 'Favoritos' }] : [])].map(c => <Link key={c.id} a={c.id ? `/modelos?cat=${c.id}` : '/modelos'} className={cat === c.id ? 'on' : ''}>{c.nome}</Link>)}</nav>
    {!v.length && <Vazio icone="busca" titulo="Nenhum modelo com essa palavra"><p>Monte do seu jeito, módulo por módulo.</p><Botao tipo="pri" onClick={() => ir('/montar/novo')}>Montar do zero</Botao></Vazio>}
    {(cat || q ? [{ id: cat, nome: '' }] : CATS).map(c => { const l = v.filter(p => !c.nome || p.cat === c.id); return !!l.length && <section key={c.id}>{c.nome && <div className="linha entre"><h2>{c.nome}</h2><small>{l.length} modelos</small></div>}<div className="gms">{l.map((p, i) => <Cartao key={p.id} p={p} grande={!i} />)}</div></section> })}
    <Link a="/montar/novo" className="zero"><Icone n="camadas" t={30} /><span><strong>Montar do zero</strong><span>Diga o tamanho e encaixe os módulos.</span></span><Icone n="seta" /></Link>
    {!cat && !q && <section><h2>Reparos e peças avulsas</h2><p className="ajuda">Planos com cálculo de material e passo a passo.</p><div className="cms trilha">{TEMPLATES.map(t => <CartaoModelo key={t.id} id={t.id} />)}</div></section>}</>
}
const SW: Slot[] = ['parede', 'destaque', 'piso', 'tampo', 'movel', 'revest']
export function ProntoPg({ id }: { id: string }) {
  const p = pronto(id), [est, setEst] = useState(p?.estilo ?? ''), [noite, setN] = useState(false), [cob, setCob] = useState(true), api = useRef<PalcoRef>(null), [cria, setCria] = useState(false)
  const g = useMemo(() => !p ? null : est === p.estilo ? p.g : { ...p.g, ac: estilo(est, p.g.base === 'interno') }, [p, est]); useEffect(() => { if (p) document.title = `${p.nome} · CasaMestre` }, [p])
  if (!p || !g) return <><Topo titulo="Modelo não encontrado" volta="/modelos" /><Botao onClick={() => ir('/modelos')}>Ver modelos</Botao></>
  const dentro = g.base === 'interno', itens = new Map<string, { n: number; t: string }>(); for (const m of g.mods) { const k = tipo(m.t)!.nome, a = itens.get(k); itens.set(k, { n: (a?.n ?? 0) + 1, t: a ? a.t : tamanho(m) }) }
  const criar = async () => { setCria(true); const j = projetoMontagem(p.nome, structuredClone(g), p.id); if (await salvar('projects', j)) { avisar('Projeto criado.'); ir(`/projeto/${j.id}`) } setCria(false) }
  return <article className="pronto"><Topo titulo={p.nome} sub={p.resumo} volta="/modelos" acoes={<Favorito id={`pronto:${id}`} />} />
    <div className="pal-g"><Suspense fallback={<Ponte id={id} />}><PalcoVista key={id} g={g} noite={noite} coberta={cob} capa={capa(id)} api={api} rotulo={`${p.nome} em 3D. Arraste para girar.`} /></Suspense>
      <div className="pal-b"><Botao icone={noite ? 'sol' : 'lua'} rotulo={noite ? 'Ver de dia' : 'Ver à noite'} onClick={() => setN(!noite)} />{!dentro && g.cobertura !== 'nenhuma' && <Botao icone="telhado" pressionado={!cob} rotulo={cob ? 'Tirar a cobertura' : 'Pôr a cobertura'} onClick={() => setCob(!cob)} />}</div></div>
    <div className="seg vistas" role="group" aria-label="Ponto de vista">{(['geral', 'frente', 'dentro', 'cima'] as const).map(v => <button type="button" key={v} onClick={() => api.current?.ver(v)}>{{ geral: 'Geral', frente: 'De frente', dentro: 'Por dentro', cima: 'De cima' }[v]}</button>)}</div>
    <section><h2>Estilo</h2><div className="ests">{ESTILOS.map(e => { const a = dentro ? e.dentro : e.fora; return <button type="button" key={e.id} aria-pressed={est === e.id} onClick={() => setEst(e.id)}><i>{(['destaque', 'piso', 'movel', 'tampo'] as Slot[]).map(s => <b key={s} style={{ background: acabamento(a[s])!.cor }} />)}</i>{e.nome}</button> })}</div></section>
    <div className="cta gruda"><Botao tipo="terra" icone="editar" largo onClick={() => ir(`/montar/modelo/${id}?estilo=${est}`)}>Personalizar</Botao><Botao largo disabled={cria} onClick={() => void criar()}>Usar assim</Botao></div>
    <section><h2>O que tem aqui</h2><ul className="fatos"><li><span>Espaço</span><strong>{tam(g)}, altura {num(g.h / 1000)} m</strong></li>{!dentro && <li><span>Cobertura</span><strong>{NOME_COB[g.cobertura]}</strong></li>}{[...itens].map(([k, x]) => <li key={k}><span>{x.n > 1 && `${x.n} × `}{k}</span><strong>{x.t}</strong></li>)}</ul></section>
    <section><h2>Acabamentos</h2><ul className="fatos">{SLOTS.filter(s => SW.includes(s) && (s !== 'destaque' || g.destaque) && (s !== 'parede' || Object.values(g.paredes).some(x => x !== 'nao'))).map(s => <li key={s}><span>{{ parede: 'Paredes', destaque: 'Parede de destaque', piso: 'Piso', tampo: 'Tampos', movel: 'Móveis', revest: 'Revestimento' }[s as 'piso']}</span><strong><i className="cor" style={{ background: acabamento(g.ac[s])?.cor }} />{nomeAcab(g.ac[s])}</strong></li>)}</ul></section>
    <Aviso tom="bom" titulo="Conferido pelo app">{conferir(g).map(x => <p key={x.texto}>{x.texto}</p>)}<p>Há espaço de uso na frente de cada módulo.</p></Aviso>
    <Aviso titulo="O que o desenho não garante"><p>Fundação, estrutura, telhado, chaminé, elétrica, gás e esgoto precisam de profissional no local.</p></Aviso></article>
}
