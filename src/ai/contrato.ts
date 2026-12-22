import { z } from 'zod'
import { avaliar, type Decisao } from '../domain/risk'

/* Contrato do modo IA opcional. NENHUM provedor vem configurado: sem endpoint, o estado é 'nao-configurada'
   e o app usa só regras locais. A chave de API fica no servidor de quem hospedar o endpoint, nunca aqui. */
export type EstadoIA = 'nao-configurada' | 'conectada' | 'erro' | 'offline'
export const zRespostaIA = z.object({
  observacoes: z.array(z.string().max(400)).max(12), incertezas: z.array(z.string().max(400)).max(12), perguntas: z.array(z.string().max(300)).max(6),
  risco: z.enum(['baixo', 'moderado', 'especializado', 'indeterminado']), guias: z.array(z.string()).max(6), parar: z.array(z.string().max(300)).max(8)
}).strict()
export type RespostaIA = z.infer<typeof zRespostaIA>
export interface PedidoIA { texto: string; contexto: { etapa?: string; projeto?: string }; imagem?: { tipo: 'image/jpeg'; base64: string } }
export interface OpcoesIA { endpoint: string; consentimento: boolean; limite: number; usadas: number; timeoutMs?: number; sinal?: AbortSignal; fetch?: typeof fetch }
export type ResultadoIA = { ok: true; resposta: RespostaIA; decisao: Decisao } | { ok: false; estado: EstadoIA; erro: string }

/** Regras locais antes e depois. A IA nunca reduz o risco avaliado aqui, nem cria guia que não existe. */
export async function perguntarIA(p: PedidoIA, o: OpcoesIA, idsValidos: Set<string>): Promise<ResultadoIA> {
  if (!o.endpoint) return { ok: false, estado: 'nao-configurada', erro: 'Nenhuma IA configurada.' }
  if (!o.consentimento) return { ok: false, estado: 'nao-configurada', erro: 'É preciso autorizar o envio antes.' }
  if (o.usadas >= o.limite) return { ok: false, estado: 'erro', erro: 'Limite de pedidos atingido.' }
  const antes = avaliar(p.texto)
  if (antes.bloqueia) return { ok: false, estado: 'erro', erro: `${antes.titulo}. ${antes.orientacao}` }
  const c = new AbortController(), t = setTimeout(() => c.abort(), o.timeoutMs ?? 20000), cancelar = () => c.abort()
  o.sinal?.addEventListener('abort', cancelar)
  try {
    const r = await (o.fetch ?? fetch)(o.endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(p), signal: c.signal })
    if (!r.ok) return { ok: false, estado: 'erro', erro: `O servidor respondeu ${r.status}.` }
    const v = zRespostaIA.safeParse(await r.json())
    if (!v.success) return { ok: false, estado: 'erro', erro: 'A resposta veio fora do formato e foi descartada.' }
    const depois = avaliar([...v.data.observacoes, ...v.data.perguntas].join('. '))
    const bloqueia = depois.bloqueia || v.data.risco === 'especializado' || v.data.risco === 'indeterminado'
    return { ok: true, resposta: { ...v.data, risco: depois.bloqueia ? depois.nivel : v.data.risco, guias: bloqueia ? [] : v.data.guias.filter(g => idsValidos.has(g)) }, decisao: { ...depois, bloqueia } }
  } catch { return { ok: false, estado: c.signal.aborted ? 'erro' : 'offline', erro: c.signal.aborted ? 'O pedido foi cancelado ou demorou demais.' : 'Sem conexão com o servidor.' } }
  finally { clearTimeout(t); o.sinal?.removeEventListener('abort', cancelar) }
}
