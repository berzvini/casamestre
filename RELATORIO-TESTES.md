# Relatório de testes

Execução de 22/12/2026, Linux, Node 22, Chromium do Playwright.

| Conjunto | Resultado |
|---|---|
| Tipos (`tsc` estrito) | sem erros |
| Motor, risco, busca e armazenamento (`npm test`) | 284 de 284 |
| Navegador real sobre o build (`npm run e2e`) | 20 de 20 |

O teste de navegador serve o app em subpasta, como o GitHub Pages, e cobre: as três jornadas completas com recarga; croqui com arrastar e desfazer; mudança de medida com versão e reavaliação; mistura química bloqueada; SOS; foto com referência; backup, arquivo inválido e restauração; abertura e uso sem rede, incluindo 3D; 39 telas em 360, 390, 768, 1024 e 1440 px sem rolagem lateral; botões com pelo menos 44 px em 360 px; texto enorme com tema escuro; console sem erros.

Também cobre a galeria, a página do modelo (3D, estilo, noite, por dentro), o Montador do zero e o arrastar de peças no 3D com nova versão do projeto. Cada um dos 52 ambientes prontos passa pela conferência de espaço e gera um plano coerente.

## Defeitos achados e corrigidos

- Gravação em lote com registro inválido deixava parte dos dados salva.
- Compra de zero embalagens resultava em "-0".
- Validação de dados violava a política CSP.

## Não testado

- Celular Android físico: instalação, câmera, vibração, tela acesa, voz e desempenho.
- Leitor de tela real e auditoria formal de contraste.
- Safari e Firefox.
