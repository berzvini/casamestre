import { z } from 'zod'
/* Montagem: um ambiente completo feito de módulos. Medidas em mm. x,y = centro do módulo em planta. rot 0 = costas para o fundo; 90 = direita; 180 = frente; 270 = esquerda. */
export const LADOS = ['fundo', 'dir', 'frente', 'esq'] as const
export type Lado = (typeof LADOS)[number]
export const SLOTS = ['parede', 'destaque', 'piso', 'tampo', 'movel', 'revest', 'metal', 'tecido', 'pilar', 'telha'] as const
export type Slot = (typeof SLOTS)[number]
export type Acab = Record<Slot, string>
export const zMod = z.object({ id: z.string().min(1), t: z.string(), x: z.number(), y: z.number(), rot: z.number(), w: z.number().positive().max(20000).optional(), d: z.number().positive().max(20000).optional(), h: z.number().positive().max(8000).optional(), z: z.number().min(0).max(8000).optional(), ac: z.record(z.string(), z.string()).optional(),
  /** já existe no lugar */ fixo: z.boolean().optional(), /** existe, mas a pessoa vai tirar */ sai: z.boolean().optional(), nome: z.string().max(60).optional(), /** a própria pessoa faz, com lista de corte */ eu: z.boolean().optional(),
  /** o que vai em cima da bancada. x = do canto esquerdo da bancada até o meio da peça, para quem olha de frente */ em: z.array(z.object({ id: z.string().min(1), t: z.string(), x: z.number(), w: z.number().min(100).max(2000), d: z.number().min(100).max(1200) })).max(8).optional(),
  /** paredes que já existem e servem de fundo ou de lateral */ usa: z.object({ fundo: z.boolean().optional(), esq: z.boolean().optional(), dir: z.boolean().optional() }).optional(),
  /** feita sob medida pela pessoa. ap = meio de cada apoio ou divisão do meio, a partir da ponta esquerda; vaos = o que vai em cada vão; sobra = quanto o tampo passa da base; tras = parede de trás */ sob: z.object({ ap: z.array(z.number()).max(20).optional(), vaos: z.array(z.string().max(20)).max(21).optional(), sobra: z.object({ frente: z.number().min(0).max(800).optional(), tras: z.number().min(0).max(800).optional(), esq: z.number().min(0).max(800).optional(), dir: z.number().min(0).max(800).optional() }).optional(), tras: z.boolean().optional() }).optional() })
export type Mod = z.infer<typeof zMod>
export type Item = NonNullable<Mod['em']>[number]
const zMuro = z.object({ h: z.number().min(200).max(2500).optional(), mat: z.string().optional() })
/** Só nos espaços medidos pela pessoa. Presente = o piso, as paredes e a cobertura JÁ existem; a obra é só o que for acrescentado. */
export const zReal = z.object({
  tipo: z.string(), muros: z.object({ fundo: zMuro.optional(), dir: zMuro.optional(), frente: zMuro.optional(), esq: zMuro.optional() }),
  /** degrau entre o lado de fora e o piso */ entrada: z.object({ lado: z.enum(LADOS), h: z.number().min(10).max(1500) }).optional(),
  /** caimento do piso: para que lado desce e quantos mm no total */ caimento: z.object({ lado: z.enum(LADOS), mm: z.number().min(1).max(500) }).optional(),
  /** diagonais medidas no chão */ diag: z.tuple([z.number().positive(), z.number().positive()]).optional(),
  conferidas: z.boolean(), sinais: z.array(z.string()), duvidas: z.array(z.string()),
  /** bloco que será usado, em mm: comprimento, espessura, altura e junta */ bloco: z.object({ c: z.number().min(100).max(600), e: z.number().min(40).max(250), h: z.number().min(40).max(300), j: z.number().min(5).max(25) }).optional(),
  /** medidas reais do que foi comprado. Tampo e revestimento em mm; massa e concreto em litros por saco; barra em mm */
  compras: z.object({ tampo: z.number().min(8).max(120).optional(), revW: z.number().min(20).max(3000).optional(), revH: z.number().min(20).max(3000).optional(), caixa: z.number().min(.05).max(50).optional(), massa: z.number().min(1).max(200).optional(), concreto: z.number().min(1).max(200).optional(), barra: z.number().min(500).max(12000).optional() }).optional(),
  /** jeito mais simples. manter = o que a pessoa não quis simplificar; antes = como cada peça era, para voltar ('' = seguia o padrão) */ simples: z.object({ manter: z.array(z.string().max(20)).max(10), antes: z.array(z.object({ id: z.string().min(1), tampo: z.string().optional(), revest: z.string().optional(), vaos: z.array(z.string().max(20)).max(21).optional() })).max(120) }).optional()
})
export type Real = z.infer<typeof zReal>
export const zMontagem = z.object({
  v: z.literal(1), base: z.enum(['aberto', 'interno', 'externo']), w: z.number().min(800).max(30000), d: z.number().min(800).max(30000), h: z.number().min(1800).max(8000),
  paredes: z.object({ fundo: z.enum(['nao', 'cheia', 'meia']), dir: z.enum(['nao', 'cheia', 'meia']), frente: z.enum(['nao', 'cheia', 'meia']), esq: z.enum(['nao', 'cheia', 'meia']) }),
  destaque: z.enum(['', ...LADOS]), cobertura: z.enum(['nenhuma', 'laje', 'duas', 'quatro', 'uma', 'pergolado', 'sape']), pilares: z.boolean(),
  ac: z.record(z.string(), z.string()), mods: z.array(zMod).max(120), real: zReal.optional()
})
export type Montagem = Omit<z.infer<typeof zMontagem>, 'ac'> & { ac: Acab }
