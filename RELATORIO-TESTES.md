# Relatório de testes

Execução de 24/12/2026, Linux, Node 22, Chromium do Playwright.

| Conjunto | Resultado |
|---|---|
| Tipos (`tsc` estrito) | sem erros |
| Motor, risco, busca e armazenamento (`npm test`) | 884 de 884 |
| Navegador real sobre o build (`npm run e2e`) | 37 de 37 |

O teste de navegador serve o app em subpasta, como o GitHub Pages, e cobre: as três jornadas completas com recarga; croqui com arrastar e desfazer; mudança de medida com versão e reavaliação; mistura química bloqueada; SOS; foto com referência; backup, arquivo inválido e restauração; abertura e uso sem rede, incluindo 3D; 39 telas em 360, 390, 768, 1024 e 1440 px sem rolagem lateral; botões com pelo menos 44 px em 360 px; texto enorme com tema escuro; console sem erros.

Também cobre o desfazer geral (exemplo, projeto com foto, etapa, orçamento digitado, teclado) e o rascunho do desenho, com recarga. Fora da bateria: três sessões de toques ao acaso com desfazer no meio, 90 telas, sem erro; e verificação de acessibilidade (axe) sem violação em 39 telas, claro e escuro.

Também cobre a galeria, a página do modelo (3D, estilo, noite, por dentro), o Montador do zero e o arrastar de peças no 3D com nova versão do projeto. Cada um dos 61 ambientes prontos passa pela conferência de espaço e gera um plano coerente.

O espaço real é testado sem internet: medir com degrau, janela e churrasqueira, conferir que as medidas gravadas são exatas, receber sugestões, juntar pia e fogão, criar o plano e abrir as etapas. Também: mudar a medida e atualizar o plano, e tirar algo que já existe. No motor, todas as sugestões dos 14 desejos cabem sem conflito e geram plano coerente.

A jornada nova escolhe estilo e tampo de concreto sem internet, abre as etapas da base ao selador, confere que toda figura carrega, marca uma ferramenta que falta, vê a saída e abre o tutorial de amarração. No motor: nenhum apoio embaixo da cuba e vão de até 90 cm em todas as larguras de 0,9 a 4 m; quantidades conferidas à mão; ordem das etapas do concreto; toda ação, ferramenta e material com imagem.

Uma execução anterior teve demora de captura de tela em 390 px, e outra em 1440 px, com outros processos usando a máquina. O limite de espera dessas telas subiu para 30 s. Não se repetiu na execução final.

As aberturas têm jornada própria: escolher um desenho de partida, tocar na parede do 3D, esticar o quadrado com o dedo, duplicar, pôr um nicho, conferir as medidas gravadas e criar a churrasqueira embutida com bancada. No motor: uma abertura em cima da outra, o que não pode ficar embaixo da boca de fogo, os 13 desenhos de partida em três tamanhos e as 53 construções em espaço vazio, fora e dentro. Depois da rodada completa só mudou a legenda da planta; as jornadas que passam por ela foram repetidas no build final.

A bancada tem jornada própria: nasce vazia, muda de largura, usa a parede como fundo, recebe pia e cooktop soltos, arrasta, troca o tamanho do cooktop, usa tijolo e tampo de outra medida, volta para editar e vira plano com a etapa de conferir a parede. No motor: 64 bancadas sem apoio embaixo de furo; vão maior que 90 cm sempre avisado; nenhuma resposta das perguntas cria erro nas seis construções testadas; desenhos antigos continuam válidos.

Montar pela foto tem jornada própria: arquivo errado recusado, marcar os cantos com o dedo e a lupa, desfazer e refazer, informar a altura, marcar uma janela, ver em 3D, salvar e reabrir com a foto da parede. A imagem foi feita no 3D do próprio app, com parede de 4,2 m: informando só a altura, a largura saiu dentro de 15 cm. No motor: câmeras e ambientes de medida conhecida, marcas tremidas, foto sem dado da lente, marcas impossíveis recusadas, lado certo de cada parede e de cada coisa. **Nenhuma foto real de câmera foi testada.** A sugestão automática dos cantos acerta lugares vazios e simples; com móveis na frente, quase sempre a pessoa precisa arrastar.

