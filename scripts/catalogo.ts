/* Gera CATALOGO.md a partir do conteúdo real. Falha se houver referência quebrada. */
import { appendFileSync, writeFileSync } from 'node:fs'
import { CALCS, GLOSSARIO, GUIAS, LICOES, PROBLEMAS, TEMPLATES } from '../src/content'
import { CATS, PRONTOS } from '../src/montagem/modelos'
import { GRUPOS, TIPOS } from '../src/montagem/modulos'
import { CATEGORIAS, nomeCat } from '../src/content/taxonomia'
import { FONTES, fonte } from '../src/content/fontes'
import { termo } from '../src/content/glossario'
import { licao } from '../src/content/licoes'
const erros: string[] = [], ids = new Set<string>()
for (const g of GUIAS) { if (ids.has(g.id)) erros.push(`id repetido: ${g.id}`); ids.add(g.id); if (!CATEGORIAS.some(c => c.id === g.categoria)) erros.push(`${g.id}: categoria`); for (const f of g.fontes) if (!fonte(f)) erros.push(`${g.id}: fonte ${f}`); for (const s of g.passos) { for (const t of s.termos ?? []) if (!termo(t)) erros.push(`${g.id}: termo ${t}`); if (s.licao && !licao(s.licao)) erros.push(`${g.id}: lição ${s.licao}`) } }
if (erros.length) { console.error(erros.join('\n')); process.exit(1) }
const ref = GUIAS.filter(g => g.tipo === 'referencia'), ex = GUIAS.filter(g => g.tipo !== 'referencia')
writeFileSync('CATALOGO.md', `# Catálogo\n\nGerado por \`npm run catalogo\` a partir do código. Não edite à mão.\n\n| Conteúdo | Quantidade |\n|---|---|\n| Ambientes prontos em 3D | ${PRONTOS.length} |\n| Módulos para montar | ${TIPOS.length} |\n| Modelos paramétricos | ${TEMPLATES.length} (${TEMPLATES.filter(t => t.uso === 'executavel').length} executáveis, ${TEMPLATES.filter(t => t.uso === 'planejamento').length} só planejamento) |\n| Guias passo a passo | ${ex.length} |\n| Referências | ${ref.length} |\n| Árvores de problema | ${PROBLEMAS.length} |\n| Lições práticas | ${LICOES.length} |\n| Calculadoras | ${CALCS.length} |\n| Termos do glossário | ${GLOSSARIO.length} |\n| Fontes consultadas | ${FONTES.filter(f => f.situacao === 'consultada').length} de ${FONTES.length} |\n\nNenhum conteúdo teve revisão profissional.\n\n## Modelos\n\n${TEMPLATES.map(t => `- ${t.titulo} (${t.uso}, risco ${t.risco})`).join('\n')}\n\n## Guias e referências por categoria\n${CATEGORIAS.map(c => { const l = GUIAS.filter(g => g.categoria === c.id), m = TEMPLATES.filter(t => t.categoria === c.id); return `\n### ${nomeCat(c.id)}: ${l.length} textos, ${m.length} modelos\n\n${l.map(g => `- ${g.titulo}${g.tipo === 'referencia' ? ' (referência)' : ''}`).join('\n')}\n` }).join('')}`)
appendFileSync('CATALOGO.md', `\n## Ambientes prontos\n${CATS.map(c => `\n### ${c.nome}\n\n${PRONTOS.filter(p => p.cat === c.id).map(p => `- **${p.nome}**: ${p.resumo}`).join('\n')}\n`).join('')}\n## Módulos\n\n${GRUPOS.map(g => `- **${g}**: ${TIPOS.filter(t => t.grupo === g).map(t => t.nome.toLowerCase()).join(', ')}.`).join('\n')}\n`)
console.log(`modelos ${TEMPLATES.length}, guias ${ex.length}, referências ${ref.length}, problemas ${PROBLEMAS.length}, lições ${LICOES.length}, calculadoras ${CALCS.length}, termos ${GLOSSARIO.length}`)
