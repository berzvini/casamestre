# Situação

Atualizado em 24/12/2026.

## Funciona

- **Meu espaço:** a pessoa mede o lugar real em 8 partes (lados, portas e aberturas, degraus, o que existe, água, luz, gás, sinais de risco), com 3D ao vivo e rascunho guardado.
- **Montar pela foto** (`/escanear`, `src/foto3d/`, `src/features/escanear.tsx`): uma foto de frente ou de um canto. O app sugere as beiras, a pessoa arrasta as bolinhas (lupa, desfazer), informa uma medida e marca portas, janelas e o que existe em cima da foto. Sai o espaço em 3D na medida, com a foto esticada nas paredes e no piso (`foto:<id>@LxA`). Sem IA e sem envio: `camera.ts` acha a câmera e a caixa por mínimos quadrados e informa a margem; `achar.ts` procura as linhas num worker e só sugere acima da nota 0,63. O espaço nasce com `conferidas: false`. Limites: mede uma caixa de cantos retos; não reconhece objetos; testado com imagens do 3D do app e cenas sintéticas, ainda não com fotos reais.
- **Montar o espaço ficou mais direto:** 13 desenhos de partida (`moldes.ts`), toque na parede do 3D para abrir a parede de frente (`src/features/parede.tsx`), arrastar e esticar com o dedo e com medida ao vivo, tamanhos comuns, duplicar.
- **Aberturas:** churrasqueira embutida (só o quadrado), abertura livre, nicho, passa-prato, cobogó e janela basculante. Largura, altura, fundo e altura do piso editáveis; uma pode ficar em cima da outra. Abrir parede é sempre etapa de profissional, depois da avaliação.
- **Ideias prontas** (`/prontas/<cômodo>`, `src/montagem/prontas.ts`, `src/features/prontas.tsx`): ao salvar o espaço, o app monta sozinho projetos completos na medida (26 receitas em 9 tipos de lugar) e fotografa cada um em 3D dentro do espaço da pessoa. Cada peça só entra se `conferir()` não ganhar erro nem aviso; o que não cabe fica de fora e é contado. Seis visuais, outras paredes, tirar peça, fazer ou comprar, criar o passo a passo ou levar para O que dá para fazer. O selo Sem profissional sai do plano de verdade.
- **Torneira de cozinha no quiosque** (`/agua` e `/agua/<cômodo>`, `src/domain/agua.ts`, `src/features/agua.tsx`, `src/components/rota.tsx`): puxa água fria de um cano marrom que já passa por fora, por baixo da terra, até a torneira de cozinha da pia (de parede ou de bancada). Inclui válvula e sifão; se falta esgoto, entra uma etapa de encanador. Quatro telas: o cano da casa, o caminho (até 4 trechos com viradas), a torneira e a lista. Liga com tê, na ponta ou numa torneira que já existe; pode deixar outra torneira, com bico para mangueira, ou uma saída tampada. Calcula cano, conexões, cola, areia, fundo da vala e perda de força. Vira projeto de 15 etapas, 16 se falta esgoto (modelo `agua`). Trava quando o cano é da rua, de outro tipo, sem registro que feche ou com fio, gás, esgoto ou fossa por perto.
- **Móveis que a pessoa faz** (`src/montagem/fazer.ts`, `Mod.eu`): 13 peças de madeira (banco, mesa, prateleiras, painel ripado, hortas, jardim vertical, estante, bancada de oficina e outras) com lista de corte calculada das medidas do desenho, materiais e etapas `fz-*`. São formas simples e usuais, sem cálculo de carga. Acima da largura máxima, volta a ser marceneiro.
- **O que dá para fazer:** 102 construções em 12 grupos, com busca (pia, balcão, embutida, mureta, floreira, banco de tijolo, lareira e outras), avaliadas nesse espaço, com lugares ordenados, motivos, cuidados e "não cabe porque".
- **Pia de inox inteira** (`bancada-tijolo-inox`, `bancada-inox`, `bancada-inox-pes`, `bancada-inox-parede`): a chapa já é o tampo. A base se ajusta à medida da pia comprada e o apoio nunca fica embaixo da cuba. Etapas próprias (`in-*` em `src/montagem/passos.ts`).
- **Tampos sem concreto** (`src/montagem/tampos.ts`, `src/features/tampos.tsx`): 12 tampos de madeira e de placa. Nos de tábuas, 5 juntas (`ac.junta`): só cola, cavilha, lamelo, macho e fêmea, e meia-madeira. Etapas para ficar no mesmo nível (`tm-*`).
- **Desfazer geral** (`src/app/historico.ts`, `src/components/voltas.tsx`): toda gravação passa por `gravar`, que guarda o caminho de volta (até 40 ações, só na memória). Botões no topo, na barra lateral, nas etapas e nos avisos; Ctrl+Z no computador. Volta fotos apagadas. Letras seguidas no mesmo campo contam como uma ação. Zera ao apagar ou substituir tudo, ao mudar dados em outra aba e ao registrar problema de segurança. Tela com rascunho próprio usa `useVoltaLocal`.
- **Rascunho em O que dá para fazer:** desfaz passo a passo e fica em `localStorage` (`casamestre:ideias:<id>`) até criar o plano. Se o espaço mudar, o rascunho é descartado.
- **Excluir projetos:** na lista, no início e dentro do projeto, um ou vários, sempre com confirmação. Foto usada em outro lugar fica.
- **Bancada primeiro, peças depois:** a bancada nasce vazia e pequena (a partir de 40 cm). Pia, cooktop, micro-ondas e lixeira entram um a um (`Mod.em`), com arraste numa vista de cima (`src/features/bancada.tsx`). Os apoios se afastam dos furos e dos canos marcados.
- **Sob medida** (`src/montagem/sob.ts`, `src/features/sob-medida.tsx`): vista de frente editável com o dedo. Apoios ou divisões à mão, conteúdo e largura exata de cada vão, tampo passando da base em qualquer lado, fundo aberto ou fechado, continuação em L ou U, desfazer. Bancada solta em qualquer lugar (`bancada-tijolo-solta`); o balcão pronto pode ser convertido. Fica em `Mod.sob`; sem esse campo, tudo funciona como antes.
- **Perguntas do app** (`src/montagem/perguntas.ts`): usar a parede que já existe como fundo ou ponta, fechar fresta, altura em blocos inteiros, fundo com menos corte, pia mais perto do cano, pia e cooktop mais afastados. Parede usada vira etapa de conferência; ponta apoiada na parede é etapa de profissional.
- **Medidas do que foi comprado:** tijolo e junta, grossura do tampo, peça e caixa de revestimento, rendimento dos sacos, barra de ferro, cuba, cooktop e aparelhos. Mudam desenho, fiadas e quantidades.
- **Jeito mais simples** (`src/montagem/simples.ts`, `src/features/jeito.tsx`): escolha entre simples e completo ao montar a ideia e dentro do projeto. Tampo de concreto vira pedra pronta, a base fica com bloco à vista e os vãos ficam abertos; cada parte pode ser mantida. As etapas trocam ferramenta difícil por coisa comum ou peça cortada na loja. Fica em `real.simples`, com o que cada peça era antes, para voltar. Nunca tira proteção, aviso de parar nem etapa de profissional. Vale para obra de tijolo no espaço da pessoa.
- **Plano no espaço real:** só o que é novo, com 3D por etapa, planta cotada, vista da base, contagem de blocos e 65 erros comuns filtrados pela obra.
- **Estilo primeiro:** na sugestão, a pessoa escolhe um dos 7 estilos ou o material de cada parte e vê o 3D mudar.
- **Tampo de concreto feito na obra:** bancada de tijolo com vão de até 90 cm. Confirmação do profissional, fôrma, ferro, amarração, concreto, cura, desforma e selador, com 3D e quantidades por etapa.
- **Imagens:** 296 figuras próprias (`public/figuras`). No plano feito no espaço da pessoa, cada tipo de ação tem figura.
- **Animações dos gestos:** 30 tutoriais em `/aulas`, incluindo rebocar, pintar e furar. Todo passo tem um filme curto (192 em `public/anima`), feito do mesmo 3D da figura. Tocam sozinhos quando aparecem na tela, têm pausar e devagar, funcionam sem internet e aparecem também nas etapas do projeto. Quem pediu menos movimento no celular vê parado e toca se quiser.
- **Ferramentas:** ficha com imagem, uso e saída para quem não tem. Proteção pessoal não tem substituto. O que a pessoa marca vale para todos os projetos.
- 61 ambientes prontos em 3D realista, 193 módulos, 81 acabamentos, 7 estilos, luz de dia e de noite.
- Montador: paredes prontas, encaixe automático, arrastar, medidas, materiais por peça, desfazer, conferência de espaço, rascunho recuperado.
- Desenho vira projeto com etapas, quantidades, briefing e versões.
- Três jornadas completas: quiosque 4 × 3 m, mancha de café, sobras que viram caixa.
- Cômodos com origem de cada medida, croqui 2D por toque, perspectiva, 3D, antes e depois.
- Planos com versões, diferença antes de aplicar, etapas a rever, três opções comparadas por objetivo.
- Materiais, plano de corte, estoque com reserva e baixa, preços, propostas, orçamento.
- Execução guiada, mãos livres, SOS, diário, fotos anotadas, briefing para profissional.
- Resolver agora, manutenção com agenda, calculadoras, lições, glossário, busca na casa.
- Instalável, sem internet, backup, tema escuro, tamanhos de texto.

