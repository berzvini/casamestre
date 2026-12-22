import { z } from 'zod'
import { zMontagem } from '../montagem/tipos'

/* Fonte única de verdade dos dados. Medidas geométricas SEMPRE em milímetros. */

export const zOrigem = z.enum(['usuario', 'calculado', 'foto-ia', 'fabricante', 'pendente'])
export const zVerificacao = z.enum(['confirmada', 'aproximada', 'pendente'])
export type Origem = z.infer<typeof zOrigem>

export const zMeasurement = z.object({
  valor: z.number().positive().max(1_000_000).nullable(),
  origem: zOrigem, verificacao: zVerificacao, data: z.string(), nota: z.string().default('')
})
export type Measurement = z.infer<typeof zMeasurement>

export const KINDS = ['parede', 'pilar', 'porta', 'janela', 'rampa', 'desnivel', 'bancada', 'pia', 'fogao', 'geladeira', 'movel', 'vaso', 'luz', 'peca', 'zona', 'objeto', 'nota'] as const
export type Kind = (typeof KINDS)[number]
export type Layer = 'existente' | 'proposta' | 'observacao'

export const zComponent = z.object({
  id: z.string().min(1), nome: z.string().max(120), kind: z.enum(KINDS),
  x: z.number(), y: z.number(), z: z.number(),
  w: z.number().positive().max(200_000), d: z.number().positive().max(200_000), h: z.number().positive().max(50_000),
  rot: z.number().default(0),
  layer: z.enum(['existente', 'proposta', 'observacao']),
  protegido: z.boolean().default(false),
  nota: z.string().default(''),
  /** eixo → parâmetro do modelo. Redimensionar no desenho altera o parâmetro, nunca só o desenho. */
  bind: z.record(z.string(), z.string()).optional(),
  /** direção em que a peça se afasta na vista explodida */
  explode: z.tuple([z.number(), z.number(), z.number()]).optional()
})
export type Component = z.infer<typeof zComponent>

export const zScene = z.object({ w: z.number().positive(), d: z.number().positive(), h: z.number().positive(), itens: z.array(zComponent).max(400) })
export type Scene = z.infer<typeof zScene>

export const zFact = z.object({
  id: z.string(), tipo: z.enum(['tinta', 'material', 'aparelho', 'garantia', 'instalacao', 'historico', 'nota']),
  titulo: z.string().max(200), valor: z.string().max(4000), origem: zOrigem, verificacao: zVerificacao,
  data: z.string(), fotoId: z.string().optional()
})
export type Fact = z.infer<typeof zFact>

export const zRoom = z.object({
  id: z.string(), nome: z.string().min(1).max(80), tipo: z.string(), andar: z.string().default(''),
  largura: zMeasurement, profundidade: zMeasurement, altura: zMeasurement,
  piso: z.string().default(''), paredes: z.string().default(''), forro: z.string().default(''),
  restricoes: z.string().default(''), naoPodeMudar: z.string().default(''), desconhecido: z.string().default(''),
  /** o lugar de verdade, medido pela pessoa */
  espaco: zMontagem.optional(), capa: z.string().max(400_000).optional(),
  cena: zScene, fatos: z.array(zFact), fotoIds: z.array(z.string()),
  demo: z.boolean().default(false), criadoEm: z.string(), atualizadoEm: z.string()
})
export type Room = z.infer<typeof zRoom>

export const zInventoryItem = z.object({
  id: z.string(), nome: z.string().min(1).max(120), tipo: z.enum(['material', 'ferramenta', 'produto']),
  /** especificação normalizada: só itens com a MESMA spec são compatíveis */
  spec: z.string().default(''), unidade: z.string(), qtd: z.number().min(0),
  condicao: z.enum(['novo', 'bom', 'danificado', 'vencido', 'contaminado', 'desconhecida']),
  /** retalhos de chapa: medidas de cada unidade, em mm */
  larg: z.number().positive().optional(), comp: z.number().positive().optional(),
  validade: z.string().optional(), preco: z.number().min(0).optional(), local: z.string().default(''),
  fotoId: z.string().optional(), demo: z.boolean().default(false), criadoEm: z.string()
})
export type InventoryItem = z.infer<typeof zInventoryItem>

export type Risco = 'baixo' | 'moderado' | 'especializado' | 'indeterminado'

