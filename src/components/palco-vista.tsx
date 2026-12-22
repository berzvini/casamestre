import { useEffect, useMemo, useImperativeHandle, useRef, useState, type Ref } from 'react'
import { Palco, type Vista } from '../render/palco'
import type { Lado, Mod, Montagem } from '../montagem/tipos'
export interface PalcoRef { ver: (v: Vista) => void; zoom: (f: number) => void; girar: (a: number) => void; foto: () => string }
export interface VistaProps { g: Montagem; noite?: boolean; coberta?: boolean; fases?: Record<string, number>; sel?: string | null; tocar?: (id: string | null) => void; /** tocou na parede, sem nada na frente */ parede?: (l: Lado) => void; mover?: (id: string, m: Mod) => void; /** o que já existe não se arrasta */ trava?: boolean; /** aproxima destas peças */ foco?: string[]; /** começa de frente para este lado */ lado?: Lado; capa?: string; api?: Ref<PalcoRef>; rotulo: string }
/** Cena 3D realista. Só redesenha quando algo muda, para poupar bateria. */
export default function PalcoVista({ g: g0, noite, coberta, fases, sel, tocar, parede, mover, trava, foco, lado, capa, api, rotulo }: VistaProps) {
  const g = useMemo(() => g0.mods.some(m => m.sai) ? { ...g0, mods: g0.mods.filter(m => !m.sai) } : g0, [g0])
  const el = useRef<HTMLDivElement>(null), p = useRef<Palco | null>(null), ev = useRef({ tocar, parede, mover }), [falhou, setF] = useState(false), [ok, setOk] = useState(false); ev.current = { tocar, parede, mover }
  useEffect(() => {
    let vivo = true; const quadro = requestAnimationFrame(() => { if (!vivo || !el.current) return
      try { const mem = (navigator as { deviceMemory?: number }).deviceMemory; p.current = new Palco(el.current, { tocar: i => ev.current.tocar?.(i), ...(parede ? { parede: (l: Lado) => ev.current.parede?.(l) } : {}), ...(mover ? { mover: (i: string, m: Mod) => ev.current.mover?.(i, m) } : {}) }, { trava, leve: mem !== undefined && mem <= 3 }); p.current.r.domElement.addEventListener('webglcontextlost', e => { if (vivo) { e.preventDefault(); setF(true) } }); setOk(true) } catch { setF(true) } })
    return () => { vivo = false; cancelAnimationFrame(quadro); p.current?.fechar(); p.current = null }
    // a cena é criada uma vez; as mudanças entram pelo efeito abaixo
    // eslint-disable-next-line
  }, [])
  useEffect(() => { if (ok) p.current?.mostrar(g, { noite, coberta, sel, fases }) }, [ok, g, noite, coberta, sel, fases])
  const cf = foco?.join(); useEffect(() => { if (ok && cf !== undefined) p.current?.focar(cf ? cf.split(',') : []) }, [ok, cf])
  useEffect(() => { if (ok && lado) p.current?.vitrine(lado) }, [ok, lado])
  useImperativeHandle(api, () => ({ ver: v => p.current?.ver(v), zoom: f => p.current?.zoom(f), girar: a => p.current?.girar(a), foto: () => p.current?.foto('image/jpeg', .92) ?? '' }))
  if (falhou) return <div className="palco falha">{capa && <img src={capa} alt="" />}<p>O 3D não abriu neste aparelho. Feche outros aplicativos e abra esta tela de novo.</p></div>
  return <div className="palco" role="img" aria-label={rotulo} data-pronto={ok || undefined}>{!ok && capa && <img src={capa} alt="" />}<div ref={el} className="palco-q" /></div>
}
