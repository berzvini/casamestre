# Relatório de testes

Execução de 22/12/2026, Linux, Node 22, Chromium do Playwright.

| Conjunto | Resultado |
|---|---|
| Tipos (`tsc` estrito) | sem erros |
| Motor, risco, busca e armazenamento (`npm test`) | 576 de 576 |
| Navegador real sobre o build (`npm run e2e`) | 29 de 29 |

O teste de navegador serve o app em subpasta, como o GitHub Pages, e cobre: as três jornadas completas com recarga; croqui com arrastar e desfazer; mudança de medida com versão e reavaliação; mistura química bloqueada; SOS; foto com referência; backup, arquivo inválido e restauração; abertura e uso sem rede, incluindo 3D; 39 telas em 360, 390, 768, 1024 e 1440 px sem rolagem lateral; botões com pelo menos 44 px em 360 px; texto enorme com tema escuro; console sem erros.

Também cobre o desfazer geral (exemplo, projeto com foto, etapa, orçamento digitado, teclado) e o rascunho do desenho, com recarga. Fora da bateria: três sessões de toques ao acaso com desfazer no meio, 90 telas, sem erro; e verificação de acessibilidade (axe) sem violação, feita antes das mudanças desta rodada.

Também cobre a galeria, a página do modelo (3D, estilo, noite, por dentro), o Montador do zero e o arrastar de peças no 3D com nova versão do projeto. Cada um dos 52 ambientes prontos passa pela conferência de espaço e gera um plano coerente.

O espaço real é testado sem internet: medir com degrau, janela e churrasqueira, conferir que as medidas gravadas são exatas, receber sugestões, juntar pia e fogão, criar o plano e abrir as etapas. Também: mudar a medida e atualizar o plano, e tirar algo que já existe. No motor, todas as sugestões dos 14 desejos cabem sem conflito e geram plano coerente.

A jornada nova escolhe estilo e tampo de concreto sem internet, abre as etapas da base ao selador, confere que toda figura carrega, marca uma ferramenta que falta, vê a saída e abre o tutorial de amarração. No motor: nenhum apoio embaixo da cuba e vão de até 90 cm em todas as larguras de 0,9 a 4 m; quantidades conferidas à mão; ordem das etapas do concreto; toda ação, ferramenta e material com imagem.

Uma execução anterior teve demora de captura de tela em 390 px, e outra em 1440 px, com outros processos usando a máquina. O limite de espera dessas telas subiu para 30 s. Não se repetiu na execução final.

As aberturas têm jornada própria: escolher um desenho de partida, tocar na parede do 3D, esticar o quadrado com o dedo, duplicar, pôr um nicho, conferir as medidas gravadas e criar a churrasqueira embutida com bancada. No motor: uma abertura em cima da outra, o que não pode ficar embaixo da boca de fogo, os 13 desenhos de partida em três tamanhos e as 53 construções em espaço vazio, fora e dentro. Depois da rodada completa só mudou a legenda da planta; as jornadas que passam por ela foram repetidas no build final.

A bancada tem jornada própria: nasce vazia, muda de largura, usa a parede como fundo, recebe pia e cooktop soltos, arrasta, troca o tamanho do cooktop, usa tijolo e tampo de outra medida, volta para editar e vira plano com a etapa de conferir a parede. No motor: 64 bancadas sem apoio embaixo de furo; vão maior que 90 cm sempre avisado; nenhuma resposta das perguntas cria erro nas seis construções testadas; desenhos antigos continuam válidos.

## Defeitos achados e corrigidos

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
