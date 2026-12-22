# Arquitetura

React + TypeScript estrito + Vite. Sem servidor. Rotas por hash e base relativa.

| Pasta | Papel |
|---|---|
| `src/domain` | Regras puras, sem tela: tipos (zod), cálculos, risco, compilador de planos, compras, exportações |
| `src/content` | Acervo: guias, árvores de problema, glossário, lições, fontes |
| `src/storage` | IndexedDB com migrações. Cada gravação é uma transação única |
| `src/app` | Estado em memória ligado ao IndexedDB, rotas, instalação |
| `src/components` | Componentes, ilustrações, croqui 2D, perspectiva em SVG, 3D |
| `src/features` | Telas |
| `src/ai` | Contrato opcional de IA. Sem provedor e sem uso na interface |

## Decisões

- **Medidas em milímetros** em todo o modelo. A unidade só existe no campo de digitação.
- **Uma cena só.** Planta, frente, perspectiva e 3D leem a mesma `Scene`. O 3D é carregado apenas quando aberto; sem WebGL, fica a perspectiva.
- **Plano é derivado.** O projeto guarda parâmetros; `compilar()` gera etapas, materiais e desenho. Mudar medida mostra a diferença, cria versão e marca etapas feitas para rever.
- **Ids de etapa são estáveis.** Renomear um id quebra o progresso salvo de quem usa o app.
- **Risco falha fechado.** `avaliar()` roda antes de busca, criação, SOS e assistente.
- **Sem preço não é zero.** Totais incompletos aparecem como parciais.
- **CSP sem `eval`.** `src/app/zod.ts` precisa ser o primeiro import.
