import { useSyncExternalStore } from 'react'
const ler = () => window.location.hash.replace(/^#/, '') || '/'
const ouvintes = new Set<() => void>()
const rolagem = new Map<string, number>()
let voltando = false, atual = ler()
window.addEventListener('popstate', () => { voltando = true })
window.addEventListener('hashchange', () => {
  const y = window.scrollY; rolagem.set(atual, y); atual = ler(); ouvintes.forEach(f => f())
  const alvo = voltando ? rolagem.get(atual) ?? 0 : 0; voltando = false
  requestAnimationFrame(() => requestAnimationFrame(() => { window.scrollTo(0, alvo); if (!alvo) document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true }) }))
})
let clicou = false
export const ir = (r: string, trocar = false) => { if (r === atual) return; clicou = true; if (trocar) window.location.replace('#' + r); else window.location.hash = r; voltando = false }
export const voltar = (padrao = '/') => { if (clicou || window.history.length > 2) window.history.back(); else ir(padrao, true) }
export function useRota() {
  const r = useSyncExternalStore(f => { ouvintes.add(f); return () => ouvintes.delete(f) }, () => atual)
  const [caminho, q] = r.split('?')
  return { rota: r, partes: caminho.split('/').filter(Boolean).map(decodeURIComponent), query: new URLSearchParams(q) }
}
