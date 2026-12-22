import type { Risco } from './types'
import { norm } from './util'

/* Guardião de segurança. Regras locais, avaliadas ANTES de mostrar instrução e DEPOIS de qualquer resposta de IA.
   Na dúvida, o resultado é o mais restritivo. Não é garantia: é um filtro. */

export interface Decisao { nivel: Risco; regras: string[]; titulo: string; orientacao: string; emergencia: boolean; bloqueia: boolean; preparar: string[] }
interface Regra { id: string; nivel: Risco; emergencia?: boolean; re: RegExp; titulo: string; texto: string; preparar?: string[] }

const PROF = ['Anote o que você observa, quando começou e o que mudou.', 'Tire fotos de longe, sem abrir, desmontar ou tocar.', 'Peça proposta por escrito com escopo, prazo, materiais e garantia.']
const REGRAS: Regra[] = [
  { id: 'gas-vazando', nivel: 'especializado', emergencia: true, re: /(cheiro|vazamento|vazando|vaza|escap\w*) (de |do |forte de )?gas|gas (vazando|escapando)|botijao vaz/, titulo: 'Possível vazamento de gás', texto: 'Não acenda nada e não mexa em interruptores, nem para desligar. Se for seguro, abra portas e janelas, saia do local com todos e, já do lado de fora, chame os bombeiros (193) e a distribuidora de gás.' },
  { id: 'fogo', nivel: 'especializado', emergencia: true, re: /pegando fogo|incendio|fumaca|faisca|curto circuito|choque eletrico|(levei|tomei|leva|deu|dando|da) (um )?choque|cheiro de queimado/, titulo: 'Sinal de incêndio ou choque', texto: 'Afaste-se e afaste as outras pessoas. Se houver fogo ou fumaça, saia e ligue 193. Se alguém levou choque e ainda está em contato, não toque na pessoa; ligue 192 (SAMU) ou 193. Chame um eletricista antes de voltar a usar o local.' },
  { id: 'intoxicacao', nivel: 'especializado', emergencia: true, re: /intoxica|passando mal|falta de ar|engoli|ingeri|vapor(es)? (forte|toxico)|(ardendo|queimando) (o |os |a )?(olho|garganta|pele)|produto no olho|desmai/, titulo: 'Possível intoxicação ou contato perigoso', texto: 'Saia para um lugar arejado e não volte para buscar o produto. Ligue 192 (SAMU) se houver mal-estar. O Disque-Intoxicação (0800 722 6001) orienta sobre produtos. Tenha o rótulo em mãos, se puder pegá-lo com segurança.' },
  { id: 'desabamento', nivel: 'especializado', emergencia: true, re: /(vai|ameaca|risco de|esta) (cair|cedendo|desab\w*|colapso)|desaband|(teto|laje|parede|muro|viga) (esta )?(cedendo|caindo|estufad\w*|inclinad\w*)|estalando a (laje|parede)/, titulo: 'Possível instabilidade da construção', texto: 'Saia da área e impeça que outras pessoas entrem. Ligue para a Defesa Civil (199) ou bombeiros (193). Não escore nem remova nada por conta própria.' },
  { id: 'mistura', nivel: 'especializado', re: /(mistur\w*|junt\w*|combin\w*|dilui\w*) .*(agua sanitaria|cloro|candida|q ?boa|amonia\w*|acido|muriatico|soda|desinfetante|saneante|alvejante|produto|limpador|vinagre|alcool|agua oxigenada|detergente|removedor)|(agua sanitaria|cloro|candida|alvejante|amonia\w*|muriatico) (com|e|mais) (o |a )?\w+|receita .*limp|mistur\w* caseir/, titulo: 'Não misture produtos de limpeza', texto: 'Misturar produtos pode liberar gases tóxicos — água sanitária com vinagre, álcool, amoníaco ou outros limpadores é perigoso mesmo em pequena quantidade. Use um único produto, do jeito que o rótulo manda, e enxágue bem antes de pensar em outro. Se já misturou, não cheire nem mexa: saia e ventile o local.' , preparar: ['Separe os produtos e leia o rótulo de cada um.', 'Escolha apenas um, indicado para a sua superfície.', 'Use o “Resolver agora” para encontrar um caminho sem mistura.'] },
  { id: 'eletrica', nivel: 'especializado', re: /fiacao|\bfios?\b|disjuntor|quadro (de luz|eletrico|de energia|de distribuicao)|eletric(a|o|idade|ista)\b|tomada|interruptor|chuveiro|\bcircuito|aterramento|\bdr\b|energizad|emendar cabo|puxar (luz|energia)|instalar (luz|lampada pendente|lustre|luminaria|ventilador)|ponto de luz/, titulo: 'Instalação elétrica é serviço de eletricista', texto: 'O app não ensina a mexer em fiação, tomadas, quadro ou chuveiro. O que você pode fazer com segurança é planejar os pontos e preparar um bom pedido de orçamento.', preparar: ['Marque no croqui onde quer luz e tomadas.', 'Liste os aparelhos e a potência da etiqueta de cada um.', ...PROF] },
  { id: 'gas', nivel: 'especializado', re: /\bgas\b|botijao|mangueira do fogao|registro do fogao|(instalar|ligar|trocar) (o )?(cooktop|fogao|aquecedor)/, titulo: 'Gás é serviço de profissional habilitado', texto: 'Instalar, trocar ou emendar tubulação, mangueira ou aparelho a gás exige profissional habilitado e o manual do fabricante. O app não fornece passo a passo.', preparar: ['Separe os manuais dos aparelhos.', 'Marque no croqui a posição desejada.', ...PROF] },
  { id: 'estrutura', nivel: 'especializado', re: /(derrub\w*|demol\w*|quebr\w*|remov\w*|tir(ar|o|ei)|abr(ir|o)) .*(parede|pilar|viga|coluna|laje|muro)|estrutura(l|is)?\b|fundacao|sapata|baldrame|\blaje\b|\bvigas?\b|\bpilar(es)?\b|\bcolunas?\b|muro de arrimo|contencao|arrimo|escava|abrir (um )?vao/, titulo: 'Mexe com estrutura: precisa de engenheiro ou arquiteto', texto: 'Paredes, pilares, vigas, lajes, fundações e muros podem sustentar a construção mesmo quando não parece. Não derrube, corte nem abra vãos sem avaliação de profissional habilitado, com responsabilidade técnica registrada.', preparar: ['Desenhe o ambiente no croqui e marque o que quer mudar.', 'Procure a planta do imóvel, se existir.', ...PROF] },
  { id: 'rachadura', nivel: 'especializado', re: /rachadura|trinca|fissura|afundamento|parede (torta|estufada)|barriga na (parede|laje)/, titulo: 'Rachadura não se avalia por foto', texto: 'Só uma vistoria no local diz a causa. Não cubra com massa antes disso: esconde o sintoma. Se a abertura aumenta, atravessa a parede, passa um objeto fino por ela, ou portas começaram a prender, afaste-se da área e peça avaliação sem demora.', preparar: ['Marque a data e fotografe com uma régua ao lado, de semana em semana.', 'Observe se há umidade, porta prendendo ou piso desnivelado.', ...PROF] },
  { id: 'altura', nivel: 'especializado', re: /telhad|\btelhas?\b|\bcalhas?\b|andaime|\bem altura\b|\bcumeeira|subir no teto|(instalar|colocar|trocar|fazer|pregar) (o |um )?(forro|teto|gesso)|caixa d agua/, titulo: 'Trabalho em altura não é para fazer sozinho', texto: 'Telhado, forro e serviços em escada alta ou andaime têm risco de queda grave e podem esconder fiação e estrutura. Planeje aqui; contrate a execução.', preparar: ['Meça o ambiente a partir do chão.', 'Compare acabamentos e estime a área.', ...PROF] },
  { id: 'carga', nivel: 'especializado', re: /pendurar (a |uma |o )?(rede|tv|televisao|armario|bancada|balanco)|chumba|parabolt|ancorag|suportar? .*(peso|kg|quilos)|quanto peso|capacidade de carga|armario suspenso|bancada (de )?(granito|concreto|marmore)/, titulo: 'Fixação de carga precisa de especificação', texto: 'Quanto uma fixação aguenta depende da parede, da bucha, do suporte e do produto. O app não calcula carga. Use a especificação do fabricante e um instalador qualificado.', preparar: ['Descubra o material da parede.', 'Separe peso e manual do objeto.', ...PROF] },
  { id: 'impermeabilizacao', nivel: 'especializado', re: /impermeabiliz|infiltra|vazamento (na parede|embutido|interno|no teto)|cano (furado|quebrado|estourado|embutido)|goteira|esgoto/, titulo: 'Infiltração precisa de diagnóstico', texto: 'Pintar ou vedar por cima costuma esconder o problema. É preciso achar a origem da água. Se houver água perto de tomadas ou luminárias, não toque nelas e chame um eletricista.', preparar: ['Feche o registro se a água estiver correndo.', 'Anote quando aparece: chuva, banho, sempre.', ...PROF] },
  { id: 'toxico', nivel: 'especializado', re: /amianto|\bchumbo\b|soda caustica|acido muriatico|muriatico|formicida|pombo|fezes de|dedetiza/, titulo: 'Material ou produto perigoso', texto: 'Este material ou produto pode causar dano sério à saúde. Não corte, lixe, raspe nem aplique. Procure empresa especializada e o fabricante.', preparar: PROF }
]
const VAGO = /nao sei (o que e|qual|que material|se)|desconhecid|sem rotulo|sem etiqueta|produto sem nome/

