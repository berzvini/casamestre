import { useMemo, useState } from 'react'
import { Aviso, Botao, Escolhas, Link, Marcavel, Medida, Topo } from '../components/ui'
import { RotaAgua } from '../components/rota'
import { imagemMaterial } from '../content/ferramentas'
import { AGUA, ALT, PARAMS_AGUA, barrados, contaAgua, escolhe, trechos } from '../domain/agua'
import { compilar, padroes } from '../domain/compiler'
import { novoProjeto } from '../domain/project'
import type { Params } from '../domain/templates'
import { num } from '../domain/util'
import { salvar, useEstado } from '../app/store'
import { ir } from '../app/router'
import { FontesAgua } from './explorar'

/** Perguntas de segurança começam sem resposta: a pessoa precisa olhar antes. */
const ABERTAS = ['origem', 'cano', 'fecha', 'livre', 'esg'], IMG = ['liga', 'tipo', 'mais']
const FIG: Record<string, string> = { 'liga:te': 'ag-te', 'liga:ponta': 'm-tampao', 'liga:torneira': 'ag-adapta', 'tipo:parede': 'm-torneira', 'tipo:mesa': 'm-torneira-mesa', 'mais:nao': 'ag-abrir', 'mais:torneira': 'm-bico', 'mais:pia': 'm-registro', 'fecha:sim': 'ag-fechar', 'cano:marrom': 'm-tubo' }
const PASSOS = ['O cano da casa', 'O caminho', 'A torneira', 'Pronto']
const def = (k: string) => PARAMS_AGUA.find(d => d.k === k)!
export function Agua({ id }: { id?: string }) {
  const rooms = useEstado(e => e.rooms), room = rooms.find(r => r.id === id), [passo, setPasso] = useState(0), [p, setP] = useState<Params>(() => { const x = { ...padroes(AGUA) }; for (const k of ABERTAS) delete x[k]; return x }), [n, setN] = useState(1), [manual, setManual] = useState(false), [medi, setMedi] = useState(false), [gravando, setG] = useState(false)
  const muda = (x: Params) => { const q = { ...p, ...x }; if (!manual) q.novo = escolhe(trechos(q).reduce((s, t) => s + t.l, 0) / 1000, String(q.tubo), String(q.liga), q.tipo === 'mesa' ? '1/2' : String(q.rosca)); setP(q); if (Object.keys(x).some(k => /^[rv]\d/.test(k))) setMedi(false) }
  const bar = barrados(p), falta = ABERTAS.filter(k => !p[k] && k !== 'esg'), faltaCano = falta.filter(k => k !== 'livre'), trechoVazio = [1, 2, 3, 4].slice(0, n).some(i => !(Number(p[`r${i}`]) >= (i === 1 ? 300 : 1))), val = AGUA.validar(p).filter(x => !bar.some(b => x.startsWith(b.titulo)))
  const plan = useMemo(() => passo === 3 ? compilar('agua', p, { confirmados: medi ? ['r1'] : [], sinais: [] }) : null, [passo, p, medi]), c = contaAgua(p)
  const pronto = passo === 0 ? !faltaCano.length && !bar.some(b => b) : passo === 1 ? !falta.length && !bar.length && !trechoVazio : !bar.length && !val.length && !!p.esg
  const motivo = bar.length ? bar[0].titulo : passo === 0 && faltaCano.length ? 'Responda as perguntas acima.' : passo === 1 && trechoVazio ? 'Ponha a medida de cada trecho.' : passo === 1 && falta.length ? 'Diga se o chão está livre.' : val[0] ?? 'Diga para onde vai a água suja.'
  const vai = (x: number) => { setPasso(x); window.scrollTo(0, 0) }
  const cria = async () => { setG(true); const pj = novoProjeto({ nome: room ? `Torneira de cozinha: ${room.nome}` : AGUA.titulo, objetivo: '', origem: { tipo: 'modelo', id: 'agua' }, params: p, confirmados: medi ? ['r1'] : [], room, sinais: [], orcamento: null }); if (await salvar('projects', pj)) ir(`/projeto/${pj.id}`, true); setG(false) }
  const O = ({ k, nome }: { k: string; nome?: string }) => { const d = def(k); return <fieldset className="ag-q"><legend>{nome ?? d.nome}</legend><p className="ajuda">{d.ajuda}</p><div className={IMG.includes(k) ? 'ag-op com-img' : 'ag-op'}>{d.op!.map(o => { const f = IMG.includes(k) ? FIG[`${k}:${o.v}`] : undefined; return <button type="button" key={o.v} aria-pressed={p[k] === o.v} onClick={() => { if (k === 'novo') { setManual(true); setP({ ...p, novo: o.v }) } else muda(k === 'tipo' ? { tipo: o.v, torn: ALT[o.v] } : { [k]: o.v }) }}>{f && <img src={`./figuras/${f}.webp`} alt="" width={240} height={180} loading="lazy" />}<span>{o.nome}</span></button> })}</div></fieldset> }
  const Barra = () => <>{bar.map(b => <Aviso key={b.titulo} tom="pare" titulo={b.titulo}><p>{b.texto}</p><p><strong>O que você pode fazer:</strong></p><ul>{b.faca.map(x => <li key={x}>{x}</li>)}</ul></Aviso>)}</>
  return <><Topo titulo="Torneira de cozinha no quiosque" sub={`${passo + 1} de 4: ${PASSOS[passo]}`} volta={passo ? undefined : room ? `/ambiente/${room.id}` : '/criar'} />
    <form className="pilha agua" onSubmit={e => { e.preventDefault(); if (!pronto) return; if (passo < 3) vai(passo + 1); else void cria() }}>
      {passo === 0 && <><img className="hero-i" src="./figuras/ag-registro.webp" alt="" width={960} height={720} /><p>A água sai do cano da sua casa, vai enterrada e chega na pia. Comece pelo cano: vá até ele e olhe de perto.</p>{O({ k: 'origem' })}{O({ k: 'cano' })}{O({ k: 'fecha' })}<Barra />
        {!bar.length && <>{O({ k: 'liga', nome: 'Onde você vai ligar?' })}{p.liga !== 'torneira' && O({ k: 'pos' })}{p.liga === 'te' && O({ k: 'mexe' })}{O({ k: 'tubo' })}{(p.pos !== 'chao' || p.liga === 'torneira') && <Medida nome={def('alto').nome} ajuda={def('alto').ajuda} mm={Number(p.alto) || undefined} min={50} max={3000} padrao="cm" set={v => muda({ alto: v ?? 400 })} />}</>}</>}
      {passo === 1 && <><p>Ande do cano até o quiosque com a trena. Cada vez que virar, comece outro trecho.</p>{c.ts.length > 0 && <RotaAgua p={p} />}
        {[1, 2, 3, 4].slice(0, n).map(i => <div key={i} className="ag-t"><h2>Trecho {i}</h2>{i > 1 && <Escolhas rotulo={`Virada para o trecho ${i}`} valor={String(p[`v${i - 1}`])} set={v => muda({ [`v${i - 1}`]: v })} op={[{ v: 'esq', nome: 'Vira à esquerda' }, { v: 'dir', nome: 'Vira à direita' }]} />}<Medida nome="Comprimento" ajuda={i === 1 ? 'Saindo do cano, em linha reta.' : undefined} mm={Number(p[`r${i}`]) || undefined} min={i === 1 ? 300 : 1} max={60000} padrao="m" set={v => { const q: Params = { [`r${i}`]: v ?? 0 }; muda(q) }} />{i > 1 && i === n && <Botao icone="lixo" onClick={() => { muda({ [`r${i}`]: 0 }); setN(n - 1) }}>Tirar este trecho</Botao>}</div>)}
        {n < 4 && <Botao icone="mais" largo onClick={() => setN(n + 1)}>O caminho vira</Botao>}
        <Marcavel on={medi} set={setMedi}>Medi com a trena</Marcavel>{O({ k: 'passa', nome: 'O que passa por cima do cano?' })}{O({ k: 'solo' })}{O({ k: 'livre' })}<Barra /></>}
      {passo === 2 && <>{O({ k: 'tipo', nome: 'Qual torneira de cozinha?' })}<Medida nome={def('torn').nome} ajuda={def('torn').ajuda} mm={Number(p.torn)} min={300} max={1500} padrao="cm" set={v => muda({ torn: v ?? ALT[String(p.tipo)] })} />{O({ k: 'esg', nome: 'Para onde vai a água suja da pia?' })}{p.esg === 'nao' && <Aviso tom="cuidado" titulo="O esgoto é com o encanador">Você faz a água e a torneira. O plano traz uma etapa com o que pedir a ele. Aproveite e abra as duas valas no mesmo dia, separadas.</Aviso>}<Aviso titulo="Ainda não tem a pia?"><p>Veja onde ela cabe e como fazer a bancada. A água pode ir na frente.</p><Link a={room ? `/ideias/${room.id}` : '/criar'} className="lk">Escolher a pia</Link></Aviso>{O({ k: 'fim', nome: 'Onde o cano sobe?' })}{O({ k: 'mais' })}{p.tipo !== 'mesa' && O({ k: 'rosca' })}
        {O({ k: 'novo' })}<p className="ajuda" role="status">{c.ideal === '32' && p.liga === 'torneira' ? 'O caminho é comprido. Em torneira que já existe, 25 mm é o maior. A água pode chegar mais fraca.' : p.novo === c.ideal || Number(p.novo) > Number(c.ideal) ? `Para ${num(c.rota / 1000, 1)} m de caminho, ${p.novo} mm dá conta.` : `Para ${num(c.rota / 1000, 1)} m de caminho, prefira ${c.ideal} mm. Com ${p.novo} mm a água pode chegar fraca.`}</p>{val.map(v => <Aviso key={v} tom="cuidado">{v}</Aviso>)}</>}
      {passo === 3 && plan && <><RotaAgua p={p} /><ul className="fatos">{plan.resumo.map(r => <li key={r.rotulo}><span>{r.rotulo}</span><strong>{r.valor}</strong></li>)}</ul>
        <section><h2>O que comprar</h2><ul className="ip-l">{plan.requisitos.map(req => ({ req })).map(l => <li key={l.req.id}><img src={imagemMaterial(l.req.spec)} alt="" width={64} height={48} loading="lazy" /><span><strong>{l.req.nome}</strong><small>{QT(l.req.unidade, l.req.uso * (1 + l.req.perda / 100), l.req.embalagem, l.req.embalagemNome)}{l.req.opcional ? ' · opcional' : ''}</small></span></li>)}</ul></section>
        <section><h2>Como vai ser</h2><ol className="ag-e">{plan.tarefas.map(t => <li key={t.id}>{t.titulo}</li>)}</ol><p className="ajuda">Cada etapa mostra o gesto em filme, o que pode dar errado e quando parar.</p></section>
        {!medi && <Aviso titulo="Falta medir com a trena">Dá para criar agora. Confirme as medidas antes de comprar.</Aviso>}
        <Aviso tom="cuidado" titulo="Limites"><ul>{AGUA.contra.map(x => <li key={x}>{x}</li>)}</ul></Aviso><details><summary>De onde vêm os números</summary><ul>{plan.premissas.map(x => <li key={x}>{x}</li>)}</ul><FontesAgua /></details></>}
      <div className="rodape-f">{passo > 0 && <Botao onClick={() => vai(passo - 1)}>Voltar</Botao>}<Botao submit tipo="pri" largo disabled={!pronto || gravando} motivo={motivo}>{passo < 3 ? 'Continuar' : 'Quero fazer: me ensine'}</Botao></div>
      {passo === 0 && <Link a="/aula/cano-ligar" className="lk">Ver antes como se liga um cano</Link>}
    </form></>
}
const QT = (un: string, q: number, emb?: number | null, nome?: string) => { if (un === 'un') return `${Math.ceil(q - 1e-9)} ${Math.ceil(q - 1e-9) > 1 ? 'unidades' : 'unidade'}`; const t = `${num(un === 'm' ? q : Math.ceil(q), 1)} ${un}`; if (!emb || emb === 1) return t; const k = Math.ceil(q / emb - 1e-9); return `${k} ${(nome ?? '').replace(/^(\w+)/, k > 1 ? '$1s' : '$1')}, para usar ${t}` }
