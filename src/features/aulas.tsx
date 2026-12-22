import { AULAS, aula } from '../content/aulas'
import { FERRAMENTAS } from '../content/ferramentas'
import { Botao, Link, Topo, Vazio } from '../components/ui'
import { Cartao, KitLista, Quadros } from '../components/tutorial'
import { ir } from '../app/router'

export const GradeAulas = ({ ids }: { ids?: string[] }) => <div className={`aulas${ids ? ' fila' : ''}`}>{(ids ? ids.map(i => aula(i)!) : AULAS).map(a => <Link key={a.id} a={`/aula/${a.id}`}><Cartao a={a} /></Link>)}</div>
export const AulasPg = () => <><Topo titulo="Veja como se faz" sub="Toque e veja o gesto acontecer." volta="/explorar" /><GradeAulas /><Botao icone="ferramenta" largo onClick={() => ir('/kit')}>Ferramentas e o que usar no lugar</Botao></>
export function AulaPg({ id }: { id: string }) { const a = aula(id), i = AULAS.findIndex(x => x.id === id), p = AULAS[i + 1]; return a ? <article className="pilha aula"><Topo titulo={a.titulo} sub={a.resumo} volta="/aulas" /><Quadros a={a} />{p && <Botao tipo="pri" icone="seta" largo onClick={() => ir(`/aula/${p.id}`)}>Próximo: {p.titulo.toLowerCase()}</Botao>}</article> : <><Topo titulo="Tutorial não encontrado" volta="/aulas" /><Vazio icone="livro" titulo="Este tutorial não existe" /></> }
export const KitPg = () => <><Topo titulo="Ferramentas" sub="Marque o que você tem. O app mostra o que usar no lugar do resto." volta="/aulas" /><KitLista kit={FERRAMENTAS.map(f => ({ f, nomes: [] }))} /></>
