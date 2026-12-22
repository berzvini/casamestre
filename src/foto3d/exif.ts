/** Lente equivalente a 35 mm gravada na foto (JPEG). Só isso é lido; localização e o resto são ignorados. */
export function lente35(b: ArrayBuffer): number | undefined {
  try {
    const v = new DataView(b); if (v.getUint16(0) !== 0xFFD8) return; let p = 2
    while (p + 4 < v.byteLength) {
      const m = v.getUint16(p), n = v.getUint16(p + 2); if ((m & 0xFF00) !== 0xFF00 || m === 0xFFDA) return
      if (m === 0xFFE1 && v.getUint32(p + 4) === 0x45786966) {
        const t = p + 10, le = v.getUint16(t) === 0x4949, u16 = (o: number) => v.getUint16(t + o, le), u32 = (o: number) => v.getUint32(t + o, le)
        const acha = (dir: number, tag: number) => { for (let i = 0, q = u16(dir); i < q; i++) { const o = dir + 2 + i * 12; if (u16(o) === tag) return o + 8 } return 0 }
        const e = acha(u32(4), 0x8769), f = e && acha(u32(e), 0xA405), x = f ? u16(f) : 0; return x >= 8 && x <= 200 ? x : undefined
      }
      p += 2 + n
    }
  } catch { /* foto sem dados da câmera */ } return undefined
}
