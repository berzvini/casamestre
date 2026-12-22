import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { Scene } from '../domain/types'
import { caixa } from '../domain/geometry'
import { Perspectiva, type EstadoDe } from './cena'

/** 3D derivado da mesma cena do croqui. Só desenha quando algo muda, para poupar bateria. */
export default function Cena3D({ cena, de, explodida }: { cena: Scene; de: EstadoDe; explodida: number }) {
  const alvo = useRef<HTMLDivElement>(null), [falhou, setFalhou] = useState(false)
  useEffect(() => {
    const el = alvo.current; if (!el) return
    let r: THREE.WebGLRenderer
    try { r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }) } catch { setFalhou(true); return }
    const css = getComputedStyle(document.documentElement), cor = (v: string) => new THREE.Color(css.getPropertyValue(v).trim() || '#999')
    r.setPixelRatio(Math.min(2, devicePixelRatio)); r.shadowMap.enabled = true; el.append(r.domElement)
    const s = new THREE.Scene(), u = 1 / Math.max(cena.w, cena.d, cena.h), W = cena.w * u, D = cena.d * u, H = cena.h * u, geos: { dispose(): void }[] = []
    s.add(new THREE.HemisphereLight(0xffffff, 0xb9b4a4, 2.1)); const sol = new THREE.DirectionalLight(0xffffff, 2.2); sol.position.set(W * 1.2, 2.2, D * 1.6); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -1.5, right: 1.5, top: 1.5, bottom: -1.5 }); s.add(sol)
    const chao = new THREE.Mesh(new THREE.BoxGeometry(W, 0.01, D), new THREE.MeshStandardMaterial({ color: cor('--c-piso') })); chao.position.set(W / 2, -0.006 - explodida * 0.36, D / 2); chao.receiveShadow = true; s.add(chao); geos.push(chao.geometry, chao.material)
    for (const i of cena.itens) {
      if (i.kind === 'nota') continue
      const b = caixa(i), g = i.kind === 'vaso' || i.kind === 'luz' ? new THREE.CylinderGeometry(b.w * u / 2, b.w * u / 2 * (i.kind === 'vaso' ? 0.8 : 1), i.h * u, 24) : new THREE.BoxGeometry(b.w * u, i.h * u, b.d * u), e = de(i)
      const m = new THREE.MeshStandardMaterial({ color: cor(`--c-${e}`), roughness: 0.8, transparent: i.kind === 'zona', opacity: i.kind === 'zona' ? (e === 'atual' ? 0.45 : 0.12) : 1, depthWrite: i.kind !== 'zona' }), o = new THREE.Mesh(g, m), x = i.explode ?? [0, 0, 0], k = 0.35 * explodida
      o.position.set((b.x + b.w / 2) * u + x[0] * k, (i.z + i.h / 2) * u + x[2] * k, (b.y + b.d / 2) * u + x[1] * k); o.castShadow = o.receiveShadow = i.kind !== 'zona'; s.add(o); geos.push(g, m)
      if (i.kind !== 'zona') { const eg = new THREE.EdgesGeometry(g), em = new THREE.LineBasicMaterial({ color: cor('--c-traco') }), l = new THREE.LineSegments(eg, em); l.position.copy(o.position); s.add(l); geos.push(eg, em) }
    }
    const cam = new THREE.PerspectiveCamera(38, 1, 0.01, 20), ctl = new OrbitControls(cam, r.domElement), dist = 1.9 + explodida * 0.9
    ctl.target.set(W / 2, H / 2.4, D / 2); cam.position.set(W / 2 + dist * 0.75, H / 2 + dist * 0.7, D / 2 + dist * 0.95); ctl.minDistance = 0.4; ctl.maxDistance = 5; ctl.maxPolarAngle = Math.PI * 0.49 + (explodida ? 0.4 : 0)
    let q = 0; const pinta = () => { q = 0; ctl.update(); r.render(s, cam) }, pede = () => { q ||= requestAnimationFrame(pinta) }
    ctl.addEventListener('change', pede); const ro = new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; r.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); pede() }); ro.observe(el)
    const perdeu = (e: Event) => { e.preventDefault(); setFalhou(true) }; r.domElement.addEventListener('webglcontextlost', perdeu)
    return () => { cancelAnimationFrame(q); ro.disconnect(); ctl.dispose(); r.domElement.removeEventListener('webglcontextlost', perdeu); geos.forEach(g => g.dispose()); r.dispose(); r.domElement.remove() }
  }, [cena, de, explodida])
  return falhou ? <><p className="ajuda">O 3D não abriu neste aparelho. Mostrando a perspectiva.</p><Perspectiva cena={cena} de={de} explodida={explodida} rotulo="Perspectiva" /></> : <div ref={alvo} className="tres" role="img" aria-label="Modelo em 3D. Arraste para girar e use dois dedos para aproximar." />
}
