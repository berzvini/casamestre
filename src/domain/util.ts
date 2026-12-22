export const uid = () => (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36))
export const agora = () => new Date().toISOString()

/** minúsculas, sem acento, sem pontuação */
export const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9²³]+/g, ' ').trim()

/**
 * Lê número digitado em pt-BR. "1.234,5" → 1234.5; "2,5" → 2.5; "2.5" → 2.5; "1.000" → 1000.
 * Retorna null para vazio ou texto que não é número — nunca zero silencioso.
 */
export function lerNumero(t: string): number | null {
  let s = t.trim().replace(/\s|R\$/g, '')
  if (!s || !/^-?[\d.,]+$/.test(s)) return null
  if (s.includes(',')) {
    if (s.indexOf(',') !== s.lastIndexOf(',')) return null
    s = s.replace(/\./g, '').replace(',', '.')
  } else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '')
  const n = Number(s)
  return Number.isFinite(n) ? n : null
}
export const num = (n: number, casas = 2) => n.toLocaleString('pt-BR', { maximumFractionDigits: casas })
export const reais = (n: number | null | undefined) => n == null ? 'sem cotação' : n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const metros = (mm: number) => `${num(mm / 1000, 3)} m`
export const medida = (mm: number) => mm >= 1000 ? metros(mm) : mm >= 100 ? `${num(mm / 10, 1)} cm` : `${num(mm, 1)} mm`
/** Como se lê na trena: sempre em cm até 1 metro. */
export const trena = (mm: number) => mm >= 1000 ? metros(mm) : `${num(mm / 10, 1)} cm`
export const dataBR = (iso: string) => new Date(iso).toLocaleDateString('pt-BR')
export const hojeISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
export const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
