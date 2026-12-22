import { useEffect, useRef, useState } from 'react'
/* Filme curto do gesto, em cima da figura parada. Se algo falhar, a figura continua lá. */
const guardados = new Map<string, Promise<string>>()
/** Baixa inteiro e toca da memória: funciona sem internet e não depende de pedaços do arquivo. */
const pegar = (f: string) => { let p = guardados.get(f); if (!p) { p = fetch(`./anima/${f}.webm`).then(r => { if (!r.ok) throw new Error(String(r.status)); return r.blob() }).then(b => URL.createObjectURL(b.type === 'video/webm' ? b : new Blob([b], { type: 'video/webm' }))); p.catch(() => guardados.delete(f)); guardados.set(f, p) } return p }
const quieto = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
export function Filme({ f, alt = '' }: { f: string; alt?: string }) {
  const cx = useRef<HTMLSpanElement>(null), vd = useRef<HTMLVideoElement>(null), [url, setUrl] = useState<string>(), [quer, setQuer] = useState(() => !quieto()), [vendo, setVendo] = useState(false), [tocando, setTocando] = useState(false), [viu, setViu] = useState(false), [lento, setLento] = useState(false), [falhou, setFalhou] = useState(false)
  useEffect(() => { const e = cx.current!; if (typeof IntersectionObserver === 'undefined') { setVendo(true); return } const o = new IntersectionObserver(x => setVendo(x[x.length - 1].isIntersecting), { threshold: .35 }); o.observe(e); return () => o.disconnect() }, [])
  useEffect(() => { if (!vendo || !quer || url) return; let vivo = true; pegar(f).then(u => { if (vivo) setUrl(u) }, () => { if (vivo) setFalhou(true) }); return () => { vivo = false } }, [vendo, quer, url, f])
  // fora da tela para sozinho, para poupar bateria
  useEffect(() => { const v = vd.current; if (!v || !url) return; v.muted = true; v.playbackRate = lento ? .5 : 1; if (vendo && quer) v.play().catch((x: unknown) => { if (!(x instanceof DOMException && x.name === 'AbortError')) setQuer(false) }); else v.pause() }, [vendo, quer, url, lento])
  const toque = (g: () => void) => (e: React.MouseEvent) => { e.preventDefault(); e.stopPropagation(); g() }
  return <span className="filme" ref={cx} data-filme={f} data-tocando={tocando}>
    <img className="figu" src={`./figuras/${f}.webp`} alt={alt} loading="lazy" width={480} height={360} />
    {url && !falhou && <video ref={vd} src={url} className={viu ? 'on' : ''} muted loop playsInline disablePictureInPicture aria-hidden="true" tabIndex={-1} onPlaying={() => { setTocando(true); setViu(true) }} onPause={() => setTocando(false)} onError={() => setFalhou(true)} />}
    {!falhou && <span className="filme-b">{quer && <button type="button" aria-pressed={lento} aria-label="Ver devagar" onClick={toque(() => setLento(!lento))}>½</button>}<button type="button" aria-label={quer ? 'Pausar animação' : 'Ver animação'} onClick={toque(() => setQuer(!quer))}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={quer ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4l13 8-13 8z'} /></svg></button></span>}
  </span>
}
