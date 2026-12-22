import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import type { Component, Kind, Scene } from '../domain/types'
import { caixa, encaixar, isometrica, limitar } from '../domain/geometry'
import { medida, metros } from '../domain/util'
import { Botao, Escolhas, Marcavel, Medida, Texto, Opcao } from './ui'
import { Icone } from './icons'

export const NOME_KIND: Record<Kind, string> = { parede: 'Parede', pilar: 'Pilar', porta: 'Porta', janela: 'Janela', rampa: 'Rampa', desnivel: 'Desnível', bancada: 'Bancada', pia: 'Pia', fogao: 'Fogão', geladeira: 'Geladeira', movel: 'Móvel', vaso: 'Vaso', luz: 'Ponto de luz', peca: 'Peça', zona: 'Área', objeto: 'Objeto', nota: 'Observação' }
export const PADRAO_KIND: Partial<Record<Kind, [number, number, number]>> = { parede: [1500, 150, 2500], pilar: [200, 200, 2500], porta: [800, 100, 2100], janela: [1200, 100, 1000], rampa: [1200, 1000, 150], desnivel: [1500, 300, 150], bancada: [1500, 600, 900], pia: [600, 500, 200], fogao: [600, 600, 900], geladeira: [700, 700, 1700], movel: [1200, 500, 800], vaso: [350, 350, 400], luz: [120, 120, 80], objeto: [500, 500, 500], nota: [200, 200, 10] }
export type Estado3 = 'existente' | 'novo' | 'atual' | 'feito' | 'proximo'
export type EstadoDe = (c: Component) => Estado3
const cor = (e: Estado3) => `var(--c-${e})`
const NOME_E: Record<Estado3, string> = { existente: 'Já existe', novo: 'Proposto', atual: 'Etapa atual', feito: 'Concluído', proximo: 'Depois' }
export const Legenda = ({ es }: { es: Estado3[] }) => <ul className="legenda">{es.map(e => <li key={e}><i style={{ background: cor(e) }} />{NOME_E[e]}</li>)}</ul>

/** Perspectiva em SVG: leve, funciona sem placa de vídeo e serve de reserva para o 3D. */
export function Perspectiva({ cena, de, explodida = 0, rotulo }: { cena: Scene; de: EstadoDe; explodida?: number; rotulo: string }) {
  const k = Math.max(cena.w, cena.d, cena.h) * 0.35 * explodida
  const { faces, box } = useMemo(() => isometrica([...(cena.itens.some(i => i.kind === 'peca') ? [] : [{ id: '__piso', nome: '', kind: 'zona', x: 0, y: 0, z: -40, w: cena.w, d: cena.d, h: 40, rot: 0, layer: 'existente', protegido: false, nota: '' } as Component]), ...cena.itens.filter(i => i.kind !== 'zona' && i.kind !== 'nota').map(i => i.explode ? { ...i, x: i.x + i.explode[0] * k, y: i.y + i.explode[1] * k, z: i.z + i.explode[2] * k } : i)]), [cena, k])
  const m = Math.max(box[2], box[3]) * 0.05, por = new Map(cena.itens.map(i => [i.id, i])), e = Math.max(box[2], box[3]) / 400
  return <svg className="iso" viewBox={`${box[0] - m} ${box[1] - m} ${box[2] + 2 * m} ${box[3] + 2 * m}`} role="img" aria-label={rotulo}>{faces.map((f, i) => { const c = por.get(f.id); return <polygon key={i} points={f.pts} fill={c ? cor(de(c)) : 'var(--c-piso)'} stroke="var(--c-traco)" strokeWidth={e} strokeLinejoin="round" style={{ filter: f.tom ? `brightness(${f.tom === 1 ? 0.88 : 0.76})` : undefined }}>{c && <title>{c.nome}</title>}</polygon> })}</svg>
}
/** Vista de frente: largura × altura. */
export function Frontal({ cena, de }: { cena: Scene; de: EstadoDe }) {
  const m = Math.max(cena.w, cena.h) * 0.12, f = Math.max(cena.w, cena.h) / 28, it = [...cena.itens].filter(i => i.kind !== 'nota').sort((a, b) => a.y - b.y)
  return <svg className="iso" viewBox={`${-m} ${-m} ${cena.w + 2 * m} ${cena.h + 2 * m}`} role="img" aria-label="Vista de frente"><rect width={cena.w} height={cena.h} fill="var(--papel)" stroke="var(--c-traco)" strokeWidth={f / 8} />{it.map(i => { const b = caixa(i); return <rect key={i.id} x={b.x} y={cena.h - i.z - i.h} width={b.w} height={i.h} fill={cor(de(i))} fillOpacity={i.kind === 'zona' ? 0.25 : 0.92} stroke="var(--c-traco)" strokeWidth={f / 10}><title>{i.nome}</title></rect> })}<text x={cena.w / 2} y={cena.h + m * 0.7} fontSize={f} textAnchor="middle">{medida(cena.w)}</text><text transform={`translate(${-m * 0.35} ${cena.h / 2}) rotate(-90)`} fontSize={f} textAnchor="middle">{medida(cena.h)}</text></svg>
}

