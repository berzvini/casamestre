import { GradeAulas } from './aulas'
import { useMemo, useState } from 'react'
import { DOCS, PROBLEMAS, docsDaCasa, guia } from '../content'
import { problema, riscoQuimico, visiveis, type Resp } from '../content/problemas'
import { avaliar } from '../domain/risk'
import { buscar } from '../domain/search'
import { modelo } from '../domain/templates'
import { situacao } from '../domain/manutencao'
import { cenaDoProjeto, proxima, progresso } from '../domain/compiler'
import { plano } from '../domain/project'
import { DESEJOS } from '../montagem/ideias'
import { agora, dataBR, medida, uid } from '../domain/util'
import type { Project, Solution } from '../domain/types'
import { Aviso, Botao, Busca, Confirmar, Link, Opcao, PainelRisco, Texto, Topo, Vazio, temDitado, useDitado } from '../components/ui'
import { Icone } from '../components/icons'
import { Perspectiva } from '../components/cena'
import { avisar, config, estado, salvar, salvarLote, useEstado } from '../app/store'
import { ir } from '../app/router'
import { Resultado } from './explorar'
import { CATS, PRONTOS, pronto } from '../montagem/modelos'
import { Cartao, capa } from './galeria'
import { CartaoProjeto, ExcluirProjetos, estadoNaCena } from './projetos'
import { Lembretes } from './casa'
import { carregarDemo } from './demo'