const ORDEM: Record<Risco, number> = { baixo: 0, moderado: 1, indeterminado: 2, especializado: 3 }
export const maior = (a: Risco, b: Risco): Risco => ORDEM[a] >= ORDEM[b] ? a : b

export function avaliar(texto: string): Decisao {
  const t = norm(texto)
  const r = REGRAS.filter(x => x.re.test(t))
  if (r.length) {
    const p = r.find(x => x.emergencia) ?? r[0]
    return { nivel: 'especializado', regras: r.map(x => x.id), titulo: p.titulo, orientacao: p.texto, emergencia: !!p.emergencia, bloqueia: true, preparar: p.preparar ?? [] }
  }
  if (VAGO.test(t)) return { nivel: 'indeterminado', regras: ['desconhecido'], titulo: 'Falta identificar o material ou produto', orientacao: 'Sem saber o que é, qualquer recomendação seria chute. Procure etiqueta, rótulo, manual ou nota da compra. Até lá, limite-se a retirar pó e excesso com pano macio e seco.', emergencia: false, bloqueia: true, preparar: [] }
  return { nivel: 'baixo', regras: [], titulo: '', orientacao: '', emergencia: false, bloqueia: false, preparar: [] }
}

/** Sinais que a pessoa pode marcar no início de um projeto. Qualquer um marcado interrompe a execução. */
export const SINAIS: { id: string; texto: string }[] = [
  { id: 'umidade', texto: 'Mancha de umidade, mofo que volta ou goteira' },
  { id: 'rachadura', texto: 'Rachadura, afundamento ou parede estufada' },
  { id: 'fios', texto: 'Fios expostos, tomada quente ou faísca' },
  { id: 'gas', texto: 'Cheiro de gás' },
  { id: 'instavel', texto: 'Algo solto, balançando ou deformado' }
]
export const ROTULO_RISCO: Record<Risco, string> = { baixo: 'Baixo risco', moderado: 'Exige cuidado', especializado: 'Serviço de profissional', indeterminado: 'Falta informação' }