const Cena3D = lazy(() => import('./cena3d'))
export const temWebGL = () => { try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false } }
export type Vista = 'planta' | 'perspectiva' | 'frente' | '3d'
/** SceneViewport: todas as vistas leem a MESMA cena. */
export function Visor({ cena, de, inicial = 'perspectiva', objeto }: { cena: Scene; de: EstadoDe; inicial?: Vista; objeto?: boolean }) {
  const [v, set] = useState<Vista>(inicial), [ex, setEx] = useState(false), [gl] = useState(temWebGL)
  const es = [...new Set(cena.itens.filter(i => i.kind !== 'nota').map(de))]
  return <div className="visor"><Escolhas rotulo="Vista" valor={v} set={set} op={[{ v: 'perspectiva', nome: 'Perspectiva' }, { v: 'planta', nome: 'De cima' }, { v: 'frente', nome: 'Frente' }, ...(gl ? [{ v: '3d' as const, nome: '3D' }] : [])]} />
    <div className="visor-q">{v === 'planta' ? <Planta cena={cena} de={de} /> : v === 'frente' ? <Frontal cena={cena} de={de} /> : v === '3d' ? <Suspense fallback={<p className="espera-3d">Carregando o 3D…</p>}><Cena3D cena={cena} de={de} explodida={ex ? 1 : 0} /></Suspense> : <Perspectiva cena={cena} de={de} explodida={ex ? 1 : 0} rotulo={`Perspectiva com ${cena.itens.length} itens`} />}</div>
    <div className="linha entre"><Legenda es={es} />{objeto && (v === '3d' || v === 'perspectiva') && <Marcavel on={ex} set={setEx}>Separar as peças</Marcavel>}</div><p className="ajuda">Ilustração conceitual, em escala, feita com as medidas do projeto.</p></div>
}

const SVGTexto = ({ i, f }: { i: Component; f: number }) => { const b = caixa(i), v = b.d > b.w * 1.4 && b.w < i.nome.length * f * 0.55; return <text x={b.x + b.w / 2} y={b.y + b.d / 2} fontSize={f} textAnchor="middle" dominantBaseline="middle" transform={v ? `rotate(-90 ${b.x + b.w / 2} ${b.y + b.d / 2})` : undefined}>{i.nome}</text> }
function Planta({ cena, de }: { cena: Scene; de: EstadoDe }) { const f = Math.max(cena.w, cena.d) / 26, m = f * 2.2; return <svg className="iso" viewBox={`${-m} ${-m} ${cena.w + 2 * m} ${cena.d + 2 * m}`} role="img" aria-label="Vista de cima"><rect width={cena.w} height={cena.d} fill="var(--papel)" stroke="var(--c-traco)" strokeWidth={f / 6} />{[...cena.itens].sort((a, b) => a.z - b.z).filter(i => i.kind !== 'zona' || de(i) === 'atual').map(i => { const b = caixa(i); return <g key={i.id}><rect x={b.x} y={b.y} width={b.w} height={b.d} fill={cor(de(i))} fillOpacity={i.kind === 'zona' ? 0.4 : 1} stroke="var(--c-traco)" strokeWidth={f / 10} />{b.w * b.d > (cena.w * cena.d) / 80 && i.kind !== 'zona' && <SVGTexto i={i} f={f * 0.8} />}</g> })}<text x={cena.w / 2} y={-f * 0.7} fontSize={f} textAnchor="middle">{medida(cena.w)}</text><text transform={`translate(${-f * 0.7} ${cena.d / 2}) rotate(-90)`} fontSize={f} textAnchor="middle">{medida(cena.d)}</text></svg> }

