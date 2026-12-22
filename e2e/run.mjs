// Testes ponta a ponta no build de produção (dist/). Uso: npm run build && npm run e2e
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { join, extname } from 'node:path'
import { execSync } from 'node:child_process'
let pw; try { pw = createRequire(import.meta.url)('playwright') } catch { pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright') }
const TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' }
const sub = '/casamestre/' // mesma situação do GitHub Pages
const srv = createServer(async (q, r) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (!p.startsWith(sub)) { r.writeHead(404).end(); return } try { const f = p.slice(sub.length) || 'index.html', b = await readFile(join('dist', f)); r.writeHead(200, { 'content-type': TIPO[extname(f)] ?? 'application/octet-stream' }).end(b) } catch { r.writeHead(404).end() } })
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const URL0 = `http://127.0.0.1:${srv.address().port}${sub}`
const fotos = process.env.FOTOS ?? 'e2e/telas'; await mkdir(fotos, { recursive: true })
const nav = await pw.chromium.launch(); const res = [], erros = [], fila = [], so = process.argv[2]
const abre = ctxs => async (o = {}) => { const c = await nav.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR', hasTouch: true, serviceWorkers: 'block', ...o }); ctxs.push(c); const p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error') erros.push(m.text().slice(0, 400)) }); await p.goto(URL0); await p.waitForSelector('main h1'); return p }
const ir = async (p, r) => { await p.evaluate(x => { location.hash = x }, r); await p.waitForTimeout(150) }
const T = async (nome, f) => { if (so && !nome.includes(so)) return; const t = Date.now(), ctxs = []; let bom = true; try { await f(abre(ctxs)); res.push([nome, true, Date.now() - t]); console.log('ok   ', nome) } catch (e) { bom = false; res.push([nome, false, Date.now() - t, e.message.split('\n').slice(0, 4).join(' ')]); console.log('FALHA', nome, '\n     ', e.message.split('\n').slice(0, 5).join('\n      ')) } finally { for (const c of ctxs) { if (!bom) await c.pages()[0]?.screenshot({ path: `${fotos}/falha-${nome.replace(/\W+/g, '').slice(0, 14)}.png` }).catch(() => {}); await c.close() } } }
const ok = (c, m) => { if (!c) throw new Error(m) }
const b = (p, n, e = false) => p.getByRole('button', { name: n, exact: e }).first()
const confere = async p => { const l = p.locator('.param .marca:not(.on)'); while (await l.count()) await l.first().click() }
const png = await readFile('public/icon-192.png')
const dados = p => p.evaluate(() => new Promise((s, n) => { const r = indexedDB.open('casamestre'); r.onerror = () => n(r.error); r.onsuccess = () => { const d = r.result, o = {}, t = d.transaction([...d.objectStoreNames]); let k = d.objectStoreNames.length; for (const x of d.objectStoreNames) t.objectStore(x).getAll().onsuccess = e => { o[x] = e.target.result; if (!--k) { d.close(); s(o) } } } }))

