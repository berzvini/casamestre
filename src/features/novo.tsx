import { useMemo, useState } from 'react'
import { Icone } from '../components/icons'
import { modelo, TEMPLATES, type ParamDef, type Params } from '../domain/templates'
import { guia, DOCS } from '../content'
import { compilar, erroParam, padroes, vazio } from '../domain/compiler'
import { medidasDoAmbiente, novoProjeto } from '../domain/project'
import { avaliar, SINAIS } from '../domain/risk'
import { buscar } from '../domain/search'
import { Aviso, Botao, Busca, Link, Marcavel, Medida, Numero, Opcao, PainelRisco, Texto, Topo } from '../components/ui'
import { salvar, useEstado } from '../app/store'
import { ir, useRota } from '../app/router'
import { medida, num } from '../domain/util'
import { CartaoModelo, Resultado } from './explorar'
import { Visor } from '../components/cena'
import type { Room } from '../domain/types'

export const mostrar = (d: ParamDef, v: number | string | undefined) => vazio(v) ? 'não informado' : d.tipo === 'op' ? d.op!.find(o => o.v === v)?.nome ?? String(v) : d.un === 'mm' ? medida(Number(v)) : `${num(Number(v))} ${d.un ?? ''}`.trim()
/** Um campo por parâmetro. Medidas reais têm uma confirmação própria, que cai se o valor mudar. */
export function CampoParam({ d, p, set, conf, setConf }: { d: ParamDef; p: Params; set: (p: Params) => void; conf: string[]; setConf: (c: string[]) => void }) {
  const muda = (v: number | string | undefined) => { const n = { ...p }; if (v === undefined) delete n[d.k]; else n[d.k] = v; set(n); if (conf.includes(d.k) && v !== p[d.k]) setConf(conf.filter(k => k !== d.k)) }
  if (d.tipo === 'op') return <Opcao nome={d.nome} ajuda={d.ajuda} valor={String(p[d.k] ?? '')} set={muda} op={d.op!} />
  const v = p[d.k] as number | undefined
  return <div className="param">{d.un === 'mm' ? <Medida nome={d.nome} ajuda={d.ajuda} mm={v} min={Math.max(0.1, d.min ?? 1)} max={d.max} padrao={(d.max ?? 0) >= 6000 ? 'm' : (d.max ?? 0) >= 200 ? 'cm' : 'mm'} set={muda} /> : <Numero nome={d.nome} ajuda={d.ajuda} valor={v} min={d.min} max={d.max} un={d.un} set={muda} erro={erroParam(d, v)} />}
    {d.confirmar && !vazio(v) && <Marcavel on={conf.includes(d.k)} set={o => setConf(o ? [...conf, d.k] : conf.filter(k => k !== d.k))}>Conferi: {mostrar(d, v)}</Marcavel>}</div>
}
/** Medidas do cômodo entram já preenchidas; só contam como conferidas se estavam confirmadas em Minha casa. */
export function doAmbiente(id: string, r: Room | undefined, p: Params, conf: string[]): [Params, string[]] {
  const t = modelo(id); if (!t || !r || t.cena === 'objeto') return [p, conf]
  const m = medidasDoAmbiente(r), sel = { w: r.largura, d: r.profundidade, h: r.altura }, n = { ...p }, c = new Set(conf)
  for (const d of t.params) { if (!d.amb) continue; const v = d.amb === 'perim' ? m.w && m.d ? 2 * (m.w + m.d) : undefined : m[d.amb]; if (v === undefined) continue; n[d.k] = v; const ok = d.amb === 'perim' ? r.largura.verificacao === 'confirmada' && r.profundidade.verificacao === 'confirmada' : sel[d.amb].verificacao === 'confirmada'; if (ok) c.add(d.k); else c.delete(d.k) }
  return [n, [...c]]
}
export function Sinais({ v, set }: { v: string[]; set: (v: string[]) => void }) {
  return <div className="acoes">{SINAIS.map(s => <Marcavel key={s.id} on={v.includes(s.id)} set={o => set(o ? [...v, s.id] : v.filter(x => x !== s.id))}>{s.texto}</Marcavel>)}</div>
}
export function Criar() {
  const { query } = useRota(), q = query.get('q') ?? '', d = useMemo(() => avaliar(q), [q])
  const achados = useMemo(() => q ? buscar(DOCS.filter(x => x.tipo === 'modelo' || x.tipo === 'guia' || x.tipo === 'problema'), q, 8) : [], [q])
  return <><Topo titulo="O que vamos fazer?" sub="Conte com suas palavras. Eu procuro um caminho pronto e adapto às suas medidas." /><Busca inicial={q} exemplo="Ex.: fazer uma caixa com sobras de MDF" aoBuscar={t => ir(`/criar?q=${encodeURIComponent(t)}`)} />
    {q ? <><PainelRisco d={d} />{d.bloqueia && !d.emergencia && <section><h2>Posso ajudar a preparar</h2><p>Monte o pedido com medidas, croqui e perguntas para o profissional.</p>{achados.filter(a => a.doc.tipo === 'modelo' && modelo(a.doc.id.slice(7))?.uso === 'planejamento').map(a => <Resultado key={a.doc.id} d={a.doc} />)}<Link a="/guia/contratar" className="lk">Como pedir e comparar orçamentos</Link></section>}
      {!d.bloqueia && (achados.length ? <section><h2>Caminhos possíveis</h2>{achados.map(a => <Resultado key={a.doc.id} d={a.doc} porque={a.porque} />)}</section> : <Aviso titulo="Ainda não tenho um modelo para isso"><p>Não vou inventar um passo a passo. Tente descrever de outro jeito, ou veja os modelos abaixo.</p></Aviso>)}</> : <div className="atalhos"><Link a="/resolver" className="at"><strong>Algo deu errado em casa</strong><span>Mancha, porta raspando, vazamento</span></Link><Link a="/ambiente/novo" className="at"><strong>Medir um cômodo</strong><span>Guarde uma vez e use em todos os projetos</span></Link></div>}
    {!q && <Link a="/modelos" className="zero"><Icone n="cubo" t={30} /><span><strong>Ver ambientes prontos em 3D</strong><span>Quiosque, cozinha, banheiro, sala, quarto</span></span><Icone n="seta" /></Link>}
    <section><h2>Planos sob medida</h2><div className="cms">{TEMPLATES.map(t => <CartaoModelo key={t.id} id={t.id} />)}</div></section></>
}

