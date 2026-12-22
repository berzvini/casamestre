# Relatório de testes

Execução de 22/12/2026, Linux, Node 22, Chromium do Playwright.

| Conjunto | Resultado |
|---|---|
| Tipos (`tsc` estrito) | sem erros |
| Motor, risco, busca e armazenamento (`npm test`) | 149 de 149 |
| Navegador real sobre o build (`npm run e2e`) | 17 de 17 |

O teste de navegador serve o app em subpasta, como o GitHub Pages, e cobre: as três jornadas completas com recarga; croqui com arrastar e desfazer; mudança de medida com versão e reavaliação; mistura química bloqueada; SOS; foto com referência; backup, arquivo inválido e restauração; abertura e uso sem rede, incluindo 3D; 33 telas em 360, 390, 768, 1024 e 1440 px sem rolagem lateral; botões com pelo menos 44 px em 360 px; texto enorme com tema escuro; console sem erros.

## Defeitos achados e corrigidos

- Gravação em lote com registro inválido deixava parte dos dados salva.
- Compra de zero embalagens resultava em "-0".
- Validação de dados violava a política CSP.

## Não testado

- Celular Android físico: instalação, câmera, vibração, tela acesa, voz e desempenho.
- Leitor de tela real e auditoria formal de contraste.
- Safari e Firefox.
