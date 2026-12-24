import { useEffect, useMemo, useState } from 'react'
import { DOCS, GUIAS, TEMPLATES, docsDaCasa, guia } from '../content'
import { CATEGORIAS, LOCAIS, nomeCat, nomeLocal } from '../content/taxonomia'
import { buscar, type Doc } from '../domain/search'
import { avaliar } from '../domain/risk'
import { modelo } from '../domain/templates'
import { fonte } from '../content/fontes'
import { Aviso, Botao, Busca, Dialogo, Escolhas, Favorito, Link, PainelRisco, Selo, Texto, Topo, Vazio } from '../components/ui'
import { Icone } from '../components/icons'
import { Ilustra, temIlustra } from '../components/ilustra'
import { Perspectiva } from '../components/cena'
import { config, estado, useEstado } from '../app/store'
import { ir, useRota } from '../app/router'
import { compilar, padroes, vazio } from '../domain/compiler'
import { Player } from './player'
import { dataBR } from '../domain/util'
import type { Scene } from '../domain/types'

const TIPO: Record<Doc['tipo'], [string, string]> = { guia: ['Guia', 'livro'], modelo: ['Modelo', 'cubo'], problema: ['Resolver agora', 'alerta'], glossario: ['Termo', 'duvida'], calculadora: ['Calculadora', 'calc'], casa: ['Na sua casa', 'casa'], referencia: ['Referência', 'pessoa'], licao: ['Praticar', 'certo'] }
export const Resultado = ({ d, porque }: { d: Doc; porque?: string[] }) => <Link a={d.rota} className="res">{d.id.startsWith('pronto:') ? <img src={`./modelos/${d.id.slice(7)}.webp`} alt="" loading="lazy" /> : <Icone n={TIPO[d.tipo][1]} />}<span><strong>{d.titulo}</strong><span>{d.resumo}</span><small>{TIPO[d.tipo][0]}{!!porque?.length && ` · encontrado por “${porque.join('”, “')}”`}</small></span></Link>