function Agora({ p }: { p: Project }) {
  const x = useMemo(() => { try { const pl = plano(p); return { pl, prox: proxima(pl, p), g: progresso(pl, p), cena: cenaDoProjeto(pl, p) } } catch { return null } }, [p]); if (!x?.prox) return <CartaoProjeto p={p} />
  return <section className="agora hero"><div><p>{p.nome}{p.demo && ' · demonstração fictícia'}</p><h2>{x.prox.titulo}</h2><span>{x.prox.objetivo}</span><Botao tipo="terra" icone="seta" onClick={() => ir(`/projeto/${p.id}/executar/${x.prox!.id}`)}>{x.g.feitas ? 'Continuar' : 'Começar'}</Botao><div className="hero-p"><small>{x.g.feitas} de {x.g.total} etapas</small><ExcluirProjetos ps={[p]} so /></div></div>{p.montagem ? pronto(p.origem.id) && <img className="hero-i" src={capa(p.origem.id)} alt="" /> : x.pl.propostos.length > 0 && <Perspectiva cena={x.cena} de={estadoNaCena(x.pl, p, x.prox)} rotulo="Onde você está no projeto" />}</section>
}
const TOPO = ['quiosque-tijolo', 'cozinha-ilha', 'quiosque-moderno', 'sala-tv', 'quarto-casal']
function Vitrine() {
  const cs = CATS.map(c => ({ ...c, ps: PRONTOS.filter(p => p.cat === c.id) }))
  return <><section className="vit"><div className="linha entre"><h2>Modelos prontos</h2><Link a="/modelos" className="lk">Ver os {PRONTOS.length}</Link></div><div className="gms trilho-g">{TOPO.map(pronto).filter(p => !!p).map(p => <Cartao key={p.id} p={p} />)}</div>
    <div className="amb-g">{cs.map(c => <Link key={c.id} a={`/modelos?cat=${c.id}`}><img src={capa(c.ps[1]?.id ?? c.ps[0].id)} alt="" loading="lazy" /><span><strong>{c.nome}</strong><small>{c.ps.length} modelos</small></span></Link>)}</div></section>
    <Link a="/montar/novo" className="zero"><Icone n="camadas" t={30} /><span><strong>Montar do meu jeito</strong><span>Diga o tamanho e encaixe pia, churrasqueira, armários…</span></span><Icone n="seta" /></Link></>
}
/** Porta de entrada: o lugar de verdade da pessoa. */
function Lugar() {
  const rs = useEstado(e => e.rooms), r = rs.filter(r => r.espaco).sort((a, b) => b.atualizadoEm.localeCompare(a.atualizadoEm))[0]
  if (!r) return <section className="lugar vazio-l"><img src="./meu-espaco.webp" alt="" width={720} height={440} /><div><h2>Comece pelo lugar que você tem</h2><p>Ponha as medidas, portas, degraus e o que já existe. O app mostra onde cabe pia, balcão ou fogão, e como fazer.</p><div className="linha"><Botao tipo="terra" icone="camera" onClick={() => ir('/escanear')}>Montar por uma foto</Botao><Botao icone="planta" onClick={() => ir('/espaco/novo')}>Desenhar meu espaço</Botao><Botao icone="torneira" onClick={() => ir('/agua')}>Torneira de cozinha no quiosque</Botao></div></div></section>
  return <section className="lugar"><Link a={`/ambiente/${r.id}`}>{r.capa && <img src={r.capa} alt="" width={640} height={480} />}<span><strong>{r.nome}</strong><small>Seu espaço, {medida(r.espaco!.w)} × {medida(r.espaco!.d)}</small></span></Link><div className="desejos curto">{DESEJOS.slice(0, 8).map(d => <Link key={d.id} a={`/ideias/${r.id}?quero=${d.id}`}><img src={`./modulos/${d.img}.webp`} alt="" width={240} height={180} /><strong>{d.nome}</strong></Link>)}</div><Botao tipo="terra" icone="seta" largo onClick={() => ir(`/prontas/${r.id}`)}>Ver ideias prontas para cá</Botao><Botao icone="cubo" largo onClick={() => ir(`/ideias/${r.id}`)}>Escolher uma coisa por vez</Botao><Botao icone="torneira" largo onClick={() => ir(`/agua/${r.id}`)}>Puxar água até aqui</Botao></section>
}
export function Inicio() {
  const { projects, maintenance, rooms, settings } = useEstado(e => e), at = projects.filter(p => p.estado === 'ativo').sort((a, b) => b.atualizadoEm.localeCompare(a.atualizadoEm)), venc = maintenance.filter(m => situacao(m).estado !== 'emdia'), vistos = settings.vistos.map(v => guia(v.slice(5))).filter(Boolean).slice(0, 3), novo = !projects.length && !rooms.length, [c, setC] = useState(false)
  const semBackup = projects.length > 0 && !projects.every(p => p.demo) && (!settings.ultimoBackup || Date.now() - Date.parse(settings.ultimoBackup) > 14 * 864e5)
  return <><header className="ini"><h1 tabIndex={-1}>{at.length ? 'Vamos continuar?' : 'O que vamos resolver em casa?'}</h1><Busca exemplo="Ex.: derrubei café no sofá" aoBuscar={t => ir(`/explorar?q=${encodeURIComponent(t)}`)} /></header>
    {at[0] && <Agora p={at[0]} />}
    {semBackup && <Aviso titulo="Seus dados estão só neste aparelho"><p>Salve uma cópia de vez em quando.</p><Link a="/config" className="lk">Fazer backup</Link></Aviso>}
    <Lugar />
    {venc.length > 0 && <section><h2>Cuidados desta semana</h2><Lembretes ms={venc.slice(0, 3)} /></section>}
    {at.length > 1 && <section><div className="linha entre"><h2>Outros projetos</h2><Link a="/projetos" className="lk">Ver todos</Link></div><div className="cps">{at.slice(1, 4).map(p => <CartaoProjeto key={p.id} p={p} />)}</div></section>}
    <Vitrine />
    <section><div className="linha entre"><h2>Aprenda com imagens</h2><Link a="/aulas" className="lk">Ver todos</Link></div><GradeAulas ids={['medir', 'bloco', 'amarrar', 'concreto', 'revestir', 'nivel']} /></section>
    <div className="atalhos tres"><Link a="/resolver" className="at t"><Icone n="alerta" /><strong>Resolver agora</strong><span>Mancha, vazamento, porta</span></Link><Link a="/casa" className="at"><Icone n="planta" /><strong>Minha casa</strong><span>Medidas, estoque, cuidados</span></Link><Link a="/ferramentas" className="at"><Icone n="calc" /><strong>Calcular</strong><span>Tinta, piso, energia</span></Link></div>
    <div className="linha"><Link a="/criar" className="bt sec"><Icone n="lista" t={20} />Plano sob medida</Link><Link a="/assistente" className="bt sec"><Icone n="conversa" t={20} />Assistente</Link></div>
    {vistos.length > 0 && <section><h2>Vistos há pouco</h2>{vistos.map(g => <Link key={g!.id} a={`/guia/${g!.id}`} className="cg"><strong>{g!.titulo}</strong><span>{g!.resumo}</span></Link>)}</section>}
    {novo && <section className="cartao"><h2>Quer ver funcionando antes?</h2><p>Abra uma casa de exemplo, com dados fictícios. Você apaga quando quiser.</p><Botao disabled={c} onClick={() => { setC(true); void carregarDemo().then(ok => { setC(false); if (ok) { avisar('Exemplo carregado. Tudo nele é fictício.'); window.scrollTo(0, 0) } }) }}>Abrir casa de exemplo</Botao></section>}</>
}

