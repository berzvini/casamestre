import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { lote, todos, um } from '../src/storage/db'
import { novoProjeto } from '../src/domain/project'
import { lerBackup, FORMATO } from '../src/domain/backup'
import { padroes } from '../src/domain/compiler'
import { modelo } from '../src/domain/templates'

const pj = (nome: string) => novoProjeto({ nome, origem: { tipo: 'modelo', id: 'caixa' }, params: padroes(modelo('caixa')!) })
describe('armazenamento', () => {
  it('grava, lê e apaga', async () => {
    const p = pj('A'); await lote({ gravar: { projects: [p] } })
    expect(await um('projects', p.id)).toEqual(p)
    await lote({ apagar: { projects: [p.id] } }); expect(await um('projects', p.id)).toBeUndefined()
  })
  it('é tudo ou nada: um registro inválido desfaz o lote inteiro', async () => {
    const p = pj('B'), ruim = { ...pj('C'), id: undefined } as never
    await expect(lote({ gravar: { projects: [p, ruim] } })).rejects.toBeTruthy()
    expect((await todos('projects')).some(x => x.id === p.id)).toBe(false)
  })
  it('backup vai e volta sem perda e recusa adulteração', () => {
    const b = { app: 'casamestre', formato: FORMATO, data: new Date().toISOString(), rooms: [], projects: [pj('D')], inventory: [], maintenance: [], solutions: [], photos: [] }
    const r = lerBackup(JSON.stringify(b)); expect(r.ok && r.dados.projects[0]).toEqual(b.projects[0])
    expect(lerBackup('nada').ok).toBe(false)
    expect(lerBackup(JSON.stringify({ ...b, formato: FORMATO + 1 })).ok).toBe(false)
    expect(lerBackup(JSON.stringify({ ...b, photos: [{ id: 'x', nome: '', data: '', w: 1, h: 1, marcas: [], dados: 'data:text/html;base64,AAAA' }] })).ok).toBe(false)
  })
})
