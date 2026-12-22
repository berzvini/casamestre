# Relatório de testes

Execução de 22/12/2026, Linux, Node 22, Chromium do Playwright.

| Conjunto | Resultado |
|---|---|
| Tipos (`tsc` estrito) | sem erros |
| Motor, risco, busca e armazenamento (`npm test`) | 329 de 329 |
| Navegador real sobre o build (`npm run e2e`) | 22 de 22 |

O teste de navegador serve o app em subpasta, como o GitHub Pages, e cobre: as três jornadas completas com recarga; croqui com arrastar e desfazer; mudança de medida com versão e reavaliação; mistura química bloqueada; SOS; foto com referência; backup, arquivo inválido e restauração; abertura e uso sem rede, incluindo 3D; 39 telas em 360, 390, 768, 1024 e 1440 px sem rolagem lateral; botões com pelo menos 44 px em 360 px; texto enorme com tema escuro; console sem erros.

Também cobre a galeria, a página do modelo (3D, estilo, noite, por dentro), o Montador do zero e o arrastar de peças no 3D com nova versão do projeto. Cada um dos 52 ambientes prontos passa pela conferência de espaço e gera um plano coerente.

O espaço real é testado sem internet: medir com degrau, janela e churrasqueira, conferir que as medidas gravadas são exatas, receber sugestões, juntar pia e fogão, criar o plano e abrir as etapas. Também: mudar a medida e atualizar o plano, e tirar algo que já existe. No motor, todas as sugestões dos 14 desejos cabem sem conflito e geram plano coerente.

Uma execução anterior teve demora de captura de tela em 390 px, com outros processos usando a máquina. Não se repetiu na execução final.

## Defeitos achados e corrigidos

- Gravação em lote com registro inválido deixava parte dos dados salva.
- Fogão a gás era sugerido encostado na churrasqueira.
- O desenho da pia cobria uma janela que existe.
- Compra de zero embalagens resultava em "-0".
- Validação de dados violava a política CSP.

## Não testado

- Celular Android físico: instalação, câmera, vibração, tela acesa, voz e desempenho.
- Leitor de tela real e auditoria formal de contraste.
- Safari e Firefox.
