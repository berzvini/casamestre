import { Component, useEffect, useState, type ReactNode } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { useRota, ir } from './app/router'
import { carregar, desfazer, estado, fechar, refazer, useEstado } from './app/store'
import { Voltas } from './components/voltas'
import { useInstalar } from './app/pwa'
import { Aviso, Botao, Link, Topo } from './components/ui'
import { Icone, Marca } from './components/icons'
import { Assistente, Inicio, Resolver, ResolverPg, Solucoes } from './features/inicio'
import { Explorar, GuiaPg, ModeloPg } from './features/explorar'
import { Galeria, ProntoPg } from './features/galeria'
import { Montar } from './features/montador'
import { Capturar, MeusEspacos } from './features/espaco'
import Escanear from './features/escanear'
import { Ideias } from './features/ideias'
import { Prontas } from './features/prontas'
import { Agua } from './features/agua'
import { Criar, Novo } from './features/novo'
import { ProjetoPg, Projetos } from './features/projetos'
import { Ambiente, AmbienteForm, Casa, Estoque, FotoPg, Manutencao } from './features/casa'
import { AulaPg, AulasPg, KitPg } from './features/aulas'
import { Calculadora, Config, Ferramentas, Glossario, Treino } from './features/mais'

function Tela() {
  const { partes: p } = useRota(), k = p.join('/')
  switch (p[0]) {
    case undefined: return <Inicio />
    case 'modelos': return <Galeria />
    case 'pronto': return <ProntoPg key={p[1]} id={p[1]} />
    case 'montar': return <Montar key={k} de={p[1]} id={p[2]} />
    case 'espaco': return p[1] ? <Capturar key={k} id={p[1] === 'novo' ? undefined : p[1]} /> : <MeusEspacos />
    case 'escanear': return <Escanear />
    case 'prontas': return <Prontas key={p[1]} id={p[1]} />
    case 'ideias': return <Ideias key={p[1]} id={p[1]} />
    case 'explorar': return <Explorar />
    case 'aulas': return <AulasPg />
    case 'aula': return <AulaPg key={p[1]} id={p[1]} />
    case 'kit': return <KitPg />
    case 'guia': return <GuiaPg key={p[1]} id={p[1]} modo={p[2]} />
    case 'modelo': return <ModeloPg id={p[1]} />
    case 'agua': return <Agua key={k} id={p[1]} />
    case 'criar': return <Criar />
    case 'novo': return p[2] === 'agua' ? <Agua key={k} /> : <Novo key={k} tipo={p[1]} id={p[2]} />
    case 'projetos': return <Projetos />
    case 'projeto': return <ProjetoPg key={p[1]} id={p[1]} aba={p[2]} passo={p[3]} />
    case 'casa': return <Casa />
    case 'ambiente': return p[1] === 'novo' ? <AmbienteForm /> : <Ambiente key={k} id={p[1]} modo={p[2]} />
    case 'estoque': return <Estoque />
    case 'manutencao': return <Manutencao />
    case 'solucoes': return <Solucoes />
    case 'foto': return <FotoPg key={p[1]} id={p[1]} />
    case 'resolver': return p[1] ? <ResolverPg key={p[1]} id={p[1]} /> : <Resolver />
    case 'assistente': return <Assistente />
    case 'ferramentas': return <Ferramentas />
    case 'calculadora': return <Calculadora key={p[1]} id={p[1]} />
    case 'glossario': return <Glossario id={p[1]} />
    case 'treino': return <Treino key={p[1]} id={p[1]} />
    case 'config': return <Config />
    default: return <><Topo titulo="Página não encontrada" /><Botao tipo="pri" onClick={() => ir('/')}>Ir para o início</Botao></>
  }
}
class Erro extends Component<{ rota: string; children: ReactNode }, { e: Error | null }> {
  state = { e: null as Error | null }
  static getDerivedStateFromError(e: Error) { return { e } }
  componentDidUpdate(a: { rota: string }) { if (a.rota !== this.props.rota && this.state.e) this.setState({ e: null }) }
  render() { return this.state.e ? <><Topo titulo="Esta tela falhou" volta="/" /><Aviso tom="pare" titulo="Seus dados continuam guardados"><p>{this.state.e.message}</p></Aviso><Botao tipo="pri" onClick={() => window.location.reload()}>Recarregar</Botao></> : this.props.children }
}
const NAV = [['/', 'casa', 'Início'], ['/modelos', 'cubo', 'Modelos'], ['/espaco', 'planta', 'Meu espaço'], ['/projetos', 'camadas', 'Projetos'], ['/explorar', 'livro', 'Guias']]
const GRUPO: Record<string, string> = { modelos: '/modelos', pronto: '/modelos', montar: '/modelos', espaco: '/espaco', escanear: '/espaco', ideias: '/espaco', prontas: '/espaco', ambiente: '/espaco', guia: '/explorar', modelo: '/explorar', explorar: '/explorar', aulas: '/explorar', aula: '/explorar', kit: '/explorar', criar: '/criar', agua: '/criar', novo: '/criar', casa: '/casa', estoque: '/casa', manutencao: '/casa', solucoes: '/casa', foto: '/casa', projeto: '/projetos', projetos: '/projetos', assistente: '/assistente', resolver: '/resolver', ferramentas: '/ferramentas', calculadora: '/ferramentas', glossario: '/ferramentas', treino: '/ferramentas', config: '/config' }
export function App() {
  const { rota, partes } = useRota(), { pronto, erro, settings: s, avisos } = useEstado(e => e), pwa = useInstalar(), [semRede, setRede] = useState(!navigator.onLine), [dispensou, setD] = useState(() => localStorage.getItem('casamestre:instalar') === 'nao')
  const { needRefresh: [novo, setNovo], updateServiceWorker } = useRegisterSW()
  useEffect(() => { void carregar() }, [])
  useEffect(() => { const f = () => setRede(!navigator.onLine); addEventListener('online', f); addEventListener('offline', f); return () => { removeEventListener('online', f); removeEventListener('offline', f) } }, [])
  useEffect(() => { const r = document.documentElement, mq = matchMedia('(prefers-color-scheme: dark)'), f = () => { const esc = s.tema === 'escuro' || (s.tema === 'auto' && mq.matches); r.dataset.tema = esc ? 'escuro' : 'claro'; document.querySelector('meta[name=theme-color]')?.setAttribute('content', esc ? '#141A17' : '#F7F7F2') }; f(); r.dataset.texto = s.texto; r.dataset.contraste = s.contraste ? 'alto' : ''; mq.addEventListener('change', f); return () => mq.removeEventListener('change', f) }, [s.tema, s.texto, s.contraste])
  const temDados = useEstado(e => e.projects.length + e.rooms.length > 0); useEffect(() => { if (temDados) void navigator.storage?.persist?.().catch(() => false) }, [temDados])
  const at = partes[0] ? GRUPO[partes[0]] : '/', foco = partes[0] === 'montar' || partes[0] === 'escanear' || (partes[0] === 'espaco' && !!partes[1]) || partes[2] === 'fazer' || (partes[0] === 'projeto' && !!partes[3]), edita = partes[0] === 'montar' || partes[0] === 'escanear' || (partes[0] === 'espaco' && !!partes[1]), inst = pwa.pode && !dispensou && !partes[0]
  useEffect(() => { if (edita) return; const f = (e: KeyboardEvent) => { if (!(e.ctrlKey || e.metaKey) || (e.target as HTMLElement).closest?.('input,textarea,select,dialog')) return; const k = e.key.toLowerCase(), l = estado().local; if (k === 'z' && !e.shiftKey) { e.preventDefault(); if (l) l.volta?.(); else void desfazer() } else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); if (l) l.vai?.(); else void refazer() } }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [edita])
  return <div className={`app${foco ? ' foco' : ''}`}><a className="pular" href="#conteudo" onClick={e => { e.preventDefault(); document.querySelector<HTMLElement>('main h1')?.focus() }}>Pular para o conteúdo</a>
    <aside className="lado"><Link a="/" className="logo"><Marca /><b>CasaMestre</b></Link>{!edita && <Voltas />}<nav aria-label="Principal">{[...NAV, ['/montar/novo', 'mais', 'Montar do zero'], ['/criar', 'lista', 'Plano sob medida'], ['/casa', 'casa', 'Minha casa'], ['/assistente', 'conversa', 'Assistente'], ['/resolver', 'alerta', 'Resolver agora'], ['/ferramentas', 'calc', 'Ferramentas'], ['/config', 'ajuste', 'Configurações']].map(([r, i, n]) => <a key={r} href={'#' + r} aria-current={at === r ? 'page' : undefined}><Icone n={i} />{n}</a>)}</nav></aside>
    {!foco && <header className="cab"><Link a="/" className="logo"><Marca t={32} /><b>CasaMestre</b></Link><Voltas /><Link a="/config" className="bt texto so" rotulo="Configurações"><Icone n="ajuste" /></Link></header>}
    <main id="conteudo">{semRede && !foco && <p className="rede"><Icone n="nuvem" t={18} />Sem internet. O app continua funcionando.</p>}{inst && <div className="inst"><Marca /><p><strong>Use como aplicativo</strong>Abre pela tela inicial e funciona sem internet.</p><Botao tipo="pri" onClick={pwa.instalar}>Instalar</Botao><Botao tipo="texto" icone="fecha" rotulo="Agora não" onClick={() => { localStorage.setItem('casamestre:instalar', 'nao'); setD(true) }} /></div>}{erro && <Aviso tom="pare" titulo="Problema com seus dados"><p>{erro}</p><Botao onClick={() => void carregar()}>Tentar de novo</Botao></Aviso>}{pronto ? <Erro rota={rota}><Tela /></Erro> : <p className="abrindo" role="status"><Marca t={48} />Abrindo…</p>}</main>
    {!foco && <nav className="base" aria-label="Principal">{NAV.map(([r, i, n]) => <a key={r} href={'#' + r} aria-current={at === r ? 'page' : undefined} className={r === '/espaco' ? 'cen-n' : ''}><span><Icone n={i} /></span>{n}</a>)}</nav>}
    <div className="toasts" aria-live="polite">{novo && <div className="toast"><span>Há uma versão nova do app.</span><button type="button" onClick={() => void updateServiceWorker(true)}>Atualizar</button><button type="button" aria-label="Depois" onClick={() => setNovo(false)}><Icone n="fecha" t={18} /></button></div>}{avisos.map(a => <div key={a.id} className={`toast${a.erro ? ' err' : ''}`} role={a.erro ? 'alert' : undefined}><span>{a.texto}</span>{a.desfazer && <button type="button" onClick={() => void desfazer()}>Desfazer</button>}{a.refazer && <button type="button" onClick={() => void refazer()}>Refazer</button>}<button type="button" aria-label="Fechar aviso" onClick={() => fechar(a.id)}><Icone n="fecha" t={18} /></button></div>)}</div></div>
}
