import { useSyncExternalStore } from 'react'
import type { InventoryItem, Maintenance, Photo, Project, Room, Settings, Solution } from '../domain/types'
import { agora, uid } from '../domain/util'
import { lote, todos, um, type Lote } from '../storage/db'
import { COLS, continua, passoDe, semVolta, type Col, type Passo } from './historico'
import { FORMATO, type Backup } from '../domain/backup'

export interface Estado { pronto: boolean; erro: string | null; rooms: Room[]; projects: Project[]; inventory: InventoryItem[]; maintenance: Maintenance[]; solutions: Solution[]; settings: Settings; avisos: { id: number; texto: string; erro?: boolean; desfazer?: boolean; refazer?: boolean }[]; volta: Passo[]; vai: Passo[]; local: Local | null }
/** Telas com rascunho próprio respondem pelos botões de desfazer enquanto estão abertas. */
export interface Local { volta?: () => void; vai?: () => void }
export const PADRAO: Settings = { id: 'config', experiencia: 'nunca', tema: 'auto', texto: 'normal', contraste: false, voz: '', favoritos: [], vistos: [], licoes: {}, conversa: [], casaNome: 'Minha casa', progressoGuia: {} }
let e: Estado = { pronto: false, erro: null, rooms: [], projects: [], inventory: [], maintenance: [], solutions: [], settings: PADRAO, avisos: [], volta: [], vai: [], local: null }
const ouv = new Set<() => void>(), canal = 'BroadcastChannel' in globalThis ? new BroadcastChannel('casamestre') : null
const por = (p: Partial<Estado>) => { e = { ...e, ...p }; ouv.forEach(f => f()) }
export const estado = () => e
export const useEstado = <T,>(f: (e: Estado) => T): T => useSyncExternalStore(c => { ouv.add(c); return () => ouv.delete(c) }, () => f(e))

export async function carregar() {
  try {
    const [rooms, projects, inventory, maintenance, solutions, s] = await Promise.all([todos('rooms'), todos('projects'), todos('inventory'), todos('maintenance'), todos('solutions'), todos('settings')])
    por({ pronto: true, erro: null, rooms, projects, inventory, maintenance, solutions, settings: { ...PADRAO, ...s[0] } })
  } catch (x) { por({ pronto: true, erro: `Não foi possível abrir os dados deste aparelho. ${x instanceof Error ? x.message : ''} Verifique se o navegador está em modo anônimo ou sem espaço.` }) }
}
// outra aba mudou os dados: o caminho de volta guardado aqui já não vale
canal?.addEventListener('message', () => { por({ volta: [], vai: [] }); void carregar() })

let n = 0
export function avisar(texto: string, op: { erro?: boolean; desfazer?: boolean; refazer?: boolean } = {}) { const id = ++n; por({ avisos: [...e.avisos.filter(a => a.erro && !op.erro).slice(-1), { id, texto, ...op }] }); setTimeout(() => fechar(id), op.desfazer || op.refazer || op.erro ? 8000 : 3500) }
export const fechar = (id: number) => por({ avisos: e.avisos.filter(a => a.id !== id) })

