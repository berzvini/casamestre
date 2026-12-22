import { norm } from '../domain/util'
/* Qual figura mostra cada ação. A primeira regra que combina vale. O texto chega sem acento e em minúsculas. */
const R: [RegExp, string][] = ([
  ['^pergunte|chame mais uma pessoa|profissional pediu|chame a marmoraria|^mostre|^combine|tire primeiro o que', 'profissional'],
  // concreto, ferro e fôrma
  ['chapas do fundo para caber|ponha as escoras|encaixe o fundo', 'forma-fundo'], ['prenda os lados', 'forma-lados'], ['molde .* no desenho|pedaco de cano no lugar', 'forma-cuba'], ['feche as frestas', 'forma-vedar'], ['oleo proprio', 'forma-oleo'],
  ['^marque .*(barras|reforco)', 'ferro-medir'], ['serre cada barra', 'ferro-cortar'], ['barra ja cortada na loja', 'loja'], ['gancho na ponta', 'ferro-dobrar'], ['barras compridas no chao|barras curtas por cima', 'ferro-malha'], ['arame dobrado', 'amarra-1'], ['junte as pontas do arame', 'amarra-2'], ['torques e gire', 'amarra-3'], ['corte a sobra e vire', 'amarra-4'], ['cruzamentos', 'amarra-onde'], ['barras que passam no molde', 'ferro-cuba'], ['levante a malha', 'ferro-espacador'], ['entre o ferro e a madeira', 'ferro-longe'], ['fotografe a malha', 'f-celular'], ['escove a ferrugem', 'm-ferro'],
  ['molhe de leve a forma', 'f-regador'], ['concreto em saco', 'rotulo'], ['1 balde de cimento', 'conc-medida'], ['misture tudo seco', 'conc-seco'], ['abra um buraco no meio', 'conc-agua'], ['monte fica em pe', 'conc-ponto'], ['jogue o concreto', 'conc-lancar'], ['espete com', 'conc-adensar'], ['puxe a regua', 'conc-regua'], ['camada de reboco', 'reb-desempenar'], ['alise com a desempenadeira', 'conc-alisar'],
  ['cubra com pano molhado|molhe o pano', 'cura-molhar'], ['nao mexa nas escoras', 'parar'], ['no diario o dia|confira a data', 'desenho'], ['tire os lados|tire as escoras|chapas do fundo fique|molde do buraco com', 'desforma'], ['olhe por baixo', 'f-lanterna'], ['tape os furinhos', 'f-desempenadeira'], ['lixe em circulos', 'lixar'], ['limpe com pano umido', 'limpar-pano'], ['selador proprio|pingue agua', 'selar'], ['tempo do rotulo entre', 'relogio'],
  // medir e marcar
  ['^largura no desenho', 'medir-tres'], ['^profundidade no desenho', 'medir-largura'], ['^altura no ponto|degrau', 'medir-altura'], ['diagonais', 'medir-diagonal'], ['^parede .* confira se sobram', 'medir-largura'], ['ponha o nivel no chao', 'nivel-deitado'], ['canto reto', 'esquadro-345'], ['^fique de frente', 'desenho'], ['ande por tudo|pise forte', 'ensaiar'],
  ['ficam entre dois apoios|passagem dos canos', 'canos-foto'], ['^risque um retangulo|^lugar ', 'marcar-fita'], ['^risque (a parede|o lado|\\d+ apoios)|maior espaco livre', 'marcar-lapis'],
  // preparar
  ['agua luz ou gas ligado', 'desligar'], ['pesada peca ajuda', 'pedra-carregar'], ['^sai |entulho', 'retirar'], ['tire os panos|tampe o', 'tampar-ralo'], ['^cubra (?!e espere|com pano)', 'cobrir-piso'], ['separe um balde', 'f-balde'], ['feche a passagem', 'isolar'],
  ['bata na parede', 'bater-bloco'], ['encoste a regua na parede', 'nivel-pe'], ['risque (na parede a altura|em pe)', 'marcar-lapis'], ['nessas faixas', 'piso-aspero'], ['bata no piso', 'bater-piso'], ['procure rachadura', 'piso-racha'], ['piso e aspero|se for liso', 'piso-aspero'], ['varra|escove a base', 'varrer'],
  // blocos
  ['blocos no lugar sem massa', 'blocos-seco'], ['precisa cortar', 'cortar-bloco'], ['ponto mais alto do chao com', 'nivel-torto'], ['faca a massa', 'massa-mexer'], ['cama de massa|mantenha .* de massa', 'cama-massa'], ['blocos das pontas|estique a linha', 'linha-guia'], ['assente os do meio|encoste os apoios', 'assentar-bloco'], ['depois de cada bloco|de tras para a frente|nivel a cada', 'nivel-deitado'], ['meio bloco', 'junta-certa'], ['^fiada \\d|meca a altura em cada', 'medir-fiada'], ['atras nao vai parede', 'assentar-bloco'], ['espaco livre entre os apoios', 'marcar-lapis'], ['nivel em pe', 'nivel-pe'], ['excesso de massa', 'raspar-massa'], ['cruze os blocos', 'canto-amarrado'], ['^faltam|fiadas ja chegam', 'completar-topo'], ['nao cortar nada', 'corpo-altura'], ['ponha a regua reta', 'regua-apoios'], ['cubra e espere', 'cobrir-cura'],
  // vãos sob medida
  ['^meca o vao', 'medir-largura'], ['prateleira com 5|prateleira.* com 5 mm', 'f-serrote'], ['altura dos sarrafos', 'nivel-deitado'], ['ponha a bucha', 'fur-bucha'], ['deite a prateleira', 'bolha-certa'], ['para lenha', 'm-madeira'], ['para aparelho', 'm-aparelho'], ['^risque a frente do vao|^o risco e da base', 'marcar-lapis'], ['atras fica aberto', 'marcar-fita'], ['nos quatro lados de cada apoio', 'nivel-pe'], ['nos vaos fechados', 'canto-amarrado'],
  // tampo de pedra
  ['risque a cuba|entregue a cuba|furo do tampo|manual do cooktop', 'pedra-gabarito'], ['borda e o frontao|(cm|m) .* (cm|m) em ', 'pedra-medir'], ['desenho deles', 'desenho'], ['pode ficar sem apoio', 'profissional'],
  // revestir e vedar
  ['massa colante', 'rev-pasta'], ['assente as pecas|peca da frente', 'rev-assentar'], ['espacadores em todas', 'rev-espacador'], ['esponja umida', 'rev-limpar'], ['rejunte so', 'rejuntar'],
  ['limpe e seque', 'limpar-pano'], ['cole fita', 'sil-fita'], ['cordao continuo', 'sil-cordao'], ['alise com o dedo', 'sil-alisar'], ['tire a fita', 'f-fita'], ['nao molhe|daqui a 7 dias', 'relogio'],
  // floreira
  ['pedaco de cano atravessado|canos de saida|tampe os canos', 'canos-foto'], ['impermeabilizante|tempo do rotulo entre', 'selar'], ['brita', 'm-brita'], ['encha com terra', 'f-pa'], ['altura nas pontas', 'medir-fiada'], ['massa secar', 'relogio'], ['regue devagar', 'f-regador'],
  // aparelhos e fim
  ['cabe ate', 'loja'], ['folga de ventilacao', 'rotulo'], ['meca a porta', 'medir-porta'], ['porta do forno', 'fogao-porta'], ['ponha o fogao|acerte os pes', 'fogao-nivel'], ['dia de vento', 'fogao-vento'], ['pagina de instalacao|cortina pano|folga lateral|na frente (o caminho|sobram)', 'fogao-folga'],
  ['torneira aberta', 'agua-teste'], ['acenda cada boca|fogo pequeno', 'm-aparelho'], ['confira o lugar e a altura', 'corpo-altura'], ['balance de leve', 'f-luvas'], ['guarde notas', 'guardar'], ['horas de sol|floricultura|se a planta|vaso|planta', 'f-regador'],
  ['tamanho .* altura', 'marcar-fita']
] as [string, string][]).map(([r, f]) => [new RegExp(r), f])
export const figuraDa = (acao: string): string | undefined => { const t = norm(acao); return R.find(([r]) => r.test(t))?.[1] }
/** Uma figura por ação, sem repetir a mesma na etapa. */
export function figurasDa(acoes: string[]): (string | undefined)[] { const vi = new Set<string>(); return acoes.map(a => { const f = figuraDa(a); if (!f || vi.has(f)) return undefined; vi.add(f); return f }) }
export const TODAS_FIGURAS = [...new Set(R.map(([, f]) => f))]