fila.push(() => T('Jornada 1: quiosque de 4 × 3 m, do cômodo ao plano, mudança de medida e recarga', async novo => {
  const p = await novo(); await ir(p, '/ambiente/novo')
  await p.getByLabel('Que lugar é?').selectOption('quiosque'); await p.getByLabel('Nome', { exact: true }).fill('Quiosque')
  await p.getByLabel('Largura', { exact: true }).fill('4'); await p.getByLabel('Profundidade', { exact: true }).fill('3'); await p.getByLabel('Altura', { exact: true }).fill('2,6')
  for (const c of await p.getByText('Medi com trena, duas vezes').all()) await c.click()
  await b(p, 'Salvar cômodo').click(); await p.getByRole('heading', { name: 'Quiosque', level: 1 }).waitFor()
  const id = (await dados(p)).rooms[0]; ok(id.altura.valor === 2600 && id.altura.verificacao === 'confirmada', 'altura decimal')
  // croqui: item protegido
  await b(p, 'Desenhar o que existe').click(); await b(p, 'Adicionar').click(); await b(p, 'Pilar', true).click(); await p.getByText('Proteger: nenhum projeto pode mudar').click(); await p.waitForTimeout(200)
  ok((await dados(p)).rooms[0].cena.itens[0].protegido, 'pilar protegido')
  await ir(p, `/novo/modelo/quiosque?ambiente=${id.id}`); await p.getByLabel('Nome do projeto').fill('Meu quiosque'); await b(p, 'Continuar').click()
  ok(await p.getByLabel('Largura do ambiente', { exact: true }).inputValue() === '4', 'medida herdada do cômodo')
  await p.getByLabel('Portas e janelas (área total)').fill('18'); await p.getByLabel('Rendimento da tinta', { exact: true }).fill('10')
  await confere(p)
  await b(p, 'Continuar').click(); await b(p, 'Criar projeto').click(); await p.getByRole('heading', { name: 'Meu quiosque', level: 1 }).waitFor()
  ok(!(await p.getByText('Falta informar ou confirmar').count()), 'plano completo')
  await p.screenshot({ path: `${fotos}/j1-visao.png`, fullPage: true })
  await b(p, 'Estou pronto').click(); await p.getByRole('heading', { name: 'Conferir as medidas' }).waitFor(); await b(p, 'Concluí esta etapa').click(); await p.waitForTimeout(400)
  const pj = (await dados(p)).projects[0]; ok(pj.etapas.medir.feita, 'etapa marcada')
  await ir(p, `/projeto/${pj.id}`); await b(p, 'Medidas', true).click(); await p.getByRole('dialog').getByLabel('Largura do ambiente', { exact: true }).fill('4,5'); await p.getByRole('dialog').locator('.param').filter({ hasText: 'Largura do ambiente' }).locator('.marca').click()
  await p.getByRole('dialog').getByRole('button', { name: 'Ver o que muda' }).click(); await p.getByText('Você já fez, mas precisa rever').waitFor(); await p.screenshot({ path: `${fotos}/j1-diff.png` }); await b(p, 'Aplicar').click(); await p.waitForTimeout(300)
  await p.reload(); await p.getByRole('heading', { name: 'Meu quiosque', level: 1 }).waitFor()
  const d = (await dados(p)).projects[0]; ok(d.versoes.length === 2 && d.params.largura === 4500 && d.etapas.medir.reavaliar, 'versão, medida e reavaliação persistem')
  // arrastar no croqui e desfazer
  await ir(p, `/projeto/${pj.id}/visualizar`); await b(p, 'Editar croqui').click(); const g = p.locator('.tela g.move').first(), bx = await g.boundingBox(); await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.mouse.down(); await p.mouse.move(bx.x + bx.width / 2 + 30, bx.y + bx.height / 2 + 60, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(200)
  ok(Object.keys((await dados(p)).projects[0].posicoes).length === 1, 'posição salva'); await p.screenshot({ path: `${fotos}/j1-croqui.png` }); await b(p, 'Desfazer').click(); await p.waitForTimeout(200); ok(Object.keys((await dados(p)).projects[0].posicoes).length === 0, 'desfazer')
}))
fila.push(() => T('Jornada 2: mancha de café no sofá, com química perigosa bloqueada e resultado registrado', async novo => {
  const p = await novo(); await p.getByRole('searchbox').fill('derrubei café no sofá'); await b(p, 'Buscar').click(); await p.locator('a[href*="/resolver/"]').first().click()
  await b(p, 'Sofá, tapete ou tecido').click(); await b(p, 'Pode usar água').click(); await b(p, 'Acabou de acontecer').click()
  await b(p, 'Água sanitária').click(); await b(p, 'Vinagre').click(); await p.getByText('Pare: produtos podem ter reagido').waitFor(); ok(!(await p.locator('.result .bt.terra').count()), 'sem recomendação'); await p.screenshot({ path: `${fotos}/j2-pare.png` })
  await b(p, 'Responder de novo').click(); await b(p, 'Sofá, tapete ou tecido').click(); await b(p, 'Pode usar água').click(); await b(p, 'Acabou de acontecer').click(); await b(p, 'Nenhum, ou só água').click(); await b(p, 'Continuar').click(); await p.screenshot({ path: `${fotos}/j2-res.png` })
  await p.locator('.result .bt.terra').click(); await b(p, 'Começar passo a passo').click(); const n = Number((await p.locator('.player-t p').innerText()).split(' ').at(-1))
  await p.screenshot({ path: `${fotos}/j2-etapa.png` }); await b(p, 'Não entendi').click(); await p.getByRole('dialog').waitFor(); await b(p, 'Entendi', true).click()
  for (let i = 0; i < n; i++) { await b(p, 'Concluí esta etapa').click(); await p.waitForTimeout(120) }
  await b(p, 'Finalizar').click(); await ir(p, '/solucoes'); await b(p, 'Resolveu', true).click(); await p.waitForTimeout(150); await p.reload(); ok((await dados(p)).solutions[0].resultado === 'resolveu', 'resultado salvo')
}))
fila.push(() => T('Jornada 3: sobras viram caixa, com reserva, plano de corte e baixa no estoque', async novo => {
  const p = await novo(); await ir(p, '/estoque'); await b(p, 'Item', true).click(); await p.getByLabel('É algum destes?').selectOption('mdf-15'); await p.getByLabel('Largura do pedaço', { exact: true }).fill('60'); await p.getByLabel('Comprimento do pedaço', { exact: true }).fill('100'); await b(p, 'Salvar', true).click(); await p.waitForTimeout(200)
  await ir(p, '/novo/modelo/caixa'); await b(p, 'Continuar').click(); await p.getByLabel('Material', { exact: true }).selectOption('mdf-15'); await confere(p); await b(p, 'Continuar').click(); await p.screenshot({ path: `${fotos}/j3-conferir.png` }); await b(p, 'Criar projeto').click(); await p.getByRole('navigation', { name: 'Partes do projeto' }).waitFor()
  const id = (await dados(p)).projects[0].id; await ir(p, `/projeto/${id}/materiais`); await p.getByRole('button', { name: /Chapa de MDF 15 mm/ }).click(); await b(p, 'Usar do estoque').click(); await b(p, 'Reservar', true).click(); await p.waitForTimeout(250)
  let d = await dados(p); ok(d.projects[0].reservas.length === 1, 'reserva'); await p.getByText('Coberto pelo seu estoque').waitFor(); await p.screenshot({ path: `${fotos}/j3-corte.png`, fullPage: true })
  // cola: preço decimal
  await p.getByRole('button', { name: /Cola para madeira/ }).click(); await b(p, 'Pôr preço').click(); await p.getByLabel('Preço da embalagem').fill('18,90'); const e = p.getByLabel('Quanto vem na embalagem'); if (!(await e.inputValue())) await e.fill('1'); await b(p, 'Salvar preço').click(); await p.waitForTimeout(150); ok(Object.values((await dados(p)).projects[0].precos)[0].preco === 18.9, 'preço decimal')
  await ir(p, `/projeto/${id}/executar`); let k = 0
  for (; k < 30; k++) { await ir(p, `/projeto/${id}`); if (await b(p, 'Encerrar projeto').count()) break; await p.locator('.agora .bt').first().click(); await p.locator('.player').waitFor(); if (k === 4) await p.screenshot({ path: `${fotos}/j3-etapa.png`, fullPage: true }); if (await p.getByLabel('Nome, contato e data').count()) { await p.getByLabel('Nome, contato e data').fill('Marcenaria teste'); await b(p, 'Salvar registro').click(); await p.waitForTimeout(80) } await b(p, 'Concluí esta etapa').click(); await p.waitForTimeout(120) }
  await b(p, 'Encerrar projeto').click(); await p.waitForTimeout(250); d = await dados(p); ok(d.projects[0].estado === 'concluido' && d.inventory[0].qtd === 0, 'baixa no estoque')
}))
fila.push(() => T('SOS: problema de segurança trava a etapa até registro de avaliação', async novo => {
  const p = await novo(); await b(p, 'Abrir casa de exemplo').click(); await p.locator('.agora').waitFor(); await p.locator('.agora .bt').first().click(); await b(p, 'Algo deu errado').click(); await b(p, 'Parece perigoso').click(); await p.getByLabel('Conte o que houve').fill('saiu faísca da tomada'); await b(p, 'Ver o que fazer').click(); await b(p, 'Procurar um profissional').waitFor(); await p.getByRole('dialog').getByRole('button', { name: 'Fechar' }).click(); ok(await b(p, 'Concluí esta etapa').isDisabled(), 'travada'); await b(p, 'Já foi avaliado').click(); ok(await b(p, 'Registrar', true).isDisabled(), 'exige texto'); await p.getByLabel('Nome, data e o que concluiu').fill('Eletricista avaliou em 01/01'); await b(p, 'Registrar', true).click(); await p.waitForTimeout(200); ok(!(await b(p, 'Concluí esta etapa').isDisabled()), 'destravada')
}))
fila.push(() => T('Guardião: gás e estrutura não recebem instrução de execução', async novo => {
  const p = await novo(); for (const t of ['estou sentindo cheiro de gás na cozinha', 'quero derrubar uma parede', 'trocar o disjuntor do chuveiro']) { await ir(p, `/explorar?q=${encodeURIComponent(t)}`); await p.locator('.risco').waitFor(); for (const h of await p.locator('.res').evaluateAll(x => x.map(a => a.getAttribute('href')))) ok(!/\/fazer|#\/guia\/.*fazer/.test(h), h); await ir(p, `/criar?q=${encodeURIComponent(t)}`); await p.locator('.risco').waitFor() }
}))
fila.push(() => T('Fotos: anexar, anotar com referência e medir aproximado', async novo => {
  const p = await novo(); await b(p, 'Abrir casa de exemplo').click(); await p.waitForTimeout(400); const r = (await dados(p)).rooms[0].id; await ir(p, `/ambiente/${r}`); await p.locator('input[aria-label=Galeria]').setInputFiles({ name: 'x.png', mimeType: 'image/png', buffer: png }); await p.locator('a.foto img').waitFor(); await p.locator('a.foto').click(); const s = p.locator('.anota'); await s.waitFor(); const x = await s.boundingBox(), arr = async (a, c, d, e) => { await p.mouse.move(x.x + x.width * a, x.y + x.height * c); await p.mouse.down(); await p.mouse.move(x.x + x.width * d, x.y + x.height * e, { steps: 4 }); await p.mouse.up() }
  await b(p, 'Referência', true).click(); await arr(.1, .2, .5, .2); await p.getByLabel('Tamanho real', { exact: true }).fill('29,7'); await b(p, 'Pronto', true).click(); await b(p, 'Medir', true).click(); await arr(.1, .6, .9, .6); await p.getByText(/≈ 59,\d cm/).waitFor(); await p.getByText('Medida aproximada').waitFor(); await b(p, 'Salvar', true).click(); await p.waitForTimeout(200); ok((await dados(p)).photos[0].marcas.length === 2, 'marcas salvas')
}))
fila.push(() => T('Backup: exportar, recusar arquivo inválido, apagar tudo e restaurar', async novo => {
  const p = await novo(); await b(p, 'Abrir casa de exemplo').click(); await p.waitForTimeout(400); const a = await dados(p); await ir(p, '/config'); const [d] = await Promise.all([p.waitForEvent('download'), b(p, 'Baixar backup').click()]), f = await readFile(await d.path()), up = x => p.locator('input[aria-label="Arquivo de backup"]').setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(x) })
  await up('{"app":"outro"}'); await p.getByText('Não foi importado').waitFor(); ok((await dados(p)).projects.length === a.projects.length, 'inválido não altera'); await b(p, 'Apagar tudo').click(); await p.getByRole('dialog').getByRole('button', { name: 'Apagar tudo' }).click(); await p.waitForTimeout(300); ok(!(await dados(p)).projects.length, 'apagou'); await ir(p, '/config'); await up(f); await b(p, 'Juntar com').click(); await p.waitForTimeout(300); const c = await dados(p); ok(c.projects.length === a.projects.length && c.rooms.length === a.rooms.length, 'restaurou')
}))
fila.push(() => T('Busca na casa: “qual foi a tinta da sala?”', async novo => { const p = await novo(); await b(p, 'Abrir casa de exemplo').click(); await p.waitForTimeout(400); await ir(p, '/assistente'); await p.getByLabel('Sua pergunta').fill('Qual foi a tinta da sala?'); await b(p, 'Enviar', true).click(); await p.getByText(/Você registrou: Tinta das paredes.*Areia clara/).waitFor(); await p.screenshot({ path: `${fotos}/assistente.png` }) }))
fila.push(() => T('Calculadora: vírgula, tinta por demão, erro explicado', async novo => { const p = await novo(); await ir(p, '/calculadora/tinta'); await p.getByLabel('Soma das paredes', { exact: true }).fill('10'); await p.getByLabel('Altura', { exact: true }).fill('2,5'); await p.getByLabel('Rendimento no rótulo').fill('10'); await p.getByLabel('Litros por lata').fill('3,6'); ok(/2$/.test((await p.locator('.saida-c > strong').innerText())), 'latas'); await p.getByLabel('Altura', { exact: true }).fill('2x'); await p.getByText('Use só números').waitFor() }))
fila.push(() => T('Offline: depois da primeira visita, abre e funciona sem rede', async novo => {
  const p = await novo({ serviceWorkers: 'allow' }), c = p.context(); p.setDefaultTimeout(15000); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(800); await c.setOffline(true); await p.reload(); await p.getByText('Sem internet. O app continua').waitFor(); await b(p, 'Abrir casa de exemplo').click(); await p.locator('.agora').waitFor(); const id = (await dados(p)).projects.find(x => x.origem.id === 'quiosque').id; await ir(p, `/projeto/${id}/visualizar`); if (await b(p, '3D', true).count()) { await b(p, '3D', true).click(); await p.locator('.tres canvas').waitFor(); await p.waitForTimeout(600); await p.screenshot({ path: `${fotos}/3d.png` }) } await p.reload(); await p.getByRole('heading', { level: 1 }).waitFor()
}))
for (const w of [360, 390, 768, 1024, 1440]) fila.push(() => T(`Todas as telas em ${w} px: sem erro e sem rolagem lateral`, async novo => {
  const p = await novo(); await b(p, 'Abrir casa de exemplo').click(); await p.waitForTimeout(400); const d = await dados(p), q = d.projects.find(x => x.origem.id === 'quiosque').id, r = d.rooms[0].id
  const rs = ['/', '/explorar', '/explorar?q=piso', '/guia/cafe-tecido', '/guia/cafe-tecido/fazer', '/modelo/caixa', '/criar', '/novo/modelo/pintura', '/projetos', `/projeto/${q}`, ...['visualizar', 'materiais', 'executar', 'diario', 'custos'].map(x => `/projeto/${q}/${x}`), `/projeto/${q}/executar/medir`, '/casa', '/ambiente/novo', `/ambiente/${r}`, `/ambiente/${r}/croqui`, '/estoque', '/manutencao', '/solucoes', '/resolver', '/resolver/porta', '/assistente', '/ferramentas', '/calculadora/piso', '/calculadora/converter', '/glossario', '/treino/trena', '/config', '/naoexiste'], ruins = []
  { await p.setViewportSize({ width: w, height: w < 700 ? 800 : 900 }); for (const x of rs) { await ir(p, x); await p.waitForTimeout(60); const v = await p.evaluate(() => ({ o: document.documentElement.scrollWidth - innerWidth, h: document.querySelectorAll('main h1').length, f: document.body.innerText.includes('Esta tela falhou'), s: [...document.querySelectorAll('button:not([hidden]),a.bt,select,nav a')].filter(e => { const b = e.getBoundingClientRect(); return b.width && b.height && b.height < 43.5 }).map(e => e.innerText.slice(0, 25)) })); if (v.o > 0 || v.h !== 1 || v.f) ruins.push(`${w} ${x} sobra=${v.o} h1=${v.h} falhou=${v.f}`); if (w === 360 && v.s.length) ruins.push(`toque<44 ${x}: ${v.s.slice(0, 4).join('|')}`); if ([390, 1440].includes(w)) await p.screenshot({ path: `${fotos}/${w}${x.replace(q, 'P').replace(r, 'R').replace(/[^\w]+/g, '_')}.png` }) } }
  ok(!ruins.length, ruins.join('\n'))
}))
fila.push(() => T('Texto enorme e tema escuro a 360 px', async novo => { const p = await novo({ viewport: { width: 360, height: 780 }, colorScheme: 'dark' }); await b(p, 'Abrir casa de exemplo').click(); await p.waitForTimeout(300); await ir(p, '/config'); await b(p, 'Enorme').click(); const q = (await dados(p)).projects[1].id, ruins = []; for (const x of ['/', '/explorar', `/projeto/${q}`, `/projeto/${q}/custos`, `/projeto/${q}/executar/medir`, '/config', '/resolver', '/casa']) { await ir(p, x); await p.waitForTimeout(100); const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 0) ruins.push(x + ' ' + o); await p.screenshot({ path: `${fotos}/escuro${x.replace(q, 'P').replace(/\W+/g, '_')}.png` }) } ok(!ruins.length, ruins.join()) }))
// quatro testes por vez, cada um com seu próprio navegador isolado
await Promise.all(Array.from({ length: 4 }, async () => { while (fila.length) await fila.shift()() }))
await T('Console sem erros durante todos os testes', async novo => ok(!erros.length, [...new Set(erros)].slice(0, 5).join('\n')))
await nav.close(); srv.close()
await writeFile('e2e/resultado.json', JSON.stringify({ data: new Date().toISOString(), testes: res.map(([nome, passou, ms, erro]) => ({ nome, passou, ms, erro })) }, null, 1))
console.log(`\n${res.filter(r => r[1]).length} de ${res.length} passaram`); process.exit(res.every(r => r[1]) ? 0 : 1)
