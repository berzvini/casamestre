import type { Component, Kind, Piece, Requirement, Risco, TaskNode } from './types'
import { areaParedes, blocosPorM2, litrosTinta, paginacao, papelParede, perimetro, rodape, teto } from './calc'
import { num, medida } from './util'
import { spec } from './specs'
import { AGUA } from './agua'

export type Params = Record<string, number | string>
export interface ParamDef {
  k: string; nome: string; ajuda: string; un?: string; tipo: 'num' | 'op'
  padrao?: number | string; min?: number; max?: number; inteiro?: boolean
  op?: { v: string; nome: string }[]
  /** medida real da casa ou do rótulo: precisa ser confirmada pela pessoa */
  confirmar?: boolean
  /** preenchido a partir do ambiente escolhido */
  amb?: 'w' | 'd' | 'h' | 'perim'
}
export interface Saida { tarefas: TaskNode[]; requisitos: Requirement[]; propostos: Component[]; premissas: string[]; limitacoes: string[]; conferencia: string[]; resumo: { rotulo: string; valor: string }[] }
export interface Cenario { id: 'economico' | 'equilibrado' | 'superior'; nome: string; muda: Params; porque: string; compromisso: string }
export interface Template {
  id: string; versao: number; titulo: string; resumo: string; categoria: string; locais: string[]; tags: string[]; estilo?: string[]
  dificuldade: 1 | 2 | 3; risco: Risco; uso: 'executavel' | 'planejamento'; cena: 'ambiente' | 'objeto'
  params: ParamDef[]; validar: (p: Params) => string[]; montar: (p: Params) => Saida
  cenarios?: Cenario[]; contra: string[]; atualizado: string
}

/* ---------- peças de construção ---------- */
const N = (p: Params, k: string) => Number(p[k])
const tem = (p: Params, ...ks: string[]) => ks.every(k => p[k] !== undefined && p[k] !== '' && !(typeof p[k] === 'number' && Number.isNaN(p[k])))
const dim = (k: string, nome: string, min: number, max: number, padrao: number | undefined, ajuda: string, extra: Partial<ParamDef> = {}): ParamDef => ({ k, nome, ajuda, un: 'mm', tipo: 'num', min, max, padrao, ...extra })
const PERDA = (padrao: number, ajuda: string): ParamDef => ({ k: 'perda', nome: 'Folga para perdas', ajuda, un: '%', tipo: 'num', min: 0, max: 40, padrao })
const amb = (alt = true): ParamDef[] => [
  dim('largura', 'Largura do ambiente', 500, 30000, undefined, 'De parede a parede, na altura do piso.', { confirmar: true, amb: 'w' }),
  dim('profundidade', 'Profundidade do ambiente', 500, 30000, undefined, 'O outro lado, de parede a parede.', { confirmar: true, amb: 'd' }),
  ...(alt ? [dim('altura', 'Altura do piso ao teto', 1500, 8000, undefined, 'Meça a partir do chão, com a trena encostada na parede.', { confirmar: true, amb: 'h' as const })] : [])
]
type T = Partial<TaskNode> & Pick<TaskNode, 'id' | 'fase' | 'titulo' | 'objetivo' | 'acoes'>
const t = (x: T): TaskNode => ({ depende: [], componentes: [], materiais: [], params: [], risco: 'baixo', ...x })
const r = (x: Partial<Requirement> & Pick<Requirement, 'id' | 'spec' | 'uso' | 'formula' | 'etapas'>): Requirement => ({ nome: spec(x.spec)?.nome ?? x.spec, unidade: spec(x.spec)?.unidade ?? 'un', perda: 0, fase: 'Comprar', componentes: [], ...x })
const c = (id: string, nome: string, kind: Kind, x: number, y: number, z: number, w: number, d: number, h: number, extra: Partial<Component> = {}): Component => ({ id, nome, kind, x, y, z, w, d, h, rot: 0, layer: 'proposta', protegido: false, nota: '', ...extra })

const conferirMedidas = (o: string, params: string[], comps: string[] = []): TaskNode => t({
  id: 'medir', fase: 'Planejar', titulo: 'Conferir as medidas', objetivo: `Ter certeza das medidas ${o} antes de gastar dinheiro.`, params, componentes: comps, min: 15, ilustra: 'trena', licao: 'trena',
  ferramentas: ['Trena', 'Lápis', 'Papel ou este app'],
  acoes: ['Estique a trena rente à superfície, sem barriga nem torção.', 'Leia o número com os olhos bem na frente da marca.', 'Meça cada lado duas vezes. Se os números não baterem, meça a terceira.', 'Compare com as medidas do projeto e corrija em “Medidas” se for preciso.'],
  observar: ['As duas leituras diferem no máximo 2 mm em objetos pequenos e 1 cm em ambientes.'], parar: ['As paredes têm medidas bem diferentes entre o chão e o teto: anote e reveja o plano.'],
  ajuda: 'A trena marca centímetros nos números grandes. Entre um número e outro há 10 risquinhos: cada um é 1 milímetro. Se a ponta de metal parece frouxa, é normal: ela se ajusta para medir por dentro e por fora.', termos: ['trena']
})
const comprar = (dep: string[] = ['medir'], extra?: string): TaskNode => t({
  id: 'comprar', fase: 'Comprar', titulo: 'Separar e comprar os materiais', objetivo: 'Ter tudo em mãos antes de começar.', depende: dep, min: 45, ilustra: 'caixa',
  ferramentas: ['Lista de materiais do projeto'],
  acoes: ['Abra a aba Materiais e marque o que você já tem.', 'Confira no rótulo se o produto serve para a sua superfície e o seu uso.', 'Anote preço e tamanho da embalagem na lista.', ...(extra ? [extra] : []), 'Guarde as notas fiscais: foto delas vai no Diário.'],
  observar: ['Todos os itens da lista estão comprados, reservados do estoque ou emprestados.'], ajuda: 'Se a embalagem da loja for diferente da lista, digite o tamanho dela em Materiais. O app recalcula quantas comprar.', licao: 'embalagem'
})
const profissional = (id: string, titulo: string, objetivo: string, extra: string[], comps: string[] = [], dep: string[] = ['medir']): TaskNode => t({
  id, fase: 'Profissional', titulo, objetivo, depende: dep, componentes: comps, risco: 'especializado', profissional: true, ilustra: 'prancheta',
  acoes: [...extra, 'Gere o briefing na aba Visão geral e envie a pelo menos dois profissionais, se quiser.', 'Combine por escrito escopo, prazo, garantia e responsabilidade técnica quando se aplicar.', 'Registre aqui quem avaliou e quando. O app não confere essa informação.'],
  parar: ['Não tente executar esta parte por conta própria.'], ajuda: 'Esta etapa não tem passo a passo porque um erro aqui pode machucar alguém ou comprometer a construção. Seu papel é preparar bem o pedido e acompanhar.'
})

/* ---------- módulo: pintura ---------- */
const PINTURA: ParamDef[] = [
  { k: 'aberturas', nome: 'Portas e janelas (área total)', ajuda: 'Some largura × altura de cada abertura. Uma porta comum tem perto de 1,7 m²; meça a sua.', un: 'm²', tipo: 'num', min: 0, max: 200, confirmar: true },
  { k: 'demaos', nome: 'Demãos', ajuda: 'Quantas camadas o rótulo da tinta pede.', tipo: 'num', un: 'demãos', min: 1, max: 6, inteiro: true, padrao: 2, confirmar: true },
  { k: 'rendimento', nome: 'Rendimento da tinta', ajuda: 'Está no rótulo, em m² por litro. Se o rótulo traz m² por lata, divida pelos litros da lata.', un: 'm²/L', tipo: 'num', min: 0.5, max: 40, confirmar: true },
  { k: 'base', nome: 'O rendimento do rótulo é', ajuda: 'Rótulos podem informar por demão ou já acabado. Confundir os dois dobra ou corta a tinta pela metade.', tipo: 'op', padrao: 'demao', op: [{ v: 'demao', nome: 'por demão' }, { v: 'total', nome: 'total, já acabado' }] },
  { k: 'tinta', nome: 'Acabamento', ajuda: 'Fosco disfarça imperfeições; acetinado costuma ser mais fácil de limpar.', tipo: 'op', padrao: 'tinta-parede-fosca', op: [{ v: 'tinta-parede-fosca', nome: 'Fosco' }, { v: 'tinta-parede-acetinada', nome: 'Acetinado' }] }
]
const pinturaTarefas = (comps: string[], dep: string[], gate: string[]): TaskNode[] => [
  t({ id: 'pint-inspecao', fase: 'Preparar', titulo: 'Examinar a parede', objetivo: 'Descobrir se a parede aceita pintura simples.', depende: ['medir'], componentes: comps, risco: 'baixo', min: 15, ilustra: 'parede', ferramentas: ['Lanterna', 'Pano seco', 'Fita adesiva comum'],
    acoes: ['Passe a mão seca pela parede e veja se solta pó.', 'Olhe com a lanterna rente à parede para achar bolhas, manchas e trincas.', 'Cole um pedaço de fita, pressione e puxe de uma vez. Veja se a tinta velha sai junto.', 'Fotografe o que encontrar.'],
    observar: ['Parede seca, firme, sem mofo, sem bolha e a tinta velha não saiu na fita.'], parar: ['Há umidade, mofo, trinca ou tinta soltando: não pinte por cima.', 'O imóvel é antigo e você não sabe qual tinta foi usada: não lixe nem raspe, pode conter chumbo.'], ajuda: 'Pintar sobre parede úmida ou descascando faz a tinta nova soltar em pouco tempo. Este teste de dez minutos evita refazer tudo.', termos: ['demao'] }),
  t({ id: 'pint-proteger', fase: 'Preparar', titulo: 'Proteger o piso e os cantos', objetivo: 'Evitar respingos onde não vai tinta.', depende: ['pint-inspecao', 'comprar', ...dep], componentes: comps, materiais: ['fita', 'lona'], min: 40, ilustra: 'fita', ferramentas: ['Tesoura'],
    acoes: ['Afaste os móveis da parede e cubra o que ficar.', 'Forre o chão e prenda as bordas para ninguém escorregar.', 'Passe a fita rente a rodapés, batentes e tomadas, sem abrir nenhuma tampa.', 'Alise a fita com o dedo para a tinta não entrar por baixo.'],
    observar: ['Nenhum pedaço de piso aparente junto à parede.'], parar: ['Alguma tomada está solta, quente ou com fio aparente: não encoste e chame um eletricista.'], ajuda: 'Se a fita não gruda, a superfície está com pó ou úmida. Limpe com pano seco e tente de novo.', termos: ['batente'] }),
  t({ id: 'pint-limpar', fase: 'Preparar', titulo: 'Tirar pó e sujeira', objetivo: 'Deixar a tinta aderir.', depende: ['pint-proteger'], componentes: comps, min: 30, ilustra: 'pano', ferramentas: ['Pano de microfibra', 'Balde com água'],
    acoes: ['Passe pano seco de cima para baixo.', 'Nas manchas, use pano apenas umedecido com água.', 'Espere a parede secar por completo antes de seguir.'], observar: ['O pano sai limpo e a parede está seca ao toque.'], parar: ['A mancha volta depois de seca: pode ser umidade.'],
    ajuda: 'Se houver gordura, siga o que o rótulo da tinta recomenda para limpeza. Não misture produtos.' }),
  t({ id: 'pint-amostra', fase: 'Executar', titulo: 'Testar a cor num pedaço', objetivo: 'Ver a cor real e a aderência antes da parede inteira.', depende: ['pint-limpar'], componentes: comps, materiais: ['tinta'], params: gate, min: 20, ilustra: 'rolo', ferramentas: ['Rolo ou pincel', 'Bandeja', 'Luvas'],
    acoes: ['Leia o rótulo: diluição, ferramenta, ventilação e intervalo entre demãos.', 'Abra portas e janelas.', 'Pinte um quadrado de 30 × 30 cm num canto discreto.', 'Espere o tempo do rótulo e olhe de dia e à noite.'], espera: 'Tempo de secagem do rótulo',
    observar: ['A cor agrada e a tinta não formou bolhas nem escorreu.'], parar: ['A tinta enrugou, soltou ou formou bolha: pare e consulte o fabricante.'], ajuda: 'Tinta molhada costuma parecer diferente da seca. Só decida depois de secar.', termos: ['diluicao'] }),
  t({ id: 'pint-demao1', fase: 'Executar', titulo: 'Aplicar a primeira demão', objetivo: 'Cobrir a parede com uma camada fina e regular.', depende: ['pint-amostra'], componentes: comps, materiais: ['tinta'], params: gate, risco: 'moderado', min: 90, ilustra: 'rolo', ferramentas: ['Rolo com cabo extensor', 'Pincel para cantos', 'Bandeja', 'Luvas', 'Óculos de proteção'],
    acoes: ['Pinte primeiro uma faixa nos cantos e contornos com o pincel.', 'Molhe o rolo só na parte rasa da bandeja e tire o excesso.', 'Role em faixas verticais, com os pés no chão, usando o cabo extensor.', 'Passe cada faixa nova um pouco por cima da anterior ainda molhada.', 'Feche a lata sempre que parar.'], espera: 'Intervalo entre demãos do rótulo',
    observar: ['Sem escorridos e sem falhas grandes. Transparência leve nesta fase é normal.'], parar: ['Tontura ou dor de cabeça: saia para o ar livre.', 'Você precisaria subir em cadeira ou móvel para alcançar.'], ajuda: 'Se está escorrendo, tem tinta demais no rolo. Se está falhando, tem de menos ou você está rolando rápido.', termos: ['demao'] }),
  t({ id: 'pint-demaos', fase: 'Executar', titulo: 'Aplicar as demãos seguintes', objetivo: 'Chegar à cobertura indicada no rótulo.', depende: ['pint-demao1'], componentes: comps, materiais: ['tinta'], params: gate, risco: 'moderado', min: 90, ilustra: 'rolo', ferramentas: ['Rolo com cabo extensor', 'Pincel', 'Luvas', 'Óculos de proteção'],
    acoes: ['Confirme que passou o intervalo do rótulo e que a parede está seca ao toque.', 'Repita cantos primeiro, depois o rolo.', 'Olhe a parede de lado, contra a luz, para achar falhas.'], observar: ['Cor uniforme vista de frente e de lado.'], parar: ['A demão anterior enrugou ou saiu no rolo.'], ajuda: 'Se depois das demãos previstas ainda houver transparência, confira o rendimento usado no cálculo antes de comprar mais.' }),
  t({ id: 'pint-final', fase: 'Finalizar', titulo: 'Retirar proteções e guardar sobras', objetivo: 'Terminar limpo e guardar o que serve para retoques.', depende: ['pint-demaos'], componentes: comps, min: 30, ilustra: 'fita', ferramentas: ['Pano', 'Caneta permanente'],
    acoes: ['Retire a fita devagar, dobrando para trás.', 'Feche bem a lata e escreva ambiente, data e cor.', 'Registre marca e código da tinta em Minha casa.', 'Limpe as ferramentas como o rótulo indica. Não despeje tinta no ralo nem na terra.'], observar: ['Lata identificada e código da cor salvo no app.'], ajuda: 'Se a fita arrancar tinta, pare, passe um estilete de leve na emenda e continue mais devagar.' })
]
const pinturaCalc = (p: Params, perim: number, comps: string[]) => {
  const req: Requirement[] = []; const resumo: Saida['resumo'] = []
  const et = ['pint-amostra', 'pint-demao1', 'pint-demaos']
  if (tem(p, 'altura', 'aberturas')) {
    const m2 = areaParedes(perim / 1000, N(p, 'altura') / 1000, N(p, 'aberturas'))
    resumo.push({ rotulo: 'Área a pintar', valor: `${num(m2)} m²` })
    if (tem(p, 'demaos', 'rendimento')) {
      const L = litrosTinta(m2, N(p, 'demaos'), N(p, 'rendimento'), p.base === 'total' ? 'total' : 'demao')
      req.push(r({ id: 'tinta', spec: String(p.tinta), uso: L, perda: N(p, 'perda') || 0, componentes: comps, etapas: et,
        formula: p.base === 'total' ? `${num(m2)} m² ÷ ${num(N(p, 'rendimento'))} m²/L` : `${num(m2)} m² × ${p.demaos} demãos ÷ ${num(N(p, 'rendimento'))} m²/L` }))
    }
  }
  req.push(r({ id: 'fita', spec: 'fita-crepe', uso: perim / 1000 * 2, formula: '2 × comprimento das paredes (base e topo)', etapas: ['pint-proteger'], fase: 'Preparar' }))
  req.push(r({ id: 'lona', spec: 'lona', uso: perim / 1000, formula: 'comprimento das paredes × 1 m de faixa protegida', etapas: ['pint-proteger'], fase: 'Preparar' }))
  return { req, resumo }
}