export interface Erro { t: string; evite: string; sinal: string; corrija: string }
export interface Step {
  /** o que costuma dar errado nesta etapa */
  erros?: Erro[]
  id: string; titulo: string; objetivo: string; contexto?: string
  acoes: string[]; ferramentas?: string[]; observar?: string[]; parar?: string[]
  /** explicação alternativa do botão "Não entendi" */
  ajuda?: string; termos?: string[]; espera?: string; min?: number
  alternativa?: string; ilustra?: string; licao?: string
  /** tutoriais ilustrados que ensinam o gesto desta etapa */
  aulas?: string[]
  /** mostra uma figura em cada ação (planos de obra no espaço da pessoa) */
  figuras?: boolean
}
export interface TaskNode extends Step {
  fase: string; depende: string[]; componentes: string[]; materiais: string[]
  /** parâmetros que, se mudarem, exigem reavaliar a etapa */
  params: string[]; risco: Risco; profissional?: boolean
  /** estágio da obra mostrado no 3D nesta etapa: id do módulo → fase */
  fases?: Record<string, number>
}

export interface Piece { nome: string; w: number; h: number; qtd: number; componente?: string }
export interface Requirement {
  id: string; nome: string; spec: string; unidade: string
  /** quantidade a usar, sem perda */
  uso: number; perda: number; formula: string; fase: string
  componentes: string[]; etapas: string[]
  /** embalagem: conteúdo por unidade de compra, quando deduzido dos parâmetros */
  embalagem?: number; embalagemNome?: string
  pecas?: Piece[]; corte?: number; opcional?: boolean; nota?: string
}

export interface Plan {
  modeloId: string; modeloVersao: number; status: 'pronto' | 'preliminar' | 'bloqueado'
  params: Record<string, number | string>
  tarefas: TaskNode[]; requisitos: Requirement[]; propostos: Component[]
  premissas: string[]; limitacoes: string[]; faltando: string[]; conferencia: string[]
  resumo: { rotulo: string; valor: string }[]
  risco: Risco
}

export const zPrice = z.object({
  preco: z.number().min(0), embalagem: z.number().positive().nullable(), larg: z.number().positive().optional(), comp: z.number().positive().optional(),
  data: z.string(), fonte: z.string().default('')
})
export type PriceQuote = z.infer<typeof zPrice>

export const zIssue = z.object({
  id: z.string(), etapaId: z.string(), tipo: z.enum(['duvida', 'erro', 'medida', 'encaixe', 'ferramenta', 'material', 'risco']),
  texto: z.string().max(4000), data: z.string(), estado: z.enum(['aberta', 'resolvida']),
  seguranca: z.boolean(), resolucao: z.string().default(''), fotoId: z.string().optional()
})
export type Issue = z.infer<typeof zIssue>

const zStepState = z.object({
  feita: z.boolean(), checks: z.array(z.number()), feitaEm: z.string().optional(),
  reavaliar: z.string().optional(), profissional: z.string().optional(), fotoIds: z.array(z.string()).default([])
})
export type StepState = z.infer<typeof zStepState>

const zVersion = z.object({
  n: z.number(), data: z.string(), motivo: z.string(), params: z.record(z.string(), z.union([z.number(), z.string()])),
  mudancas: z.array(z.string()), custo: z.number().nullable(), montagem: zMontagem.optional()
})
export type PlanVersion = z.infer<typeof zVersion>

export const zProject = z.object({
  id: z.string(), nome: z.string().min(1).max(120), objetivo: z.string().default(''),
  origem: z.object({ tipo: z.enum(['modelo', 'guia', 'montagem']), id: z.string() }),
  /** projeto feito no Montador: o desenho completo fica aqui */
  montagem: zMontagem.optional(),
  roomId: z.string().optional(), estado: z.enum(['ativo', 'pausado', 'concluido', 'arquivado']),
  params: z.record(z.string(), z.union([z.number(), z.string()])),
  confirmados: z.array(z.string()),
  /** medidas do ambiente no momento do planejamento, para detectar divergência depois */
  ambiente: z.object({ w: z.number(), d: z.number(), h: z.number() }).optional(),
  existente: zScene.optional(),
  posicoes: z.record(z.string(), z.object({ x: z.number(), y: z.number(), rot: z.number() })),
  extras: z.array(zComponent),
  etapas: z.record(z.string(), zStepState), etapaAtual: z.string().optional(),
  versoes: z.array(zVersion),
  precos: z.record(z.string(), zPrice),
  compras: z.record(z.string(), z.object({ qtd: z.number(), pago: z.number().min(0), data: z.string() })),
  reservas: z.array(z.object({ itemId: z.string(), reqId: z.string(), qtd: z.number().positive() })),
  gastos: z.array(z.object({ id: z.string(), descricao: z.string(), valor: z.number(), data: z.string(), tipo: z.enum(['frete', 'mao-de-obra', 'imprevisto', 'outro']), fotoId: z.string().optional() })),
  cotacoes: z.array(z.object({ id: z.string(), fornecedor: z.string(), frete: z.number().min(0).nullable(), condicoes: z.string(), itens: z.record(z.string(), z.number().min(0)), data: z.string() })),
  orcamento: z.number().min(0).nullable(), contingencia: z.number().min(0).max(100),
  problemas: z.array(zIssue),
  diario: z.array(z.object({ id: z.string(), data: z.string(), texto: z.string(), fotoIds: z.array(z.string()), etapaId: z.string().optional() })),
  profissionais: z.array(z.object({ id: z.string(), nome: z.string(), nota: z.string(), data: z.string() })),
  sinais: z.array(z.string()), capa: z.string().optional(), demo: z.boolean().default(false),
  acertoFeito: z.boolean().default(false), criadoEm: z.string(), atualizadoEm: z.string()
})
export type Project = z.infer<typeof zProject>

