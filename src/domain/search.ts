import { norm } from './util'

const SINONIMOS: string[][] = [
  ['mancha', 'manchado', 'nodoa', 'sujeira', 'encardido', 'marca'], ['sofa', 'estofado', 'poltrona', 'tecido'],
  ['pintura', 'pintar', 'tinta', 'repintar'], ['piso', 'chao', 'assoalho'], ['revestimento', 'azulejo', 'ceramica', 'porcelanato', 'ladrilho'],
  ['bancada', 'balcao', 'pia'], ['forro', 'teto', 'gesso'], ['organizador', 'organizar', 'organizacao', 'arrumar', 'bagunca', 'desorganizado'],
  ['pingueira', 'pingando', 'gotejando', 'goteira', 'vazamento', 'vazando'], ['torneira', 'arejador', 'registro'], ['mofo', 'bolor', 'umidade', 'fungo'],
  ['gordura', 'engordurado', 'oleo'], ['caixa', 'caixote', 'bau'], ['madeira', 'marcenaria', 'mdf', 'pinus', 'compensado'], ['sobra', 'retalho', 'reaproveitar', 'reuso'],
  ['jardim', 'planta', 'vaso', 'canteiro', 'horta'], ['luz', 'iluminacao', 'lampada', 'luminaria', 'eletrica'], ['quiosque', 'gourmet', 'churrasqueira', 'varanda'],
  ['armario', 'guarda roupa', 'closet'], ['ralo', 'entupido', 'entupimento', 'desentupir'], ['cheiro', 'fedor', 'odor'], ['inox', 'aluminio', 'metal'],
  ['vidro', 'espelho', 'janela', 'box'], ['porta', 'fechadura', 'dobradica'], ['ferrugem', 'enferrujado', 'oxidacao'], ['tapete', 'carpete'], ['roupa', 'lavanderia', 'camisa'],
  ['rachadura', 'trinca', 'fissura'], ['ferramenta', 'ferramentas'], ['barato', 'economizar', 'economico', 'orcamento', 'custo'], ['rodape', 'roda pe'], ['parede', 'paredes'], ['calor', 'quente', 'termico'], ['barulho', 'ruido', 'acustico', 'som']
]
const GRUPO = new Map<string, number>()
SINONIMOS.forEach((g, i) => g.forEach(p => norm(p).split(' ').forEach(w => { if (w.length > 3 && !GRUPO.has(w)) GRUPO.set(w, i) })))
const VAZIAS = new Set('a o os as de do da dos das e em no na nos nas um uma uns umas para pra por com sem que quero queria como fazer faco meu minha meus minhas esta estao ta ser ter tem tenho posso preciso ao aos se eu me coisa muito mais'.split(' '))
const raiz = (w: string) => w.length > 4 ? w.replace(/(oes|aes)$/, 'ao').replace(/(ais)$/, 'al').replace(/([^s])s$/, '$1') : w
export const termos = (s: string) => norm(s).split(' ').filter(w => w.length > 1 && !VAZIAS.has(w)).map(raiz)

/** distância de edição ≤ 1 (troca, falta, sobra ou inversão de letras vizinhas) */
export function quase(a: string, b: string) {
  if (a === b) return true
  if (Math.abs(a.length - b.length) > 1 || Math.min(a.length, b.length) < 4) return false
  let i = 0; while (i < a.length && a[i] === b[i]) i++
  const ra = a.slice(i), rb = b.slice(i)
  return ra.slice(1) === rb.slice(1) || ra === rb.slice(1) || ra.slice(1) === rb || (ra[0] === rb[1] && ra[1] === rb[0] && ra.slice(2) === rb.slice(2))
}
export interface Doc { id: string; tipo: 'guia' | 'modelo' | 'problema' | 'glossario' | 'calculadora' | 'casa' | 'referencia' | 'licao'; titulo: string; resumo: string; tags: string[]; rota: string }
export interface Achado { doc: Doc; pontos: number; porque: string[] }

export function buscar(docs: Doc[], consulta: string, limite = 40): Achado[] {
  const q = [...new Set(termos(consulta))]
  if (!q.length) return []
  const res: Achado[] = []
  for (const doc of docs) {
    const T = termos(doc.titulo), G = doc.tags.flatMap(termos), R = termos(doc.resumo)
    let pontos = 0, casou = 0; const porque: string[] = []
    for (const w of q) {
      const g = GRUPO.get(w)
      const nota = (lista: string[], peso: number) => {
        let m = 0
        for (const x of lista) {
          if (x === w) m = Math.max(m, peso)
          else if (w.length > 3 && x.startsWith(w)) m = Math.max(m, peso * 0.8)
          else if (g !== undefined && GRUPO.get(x) === g) m = Math.max(m, peso * 0.6)
          else if (quase(x, w)) m = Math.max(m, peso * 0.5)
        }
        return m
      }
      const n = [nota(T, 10), nota(G, 7), nota(R, 3)], p = Math.max(...n) * 0.6 + n.reduce((a, b) => a + b, 0) * 0.4
      if (p) { casou++; pontos += p; porque.push(w) }
    }
    if (!casou) continue
    // quem casa com todos os termos sobe; casar com poucos numa consulta longa quase não conta
    pontos *= casou / q.length
    if (doc.tipo === 'problema') pontos *= 1.15
    if (doc.tipo === 'modelo') pontos *= 1.2
    if (doc.tipo === 'glossario') pontos *= 0.7
    if (casou / q.length >= 0.34) res.push({ doc, pontos, porque })
  }
  return res.sort((a, b) => b.pontos - a.pontos || a.doc.titulo.localeCompare(b.doc.titulo)).slice(0, limite)
}
