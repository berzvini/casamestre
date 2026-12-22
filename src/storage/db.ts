import type { InventoryItem, Maintenance, Photo, Project, Room, Settings, Solution } from '../domain/types'
export interface Tabelas { rooms: Room; projects: Project; inventory: InventoryItem; maintenance: Maintenance; solutions: Solution; settings: Settings; photos: Photo }
export type Tabela = keyof Tabelas
export const TABELAS: Tabela[] = ['rooms', 'projects', 'inventory', 'maintenance', 'solutions', 'settings', 'photos']
const NOME = 'casamestre', VERSAO = 1
/** Migrações em sequência: para evoluir, acrescente um passo e aumente VERSAO. Nunca altere um passo publicado. */
const MIGRA: Record<number, (db: IDBDatabase, tx: IDBTransaction) => void> = {
  1: db => { for (const t of TABELAS) db.createObjectStore(t, { keyPath: 'id' }) }
}
let aberto: Promise<IDBDatabase> | null = null
export function abrir(): Promise<IDBDatabase> {
  return aberto ??= new Promise<IDBDatabase>((ok, erro) => {
    const r = indexedDB.open(NOME, VERSAO)
    r.onupgradeneeded = e => { for (let v = e.oldVersion + 1; v <= VERSAO; v++) MIGRA[v](r.result, r.transaction!) }
    r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); aberto = null }; ok(r.result) }
    r.onerror = () => { aberto = null; erro(r.error) }
    r.onblocked = () => erro(new Error('Feche as outras abas do CasaMestre e tente de novo.'))
  })
}
const fim = (tx: IDBTransaction) => new Promise<void>((ok, erro) => { tx.oncomplete = () => ok(); tx.onerror = () => erro(tx.error); tx.onabort = () => erro(tx.error ?? new Error('Gravação cancelada.')) })
const pedir = <T>(r: IDBRequest<T>) => new Promise<T>((ok, erro) => { r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error) })
export const todos = async <T extends Tabela>(t: T): Promise<Tabelas[T][]> => pedir((await abrir()).transaction(t).objectStore(t).getAll())
export const um = async <T extends Tabela>(t: T, id: string): Promise<Tabelas[T] | undefined> => pedir((await abrir()).transaction(t).objectStore(t).get(id))
export interface Lote { gravar?: { [K in Tabela]?: Tabelas[K][] }; apagar?: { [K in Tabela]?: string[] }; limpar?: Tabela[] }
/** Tudo ou nada: uma única transação. */
export async function lote(l: Lote) {
  const ts = [...new Set([...Object.keys(l.gravar ?? {}), ...Object.keys(l.apagar ?? {}), ...(l.limpar ?? [])])] as Tabela[]
  if (!ts.length) return
  const tx = (await abrir()).transaction(ts, 'readwrite'), f = fim(tx)
  // put() com registro inválido lança na hora, sem abortar: sem isto, o que veio antes seria gravado
  try {
    for (const t of l.limpar ?? []) tx.objectStore(t).clear()
    for (const [t, ids] of Object.entries(l.apagar ?? {})) for (const id of ids!) tx.objectStore(t).delete(id)
    for (const [t, xs] of Object.entries(l.gravar ?? {})) for (const x of xs!) tx.objectStore(t).put(x)
  } catch (e) { tx.abort(); await f.catch(() => {}); throw e }
  await f
}
