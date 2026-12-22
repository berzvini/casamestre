import { useEffect, useRef } from 'react'
import { desfazer, refazer, usarLocal, useEstado } from '../app/store'
import { Botao } from './ui'

/** Desfazer e refazer a última ação, em qualquer tela. */
export function Voltas() {
  const v = useEstado(e => e.volta), f = useEstado(e => e.vai), l = useEstado(e => e.local), a = v.at(-1), b = f.at(-1)
  return <span className="voltas" role="group" aria-label="Desfazer e refazer"><Botao tipo="texto" icone="desfazer" rotulo={!l && a ? `Desfazer: ${a.nome}` : 'Desfazer'} disabled={l ? !l.volta : !a} onClick={() => l ? l.volta?.() : void desfazer()} /><Botao tipo="texto" icone="refazer" rotulo={!l && b ? `Refazer: ${b.nome}` : 'Refazer'} disabled={l ? !l.vai : !b} onClick={() => l ? l.vai?.() : void refazer()} /></span>
}
/** A tela tem rascunho próprio: enquanto aberta, os botões de desfazer mexem nele. */
export function useVoltaLocal(volta?: () => void, vai?: () => void) {
  const r = useRef({ volta, vai }); r.current = { volta, vai }; const a = !!volta, b = !!vai
  useEffect(() => usarLocal({ volta: a ? () => r.current.volta?.() : undefined, vai: b ? () => r.current.vai?.() : undefined }), [a, b])
  useEffect(() => () => usarLocal(null), [])
}
/** Botões perto do desenho para o que já é gravado na hora. Só acendem se a última ação foi neste registro. */
export function useVoltaDe(id: string) {
  const v = useEstado(e => e.volta.at(-1)), f = useEstado(e => e.vai.at(-1)), meu = (p?: { ids: string[]; nome: string }) => !!p && p.nome === 'croqui' && p.ids.includes(id)
  return { desfazer: () => void desfazer(), refazer: () => void refazer(), podeDesfazer: meu(v), podeRefazer: meu(f) }
}