export const zMaintenance = z.object({
  id: z.string(), titulo: z.string().min(1).max(160), intervaloDias: z.number().int().positive().max(3650),
  fonte: z.string().default(''), roomId: z.string().optional(), guiaId: z.string().optional(),
  inicio: z.string(), feitos: z.array(z.string()), demo: z.boolean().default(false)
})
export type Maintenance = z.infer<typeof zMaintenance>

export const zSolution = z.object({
  id: z.string(), problemaId: z.string(), titulo: z.string(), respostas: z.record(z.string(), z.array(z.string())),
  guiaId: z.string().optional(), resultado: z.enum(['resolveu', 'parcial', 'nao', 'dano']).optional(),
  nota: z.string().default(''), roomId: z.string().optional(), data: z.string(),
  checks: z.record(z.string(), z.array(z.number())).default({})
})
export type Solution = z.infer<typeof zSolution>

const zShape = z.object({
  id: z.string(), tipo: z.enum(['seta', 'regiao', 'ponto', 'medida', 'referencia']),
  x1: z.number(), y1: z.number(), x2: z.number(), y2: z.number(), texto: z.string(), mm: z.number().optional()
})
export type Shape = z.infer<typeof zShape>
export const zPhotoMeta = z.object({ id: z.string(), nome: z.string(), data: z.string(), nota: z.string().default(''), w: z.number(), h: z.number(), marcas: z.array(zShape) })
export type PhotoMeta = z.infer<typeof zPhotoMeta>
export type Photo = PhotoMeta & { blob: Blob }

export const zSettings = z.object({
  id: z.literal('config'), experiencia: z.enum(['nunca', 'iniciante', 'intermediario']), tema: z.enum(['auto', 'claro', 'escuro']),
  texto: z.enum(['normal', 'grande', 'enorme']), contraste: z.boolean(), voz: z.string(), favoritos: z.array(z.string()), vistos: z.array(z.string()),
  licoes: z.record(z.string(), z.string()), conversa: z.array(z.object({ de: z.enum(['eu', 'app']), texto: z.string(), ids: z.array(z.string()).optional(), risco: z.string().optional(), data: z.string() })),
  /** ferramentas: true = tenho, false = não tenho */ tenho: z.record(z.string(), z.boolean()).optional(),
  casaNome: z.string(), ultimoBackup: z.string().optional(), progressoGuia: z.record(z.string(), z.object({ passo: z.number(), checks: z.record(z.string(), z.array(z.number())), feitas: z.array(z.string()) }))
})
export type Settings = z.infer<typeof zSettings>

export interface Source { id: string; titulo: string; orgao: string; url: string; situacao: 'consultada' | 'indicada'; acesso?: string; nota: string }

export interface Guide {
  id: string; versao: number; titulo: string; resumo: string; categoria: string; locais: string[]; tags: string[]
  dificuldade: 1 | 2 | 3; risco: Risco; status: 'publicado' | 'rascunho'; tempo: string
  superficies?: string[]; contra: string[]; antes: string[]; materiais: string[]; ferramentas: string[]
  passos: Step[]; erros: string[]; prevenir?: string; descarte?: string; fontes: string[]; atualizado: string
  /** referência = conteúdo de consulta e preparação, sem execução */
  tipo?: 'guia' | 'referencia'
}