/** Atualiza a tela e grava. Se a gravação falhar, avisa e relê o que está salvo de verdade. */
let fila: Promise<unknown> = Promise.resolve()
const GUARDA = 40
/** Fotos que este passo apaga ou acrescenta também voltam. */
async function comFotos(l: Lote, antes: Lote) {
  for (const id of [...l.apagar?.photos ?? [], ...(l.gravar?.photos ?? []).map(f => f.id)]) { const f = await um('photos', id); if (f) (antes.gravar!.photos ??= []).push(f); else if (l.gravar?.photos?.some(x => x.id === id)) (antes.apagar!.photos ??= []).push(id) }
}
async function gravar(l: Lote, semPasso = false) {
  const p: Partial<Estado> = {}
  let passo: Passo | null = null
  if (l.limpar?.length || (!semPasso && semVolta(l, e))) { p.volta = []; p.vai = [] }
  else if (!semPasso && (passo = passoDe(l, e, Date.now()))) {
    const u = e.volta.at(-1)
    p.volta = continua(u, passo) ? [...e.volta.slice(0, -1), { ...passo, antes: u!.antes }] : [...e.volta.slice(1 - GUARDA), passo]; p.vai = []
    p.avisos = e.avisos.filter(a => !a.desfazer && !a.refazer) // o botão do aviso só vale para a última ação
  }
  for (const c of COLS) {
    const nov = l.gravar?.[c] as { id: string }[] | undefined, del = l.apagar?.[c]
    if (!nov && !del && !l.limpar?.includes(c)) continue
    const m = new Map((l.limpar?.includes(c) ? [] : e[c] as { id: string }[]).map(x => [x.id, x])); nov?.forEach(x => m.set(x.id, x)); del?.forEach(i => m.delete(i)); (p as Record<string, unknown>)[c] = [...m.values()]
  }
  if (l.gravar?.settings) p.settings = l.gravar.settings[0]
  por(p)
  // uma gravação por vez, na ordem em que foram pedidas
  const vez = fila.then(async () => { if (passo && (l.apagar?.photos || l.gravar?.photos)) await comFotos(l, passo.antes); await lote(l) }); fila = vez.catch(() => {})
  try { await vez; canal?.postMessage(1); return true } catch (x) { por({ volta: [], vai: [] }); avisar(x instanceof DOMException && x.name === 'QuotaExceededError' ? 'Sem espaço neste aparelho. Faça um backup e apague fotos antigas.' : 'Não foi possível salvar. Seus dados anteriores continuam guardados.', { erro: true }); await carregar(); return false }
}
async function anda(de: 'volta' | 'vai') {
  const p = e[de].at(-1); if (!p) return false
  const para = de === 'volta' ? 'vai' : 'volta'; por({ [de]: e[de].slice(0, -1), [para]: [...e[para], { ...p, junta: false }], avisos: e.avisos.filter(a => !a.desfazer && !a.refazer) })
  const ok = await gravar(de === 'volta' ? p.antes : p.depois, true)
  if (ok) avisar(`${de === 'volta' ? 'Desfeito' : 'Refeito'}: ${p.nome}.`, de === 'volta' ? { refazer: true } : { desfazer: true }); return ok
}
/** Volta a última ação gravada em qualquer tela. */
export const desfazer = () => anda('volta')
export const refazer = () => anda('vai')
export const usarLocal = (local: Local | null) => por({ local })
export const salvar = <C extends Col>(c: C, ...xs: Estado[C][number][]) => gravar({ gravar: { [c]: xs } })
export const salvarLote = (l: Lote) => gravar(l)
export const config = (p: Partial<Settings>) => gravar({ gravar: { settings: [{ ...e.settings, ...p }] } })
/** Sempre parte da versão mais recente do projeto, para duas ações rápidas não se apagarem. */
export const mudarProjeto = (id: string, f: (p: Project) => Project) => { const p = e.projects.find(x => x.id === id); return p ? salvar('projects', { ...f(p), atualizadoEm: agora() }) : Promise.resolve(false) }
export const mudarAmbiente = (id: string, f: (r: Room) => Room) => { const r = e.rooms.find(x => x.id === id); return r ? salvar('rooms', { ...f(r), atualizadoEm: agora() }) : Promise.resolve(false) }

const fotosDoDesenho = (g?: { ac: Record<string, string>; real?: { muros: Partial<Record<string, { mat?: string }>> }; mods: { ac?: Record<string, string> }[] }) => g ? [...Object.values(g.ac), ...Object.values(g.real?.muros ?? {}).map(m => m?.mat ?? ''), ...g.mods.flatMap(m => Object.values(m.ac ?? {}))].filter(x => x.startsWith('foto:')).map(x => x.slice(5).split('@')[0]) : []
export const fotosDoProjeto = (p: Project) => [...new Set([...fotosDoDesenho(p.montagem), ...p.versoes.flatMap(v => fotosDoDesenho(v.montagem)), ...(p.capa ? [p.capa] : []), ...p.diario.flatMap(d => d.fotoIds), ...Object.values(p.etapas).flatMap(s => s.fotoIds), ...p.problemas.flatMap(i => i.fotoId ?? []), ...p.gastos.flatMap(g => g.fotoId ?? [])])]
export const fotosDoAmbiente = (r: Room) => [...new Set([...r.fotoIds, ...fotosDoDesenho(r.espaco), ...r.fatos.flatMap(f => f.fotoId ?? [])])]
const emUso = (menosP: string[] = [], menosR?: string) => new Set([...e.projects.filter(p => !menosP.includes(p.id)).flatMap(fotosDoProjeto), ...e.rooms.filter(r => r.id !== menosR).flatMap(fotosDoAmbiente), ...e.inventory.flatMap(i => i.fotoId ?? [])])
/** Fotos que nenhum registro usa mais. Conta também o que ainda dá para desfazer e os rascunhos. */
export async function fotosSemUso() {
  const u = emUso(), t = JSON.stringify([e.volta, e.vai]) + Object.keys(localStorage).filter(k => k.startsWith('casamestre:')).map(k => localStorage.getItem(k)).join()
  return (await todos('photos')).filter(f => !u.has(f.id) && !t.includes(f.id))
}
export const apagarFotos = (ids: string[]) => gravar({ apagar: { photos: ids } }, true)
/** Foto usada em outro projeto, cômodo ou item do estoque fica. */
export const apagarProjetos = (ps: Project[]) => { const ids = ps.map(p => p.id), u = emUso(ids); return gravar({ apagar: { projects: ids, photos: [...new Set(ps.flatMap(fotosDoProjeto))].filter(f => !u.has(f)) } }) }
export const apagarAmbiente = (r: Room) => { const u = emUso(undefined, r.id); return gravar({ apagar: { rooms: [r.id], photos: fotosDoAmbiente(r).filter(f => !u.has(f)) }, gravar: { projects: e.projects.filter(p => p.roomId === r.id).map(p => ({ ...p, roomId: undefined })), maintenance: e.maintenance.filter(m => m.roomId === r.id).map(m => ({ ...m, roomId: undefined })) } }) }