/* ---------- resolver agora ---------- */
export function Resolver() {
  const [q, setQ] = useState(''), d = useMemo(() => avaliar(q), [q]), a = q ? buscar(DOCS.filter(x => x.tipo === 'problema' || x.tipo === 'guia' || x.tipo === 'referencia'), q, 6) : []
  return <><Topo titulo="Resolver agora" sub="Diga o que aconteceu ou toque no mais parecido." volta="/" /><Busca exemplo="Ex.: a porta está raspando" aoBuscar={setQ} /><PainelRisco d={d} />{q && !d.emergencia && a.map(x => <Resultado key={x.doc.id} d={x.doc} />)}{q && !a.length && !d.bloqueia && <p>Não reconheci. Escolha abaixo o mais próximo.</p>}
    <div className="probs">{PROBLEMAS.map(p => <Link key={p.id} a={`/resolver/${p.id}`} className="prob"><Icone n={p.icone} t={30} /><strong>{p.titulo}</strong><span>{p.resumo}</span></Link>)}</div><Aviso tom="pare" titulo="Fogo, choque, cheiro de gás ou alguém passando mal?"><p>Saia de perto e ligue. <a href="tel:193">193 Bombeiros</a> · <a href="tel:192">192 SAMU</a></p></Aviso></>
}
export function ResolverPg({ id }: { id: string }) {
  const p = problema(id), [r, setR] = useState<Resp>({}), [i, setI] = useState(0), [sol, setSol] = useState<string | null>(null)
  if (!p) return <><Topo titulo="Assunto não encontrado" volta="/resolver" /><Botao onClick={() => ir('/resolver')}>Voltar</Botao></>
  const qs = visiveis(p, r), q = qs[i], quim = riscoQuimico(r), fim = i >= qs.length || (quim && 'emergencia' in quim && quim.emergencia), res = fim ? quim ?? p.resolver(r) : null
  const marca = (v: string) => { if (!q.varias) { setR({ ...r, [q.id]: [v] }); setI(i + 1); return } const a = r[q.id] ?? []; setR({ ...r, [q.id]: v === 'nenhum' ? (a.includes(v) ? [] : [v]) : a.includes(v) ? a.filter(x => x !== v) : [...a.filter(x => x !== 'nenhum'), v] }) }
  const registra = async (guiaId?: string) => { if (sol) return sol; const s: Solution = { id: uid(), problemaId: id, titulo: p.titulo, respostas: r, guiaId, nota: '', data: agora(), checks: {} }; await salvar('solutions', s); setSol(s.id); return s.id }
  return <><Topo titulo={p.titulo} volta="/resolver" sub={fim ? undefined : `Pergunta ${i + 1}`} />
    {!fim && q && <section className="perg" key={q.id}><h2>{q.texto}</h2>{q.ajuda && <p className="ajuda">{q.ajuda}</p>}<div className="ops">{q.op.map(o => <button type="button" key={o.v} aria-pressed={!!r[q.id]?.includes(o.v)} onClick={() => marca(o.v)}>{q.varias && <Icone n={r[q.id]?.includes(o.v) ? 'certo' : 'mais'} t={20} />}<span>{o.nome}{o.dica && <small>{o.dica}</small>}</span></button>)}</div><div className="linha entre">{i > 0 ? <Botao tipo="texto" icone="volta" onClick={() => setI(i - 1)}>Anterior</Botao> : <span />}{q.varias && <Botao tipo="pri" disabled={!r[q.id]?.length} onClick={() => setI(i + 1)}>Continuar</Botao>}</div></section>}
    {res && <section className={`result ${res.tipo}`} role="status"><Icone n={res.tipo === 'parar' ? 'pare' : 'certo'} t={32} /><h2>{res.titulo}</h2><p>{res.porque}</p>{res.tipo === 'parar' && res.emergencia && <p className="fones"><a className="bt perigo" href="tel:192">192 SAMU</a><a className="bt perigo" href="tel:193">193 Bombeiros</a></p>}{'fazer' in res && <ol>{res.fazer.map(x => <li key={x}>{x}</li>)}</ol>}{res.cuidado.length > 0 && <ul className="cuid">{res.cuidado.map(x => <li key={x}>{x}</li>)}</ul>}
      {res.tipo === 'guia' && guia(res.guiaId) && <Botao tipo="terra" icone="seta" largo onClick={() => void registra(res.guiaId).then(() => { const s = estado().settings; void config({ progressoGuia: { ...s.progressoGuia, [res.guiaId]: { passo: 0, checks: {}, feitas: [] } } }); ir(`/guia/${res.guiaId}`) })}>{guia(res.guiaId)!.titulo}</Botao>}{res.tipo === 'modelo' && modelo(res.modeloId) && <Botao tipo="terra" icone="seta" largo onClick={() => ir(`/modelo/${res.modeloId}`)}>{modelo(res.modeloId)!.titulo}</Botao>}{res.tipo === 'parar' && res.guiaId && guia(res.guiaId) && <Link a={`/guia/${res.guiaId}`} className="lk">Entender: {guia(res.guiaId)!.titulo}</Link>}
      <div className="linha"><Botao tipo="texto" icone="volta" onClick={() => { setI(0); setR({}); setSol(null) }}>Responder de novo</Botao>{!sol && res.tipo !== 'guia' && <Botao onClick={() => void registra().then(() => avisar('Guardado em Problemas resolvidos.'))}>Guardar</Botao>}</div></section>}
    {fim && <details><summary>O que você respondeu</summary><ul>{qs.filter(x => r[x.id]).map(x => <li key={x.id}>{x.texto} <strong>{r[x.id].map(v => x.op.find(o => o.v === v)?.nome).join(', ')}</strong></li>)}</ul></details>}</>
}
const RS = { resolveu: 'Resolveu', parcial: 'Melhorou', nao: 'Não resolveu', dano: 'Piorou ou danificou' }
export function Solucoes() {
  const { solutions, rooms } = useEstado(e => e), v = [...solutions].sort((a, b) => b.data.localeCompare(a.data))
  return <><Topo titulo="Problemas resolvidos" sub="Anote o resultado para saber da próxima vez." volta="/casa" />{v.length ? <ul className="pilha sols">{v.map(s => <li key={s.id} className="cartao pilha"><div><strong>{s.titulo}</strong><small> · {dataBR(s.data)}</small></div>{s.guiaId && guia(s.guiaId) && <Link a={`/guia/${s.guiaId}`} className="lk">{guia(s.guiaId)!.titulo}</Link>}<div className="seg" role="group" aria-label="Resultado">{(Object.keys(RS) as (keyof typeof RS)[]).map(k => <button type="button" key={k} aria-pressed={s.resultado === k} onClick={() => void salvar('solutions', { ...s, resultado: k })}>{RS[k]}</button>)}</div>{(s.resultado === 'nao' || s.resultado === 'dano') && <Aviso tom="cuidado">Não repita nem troque de produto por cima. Reavalie a causa ou procure um especialista.</Aviso>}<Texto nome="O que você notou" valor={s.nota} set={n => void salvar('solutions', { ...s, nota: n })} max={500} />{rooms.length > 0 && <Opcao nome="Onde foi" valor={s.roomId ?? ''} set={x => void salvar('solutions', { ...s, roomId: x || undefined })} op={[{ v: '', nome: 'Não definido' }, ...rooms.map(r => ({ v: r.id, nome: r.nome }))]} />}<Confirmar rotulo="Apagar" titulo="Apagar registro?" texto={s.titulo} acao={() => void salvarLote({ apagar: { solutions: [s.id] } }).then(ok => ok && avisar('Registro apagado.', { desfazer: true }))} /></li>)}</ul> : <Vazio icone="certo" titulo="Nada registrado"><Botao tipo="pri" onClick={() => ir('/resolver')}>Resolver algo</Botao></Vazio>}</>
}