/* ---------- módulo: marcenaria leve ---------- */
const MATERIAL_MADEIRA: ParamDef = { k: 'material', nome: 'Material', ajuda: 'A espessura vem do material escolhido.', tipo: 'op', padrao: 'compensado-15', op: ['mdf-15', 'compensado-15', 'pinus-18'].map(v => ({ v, nome: spec(v)!.nome })) }
const SERRA: ParamDef = { k: 'serra', nome: 'Perda de cada corte', ajuda: 'Largura que o disco come. Pergunte na loja que vai cortar.', un: 'mm', tipo: 'num', min: 0, max: 10, padrao: 4 }
const ACAB: ParamDef = { k: 'acabamento', nome: 'Acabamento', ajuda: 'Proteger facilita a limpeza.', tipo: 'op', padrao: 'sim', op: [{ v: 'sim', nome: 'Com acabamento à base de água' }, { v: 'nao', nome: 'Sem acabamento' }] }
const CEN_MADEIRA: Cenario[] = [
  { id: 'economico', nome: 'Econômico', muda: { material: 'mdf-15', acabamento: 'nao' }, porque: 'Uma chapa só e menos produtos para comprar.', compromisso: 'MDF incha com água e, sem acabamento, mancha com facilidade. Use só em lugar seco.' },
  { id: 'equilibrado', nome: 'Equilibrado', muda: { material: 'compensado-15', acabamento: 'sim' }, porque: 'Compensado com a superfície protegida.', compromisso: 'As bordas ficam com camadas aparentes e pedem mais lixa.' },
  { id: 'superior', nome: 'Acabamento superior', muda: { material: 'pinus-18', acabamento: 'sim' }, porque: 'Madeira com veio aparente e superfície protegida.', compromisso: 'Tem nós, pode empenar com umidade e ocupa mais espessura.' }
]
const marcenaria = (p: Params, pecas: Piece[], ordem: { id: string; titulo: string; comps: string[]; acoes: string[]; ajuda: string }[], uso: string): { tarefas: TaskNode[]; requisitos: Requirement[] } => {
  const todas = pecas.map(x => x.componente!).filter(Boolean)
  const m2 = pecas.reduce((s, x) => s + x.w * x.h * x.qtd, 0) / 1e6
  const dims = ['comprimento', 'profundidade', 'altura', 'divisorias', 'material', 'serra']
  const acab = p.acabamento !== 'nao'
  const tarefas: TaskNode[] = [
    conferirMedidas(uso, dims, todas), comprar(['medir'], 'Peça para a loja cortar as peças: leve a lista de cortes. É mais preciso e evita usar serra.'),
    t({ id: 'conferir-pecas', fase: 'Preparar', titulo: 'Conferir as peças cortadas', objetivo: 'Garantir que cada peça tem o tamanho da lista.', depende: ['comprar'], componentes: todas, materiais: ['chapa'], params: dims, min: 20, ilustra: 'pecas', licao: 'pecas', ferramentas: ['Trena', 'Lápis'],
      acoes: ['Separe as peças no chão, em cima de um pano.', `Conte: são ${pecas.reduce((s, x) => s + x.qtd, 0)} peças.`, 'Meça largura e comprimento de cada uma.', 'Escreva o nome da peça a lápis no lado de dentro.'], observar: pecas.map(x => `${x.nome}: ${x.qtd} × de ${medida(x.w)} por ${medida(x.h)}`), parar: ['Alguma peça está lascada, mofada, úmida ou com medida errada.'], ajuda: 'Diferença de 1 mm não atrapalha. Se passar de 2 mm, registre em “Algo deu errado” e volte à loja antes de colar.' }),
    t({ id: 'lixar', fase: 'Preparar', titulo: 'Lixar as bordas', objetivo: 'Tirar farpas antes de montar.', depende: ['conferir-pecas'], componentes: todas, materiais: ['lixa'], risco: 'moderado', min: 40, ilustra: 'lixa', ferramentas: ['Taco de lixa ou bloco de madeira', 'Máscara para pó', 'Óculos de proteção'],
      acoes: ['Vá para um lugar ventilado e ponha máscara e óculos.', 'Dobre a lixa em volta do taco.', 'Lixe as bordas com movimentos longos, sempre no sentido do comprimento.', 'Quebre de leve as quinas vivas.', 'Tire o pó com pano seco.'], observar: ['A mão passa pela borda sem prender em farpa.'], parar: ['A peça já tinha pintura antiga ou tratamento desconhecido: não lixe.'], ajuda: 'Você não precisa afinar a madeira, só alisar. Três a cinco passadas por borda costumam bastar.' }),
    t({ id: 'montar-seco', fase: 'Montar', titulo: 'Montar sem cola', objetivo: 'Ver se tudo encaixa enquanto ainda dá para corrigir.', depende: ['lixar'], componentes: todas, params: dims, min: 20, ilustra: 'caixa', ferramentas: ['Esquadro ou folha de papel A4', 'Fita crepe'],
      acoes: ['Apoie a base numa mesa plana.', 'Encoste as outras peças na posição do desenho e segure com fita.', 'Encaixe o canto da folha A4 nos cantos internos para conferir se estão retos.', 'Meça as duas diagonais da boca.'], observar: ['As duas diagonais têm a mesma medida, com até 2 mm de diferença.'], parar: ['Sobra vão maior que 2 mm entre as peças.'], ajuda: 'Diagonal é a linha de um canto até o canto oposto. Se as duas são iguais, a peça está no esquadro.', termos: ['esquadro'] }),
    ...ordem.map((o, i) => t({ id: o.id, fase: 'Montar', titulo: o.titulo, objetivo: 'Fixar as peças destacadas no desenho.', depende: [i ? ordem[i - 1].id : 'montar-seco'], componentes: o.comps, materiais: ['cola'], risco: 'moderado', min: 25, espera: 'Tempo de prensagem do rótulo da cola', ilustra: 'cola', ferramentas: ['Grampos ou sargentos', 'Pano úmido', 'Luvas'],
      acoes: [...o.acoes, 'Limpe o excesso de cola com pano úmido.', 'Prenda com os grampos e espere o tempo que o rótulo da cola indica.'], observar: ['Um filete fino de cola aparece ao longo da emenda e a peça não escorrega.'], parar: ['A peça saiu do lugar: solte antes de secar e refaça.'], ajuda: o.ajuda, termos: ['sargento'] })),
    ...(acab ? [t({ id: 'acabar', fase: 'Finalizar', titulo: 'Aplicar o acabamento', objetivo: 'Proteger a superfície.', depende: [ordem.at(-1)!.id], componentes: todas, materiais: ['acab'], risco: 'moderado', min: 40, espera: 'Intervalo do rótulo do acabamento', ilustra: 'pincel', ferramentas: ['Pincel ou rolinho', 'Luvas', 'Lixa 220'],
      acoes: ['Leia o rótulo e trabalhe com as janelas abertas.', 'Teste numa parte escondida.', 'Passe uma camada fina no sentido do comprimento.', 'Respeite o intervalo do rótulo. Lixe de leve com a 220 entre camadas, se o rótulo indicar.'], observar: ['Superfície seca, sem grudar.'], parar: ['O produto formou bolhas ou não secou no prazo do rótulo.'], ajuda: 'Camada fina seca melhor que camada grossa. Se escorreu, espalhe logo com o pincel quase seco.' })] : []),
    t({ id: 'feltros', fase: 'Finalizar', titulo: 'Colocar os feltros e conferir', objetivo: 'Proteger o piso e verificar o resultado.', depende: [acab ? 'acabar' : ordem.at(-1)!.id], componentes: ['base'], materiais: ['feltro'], min: 10, ilustra: 'caixa', ferramentas: ['Pano seco'],
      acoes: ['Vire a peça e limpe o fundo.', 'Cole um feltro perto de cada canto.', 'Desvire e veja se ela balança.', 'Comece com pouco peso e observe por um dia.'], observar: ['Não balança e as emendas continuam fechadas.'], parar: ['Alguma emenda abriu ou estalou: esvazie e não use.'], ajuda: 'Se balança, descubra qual canto está mais alto e ponha outro feltro nele.' })
  ]
  const requisitos = [
    r({ id: 'chapa', spec: String(p.material), uso: m2, unidade: 'm²', perda: 0, pecas, corte: N(p, 'serra'), formula: 'soma das peças da lista de cortes', componentes: todas, etapas: ['conferir-pecas'] }),
    r({ id: 'cola', spec: 'cola-madeira', uso: 1, embalagem: 1, formula: '1 frasco pequeno; confira o rendimento no rótulo', etapas: ordem.map(o => o.id) }),
    r({ id: 'lixa', spec: 'lixa-120', uso: 2, embalagem: 1, formula: '2 folhas para as bordas', etapas: ['lixar'] }),
    ...(acab ? [r({ id: 'acab', spec: 'acabamento-madeira', uso: 1, embalagem: 1, formula: `1 embalagem pequena para cerca de ${num(m2 * 2)} m² (dois lados); confira o rendimento`, etapas: ['acabar'] })] : []),
    r({ id: 'feltro', spec: 'feltro', uso: 4, embalagem: 1, formula: '1 por canto', componentes: ['base'], etapas: ['feltros'] })
  ]
  return { tarefas, requisitos }
}
const caixaPecas = (L: number, P: number, A: number, e: number, divs: number) => {
  const h = A - e
  const comps: Component[] = [
    c('base', 'Base', 'peca', 0, 0, 0, L, P, e, { bind: { w: 'comprimento', d: 'profundidade' }, explode: [0, 0, -1] }),
    c('lateral-e', 'Lateral esquerda', 'peca', 0, 0, e, e, P, h, { explode: [-1, 0, 0] }),
    c('lateral-d', 'Lateral direita', 'peca', L - e, 0, e, e, P, h, { explode: [1, 0, 0] }),
    c('fundo', 'Fundo', 'peca', e, 0, e, L - 2 * e, e, h, { explode: [0, -1, 0] }),
    c('frente', 'Frente', 'peca', e, P - e, e, L - 2 * e, e, h, { explode: [0, 1, 0] })
  ]
  const vao = (L - 2 * e - divs * e) / (divs + 1)
  for (let i = 0; i < divs; i++) comps.push(c(`div-${i + 1}`, `Divisória ${i + 1}`, 'peca', e + vao * (i + 1) + e * i, e, e, e, P - 2 * e, h, { explode: [0, 0, 1] }))
  const pecas: Piece[] = [
    { nome: 'Base', w: L, h: P, qtd: 1, componente: 'base' }, { nome: 'Lateral', w: P, h, qtd: 2, componente: 'lateral-e' },
    { nome: 'Frente e fundo', w: L - 2 * e, h, qtd: 2, componente: 'frente' }, ...(divs ? [{ nome: 'Divisória', w: P - 2 * e, h, qtd: divs, componente: 'div-1' }] : [])
  ]
  return { comps, pecas, vao }
}
const CONTRA_MADEIRA = ['Não serve de banco, degrau, berço ou apoio para pessoas.', 'Não pendure na parede: este modelo só foi pensado para ficar apoiado.', 'O app não calcula quanto peso a peça aguenta. Use para objetos leves.', 'Não use madeira pintada antiga, tratada, mofada ou de origem desconhecida.']

