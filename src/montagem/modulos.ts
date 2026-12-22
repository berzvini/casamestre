import type { Item, Mod, Montagem, Slot } from './tipos'
import { ehInox } from './tampos'
export type Servico = 'pedreiro' | 'marmoraria' | 'marceneiro' | 'encanador' | 'gasista' | 'eletricista' | 'vidraceiro' | 'serralheiro' | 'comprar' | 'plantar'
export interface Tipo {
  id: string; nome: string; grupo: string; w: number; d: number; h: number
  /** limites de largura, profundidade e altura; ausente = medida fixa */
  lw?: [number, number]; ld?: [number, number]; lh?: [number, number]
  /** parede = encosta; alto = preso na parede; vao = abre a parede; teto; livre */
  onde: 'parede' | 'alto' | 'vao' | 'teto' | 'livre'
  z?: number; slots: Slot[]; serv: Servico[]
  /** espaço livre recomendado à frente, em mm */
  frente?: number; chato?: boolean; fogo?: boolean; agua?: boolean; tags?: string
  /** ponto de instalação: só marca onde fica */ ponto?: boolean
}
const t = (id: string, nome: string, grupo: string, [w, d, h]: [number, number, number], onde: Tipo['onde'], slots: Slot[], serv: Servico[], x: Partial<Tipo> = {}): Tipo => ({ id, nome, grupo, w, d, h, onde, slots, serv, ...x })
const BAN = { ld: [250, 1200] as [number, number], lh: [400, 1200] as [number, number], frente: 900 }
export const GRUPOS = ['Churrasco e forno', 'Cozinha', 'Mesas e bancos', 'Sala', 'Quarto', 'Banheiro', 'Lavanderia', 'Jogos e academia', 'Jardim', 'Oficina', 'Garagem', 'Portas e janelas', 'Muros e fechamentos', 'Luz e ar', 'Do local']
export const TIPOS: Tipo[] = [
  t('churrasqueira', 'Churrasqueira de tijolo', 'Churrasco e forno', [1000, 700, 2400], 'parede', ['revest', 'tampo'], ['pedreiro'], { lw: [800, 1600], lh: [2000, 3500], frente: 1000, fogo: true }),
  t('churrasqueira-moderna', 'Churrasqueira reta com vidro', 'Churrasco e forno', [1100, 700, 2500], 'parede', ['revest', 'tampo', 'metal'], ['pedreiro', 'vidraceiro'], { lw: [900, 1600], lh: [2000, 3500], frente: 1000, fogo: true }),
  t('forno-pizza', 'Forno de pizza', 'Churrasco e forno', [1200, 1200, 1900], 'livre', ['revest', 'tampo'], ['pedreiro'], { lw: [1000, 1500], ld: [1000, 1500], frente: 1000, fogo: true }),
  t('fogao-lenha', 'Fogão a lenha', 'Churrasco e forno', [1400, 700, 850], 'parede', ['revest', 'tampo'], ['pedreiro'], { lw: [1100, 2000], frente: 1000, fogo: true }),
  t('fogueira', 'Fogueira de piso', 'Churrasco e forno', [1000, 1000, 350], 'livre', ['revest'], ['pedreiro'], { lw: [800, 1500], ld: [800, 1500], fogo: true, frente: 0 }),
  t('bancada', 'Bancada com portas', 'Cozinha', [1200, 600, 900], 'parede', ['tampo', 'movel', 'revest', 'metal'], ['marmoraria', 'marceneiro'], { lw: [300, 6000], ...BAN }),
  t('bancada-gavetas', 'Gaveteiro com tampo', 'Cozinha', [600, 600, 900], 'parede', ['tampo', 'movel', 'revest', 'metal'], ['marmoraria', 'marceneiro'], { lw: [400, 1200], ...BAN }),
  t('bancada-pia', 'Bancada com pia', 'Cozinha', [1200, 600, 900], 'parede', ['tampo', 'movel', 'revest', 'metal'], ['marmoraria', 'marceneiro', 'encanador'], { lw: [800, 4000], ...BAN, agua: true }),
  t('bancada-cooktop', 'Bancada com cooktop', 'Cozinha', [900, 600, 900], 'parede', ['tampo', 'movel', 'revest', 'metal'], ['marmoraria', 'marceneiro', 'gasista'], { lw: [700, 3000], ...BAN, fogo: true }),
  t('bancada-tijolo', 'Bancada de tijolo', 'Cozinha', [1500, 600, 900], 'parede', ['tampo', 'revest', 'movel', 'metal'], ['pedreiro', 'marmoraria'], { lw: [300, 6000], ...BAN }),
  t('bancada-tijolo-solta', 'Bancada solta de tijolo', 'Cozinha', [1800, 700, 900], 'livre', ['tampo', 'revest', 'movel', 'metal'], ['pedreiro', 'marmoraria'], { lw: [300, 6000], ...BAN, ld: [250, 1800], tags: 'ilha península balcão' }),
  t('bancada-tijolo-pia', 'Bancada de tijolo com pia', 'Cozinha', [1500, 600, 900], 'parede', ['tampo', 'revest', 'metal'], ['pedreiro', 'marmoraria', 'encanador'], { lw: [900, 4000], ...BAN, agua: true }),
  t('bancada-tijolo-inox', 'Pia de inox inteira sobre tijolo', 'Cozinha', [1200, 530, 880], 'parede', ['revest', 'metal'], ['pedreiro', 'encanador'], { lw: [800, 3000], ...BAN, ld: [400, 800], agua: true, tags: 'tampo de inox cuba aço' }),
  t('bancada-inox', 'Pia de inox inteira com gabinete', 'Cozinha', [1200, 530, 880], 'parede', ['movel', 'revest', 'metal'], ['marceneiro', 'encanador'], { lw: [800, 3000], ...BAN, ld: [400, 800], agua: true, tags: 'tampo de inox cuba armário' }),
  t('bancada-inox-pes', 'Pia de inox com pés', 'Cozinha', [1200, 600, 880], 'parede', ['revest', 'metal'], ['comprar', 'encanador'], { lw: [600, 3000], ...BAN, ld: [450, 800], agua: true, tags: 'industrial mesa aço solta' }),
  t('bancada-inox-parede', 'Pia de inox na parede', 'Cozinha', [1200, 530, 880], 'parede', ['revest', 'metal'], ['encanador'], { lw: [800, 2000], ...BAN, ld: [400, 700], agua: true, tags: 'suporte mão francesa suspensa' }),
  t('ilha', 'Ilha', 'Cozinha', [1800, 900, 900], 'livre', ['tampo', 'movel', 'metal'], ['marmoraria', 'marceneiro'], { lw: [1000, 3500], ld: [600, 1300], frente: 900 }),
  t('ilha-cooktop', 'Ilha com cooktop', 'Cozinha', [2000, 1000, 900], 'livre', ['tampo', 'movel', 'metal'], ['marmoraria', 'marceneiro', 'gasista'], { lw: [1400, 3500], ld: [800, 1300], frente: 900, fogo: true }),
  t('balcao', 'Balcão de bar', 'Cozinha', [2000, 450, 1100], 'livre', ['tampo', 'revest'], ['pedreiro', 'marmoraria'], { lw: [1000, 4000], ld: [350, 700], lh: [900, 1150], frente: 0 }),
  t('geladeira', 'Geladeira', 'Cozinha', [700, 700, 1800], 'parede', ['metal'], ['comprar'], { lw: [550, 850], ld: [550, 850], lh: [1300, 2100], frente: 900 }),
  t('geladeira-dupla', 'Geladeira lado a lado', 'Cozinha', [920, 750, 1800], 'parede', ['metal'], ['comprar'], { lw: [800, 1100], ld: [600, 900], lh: [1600, 2100], frente: 1000 }),
  t('frigobar', 'Frigobar', 'Cozinha', [500, 520, 850], 'parede', ['metal'], ['comprar'], { lw: [400, 650], ld: [400, 700], lh: [450, 1300], frente: 700 }),
  t('adega', 'Adega', 'Cozinha', [450, 560, 850], 'parede', ['metal'], ['comprar'], { lw: [250, 700], ld: [400, 700], lh: [450, 1900], frente: 700 }),
  t('fogao', 'Fogão de piso', 'Cozinha', [600, 620, 900], 'parede', ['metal'], ['gasista'], { lw: [450, 1100], ld: [450, 750], lh: [800, 1000], frente: 900, fogo: true }),
  t('torre-forno', 'Torre com forno e micro-ondas', 'Cozinha', [650, 600, 2200], 'parede', ['movel', 'metal'], ['marceneiro', 'eletricista'], { lh: [1900, 2700], frente: 900 }),
  t('despensa', 'Armário despensa', 'Cozinha', [800, 550, 2200], 'parede', ['movel', 'metal'], ['marceneiro'], { lw: [400, 2000], ld: [350, 650], lh: [1800, 2700], frente: 700 }),
  t('armario-alto', 'Armário aéreo', 'Cozinha', [1200, 350, 700], 'alto', ['movel', 'metal'], ['marceneiro'], { z: 1500, lw: [300, 4000], lh: [350, 1000] }),
  t('prateleiras', 'Prateleiras com objetos', 'Cozinha', [1200, 250, 600], 'alto', ['movel', 'metal'], ['marceneiro'], { z: 1450, lw: [400, 3000] }),
  t('coifa', 'Coifa', 'Cozinha', [700, 500, 900], 'alto', ['metal'], ['comprar', 'eletricista'], { z: 1600, lw: [600, 1200] }),
  t('mesa', 'Mesa com cadeiras', 'Mesas e bancos', [1800, 1700, 750], 'livre', ['movel', 'tecido'], ['comprar'], { lw: [1200, 3200] }),
  t('mesa-redonda', 'Mesa redonda', 'Mesas e bancos', [1800, 1800, 750], 'livre', ['movel', 'tecido'], ['comprar'], { lw: [1500, 2300], ld: [1500, 2300] }),
  t('mesa-bancos', 'Mesa rústica com bancos', 'Mesas e bancos', [2000, 1500, 750], 'livre', ['movel'], ['comprar'], { lw: [1400, 3500] }),
  t('mesa-bistro', 'Mesa pequena para dois', 'Mesas e bancos', [1400, 600, 750], 'livre', ['movel', 'metal', 'tecido'], ['comprar']),
  t('banquetas', 'Banquetas', 'Mesas e bancos', [1600, 420, 750], 'livre', ['movel', 'metal', 'tecido'], ['comprar'], { lw: [500, 4000] }),
  t('banco', 'Banco comprido', 'Mesas e bancos', [1500, 400, 450], 'livre', ['movel'], ['comprar'], { lw: [800, 3000] }),
  t('sofa', 'Sofá', 'Sala', [2100, 900, 800], 'livre', ['tecido', 'movel'], ['comprar'], { lw: [1400, 3000], frente: 400 }),
  t('sofa-l', 'Sofá em L', 'Sala', [2700, 1700, 800], 'livre', ['tecido', 'movel'], ['comprar'], { lw: [2200, 3600], ld: [1400, 2200], frente: 0 }),
  t('poltrona', 'Poltrona', 'Sala', [800, 820, 850], 'livre', ['tecido', 'movel'], ['comprar'], { frente: 300 }),
  t('painel-tv', 'Painel ripado com TV', 'Sala', [2200, 400, 2300], 'parede', ['movel', 'metal'], ['marceneiro', 'eletricista'], { lw: [1400, 4000], lh: [1600, 2700] }),
  t('rack', 'Rack com TV', 'Sala', [1800, 400, 1350], 'parede', ['movel', 'metal'], ['comprar'], { lw: [1200, 3000] }),
  t('estante', 'Estante com livros', 'Sala', [1200, 320, 2000], 'parede', ['movel'], ['marceneiro'], { lw: [600, 3000], lh: [900, 2700] }),
  t('mesa-centro', 'Mesa de centro', 'Sala', [900, 600, 350], 'livre', ['tampo', 'metal'], ['comprar'], { lw: [500, 1400], ld: [400, 1000] }),
  t('aparador', 'Aparador', 'Sala', [1200, 380, 800], 'parede', ['movel', 'metal'], ['comprar'], { lw: [700, 2000] }),
  t('tapete', 'Tapete', 'Sala', [2400, 1700, 12], 'livre', ['tecido'], ['comprar'], { lw: [800, 5000], ld: [600, 4000], chato: true }),
  t('quadros', 'Quadros', 'Sala', [1200, 40, 700], 'alto', ['movel'], ['comprar'], { z: 1250, lw: [400, 2400] }),
  t('cortina', 'Cortina', 'Sala', [2000, 150, 2400], 'parede', ['tecido', 'metal'], ['comprar'], { lw: [800, 5000], lh: [1200, 3500], chato: true }),
  t('cama-casal', 'Cama de casal', 'Quarto', [1700, 2150, 1100], 'parede', ['movel', 'tecido'], ['comprar'], { lw: [1500, 2100], frente: 600 }),
  t('cama-solteiro', 'Cama de solteiro', 'Quarto', [980, 2050, 900], 'parede', ['movel', 'tecido'], ['comprar'], { frente: 600 }),
  t('criado', 'Criado-mudo com luz', 'Quarto', [450, 400, 550], 'parede', ['movel', 'metal'], ['comprar']),
  t('guarda-roupa', 'Guarda-roupa', 'Quarto', [2000, 600, 2300], 'parede', ['movel', 'metal'], ['marceneiro'], { lw: [900, 4500], lh: [1900, 2800], frente: 700 }),
  t('closet', 'Closet aberto', 'Quarto', [1800, 550, 2300], 'parede', ['movel', 'metal', 'tecido'], ['marceneiro'], { lw: [900, 4500], lh: [1900, 2800], frente: 700 }),
  t('comoda', 'Cômoda', 'Quarto', [1200, 450, 850], 'parede', ['movel', 'metal'], ['comprar'], { lw: [700, 1800], frente: 700 }),
  t('escrivaninha', 'Mesa de trabalho', 'Quarto', [1300, 1050, 1150], 'parede', ['movel', 'metal', 'tecido'], ['comprar'], { lw: [900, 2400] }),
  t('vaso', 'Vaso sanitário', 'Banheiro', [380, 660, 780], 'parede', [], ['encanador'], { frente: 600, agua: true }),
  t('lavatorio', 'Lavatório com gabinete', 'Banheiro', [800, 480, 850], 'parede', ['tampo', 'movel', 'metal', 'revest'], ['marmoraria', 'marceneiro', 'encanador'], { lw: [500, 2200], ld: [380, 600], frente: 600, agua: true }),
  t('box', 'Box com chuveiro', 'Banheiro', [1200, 900, 2100], 'parede', ['metal', 'revest'], ['vidraceiro', 'encanador', 'eletricista'], { lw: [800, 2500], ld: [800, 1500], frente: 600, agua: true }),
  t('banheira', 'Banheira', 'Banheiro', [1700, 800, 580], 'livre', ['metal'], ['encanador'], { lw: [1400, 1900], frente: 600, agua: true }),
  t('espelho', 'Espelho', 'Banheiro', [700, 40, 900], 'alto', ['metal'], ['vidraceiro'], { z: 1050, lw: [400, 2200], lh: [500, 1300] }),
  t('toalheiro', 'Toalheiro', 'Banheiro', [600, 100, 550], 'alto', ['metal', 'tecido'], ['comprar'], { z: 850 }),
  t('maquina', 'Máquina de lavar', 'Lavanderia', [620, 650, 870], 'parede', [], ['comprar', 'encanador'], { lw: [450, 750], ld: [450, 800], lh: [800, 1150], frente: 700, agua: true }),
  t('lava-seca', 'Lavadora e secadora em torre', 'Lavanderia', [620, 680, 1740], 'parede', [], ['comprar', 'encanador'], { lw: [550, 750], ld: [550, 850], lh: [1600, 2000], frente: 700, agua: true }),
  t('tanque', 'Tanque com gabinete', 'Lavanderia', [600, 550, 900], 'parede', ['movel', 'metal', 'revest'], ['encanador', 'marceneiro'], { frente: 700, agua: true }),
  t('varal', 'Varal de teto', 'Lavanderia', [1400, 600, 500], 'teto', ['metal', 'tecido'], ['comprar'], { lw: [900, 2500] }),
  t('planta', 'Vaso com folhagem', 'Jardim', [500, 500, 1200], 'livre', ['revest'], ['plantar'], { lw: [250, 900], ld: [250, 900], lh: [400, 2400] }),
  t('palmeira', 'Palmeira em vaso', 'Jardim', [900, 900, 2200], 'livre', ['revest'], ['plantar'], { lh: [1400, 3500] }),
  t('arvore', 'Árvore', 'Jardim', [2000, 2000, 3500], 'livre', [], ['plantar'], { lw: [1200, 4000], ld: [1200, 4000], lh: [2000, 6000] }),
  t('canteiro', 'Canteiro com plantas', 'Jardim', [1800, 600, 450], 'livre', ['revest'], ['plantar'], { lw: [600, 6000], ld: [300, 1500] }),
  t('horta', 'Horta em caixotes', 'Jardim', [1600, 800, 600], 'livre', ['movel'], ['plantar'], { lw: [800, 3000], ld: [500, 1200] }),
  t('jardim-vertical', 'Jardim vertical', 'Jardim', [1500, 230, 1600], 'alto', ['movel'], ['plantar', 'serralheiro'], { z: 500, lw: [700, 5000], lh: [800, 2400] }),
  t('deck-mod', 'Deck elevado', 'Jardim', [3000, 2000, 120], 'livre', ['movel'], ['marceneiro'], { lw: [1000, 8000], ld: [1000, 6000], chato: true }),
  t('espreguicadeira', 'Espreguiçadeira', 'Jardim', [700, 1900, 800], 'livre', ['movel', 'tecido'], ['comprar']),
  t('rede', 'Rede com suporte', 'Jardim', [3000, 1100, 1300], 'livre', ['movel', 'tecido'], ['comprar']),
  t('ombrelone', 'Ombrelone', 'Jardim', [2600, 2600, 2500], 'livre', ['movel', 'tecido'], ['comprar'], { chato: true }),
  t('ducha', 'Ducha de jardim', 'Jardim', [900, 900, 2200], 'livre', ['movel', 'metal'], ['encanador'], { agua: true }),
  t('bancada-oficina', 'Bancada de oficina', 'Oficina', [1800, 650, 900], 'parede', ['movel', 'metal'], ['comprar'], { lw: [1000, 3500], frente: 900 }),
  t('painel-ferramentas', 'Painel de ferramentas', 'Oficina', [1600, 60, 900], 'alto', ['movel'], ['comprar'], { z: 1150, lw: [800, 3000] }),
  t('estante-metal', 'Estante de aço com caixas', 'Oficina', [1000, 450, 1900], 'parede', ['metal'], ['comprar'], { lw: [700, 2400] }),
  t('porta', 'Porta', 'Portas e janelas', [800, 140, 2100], 'vao', ['movel', 'metal'], ['marceneiro'], { lw: [600, 1200] }),
  t('porta-vidro', 'Porta de vidro de correr', 'Portas e janelas', [2000, 140, 2200], 'vao', ['metal'], ['vidraceiro'], { lw: [1400, 5000], lh: [2000, 2700] }),
  t('janela', 'Janela', 'Portas e janelas', [1200, 140, 1100], 'vao', ['metal'], ['vidraceiro'], { z: 1050, lw: [500, 3500], lh: [400, 1800] }),
  t('passagem', 'Passagem aberta', 'Portas e janelas', [900, 140, 2200], 'vao', [], ['pedreiro'], { lw: [700, 4000] }),
  t('abertura', 'Abertura na parede', 'Portas e janelas', [1000, 140, 1000], 'vao', ['parede'], ['pedreiro'], { z: 900, lw: [100, 8000], lh: [100, 6000], tags: 'buraco vão quadrado recorte' }),
  t('boca-churrasqueira', 'Churrasqueira embutida', 'Portas e janelas', [800, 600, 700], 'vao', ['parede'], ['pedreiro'], { z: 900, lw: [300, 2500], ld: [200, 1200], lh: [250, 1800], fogo: true, tags: 'boca buraco quadrado lareira forno parede' }),
  t('nicho', 'Nicho na parede', 'Portas e janelas', [600, 120, 400], 'vao', ['parede'], ['pedreiro'], { z: 1200, lw: [150, 4000], ld: [50, 1000], lh: [150, 2600] }),
  t('passa-prato', 'Passa-prato com tampo', 'Portas e janelas', [1500, 350, 900], 'vao', ['tampo', 'parede'], ['pedreiro', 'marmoraria'], { z: 1050, lw: [600, 4000], ld: [200, 600], lh: [400, 1500] }),
  t('cobogo', 'Parede de cobogó', 'Portas e janelas', [1000, 140, 1200], 'vao', ['revest'], ['pedreiro'], { z: 900, lw: [400, 5000], lh: [400, 3000], tags: 'elemento vazado ventilação' }),
  t('janela-alta', 'Janela basculante', 'Portas e janelas', [600, 140, 500], 'vao', ['metal'], ['vidraceiro'], { z: 1600, lw: [300, 2000], lh: [300, 900], tags: 'vitrô banheiro' }),
  t('mureta', 'Mureta de tijolo', 'Muros e fechamentos', [2000, 150, 900], 'parede', ['revest'], ['pedreiro'], { lw: [600, 8000], lh: [300, 1000] }),
  t('floreira-tijolo', 'Floreira de tijolo', 'Muros e fechamentos', [1800, 500, 500], 'parede', ['revest'], ['pedreiro'], { lw: [800, 6000], ld: [400, 900], lh: [300, 700] }),
  t('guarda-corpo', 'Guarda-corpo de metal', 'Muros e fechamentos', [2000, 60, 1100], 'parede', ['metal'], ['serralheiro'], { lw: [600, 8000], lh: [1000, 1300], tags: 'grade corrimão' }),
  t('pergolado-mod', 'Pergolado de madeira', 'Muros e fechamentos', [3000, 2500, 2500], 'livre', ['pilar'], ['marceneiro'], { lw: [1800, 6000], ld: [1500, 5000], lh: [2200, 3200], chato: true }),
  t('banco-tijolo', 'Banco de tijolo', 'Mesas e bancos', [1800, 450, 450], 'parede', ['tampo', 'revest'], ['pedreiro', 'marmoraria'], { lw: [800, 4000], ld: [350, 600], lh: [380, 520], frente: 500, tags: 'alvenaria assento' }),
  t('mesa-tijolo', 'Mesa fixa com pés de tijolo', 'Mesas e bancos', [1800, 900, 780], 'livre', ['tampo', 'revest'], ['pedreiro', 'marmoraria'], { lw: [1200, 3000], ld: [700, 1200] }),
  t('mesa-dobravel', 'Mesa dobrável de parede', 'Mesas e bancos', [900, 550, 60], 'alto', ['movel', 'metal'], ['marceneiro'], { z: 720, lw: [500, 1600], ld: [350, 700] }),
  t('lenheiro', 'Lenheiro de tijolo', 'Churrasco e forno', [1200, 500, 900], 'parede', ['tampo', 'revest'], ['pedreiro', 'marmoraria'], { lw: [800, 3000], ld: [400, 700], lh: [500, 1100], frente: 600, tags: 'lenha carvão' }),
  t('parrilla', 'Grelha argentina', 'Churrasco e forno', [1300, 750, 2100], 'parede', ['revest', 'tampo', 'metal'], ['pedreiro', 'serralheiro'], { lw: [1000, 2000], lh: [1800, 3000], frente: 1000, fogo: true, tags: 'parrilla churrasco' }),
  t('lareira', 'Lareira de tijolo', 'Churrasco e forno', [1300, 500, 2400], 'parede', ['revest', 'tampo'], ['pedreiro'], { lw: [1000, 2000], ld: [400, 700], lh: [1200, 3500], frente: 1000, fogo: true }),
  t('casinha-gas', 'Casinha do botijão', 'Cozinha', [800, 550, 900], 'parede', ['revest', 'metal'], ['pedreiro'], { lw: [600, 1400], ld: [450, 700], lh: [700, 1200], frente: 600, tags: 'gás abrigo' }),
  t('painel-ripado', 'Painel ripado de madeira', 'Sala', [2000, 45, 2400], 'parede', ['movel'], ['marceneiro'], { lw: [600, 6000], lh: [1000, 3000], tags: 'parede decorativa' }),
  t('balanco', 'Balanço com estrutura', 'Jardim', [1900, 1300, 2100], 'livre', ['movel', 'tecido'], ['comprar'], { lw: [1500, 2500], frente: 700 }),
  t('casa-cachorro', 'Casa de cachorro', 'Jardim', [900, 1000, 900], 'livre', ['movel', 'telha'], ['marceneiro'], { lw: [600, 1500], ld: [700, 1500], lh: [600, 1300], frente: 500 }),
  t('pendente', 'Pendentes', 'Luz e ar', [1000, 300, 900], 'teto', ['metal'], ['eletricista'], { lw: [300, 3000] }),
  t('spots', 'Trilho de spots', 'Luz e ar', [1500, 100, 180], 'teto', ['metal'], ['eletricista'], { lw: [600, 4000] }),
  t('plafon', 'Plafon', 'Luz e ar', [450, 450, 100], 'teto', ['metal'], ['eletricista']),
  t('arandela', 'Arandela', 'Luz e ar', [140, 160, 300], 'alto', ['metal'], ['eletricista'], { z: 1700 }),
  t('luminaria', 'Luminária de piso', 'Luz e ar', [400, 400, 1600], 'livre', ['metal'], ['comprar']),
  t('varal-solar', 'Varal de luz solar', 'Luz e ar', [4000, 200, 400], 'teto', ['metal'], ['comprar'], { lw: [1500, 10000], tags: 'sem fio sem eletricista' }),
  t('varal-luz', 'Varal de lâmpadas', 'Luz e ar', [4000, 200, 400], 'teto', ['metal'], ['eletricista'], { lw: [1500, 10000] }),
  t('ventilador', 'Ventilador de teto', 'Luz e ar', [1300, 1300, 400], 'teto', ['movel', 'metal'], ['eletricista']),
  t('tampo-mureta', 'Tampo sobre a mureta', 'Cozinha', [1800, 350, 40], 'parede', ['tampo'], ['marmoraria'], { z: 1000, lw: [600, 4000], ld: [250, 500] }),
  t('fogao-industrial', 'Fogão industrial', 'Cozinha', [760, 720, 800], 'parede', [], ['gasista'], { lw: [400, 1600], ld: [400, 900], lh: [700, 900], frente: 900, fogo: true, tags: 'alta pressão bocas restaurante' }),
  t('freezer-h', 'Freezer deitado', 'Cozinha', [1100, 700, 950], 'parede', [], ['comprar'], { lw: [600, 2200], ld: [500, 850], lh: [800, 1100], frente: 800, tags: 'horizontal congelador' }),
  t('freezer-v', 'Freezer em pé', 'Cozinha', [600, 660, 1700], 'parede', [], ['comprar'], { lw: [500, 800], ld: [500, 800], lh: [1200, 2000], frente: 900, tags: 'vertical congelador' }),
  t('lava-loucas', 'Lava-louças', 'Cozinha', [600, 610, 850], 'parede', [], ['comprar', 'encanador'], { lw: [440, 640], ld: [500, 680], lh: [450, 900], frente: 800, agua: true }),
  t('mesa-inox', 'Mesa de inox', 'Cozinha', [1400, 700, 900], 'livre', [], ['comprar'], { lw: [600, 2400], ld: [450, 900], lh: [750, 950], tags: 'industrial apoio aço' }),
  t('cristaleira', 'Cristaleira', 'Cozinha', [1000, 420, 2000], 'parede', ['movel', 'metal'], ['marceneiro'], { lw: [600, 2000], ld: [320, 550], lh: [1500, 2500], frente: 600, tags: 'louça vidro buffet' }),
  t('canto-cafe', 'Canto do café', 'Cozinha', [1000, 450, 1550], 'parede', ['movel', 'tampo', 'metal'], ['marceneiro'], { lw: [600, 1800], ld: [350, 600], frente: 600, tags: 'cafeteira espresso buffet' }),
  t('fruteira', 'Fruteira de piso', 'Cozinha', [400, 320, 1000], 'livre', ['metal'], ['comprar'], { lw: [280, 600], ld: [250, 450], lh: [500, 1300] }),
  t('prateleira-inox', 'Prateleira de inox', 'Cozinha', [1200, 300, 500], 'alto', [], ['comprar'], { z: 1450, lw: [500, 2400], ld: [200, 450], tags: 'industrial aço' }),
  t('carrinho-cozinha', 'Carrinho de apoio', 'Cozinha', [800, 450, 900], 'livre', ['movel', 'metal'], ['comprar'], { lw: [500, 1200], ld: [350, 600], tags: 'rodinha bar bebidas' }),
  t('chopeira', 'Chopeira', 'Cozinha', [600, 650, 1350], 'parede', ['metal'], ['comprar'], { lw: [450, 900], ld: [500, 800], frente: 800, tags: 'chope cerveja barril' }),
  t('churrasqueira-gas', 'Churrasqueira a gás', 'Churrasco e forno', [1300, 600, 1100], 'livre', [], ['comprar', 'gasista'], { lw: [700, 1900], ld: [450, 750], frente: 1000, fogo: true, tags: 'inox grill' }),
  t('churrasqueira-tambor', 'Churrasqueira de tambor', 'Churrasco e forno', [1000, 650, 900], 'livre', [], ['comprar'], { lw: [600, 1400], ld: [450, 750], frente: 1000, fogo: true, tags: 'latão carvão móvel' }),
  t('churrasqueira-bafo', 'Churrasqueira redonda com tampa', 'Churrasco e forno', [700, 700, 950], 'livre', [], ['comprar'], { lw: [450, 900], ld: [450, 900], frente: 1000, fogo: true, tags: 'bafo carvão' }),
  t('defumador', 'Defumador', 'Churrasco e forno', [1500, 750, 1500], 'livre', [], ['comprar'], { lw: [900, 2200], ld: [500, 900], frente: 1000, fogo: true, tags: 'pit smoker defumar' }),
  t('disco-fogo', 'Disco de fogo com tripé', 'Churrasco e forno', [800, 800, 850], 'livre', [], ['comprar'], { lw: [500, 1100], ld: [500, 1100], lh: [500, 1000], frente: 800, fogo: true, tags: 'tacho arado lenha' }),
  t('churrasqueira-pronta', 'Churrasqueira pré-moldada', 'Churrasco e forno', [900, 600, 2300], 'parede', [], ['pedreiro'], { lw: [650, 1400], ld: [450, 800], lh: [1800, 3500], frente: 1000, fogo: true, tags: 'pronta concreto encaixe' }),
  t('sinuca', 'Mesa de sinuca', 'Jogos e academia', [2400, 1400, 820], 'livre', ['movel'], ['comprar'], { lw: [1700, 3100], ld: [950, 1800], frente: 1200, tags: 'bilhar snooker' }),
  t('pebolim', 'Pebolim', 'Jogos e academia', [1400, 1150, 900], 'livre', ['movel'], ['comprar'], { lw: [900, 1600], ld: [900, 1500], frente: 700, tags: 'totó futebol mesa' }),
  t('ping-pong', 'Mesa de pingue-pongue', 'Jogos e academia', [2740, 1525, 760], 'livre', [], ['comprar'], { lw: [1300, 2800], ld: [700, 1600], tags: 'tênis de mesa' }),
  t('mesa-carteado', 'Mesa de cartas', 'Jogos e academia', [1900, 1900, 750], 'livre', ['movel', 'tecido'], ['comprar'], { lw: [1600, 2400], ld: [1600, 2400], tags: 'baralho truco pôquer' }),
  t('esteira-corrida', 'Esteira de corrida', 'Jogos e academia', [780, 1700, 1350], 'livre', [], ['comprar'], { lw: [600, 1000], ld: [1300, 2200], frente: 600, tags: 'academia exercício' }),
  t('bicicleta-ergo', 'Bicicleta ergométrica', 'Jogos e academia', [560, 1100, 1250], 'livre', [], ['comprar'], { lw: [450, 700], ld: [900, 1400], tags: 'academia exercício spinning' }),
  t('banco-musculacao', 'Banco com barra e pesos', 'Jogos e academia', [1700, 1500, 1250], 'livre', [], ['comprar'], { lw: [1300, 2300], ld: [1200, 1900], frente: 600, tags: 'academia supino' }),
  t('piscina', 'Piscina de armação', 'Jardim', [3000, 2000, 750], 'livre', [], ['comprar'], { lw: [1500, 7500], ld: [1200, 4000], lh: [400, 1350], frente: 700, tags: 'água montar' }),
  t('spa', 'Banheira de hidromassagem', 'Jardim', [2000, 2000, 850], 'livre', ['movel'], ['comprar', 'eletricista', 'encanador'], { lw: [1500, 2600], ld: [1500, 2600], frente: 700, agua: true, tags: 'spa ofurô jacuzzi' }),
  t('fonte', 'Fonte de água', 'Jardim', [1200, 1200, 1500], 'livre', [], ['comprar', 'eletricista'], { lw: [500, 2000], ld: [500, 2000], lh: [600, 2200], tags: 'chafariz' }),
  t('composteira', 'Composteira', 'Jardim', [500, 400, 750], 'livre', [], ['comprar'], { lw: [300, 800], ld: [250, 700], lh: [400, 1100], tags: 'minhoca adubo' }),
  t('cisterna', 'Cisterna para chuva', 'Jardim', [900, 900, 1500], 'livre', [], ['comprar', 'encanador'], { lw: [500, 1600], ld: [500, 1600], lh: [900, 2200], tags: 'água reservatório caixa' }),
  t('escorregador', 'Escorregador', 'Jardim', [2600, 1000, 1700], 'livre', [], ['comprar'], { lw: [1800, 3500], ld: [700, 1400], lh: [1100, 2300], frente: 800, tags: 'parquinho criança' }),
  t('casinha-crianca', 'Casinha de criança', 'Jardim', [1500, 1300, 1800], 'livre', ['movel'], ['marceneiro'], { lw: [1000, 2400], ld: [900, 2000], lh: [1300, 2300], frente: 700, tags: 'brincar boneca' }),
  t('cama-elastica', 'Cama elástica', 'Jardim', [2400, 2400, 2300], 'livre', [], ['comprar'], { lw: [1300, 4400], ld: [1300, 4400], lh: [1700, 2800], frente: 800, tags: 'pula-pula trampolim' }),
  t('caixa-areia', 'Caixa de areia', 'Jardim', [1500, 1500, 280], 'livre', [], ['comprar'], { lw: [800, 3000], ld: [800, 3000], lh: [180, 450], tags: 'criança parquinho' }),
  t('galinheiro', 'Galinheiro', 'Jardim', [2600, 1400, 1900], 'livre', ['movel', 'telha'], ['marceneiro'], { lw: [1600, 5000], ld: [1000, 3000], lh: [1400, 2500], frente: 700, tags: 'galinha ovos' }),
  t('estufa', 'Estufa de plantas', 'Jardim', [2000, 2600, 2300], 'livre', [], ['comprar'], { lw: [1500, 4000], ld: [1400, 6000], lh: [1900, 2800], frente: 700, tags: 'mudas orquidário' }),
  t('horta-vertical', 'Horta em degraus', 'Jardim', [1300, 700, 1500], 'livre', ['movel'], ['plantar'], { lw: [700, 2400], ld: [500, 1000], lh: [900, 1900], tags: 'temperos vertical' }),
  t('banco-jardim', 'Banco de jardim', 'Jardim', [1500, 620, 850], 'livre', ['movel', 'metal'], ['comprar'], { lw: [1000, 2200], frente: 500, tags: 'praça' }),
  t('gazebo', 'Tenda com cortinas', 'Jardim', [3000, 3000, 2600], 'livre', ['tecido'], ['comprar'], { lw: [2000, 5000], ld: [2000, 5000], lh: [2300, 3400], chato: true, tags: 'gazebo sombra' }),
  t('lixeiras', 'Lixeiras de reciclagem', 'Jardim', [1300, 520, 1000], 'parede', [], ['comprar'], { lw: [500, 2600], ld: [350, 800], lh: [500, 1200], frente: 600, tags: 'lixo separar' }),
  t('beliche', 'Beliche', 'Quarto', [1000, 2050, 1700], 'parede', ['movel', 'tecido'], ['comprar'], { lw: [850, 1500], lh: [1500, 2000], frente: 600 }),
  t('berco', 'Berço', 'Quarto', [1350, 720, 950], 'livre', ['movel', 'tecido'], ['comprar'], { lw: [1000, 1600], ld: [600, 900], frente: 600, tags: 'bebê' }),
  t('penteadeira', 'Penteadeira', 'Quarto', [1000, 900, 1450], 'parede', ['movel', 'metal', 'tecido'], ['comprar'], { lw: [700, 1600], tags: 'maquiagem espelho' }),
  t('cabideiro', 'Arara de roupas', 'Quarto', [1200, 480, 1650], 'livre', ['metal', 'movel', 'tecido'], ['comprar'], { lw: [600, 2000], lh: [1300, 1900], tags: 'cabide' }),
  t('bau', 'Baú com assento', 'Quarto', [1100, 450, 480], 'livre', ['movel', 'tecido', 'metal'], ['comprar'], { lw: [600, 1800], ld: [350, 600], lh: [380, 600], tags: 'recamier banco guardar' }),
  t('sapateira', 'Sapateira', 'Quarto', [800, 280, 1100], 'parede', ['movel', 'metal'], ['comprar'], { lw: [500, 1400], ld: [170, 400], lh: [600, 1800], frente: 500, tags: 'sapatos entrada' }),
  t('cadeira-escritorio', 'Cadeira de escritório', 'Quarto', [620, 620, 1050], 'livre', ['tecido'], ['comprar'], { tags: 'giratória' }),
  t('puff', 'Pufe', 'Sala', [500, 500, 420], 'livre', ['tecido'], ['comprar'], { lw: [300, 900], ld: [300, 900], lh: [300, 550] }),
  t('mesa-lateral', 'Mesinha lateral', 'Sala', [500, 500, 550], 'livre', ['movel', 'metal'], ['comprar'], { lw: [300, 700], ld: [300, 700], lh: [400, 700] }),
  t('lareira-eletrica', 'Lareira elétrica', 'Sala', [1200, 350, 1000], 'parede', ['movel'], ['comprar'], { lw: [700, 1800], ld: [250, 500], lh: [700, 1300], frente: 1000, tags: 'aquecedor fogo falso' }),
  t('piano', 'Piano de parede', 'Sala', [1450, 620, 1200], 'parede', ['movel'], ['comprar'], { lw: [1300, 1600], ld: [450, 700], lh: [900, 1350], frente: 900, tags: 'teclado música' }),
  t('lavatorio-coluna', 'Lavatório de coluna', 'Banheiro', [550, 450, 850], 'parede', ['metal'], ['encanador'], { lw: [400, 750], ld: [350, 550], frente: 600, agua: true, tags: 'pia louça' }),
  t('armario-banheiro', 'Espelho com armário', 'Banheiro', [800, 150, 700], 'alto', ['movel'], ['comprar'], { z: 1200, lw: [400, 1600], ld: [100, 250], lh: [450, 1000], tags: 'espelheira' }),
  t('tanque-inox', 'Tanque de inox', 'Lavanderia', [600, 550, 880], 'parede', ['metal', 'revest'], ['comprar', 'encanador'], { lw: [450, 900], ld: [400, 700], frente: 700, agua: true }),
  t('tanque-duplo', 'Tanque duplo com esfregador', 'Lavanderia', [1150, 560, 850], 'parede', ['metal', 'revest'], ['comprar', 'encanador'], { lw: [900, 1500], ld: [450, 700], frente: 700, agua: true, tags: 'roupa' }),
  t('tabua-passar', 'Tábua de passar', 'Lavanderia', [1350, 380, 900], 'livre', ['tecido'], ['comprar'], { lw: [900, 1600], ld: [280, 480], lh: [700, 1000], frente: 600, tags: 'ferro roupa' }),
  t('aquecedor-agua', 'Aquecedor de água a gás', 'Lavanderia', [380, 220, 620], 'alto', [], ['gasista', 'encanador'], { z: 1250, lw: [300, 500], lh: [450, 800], tags: 'passagem banho quente' }),
  t('compressor', 'Compressor de ar', 'Oficina', [900, 450, 800], 'livre', [], ['comprar'], { lw: [500, 1500], ld: [300, 650], lh: [500, 1200] }),
  t('serra-mesa', 'Serra de mesa', 'Oficina', [800, 750, 900], 'livre', [], ['comprar'], { lw: [550, 1600], ld: [500, 1100], lh: [750, 1000], frente: 1200, tags: 'marcenaria' }),
  t('carrinho-ferramentas', 'Carrinho de ferramentas', 'Oficina', [750, 480, 950], 'livre', [], ['comprar'], { lw: [500, 1200], ld: [350, 650], lh: [700, 1100], tags: 'gaveteiro' }),
  t('armario-aco', 'Armário de aço', 'Oficina', [900, 400, 1900], 'parede', [], ['comprar'], { lw: [350, 1800], ld: [300, 550], lh: [1500, 2100], frente: 600, tags: 'vestiário' }),
  t('carro', 'Carro', 'Garagem', [1850, 4400, 1500], 'livre', [], [], { lw: [1500, 2200], ld: [3200, 5600], lh: [1300, 2000], frente: 0, tags: 'vaga automóvel' }),
  t('moto', 'Moto', 'Garagem', [780, 2050, 1150], 'livre', [], [], { lw: [600, 1000], ld: [1600, 2500], tags: 'motocicleta vaga' }),
  t('bicicleta', 'Bicicleta', 'Garagem', [600, 1750, 1050], 'livre', [], [], { ld: [1200, 1900] }),
  t('bicicletario', 'Suporte de bicicletas', 'Garagem', [1300, 1750, 1050], 'livre', [], ['comprar'], { lw: [450, 3500], tags: 'bicicletário' }),
  t('portao', 'Portão de correr', 'Muros e fechamentos', [3000, 120, 2200], 'parede', ['metal'], ['serralheiro'], { lw: [900, 6000], lh: [1200, 3000], tags: 'garagem ferro' }),
  t('cerca-madeira', 'Cerca de madeira', 'Muros e fechamentos', [2000, 100, 1100], 'parede', ['movel'], ['marceneiro'], { lw: [800, 10000], lh: [500, 1800], tags: 'ripa quintal' }),
  t('cerca-viva', 'Cerca viva', 'Muros e fechamentos', [2000, 450, 1500], 'parede', [], ['plantar'], { lw: [600, 10000], ld: [300, 900], lh: [500, 2600], tags: 'planta muro verde' }),
  t('split', 'Ar-condicionado', 'Luz e ar', [850, 220, 300], 'alto', [], ['comprar', 'eletricista'], { z: 2150, lw: [650, 1200], tags: 'split ar frio' }),
  t('exaustor', 'Exaustor de parede', 'Luz e ar', [400, 180, 400], 'alto', [], ['comprar', 'eletricista'], { z: 1900, lw: [250, 700], lh: [250, 700], tags: 'fumaça ventilação' }),
  t('ventilador-parede', 'Ventilador de parede', 'Luz e ar', [600, 380, 600], 'alto', [], ['comprar', 'eletricista'], { z: 1900, lw: [400, 800], lh: [400, 800] }),
  t('aquecedor-piso', 'Aquecedor elétrico', 'Luz e ar', [650, 260, 620], 'livre', [], ['comprar'], { lw: [350, 1100], frente: 1000, tags: 'óleo frio' }),
  t('refletor', 'Refletor', 'Luz e ar', [300, 160, 260], 'alto', [], ['comprar', 'eletricista'], { z: 2100, lw: [150, 500], tags: 'led quintal' }),
  t('poste-jardim', 'Poste de luz', 'Luz e ar', [220, 220, 2000], 'livre', ['metal'], ['comprar', 'eletricista'], { lh: [500, 3000], tags: 'jardim iluminação' }),
  t('pilar', 'Pilar', 'Do local', [200, 200, 2700], 'livre', ['pilar'], [], { lw: [60, 1000], ld: [60, 1000], lh: [300, 8000] }),
  t('parede-meio', 'Parede no meio', 'Do local', [1500, 130, 2700], 'livre', ['parede'], [], { lw: [200, 15000], ld: [50, 500], lh: [300, 8000] }),
  t('bloco', 'Outra coisa fixa', 'Do local', [600, 600, 900], 'livre', ['parede'], [], { lw: [50, 10000], ld: [50, 10000], lh: [20, 8000] }),
  t('plataforma', 'Parte mais alta do piso', 'Do local', [2000, 1500, 150], 'livre', ['piso'], [], { lw: [200, 30000], ld: [200, 30000], lh: [10, 1200], chato: true }),
  t('ponto-agua', 'Ponto de água', 'Do local', [90, 60, 90], 'alto', [], [], { z: 550, chato: true, ponto: true }),
  t('ponto-esgoto', 'Saída de esgoto', 'Do local', [100, 60, 100], 'alto', [], [], { z: 400, chato: true, ponto: true }),
  t('tomada', 'Tomada', 'Do local', [80, 20, 120], 'alto', [], [], { z: 1100, chato: true, ponto: true }),
  t('ponto-gas', 'Ponto de gás', 'Do local', [90, 60, 90], 'alto', [], [], { z: 600, chato: true, ponto: true }),
  t('quadro-luz', 'Quadro de luz', 'Do local', [350, 80, 450], 'alto', [], [], { z: 1500, chato: true, ponto: true }),
  t('ralo', 'Ralo', 'Do local', [150, 150, 8], 'livre', [], [], { chato: true, ponto: true })
]
const M = new Map(TIPOS.map(x => [x.id, x]))
export const tipo = (id: string): Tipo | undefined => M.get(id)
export const dims = (m: Mod) => { const x = tipo(m.t); return { w: m.w ?? x?.w ?? 500, d: m.d ?? x?.d ?? 500, h: m.h ?? x?.h ?? 500 } }
/** Altura do piso naquele ponto: 0 no piso geral, mais em cima de uma parte elevada. */
export const nivel = (g: { mods?: Mod[] }, x: number, y: number) => { let h = 0; for (const p of g.mods ?? []) if (p.t === 'plataforma' && !p.sai) { const r = planta(p); if (x >= r.x - 1 && x <= r.x + r.w + 1 && y >= r.y - 1 && y <= r.y + r.d + 1) h = Math.max(h, dims(p).h) } return h }
/** Altura da base do módulo em relação ao piso geral. O z do módulo conta do piso onde ele está. */
export const base = (m: Mod, g: Pick<Montagem, 'h'> & { mods?: Mod[] }) => { const x = tipo(m.t); return m.t === 'plataforma' ? 0 : x?.onde === 'teto' ? m.z ?? Math.max(0, g.h - dims(m).h) : (m.z ?? x?.z ?? 0) + nivel(g, m.x, m.y) }
/** Abertura por onde uma pessoa passa. As outras (janela, nicho, boca) deixam pôr coisa baixa na frente. */
export const passaGente = (m: Mod) => ['porta', 'porta-vidro', 'passagem'].includes(m.t) || (m.t === 'abertura' && (m.z ?? 900) < 100 && dims(m).h >= 1800 && dims(m).w >= 600)
/* ---- o que vai em cima da bancada: a bancada vem primeiro, cada peça tem lugar e tamanho próprios ---- */
/** Aparelhos que pedem tomada. */
export const ELETRICO = /geladeira|frigobar|adega|maquina|lava-|coifa|rack|freezer|chopeira|esteira-|compressor|serra-mesa|^spa|^fonte|canto-cafe|aquecedor-piso|lareira-eletrica/
export interface TipoItem { id: string; nome: string; w: number; d: number; lw: [number, number]; ld: [number, number]; serv: Servico[]; /** abre buraco no tampo */ furo: boolean; /** quanto precisa sobrar de fundo na bancada */ folga: number; tam: [string, number, number][] }
export const ITENS: TipoItem[] = [
  { id: 'cuba', nome: 'Pia', w: 500, d: 400, lw: [200, 1200], ld: [200, 550], serv: ['encanador'], furo: true, folga: 170, tam: [['30 × 30', 300, 300], ['40 × 34', 400, 340], ['50 × 40', 500, 400], ['Dupla 80 × 40', 800, 400]] },
  { id: 'cooktop', nome: 'Cooktop', w: 580, d: 500, lw: [250, 1000], ld: [300, 600], serv: ['gasista'], furo: true, folga: 90, tam: [['2 bocas 30 × 50', 300, 500], ['4 bocas 58 × 50', 580, 500], ['5 bocas 75 × 50', 750, 500]] },
  { id: 'microondas', nome: 'Micro-ondas', w: 480, d: 360, lw: [350, 700], ld: [250, 600], serv: ['comprar', 'eletricista'], furo: false, folga: 0, tam: [['45 × 34', 450, 340], ['52 × 42', 520, 420]] },
  { id: 'lixeira', nome: 'Lixeira embutida', w: 250, d: 250, lw: [150, 400], ld: [150, 400], serv: [], furo: true, folga: 150, tam: [['20 × 20', 200, 200], ['25 × 25', 250, 250]] },
  ...([['filtro', 'Filtro de água', 260, 300, false], ['airfryer', 'Air fryer', 320, 360, true], ['forninho', 'Forno elétrico', 520, 420, true], ['cafeteira', 'Cafeteira', 240, 320, true], ['grill', 'Churrasqueira elétrica', 480, 330, true], ['escorredor', 'Escorredor de louça', 450, 320, false], ['chapa', 'Chapa para lanche', 600, 420, true], ['tv', 'Televisão', 720, 220, true], ['horta-mesa', 'Vasos de tempero', 480, 180, false]] as [string, string, number, number, boolean][]).map(([id, nome, w, d, luz]): TipoItem => ({ id, nome, w, d, lw: [120, 1200], ld: [120, 700], serv: luz ? ['comprar', 'eletricista'] : ['comprar'], furo: false, folga: 0, tam: [[`${w / 10} × ${d / 10}`, w, d], [`${Math.round(w * .8 / 10)} × ${Math.round(d * .85 / 10)}`, Math.round(w * .8 / 10) * 10, Math.round(d * .85 / 10) * 10]] }))
]
/* ---- o que vai em cada vão, embaixo do tampo ---- */
export interface TipoVao { id: string; nome: string; img: string; serv?: Servico; /** só em base de tijolo */ tij?: boolean }
export const VAOS_T: TipoVao[] = [
  { id: 'livre', nome: 'Aberto', img: 'abrir' }, { id: 'prat', nome: 'Prateleira', img: 'prat' }, { id: 'prat2', nome: '2 prateleiras', img: 'prat2' }, { id: 'portas', nome: 'Portas', img: 'portas', serv: 'marceneiro' }, { id: 'gavetas', nome: 'Gavetas', img: 'gavetas', serv: 'marceneiro' },
  { id: 'lenha', nome: 'Lenha', img: 'lenha' }, { id: 'aparelho', nome: 'Frigobar ou aparelho', img: 'aparelho', serv: 'eletricista' }, { id: 'fechado', nome: 'Fechado com tijolo', img: 'fechado', tij: true }
]
export const tipoVao = (id: string) => VAOS_T.find(v => v.id === id) ?? VAOS_T[0]
/** Quanto o tampo passa da base. Na frente, 3 cm de saída para a água pingar fora. */
export const sobraDe = (m: Mod) => ({ frente: m.sob?.sobra?.frente ?? 30, tras: m.sob?.sobra?.tras ?? 0, esq: m.sob?.sobra?.esq ?? 0, dir: m.sob?.sobra?.dir ?? 0 })
/** Meio da base, no fundo da bancada, quando o tampo passa mais de um lado que do outro. */
export const centroZ = (m: Mod) => { const s = sobraDe(m); return (s.tras - (s.frente - 30)) / 2 }
/** Fundo que tem base embaixo: é onde cabe pia e cooktop. */
export const fundoUtil = (m: Mod) => { const s = sobraDe(m); return dims(m).d - s.tras - Math.max(0, s.frente - 30) }
export const tipoItem = (id: string) => ITENS.find(x => x.id === id)
export const recebe = (t: string) => /^bancada(?!-oficina)|^ilha|^balcao/.test(t)
/** Pia de inox inteira já vem furada de fábrica: só recebe o que apoia em cima. */
/** Quanto de fundo sobra em volta do furo. A pia de inox já sai de fábrica com a cuba no lugar: pede menos. */
export const folgaDe = (m: Mod, i: TipoItem) => i.furo && ehInox(m.t) ? Math.min(i.folga, 90) : i.folga
export const podeItem = (t: string, i: TipoItem) => !i.furo || i.id === 'cuba' || !ehInox(t)
/** Onde fica a cuba nos módulos antigos, que já vinham com ela. */
export const cubaDe = (w: number, d: number) => ({ x: w > 1180 ? -w * .12 : 0, w: Math.min(560, w * .5), d: Math.min(400, d - 170) })
export function itens(m: Mod): Item[] {
  if (m.em) return m.em.filter(i => tipoItem(i.t)); const { w, d } = dims(m), c = cubaDe(w, d)
  if (m.t === 'bancada-tijolo-pia' || m.t === 'bancada-pia') return [{ id: 'cuba', t: 'cuba', x: w / 2 + c.x, w: c.w, d: c.d }]
  if (ehInox(m.t)) { const cw = Math.min(500, Math.round(w * .42)); return [{ id: 'cuba', t: 'cuba', x: Math.round(w > 900 ? w - (m.t === 'bancada-tijolo-inox' ? 170 : 60) - cw / 2 : w / 2), w: cw, d: Math.min(400, d - 150) }] }
  return m.t === 'bancada-cooktop' || m.t === 'ilha-cooktop' ? [{ id: 'cooktop', t: 'cooktop', x: w / 2, w: 580, d: 460 }] : []
}
const SOLTA: Record<string, string> = { 'bancada-tijolo-pia': 'bancada-tijolo', 'bancada-pia': 'bancada', 'bancada-cooktop': 'bancada', 'ilha-cooktop': 'ilha' }
/** Transforma o módulo pronto em bancada + peças soltas, no mesmo lugar. */
export const soltar = (m: Mod): Mod => SOLTA[m.t] ? { ...m, t: SOLTA[m.t], em: itens(m).map(i => ({ ...i, x: Math.round(i.x), w: Math.round(i.w), d: Math.round(i.d) })) } : m
export const temItem = (m: Mod, t: string) => itens(m).some(i => i.t === t)
export const temPia = (m: Mod) => temItem(m, 'cuba')
export const temAgua = (m: Mod) => !!tipo(m.t)?.agua || temPia(m)
export const temFogo = (m: Mod) => !!tipo(m.t)?.fogo || temItem(m, 'cooktop')
/** Aparelho a gás de cozinha: fogão ou cooktop. */
export const temGas = (m: Mod) => /^fogao$|^fogao-industrial$|^churrasqueira-gas$|^aquecedor-agua$/.test(m.t) || temItem(m, 'cooktop')
export const servDe = (m: Mod): Servico[] => m.eu ? [] : [...new Set([...(tipo(m.t)?.serv ?? []), ...itens(m).flatMap(i => tipoItem(i.t)!.serv.filter(s => s !== 'comprar')), ...(m.sob?.vaos ?? []).flatMap(v => tipoVao(v).serv ?? [])])]
/** Só a pia ou só o cooktop, no lugar em que está no espaço, para medir distâncias. */
export function soItem(m: Mod, i: Item): Mod { const a = -m.rot * Math.PI / 180, x = i.x - dims(m).w / 2, z = (i.t === 'cuba' ? 25 : 0) + centroZ(m), c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a)); return { ...m, x: m.x + x * c + z * s, y: m.y - x * s + z * c, w: i.w, d: i.d, em: [], sob: undefined } }
export const parte = (m: Mod, t: string): Mod => { const i = itens(m).find(x => x.t === t); return i ? soItem(m, i) : m }
export const nomeMod = (m: Mod) => { if (m.nome) return m.nome; const n = tipo(m.t)?.nome ?? m.t, q = m.em ? [...new Set(itens(m).map(i => tipoItem(i.t)!.nome.toLowerCase()))] : []; return q.length ? `${n} com ${q.length > 1 ? `${q.slice(0, -1).join(', ')} e ${q.at(-1)}` : q[0]}` : n }
/** retângulo ocupado em planta */
export const planta = (m: Mod) => { const { w, d } = dims(m), q = Math.round(m.rot / 90) % 2 !== 0, a = q ? d : w, b = q ? w : d; return { x: m.x - a / 2, y: m.y - b / 2, w: a, d: b } }
