# Arquitetura

React + TypeScript estrito + Vite. Sem servidor. Rotas por hash e base relativa.

| Pasta | Papel |
|---|---|
| `src/domain` | Regras puras, sem tela: tipos (zod), cálculos, risco, compilador de planos, compras, exportações |
| `src/features/parede.tsx` | Parede vista de frente: arrastar, esticar e cotas ao vivo. Usada em Meu espaço e nas sugestões |
| `src/montagem/moldes.ts` | Desenhos de partida do espaço |
| `src/montagem` | Ambientes prontos, módulos, acabamentos, regras de encaixe e circulação, plano de obra a partir do desenho |
| `src/foto3d` | Montar pela foto: câmera e medidas (`camera.ts`), busca das beiras (`achar.ts`, em worker), foto esticada e espaço (`montar.ts`), lente (`exif.ts`) |
| `src/render` | 3D realista (three.js): texturas desenhadas por código, peças, luz de dia e de noite |
| `src/content` | Acervo: guias, árvores de problema, glossário, lições, fontes |
| `src/storage` | IndexedDB com migrações. Cada gravação é uma transação única |
| `src/app` | Estado em memória ligado ao IndexedDB, histórico de desfazer, rotas, instalação |
| `src/components` | Componentes, ilustrações, croqui 2D, perspectiva em SVG, 3D |
| `src/features` | Telas |
| `src/ai` | Contrato opcional de IA. Sem provedor e sem uso na interface |

## Decisões

- **Medidas em milímetros** em todo o modelo. A unidade só existe no campo de digitação.
- **Uma cena só.** Planta, frente, perspectiva e 3D leem a mesma `Scene`. O 3D é carregado apenas quando aberto; sem WebGL, fica a perspectiva.
- **Plano é derivado.** O projeto guarda parâmetros; `compilar()` gera etapas, materiais e desenho. Mudar medida mostra a diferença, cria versão e marca etapas feitas para rever.
- **Figuras.** `src/render/figuras.ts` desenha as cenas; `node scripts/miniaturas.mjs figuras [id]` grava em `public/figuras` (precisa do `vite` na porta 5199). `src/content/figuras.ts` liga o texto da ação à figura por regra; etapa só usa com `figuras: true`. Ação nova sem figura quebra o teste `tutoriais`. A cena não vai para o celular.
- **Ferramentas.** `src/content/ferramentas.ts` reconhece o nome escrito na etapa. Nome sem ficha quebra o teste. A resposta fica em `settings.tenho`.
- **Montagem.** Projeto do Montador guarda o desenho (`montagem`) e cada versão dele; `planoMontagem()` gera etapas, quantidades e quem faz. Fogo, gás, água, elétrica e estrutura sempre viram etapa de profissional.
- **Sob medida.** `Mod.sob` guarda apoios (`ap`), conteúdo dos vãos (`vaos`), sobra do tampo (`sobra`) e parede de trás (`tras`). `eixos()`, `partes()` e `baseAlvenaria()` são a única conta: 3D, conferência, quantidades e etapas leem dela. `sob.ts` só devolve peças novas.
- **Tampos e juntas.** `tampos.ts` tem os tampos feitos em casa (`FEITOS`) e as juntas (`JUNTAS`); a escolha fica em `ac.tampo` e `ac.junta`. `passos.ts` monta as etapas `tm-*` e `in-*`. `ehInox()` marca as pias em que a chapa já é o tampo. `folgaDe()` é a única conta de folga da cuba.
- **Água.** `agua.ts` é um modelo comum (`TEMPLATES`): `barrados()` diz o que trava e o que fazer, `contaAgua()` faz a conta, `montar()` gera etapas e compras. A tela `/agua` só preenche os valores e cria o projeto. Figuras `ag-*` em `src/render/anima3.ts`.
- **Ideias prontas.** `prontas.ts` tem as receitas (`RECEITAS`: peças principais na parede e extras) e os visuais (`LOOKS`). `montar(receita, espaço)` devolve uma opção por lado; `serve()` repete `conferir()` a cada peça; `vestir()` troca materiais e `resumir()` lê o plano. Frase da receita só promete peça principal ou marcada com `deve`. `fazer.ts` tem a lista de corte de cada móvel (`FAZ`); `Mod.eu` liga as etapas `fz-*` em `obra.ts`. `Palco.vitrine(lado)` é a câmera das fotos. `lugares.ts` tem os tipos de lugar.
- **Espaço real.** O cômodo guarda `espaco` (uma `Montagem` com `real`). Módulo `fixo` já existe; `sai` vai ser retirado; o resto é a obra. `ideias.ts` testa posições e pontua usando `conferir()`; `obra.ts` monta as etapas; `erros.ts` traz os erros por etapa; `alvenaria.ts` é a única conta de blocos, usada no 3D, na compra e no texto. O que vai em cima da bancada fica em `Mod.em` (posição a partir da ponta esquerda); `itens(m)` lê também os módulos antigos, que já vinham com pia ou cooktop. `Mod.usa` diz quais paredes existentes servem de fundo ou ponta. `perguntas.ts` devolve, para cada resposta, a peça já alterada.
- **Projeto copia o espaço.** Mudou o cômodo, `espacoMudou()` avisa e `comEspacoAtual()` atualiza com nova versão.
- **Todo ambiente pronto passa por `conferir()`** sem erro nem aviso; o teste falha se um modelo novo não passar. As distâncias são recomendações usuais, não norma.
- **Jeito mais simples.** `simplificar(g, manter)` muda o desenho e guarda o anterior; `completo(g)` volta. `facilitar(plano, g)` reescreve só as etapas da própria pessoa, por id de etapa. Mudou o texto de uma ação em `obra.ts`? Confira `FRASE` em `simples.ts`. `tests/simples.test.ts` garante que proteção, risco e profissional não mudam.
- **Animações.** `src/render/animacoes.ts` move as cenas das figuras (`m`: peças da figura parada; `f`: cena inteira no momento t; `N`: figuras que já nascem animadas). `node scripts/animacoes.mjs [id]` grava WebM VP9 em `public/anima` e refaz `src/content/anima.ts` (precisa do `vite` na porta 5199 e do `ffmpeg`; `PROVA=pasta` só tira 6 momentos para conferir; `FALTAM=1` só o que falta). Mudou a cena? Refaça a figura e o filme. Na tela, `src/components/filme.tsx` baixa o arquivo inteiro e toca da memória, porque o cache sem internet não entrega vídeo em pedaços; por isso a CSP tem `media-src blob:`. Falhou, fica a figura.
- **Imagens saem do próprio 3D.** Mudou módulo ou modelo: `npx vite --port 5199` e `node scripts/miniaturas.mjs`. `estudio.html` só existe em desenvolvimento.
- **Ids de etapa são estáveis.** Renomear um id quebra o progresso salvo de quem usa o app.
- **Risco falha fechado.** `avaliar()` roda antes de busca, criação, SOS e assistente.
- **Sem preço não é zero.** Totais incompletos aparecem como parciais.
- **CSP sem `eval`.** `src/app/zod.ts` precisa ser o primeiro import.