const HOJE = '2026-12-21'
const paredesAmb = (p: Params) => tem(p, 'largura', 'profundidade')
const areaZona = (p: Params, id: string, nome: string, z: number, h = 10) => c(id, nome, 'zona', 0, 0, z, N(p, 'largura'), N(p, 'profundidade'), h)

const pisoModelo = (id: string, titulo: string, resumo: string, tags: string[], cat: string, s: string, medidas: [number, number], junta: number): Template => ({
  id, versao: 1, titulo, resumo, categoria: cat, locais: ['sala', 'quarto', 'cozinha', 'banheiro', 'varanda', 'casa'], tags, dificuldade: 2, risco: 'moderado', uso: 'planejamento', cena: 'ambiente', atualizado: HOJE,
  params: [...amb(false),
    dim('pecaL', 'Largura da peça', 30, 2000, medidas[0], 'Medida real da peça, na embalagem.', { confirmar: true }), dim('pecaC', 'Comprimento da peça', 30, 3000, medidas[1], 'Medida real da peça, na embalagem.', { confirmar: true }),
    dim('junta', 'Junta entre peças', 0, 20, junta, 'O fabricante informa a junta. Encaixe por clique é 0.', { min: 0 }),
    { k: 'caixa', nome: 'Área por caixa', ajuda: 'Escrita na embalagem.', un: 'm²', tipo: 'num', min: 0.1, max: 20, confirmar: true }, PERDA(10, 'Recortes e quebras. Quem vai instalar pode pedir mais.')],
  validar: p => tem(p, 'largura', 'profundidade', 'pecaL', 'pecaC') && N(p, 'pecaC') > Math.max(N(p, 'largura'), N(p, 'profundidade')) ? ['A peça é maior que o ambiente. Confira se digitou em milímetros.'] : [],
  contra: ['Assentar exige avaliar a base, o nível e a umidade. O app não ensina a instalação.', 'A paginação mostrada começa num canto; o instalador pode centralizar.'],
  montar: p => {
    const ok = tem(p, 'largura', 'profundidade'); const m2 = ok ? N(p, 'largura') * N(p, 'profundidade') / 1e6 : 0
    const pg = ok && tem(p, 'pecaL', 'pecaC') ? paginacao(N(p, 'largura'), N(p, 'profundidade'), N(p, 'pecaL'), N(p, 'pecaC'), N(p, 'junta')) : null
    return {
      propostos: ok ? [areaZona(p, 'piso-novo', 'Novo piso', 0)] : [],
      requisitos: ok ? [r({ id: 'pecas', spec: s, uso: m2, perda: N(p, 'perda'), embalagem: tem(p, 'caixa') ? N(p, 'caixa') : undefined, embalagemNome: 'caixa', formula: `${num(N(p, 'largura') / 1000)} m × ${num(N(p, 'profundidade') / 1000)} m`, componentes: ['piso-novo'], etapas: ['comprar', 'layout'] })] : [],
      tarefas: [conferirMedidas('do ambiente', ['largura', 'profundidade'], ['piso-novo']),
        t({ id: 'layout', fase: 'Planejar', titulo: 'Testar a posição das peças', objetivo: 'Evitar tiras finas nos cantos visíveis.', depende: ['medir'], componentes: ['piso-novo'], params: ['largura', 'profundidade', 'pecaL', 'pecaC', 'junta'], min: 30, ilustra: 'piso', ferramentas: ['Trena', 'Peças de amostra ou papelão cortado'], acoes: ['Peça amostras na loja ou corte papelão no tamanho da peça.', 'Coloque uma fileira solta a partir da porta.', 'Veja a largura do último recorte em cada lado.', 'Anote no Diário por onde você quer que o instalador comece.'], observar: pg ? [`Pela conta: ${pg.cols} colunas × ${pg.lins} linhas, com ${pg.cortadas} peças cortadas.`] : [], ajuda: 'Se sobrar uma tira muito fina, começar pelo centro costuma dividir o recorte entre os dois lados.', termos: ['paginacao'], licao: 'croqui' }),
        profissional('avaliar-base', 'Pedir avaliação da base', 'Saber se o piso atual aceita o novo.', ['Mostre ao instalador fotos do piso e conte se há peça solta, oca ou úmida.', 'Pergunte se é preciso remover o piso atual.'], ['piso-novo'], ['layout']),
        comprar(['avaliar-base'], 'Confira se todas as caixas têm o mesmo lote e tonalidade.'),
        profissional('instalar', 'Acompanhar a instalação', 'Receber o serviço conforme o combinado.', ['Entregue o croqui com a posição da primeira peça.', 'Observe alinhamento, peças trincadas e recortes.'], ['piso-novo'], ['comprar'])],
      premissas: ['Ambiente retangular. Para formato em L, some dois projetos.', pg ? `Paginação reta: ${pg.inteiras} peças inteiras e ${pg.cortadas} cortadas.` : 'Paginação depende das medidas.'],
      limitacoes: ['A quantidade é por área com folga; não substitui a paginação do instalador.'], conferencia: ['Peças do mesmo lote', 'Juntas alinhadas', 'Sem peça solta ou trincada visível'],
      resumo: ok ? [{ rotulo: 'Área', valor: `${num(m2)} m²` }, ...(pg ? [{ rotulo: 'Peças inteiras', valor: String(pg.inteiras) }, { rotulo: 'Peças cortadas', valor: String(pg.cortadas) }] : [])] : []
    }
  }
})