/* ---------- assistente local ---------- */
export function Assistente() {
  const { settings, rooms, inventory, projects } = useEstado(e => e), [t, setT] = useState(''), conv = settings.conversa, docs = useMemo(() => [...DOCS, ...docsDaCasa(rooms, inventory)], [rooms, inventory]), d = useDitado(x => void envia(x)), at = projects.find(p => p.estado === 'ativo')
  const envia = async (txt: string) => {
    if (!txt.trim()) return; const x = txt.trim().slice(0, 500), r = avaliar(x), ach = r.emergencia ? [] : buscar(docs, x, 12).filter(a => !r.bloqueia || ['referencia', 'glossario', 'casa'].includes(a.doc.tipo) || (a.doc.tipo === 'modelo' && modelo(a.doc.id.slice(7))?.uso === 'planejamento')).slice(0, 4), casa = ach.filter(a => a.doc.tipo === 'casa')
    const resp = r.bloqueia ? `${r.titulo}. ${r.orientacao}` : casa.length && ach[0].doc.tipo === 'casa' ? `Você registrou: ${casa[0].doc.titulo}. ${casa[0].doc.resumo}` : ach.length ? 'Encontrei isto no acervo do app:' : 'Não encontrei nada sobre isso no acervo, e não vou inventar. Tente uma palavra só, ou descreva o cômodo e o material.'
    setT(''); await config({ conversa: [...estado().settings.conversa, { de: 'eu' as const, texto: x, data: agora() }, { de: 'app' as const, texto: resp, ids: ach.map(a => a.doc.id), risco: r.bloqueia ? r.nivel : undefined, data: agora() }].slice(-60) }); setTimeout(() => window.scrollTo(0, document.body.scrollHeight), 50)
  }
  return <><Topo titulo="Assistente" sub="Procura no acervo e nos registros da sua casa. Funciona sem internet." acoes={conv.length > 0 && <Confirmar rotulo="Limpar" titulo="Limpar a conversa?" texto="As perguntas e respostas serão apagadas." sim="Limpar" acao={() => void config({ conversa: [] })} />} />
    <div className="conv">{!conv.length && <div className="pilha"><p>Isto é uma busca guiada, não uma inteligência artificial. Experimente:</p><div className="linha">{['Derrubei café no sofá', 'Quero fazer uma caixa com retalhos', 'Quanta tinta para o quarto?', ...(rooms.length ? [`Tinta usada: ${rooms[0].nome}`] : [])].map(x => <Botao key={x} onClick={() => void envia(x)}>{x}</Botao>)}</div></div>}{conv.map((m, i) => <div key={i} className={`msg ${m.de}${m.risco ? ' alerta' : ''}`}>{m.texto}{m.ids?.map(id => { const x = docs.find(y => y.id === id); return x && <Resultado key={id} d={x} /> })}</div>)}{at && conv.length > 0 && <Link a={`/projeto/${at.id}`} className="lk">Voltar para {at.nome}</Link>}</div>
    <form className="env" onSubmit={e => { e.preventDefault(); void envia(t) }}><input aria-label="Sua pergunta" placeholder={d.on ? 'Ouvindo…' : 'Pergunte algo da casa'} value={t} maxLength={500} onChange={e => setT(e.target.value)} />{temDitado() && <Botao tipo="texto" icone="mic" pressionado={d.on} rotulo={d.on ? 'Parar de ouvir' : 'Ditar pergunta'} onClick={d.alternar} />}<Botao submit tipo="pri" icone="seta" rotulo="Enviar" />{d.erro && <p role="status">{d.erro}</p>}</form></>
}
