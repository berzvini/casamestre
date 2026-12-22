import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { todos } from '../src/storage/db'
import { novoProjeto } from '../src/domain/project'
import { padroes } from '../src/domain/compiler'
import { modelo } from '../src/domain/templates'
import { apagarProjetos, apagarTudo, carregar, config, desfazer, estado, mudarProjeto, refazer, salvar, salvarLote } from '../src/app/store'
import type { Issue, Photo } from '../src/domain/types'

const pj = (nome: string) => novoProjeto({ nome, origem: { tipo: 'modelo', id: 'caixa' }, params: padroes(modelo('caixa')!) })
const foto = (id: string): Photo => ({ id, nome: 'f', data: '2026-01-01', nota: '', w: 1, h: 1, marcas: [], blob: new Blob(['x']) })
const disco = async () => (await todos('projects')).sort((a, b) => a.nome.localeCompare(b.nome))
const nome = () => estado().volta.at(-1)?.nome
beforeEach(async () => { vi.useRealTimers(); await carregar(); await apagarTudo() })

describe('desfazer geral', () => {
  it('desfaz e refaz criar, mudar e excluir, na tela e no aparelho', async () => {
    const p = pj('A'); await salvar('projects', p); expect(nome()).toBe('criar projeto “A”')
    await mudarProjeto(p.id, x => ({ ...x, estado: 'pausado' })); expect(nome()).toBe('pausar o projeto')
    await apagarProjetos([estado().projects[0]]); expect(await disco()).toEqual([])
    await desfazer(); expect((await disco())[0].estado).toBe('pausado')
    await desfazer(); expect((await disco())[0]).toEqual(p); expect(estado().projects[0]).toEqual(p)
    await desfazer(); expect(await disco()).toEqual([]); expect(await desfazer()).toBe(false)
    await refazer(); await refazer(); await refazer(); expect(await disco()).toEqual([]); expect(estado().vai).toEqual([])
    await desfazer(); expect((await disco())[0].estado).toBe('pausado')
  })
  it('foto apagada junto volta junto, e sai de novo ao refazer', async () => {
    await salvarLote({ gravar: { photos: [foto('f1')] } }); expect(estado().volta).toEqual([])
    const p = { ...pj('A'), diario: [{ id: 'd', data: '2026-01-01', texto: 'x', fotoIds: ['f1'] }] }; await salvar('projects', p)
    await apagarProjetos([p]); expect(await todos('photos')).toEqual([])
    await desfazer(); expect((await todos('photos')).map(f => f.id)).toEqual(['f1']); await refazer(); expect(await todos('photos')).toEqual([])
  })
  it('foto importada junto com os registros sai ao desfazer', async () => {
    await salvarLote({ gravar: { projects: [pj('A')], photos: [foto('f2')] } }); await desfazer(); expect(await todos('photos')).toEqual([])
    await refazer(); expect((await todos('photos')).length).toBe(1)
  })
  it('desfazer logo em seguida, sem esperar gravar, não embaralha', async () => {
    const p = pj('A'); await salvar('projects', p); void apagarProjetos([p]); void desfazer(); void mudarProjeto(p.id, x => ({ ...x, nome: 'B' })); await desfazer()
    expect(await disco()).toEqual([p]); expect(estado().projects).toEqual([p])
  })
  it('letras seguidas são uma ação; cliques são separados; campo largado abre outra', async () => {
    const p = pj('A'); await salvar('projects', p); for (const n of ['Ab', 'Abc', 'Abcd']) await mudarProjeto(p.id, x => ({ ...x, nome: n }))
    expect(estado().volta.length).toBe(2); await desfazer(); expect(estado().projects[0].nome).toBe('A')
    await mudarProjeto(p.id, x => ({ ...x, compras: { a: {} as never } })); await mudarProjeto(p.id, x => ({ ...x, compras: { a: {} as never, b: {} as never } })); expect(estado().volta.length).toBe(3); expect(nome()).toBe('compra marcada')
    await mudarProjeto(p.id, x => ({ ...x, nome: 'Z' })); vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 9000); await mudarProjeto(p.id, x => ({ ...x, nome: 'Zz' })); vi.restoreAllMocks(); expect(estado().volta.length).toBe(5)
  })
  it('ação nova apaga o refazer; ajuste do app não entra; apagar tudo zera; no máximo 40', async () => {
    const p = pj('A'); await salvar('projects', p); await mudarProjeto(p.id, x => ({ ...x, estado: 'pausado' })); await desfazer(); expect(estado().vai.length).toBe(1)
    await config({ tema: 'escuro' }); expect(estado().vai.length).toBe(1); await mudarProjeto(p.id, x => ({ ...x, estado: 'arquivado' })); expect(estado().vai).toEqual([])
    for (let i = 0; i < 50; i++) await mudarProjeto(p.id, x => ({ ...x, estado: i % 2 ? 'ativo' : 'pausado' })); expect(estado().volta.length).toBe(40)
    await apagarTudo(); expect(estado().volta).toEqual([]); expect(await desfazer()).toBe(false)
  })
  it('problema de segurança registrado não some pelo desfazer', async () => {
    const p = pj('A'); await salvar('projects', p); const i: Issue = { id: 'i', etapaId: 'x', tipo: 'risco', texto: 'faísca', data: '2026-01-01', estado: 'aberta', seguranca: true, resolucao: '' }
    await mudarProjeto(p.id, x => ({ ...x, problemas: [i] })); expect(await desfazer()).toBe(false); expect((await disco())[0].problemas.length).toBe(1)
  })
  it('gravação que falha não deixa caminho de volta falso', async () => {
    const p = pj('A'); await salvar('projects', p); expect(await salvar('projects', { ...pj('B'), id: undefined } as never)).toBe(false)
    expect(estado().volta).toEqual([]); expect(estado().projects.map(x => x.nome)).toEqual(['A'])
  })
})
