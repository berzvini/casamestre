import type { Mod, Montagem } from './tipos'
/* Tampos que a pessoa faz sem concreto. O id é o do acabamento do tampo; a junta fica em ac.junta. Medidas em mm: são pontos de partida, a loja confirma. */
export interface Feito { id: string; nome: string; frase: string; fam: 'madeira' | 'placa'; /** grossura total */ e: number; /** a pessoa escolhe como uma tábua se prende na outra */ junta?: boolean; /** fácil = quase sem ferramenta */ nivel: 'Fácil' | 'Médio' | 'Caprichado'; /** não serve para tampo com pia ou cooktop */ semFuro?: boolean; /** largura de cada tábua ou ripa */ lt?: number }
export const FEITOS: Feito[] = [
  { id: 'mad-tabuas', nome: 'Tábuas coladas', frase: 'Uma ao lado da outra, sem degrau.', fam: 'madeira', e: 40, junta: true, nivel: 'Médio', lt: 140 },
  { id: 'mad-gravata', nome: 'Tábuas com gravatas', frase: 'Encaixes de outra cor enfeitam e travam as emendas.', fam: 'madeira', e: 40, junta: true, nivel: 'Caprichado', lt: 140 },
  { id: 'mad-filete', nome: 'Duas madeiras com filete', frase: 'Tábuas claras com linhas escuras entre elas.', fam: 'madeira', e: 40, junta: true, nivel: 'Médio', lt: 120 },
  { id: 'mad-bloco', nome: 'Bloco de ripas', frase: 'Muitas ripas coladas, como tábua de açougue.', fam: 'madeira', e: 40, nivel: 'Médio', lt: 40 },
  { id: 'mad-espinha', nome: 'Espinha de peixe', frase: 'Peças pequenas em zigue-zague sobre uma placa.', fam: 'placa', e: 40, nivel: 'Caprichado', lt: 70 },
  { id: 'mad-prancha', nome: 'Prancha com borda natural', frase: 'Uma peça só, com a beirada da árvore.', fam: 'madeira', e: 50, nivel: 'Médio' },
  { id: 'mad-ripado', nome: 'Ripas com fresta', frase: 'A água da chuva passa. Bom para banco e apoio.', fam: 'madeira', e: 40, nivel: 'Fácil', semFuro: true, lt: 90 },
  { id: 'mad-painel', nome: 'Painel de madeira pronto', frase: 'Já vem colado e cortado. O mais simples.', fam: 'madeira', e: 30, nivel: 'Fácil' },
  { id: 'placa-porcelanato', nome: 'Porcelanato na placa', frase: 'Cara de pedra, sem marmoraria.', fam: 'placa', e: 35, nivel: 'Médio' },
  { id: 'placa-ladrilho', nome: 'Ladrilho na placa', frase: 'Desenho colorido, com moldura de madeira.', fam: 'placa', e: 40, nivel: 'Médio' },
  { id: 'placa-inox', nome: 'Chapa de inox na placa', frase: 'Dobrada na serralheria. Você cola.', fam: 'placa', e: 25, nivel: 'Fácil' },
  { id: 'placa-laminado', nome: 'Placa com laminado', frase: 'Superfície lisa e barata de manter.', fam: 'placa', e: 25, nivel: 'Fácil' }
]
const M = new Map(FEITOS.map(f => [f.id, f]))
export const feito = (id?: string) => id ? M.get(id) : undefined
export interface Junta { id: string; nome: string; frase: string; img: string; nivela: 'depende do aperto' | 'ajuda' | 'garante' }
export const JUNTAS: Junta[] = [
  { id: 'cola', nome: 'Só cola', frase: 'Bordas retas e bem apertadas. Já fica forte.', img: 'tm-j-cola', nivela: 'depende do aperto' },
  { id: 'cavilha', nome: 'Cavilha', frase: 'Pinos de madeira por dentro. Pede furadeira.', img: 'tm-j-cavilha', nivela: 'ajuda' },
  { id: 'lamelo', nome: 'Lamelo', frase: 'Pastilha dentro de um rasgo. Pede máquina própria.', img: 'tm-j-lamelo', nivela: 'garante' },
  { id: 'macho', nome: 'Macho e fêmea', frase: 'Uma encaixa na outra. Dá para comprar pronta.', img: 'tm-j-macho', nivela: 'garante' },
  { id: 'meia', nome: 'Meia-madeira', frase: 'Metade por cima, metade por baixo.', img: 'tm-j-meia', nivela: 'garante' }
]
export const juntaDe = (m: Mod): Junta => JUNTAS.find(j => j.id === m.ac?.junta) ?? JUNTAS[0]
/** Pia que já vem com tampo e cuba numa peça só de inox. */
export const ehInox = (t: string) => /^bancada.*-inox/.test(t)
const ONDE = /^bancada(?!-oficina)|^balcao|^ilha|^tampo-mureta|^banco-tijolo|^lenheiro/
/** Peças que aceitam um tampo feito pela própria pessoa. */
export const aceitaFeito = (t: string) => ONDE.test(t) && !ehInox(t)
export const feitoDe = (m: Mod, g: Pick<Montagem, 'ac'>): Feito | undefined => aceitaFeito(m.t) ? feito(m.ac?.tampo ?? g.ac.tampo) : undefined
const MADEIRA = new Set(['macica', 'carvalho', 'freijo', 'nogueira', 'rustica'])
/** Quem faz o tampo quando ele vem pronto. */
export const casaTampo = (id: string) => MADEIRA.has(id) || id.startsWith('mad-') ? 'marcenaria' : id === 'inox' || id === 'placa-inox' ? 'serralheria' : 'marmoraria'
/** Quantas peças de madeira cobrem o fundo do tampo. */
export const pecasLado = (f: Feito, d: number) => f.id === 'mad-prancha' || f.id === 'mad-painel' ? 1 : f.id === 'mad-ripado' ? Math.ceil((d + 6) / (f.lt! + 6)) : f.id === 'mad-filete' ? Math.ceil((d + 15) / (f.lt! + 15)) : Math.ceil(d / f.lt!)
