# CasaMestre: orientações para continuar

Comece por STATUS.md. Requisitos completos: docs/PROMPT-MESTRE.md.

- Interface e conteúdo em português do Brasil, frases curtas, sem jargão.
- Nunca inventar preço, fonte, tempo de secagem, teste ou avaliação. Fonte só vira `consultada` depois de lida, com data.
- Não afrouxar `src/domain/risk.ts` nem seus testes para fazer algo passar.
- Medidas em mm. Não renomear ids de etapas, parâmetros ou modelos: projetos salvos dependem deles. Mudou o formato salvo? Migração em `src/storage/db.ts` e `FORMATO` em `backup.ts`.
- Antes de entregar: `npm test`, `npm run build`, `npm run e2e`. Mudou acervo: `npm run catalogo`.
- Sem serviços pagos, chaves ou dados pessoais no repositório.
- Toda entrega termina com o link do app: https://berzvini.github.io/casamestre/
