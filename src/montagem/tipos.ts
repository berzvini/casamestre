import { z } from 'zod'
/* Montagem: um ambiente completo feito de módulos. Medidas em mm. x,y = centro do módulo em planta. rot 0 = costas para o fundo; 90 = direita; 180 = frente; 270 = esquerda. */
export const LADOS = ['fundo', 'dir', 'frente', 'esq'] as const
export type Lado = (typeof LADOS)[number]
export const SLOTS = ['parede', 'destaque', 'piso', 'tampo', 'movel', 'revest', 'metal', 'tecido', 'pilar', 'telha'] as const
export type Slot = (typeof SLOTS)[number]
export type Acab = Record<Slot, string>
export const zMod = z.object({ id: z.string().min(1), t: z.string(), x: z.number(), y: z.number(), rot: z.number(), w: z.number().positive().max(20000).optional(), d: z.number().positive().max(20000).optional(), h: z.number().positive().max(8000).optional(), z: z.number().min(0).max(8000).optional(), ac: z.record(z.string(), z.string()).optional() })
export type Mod = z.infer<typeof zMod>
export const zMontagem = z.object({
  v: z.literal(1), base: z.enum(['aberto', 'interno', 'externo']), w: z.number().min(800).max(30000), d: z.number().min(800).max(30000), h: z.number().min(1800).max(8000),
  paredes: z.object({ fundo: z.enum(['nao', 'cheia', 'meia']), dir: z.enum(['nao', 'cheia', 'meia']), frente: z.enum(['nao', 'cheia', 'meia']), esq: z.enum(['nao', 'cheia', 'meia']) }),
  destaque: z.enum(['', ...LADOS]), cobertura: z.enum(['nenhuma', 'laje', 'duas', 'quatro', 'uma', 'pergolado', 'sape']), pilares: z.boolean(),
  ac: z.record(z.string(), z.string()), mods: z.array(zMod).max(120)
})
export type Montagem = Omit<z.infer<typeof zMontagem>, 'ac'> & { ac: Acab }