## Limites conhecidos

- O app não sabe se a parede existente aguenta: ele manda conferir e, na dúvida, chamar profissional. Tampo com um lado apoiado na parede não tem cálculo de suporte.
- Sob medida: vão acima de 90 cm e tampo passando mais de 5 cm da base geram aviso, não cálculo. Quem define o suporte é quem faz o tampo. Balcão em dois níveis e formato curvo ou inclinado ainda não existem.
- Tampo de concreto: 6 cm, ferro de 6,3 mm a cada 15 cm e cobrimento de 2,5 cm são ponto de partida, sem cálculo. A etapa do profissional trava a fôrma. Prazo de cura e de escora não é informado: nenhuma fonte oficial foi lida.
- O jeito mais simples não vale para os 61 guias, os ambientes prontos nem as peças feitas por profissional. Bloco à vista absorve água e gordura: o app avisa. Loja que não corta bloco: o passo a passo manda usar martelo e talhadeira.
- As animações mostram o gesto de forma simplificada. Não foram revisadas por pedreiro nem pintor. Ferramentas e materiais (`f-*`, `m-*`) continuam em foto parada.
- Os 61 guias antigos e os planos dos ambientes prontos ainda têm poucas figuras; só os planos no espaço da pessoa têm figura por ação.
- Passo a passo completo para fazer sozinho: bancadas, balcão, mureta, floreira, banco e lenheiro de tijolo. As outras construções novas (lareira, grelha, pergolado, guarda-corpo, painel, mesa fixa, casinha do botijão, casa de cachorro) têm roteiro para o profissional: o que mostrar, perguntar e conferir.
- O espaço é um retângulo. Planta em L ou parede inclinada: use o maior retângulo e marque o resto como "Outra coisa fixa". A diferença das diagonais vira aviso, não muda o desenho.
- O 3D foi medido só com vídeo por software. As distâncias conferidas são recomendações usuais; estrutura, chaminé, gás, água e elétrica não são calculadas.
- Assistente é busca por regras, não IA. O contrato em `src/ai` não está ligado a provedor nem à interface.
- Torneira de cozinha no quiosque: o esgoto da pia não é calculado, só pedido ao encanador. Só água fria em cano marrom de colar, com até 4 trechos. Não mede a pressão da casa; a perda de força não conta as curvas. O teste usa a água da casa, não a bomba com medidor da norma. A NBR 5626 não foi lida, só citada pelos fabricantes. Sem revisão de encanador.
- Só uma fonte de governo e duas de fabricante foram lidas (ver FONTES.md). Acervo sem revisão profissional.
- Lembrete com o app fechado depende da agenda do celular.
- Dados não sincronizam entre aparelhos; use backup.
- Plano de corte é uma sugestão simples, não o melhor aproveitamento possível.

- Tampo de madeira e pia de inox: etapas são cuidados usuais, sem revisão de marceneiro. O app não diz tempo de cola nem de acabamento: manda ler o rótulo. Madeira perto de fogo gera aviso.
- Parte dos módulos novos (carro, piscina, sinuca, academia, aparelhos) serve para planejar o lugar e a compra; não há passo a passo de construção para eles.

## Próximos passos

1. Uma pessoa da área revisar `src/montagem/obra.ts`, `erros.ts`, `src/content/aulas.ts` e `ferramentas.ts`: são cuidados usuais, sem revisão profissional.
1. Testar num Android real, principalmente a fluidez do 3D em aparelhos simples.
2. Ler NR-10, NR-35 e outras fontes oficiais e registrar a data em `src/content/fontes.ts`.
3. Ampliar guias por categoria, com revisão de profissionais.
