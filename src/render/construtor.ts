import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { ehVeio, material } from './texturas'
const K = .001
type V3 = [number, number, number]
/** Junta peças por material para desenhar rápido no celular. Medidas em mm; y para cima; +z é a frente. */
export class Obra {
  private g = new Map<string, T.BufferGeometry[]>()
  luzes: { x: number; y: number; z: number; f: number }[] = []
  geo(mat: string, g: T.BufferGeometry, p: V3 = [0, 0, 0], rot?: V3, longo?: V3) {
    const q = g.index ? g.toNonIndexed() : g; if (q !== g) g.dispose(); const P = q.attributes.position as T.BufferAttribute, N = q.attributes.normal as T.BufferAttribute, uv = new Float32Array(P.count * 2)
    let eixo = -1; if (ehVeio(mat)) { q.computeBoundingBox(); const s = new T.Vector3(); q.boundingBox!.getSize(s); const L = longo ?? [s.x, s.y, s.z]; eixo = L[0] >= L[1] && L[0] >= L[2] ? 0 : L[1] >= L[2] ? 1 : 2 }
    for (let i = 0; i < P.count; i += 3) { let nx = 0, ny = 0, nz = 0; for (let k = 0; k < 3; k++) { nx += Math.abs(N.getX(i + k)); ny += Math.abs(N.getY(i + k)); nz += Math.abs(N.getZ(i + k)) }
      const e = nx >= ny && nx >= nz ? 0 : ny >= nz ? 1 : 2; for (let k = i; k < i + 3; k++) { const c = [P.getX(k) + p[0] * K, P.getY(k) + p[1] * K, P.getZ(k) + p[2] * K]; let a = e === 0 ? 2 : 0, b = e === 1 ? 2 : 1; if (eixo >= 0 && a === eixo) [a, b] = [b, a]; uv[k * 2] = c[a]; uv[k * 2 + 1] = c[b] } }
    q.setAttribute('uv', new T.BufferAttribute(uv, 2)); for (const n of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(n)) q.deleteAttribute(n)
    if (rot) q.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot))); q.translate(p[0] * K, p[1] * K, p[2] * K); const l = this.g.get(mat); if (l) l.push(q); else this.g.set(mat, [q])
  }
  /** caixa: centro em x e z, base em y */
  cx(mat: string, x: number, y: number, z: number, w: number, h: number, d: number, r = 0, rot?: V3) { if (w <= 0 || h <= 0 || d <= 0) return; const q = Math.min(r, w / 2.05, h / 2.05, d / 2.05); this.geo(mat, q > 0 ? new RoundedBoxGeometry(w * K, h * K, d * K, r > 25 ? 3 : 1, q * K) : new T.BoxGeometry(w * K, h * K, d * K), [x, y + h / 2, z], rot) }
  /** cilindro em pé: base em y */
  cl(mat: string, x: number, y: number, z: number, r: number, h: number, r2 = r, seg = 20, rot?: V3) { this.geo(mat, new T.CylinderGeometry(r2 * K, r * K, h * K, seg), [x, y + h / 2, z], rot) }
  es(mat: string, x: number, y: number, z: number, r: number, sy = 1, sx = 1, sz = 1) { const g = new T.SphereGeometry(r * K, 18, 12); g.scale(sx, sy, sz); this.geo(mat, g, [x, y, z]) }
  /** tubo passando pelos pontos */
  tb(mat: string, pts: V3[], r: number, curvo = true) { const v = pts.map(p => new T.Vector3(p[0] * K, p[1] * K, p[2] * K)); const c = curvo ? new T.CatmullRomCurve3(v) : new T.CurvePath<T.Vector3>(); if (!curvo) for (let i = 1; i < v.length; i++) (c as T.CurvePath<T.Vector3>).add(new T.LineCurve3(v[i - 1], v[i])); this.geo(mat, new T.TubeGeometry(c as T.Curve<T.Vector3>, Math.max(2, (pts.length - 1) * (curvo ? 7 : 1)), r * K, 8), [0, 0, 0]) }
  /** perfil girado (vasos, cúpulas) */
  tr(mat: string, x: number, y: number, z: number, perfil: [number, number][], seg = 24) { this.geo(mat, new T.LatheGeometry(perfil.map(p => new T.Vector2(p[0] * K, p[1] * K)), seg), [x, y, z]) }
  /** folha curva */
  fo(mat: string, x: number, y: number, z: number, comp: number, larg: number, giro: number, abre: number, cai: number, n = 5) {
    const v: number[] = [], ix: number[] = []; for (let i = 0; i <= n; i++) { const t = i / n, l = larg / 2 * Math.sin(Math.PI * Math.min(1, t * .92 + .06)), a = abre + cai * t, r = comp * t * Math.sin(abre + cai * t * .5), h = comp * t * Math.cos(abre + cai * t * .5); void a; for (const s of [-1, 0, 1]) v.push(l * s * K, (h + (s ? l * .18 : 0)) * K, r * K) } for (let i = 0; i < n; i++) for (let s = 0; s < 2; s++) { const a = i * 3 + s; ix.push(a, a + 3, a + 1, a + 1, a + 3, a + 4) }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); g.rotateY(giro); this.geo(mat, g, [x, y, z])
  }
  luz(x: number, y: number, z: number, f = 1) { this.luzes.push({ x, y, z, f }) }
  fim(): T.Group { const G = new T.Group(); for (const [m, l] of this.g) { const g = l.length > 1 ? mergeGeometries(l) : l[0]; if (l.length > 1) l.forEach(x => x.dispose()); const o = new T.Mesh(g, material(m)), t = material(m).transparent; o.castShadow = !t && m !== '@luz'; o.receiveShadow = !t; if (t) o.renderOrder = 2; G.add(o) } this.g.clear(); return G }
}
