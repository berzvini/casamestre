import { useSyncExternalStore } from 'react'
interface Pedido extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> }
let ev: Pedido | null = null, inst = false, foto = { pode: false, instalado: false }
const ouv = new Set<() => void>(), muda = () => { foto = { pode: !!ev, instalado: inst || matchMedia('(display-mode: standalone)').matches }; ouv.forEach(f => f()) }
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e as Pedido; muda() })
window.addEventListener('appinstalled', () => { inst = true; ev = null; muda() })
muda()
const instalar = () => { void ev?.prompt(); void ev?.userChoice.then(() => { ev = null; muda() }) }
export const useInstalar = () => ({ ...useSyncExternalStore(f => { ouv.add(f); return () => ouv.delete(f) }, () => foto), instalar })
