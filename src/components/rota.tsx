import { contaAgua } from '../domain/agua'
import type { Params } from '../domain/templates'
import { trena } from '../domain/util'
type P2 = [number, number]; type P3 = [number, number, number]
const iso = ([x, y, z]: P3): P2 => [(x - y) * .866, (x + y) * .5 - z]
/** Desenho do caminho em corte: a terra fica transparente e o cano aparece. Os trechos guardam a ordem de tamanho, fora de escala. */
export function RotaAgua({ p }: { p: Params }) {
  const c = contaAgua(p); if (!c.ts.length) return null
  const mx = Math.max(...c.ts.map(t => t.l)), pts: P2[] = [[0, 0]]; let a = 0
  for (const t of c.ts) { if (t.v) a += t.v === 'dir' ? 1 : -1; const L = 60 + 130 * (t.l / mx) ** .6, [x, y] = pts[pts.length - 1], d = [[1, 0], [0, 1], [-1, 0], [0, -1]][((a % 4) + 4) % 4]; pts.push([x + d[0] * L, y + d[1] * L]) }
  const F = 46, H = c.chao ? -F : 26 + 26 * Math.min(1, c.alto / 1500), T = c.mesa ? 28 : 36 + 24 * Math.min(1, c.torn / 1500), xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), m = 46, x0 = Math.min(...xs) - 14, x1 = Math.max(...xs) + m, y0 = Math.min(...ys) - m, y1 = Math.max(...ys) + m, fim = pts[pts.length - 1]
  const quad: P3[] = [[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]], par: P3[] = [[-6, y0, 0], [-6, y1, 0], [-6, y1, 84], [-6, y0, 84]]
  const teto: P3[] = [[fim[0] - 38, fim[1] - 38, 96], [fim[0] + 38, fim[1] - 38, 96], [fim[0] + 38, fim[1] + 38, 96], [fim[0] - 38, fim[1] + 38, 96]]
  const todos = [...quad, ...par, ...teto, ...pts.map(([x, y]): P3 => [x, y, -F - 14])].map(iso), W = 360, bx0 = Math.min(...todos.map(q => q[0])), bx1 = Math.max(...todos.map(q => q[0])), by0 = Math.min(...todos.map(q => q[1])), by1 = Math.max(...todos.map(q => q[1])), k = Math.min(1.5, (W - 16) / (bx1 - bx0)), Hh = (by1 - by0) * k + 26, dx = (W - (bx1 - bx0) * k) / 2
  const s = (q: P3): P2 => { const [x, y] = iso(q); return [dx + (x - bx0) * k, 14 + (y - by0) * k] }, d = (q: P3[]) => q.map(s).map(v => v.map(n => n.toFixed(1)).join(',')).join(' ')
  const cano: P3[] = [...(c.chao ? [] : [[0, 0, H] as P3]), ...pts.map(([x, y]): P3 => [x, y, -F]), [...fim, T]], [lx, ly] = s([0, 0, H]), velho: P3[] = p.pos === 'empe' && p.liga !== 'torneira' ? [[-3, 0, H], [-3, 0, 84]] : p.liga === 'ponta' ? [[-3, y0, H], [-3, 0, H]] : [[-3, y0, H], [-3, y1, H]]
  const rot = c.ts.map((t, i) => { const A = pts[i], B = pts[i + 1], [x, y] = s([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 0]); return { t: trena(t.l), x, y } })
  // a pia fica na frente do cano que sobe
  const X0 = fim[0] + 5, X1 = fim[0] + 25, Y0 = fim[1] - 24, Y1 = fim[1] + 24, Z = 40, bica: P3[] = c.mesa ? [[X0 + 3, fim[1], Z], [X0 + 3, fim[1], Z + 17], [X0 + 11, fim[1], Z + 17], [X0 + 11, fim[1], Z + 9]] : [[...fim, T], [X0 + 4, fim[1], T], [X0 + 4, fim[1], T + 6], [X0 + 11, fim[1], T + 6], [X0 + 11, fim[1], T - 2]]
  const Et = ({ x, y, t, cor }: { x: number; y: number; t: string; cor?: string }) => { const w = t.length * 6.9 + 12, X = Math.min(W - w / 2 - 2, Math.max(w / 2 + 2, x)); return <g><rect x={X - w / 2} y={y - 10} width={w} height={20} rx={6} fill="var(--papel)" stroke={cor ?? 'var(--linha-f)'} /><text x={X} y={y + 4.5} textAnchor="middle" fontSize={12.5} fontWeight={600}>{t}</text></g> }
  return <figure className="ag-rota"><svg className="iso" viewBox={`0 0 ${W} ${Hh.toFixed(0)}`} role="img" aria-label={`Caminho do cano: ${c.ts.map(t => trena(t.l)).join(', ')}. Vala de ${trena(c.vala)} de fundo. Ponto de água da pia a ${trena(c.torn)}.`}>
    <polygon points={d(quad)} fill="var(--verde-c)" stroke="var(--linha-f)" />
    <polygon points={d(par)} fill="var(--areia)" stroke="var(--linha-f)" />
    {c.ts.map((_, i) => { const A = pts[i], B = pts[i + 1]; return <g key={i}><polygon points={d([[...A, 0], [...B, 0], [...B, -F - 8], [...A, -F - 8]])} fill="#6B4E38" fillOpacity={.5} /><polygon points={d([[...A, -F + 5], [...B, -F + 5], [...B, -F - 8], [...A, -F - 8]])} fill={c.cama ? '#D6BC8B' : '#4A3527'} fillOpacity={.75} /></g> })}
    {[[-34, -34], [34, -34], [-34, 34], [34, 34]].map(([x, y]) => <polyline key={`${x}${y}`} points={d([[fim[0] + x, fim[1] + y, 0], [fim[0] + x, fim[1] + y, 96]])} stroke="var(--c-novo)" strokeWidth={4} fill="none" />)}
    <polyline points={d(velho)} fill="none" stroke="#5A3524" strokeWidth={7} strokeLinecap="round" />
    <polyline points={d(cano)} fill="none" stroke="var(--papel)" strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" /><polyline points={d(cano)} fill="none" stroke="var(--terra)" strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
    <g stroke="var(--linha-f)"><polygon points={d([[X1, Y0, 0], [X1, Y1, 0], [X1, Y1, Z], [X1, Y0, Z]])} fill="var(--areia)" /><polygon points={d([[X0, Y1, 0], [X1, Y1, 0], [X1, Y1, Z], [X0, Y1, Z]])} fill="var(--papel)" /><polygon points={d([[X0, Y0, Z], [X1, Y0, Z], [X1, Y1, Z], [X0, Y1, Z]])} fill="var(--papel)" /><polygon points={d([[X0 + 5, fim[1] - 11, Z], [X1 - 3, fim[1] - 11, Z], [X1 - 3, fim[1] + 11, Z], [X0 + 5, fim[1] + 11, Z]])} fill="#8C969B" /></g><polyline points={d(bica)} fill="none" stroke="var(--texto)" strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round" /><circle cx={lx} cy={ly} r={6} fill="var(--papel)" stroke="var(--texto)" strokeWidth={2.5} />
    <polygon points={d(teto)} fill="var(--terra)" fillOpacity={.22} stroke="var(--terra)" />
    {rot.map((r, i) => <Et key={i} x={r.x} y={r.y} t={r.t} />)}
  </svg><figcaption>Bolinha: onde liga no cano da casa. A vala tem {trena(c.vala)} de fundo. O ponto de água da pia fica a {trena(c.torn)} do piso. Desenho fora de escala.</figcaption></figure>
}