A torneira de cozinha no quiosque tem jornada própria: cano da rua e chão com gás travam, medir dois trechos, tipo de torneira, falta de esgoto, lista conferida, projeto ligado ao espaço, etapa da vala e materiais; três larguras sem rolagem lateral e axe sem violação em 5 telas, claro e escuro. No motor: conta conferida à mão, fórmula de perda, e todas as combinações de ligação, medida e saída geram plano coerente, com figura, imagem e ficha.

As animações têm jornada própria, sem internet: o filme de rebocar anda, fica devagar, pausa, volta e para sozinho fora da tela; todos os filmes de seis tutoriais tocam; quem pede menos movimento no aparelho vê parado; sem o arquivo, fica a figura. Todos os 159 filmes foram decodificados do começo ao fim e olhados em 6 momentos cada.

O jeito mais simples tem jornada própria, sem internet: trocar, ver o 3D, criar o plano, conferir compras, ferramentas e etapa, manter uma parte, voltar ao completo e desfazer. No motor, todas as sugestões do espaço de teste são comparadas nos dois jeitos: mesma proteção, mesmo risco, mesmos avisos e mesmas etapas de profissional.

A pia de inox e o tampo de madeira têm jornadas próprias: buscar a pia, conferir que não aceita cooktop, abrir as etapas de medir e assentar; escolher o desenho do tampo e a junta, conferir que os dois ficam gravados e que as etapas e a lista acompanham. As telas novas passaram na verificação de acessibilidade, claro e escuro. No motor: todos os tampos e juntas geram plano válido, e o apoio de tijolo nunca fica embaixo da cuba de inox em 8 larguras.

## Defeitos achados e corrigidos

- Na pia de inox sobre tijolo, a cuba ficava em cima do apoio da ponta. O desenho mudou e há teste para isso.

- Mudar as medidas do que foi comprado fazia o projeto avisar que o espaço tinha mudado, e atualizar o espaço apagava essas medidas.
- As etapas de assentar bloco não pediam calçado fechado.

- A figura do nível torto apontava o lado baixo como o mais alto. A bolha corre para o lado alto.

- Montar pela foto: marcas muito erradas podiam dar o dobro da profundidade. Agora o app recusa quando só fecha com uma lente fora do normal.

- A sugestão de pia esticava a bancada até ocupar a parede toda.
- O apoio do meio podia cair em cima de um cano marcado.
- Recorte na parede deixava linhas finas de sombra: a parede agora é uma peça só, com os buracos.

- **Versão publicada antes:** em bancada de tijolo com pia, um apoio podia ficar embaixo da cuba e o vão podia passar de 90 cm.
- Gravação em lote com registro inválido deixava parte dos dados salva.
- Fogão a gás era sugerido encostado na churrasqueira.
- O desenho da pia cobria uma janela que existe.
- Compra de zero embalagens resultava em "-0".
- Validação de dados violava a política CSP.

## Não testado

- Celular Android físico: instalação, câmera, vibração, tela acesa, voz e desempenho.
- Leitor de tela real e auditoria formal de contraste.
- Safari e Firefox.

Ideias prontas e móveis feitos em casa têm duas jornadas: salvar o espaço e ver as ideias com foto própria, filtrar, voltar; e trocar o visual, tirar peça, comprar pronto, criar o plano e abrir a lista de corte. No motor: 26 receitas em 9 tipos de lugar e 5 tamanhos, sem erro nem aviso novo de medida, com figura, ferramenta e imagem em toda etapa própria; água sempre com encanador; lista de corte dos 13 móveis em todas as larguras. Na bateria completa, 35 de 36 passaram; a falha era do próprio teste, que esperava a tela errada ao editar um espaço. Corrigido, passou sozinho. Depois disso só mudou o contraste do nome da peça tirada, conferido de novo na jornada dela. Acessibilidade (axe) sem violação nas quatro telas novas, claro e escuro. Os 5 filmes novos foram olhados em 6 momentos.