/** Miniatura gerada pelo próprio modelo, com medidas de exemplo. */
const EX: Record<string, number> = { largura: 4000, profundidade: 3000, altura: 2500, aberturas: 0, rendimento: 10, caixa: 2, saco: 20, vaos: 800, lux: 200, lumens: 900, comprimento: 1500, movelC: 2000, movelP: 900, apoioC: 1200, apoioP: 400, rolo: 10000, faixa: 530 }
export function cenaExemplo(id: string): Scene | null {
  const t = modelo(id)!, p = padroes(t); for (const d of t.params) if (vazio(p[d.k])) p[d.k] = Math.min(d.max!, Math.max(d.min!, d.k === 'profundidade' && t.cena === 'objeto' ? 450 : EX[d.k] ?? d.min!))
  const pl = compilar(id, p); if (!pl.propostos.length) return null; const e = (k: 'x' | 'y', s: 'w' | 'd') => Math.max(...pl.propostos.map(i => i[k] + i[s]))
  return t.cena === 'objeto' ? { w: e('x', 'w'), d: e('y', 'd'), h: Math.max(...pl.propostos.map(i => i.z + i.h)), itens: pl.propostos } : { w: Number(p.largura), d: Number(p.profundidade), h: Number(p.altura ?? 2500), itens: pl.propostos }
}
const MiniPiso = ({ s }: { s: Scene }) => { const n = 6, it = Array.from({ length: n * 4 }, (_, i) => ({ id: `p${i}`, nome: '', kind: 'peca' as const, x: (i % n) * s.w / n + 15, y: Math.floor(i / n) * s.d / 4 + 15, z: 0, w: s.w / n - 30, d: s.d / 4 - 30, h: 40, rot: 0, layer: 'proposta' as const, protegido: false, nota: '' })); return <Perspectiva cena={{ ...s, itens: it }} de={c => Number(c.id.slice(1)) % 7 === 3 ? 'atual' : 'novo'} rotulo="Peças de piso" /> }
const ILU: Record<string, string> = { pintura: 'rolo', papel: 'rolo', rodape: 'fita', forro: 'prancheta', luz: 'lampada' }
/** Modelos antigos ganham a imagem realista do ambiente a que se aplicam. */
const IMG: Record<string, string> = { agua: 'figuras/ag-abrir', quiosque: 'modelos/quiosque-tijolo', bancada: 'modelos/cozinha-reta', layout: 'modelos/sala-estar', luz: 'modelos/sala-jantar', forro: 'modelos/varanda-balcao', pintura: 'modelos/quarto-irmaos', papel: 'modelos/quarto-suite', rodape: 'modelos/quarto-casal', canteiro: 'modulos/canteiro', vasos: 'modulos/planta' }
const PRONTOS_DE: Record<string, [string, string]> = { quiosque: ['quiosque', 'quiosques e áreas de churrasco'], bancada: ['cozinha', 'cozinhas'], layout: ['sala', 'salas'], luz: ['sala', 'salas'], canteiro: ['jardim', 'jardins'], vasos: ['jardim', 'jardins'] }
export function CartaoModelo({ id }: { id: string }) {
  const t = modelo(id)!, s = useMemo(() => cenaExemplo(id), [id])
  return <Link a={`/modelo/${id}`} className="cm"><div className="cm-v">{IMG[id] ? <img src={`./${IMG[id]}.webp`} alt="" loading="lazy" /> : ILU[id] ? <Ilustra n={ILU[id]} /> : t.categoria === 'pisos' ? <MiniPiso s={s!} /> : s && <Perspectiva cena={s} de={i => i.kind === 'luz' ? 'atual' : i.id.startsWith('div') || i.id === 'terra' ? 'feito' : 'novo'} rotulo={`Desenho de ${t.titulo}`} />}</div><strong>{t.titulo}</strong><span>{t.resumo}</span><small>{t.uso === 'executavel' ? 'Planejar e fazer' : 'Só planejamento'} · {['', 'Fácil', 'Médio', 'Exigente'][t.dificuldade]}</small></Link>
}
const chaveF = 'casamestre:filtros'
interface F { cat: string; local: string; tipo: 'tudo' | 'modelo' | 'guia' | 'referencia' | 'fav'; dif: string; estilo: string; sup: string }
const F0: F = { cat: '', local: '', tipo: 'tudo', dif: '', estilo: '', sup: '' }
export function Explorar() {
  const { query } = useRota(), q = query.get('q') ?? '', { rooms, inventory, settings } = useEstado(e => e)
  const [f, setF] = useState<F>(() => { try { return { ...F0, ...JSON.parse(sessionStorage.getItem(chaveF) ?? '{}'), ...(query.get('cat') ? { cat: query.get('cat')! } : {}), ...(query.get('local') ? { local: query.get('local')! } : {}), ...(query.get('tipo') ? { tipo: query.get('tipo') as F['tipo'] } : {}) } } catch { return F0 } }), [mais, setMais] = useState(false)
  useEffect(() => sessionStorage.setItem(chaveF, JSON.stringify(f)), [f])
  const d = useMemo(() => avaliar(q), [q]), achados = useMemo(() => q ? buscar([...DOCS, ...docsDaCasa(rooms, inventory)], q) : null, [q, rooms, inventory])
  const passa = (x: { id: string; categoria: string; locais: string[]; dificuldade: number; estilo?: string[]; superficies?: string[] }, k: string, tipo: string) => (!f.cat || x.categoria === f.cat) && (!f.local || x.locais.includes(f.local) || x.locais.includes('casa')) && (!f.dif || String(x.dificuldade) === f.dif) && (!f.estilo || !!x.estilo?.includes(f.estilo)) && (!f.sup || !!x.superficies?.includes(f.sup)) && (f.tipo === 'tudo' || (f.tipo === 'fav' ? settings.favoritos.includes(`${k}:${x.id}`) : f.tipo === tipo))
  const ms = TEMPLATES.filter(t => passa(t, 'modelo', 'modelo')), gs = GUIAS.filter(g => passa(g, 'guia', g.tipo === 'referencia' ? 'referencia' : 'guia')), n = [f.dif, f.estilo, f.sup, f.local].filter(Boolean).length
  if (q) return <><Topo titulo="Busca" volta="/explorar" /><Busca inicial={q} aoBuscar={t => ir(`/explorar?q=${encodeURIComponent(t)}`)} /><PainelRisco d={d} />{achados!.filter(a => !d.bloqueia || a.doc.tipo === 'referencia' || a.doc.tipo === 'glossario' || a.doc.tipo === 'problema' || a.doc.tipo === 'casa' || (a.doc.tipo === 'modelo' && modelo(a.doc.id.slice(7))?.uso === 'planejamento')).map(a => <Resultado key={a.doc.id} d={a.doc} porque={a.porque} />)}{!achados!.length && !d.bloqueia && <Vazio icone="busca" titulo={`Nada encontrado para “${q}”`}><p>Tente uma palavra só, como “piso”, “porta” ou “caixa”. Este assunto pode ainda não estar no acervo.</p><Botao tipo="pri" onClick={() => ir('/explorar')}>Ver tudo</Botao></Vazio>}</>
  return <><Topo titulo="Guias" sub="Limpar, consertar, instalar e contratar." /><Busca aoBuscar={t => ir(`/explorar?q=${encodeURIComponent(t)}`)} />
    <Link a="/aulas" className="faz-c"><img src="./figuras/reb-jogar.webp" alt="" /><span><strong>Veja como se faz, em animação</strong><small>Assentar tijolo, rebocar, pintar, amarrar ferro, concreto, azulejo.</small></span></Link>
    <Escolhas rotulo="Tipo de conteúdo" valor={f.tipo} set={tipo => setF({ ...f, tipo })} op={[{ v: 'tudo', nome: 'Tudo' }, { v: 'modelo', nome: 'Planos' }, { v: 'guia', nome: 'Guias' }, { v: 'referencia', nome: 'Referência' }, { v: 'fav', nome: 'Favoritos' }]} />
    <div className="filtros"><select aria-label="Categoria" value={f.cat} onChange={e => setF({ ...f, cat: e.target.value })}><option value="">Todas as categorias</option>{CATEGORIAS.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}</select><Botao icone="ajuste" onClick={() => setMais(true)}>{n ? `Filtros (${n})` : 'Filtros'}</Botao></div>
    <Dialogo aberto={mais} fechar={() => setMais(false)} titulo="Filtros">{([['local', 'Cômodo', LOCAIS.map(l => [l.id, l.nome])], ['dif', 'Dificuldade', [['1', 'Fácil'], ['2', 'Médio'], ['3', 'Exigente']]], ['estilo', 'Estilo dos modelos', ['rústico', 'industrial', 'contemporâneo', 'minimalista'].map(x => [x, x])], ['sup', 'Superfície', [['tecido', 'Tecido'], ['parede', 'Parede pintada'], ['ceramica', 'Cerâmica'], ['madeira', 'Madeira'], ['vidro', 'Vidro'], ['inox', 'Inox'], ['laminado', 'Laminado']]]] as [keyof F, string, string[][]][]).map(([k, nome, op]) => <fieldset key={k} className="opcoes"><legend>{nome}</legend>{op.map(([v, r]) => <button type="button" key={v} aria-pressed={f[k] === v} onClick={() => setF({ ...f, [k]: f[k] === v ? '' : v } as F)}>{r}</button>)}</fieldset>)}<div className="linha fim"><Botao onClick={() => setF({ ...F0, tipo: f.tipo })}>Limpar</Botao><Botao tipo="pri" onClick={() => setMais(false)}>Mostrar {ms.length + gs.length}</Botao></div></Dialogo>
    <p className="conta" role="status">{ms.length} {ms.length === 1 ? 'modelo' : 'modelos'} e {gs.length} {gs.length === 1 ? 'texto' : 'textos'}</p>
    {!ms.length && !gs.length && <Vazio icone="ajuste" titulo={f.tipo === 'fav' ? 'Nenhum favorito por aqui' : 'Nenhum resultado com esses filtros'}>{f.tipo === 'fav' && <p>Toque na estrela de um guia ou modelo para guardá-lo.</p>}<Botao tipo="pri" onClick={() => setF(F0)}>Limpar filtros</Botao></Vazio>}
    {!!ms.length && <section><h2>Modelos sob medida</h2><div className="cms">{ms.map(t => <CartaoModelo key={t.id} id={t.id} />)}</div></section>}
    {!!gs.length && <section><h2>Guias e referências</h2><div className="lista-g">{gs.map(g => <Link key={g.id} a={`/guia/${g.id}`} className="cg"><strong>{g.titulo}</strong><span>{g.resumo}</span><small>{nomeCat(g.categoria)} · {g.tempo}{g.tipo === 'referencia' && ' · Referência'}</small></Link>)}</div></section>}</>
}

