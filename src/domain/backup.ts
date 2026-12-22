import { z } from 'zod'
import { zInventoryItem, zMaintenance, zPhotoMeta, zProject, zRoom, zSettings, zSolution } from './types'
export const FORMATO = 2
const zFoto = zPhotoMeta.extend({ dados: z.string().regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]*$/) })
export const zBackup = z.object({
  app: z.literal('casamestre'), formato: z.number().int().positive(), data: z.string(),
  rooms: z.array(zRoom), projects: z.array(zProject), inventory: z.array(zInventoryItem), maintenance: z.array(zMaintenance), solutions: z.array(zSolution),
  settings: zSettings.optional(), photos: z.array(zFoto)
})
export type Backup = z.infer<typeof zBackup>
/** Valida antes de tocar em qualquer dado. Erro vem em português e nada é gravado. */
export function lerBackup(texto: string): { ok: true; dados: Backup } | { ok: false; erro: string } {
  let j: unknown
  try { j = JSON.parse(texto) } catch { return { ok: false, erro: 'O arquivo não é um backup válido (não é JSON).' } }
  if (!j || typeof j !== 'object' || (j as { app?: unknown }).app !== 'casamestre') return { ok: false, erro: 'Este arquivo não foi gerado pelo CasaMestre.' }
  if (Number((j as { formato?: unknown }).formato) > FORMATO) return { ok: false, erro: 'O backup é de uma versão mais nova. Atualize o app antes de importar.' }
  const r = zBackup.safeParse(j)
  return r.success ? { ok: true, dados: r.data } : { ok: false, erro: `Dados inválidos em “${r.error.issues[0].path.join(' › ')}”. Nada foi alterado.` }
}