/** Histórico para desfazer e refazer qualquer valor. */
export function useHistorico<T>(valor: T, set: (v: T) => void) {
  const p = useRef<T[]>([]), f = useRef<T[]>([]), [, r] = useState(0)
  return { mudar: (n: T) => { p.current = [...p.current.slice(-49), valor]; f.current = []; set(n); r(x => x + 1) }, desfazer: () => { const a = p.current.pop(); if (a === undefined) return; f.current.push(valor); set(a); r(x => x + 1) }, refazer: () => { const a = f.current.pop(); if (a === undefined) return; p.current.push(valor); set(a); r(x => x + 1) }, podeDesfazer: p.current.length > 0, podeRefazer: f.current.length > 0 }
}
/** Só aplica quando a pessoa termina de digitar, para “2,5” não passar por “2”. */
function MedidaAoSair({ nome, mm, set }: { nome: string; mm: number; set: (v: number) => void }) { const v = useRef<number | undefined>(mm); return <div onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget) && v.current && v.current !== mm) set(v.current) }}><Medida nome={nome} padrao={mm >= 1000 ? 'm' : 'cm'} mm={mm} min={10} max={30000} set={x => { v.current = x }} /></div> }
export interface EditorProps {
  cena: Scene; de: EstadoDe; pode: (c: Component) => boolean; layerNovo: 'existente' | 'proposta'
  mover: (id: string, p: { x: number; y: number; rot: number }) => void
  mudar: (id: string, p: Partial<Component>) => void; incluir: (c: Component) => void; tirar: (id: string) => void
  hist: { desfazer: () => void; refazer: () => void; podeDesfazer: boolean; podeRefazer: boolean }
  /** peças do plano: só posição e medidas ligadas a parâmetros */
  doPlano?: (id: string) => boolean
}
/** Editor 2D por toque: arrastar, girar, redimensionar, aproximar com dois dedos, desfazer. */
export function Editor({ cena, de, pode, layerNovo, mover, mudar, incluir, tirar, hist, doPlano }: EditorProps) {
  const f = Math.max(cena.w, cena.d) / 24, mg = f * 2.4, base = { x: -mg, y: -mg, w: cena.w + 2 * mg, h: cena.d + 2 * mg }
  const [vb, setVb] = useState(base), [sel, setSel] = useState<string | null>(null), [arr, setArr] = useState<{ id: string; x: number; y: number } | null>(null), [novo, setNovo] = useState(false), [lista, setLista] = useState(false), [cam, setCam] = useState({ existente: true, proposta: true, observacao: true })
  const svg = useRef<SVGSVGElement>(null), dedos = useRef(new Map<number, { x: number; y: number }>()), ini = useRef<{ tipo: 'peca'; id: string; px: number; py: number; x: number; y: number } | { tipo: 'pan'; px: number; py: number; vb: typeof base } | { tipo: 'pinca'; d: number; vb: typeof base; cx: number; cy: number } | null>(null), ultimo = useRef(arr)
  useEffect(() => setVb(base), [cena.w, cena.d]) // eslint-disable-line
  const esc = () => vb.w / (svg.current?.clientWidth || 1), pt = (e: { clientX: number; clientY: number }) => { const m = svg.current!.getScreenCTM()!.inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return { x: p.x, y: p.y } }
  const zoom = (k: number, cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2, de = vb) => { const w = Math.min(base.w * 1.6, Math.max(base.w / 8, de.w * k)), r = w / de.w; setVb({ x: cx - (cx - de.x) * r, y: cy - (cy - de.y) * r, w, h: de.h * r }) }
  const c = cena.itens.find(i => i.id === sel), plano = !!c && !!doPlano?.(c.id)
  const down = (e: React.PointerEvent, id?: string) => {
    e.stopPropagation(); svg.current!.setPointerCapture(e.pointerId); dedos.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (dedos.current.size === 2) { const [a, b] = [...dedos.current.values()], m = pt({ clientX: (a.x + b.x) / 2, clientY: (a.y + b.y) / 2 }); ini.current = { tipo: 'pinca', d: Math.hypot(a.x - b.x, a.y - b.y), vb, cx: m.x, cy: m.y }; setArr(null); ultimo.current = null; return }
    if (id) { setSel(id); const i = cena.itens.find(x => x.id === id)!; if (pode(i)) { const p = pt(e); ini.current = { tipo: 'peca', id, px: p.x, py: p.y, x: i.x, y: i.y }; return } }
    ini.current = { tipo: 'pan', px: e.clientX, py: e.clientY, vb }; if (!id) setSel(null)
  }
  const move = (e: React.PointerEvent) => {
    if (!dedos.current.has(e.pointerId)) return; dedos.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); const i = ini.current; if (!i) return
    if (i.tipo === 'pinca') { const [a, b] = [...dedos.current.values()]; if (b) zoom(i.d / Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), i.cx, i.cy, i.vb) }
    else if (i.tipo === 'pan') { const k = esc(); setVb({ ...i.vb, x: i.vb.x - (e.clientX - i.px) * k, y: i.vb.y - (e.clientY - i.py) * k }) }
    else { const p = pt(e), o = cena.itens.find(x => x.id === i.id)!, passo = Math.max(cena.w, cena.d) > 2000 ? 50 : 10, n = limitar({ ...o, x: encaixar(i.x + p.x - i.px, passo), y: encaixar(i.y + p.y - i.py, passo) }, cena); ultimo.current = { id: i.id, x: n.x, y: n.y }; setArr(ultimo.current) }
  }
  const up = (e: React.PointerEvent) => { dedos.current.delete(e.pointerId); const i = ini.current, a = ultimo.current; if (i?.tipo === 'peca' && a) { const o = cena.itens.find(x => x.id === a.id)!; if (o.x !== a.x || o.y !== a.y) mover(a.id, { x: a.x, y: a.y, rot: o.rot }) } ultimo.current = null; setArr(null); ini.current = null }
  const tecla = (e: React.KeyboardEvent) => { if (!c || !pode(c)) return; const p = e.shiftKey ? 10 : 50, d = { ArrowLeft: [-p, 0], ArrowRight: [p, 0], ArrowUp: [0, -p], ArrowDown: [0, p] }[e.key]; if (d) { e.preventDefault(); const n = limitar({ ...c, x: c.x + d[0], y: c.y + d[1] }, cena); mover(c.id, { x: n.x, y: n.y, rot: c.rot }) } }
  const grade = cena.w > 1500 ? 500 : 100, vis = cena.itens.filter(i => cam[i.layer] && i.kind !== 'zona').map(i => arr?.id === i.id ? { ...i, x: arr.x, y: arr.y } : i).sort((a, b) => Number(a.id === sel) - Number(b.id === sel) || a.z - b.z)
  const girar = () => { if (!c) return; const n = limitar({ ...c, rot: (c.rot + 90) % 360 }, cena); mover(c.id, { x: n.x, y: n.y, rot: n.rot }) }
  return <div className="editor">
    <div className="barra"><Botao tipo="terra" icone="mais" onClick={() => setNovo(!novo)} pressionado={novo}>Adicionar</Botao><Botao tipo="texto" icone="desfazer" rotulo="Desfazer" disabled={!hist.podeDesfazer} onClick={hist.desfazer} /><Botao tipo="texto" icone="refazer" rotulo="Refazer" disabled={!hist.podeRefazer} onClick={hist.refazer} /><Botao tipo="texto" icone="lista" rotulo="Ver como lista" pressionado={lista} onClick={() => setLista(!lista)} /></div>
    {novo && <div className="paleta">{(Object.keys(PADRAO_KIND) as Kind[]).map(k => <button type="button" key={k} onClick={() => { const [w, d, h] = PADRAO_KIND[k]!, e = Math.min(1, cena.w / w, cena.d / d), x: Component = limitar({ id: crypto.randomUUID(), nome: NOME_KIND[k], kind: k, x: encaixar((cena.w - w * e) / 2), y: encaixar((cena.d - d * e) / 2), z: k === 'janela' ? 1000 : k === 'luz' ? Math.max(0, cena.h - 100) : 0, w: w * e, d: d * e, h: Math.min(h, cena.h), rot: 0, layer: k === 'nota' ? 'observacao' : layerNovo, protegido: false, nota: '' }, cena); incluir(x); setSel(x.id); setNovo(false) }}>{NOME_KIND[k]}</button>)}</div>}
    {lista ? <table className="tab"><thead><tr><th>Item</th><th>Largura × prof. × altura</th><th>Posição</th></tr></thead><tbody>{cena.itens.map(i => <tr key={i.id}><td><button type="button" className="lk" onClick={() => { setSel(i.id); setLista(false) }}>{i.nome}</button>{i.protegido && ' (protegido)'}</td><td>{medida(i.w)} × {medida(i.d)} × {medida(i.h)}</td><td>{metros(i.x)}, {metros(i.y)}</td></tr>)}</tbody></table> :
      <div className="tela"><svg ref={svg} tabIndex={0} aria-label="Croqui. Toque num item para selecionar e arraste para mover. Com teclado, use as setas." viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} onPointerDown={e => down(e)} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={tecla} onWheel={e => { const p = pt(e); zoom(e.deltaY > 0 ? 1.12 : 0.89, p.x, p.y) }}>
        <defs><pattern id="grade" width={grade} height={grade} patternUnits="userSpaceOnUse"><path d={`M${grade} 0H0V${grade}`} fill="none" stroke="var(--linha)" strokeWidth={f / 14} /></pattern></defs>
        <rect width={cena.w} height={cena.d} fill="var(--papel)" /><rect width={cena.w} height={cena.d} fill="url(#grade)" stroke="var(--c-traco)" strokeWidth={f / 5} />
        {vis.map(i => { const b = caixa(i), s = i.id === sel; return <g key={i.id} className={pode(i) ? 'move' : ''} onPointerDown={e => down(e, i.id)}>{b.w < f * 2 || b.d < f * 2 ? <rect x={b.x - Math.max(0, f * 1.2 - b.w / 2)} y={b.y - Math.max(0, f * 1.2 - b.d / 2)} width={Math.max(b.w, f * 2.4)} height={Math.max(b.d, f * 2.4)} fill="transparent" /> : null}<rect x={b.x} y={b.y} width={b.w} height={b.d} rx={i.kind === 'vaso' || i.kind === 'luz' ? b.w / 2 : f / 10} fill={cor(de(i))} fillOpacity=".92" stroke={s ? 'var(--terra)' : 'var(--c-traco)'} strokeWidth={s ? f / 4 : f / 9} strokeDasharray={i.layer === 'observacao' ? `${f / 3}` : undefined} />{i.kind === 'porta' && <path d={`M${b.x} ${b.y}a${b.w} ${b.w} 0 0 0 ${b.w} ${b.w}`} fill="none" stroke="var(--c-traco)" strokeWidth={f / 12} strokeDasharray={f / 3} />}{i.protegido && <circle cx={b.x + b.w - f * 0.3} cy={b.y + f * 0.3} r={f * 0.28} fill="var(--verde)" />}{(s || b.w * b.d > cena.w * cena.d / 60) && <SVGTexto i={i} f={f * 0.72} />}{s && <><text x={b.x + b.w / 2} y={b.y - f * 0.4} fontSize={f * 0.75} fontWeight="700" textAnchor="middle">{medida(b.w)}</text><text transform={`translate(${b.x + b.w + f * 0.9} ${b.y + b.d / 2}) rotate(90)`} fontSize={f * 0.75} fontWeight="700" textAnchor="middle">{medida(b.d)}</text></>}</g> })}
        <text x={cena.w / 2} y={-f * 0.9} fontSize={f * 0.85} textAnchor="middle">{medida(cena.w)}</text><text transform={`translate(${-f * 0.9} ${cena.d / 2}) rotate(-90)`} fontSize={f * 0.85} textAnchor="middle">{medida(cena.d)}</text>
      </svg><div className="zoom"><Botao icone="mais" rotulo="Aproximar" onClick={() => zoom(0.75)} /><button type="button" className="bt sec so" aria-label="Afastar" onClick={() => zoom(1.33)}><b aria-hidden="true">−</b></button><Botao icone="planta" rotulo="Ver tudo" onClick={() => setVb(base)} /></div></div>}
    <div className="linha camadas"><Icone n="camadas" t={20} />{(['existente', 'proposta', 'observacao'] as const).map(l => <Marcavel key={l} on={cam[l]} set={v => setCam({ ...cam, [l]: v })}>{{ existente: 'Existente', proposta: 'Proposta', observacao: 'Notas' }[l]}</Marcavel>)}<span className="ajuda">Cada quadrado: {medida(grade)}</span></div>
    {c && <section className="prop" aria-label={`Propriedades de ${c.nome}`}><header><h3>{c.nome}</h3>{pode(c) && <div className="linha"><Botao icone="girar" onClick={girar}>Girar</Botao>{!plano && <Botao tipo="texto" icone="lixo" rotulo="Tirar do croqui" onClick={() => { tirar(c.id); setSel(null) }} />}</div>}</header>
      {!pode(c) ? <p>{c.protegido ? 'Protegido: não pode mudar neste projeto.' : 'Faz parte do ambiente existente. Edite em Minha casa.'} {medida(c.w)} × {medida(c.d)} × {medida(c.h)}. {c.nota}</p> : <>
        {!plano && <div className="grade2"><Texto nome="Nome" valor={c.nome} max={60} set={v => mudar(c.id, { nome: v || NOME_KIND[c.kind] })} /><Opcao nome="Camada" valor={c.layer} set={v => mudar(c.id, { layer: v as Component['layer'] })} op={[{ v: 'existente', nome: 'Existente' }, { v: 'proposta', nome: 'Proposta' }, { v: 'observacao', nome: 'Nota' }]} /></div>}
        <div className="grade3">{(['w', 'd', 'h'] as const).map(k => (!plano || c.bind?.[k]) && <MedidaAoSair key={c.id + k} nome={{ w: 'Largura', d: 'Profundidade', h: 'Altura' }[k]} mm={c[k]} set={v => mudar(c.id, { [k]: v })} />)}</div>
        {plano && <p className="ajuda">Mudar a medida aqui recalcula materiais e etapas.</p>}
        {!plano && <><Texto nome="Observação" linhas={2} valor={c.nota} set={v => mudar(c.id, { nota: v })} />{c.layer === 'existente' && <Marcavel on={c.protegido} set={v => mudar(c.id, { protegido: v })}>Proteger: nenhum projeto pode mudar</Marcavel>}</>}</>}
    </section>}
  </div>
}