/** Redesenha a imagem: reduz o tamanho e descarta metadados como localização. */
export async function novaFoto(f: File): Promise<string | null> {
  try {
    if (!f.type.startsWith('image/')) throw new Error('Escolha um arquivo de imagem.')
    if (f.size > 40e6) throw new Error('A imagem passa de 40 MB.')
    const b = await createImageBitmap(f).catch(() => { throw new Error('Este formato de imagem não abre neste navegador.') }), k = Math.min(1, 1600 / Math.max(b.width, b.height)), w = Math.round(b.width * k), h = Math.round(b.height * k)
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(b, 0, 0, w, h); b.close()
    const blob = await new Promise<Blob | null>(ok => c.toBlob(ok, 'image/jpeg', 0.82)); if (!blob) throw new Error('Não foi possível processar a foto.')
    const p: Photo = { id: uid(), nome: f.name.slice(0, 120), data: agora(), nota: '', w, h, marcas: [], blob }
    return await gravar({ gravar: { photos: [p] } }) ? p.id : null
  } catch (x) { avisar(x instanceof Error ? x.message : 'Falha ao ler a foto.', { erro: true }); return null }
}
export const blobTexto = (b: Blob) => new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result as string); r.onerror = () => no(r.error); r.readAsDataURL(b) })
export async function fotosBase64(ids: string[]) { const o: Record<string, string> = {}; for (const i of ids) { const f = await um('photos', i); if (f) o[i] = await blobTexto(f.blob) } return o }

export async function gerarBackup(soProjeto?: Project): Promise<Backup> {
  const fotos = (await todos('photos')).filter(f => !soProjeto || fotosDoProjeto(soProjeto).includes(f.id)), { conversa: _c, ...s } = e.settings
  return { app: 'casamestre', formato: FORMATO, data: agora(), rooms: soProjeto ? [] : e.rooms, projects: soProjeto ? [{ ...soProjeto, reservas: [], roomId: undefined }] : e.projects, inventory: soProjeto ? [] : e.inventory, maintenance: soProjeto ? [] : e.maintenance, solutions: soProjeto ? [] : e.solutions, settings: soProjeto ? undefined : { ...s, conversa: [] }, photos: await Promise.all(fotos.map(async ({ blob, ...m }) => ({ ...m, dados: await blobTexto(blob) }))) }
}
export async function restaurar(b: Backup, substituir: boolean) {
  const photos: Photo[] = b.photos.map(({ dados, ...m }) => { const [cab, corpo] = dados.split(','), bin = atob(corpo); return { ...m, blob: new Blob([Uint8Array.from(bin, c => c.charCodeAt(0))], { type: cab.slice(5, cab.indexOf(';')) }) } })
  const ok = await gravar({ ...(substituir ? { limpar: ['rooms', 'projects', 'inventory', 'maintenance', 'solutions', 'photos'] } : {}), gravar: { rooms: b.rooms, projects: b.projects, inventory: b.inventory, maintenance: b.maintenance, solutions: b.solutions, photos, ...(substituir && b.settings ? { settings: [b.settings] } : {}) } } as Lote)
  if (ok) await carregar(); return ok
}
export const apagarTudo = async () => { const ok = await gravar({ limpar: ['rooms', 'projects', 'inventory', 'maintenance', 'solutions', 'photos'], gravar: { settings: [PADRAO] } }); if (ok) await carregar(); return ok }

export function baixar(nome: string, conteudo: string | Blob, tipo = 'text/plain') {
  const u = URL.createObjectURL(typeof conteudo === 'string' ? new Blob([conteudo], { type: `${tipo};charset=utf-8` }) : conteudo), a = document.createElement('a')
  a.href = u; a.download = nome.replace(/[^\p{L}\p{N}._ -]/gu, '').slice(0, 80) || 'arquivo'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 30000)
}
/** Abre a folha de compartilhar do Android. Só roda por toque da pessoa. Sem suporte, baixa ou copia. */
export async function compartilhar(titulo: string, d: { texto?: string; arquivo?: File }) {
  try {
    if (d.arquivo && navigator.canShare?.({ files: [d.arquivo] })) return await navigator.share({ title: titulo, files: [d.arquivo] })
    if (d.arquivo) return baixar(d.arquivo.name, d.arquivo)
    if (navigator.share) return await navigator.share({ title: titulo, text: d.texto })
    await navigator.clipboard.writeText(d.texto ?? ''); avisar('Texto copiado.')
  } catch (x) { if (!(x instanceof DOMException && x.name === 'AbortError')) avisar('Não foi possível compartilhar.', { erro: true }) }
}