export function GuiaPg({ id, modo }: { id: string; modo?: string }) {
  const g = guia(id), pg = useEstado(e => e.settings.progressoGuia[id]) ?? { passo: 0, checks: {}, feitas: [] }, [sos, setSos] = useState(false), [txt, setTxt] = useState(''), [av, setAv] = useState(avaliar(''))
  useEffect(() => { if (g) { const v = estado().settings.vistos; if (v[0] !== `guia:${id}`) void config({ vistos: [`guia:${id}`, ...v.filter(x => x !== `guia:${id}`)].slice(0, 20) }) } }, [id, g])
  if (!g) return <><Topo titulo="Guia não encontrado" volta="/explorar" /><Vazio icone="busca" titulo="Este guia não existe mais"><Botao onClick={() => ir('/explorar')}>Explorar</Botao></Vazio></>
  const muda = (p: Partial<typeof pg>) => void config({ progressoGuia: { ...estado().settings.progressoGuia, [id]: { ...pg, ...p } } })
  if (modo === 'fazer') {
    const i = Math.min(pg.passo, g.passos.length - 1), s = g.passos[i]
    return <><Player etapa={s} n={i + 1} total={g.passos.length} feitas={g.passos.map(x => pg.feitas.includes(x.id))} checks={pg.checks[s.id] ?? []} feita={pg.feitas.includes(s.id)} setChecks={c => muda({ checks: { ...pg.checks, [s.id]: c } })} concluir={() => muda({ feitas: [...new Set([...pg.feitas, s.id])], passo: Math.min(i + 1, g.passos.length - 1) })} reabrir={() => muda({ feitas: pg.feitas.filter(x => x !== s.id) })} ant={i ? () => muda({ passo: i - 1 }) : undefined} prox={i < g.passos.length - 1 ? () => muda({ passo: i + 1 }) : undefined} sos={() => { setTxt(''); setAv(avaliar('')); setSos(true) }} sair={() => ir(`/guia/${id}`)} />
      <Dialogo aberto={sos} fechar={() => setSos(false)} titulo="O que aconteceu?"><Texto nome="Descreva com suas palavras" linhas={3} valor={txt} set={t => { setTxt(t); setAv(avaliar(t)) }} />{av.bloqueia ? <PainelRisco d={av} /> : <Aviso tom="cuidado" titulo="Na dúvida, não insista"><p>Não aumente a dose, a força nem as repetições. {s.parar?.length ? `Pare se: ${s.parar.join(' ')}` : 'Volte à etapa anterior e confira as condições.'}</p></Aviso>}<div className="linha fim">{i > 0 && !av.bloqueia && <Botao icone="volta" onClick={() => { muda({ passo: i - 1 }); setSos(false) }}>Voltar uma etapa</Botao>}<Botao tipo="terra" onClick={() => { setSos(false); ir('/resolver') }}>Reavaliar o problema</Botao></div></Dialogo></>
  }
  const ref = g.tipo === 'referencia', andou = pg.feitas.length > 0 && pg.feitas.length < g.passos.length
  return <article className="texto"><Topo titulo={g.titulo} sub={g.resumo} volta="/explorar" acoes={<Favorito id={`guia:${id}`} />} />
    <div className="metas"><Selo r={g.risco} /><span>{g.tempo}</span><span>{['', 'Fácil', 'Médio', 'Exigente'][g.dificuldade]}</span><span>{nomeCat(g.categoria)}</span></div>
    {temIlustra(g.passos.find(p => p.ilustra)?.ilustra) && <Ilustra n={g.passos.find(p => p.ilustra)!.ilustra} />}
    <Aviso tom="cuidado" titulo="Não use este guia se"><ul>{g.contra.map(x => <li key={x}>{x}</li>)}</ul></Aviso>
    {!ref && <div className="cta"><Botao tipo="pri" icone="seta" largo onClick={() => { if (pg.feitas.length === g.passos.length) muda({ passo: 0, checks: {}, feitas: [] }); ir(`/guia/${id}/fazer`) }}>{andou ? `Continuar da etapa ${pg.passo + 1}` : pg.feitas.length === g.passos.length ? 'Fazer de novo' : 'Começar passo a passo'}</Botao><Botao largo onClick={() => ir(`/novo/guia/${id}`)}>Transformar em projeto</Botao></div>}
    {(g.antes.length > 0 || g.materiais.length > 0 || g.ferramentas.length > 0) && <section><h2>Separe</h2><ul className="chips">{[...g.materiais, ...g.ferramentas].map(x => <li key={x}>{x}</li>)}</ul>{g.antes.map(x => <p key={x}>{x}</p>)}</section>}
    <section><h2>{ref ? 'O que saber' : 'As etapas'}</h2><ol className="passos">{g.passos.map(s => <li key={s.id}><strong>{s.titulo}</strong><p>{s.objetivo}</p>{ref && <ul>{s.acoes.map(a => <li key={a}>{a}</li>)}</ul>}{ref && s.ajuda && <p className="ajuda">{s.ajuda}</p>}{ref && s.parar && <p className="erro">Pare e busque ajuda: {s.parar.join(' ')}</p>}</li>)}</ol></section>
    {g.erros.length > 0 && <section><h2>Erros comuns</h2><ul>{g.erros.map(x => <li key={x}>{x}</li>)}</ul></section>}{g.prevenir && <section><h2>Para não acontecer de novo</h2><p>{g.prevenir}</p></section>}
    <section className="fontes"><h2>De onde vem</h2><p>Redação própria, versão {g.versao}, de {dataBR(g.atualizado + 'T12:00')}. Sem revisão profissional.</p><ul>{g.fontes.map(i => { const x = fonte(i)!; return <li key={i}>{x.url ? <a href={x.url} target="_blank" rel="noreferrer">{x.titulo}</a> : x.titulo}: {x.situacao === 'consultada' ? `consultada em ${dataBR(x.acesso! + 'T12:00')}` : x.url ? 'leitura recomendada, ainda não consultada por nós' : 'vale mais que este guia'}</li> })}</ul><p>Cômodos: {g.locais.map(nomeLocal).join(', ')}.</p></section></article>
}
export const FontesAgua = () => <section className="fontes"><h2>De onde vem</h2><ul>{['tigre-2025', 'plastubos-soldavel'].map(i => { const f = fonte(i)!; return <li key={i}><a href={f.url} target="_blank" rel="noreferrer">{f.titulo}</a>. {f.orgao}, lido em {dataBR(f.acesso! + 'T12:00')}. {f.nota}</li> })}</ul></section>
export function ModeloPg({ id }: { id: string }) {
  const t = modelo(id), s = useMemo(() => t ? cenaExemplo(id) : null, [id, t])
  if (!t) return <><Topo titulo="Modelo não encontrado" volta="/explorar" /><Botao onClick={() => ir('/explorar')}>Explorar</Botao></>
  return <article className="texto"><Topo titulo={t.titulo} sub={t.resumo} volta="/explorar" acoes={<Favorito id={`modelo:${id}`} />} /><div className="metas"><Selo r={t.risco} /><span>{t.uso === 'executavel' ? 'Planejar e fazer' : 'Só planejamento'}</span><span>{nomeCat(t.categoria)}</span></div>
    {IMG[id]?.startsWith('modelos/') || id === 'agua' ? <img className="hero-i" src={`./${IMG[id]}.webp`} alt="" /> : s && <figure className="ex"><Perspectiva cena={s} de={i => i.kind === 'luz' ? 'atual' : 'novo'} rotulo="Exemplo do modelo" /><figcaption>Exemplo com medidas fictícias. O seu desenho sai com as suas.</figcaption></figure>}
    {PRONTOS_DE[id] && <Link a={`/modelos?cat=${PRONTOS_DE[id][0]}`} className="zero"><Icone n="cubo" t={30} /><span><strong>Ver {PRONTOS_DE[id][1]} em 3D</strong><span>Escolha um modelo pronto e troque o que quiser.</span></span><Icone n="seta" /></Link>}
    <div className="cta"><Botao tipo="pri" icone="seta" largo onClick={() => ir(id === 'agua' ? '/agua' : `/novo/modelo/${id}`)}>{id === 'agua' ? 'Montar a minha lista' : 'Usar este modelo'}</Botao></div>
    <section><h2>O que você vai informar</h2><ul>{t.params.map(d => <li key={d.k}><strong>{d.nome}.</strong> {d.ajuda}</li>)}</ul></section>
    {t.cenarios && <section><h2>Opções que dá para comparar</h2><ul>{t.cenarios.map(c => <li key={c.id}><strong>{c.nome}.</strong> {c.porque} {c.compromisso}</li>)}</ul></section>}
    <Aviso tom="cuidado" titulo="Limites"><ul>{t.contra.map(x => <li key={x}>{x}</li>)}</ul></Aviso>{id === 'agua' && <FontesAgua />}<p className="ajuda">Modelo versão {t.versao}. Sem revisão profissional.</p></article>
}