/* ---------- catálogo de modelos ---------- */
export const TEMPLATES: Template[] = [
  AGUA,
  {
    id: 'quiosque', versao: 1, titulo: 'Reformar um quiosque', resumo: 'Pintura, bancada, forro, iluminação e organização num só plano, com o que é seu e o que é do profissional.', categoria: 'quintal', locais: ['quiosque', 'varanda', 'externa'], tags: ['quiosque', 'área gourmet', 'reforma', 'bancada', 'forro', 'pintura', 'churrasqueira'], estilo: ['rústico'],
    dificuldade: 3, risco: 'moderado', uso: 'executavel', cena: 'ambiente', atualizado: HOJE,
    params: [...amb(), ...PINTURA, PERDA(10, 'Folga de tinta e forro.'),
      dim('bancadaC', 'Comprimento da bancada', 600, 6000, 2000, 'Quanto a bancada ocupa ao longo da parede.'), dim('bancadaP', 'Profundidade da bancada', 400, 1000, 600, 'Da parede até a borda. Confira o manual da pia e do cooktop.'), dim('bancadaA', 'Altura da bancada', 700, 1100, 900, 'Escolha com quem mais vai usar.'),
      { k: 'tampo', nome: 'Material do tampo', ajuda: 'Só para comparar no planejamento.', tipo: 'op', padrao: 'tampo-madeira', op: ['tampo-madeira', 'tampo-inox', 'tampo-pedra'].map(v => ({ v, nome: spec(v)!.nome })) },
      { k: 'forro', nome: 'Tipo de forro', ajuda: 'Só para comparar e estimar área.', tipo: 'op', padrao: 'forro-pvc', op: ['forro-pvc', 'forro-madeira', 'forro-gesso'].map(v => ({ v, nome: spec(v)!.nome })) },
      { k: 'luzes', nome: 'Pontos de luz desejados', ajuda: 'Só para marcar no croqui e pedir orçamento.', un: 'un', tipo: 'num', min: 0, max: 20, inteiro: true, padrao: 3 }],
    validar: p => tem(p, 'largura', 'profundidade') && N(p, 'bancadaC') > N(p, 'largura') ? ['A bancada é maior que a largura do ambiente.'] : tem(p, 'profundidade') && N(p, 'bancadaP') > N(p, 'profundidade') - 600 ? ['A bancada deixa menos de 60 cm livres para passar.'] : [],
    cenarios: [
      { id: 'economico', nome: 'Econômico', muda: { tampo: 'tampo-madeira', forro: 'forro-pvc', tinta: 'tinta-parede-fosca' }, porque: 'Materiais mais fáceis de encontrar cortados sob medida.', compromisso: 'Madeira perto de água pede manutenção regular do acabamento.' },
      { id: 'equilibrado', nome: 'Equilibrado', muda: { tampo: 'tampo-inox', forro: 'forro-pvc', tinta: 'tinta-parede-acetinada' }, porque: 'Superfícies simples de limpar em área de preparo.', compromisso: 'Inox mostra riscos e marcas de dedo.' },
      { id: 'superior', nome: 'Acabamento superior', muda: { tampo: 'tampo-pedra', forro: 'forro-madeira', tinta: 'tinta-parede-acetinada' }, porque: 'Pedra na bancada e madeira no teto.', compromisso: 'Pedra é pesada: o apoio precisa ser definido por profissional. Madeira no teto pede tratamento.' }],
    contra: ['Não altera paredes, pilares, rampa nem desníveis marcados como protegidos.', 'Forro, luz, água, gás e apoio da bancada são serviços de profissional.'],
    montar: p => {
      const ok = paredesAmb(p); const W = N(p, 'largura'), D = N(p, 'profundidade'), H = tem(p, 'altura') ? N(p, 'altura') : 2500
      const per = ok ? perimetro(W, D) : 0; const pc = ok ? pinturaCalc(p, per, ['area-pintura']) : { req: [], resumo: [] }
      const propostos: Component[] = []
      if (ok) {
        propostos.push(c('area-pintura', 'Paredes a pintar', 'zona', 0, 0, 0, W, 20, H), areaZona(p, 'forro-novo', 'Forro proposto', H - 20, 20))
        propostos.push(c('bancada', 'Bancada', 'bancada', 0, 0, 0, N(p, 'bancadaC'), N(p, 'bancadaP'), N(p, 'bancadaA'), { bind: { w: 'bancadaC', d: 'bancadaP', h: 'bancadaA' }, nota: 'Posição conceitual. Arraste no desenho.' }))
        const n = N(p, 'luzes'); for (let i = 0; i < n; i++) propostos.push(c(`luz-${i + 1}`, `Ponto de luz ${i + 1}`, 'luz', W * (i + 0.5) / n - 60, D / 2 - 60, H - 100, 120, 120, 80))
      }
      const m2 = W * D / 1e6
      return {
        propostos,
        requisitos: ok ? [...pc.req,
          r({ id: 'forro', spec: String(p.forro), uso: m2, perda: N(p, 'perda'), formula: `${num(W / 1000)} m × ${num(D / 1000)} m`, componentes: ['forro-novo'], etapas: ['prof-forro'], fase: 'Profissional', nota: 'Estimativa por área. Estrutura, perfis e fixação são definidos por quem instala.' }),
          r({ id: 'tampo', spec: String(p.tampo), uso: N(p, 'bancadaC') / 1000, embalagem: 1, embalagemNome: 'metro linear', formula: 'comprimento da bancada', componentes: ['bancada'], etapas: ['prof-bancada'], fase: 'Profissional', nota: 'Só o tampo. Apoio e recortes entram no orçamento do profissional.' }),
          ...(N(p, 'luzes') ? [r({ id: 'lampadas', spec: 'lampada', uso: N(p, 'luzes'), embalagem: 1, formula: '1 por ponto de luz', componentes: propostos.filter(x => x.kind === 'luz').map(x => x.id), etapas: ['prof-luz'], fase: 'Profissional' })] : []),
          r({ id: 'org', spec: 'organizador', uso: 3, embalagem: 1, formula: '3 grupos: preparo, limpeza e servir', etapas: ['organizar'], fase: 'Finalizar' })] : [],
        tarefas: [
          conferirMedidas('do quiosque', ['largura', 'profundidade', 'altura', 'aberturas']),
          t({ id: 'layout', fase: 'Planejar', titulo: 'Posicionar a bancada no croqui', objetivo: 'Achar um lugar que funcione sem mexer no que é protegido.', depende: ['medir'], componentes: ['bancada'], params: ['bancadaC', 'bancadaP', 'largura', 'profundidade'], min: 30, ilustra: 'croqui', licao: 'croqui', ferramentas: ['Fita crepe', 'Trena'],
            acoes: ['Abra Visualizar e arraste a bancada até o lugar desejado.', 'Confira se o app avisou alguma sobreposição.', 'Marque o contorno no chão com fita crepe, no tamanho real.', 'Ande em volta e simule abrir portas e carregar uma travessa.'], observar: ['Dá para passar sem encostar e nada protegido ficou coberto.'], parar: ['A bancada só cabe tirando parede, pilar ou rampa: mude o tamanho, não a construção.'], ajuda: 'A fita no chão mostra o espaço de verdade. Se apertar, diminua a bancada em Medidas e o plano se ajusta.' }),
          profissional('prof-bancada', 'Bancada, água e gás: pedir especificação', 'Definir apoio, fixação e ligações da bancada.', ['Leve as medidas da bancada e os manuais da pia e do cooktop.', 'Pergunte como a bancada será apoiada e em que parede.'], ['bancada'], ['layout']),
          profissional('prof-luz', 'Iluminação: contratar eletricista', 'Instalar os pontos de luz com segurança.', ['Leve o croqui com os pontos marcados.', 'Pergunte sobre proteção contra umidade em área externa.'], propostos.filter(x => x.kind === 'luz').map(x => x.id), ['layout']),
          profissional('prof-forro', 'Forro: avaliar e instalar', 'Verificar o que existe acima e instalar o forro.', ['Conte se há goteira ou madeira solta.', 'Combine que a parte elétrica do teto termina antes do forro fechar.'], ['forro-novo'], ['prof-luz']),
          comprar(['layout'], 'Compre a tinta primeiro. Forro, tampo e lâmpadas só depois do orçamento do profissional.'),
          ...pinturaTarefas(['area-pintura'], ['prof-forro', 'prof-bancada'], ['aberturas', 'demaos', 'rendimento', 'base', 'tinta', 'largura', 'profundidade', 'altura']),
          t({ id: 'organizar', fase: 'Finalizar', titulo: 'Organizar os utensílios', objetivo: 'Cada coisa perto de onde é usada.', depende: ['pint-final'], materiais: ['org'], componentes: ['bancada'], min: 45, ilustra: 'caixa', ferramentas: ['Etiquetas', 'Caneta'], acoes: ['Junte tudo em três grupos: preparo, limpeza e servir.', 'Doe ou descarte o que está quebrado.', 'Guarde produtos de limpeza longe de alimentos e do alcance de crianças.', 'Etiquete os cestos.'], observar: ['Dá para achar qualquer item sem tirar outro da frente.'], ajuda: 'Comece pelo grupo menor. Em dez minutos você já vê resultado.' })],
        premissas: ['As quatro paredes contam como pintáveis. Se há lado aberto, some-o em “Portas e janelas”.', 'Bancada reta. O croqui aceita outras peças manualmente.'],
        limitacoes: ['Conceito de layout: não é projeto estrutural, elétrico, hidráulico ou de gás.'], conferencia: ['Pintura uniforme de frente e de lado', 'Nada protegido foi alterado', 'Profissionais registrados nas etapas deles', 'Passagens livres'],
        resumo: ok ? [{ rotulo: 'Piso', valor: `${num(m2)} m²` }, ...pc.resumo, { rotulo: 'Bancada', valor: `${medida(N(p, 'bancadaC'))} × ${medida(N(p, 'bancadaP'))}` }] : []
      }
    }
  },
  {
    id: 'pintura', versao: 1, titulo: 'Pintar paredes internas', resumo: 'Calcula a tinta pelo rótulo e guia da inspeção à última demão.', categoria: 'pintura', locais: ['sala', 'quarto', 'cozinha', 'casa'], tags: ['pintura', 'tinta', 'parede', 'cor', 'repintar'], estilo: ['contemporâneo', 'minimalista'], dificuldade: 2, risco: 'moderado', uso: 'executavel', cena: 'ambiente', atualizado: HOJE,
    params: [...amb(), { k: 'escopo', nome: 'O que pintar', ajuda: 'Uma parede de destaque gasta menos.', tipo: 'op', padrao: 'todas', op: [{ v: 'todas', nome: 'Todas as paredes' }, { v: 'destaque', nome: 'Só uma parede (a da largura)' }] }, ...PINTURA, PERDA(10, 'Tinta que fica no rolo e na bandeja.')],
    validar: () => [], contra: ['Só para parede interna seca, firme e sem mofo.', 'Não serve para teto, fachada ou lugar que peça escada alta.'],
    cenarios: [
      { id: 'economico', nome: 'Econômico', muda: { escopo: 'destaque', tinta: 'tinta-parede-fosca' }, porque: 'Pinta só a parede principal.', compromisso: 'As outras paredes continuam como estão. Confira se as cores combinam.' },
      { id: 'equilibrado', nome: 'Equilibrado', muda: { escopo: 'todas', tinta: 'tinta-parede-fosca' }, porque: 'Ambiente inteiro com acabamento que disfarça imperfeições.', compromisso: 'Fosco pode marcar ao esfregar.' },
      { id: 'superior', nome: 'Acabamento superior', muda: { escopo: 'todas', tinta: 'tinta-parede-acetinada' }, porque: 'Superfície em geral mais fácil de limpar.', compromisso: 'O brilho leve evidencia ondulações da parede.' }],
    montar: p => {
      const ok = paredesAmb(p); const W = N(p, 'largura'), D = N(p, 'profundidade'), H = tem(p, 'altura') ? N(p, 'altura') : 2500, todas = p.escopo !== 'destaque'
      const pc = ok ? pinturaCalc(p, todas ? perimetro(W, D) : W, todas ? ['pp-n', 'pp-s', 'pp-l', 'pp-o'] : ['pp-n']) : { req: [], resumo: [] }
      const pr = ok ? [c('pp-n', 'Parede do fundo', 'zona', 0, 0, 0, W, 20, H), ...(todas ? [c('pp-s', 'Parede da frente', 'zona', 0, D - 20, 0, W, 20, H), c('pp-o', 'Parede esquerda', 'zona', 0, 0, 0, 20, D, H), c('pp-l', 'Parede direita', 'zona', W - 20, 0, 0, 20, D, H)] : [])] : []
      return { propostos: pr, requisitos: pc.req, tarefas: [conferirMedidas('das paredes', ['largura', 'profundidade', 'altura', 'aberturas', 'escopo']), comprar(), ...pinturaTarefas(pr.map(x => x.id), [], ['aberturas', 'demaos', 'rendimento', 'base', 'tinta', 'escopo', 'largura', 'profundidade', 'altura'])], premissas: ['Ambiente retangular, paredes retas até o teto.', 'Rendimento é o do rótulo; parede porosa ou cor forte gasta mais.'], limitacoes: ['Não inclui selador, massa ou correção de umidade: isso depende da inspeção.'], conferencia: ['Cor uniforme de frente e de lado', 'Contornos limpos', 'Código da cor salvo'], resumo: pc.resumo }
    }
  },
  {
    id: 'caixa', versao: 1, titulo: 'Caixa organizadora de madeira', resumo: 'Caixa aberta, com divisórias opcionais, para objetos leves. Aproveita retalhos.', categoria: 'madeira', locais: ['quarto', 'sala', 'garagem', 'lavanderia', 'cozinha'], tags: ['caixa', 'organizador', 'madeira', 'retalho', 'sobras', 'marcenaria', 'reaproveitar'], estilo: ['rústico', 'contemporâneo'], dificuldade: 2, risco: 'moderado', uso: 'executavel', cena: 'objeto', atualizado: HOJE,
    params: [dim('comprimento', 'Comprimento', 200, 800, 400, 'Medida de fora, lado maior.'), dim('profundidade', 'Profundidade', 150, 500, 300, 'Medida de fora, lado menor.'), dim('altura', 'Altura', 80, 400, 200, 'Do chão à borda.'), { k: 'divisorias', nome: 'Divisórias internas', ajuda: 'Zero para um vão só.', un: 'un', tipo: 'num', min: 0, max: 4, inteiro: true, padrao: 1 }, MATERIAL_MADEIRA, SERRA, ACAB],
    validar: p => { const e = spec(String(p.material))?.esp ?? 15; const v = (N(p, 'comprimento') - 2 * e - N(p, 'divisorias') * e) / (N(p, 'divisorias') + 1); return v < 50 ? ['Com tantas divisórias, cada vão fica com menos de 5 cm.'] : [] },
    contra: CONTRA_MADEIRA, cenarios: CEN_MADEIRA,
    montar: p => {
      const e = spec(String(p.material))!.esp!; const { comps, pecas, vao } = caixaPecas(N(p, 'comprimento'), N(p, 'profundidade'), N(p, 'altura'), e, N(p, 'divisorias'))
      const divs = comps.filter(x => x.id.startsWith('div-')).map(x => x.id)
      const m = marcenaria(p, pecas, [
        { id: 'colar-laterais', titulo: 'Colar as duas laterais na base', comps: ['base', 'lateral-e', 'lateral-d'], acoes: ['Passe um fio de cola na borda de baixo de cada lateral.', 'Apoie as laterais em cima da base, rentes às bordas.'], ajuda: 'As laterais ficam EM CIMA da base, não do lado dela. No desenho, são as duas peças destacadas em pé.' },
        { id: 'colar-frente', titulo: 'Colar a frente e o fundo', comps: ['frente', 'fundo'], acoes: ['Passe cola nas bordas de baixo e dos lados da frente e do fundo.', 'Encaixe-os entre as laterais.'], ajuda: 'Estas duas peças são mais curtas que a base porque cabem entre as laterais.' },
        ...(divs.length ? [{ id: 'colar-div', titulo: 'Encaixar as divisórias', comps: divs, acoes: [`Marque a lápis cada vão com ${medida(vao)}.`, 'Passe cola na base e nas pontas da divisória.', 'Encaixe de cima para baixo.'], ajuda: 'Corte um pedaço de papelão com a largura do vão e use como régua: fica igual dos dois lados.' }] : [])], 'da caixa')
      return { ...m, propostos: comps, premissas: [`Espessura de ${e} mm, a do material escolhido.`, 'Laterais apoiadas sobre a base; frente e fundo entre as laterais.', 'Tempo estimado para iniciante, sem contar secagem.'], limitacoes: ['Uso leve e apoiado no chão ou na mesa. Capacidade de carga não calculada.'], conferencia: ['Não balança', 'Emendas fechadas', 'Sem farpas'], resumo: [{ rotulo: 'Medida externa', valor: `${medida(N(p, 'comprimento'))} × ${medida(N(p, 'profundidade'))} × ${medida(N(p, 'altura'))}` }, { rotulo: 'Vão interno', valor: medida(vao) }, { rotulo: 'Peças', valor: String(comps.length) }] }
    }
  },
  {
    id: 'nicho', versao: 1, titulo: 'Nicho de chão', resumo: 'Cubo aberto na frente para livros finos, cestos e plantas pequenas. Fica apoiado no chão.', categoria: 'madeira', locais: ['sala', 'quarto', 'varanda'], tags: ['nicho', 'cubo', 'estante baixa', 'madeira', 'móvel simples', 'retalho'], estilo: ['minimalista', 'contemporâneo'], dificuldade: 2, risco: 'moderado', uso: 'executavel', cena: 'objeto', atualizado: HOJE,
    params: [dim('comprimento', 'Largura', 250, 700, 400, 'Medida de fora.'), dim('profundidade', 'Profundidade', 200, 450, 300, 'Medida de fora.'), dim('altura', 'Altura', 200, 600, 400, 'Do chão ao topo.'), MATERIAL_MADEIRA, SERRA, ACAB],
    validar: p => N(p, 'altura') > 1.6 * N(p, 'profundidade') ? ['Alto demais para a profundidade: pode tombar. Aumente a profundidade ou diminua a altura.'] : [],
    contra: ['Não empilhe: este modelo é para uma unidade apoiada no chão.', ...CONTRA_MADEIRA], cenarios: CEN_MADEIRA,
    montar: p => {
      const e = spec(String(p.material))!.esp!, L = N(p, 'comprimento'), P = N(p, 'profundidade'), A = N(p, 'altura')
      const comps = [c('base', 'Base', 'peca', 0, 0, 0, L, P, e, { bind: { w: 'comprimento', d: 'profundidade' }, explode: [0, 0, -1] }), c('lateral-e', 'Lateral esquerda', 'peca', 0, 0, e, e, P, A - 2 * e, { explode: [-1, 0, 0] }), c('lateral-d', 'Lateral direita', 'peca', L - e, 0, e, e, P, A - 2 * e, { explode: [1, 0, 0] }), c('fundo', 'Fundo', 'peca', e, 0, e, L - 2 * e, e, A - 2 * e, { explode: [0, -1, 0] }), c('topo', 'Topo', 'peca', 0, 0, A - e, L, P, e, { explode: [0, 0, 1] })]
      const pecas: Piece[] = [{ nome: 'Base e topo', w: L, h: P, qtd: 2, componente: 'base' }, { nome: 'Lateral', w: P, h: A - 2 * e, qtd: 2, componente: 'lateral-e' }, { nome: 'Fundo', w: L - 2 * e, h: A - 2 * e, qtd: 1, componente: 'fundo' }]
      const m = marcenaria(p, pecas, [
        { id: 'colar-laterais', titulo: 'Colar as laterais na base', comps: ['base', 'lateral-e', 'lateral-d'], acoes: ['Passe cola na borda de baixo das laterais.', 'Apoie-as sobre a base, rentes às bordas.'], ajuda: 'O lado aberto do nicho fica virado para você.' },
        { id: 'colar-fundo', titulo: 'Colar o fundo', comps: ['fundo'], acoes: ['Passe cola em três bordas do fundo: baixo e lados.', 'Encaixe entre as laterais, na parte de trás.'], ajuda: 'O fundo é o que impede o nicho de entortar para os lados. Não deixe de colocar.' },
        { id: 'colar-topo', titulo: 'Colar o topo', comps: ['topo'], acoes: ['Passe cola nas bordas de cima das laterais e do fundo.', 'Baixe o topo reto, sem arrastar.'], ajuda: 'Se o topo não assenta, um dos lados está mais alto: lixe a borda depois de secar, não force.' }], 'do nicho')
      return { ...m, propostos: comps, premissas: [`Espessura de ${e} mm.`, 'Fundo com o mesmo material das laterais.'], limitacoes: ['Apoiado no chão, objetos leves. Capacidade de carga não calculada.'], conferencia: ['Não balança nem tomba com leve toque', 'Emendas fechadas'], resumo: [{ rotulo: 'Medida externa', valor: `${medida(L)} × ${medida(P)} × ${medida(A)}` }, { rotulo: 'Peças', valor: '5' }] }
    }
  },
  {
    id: 'bandeja', versao: 1, titulo: 'Bandeja para ferramentas leves', resumo: 'Bandeja rasa com três vãos para deixar trena, lápis e chaves pequenas à mão na bancada.', categoria: 'garagem', locais: ['garagem'], tags: ['ferramentas', 'bandeja', 'organizador de ferramentas', 'oficina', 'madeira'], estilo: ['industrial'], dificuldade: 2, risco: 'moderado', uso: 'executavel', cena: 'objeto', atualizado: HOJE,
    params: [dim('comprimento', 'Comprimento', 250, 600, 450, 'Medida de fora.'), dim('profundidade', 'Profundidade', 150, 350, 250, 'Medida de fora.'), dim('altura', 'Altura', 60, 140, 90, 'Rasa, para enxergar tudo.'), MATERIAL_MADEIRA, SERRA, ACAB],
    validar: () => [], contra: CONTRA_MADEIRA, cenarios: CEN_MADEIRA,
    montar: p => {
      const e = spec(String(p.material))!.esp!; const { comps, pecas, vao } = caixaPecas(N(p, 'comprimento'), N(p, 'profundidade'), N(p, 'altura'), e, 2)
      const m = marcenaria(p, pecas, [
        { id: 'colar-laterais', titulo: 'Colar as laterais na base', comps: ['base', 'lateral-e', 'lateral-d'], acoes: ['Passe cola na borda de baixo das laterais.', 'Apoie-as sobre a base.'], ajuda: 'São as duas peças mais curtas em pé, uma em cada ponta.' },
        { id: 'colar-frente', titulo: 'Colar frente e fundo', comps: ['frente', 'fundo'], acoes: ['Passe cola em três bordas de cada peça.', 'Encaixe entre as laterais.'], ajuda: 'Frente e fundo são iguais: tanto faz a ordem.' },
        { id: 'colar-div', titulo: 'Colar as duas divisórias', comps: ['div-1', 'div-2'], acoes: [`Marque vãos de ${medida(vao)}.`, 'Teste a trena e as chaves nos vãos antes de colar.', 'Passe cola e encaixe.'], ajuda: 'Você pode mudar a posição das divisórias agora, sem alterar os cortes.' }], 'da bandeja')
      return { ...m, propostos: comps, premissas: [`Espessura de ${e} mm.`, 'Três vãos iguais.'], limitacoes: ['Para ferramentas manuais leves. Não é maleta de transporte.'], conferencia: ['Não balança', 'Ferramentas cabem nos vãos'], resumo: [{ rotulo: 'Vão interno', valor: medida(vao) }, { rotulo: 'Peças', valor: String(comps.length) }] }
    }
  },
  {
    id: 'gaveta', versao: 1, titulo: 'Divisórias para gaveta', resumo: 'Tiras encaixadas em grade, sem cola na gaveta e sem ferramenta elétrica.', categoria: 'organizacao', locais: ['cozinha', 'quarto', 'banheiro'], tags: ['gaveta', 'divisória', 'organizador', 'papelão', 'talheres', 'meias'], dificuldade: 1, risco: 'baixo', uso: 'executavel', cena: 'objeto', atualizado: HOJE,
    params: [dim('comprimento', 'Largura interna da gaveta', 150, 1000, undefined, 'Meça por dentro, no fundo da gaveta.', { confirmar: true }), dim('profundidade', 'Profundidade interna', 150, 700, undefined, 'Meça por dentro, da frente ao fundo.', { confirmar: true }), dim('altura', 'Altura das tiras', 30, 200, 70, 'Um pouco menor que a altura livre da gaveta.'), { k: 'colunas', nome: 'Colunas', ajuda: 'Vãos na largura.', un: 'un', tipo: 'num', min: 1, max: 6, inteiro: true, padrao: 3 }, { k: 'linhas', nome: 'Linhas', ajuda: 'Vãos na profundidade.', un: 'un', tipo: 'num', min: 1, max: 6, inteiro: true, padrao: 2 }],
    validar: p => [...(N(p, 'colunas') * N(p, 'linhas') < 2 ? ['Escolha pelo menos dois vãos.'] : []), ...(tem(p, 'comprimento') && N(p, 'comprimento') / N(p, 'colunas') < 40 ? ['As colunas ficam com menos de 4 cm.'] : [])], contra: ['Papelão não vai bem em gaveta úmida ou com alimentos sem embalagem.'],
    montar: p => {
      const ok = tem(p, 'comprimento', 'profundidade'); const L = N(p, 'comprimento') - 4, P = N(p, 'profundidade') - 4, A = N(p, 'altura'), nc = N(p, 'colunas') - 1, nl = N(p, 'linhas') - 1, e = 5
      const comps: Component[] = []; const pecas: Piece[] = []
      if (ok) {
        for (let i = 0; i < nc; i++) comps.push(c(`col-${i + 1}`, `Tira em pé ${i + 1}`, 'peca', L * (i + 1) / (nc + 1) - e / 2, 0, 0, e, P, A, { explode: [0, 0, 1] }))
        for (let i = 0; i < nl; i++) comps.push(c(`lin-${i + 1}`, `Tira deitada ${i + 1}`, 'peca', 0, P * (i + 1) / (nl + 1) - e / 2, 0, L, e, A, { explode: [0, 0, -1] }))
        if (nc) pecas.push({ nome: 'Tira da profundidade', w: P, h: A, qtd: nc, componente: 'col-1' }); if (nl) pecas.push({ nome: 'Tira da largura', w: L, h: A, qtd: nl, componente: 'lin-1' })
      }
      const ids = comps.map(x => x.id), pk = ['comprimento', 'profundidade', 'altura', 'colunas', 'linhas']
      return {
        propostos: comps, requisitos: ok && pecas.length ? [r({ id: 'chapa', spec: 'papelao-5', unidade: 'm²', uso: pecas.reduce((s, x) => s + x.w * x.h * x.qtd, 0) / 1e6, pecas, corte: 1, formula: 'soma das tiras', componentes: ids, etapas: ['riscar'] })] : [],
        tarefas: [conferirMedidas('por dentro da gaveta', pk, ids),
          t({ id: 'esvaziar', fase: 'Preparar', titulo: 'Esvaziar e agrupar', objetivo: 'Decidir quantos vãos você precisa de verdade.', depende: ['medir'], min: 15, ilustra: 'caixa', acoes: ['Tire tudo da gaveta.', 'Junte objetos parecidos e separe o que vai sair.', 'Conte os grupos e ajuste colunas e linhas em Medidas.', 'Limpe a gaveta com pano levemente úmido e deixe secar.'], observar: ['O número de vãos é igual ou maior que o de grupos.'], ajuda: 'Comece pelos objetos mais compridos: eles definem o vão maior.' }),
          t({ id: 'riscar', fase: 'Executar', titulo: 'Riscar e cortar as tiras', objetivo: 'Cortar tiras retas no tamanho do plano.', depende: ['esvaziar'], componentes: ids, materiais: ['chapa'], params: pk, min: 25, ilustra: 'pecas', ferramentas: ['Régua', 'Lápis', 'Tesoura forte'], acoes: ['Risque as tiras no papelão com a régua.', 'Corte devagar, com a tesoura aberta até o fundo.', ...pecas.map(x => `Faça ${x.qtd} de ${medida(x.w)} × ${medida(x.h)}.`)], observar: ['As tiras ficam em pé dentro da gaveta sem dobrar.'], parar: ['O papelão está úmido, mofado ou com cheiro.'], ajuda: 'Se a tira ficou 2 ou 3 mm maior, apare a ponta. Se ficou menor, dobre um pedacinho de papel na ponta.' }),
          ...(nc && nl ? [t({ id: 'encaixes', fase: 'Executar', titulo: 'Cortar os encaixes', objetivo: 'Fazer as tiras cruzarem sem cola.', depende: ['riscar'], componentes: ids, params: pk, min: 20, ilustra: 'encaixe', ferramentas: ['Régua', 'Lápis', 'Tesoura'], acoes: [`Nas tiras da profundidade, marque um corte a cada ${medida(P / (nl + 1))}.`, `Nas tiras da largura, marque um corte a cada ${medida(L / (nc + 1))}.`, `Corte só até a metade da altura (${medida(A / 2)}), com 5 mm de largura.`, 'Encaixe uma tira por cima da outra.'], observar: ['O topo das duas tiras fica na mesma altura.'], ajuda: 'Numa tira o corte vem de cima; na outra, de baixo. É como cruzar duas cartas.' })] : []),
          t({ id: 'colocar', fase: 'Finalizar', titulo: 'Colocar na gaveta', objetivo: 'Guardar tudo de volta com lógica.', depende: [nc && nl ? 'encaixes' : 'riscar'], componentes: ids, min: 10, ilustra: 'caixa', acoes: ['Baixe a grade até o fundo.', 'Abra e feche a gaveta para ver se nada raspa.', 'Guarde na frente o que usa todo dia.'], observar: ['A gaveta fecha inteira.'], ajuda: 'Se raspa em cima, diminua a altura das tiras em 1 cm.' })],
        premissas: ['Folga de 4 mm para a grade entrar.', 'Tiras de 5 mm de espessura.'], limitacoes: ['Para objetos leves.'], conferencia: ['Gaveta fecha', 'Cada grupo tem um vão'], resumo: ok ? [{ rotulo: 'Vãos', valor: String((nc + 1) * (nl + 1)) }, { rotulo: 'Cada vão', valor: `${medida(L / (nc + 1))} × ${medida(P / (nl + 1))}` }] : []
      }
    }
  },
  pisoModelo('ceramica', 'Calcular piso ou azulejo', 'Quantas caixas comprar e como ficam os recortes.', ['revestimento', 'cerâmica', 'porcelanato', 'azulejo', 'piso', 'paginação'], 'pisos', 'revestimento', [600, 600], 3),
  pisoModelo('laminado', 'Calcular piso laminado', 'Área, caixas e recortes de réguas laminadas.', ['laminado', 'piso', 'régua', 'madeira'], 'pisos', 'piso-laminado', [190, 1200], 0),
  pisoModelo('vinilico', 'Calcular piso vinílico em régua', 'Área, caixas e recortes de réguas vinílicas.', ['vinílico', 'piso', 'régua', 'PVC'], 'pisos', 'piso-vinilico', [180, 1220], 0),
  {
    id: 'rodape', versao: 1, titulo: 'Calcular rodapés', resumo: 'Metros e barras de rodapé, descontando as portas.', categoria: 'pisos', locais: ['sala', 'quarto', 'casa'], tags: ['rodapé', 'acabamento', 'barra', 'perímetro'], dificuldade: 1, risco: 'baixo', uso: 'planejamento', cena: 'ambiente', atualizado: HOJE,
    params: [...amb(false), dim('vaos', 'Soma das larguras das portas', 0, 20000, undefined, 'Meça cada vão e some.', { confirmar: true }), dim('barra', 'Comprimento da barra', 500, 4000, 2400, 'Medida da peça na loja.', { confirmar: true }), PERDA(10, 'Cortes de canto.')],
    validar: p => tem(p, 'largura', 'profundidade', 'vaos') && N(p, 'vaos') >= 2 * (N(p, 'largura') + N(p, 'profundidade')) ? ['Os vãos são maiores que o perímetro.'] : [], contra: ['Furar parede pode atingir canos e fios. Fixação fica com quem vai instalar.'],
    montar: p => {
      const ok = tem(p, 'largura', 'profundidade', 'vaos', 'barra'), W = N(p, 'largura'), D = N(p, 'profundidade')
      const k = ok ? rodape(perimetro(W, D) / 1000, N(p, 'vaos') / 1000, N(p, 'barra') / 1000, N(p, 'perda')) : null
      return { propostos: ok ? [c('rod', 'Rodapé', 'zona', 0, 0, 0, W, D, 80)] : [], requisitos: k ? [r({ id: 'rodape', spec: 'rodape', uso: k.util, perda: N(p, 'perda'), embalagem: N(p, 'barra') / 1000, embalagemNome: 'barra', formula: `perímetro − ${num(N(p, 'vaos') / 1000)} m de vãos`, componentes: ['rod'], etapas: ['comprar'] })] : [], tarefas: [conferirMedidas('das paredes e portas', ['largura', 'profundidade', 'vaos'], ['rod']), comprar(['medir'], 'Leve uma foto do piso e da parede para comparar a cor.'), profissional('instalar', 'Combinar a instalação', 'Fixar sem atingir canos ou fios.', ['Pergunte se a fixação será por cola ou parafuso.', 'Mostre onde ficam tomadas e pontos de água.'], ['rod'], ['comprar'])], premissas: ['Ambiente retangular.'], limitacoes: ['Não calcula ângulos dos cantos.'], conferencia: ['Emendas alinhadas', 'Sem vãos junto ao piso'], resumo: k ? [{ rotulo: 'Metros úteis', valor: `${num(k.util)} m` }, { rotulo: 'Barras', valor: String(k.pecas) }] : [] }
    }
  },
  {
    id: 'forro', versao: 1, titulo: 'Planejar um forro', resumo: 'Compara acabamentos, estima área e prepara o pedido ao instalador.', categoria: 'forros', locais: ['sala', 'cozinha', 'banheiro', 'quiosque', 'varanda'], tags: ['forro', 'teto', 'gesso', 'PVC', 'drywall'], dificuldade: 2, risco: 'especializado', uso: 'planejamento', cena: 'ambiente', atualizado: HOJE,
    params: [...amb(), { k: 'forro', nome: 'Tipo', ajuda: 'Para comparar.', tipo: 'op', padrao: 'forro-pvc', op: ['forro-pvc', 'forro-madeira', 'forro-gesso'].map(v => ({ v, nome: spec(v)!.nome })) }, { k: 'caixa', nome: 'Área por embalagem', ajuda: 'Informada pela loja.', un: 'm²', tipo: 'num', min: 0.1, max: 50, confirmar: true }, PERDA(10, 'Recortes.')],
    validar: p => tem(p, 'altura') && N(p, 'altura') < 2400 ? ['O teto já é baixo. O forro vai reduzir mais: pergunte quanto ao instalador.'] : [], contra: ['A instalação é em altura e pode esconder fios e estrutura. O app só planeja.'],
    cenarios: [{ id: 'economico', nome: 'Econômico', muda: { forro: 'forro-pvc' }, porque: 'Peças leves e prontas.', compromisso: 'Aparência de plástico e emendas visíveis.' }, { id: 'equilibrado', nome: 'Equilibrado', muda: { forro: 'forro-gesso' }, porque: 'Superfície lisa e contínua.', compromisso: 'Precisa de pintura e não tolera goteira.' }, { id: 'superior', nome: 'Acabamento superior', muda: { forro: 'forro-madeira' }, porque: 'Aspecto natural.', compromisso: 'Pede tratamento e manutenção.' }],
    montar: p => {
      const ok = tem(p, 'largura', 'profundidade'), H = tem(p, 'altura') ? N(p, 'altura') : 2500, m2 = N(p, 'largura') * N(p, 'profundidade') / 1e6
      return { propostos: ok ? [areaZona(p, 'forro-novo', 'Forro proposto', H - 20, 20)] : [], requisitos: ok ? [r({ id: 'forro', spec: String(p.forro), uso: m2, perda: N(p, 'perda'), embalagem: tem(p, 'caixa') ? N(p, 'caixa') : undefined, formula: 'largura × profundidade', componentes: ['forro-novo'], etapas: ['prof-forro'], nota: 'Perfis, fixação e acabamentos são definidos pelo instalador.' })] : [], tarefas: [conferirMedidas('do teto, medindo pelo chão', ['largura', 'profundidade', 'altura'], ['forro-novo']), t({ id: 'observar', fase: 'Planejar', titulo: 'Olhar o teto pelo chão', objetivo: 'Reunir informação para o instalador.', depende: ['medir'], componentes: ['forro-novo'], min: 15, ilustra: 'prancheta', ferramentas: ['Celular'], acoes: ['Fotografe o teto inteiro, do chão.', 'Anote manchas, goteiras e luminárias.', 'Não suba nem abra nada.'], observar: ['Fotos de todos os cantos no Diário.'], parar: ['O teto está cedendo ou pingando: saia de baixo e peça vistoria.'], ajuda: 'O instalador vai querer saber: altura, tipo de telhado ou laje, onde estão as luzes e se já houve goteira.' }), profissional('prof-forro', 'Contratar a instalação', 'Instalar com segurança e na ordem certa.', ['Combine eletricista antes do forro fechar.', 'Pergunte como será o acesso para manutenção.'], ['forro-novo'], ['observar'])], premissas: ['Teto retangular e plano.'], limitacoes: ['Área é estimativa; não substitui a paginação nem a verificação da estrutura.'], conferencia: ['Sem ondulação visível', 'Luzes funcionando'], resumo: ok ? [{ rotulo: 'Área', valor: `${num(m2)} m²` }] : [] }
    }
  },
  {
    id: 'bancada', versao: 1, titulo: 'Planejar uma bancada', resumo: 'Layout reto ou em L para cozinha ou área gourmet, pronto para o orçamento.', categoria: 'bancadas', locais: ['cozinha', 'quiosque', 'varanda', 'lavanderia'], tags: ['bancada', 'pia', 'cooktop', 'cozinha', 'balcão', 'layout'], estilo: ['contemporâneo'], dificuldade: 2, risco: 'especializado', uso: 'planejamento', cena: 'ambiente', atualizado: HOJE,
    params: [...amb(), { k: 'forma', nome: 'Formato', ajuda: 'Em L usa também a parede lateral.', tipo: 'op', padrao: 'reta', op: [{ v: 'reta', nome: 'Reta' }, { v: 'L', nome: 'Em L' }] }, dim('bancadaC', 'Comprimento', 600, 6000, 2000, 'Lado principal.'), dim('bancadaL', 'Comprimento do lado do L', 600, 4000, 1400, 'Só vale no formato em L, contando o canto.'), dim('bancadaP', 'Profundidade', 400, 900, 600, 'Confira a exigida pela pia e pelo cooktop.'), dim('bancadaA', 'Altura', 700, 1100, 900, 'Teste com quem vai usar.'), { k: 'tampo', nome: 'Tampo', ajuda: 'Para comparar.', tipo: 'op', padrao: 'tampo-inox', op: ['tampo-madeira', 'tampo-inox', 'tampo-pedra'].map(v => ({ v, nome: spec(v)!.nome })) }],
    validar: p => [...(tem(p, 'largura') && N(p, 'bancadaC') > N(p, 'largura') ? ['A bancada é maior que a parede.'] : []), ...(p.forma === 'L' && tem(p, 'profundidade') && N(p, 'bancadaL') > N(p, 'profundidade') ? ['O lado do L é maior que a parede lateral.'] : [])], contra: ['Apoio, fixação, água e gás são de profissional.', 'Distâncias do cooktop: siga o manual do aparelho.'],
    cenarios: [{ id: 'economico', nome: 'Econômico', muda: { tampo: 'tampo-madeira' }, porque: 'Material leve e fácil de cortar.', compromisso: 'Precisa de proteção contra água.' }, { id: 'equilibrado', nome: 'Equilibrado', muda: { tampo: 'tampo-inox' }, porque: 'Limpeza simples.', compromisso: 'Marca e risca.' }, { id: 'superior', nome: 'Acabamento superior', muda: { tampo: 'tampo-pedra' }, porque: 'Superfície dura.', compromisso: 'Pesada: exige apoio especificado.' }],
    montar: p => {
      const L = p.forma === 'L', bp = N(p, 'bancadaP'), ok = tem(p, 'largura', 'profundidade'), lin = N(p, 'bancadaC') + (L ? N(p, 'bancadaL') - bp : 0)
      const pr = ok ? [c('bancada', 'Bancada', 'bancada', 0, 0, 0, N(p, 'bancadaC'), bp, N(p, 'bancadaA'), { bind: { w: 'bancadaC', d: 'bancadaP', h: 'bancadaA' } }), ...(L ? [c('bancada-l', 'Lado do L', 'bancada', 0, bp, 0, bp, N(p, 'bancadaL') - bp, N(p, 'bancadaA'))] : [])] : []
      return { propostos: pr, requisitos: [r({ id: 'tampo', spec: String(p.tampo), uso: lin / 1000, embalagem: 1, embalagemNome: 'metro linear', formula: L ? 'lado principal + lado do L − canto repetido' : 'comprimento', componentes: pr.map(x => x.id), etapas: ['prof-bancada'] })], tarefas: [conferirMedidas('da parede da bancada', ['largura', 'profundidade'], pr.map(x => x.id)), t({ id: 'simular', fase: 'Planejar', titulo: 'Simular no chão e na altura', objetivo: 'Sentir o tamanho antes de comprar.', depende: ['medir'], componentes: pr.map(x => x.id), params: ['bancadaC', 'bancadaP', 'bancadaA', 'forma', 'bancadaL'], min: 25, ilustra: 'fita', ferramentas: ['Fita crepe', 'Trena'], acoes: ['Marque o contorno no chão com fita.', 'Cole uma tira de fita na parede na altura escolhida.', 'Finja picar um legume nessa altura: os ombros devem ficar soltos.', 'Abra portas e gavetas próximas.'], observar: ['Ombros relaxados e passagem livre.'], ajuda: 'Se a pessoa mais alta e a mais baixa discordam, escolha a altura de quem usa mais.' }), profissional('prof-bancada', 'Pedir especificação e orçamento', 'Definir apoio, fixação, água, esgoto e gás.', ['Separe os manuais da pia e do cooktop.', 'Pergunte como a carga chega ao chão ou à parede.'], pr.map(x => x.id), ['simular'])], premissas: ['Encostada no canto superior esquerdo do croqui; arraste para mudar.'], limitacoes: ['Sem dimensionamento estrutural.'], conferencia: ['Nível visual', 'Vedação sem falhas', 'Manual dos aparelhos respeitado'], resumo: [{ rotulo: 'Metros lineares', valor: `${num(lin / 1000)} m` }] }
    }
  },
  {
    id: 'canteiro', versao: 1, titulo: 'Canteiro ornamental baixo', resumo: 'Borda modular, terra e mudas para um canteiro de até 30 cm.', categoria: 'jardim', locais: ['jardim', 'externa'], tags: ['canteiro', 'jardim', 'horta', 'plantas', 'substrato'], estilo: ['rústico'], dificuldade: 1, risco: 'baixo', uso: 'executavel', cena: 'objeto', atualizado: HOJE,
    params: [dim('comprimento', 'Comprimento', 400, 5000, 1500, 'Lado maior.', { confirmar: true }), dim('profundidade', 'Largura', 300, 1200, 600, 'Você precisa alcançar o meio sem pisar na terra.', { confirmar: true }), dim('altura', 'Altura da borda', 80, 300, 200, 'Até 30 cm. Acima disso vira contenção.'), dim('espacamento', 'Distância entre mudas', 100, 1000, 300, 'Está na etiqueta da muda.', { confirmar: true }), { k: 'saco', nome: 'Litros por saco de substrato', ajuda: 'Escrito no saco.', un: 'L', tipo: 'num', min: 1, max: 200, confirmar: true }, PERDA(10, 'A terra assenta depois de molhada.')],
    validar: p => N(p, 'espacamento') > N(p, 'comprimento') ? ['A distância entre mudas é maior que o canteiro.'] : [], contra: ['Só em terreno plano. Não segura barranco nem encosta.', 'Não encoste terra na parede da casa: leva umidade.'],
    montar: p => {
      const L = N(p, 'comprimento'), P = N(p, 'profundidade'), A = N(p, 'altura'), e = 30, terra = Math.max(20, A - 40), litros = (L - 2 * e) * (P - 2 * e) * terra / 1e6, s = N(p, 'espacamento')
      const cx = Math.max(1, Math.floor(L / s)), cy = Math.max(1, Math.floor(P / s)), mudas = cx * cy
      const pr = [c('borda-f', 'Borda da frente', 'peca', 0, P - e, 0, L, e, A, { explode: [0, 1, 0] }), c('borda-t', 'Borda de trás', 'peca', 0, 0, 0, L, e, A, { explode: [0, -1, 0] }), c('borda-e', 'Borda esquerda', 'peca', 0, e, 0, e, P - 2 * e, A, { explode: [-1, 0, 0] }), c('borda-d', 'Borda direita', 'peca', L - e, e, 0, e, P - 2 * e, A, { explode: [1, 0, 0] }), c('terra', 'Substrato', 'peca', e, e, 0, L - 2 * e, P - 2 * e, terra, { explode: [0, 0, 1] })]
      const bordas = pr.slice(0, 4).map(x => x.id)
      return { propostos: pr, requisitos: [r({ id: 'borda', spec: 'borda-canteiro', uso: 2 * (L + P) / 1000, formula: '2 × (comprimento + largura)', componentes: bordas, etapas: ['bordas'] }), r({ id: 'substrato', spec: 'substrato', uso: litros, perda: N(p, 'perda'), embalagem: tem(p, 'saco') ? N(p, 'saco') : undefined, embalagemNome: 'saco', formula: `espaço interno × ${medida(terra)} de altura`, componentes: ['terra'], etapas: ['encher'] }), r({ id: 'mudas', spec: 'muda', uso: mudas, embalagem: 1, formula: `${cx} × ${cy} pela distância da etiqueta`, etapas: ['plantar'] })],
        tarefas: [conferirMedidas('do lugar do canteiro', ['comprimento', 'profundidade'], bordas), t({ id: 'observar-sol', fase: 'Planejar', titulo: 'Observar o sol', objetivo: 'Escolher plantas que aguentem o lugar.', depende: ['medir'], min: 10, ilustra: 'planta', acoes: ['Olhe o local de manhã, ao meio-dia e à tarde.', 'Anote quantas horas bate sol direto.', 'Mostre a anotação na loja de plantas.'], observar: ['Você sabe se é sol pleno, meia-sombra ou sombra.'], ajuda: 'Regra prática para conversar na loja: diga quantas horas de sol direto por dia. A etiqueta da muda traz a necessidade dela.' }), comprar(['observar-sol']),
          t({ id: 'limpar', fase: 'Preparar', titulo: 'Limpar e nivelar por cima', objetivo: 'Base plana, sem cavar.', depende: ['comprar'], componentes: bordas, min: 40, ilustra: 'planta', ferramentas: ['Rastelo', 'Luvas', 'Calçado fechado'], acoes: ['Calce luvas e sapato fechado.', 'Tire mato, pedras e raízes soltas da superfície.', 'Puxe a terra com o rastelo até ficar plana.'], observar: ['A borda apoiada não balança.'], parar: ['Apareceu cano, fio, tampa ou entulho: não cave.', 'O terreno é inclinado.'], ajuda: 'Não é para cavar fundo. Só alisar a superfície.' }),
          t({ id: 'bordas', fase: 'Executar', titulo: 'Montar as bordas', objetivo: 'Fechar o contorno.', depende: ['limpar'], componentes: bordas, materiais: ['borda'], params: ['comprimento', 'profundidade', 'altura'], min: 30, ilustra: 'encaixe', ferramentas: ['Trena'], acoes: ['Encaixe os módulos como o fabricante mostra.', 'Comece por um canto e siga em volta.', 'Meça as duas diagonais.'], observar: ['Diagonais iguais, com até 2 cm de diferença.'], ajuda: 'Se as diagonais não batem, empurre de leve o canto da diagonal maior para dentro.' }),
          t({ id: 'encher', fase: 'Executar', titulo: 'Encher de substrato', objetivo: 'Camada solta, na altura certa.', depende: ['bordas'], componentes: ['terra'], materiais: ['substrato'], params: ['comprimento', 'profundidade', 'altura'], min: 30, ilustra: 'planta', ferramentas: ['Pá pequena', 'Luvas', 'Máscara para pó'], acoes: ['Abra os sacos ao ar livre, longe do rosto.', 'Despeje e espalhe sem pisar.', 'Pare 4 cm abaixo da borda.', 'Regue devagar e complete se baixar.'], observar: ['Terra úmida, sem poça.'], parar: ['O substrato tem mofo ou cheiro forte.'], ajuda: 'Levante os sacos com os joelhos dobrados, ou use uma pá para tirar aos poucos.' }),
          t({ id: 'plantar', fase: 'Executar', titulo: 'Plantar as mudas', objetivo: 'Dar espaço para crescerem.', depende: ['encher'], componentes: ['terra'], materiais: ['mudas'], params: ['espacamento'], min: 30, ilustra: 'planta', ferramentas: ['Pazinha', 'Regador'], acoes: [`Posicione as mudas ainda no pote, a ${medida(s)} uma da outra.`, 'Abra um buraco do tamanho do torrão.', 'Tire a muda apertando o pote, sem puxar o caule.', 'Cubra, firme de leve e regue.'], observar: ['O topo do torrão fica rente à terra.'], ajuda: 'Torrão é a terra presa nas raízes. Ele entra inteiro no buraco.' })],
        premissas: [`Terra até 4 cm da borda: ${medida(terra)}.`, 'Mudas em fileiras retas.'], limitacoes: ['Ornamental, em terreno plano.'], conferencia: ['Água escoa em poucos minutos', 'Terra não encosta na casa'], resumo: [{ rotulo: 'Substrato', valor: `${num(litros, 0)} L` }, { rotulo: 'Mudas', valor: String(mudas) }] }
    }
  },
  {
    id: 'vasos', versao: 1, titulo: 'Fileira de vasos', resumo: 'Quantos vasos cabem, quanto de terra e onde pôr.', categoria: 'jardim', locais: ['varanda', 'jardim', 'sala', 'externa'], tags: ['vasos', 'plantas', 'varanda', 'jardim', 'paisagismo'], estilo: ['contemporâneo'], dificuldade: 1, risco: 'baixo', uso: 'executavel', cena: 'objeto', atualizado: HOJE,
    params: [dim('comprimento', 'Espaço disponível', 300, 10000, 1800, 'Comprimento onde os vasos vão ficar.', { confirmar: true }), dim('diametro', 'Diâmetro do vaso', 100, 600, 300, 'Boca do vaso, por fora.', { confirmar: true }), dim('altura', 'Altura do vaso', 80, 600, 280, 'Por fora.', { confirmar: true }), dim('folga', 'Espaço entre vasos', 0, 1000, 100, 'Para as folhas respirarem.'), { k: 'saco', nome: 'Litros por saco', ajuda: 'Escrito no saco.', un: 'L', tipo: 'num', min: 1, max: 200, confirmar: true }, PERDA(5, 'Terra que cai fora.')],
    validar: p => N(p, 'diametro') > N(p, 'comprimento') ? ['O vaso é maior que o espaço.'] : [], contra: ['Em sacada, confirme com o condomínio o peso permitido. Vaso molhado pesa bastante.', 'Nunca apoie vasos em parapeito.'],
    montar: p => {
      const D = N(p, 'diametro'), H = N(p, 'altura'), n = Math.floor((N(p, 'comprimento') + N(p, 'folga')) / (D + N(p, 'folga'))), Ri = D / 2 - 10, vol = Math.PI * Ri * Ri * Math.max(10, H - 30) * 0.8 / 1e6
      const pr = Array.from({ length: Math.min(n, 60) }, (_, i) => c(`vaso-${i + 1}`, `Vaso ${i + 1}`, 'vaso', i * (D + N(p, 'folga')), 0, 0, D, D, H, { explode: [0, 0, 1] })), ids = pr.map(x => x.id)
      return { propostos: pr, requisitos: [r({ id: 'vasos', spec: 'vaso', uso: n, embalagem: 1, formula: '(espaço + folga) ÷ (diâmetro + folga)', componentes: ids, etapas: ['posicionar'] }), r({ id: 'argila', spec: 'argila', uso: n * vol * 0.15, formula: '15% do volume de cada vaso', etapas: ['encher'] }), r({ id: 'substrato', spec: 'substrato', uso: n * vol * 0.85, perda: N(p, 'perda'), embalagem: tem(p, 'saco') ? N(p, 'saco') : undefined, embalagemNome: 'saco', formula: '85% do volume de cada vaso', etapas: ['encher'] }), r({ id: 'mudas', spec: 'muda', uso: n, embalagem: 1, formula: '1 por vaso', etapas: ['plantar'] })],
        tarefas: [conferirMedidas('do lugar', ['comprimento', 'diametro', 'folga'], ids), comprar(), t({ id: 'posicionar', fase: 'Preparar', titulo: 'Posicionar os vasos vazios', objetivo: 'Mover agora, enquanto estão leves.', depende: ['comprar'], componentes: ids, materiais: ['vasos'], params: ['comprimento', 'diametro', 'folga'], min: 15, ilustra: 'planta', acoes: ['Coloque o pratinho e o vaso no lugar final.', `Deixe ${medida(N(p, 'folga'))} entre eles.`, 'Confira se o furo do fundo está livre.'], observar: ['A passagem continua livre.'], parar: ['O piso da sacada tem trinca ou desnível novo.'], ajuda: 'Vaso cheio e molhado é bem mais pesado. Por isso a posição vem antes da terra.' }), t({ id: 'encher', fase: 'Executar', titulo: 'Drenagem e terra', objetivo: 'Evitar raiz encharcada.', depende: ['posicionar'], componentes: ids, materiais: ['argila', 'substrato'], min: 30, ilustra: 'planta', ferramentas: ['Pazinha', 'Luvas', 'Máscara para pó'], acoes: ['Cubra o fundo com argila expandida.', 'Complete com substrato até 3 cm da borda.', 'Não aperte.'], observar: ['A água do teste sai pelo furo.'], ajuda: 'Se a água não sai, o furo está entupido: empurre com um palito por baixo.' }), t({ id: 'plantar', fase: 'Executar', titulo: 'Plantar e regar', objetivo: 'Firmar a muda.', depende: ['encher'], componentes: ids, materiais: ['mudas'], min: 25, ilustra: 'planta', ferramentas: ['Regador'], acoes: ['Abra um buraco no centro.', 'Coloque a muda com o torrão inteiro.', 'Regue até sair água embaixo e esvazie o pratinho.'], observar: ['Pratinho sem água parada.'], ajuda: 'Água parada no pratinho atrai mosquito e apodrece a raiz.' })],
        premissas: ['Vaso levemente cônico: 80% do volume do cilindro.'], limitacoes: ['Não avalia peso sobre laje ou sacada.'], conferencia: ['Pratinhos secos', 'Passagem livre'], resumo: [{ rotulo: 'Vasos', valor: String(n) }, { rotulo: 'Terra por vaso', valor: `${num(vol, 1)} L` }] }
    }
  },
  {
    id: 'layout', versao: 1, titulo: 'Reorganizar os móveis', resumo: 'Teste a posição dos móveis no croqui antes de arrastar qualquer coisa.', categoria: 'sala', locais: ['sala', 'quarto', 'varanda'], tags: ['móveis', 'layout', 'sala', 'quarto', 'decoração', 'espaço'], estilo: ['minimalista', 'contemporâneo'], dificuldade: 1, risco: 'baixo', uso: 'executavel', cena: 'ambiente', atualizado: HOJE,
    params: [...amb(false), dim('movelC', 'Comprimento do móvel principal', 300, 4000, 2000, 'Sofá ou cama. Meça o seu.', { confirmar: true }), dim('movelP', 'Profundidade do móvel principal', 200, 2500, 900, 'Meça o seu.', { confirmar: true }), dim('apoioC', 'Comprimento do móvel de apoio', 200, 3000, 1200, 'Rack, cômoda ou mesa.', { confirmar: true }), dim('apoioP', 'Profundidade do móvel de apoio', 200, 1500, 400, 'Meça o seu.', { confirmar: true })],
    validar: p => tem(p, 'largura', 'profundidade') && (N(p, 'movelC') > N(p, 'largura') || N(p, 'movelP') + N(p, 'apoioP') > N(p, 'profundidade')) ? ['Os móveis não cabem nessa posição. Gire-os no croqui ou confira as medidas.'] : [], contra: ['Móveis altos podem precisar de fixação na parede: siga o manual do fabricante.'],
    montar: p => {
      const ok = tem(p, 'largura', 'profundidade'), W = N(p, 'largura'), D = N(p, 'profundidade'), livre = D - N(p, 'movelP') - N(p, 'apoioP')
      const pr = ok ? [c('movel', 'Móvel principal', 'movel', Math.max(0, (W - N(p, 'movelC')) / 2), Math.max(0, D - N(p, 'movelP')), 0, N(p, 'movelC'), N(p, 'movelP'), 800, { bind: { w: 'movelC', d: 'movelP' } }), c('apoio', 'Móvel de apoio', 'movel', Math.max(0, (W - N(p, 'apoioC')) / 2), 0, 0, N(p, 'apoioC'), N(p, 'apoioP'), 500, { bind: { w: 'apoioC', d: 'apoioP' } })] : [], ids = pr.map(x => x.id)
      return { propostos: pr, requisitos: [r({ id: 'feltro', spec: 'feltro', uso: 8, embalagem: 1, formula: '4 por móvel', componentes: ids, etapas: ['mover'] })], tarefas: [conferirMedidas('do ambiente e dos móveis', ['largura', 'profundidade', 'movelC', 'movelP', 'apoioC', 'apoioP'], ids), t({ id: 'croqui', fase: 'Planejar', titulo: 'Testar posições no croqui', objetivo: 'Comparar pelo menos duas ideias.', depende: ['medir'], componentes: ids, min: 20, ilustra: 'croqui', licao: 'croqui', acoes: ['Em Visualizar, toque em Editar croqui e arraste os móveis.', 'Acrescente portas e janelas que abrem para dentro.', 'Veja se o app avisou sobreposição.'], observar: ['Portas abrem por inteiro e há caminho livre.'], ajuda: 'Toque no móvel para selecionar e arraste. O botão de girar fica embaixo do desenho.' }), t({ id: 'mover', fase: 'Executar', titulo: 'Mover com ajuda', objetivo: 'Trocar de lugar sem se machucar nem riscar o piso.', depende: ['croqui'], componentes: ids, materiais: ['feltro'], min: 40, ilustra: 'caixa', ferramentas: ['Uma segunda pessoa', 'Calçado fechado'], acoes: ['Esvazie gavetas e tire a TV e objetos de cima.', 'Cole os feltros nos pés.', 'Levante ou deslize em duas pessoas, com as costas retas.'], observar: ['Os móveis estão firmes e não balançam.'], parar: ['O móvel é pesado demais para duas pessoas.', 'Há cabo preso atrás.'], ajuda: 'Um pano grosso dobrado sob os pés também ajuda a deslizar sem riscar.' })], premissas: ['Móvel principal encostado na parede da frente e o de apoio na do fundo.'], limitacoes: ['Considera os móveis como retângulos.'], conferencia: ['Portas abrem', 'Caminho livre'], resumo: ok ? [{ rotulo: 'Livre entre os móveis', valor: livre > 0 ? medida(livre) : 'não cabe' }] : [] }
    }
  },
  {
    id: 'papel', versao: 1, titulo: 'Papel de parede', resumo: 'Calcula rolos com a repetição do desenho e orienta a aplicação em parede lisa.', categoria: 'pintura', locais: ['sala', 'quarto'], tags: ['papel de parede', 'decoração', 'parede', 'rolo', 'estampa'], estilo: ['contemporâneo'], dificuldade: 2, risco: 'moderado', uso: 'executavel', cena: 'ambiente', atualizado: HOJE,
    params: [...amb(), dim('rolo', 'Comprimento do rolo', 1000, 50000, 10000, 'Na etiqueta do rolo.', { confirmar: true }), dim('faixa', 'Largura do rolo', 200, 1500, 530, 'Na etiqueta do rolo.', { confirmar: true }), dim('rapport', 'Repetição do desenho', 0, 2000, 0, 'A etiqueta chama de “rapport”. Zero se for liso.', { confirmar: true })],
    validar: () => [], contra: ['Só em parede lisa, seca e sem mofo.', 'Não aplique perto de fogão ou dentro do box.'],
    montar: p => {
      const ok = tem(p, 'largura', 'profundidade', 'altura', 'rolo', 'faixa', 'rapport'), k = ok ? papelParede(N(p, 'largura') / 1000, N(p, 'altura') / 1000, N(p, 'rolo') / 1000, N(p, 'faixa') / 1000, N(p, 'rapport') / 1000) : null
      return { propostos: ok ? [c('pp-n', 'Parede com papel', 'zona', 0, 0, 0, N(p, 'largura'), 20, N(p, 'altura'))] : [], requisitos: k ? [r({ id: 'papel', spec: 'papel-parede', uso: k.rolos, embalagem: 1, formula: `${k.faixas} faixas ÷ ${k.porRolo} por rolo`, componentes: ['pp-n'], etapas: ['aplicar'] }), r({ id: 'cola', spec: 'cola-papel', uso: 1, embalagem: 1, formula: '1 embalagem; confira o rendimento no rótulo', etapas: ['aplicar'] })] : [], tarefas: [conferirMedidas('da parede', ['largura', 'altura'], ['pp-n']), t({ id: 'inspecao', fase: 'Preparar', titulo: 'Examinar a parede', objetivo: 'Saber se o papel vai aderir.', depende: ['medir'], componentes: ['pp-n'], min: 15, ilustra: 'parede', ferramentas: ['Lanterna'], acoes: ['Passe a mão procurando relevo e pó.', 'Ilumine de lado para ver ondulações.', 'Procure mancha de umidade.'], observar: ['Lisa, firme e seca.'], parar: ['Textura, mofo ou umidade: não aplique.'], ajuda: 'O papel copia todo relevo da parede. Se você sente com a mão, vai ver depois.' }), comprar(['inspecao'], 'Confira se todos os rolos têm o mesmo lote.'), t({ id: 'aplicar', fase: 'Executar', titulo: 'Aplicar faixa por faixa', objetivo: 'Faixas retas e sem bolha.', depende: ['comprar'], componentes: ['pp-n'], materiais: ['papel', 'cola'], params: ['largura', 'altura', 'rolo', 'faixa', 'rapport'], risco: 'moderado', min: 150, ilustra: 'rolo', ferramentas: ['Nível ou prumo', 'Tesoura', 'Espátula plástica', 'Uma segunda pessoa'], acoes: [k ? `Corte faixas de ${num(k.corte)} m.` : 'Corte as faixas.', 'Risque na parede uma linha vertical com o nível.', 'Prepare a cola como o rótulo manda.', 'Alinhe a primeira faixa pela linha, de cima para baixo, com ajuda.', 'Alise do centro para as bordas.', 'Encaixe o desenho da faixa seguinte antes de alisar.'], observar: ['Emendas encostadas, sem sobreposição.'], parar: ['Você precisa subir em algo instável.', 'Chegou perto de tomada: não abra nem corte em volta com a energia ligada.'], ajuda: 'Se entortou, descole enquanto a cola está úmida e volte. A primeira faixa define todas as outras.', termos: ['prumo', 'nivel'] })], premissas: ['Uma parede só, a da largura.', '10 cm a mais por faixa para aparar.'], limitacoes: ['Não desconta portas e janelas.'], conferencia: ['Sem bolhas', 'Desenho alinhado'], resumo: k ? [{ rotulo: 'Faixas', valor: String(k.faixas) }, { rotulo: 'Rolos', valor: String(k.rolos) }] : [] }
    }
  },
  {
    id: 'luz', versao: 1, titulo: 'Planejar a iluminação', resumo: 'Estima lâmpadas pelo rótulo e marca os pontos para o eletricista.', categoria: 'eletrica', locais: ['sala', 'cozinha', 'quarto', 'quiosque', 'varanda'], tags: ['iluminação', 'luz', 'lâmpada', 'lúmens', 'LED'], dificuldade: 1, risco: 'especializado', uso: 'planejamento', cena: 'ambiente', atualizado: HOJE,
    params: [...amb(), { k: 'lux', nome: 'Claridade desejada', ajuda: 'Em lux. Peça uma referência ao lojista ou projetista para o uso do ambiente.', un: 'lux', tipo: 'num', min: 20, max: 1500, confirmar: true }, { k: 'lumens', nome: 'Lúmens de cada lâmpada', ajuda: 'Na caixa da lâmpada, “lm”.', un: 'lm', tipo: 'num', min: 50, max: 10000, confirmar: true }],
    validar: () => [], contra: ['Instalação de pontos é de eletricista.'],
    montar: p => {
      const ok = tem(p, 'largura', 'profundidade', 'lux', 'lumens'), W = N(p, 'largura'), D = N(p, 'profundidade'), H = tem(p, 'altura') ? N(p, 'altura') : 2500, m2 = W * D / 1e6, n = ok ? Math.min(60, Math.max(1, teto(m2 * N(p, 'lux') / N(p, 'lumens')))) : 0
      const cols = n ? Math.max(1, Math.round(Math.sqrt(n * W / D))) : 1, pr = Array.from({ length: n }, (_, i) => { const lins = teto(n / cols), li = Math.floor(i / cols), nesta = li === lins - 1 ? n - cols * (lins - 1) : cols; return c(`luz-${i + 1}`, `Ponto ${i + 1}`, 'luz', W * ((i % cols) + 0.5) / nesta - 60, D * (li + 0.5) / lins - 60, H - 100, 120, 120, 80) }), ids = pr.map(x => x.id)
      return { propostos: pr, requisitos: n ? [r({ id: 'lampadas', spec: 'lampada', uso: n, embalagem: 1, formula: `${num(m2)} m² × ${p.lux} lux ÷ ${p.lumens} lm`, componentes: ids, etapas: ['prof-luz'] })] : [], tarefas: [conferirMedidas('do ambiente', ['largura', 'profundidade', 'altura'], ids), t({ id: 'usos', fase: 'Planejar', titulo: 'Marcar o que você faz em cada canto', objetivo: 'Luz onde é preciso.', depende: ['medir'], componentes: ids, min: 20, ilustra: 'croqui', acoes: ['Anote onde lê, cozinha, trabalha e descansa.', 'Arraste os pontos no croqui para esses lugares.', 'Marque onde quer interruptores, com uma nota.'], observar: ['Todo uso importante tem um ponto perto.'], ajuda: 'Se você faz sombra em cima do que está fazendo, o ponto de luz precisa vir da frente ou do lado.' }), profissional('prof-luz', 'Contratar eletricista', 'Instalar os pontos com segurança.', ['Entregue o croqui com os pontos.', 'Liste os aparelhos que usa no ambiente.'], ids, ['usos'])], premissas: ['Conta simples de fluxo por área; ignora cor das paredes, altura e luminária.'], limitacoes: ['Não é projeto luminotécnico nem elétrico.'], conferencia: ['Todos os pontos acendem', 'Sem sombra na área de trabalho'], resumo: n ? [{ rotulo: 'Lâmpadas', valor: String(n) }] : [] }
    }
  },
  {
    id: 'alvenaria', versao: 1, titulo: 'Estimar blocos de uma parede', resumo: 'Conta de blocos por área, para comparar orçamentos.', categoria: 'alvenaria', locais: ['externa', 'casa'], tags: ['bloco', 'tijolo', 'parede', 'muro', 'alvenaria'], dificuldade: 2, risco: 'especializado', uso: 'planejamento', cena: 'objeto', atualizado: HOJE,
    params: [dim('comprimento', 'Comprimento da parede', 300, 30000, undefined, 'Medida pretendida.', { confirmar: true }), dim('altura', 'Altura da parede', 200, 6000, undefined, 'Medida pretendida.', { confirmar: true }), { k: 'aberturas', nome: 'Portas e janelas', ajuda: 'Área total. Zero se não houver.', un: 'm²', tipo: 'num', min: 0, max: 100, confirmar: true }, dim('blocoC', 'Comprimento do bloco', 50, 600, 390, 'Medida real do bloco.', { confirmar: true }), dim('blocoA', 'Altura do bloco', 30, 400, 190, 'Medida real do bloco.', { confirmar: true }), dim('blocoL', 'Largura do bloco', 50, 300, 140, 'Espessura da parede.', { confirmar: true }), dim('junta', 'Junta', 0, 30, 10, 'Espessura da massa entre blocos.'), PERDA(5, 'Quebras.')],
    validar: () => [], contra: ['Parede nova pesa sobre o piso e a fundação. Precisa de profissional habilitado.', 'O app não dá traço de massa, fundação nem amarração.'],
    montar: p => {
      const ok = tem(p, 'comprimento', 'altura', 'aberturas'), m2 = ok ? areaParedes(N(p, 'comprimento') / 1000, N(p, 'altura') / 1000, N(p, 'aberturas')) : 0, b = blocosPorM2(N(p, 'blocoC'), N(p, 'blocoA'), N(p, 'junta'))
      return { propostos: ok ? [c('parede', 'Parede pretendida', 'peca', 0, 0, 0, N(p, 'comprimento'), N(p, 'blocoL'), N(p, 'altura'))] : [], requisitos: ok ? [r({ id: 'blocos', spec: 'bloco', uso: m2 * b, perda: N(p, 'perda'), embalagem: 1, formula: `${num(m2)} m² × ${num(b, 1)} blocos/m²`, componentes: ['parede'], etapas: ['prof-parede'] })] : [], tarefas: [conferirMedidas('do local', ['comprimento', 'altura'], ['parede']), profissional('prof-parede', 'Consultar engenheiro ou arquiteto', 'Definir fundação, amarração e execução.', ['Conte para que serve a parede e o que vai apoiar nela.', 'Pergunte se precisa de autorização da prefeitura ou do condomínio.'], ['parede'])], premissas: ['Parede reta, com bloco inteiro.'], limitacoes: ['Só estimativa geométrica. Não projeta estrutura.'], conferencia: ['Profissional registrado'], resumo: ok ? [{ rotulo: 'Área', valor: `${num(m2)} m²` }, { rotulo: 'Blocos por m²', valor: num(b, 1) }] : [] }
    }
  }
]
export const modelo = (id: string) => TEMPLATES.find(x => x.id === id)
