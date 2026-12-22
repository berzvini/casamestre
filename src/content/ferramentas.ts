import { norm } from '../domain/util'
/* Cada ferramenta: para que serve, como usar e o que fazer se a pessoa não tem. `epi` nunca tem substituto. */
export interface Ferramenta { id: string; nome: string; img: string; re: RegExp; serve: string; usa: string; sem: string; epi?: boolean }
const f = (id: string, nome: string, re: string, serve: string, usa: string, sem: string, img = 'f-' + id, epi = false): Ferramenta => ({ id, nome, img, re: new RegExp(re), serve, usa, sem, epi })
const NAO = 'Não tem substituto. Compre ou peça emprestado antes de começar.'
export const FERRAMENTAS: Ferramenta[] = [
  f('guia', 'Guia para cavilha', 'guia para', 'Deixa o furo reto e no meio da tábua.', 'Prenda na borda, com o furo da guia em cima do risco.', 'Use a junta só com cola. Bem apertada, ela já fica forte.'),
  f('lamelo', 'Fresadora de lamelo', 'fresadora', 'Abre o rasgo para a pastilha.', 'Apoie na face de cima da tábua. Segure com as duas mãos.', 'Escolha outra junta: só cola, ou tábua que já vem com encaixe.'),
  f('plaina', 'Plaina', 'plaina', 'Tira o degrau entre as tábuas.', 'Pouca lâmina para fora. Empurre no sentido do veio.', 'Lixa grossa num taco reto. Demora mais, mas resolve.'),
  f('formao', 'Formão', 'formao', 'Abre encaixe na madeira.', 'Prenda a peça com grampo. As duas mãos ficam atrás do corte.', 'Peça o encaixe na marcenaria.'),
  f('espatula', 'Espátula', 'espatula', 'Raspa cola e aperta rejunte.', 'Passe inclinada, sem cavar.', 'Cartão plástico duro e velho.'),
  f('lima', 'Lima', '^lima', 'Acerta a borda do laminado.', 'Empurre para baixo, sempre no mesmo sentido.', 'Lixa fina colada num taco reto.'),
  f('oculos', 'Óculos de proteção', 'oculos', 'Protege de lasca, pó e respingo.', 'Use o tempo todo em corte, massa e lixa. Pode ir por cima dos óculos de grau, se for do modelo próprio.', NAO + ' Óculos de sol não servem.', undefined, true),
  f('luvas', 'Luvas', 'luva', 'Protege de corte, cimento e produto.', 'De borracha para massa e produto. De raspa ou grossa para ferro e bloco.', NAO, undefined, true),
  f('mascara', 'Máscara para pó', 'mascara', 'Segura o pó de cimento, bloco e lixa.', 'Aperte no nariz e confira se não entra ar pelos lados. Compre a própria para pó.', NAO + ' Pano no rosto não filtra.', undefined, true),
  f('bota', 'Calçado fechado', 'calcado|sapato|bota', 'Protege o pé de peso, ponta e cimento.', 'Para concreto, bota de borracha. Para o resto, calçado fechado de sola firme.', NAO + ' Chinelo não serve.', undefined, true),
  f('trena', 'Trena', 'trena', 'Mede comprimento.', 'Encoste a ponta, estique reta e leia de frente.', 'Peça emprestada. Fita de costura serve para medida curta. O app de medir do celular só serve para ter uma ideia, não para cortar.'),
  f('nivel', 'Nível', '^nivel', 'Mostra se está reto, deitado ou em pé.', 'Apoie e olhe a bolha de frente. No meio: está certo.', 'Para comparar alturas distantes, use mangueira transparente com água: a água para na mesma altura nas duas pontas. Para o prumo, amarre um peso num barbante. O nível do celular não é preciso para obra.'),
  f('esquadro', 'Esquadro', 'esquadro', 'Confere canto de 90°.', 'Encoste um lado e veja se o outro acompanha.', 'Use a conta 60, 80 e 100: 60 cm num lado, 80 cm no outro, 100 cm na diagonal. Em peça pequena, o canto de uma folha de papel serve.'),
  f('regua', 'Régua de pedreiro', 'regua|tabua reta', 'Peça longa e reta para nivelar e alisar.', 'Apoie nos dois lados e puxe em zigue-zague.', 'Um perfil de alumínio ou uma ripa reta. Teste: olhe de ponta, com um olho só. Se tem barriga, não serve.'),
  f('linha', 'Linha de pedreiro', '^linha', 'Guia reta entre dois pontos.', 'Prenda nas pontas e estique bem. O bloco encosta sem empurrar.', 'Barbante fino ou linha de pesca, bem esticados.'),
  f('lapis', 'Lápis ou giz', 'lapis|giz|caneta|papel e|papel ou|etiqueta', 'Marca corte e posição.', 'Risco fino. Marque um X no lado que sobra.', 'Carvão, prego no reboco ou fita-crepe com risco de caneta.'),
  f('fita', 'Fita-crepe', 'fita', 'Marca no chão e protege bordas.', 'Cole em lugar limpo e seco. Tire puxando rente.', 'Giz no chão ou barbante preso com peso.'),
  f('colher', 'Colher de pedreiro', '^colher', 'Pega, espalha e raspa massa.', 'Segure firme e use a lateral para cortar a sobra.', 'Não há troca boa para assentar bloco. É uma compra barata e útil: pegue emprestada ou compre.'),
  f('desempenadeira', 'Desempenadeira lisa', 'desempenadeira lisa', 'Alisa massa e concreto.', 'Passe com a borda da frente um pouco levantada, em arcos.', 'Uma tábua lisa e pequena com um cabo parafusado. O acabamento fica mais áspero.'),
  f('dentada', 'Desempenadeira dentada', 'dentada', 'Deixa a massa na altura certa sob a peça.', 'Espalhe com o lado liso e risque com os dentes.', 'Não improvise: sem os dentes a peça fica oca e solta. A embalagem da massa diz o tamanho do dente.'),
  f('borracha', 'Martelo de borracha', 'martelo de borracha', 'Assenta sem quebrar.', 'Batidas leves, sempre no meio.', 'Use o cabo da colher de pedreiro, ou um martelo comum batendo num pedaço de madeira.'),
  f('martelo', 'Martelo', '^martelo$', 'Bate prego e talhadeira.', 'Segure na ponta do cabo e olhe para o ponto da batida.', 'Peça emprestado. Pedra e chave não servem: escapam.'),
  f('talhadeira', 'Talhadeira', 'talhadeira', 'Corta bloco e tira massa velha.', 'Apoie na linha e bata de leve, dando a volta.', 'Peça os blocos já cortados na loja, ou mude a medida para fechar com bloco inteiro.'),
  f('balde', 'Balde', 'balde', 'Leva e mede água e massa.', 'Use sempre o mesmo para medir. Encha até a metade para carregar.', 'Lata limpa e forte. Não use balde de comida.'),
  f('masseira', 'Caixa de massa', 'caixa de massa', 'Onde se mistura a massa.', 'Ponha num lugar plano e perto do trabalho.', 'Carrinho de mão, ou uma chapa de madeira forrada com plástico. Nunca direto no piso pronto.'),
  f('enxada', 'Enxada', 'enxada', 'Mistura massa e concreto.', 'Puxe e vire, do fundo para cima.', 'Pá, ou colher de pedreiro para pouca massa. Betoneira pode ser alugada.'),
  f('pa', 'Pá', '^pa($| )|pazinha', 'Pega areia, brita e concreto.', 'Dobre os joelhos. Carregue pouco por vez.', 'Balde cheio até a metade.'),
  f('carrinho', 'Carrinho de mão', 'carrinho', 'Leva material pesado.', 'Peso na frente, perto da roda.', 'Dois baldes pela metade, em mais viagens.'),
  f('serra', 'Serra de arco', 'serra de arco', 'Corta ferro.', 'Prenda a barra. Empurre com força e volte leve.', 'Peça o ferro já cortado na loja. Leve a lista com as medidas do plano.'),
  f('serrote', 'Serrote', 'serrote', 'Corta madeira.', 'Comece puxando. Mantenha o braço reto.', 'Peça as chapas cortadas na madeireira. Leve as medidas do plano.'),
  f('dobrador', 'Dobrador de ferro', 'dobrador', 'Faz gancho na barra.', 'Trave a barra entre os pinos e puxe o cano devagar.', 'Peça a dobra na loja de ferro. Ou faça: três pinos de aço numa tábua grossa e um pedaço de cano como alavanca.'),
  f('torques', 'Torquês', 'torques', 'Torce e corta o arame.', 'Morda as pontas, puxe para cima e gire.', 'Alicate universal faz o nó em pouco ferro. Ou pergunte ao profissional se uma tela soldada pronta substitui a malha.'),
  f('parafusadeira', 'Parafusadeira', 'parafusadeira', 'Aperta e solta parafuso.', 'Encaixe a ponta certa. Comece devagar.', 'Chave manual com parafuso, ou martelo com prego de cabeça dupla, fácil de tirar.'),
  f('furadeira', 'Furadeira', 'furadeira', 'Fura parede e bloco para pôr bucha.', 'Marque o furo, segure reto e use broca para alvenaria.', 'Peça emprestada ou alugue. Outra saída: prateleira apoiada em pés, sem furar.', 'f-parafusadeira'),
  f('grampo', 'Grampo de aperto', 'grampo|sargento', 'Segura a peça enquanto você prende.', 'Proteja a madeira com um calço e aperte.', 'Uma segunda pessoa segurando, ou sarrafo parafusado por fora.'),
  f('espacador', 'Espaçadores', 'espacador', 'Deixam as juntas iguais.', 'Um em cada canto. Tire antes de rejuntar.', 'Pedaços de papelão ou madeira, todos da mesma grossura. Meça antes.'),
  f('esponja', 'Esponja', 'esponja', 'Limpa massa e rejunte.', 'Úmida, bem torcida. Lave sempre.', 'Pano de algodão úmido, sem fiapo.'),
  f('silicone', 'Aplicador de silicone', 'aplicador', 'Empurra o silicone do tubo.', 'Corte o bico inclinado. Aperte sem parar.', 'Compre silicone em bisnaga, que aperta com a mão.'),
  f('regador', 'Regador', 'regador|borrifador', 'Molha sem fazer buraco.', 'Água caindo como chuva fina.', 'Garrafa plástica com furinhos na tampa.'),
  f('lona', 'Lona', 'lona|plastico|saco de lixo', 'Protege o piso e segura a umidade.', 'Prenda as pontas para ninguém tropeçar.', 'Papelão grosso no piso. Para cobrir concreto, sacos plásticos abertos e presos.'),
  f('papel', 'Papelão ou papel grosso', 'papelao|papel', 'Protege piso e serve de molde.', 'Prenda com fita. No molde, desenhe em tamanho real.', 'Caixas abertas de mercado.'),
  f('vassoura', 'Vassoura', 'vassoura|aspirador|rodinho|rastelo', 'Tira pó e sujeira.', 'Molhe de leve o chão antes, para não levantar pó.', 'Escova e pá pequena.'),
  f('lixa', 'Lixa com apoio', 'lixa', 'Alisa e tira rebarba.', 'Enrole num bloco reto. Comece pela grossa.', 'Um pedaço de madeira plano faz o apoio. A lixa você precisa comprar.'),
  f('pano', 'Pano limpo', 'pano', 'Limpa, seca e protege.', 'Um para molhado, outro para seco.', 'Camiseta velha de algodão.'),
  f('rolo', 'Rolo ou pincel', 'rolo|bandeja', 'Espalha líquido em camada fina.', 'Tire o excesso antes. Passe sempre no mesmo sentido.', 'Pincel largo ou esponja, em área pequena.'),
  f('pincel', 'Pincel', 'pincel|escova', 'Alcança canto e detalhe.', 'Molhe só a metade das cerdas.', 'Esponja pequena ou escova de dente velha.'),
  f('chave', 'Chave de fenda ou Phillips', 'chave', 'Aperta parafuso.', 'Use a ponta do tamanho certo, bem encaixada.', 'Peça emprestada. Faca escapa e corta.'),
  f('tesoura', 'Tesoura', 'tesoura|pinca|estilete', 'Corta papel, fita e tecido.', 'Corte com a peça apoiada.', 'Faca de cozinha bem afiada, sobre uma tábua, em material fino.'),
  f('lanterna', 'Lanterna', 'lanterna', 'Mostra defeito e trinca.', 'Ilumine de lado: a sombra mostra o relevo.', 'A luz do celular.'),
  f('celular', 'Celular', 'celular|este app|lista de|manua', 'Guarda foto, lista e manual.', 'Tire foto antes, durante e depois.', 'Anote e desenhe num papel. Manual perdido: procure no site do fabricante pelo modelo.'),
  f('ajudante', 'Mais uma pessoa', 'segunda pessoa|ajudante', 'Segura, passa e confere.', 'Combine antes quem faz o quê.', 'Não levante peso nem peça grande sem ajuda.', 'epi')
]
/** Têm uma troca que funciona, com coisa de casa ou serviço da loja. */
export const DISPENSA = new Set(['esquadro', 'regua', 'linha', 'desempenadeira', 'borracha', 'talhadeira', 'masseira', 'enxada', 'pa', 'carrinho', 'serra', 'serrote', 'dobrador', 'torques', 'parafusadeira', 'furadeira', 'grampo', 'espacador', 'esponja', 'silicone', 'regador', 'lona', 'papel', 'vassoura', 'rolo', 'pincel', 'lanterna'])
export const ferramentaDe = (nome: string): Ferramenta | undefined => { const n = norm(nome); return FERRAMENTAS.find(x => x.re.test(n)) }
/** Lista sem repetição, na ordem em que aparece. */
export function kitDe(nomes: string[]): { f: Ferramenta; nomes: string[] }[] { const m = new Map<string, { f: Ferramenta; nomes: string[] }>(); for (const n of nomes) { const x = ferramentaDe(n); if (x) { const o = m.get(x.id); if (o) { if (!o.nomes.includes(n)) o.nomes.push(n) } else m.set(x.id, { f: x, nomes: [n] }) } } return [...m.values()] }
const MAT: [RegExp, string][] = [[/fz-(tabua|painel)/, 'm-madeira'], [/fz-(parafuso|passante|bucha|suporte|cantoneira|gancho|pes)/, 'm-parafuso'], [/fz-(acabamento|tinta)/, 'm-selador'], [/fz-manta/, 'm-lona'], [/fz-(terra|areia)/, 'm-areia'], [/fz-bolsao/, 'f-regador'], [/mont-tabua/, 'm-madeira'], [/mont-cola$/, 'm-cola'], [/mont-parafuso/, 'm-parafuso'], [/cavilha-gravata/, 'm-gravata'], [/cavilha-lamelo/, 'm-lamelo'], [/cavilha/, 'm-cavilha'], [/forma-placa/, 'm-madeira'], [/bloco-.*-50$/, 'm-macico'], [/bloco/, 'm-bloco'], [/mont-massa/, 'm-massa'], [/concreto/, 'm-concreto'], [/ferro/, 'm-ferro'], [/arame/, 'm-arame'], [/calco/, 'm-calco'], [/forma|tabua|escora/, 'm-madeira'], [/oleo/, 'm-oleo'], [/selador|tinta|verniz/, 'm-selador'], [/brita/, 'm-brita'], [/terra/, 'm-areia'], [/bucha/, 'm-parafuso'], [/silicone/, 'm-silicone'], [/kit-pia/, 'm-cuba'], [/item-/, 'm-aparelho'], [/rejunte/, 'm-rejunte'], [/argamassa|colante/, 'm-colante'], [/piso|revest/, 'm-revest']]
/** Imagem do material: a do módulo ou do acabamento quando existe; senão a figura do tipo. */
export function imagemMaterial(spec: string): string | undefined { const u = /^mont-un-(.+)-\d+x\d+x\d+$/.exec(spec); if (u) return `./modulos/${u[1]}.webp`; const a = /^mont-(?:tampo|rev)-(.+)$/.exec(spec); if (a && !a[1].startsWith('foto:')) return `./acabamentos/${a[1]}.webp`; const k = MAT.find(([r]) => r.test(spec))?.[1]; return k && `./figuras/${k}.webp` }