export function Novo({ tipo, id }: { tipo: string; id: string }) {
  const rooms = useEstado(e => e.rooms), { query } = useRota(), t = tipo === 'modelo' ? modelo(id) : undefined, g = tipo === 'guia' ? guia(id) : undefined, amb = t?.cena === 'ambiente'
  const [passo, setPasso] = useState(0), [nome, setNome] = useState(t?.titulo ?? g?.titulo ?? ''), [obj, setObj] = useState(''), [sinais, setSinais] = useState<string[]>([]), [orc, setOrc] = useState<number | undefined>(), [roomId, setRoom] = useState(query.get('ambiente') ?? ''), [gravando, setG] = useState(false)
  const ini = () => doAmbiente(id, rooms.find(r => r.id === query.get('ambiente')), t ? padroes(t) : {}, []), [p, setP] = useState<Params>(() => ini()[0]), [conf, setConf] = useState<string[]>(() => ini()[1])
  const d = useMemo(() => avaliar(`${nome}. ${obj}`), [nome, obj]), room = rooms.find(r => r.id === roomId)
  const plan = useMemo(() => { if (!t) return null; try { return compilar(id, p, { confirmados: conf, sinais }) } catch { return null } }, [t, id, p, conf, sinais])
  if (!t && !g) return <><Topo titulo="Modelo não encontrado" volta="/criar" /><Botao onClick={() => ir('/criar')}>Ver modelos</Botao></>
  const passos = t ? ['Ideia', 'Medidas', 'Conferir'] : ['Ideia', 'Conferir'], fim = passo === passos.length - 1, meds = !!t && passo === 1
  const erros = t ? t.params.map(x => erroParam(x, p[x.k])).filter(Boolean) as string[] : [], val = t && !erros.length ? t.validar(p) : [], faltam = t ? t.params.filter(x => vazio(p[x.k]) && x.tipo === 'num') : []
  const cria = async () => { setG(true); const pj = novoProjeto({ nome: nome.trim() || t?.titulo || g!.titulo, objetivo: obj, origem: { tipo: t ? 'modelo' : 'guia', id }, params: p, confirmados: conf, room, sinais, orcamento: orc ?? null }); if (await salvar('projects', pj)) ir(`/projeto/${pj.id}`, true); setG(false) }
  return <><Topo titulo={t?.titulo ?? g!.titulo} sub={`Passo ${passo + 1} de ${passos.length}: ${passos[passo]}`} volta={`/${tipo}/${id}`} />
    <form className="pilha" onSubmit={e => { e.preventDefault(); if (fim) void cria(); else { setPasso(passo + 1); window.scrollTo(0, 0) } }}>
      {passo === 0 && <><Texto nome="Nome do projeto" valor={nome} set={setNome} max={80} /><Texto nome="O que você quer alcançar?" linhas={3} valor={obj} set={setObj} exemplo={amb ? 'Ex.: deixar o quiosque pronto para receber a família' : 'Ex.: organizar os controles da sala'} ajuda="Opcional. Entra no resumo para o profissional." />
        {rooms.length > 0 ? <Opcao nome="Onde?" valor={roomId} set={v => { setRoom(v); const [a, b] = doAmbiente(id, rooms.find(r => r.id === v), p, conf); setP(a); setConf(b) }} op={[{ v: '', nome: 'Sem ambiente definido' }, ...rooms.map(r => ({ v: r.id, nome: r.nome }))]} ajuda={amb ? 'As medidas do cômodo entram sozinhas no próximo passo.' : undefined} /> : amb && <p className="ajuda">Você pode digitar as medidas agora. <Link a="/ambiente/novo" className="lk">Ou cadastre o cômodo antes</Link>.</p>}
        <fieldset><legend>Você notou algum destes sinais no local?</legend><p className="ajuda">Se houver, o planejamento continua, mas a execução fica parada até uma avaliação.</p><Sinais v={sinais} set={setSinais} /></fieldset><PainelRisco d={d} />{sinais.includes('gas') && <PainelRisco d={avaliar('cheiro de gás')} />}</>}
      {meds && <><p className="ajuda">Pode deixar em branco o que ainda não sabe. Marque “Conferi” só no que você mediu ou leu no rótulo.</p><div className="params">{t!.params.map(x => <CampoParam key={x.k} d={x} p={p} set={setP} conf={conf} setConf={setConf} />)}</div>{val.map(v => <Aviso key={v} tom="cuidado">{v}</Aviso>)}</>}
      {fim && <>{plan && plan.propostos.length > 0 && <Visor cena={{ ...cenaDe(plan, p, t!.cena === 'objeto'), itens: [...(amb ? room?.cena.itens ?? [] : []), ...plan.propostos] }} de={c => c.layer === 'existente' ? 'existente' : 'novo'} objeto={t!.cena === 'objeto'} />}
        <Numero nome="Orçamento máximo" un="R$" min={0} valor={orc} set={setOrc} ajuda="Opcional. O app avisa se a previsão passar disso." />
        {plan && <ul className="fatos">{plan.resumo.map(r => <li key={r.rotulo}><span>{r.rotulo}</span><strong>{r.valor}</strong></li>)}<li><span>Etapas</span><strong>{plan.tarefas.length}</strong></li><li><span>Materiais</span><strong>{plan.requisitos.length}</strong></li></ul>}
        {faltam.length > 0 && <Aviso titulo="Plano preliminar"><p>Falta informar: {faltam.map(x => x.nome.toLowerCase()).join(', ')}. Você completa depois, dentro do projeto.</p></Aviso>}
        {sinais.length > 0 && <Aviso tom="cuidado" titulo="Execução parada">Você marcou um sinal de risco. Dá para planejar e preparar o pedido ao profissional.</Aviso>}
        {t?.uso === 'planejamento' && <Aviso titulo="Este modelo é para planejar">A execução fica com um profissional.</Aviso>}</>}
      <div className="rodape-f">{passo > 0 && <Botao onClick={() => setPasso(passo - 1)}>Voltar</Botao>}<Botao submit tipo="pri" largo disabled={d.bloqueia || gravando || (meds && (erros.length > 0 || val.length > 0))} motivo={d.bloqueia ? 'Este pedido precisa de um profissional.' : erros[0] ?? val[0]}>{fim ? 'Criar projeto' : 'Continuar'}</Botao></div>
    </form></>
}
const cenaDe = (pl: { propostos: { x: number; y: number; z: number; w: number; d: number; h: number }[] }, p: Params, obj: boolean) => { const e = (a: 'x' | 'y' | 'z', b: 'w' | 'd' | 'h') => Math.max(1, ...pl.propostos.map(i => i[a] + i[b])); return obj ? { w: e('x', 'w'), d: e('y', 'd'), h: e('z', 'h') } : { w: Number(p.largura) || e('x', 'w'), d: Number(p.profundidade) || e('y', 'd'), h: Number(p.altura) || 2500 } }
