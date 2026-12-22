import type { Maintenance } from './types'
import { hojeISO } from './util'
export function situacao(m: Maintenance, hoje = hojeISO()): { data: string; dias: number; estado: 'vencido' | 'breve' | 'emdia' } {
  const ult = [...m.feitos].sort().at(-1), b = new Date((ult ?? m.inicio).slice(0, 10) + 'T12:00:00Z')
  if (ult) b.setUTCDate(b.getUTCDate() + m.intervaloDias)
  const data = b.toISOString().slice(0, 10), dias = Math.round((Date.parse(data) - Date.parse(hoje)) / 864e5)
  return { data, dias, estado: dias < 0 ? 'vencido' : dias <= 7 ? 'breve' : 'emdia' }
}
