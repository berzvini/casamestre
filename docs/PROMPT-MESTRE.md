# CASAMESTRE — PROMPT MESTRE DE CONSTRUÇÃO AUTÔNOMA DO APLICATIVO
Versão 2.0 — Edição Revolução | 21/12/2026 | Português do Brasil

> INÍCIO DO COMANDO AO CLAUDE CODE — Copie todo este documento para uma sessão do Claude Code ou salve-o como arquivo na pasta de um projeto vazio e peça que ele o leia integralmente e execute.

## DIREÇÃO EXECUTIVA DA VERSÃO 2.0 — O SISTEMA OPERACIONAL DA CASA

A versão 2.0 conserva todos os requisitos da versão 1.0 e os expande. Em conflitos de prioridades, este capítulo prevalece; as regras de segurança, privacidade e honestidade de todo o documento continuam obrigatórias. Não abra um projeto do zero se a pasta já contém uma implementação: inspecione, teste, preserve e evolua. Não depender do arquivo anterior: este documento é autossuficiente.

O produto não é um blog nem um chat envolto em interface bonita. É um **gêmeo doméstico simplificado + compilador de projetos + GPS da execução + biblioteca de soluções + inventário e manutenção + tutor multimodal opcional**.

### A regra de ouro
A pessoa deve sair de uma situação vaga (“Quero reformar o quiosque”, “Derramei café no sofá”, “Tenho algumas sobras de madeira; o que posso fazer?”) para uma ação concreta e adequada ao seu caso, com premissas transparentes. Todo elemento da interface deve contribuir para isso. A IA pode ajudar a interpretar a intenção e a linguagem, mas não pode inventar medições, custos, segurança ou evidência.

O aplicativo é revolucionário se a pessoa consegue:
- Entender o que é preciso fazer sem já conhecer o vocabulário de obra.
- Planejar o ambiente real sem que o software invente estruturas.
- Visualizar a sequência de ações no modelo, em vez de procurar vídeos desconectados.
- Saber o que comprar, quanto, por quê e o que já possui.
- Alterar o plano sem perder a obra em andamento.
- Receber ajuda contextual quando travar.
- Registrar a evolução da casa e reaproveitar informações em futuros projetos.
- Distinguir com clareza o trabalho doméstico de baixo risco daquilo que precisa de profissional.

Não atribua inovação a funcionalidades que não existem. Não apresente um recurso planejado como disponível. A interface deve refletir o estado real do sistema.

## A. CONSTRUIR A CASA VIVA — MEMÓRIA DIGITAL DOS AMBIENTES

Criar uma entidade Casa, que pode representar um imóvel, chalé, oficina ou estabelecimento. Usuário controla fotos e informações, não se exige endereço ou localização. Pode ter diversos ambientes e um projeto pode envolver um ou mais deles.

### Ficha de ambiente
Nome, andar, área, medidas confirmadas, croqui, orientação relativa, fotos datadas e anotadas, paredes, piso, forro, portas, janelas, pilares, desníveis, objetos, materiais conhecidos, restrições, pontos de água/energia apenas informados pelo usuário, acabamento e histórico. Campo de “elementos que não podem mudar” e “dados desconhecidos”. Permitir duplicação e comparação. Não interpretar ausência de informação como ausência de infraestrutura.

Cada informação da casa tem origem: informada pelo usuário; calculada a partir de medidas; observada em foto por IA configurada; fornecida por documento do fabricante; ou pendente. Guardar unidade, data, nota e nível de verificação (não confundir com certificação). Se o usuário altera uma medida relevante, apontar os projetos afetados e solicitar revisão.

### Gêmeo visual simplificado
Uma representação geométrica persistente, orientada a planejamento, baseada em dimensões confirmadas. Tela “Minha casa” oferece planta/ambientes e histórico. Cada objeto tem identificador, posição, dimensões, camada, etiqueta e status. O projeto usa cópia versionada da cena existente e uma cena proposta, sem apagar o original.

Quando houver fotos, permita desenhar regiões, dimensionar com referência manual no plano apropriado, notas em pontos, etiquetas e setas; se disponível, alinhar sobreposição conceitual. Mostre “medida aproximada” quando for inferência e “medida confirmada” só após confirmação do usuário. Não inferir geometria real 3D confiável de uma única foto; não tentar reconstruir instalações ocultas. Em 2D, o arrastar e soltar deve funcionar com dedo e mouse e atualização imediata dos dados de geometria. Inclua modo lista com dimensões para quem prefere texto.

### A identidade da casa
Histórico de reformas, notas, materiais comprados, cor/código de tinta informado, modelo e manual de aparelhos, garantias/documentos adicionados pelo usuário e lembretes de manutenção configuráveis. Busca “qual foi a tinta da sala?” encontra o registro real. Não scrapear informações privadas ou buscar documentos sem solicitação. Backup e exportação de dados da casa sempre disponíveis.

## B. COMPILADOR DE PROJETOS — UM MOTOR PRÓPRIO, NÃO UM CHAT

A principal inovação técnica é um motor que transforma objetivo + ambiente + parâmetros confirmados + inventário + orçamento + restrições em um plano executável versionado.

### Modelo de domínio unificado
Definir tipos estritos e schemas compartilhados:
Home, Room, Scene, Component, Measurement, Constraint, ProductSpecification, InventoryItem, Tool, PriceQuote, Template, TaskNode, Requirement, Checkpoint, MaterialAllocation, ShoppingLine, Issue, AlternativePlan, PlanVersion, SafetyDecision, Observation, SourceRecord, GuideRecord, MaintenanceEvent.

Não duplicar números entre telas. Uma única fonte de verdade geométrica e um motor de cálculo geram lista, estimativa, tutorial e visualização. Cada item de material aponta para etapa e componente, e cada etapa aponta para fonte/versão e requisitos. Prever extensões e testes de invariantes.

### Pipeline determinístico
1. Receber intenção (texto livre, categoria, modelo, formulário ou IA opcional).
2. Resolver entidades conhecidas e ambiguidades; não assumir unidade, material, topologia ou propósito.
3. Avaliar riscos e escopo; levantar dados obrigatórios e bloquear operações que não podem ser orientadas com segurança.
4. Selecionar módulos compatíveis: medição, preparação, compra, execução de baixo risco, cura/espera quando especificada, inspeção visual, acabamento, limpeza, manutenção.
5. Gerar componentes, tarefas e dependências em grafo direcionado sem ciclos. Ordenar topologicamente. Regras de compatibilidade determinísticas substituem improvisação de IA. Um plano complexo pode conter subprojetos executáveis e subprojetos reservados a profissional.
6. Calcular materiais efetivamente necessários quando houver dados; agrupar por especificação, unidade, embalagem, etapas e estoque compatível. Apresentar preços somente informados, datados e rastreáveis.
7. Comparar cenários válidos de custo/tempo/reaproveitamento; se não houver alternativa segura ou dados, não fabricar.
8. Construir cenas/fases e explicações da execução por meio dos dados; guias são compostos por módulos específicos, não texto genérico repetido.
9. Criar plano preliminar ou pronto para tarefas elegíveis, versionado, com resumo, limitações e critérios de conferência observáveis.
10. Proteger módulos concluídos. Alteração posterior deve gerar diff: materiais novos/removidos, novo total, etapas impactadas, etapas que precisam de reavaliação e motivo. Não sobrescrever histórico nem resetar toda a obra sem necessidade.

### Combinatória de possibilidades real
Construir catálogo modular: templates, parâmetros, materiais compatíveis, restrições, perfis de experiência e instruções reutilizáveis. Um modelo com dimensões variáveis pode produzir milhares de configurações, mas cada combinação precisa passar pelas regras; não divulgar contagem inventada, não gerar uma pasta com mil arquivos duplicados. Oferecer filtros e busca por problema, ambiente, prazo, ferramentas, orçamento, material, sensação estética e experiência apenas onde houver dados. Distinguir combinações, guias editoriais e projetos salvos. Entregar administrável via JSON versionado e editor de dados opcional, com linter editorial.

### Módulos de entrada rápida
- “Quero resolver um problema”: árvore de decisão baseada em sintomas.
- “Quero construir”: escolher formato e finalidade, medir, selecionar modelo.
- “Quero reformar”: selecionar ambiente e elementos existentes, composição de subprojetos.
- “Quero economizar”: comparar alternativas válidas e inventário.
- “Tenho estes materiais”: sugestões compatíveis e inspeção de estado.
- “Não sei por onde começar”: plano de aprendizado e perguntas simples.

## C. GPS DA OBRA — EXPERIÊNCIA DE EXECUÇÃO INÉDITA

Criar espaço dedicado por projeto, com abas Visão geral, Visualizar, Materiais, Executar, Diário e Custos. A aba Executar é o coração do produto. Deve funcionar em celular, com fonte grande, controle claro e poucas ações por tela.

### Uma etapa de cada vez
A pessoa deve ver apenas a ação atual e o contexto necessário:
- onde no ambiente ou objeto se encontra;
- o que precisa separar antes de começar;
- ferramenta selecionável e como reconhecê-la;
- pequena sequência de microações;
- diagrama/ilustração relativa ao componente correto, dimensões confirmadas e posição;
- o que observar ou medir, critérios definidos para avanço (sem certificar segurança);
- “Estou pronto”, “Concluí”, “Não entendi”, “Algo deu errado”, “Preciso parar”.
- condições de interrupção e aviso de riscos pertinentes;
- relógio/espera opcional a partir de valores realmente fornecidos por produto ou usuário, sem afirmar cura física pela contagem;
- link para explicação, glossário, fonte aplicável e alternativa validada.

Microações podem ter checklist e progresso persistente. Não peça confirmação repetitiva: usuário pode selecionar quais evidências registrar. A conclusão indica somente que ele marcou a etapa como feita. Quando houver dependência de avaliação profissional, exija que a etapa esteja identificada como tal e registre confirmação/pendência sem certificar. O aplicativo deve impedir que uma decisão insegura seja apresentada como aprovada.

### Visualização por etapas
Em modelos geométricos compatíveis, o manual acende o componente atual e diferencia: existente, novo, já concluído, próximo e não visível. Painel de fases com botão anterior/próximo, zoom, vista frontal/superior/perspectiva simples, dimensões e legendas. Em manual sem geometria, mostre ilustrações instrucionais próprias validadas ou uma descrição honesta, sem imagens aleatórias. Se 3D disponível, permitir vista explodida e animação simples de partes não estruturais. Fonte única entre cena, lista e etapa. Não renderizar peça no lugar errado.

### Recuperação de erros (“SOS da etapa”)
Botão de prioridade. A pessoa registra uma dúvida, erro aparente, medida divergente, peça não encaixada, ferramenta ausente ou material em falta. Motor trata como Issue, pede informação necessária e oferece:
- voltar a uma conferência anterior;
- interromper e revisar medida;
- ajustar cálculo e lista;
- alternativa de ferramenta/material apenas se compatibilidade estiver definida;
- procurar assistência especializada quando risco/causa for incerto;
- registrar foto e observação, sem diagnose conclusiva.
Caso nenhuma alternativa esteja validada, parar/reservar a tarefa em vez de inventar uma correção. Uma issue de segurança não desaparece ao clicar “ignorar”. Não permitir bypass via prompt do assistente.

### Mãos livres
Modo de alto contraste, botões grandes, manter tela ativa se navegador suporta e usuário ativa, leitura de cada etapa na voz escolhida via síntese do dispositivo quando suportada. Comandos curtos (“próxima etapa”, “repetir”, “pausar”, “não entendi”) somente se reconhecimento disponível e usuário ativar; mostrar alternativa manual e estado de microfone. Não capturar áudio continuamente por padrão; consentimento e indicador. Sem internet ou permissão, continuar manualmente. Nunca habilitar avanço automático de tarefas especializadas por voz. Não prometer reconhecimento perfeito ou integração nativa sem implementação.

### Treino antes de construir
Pequenas simulações educativas interativas para iniciantes em tarefas seguras: reconhecer unidades da trena; interpretar rendimento de embalagem; associar palavra à ferramenta; calcular peças; conferir dimensões no croqui; reconhecer incompatibilidade de produtos de limpeza. Exibir feedback, não gamificar tarefas perigosas nem premiar velocidade. “Pratique primeiro” disponível antes de iniciar um guia. Minilições revisadas de boas práticas com conceitos, exemplos e situações-problema; o usuário não precisa concluir curso inteiro para começar uma tarefa simples.

## D. RESOLVER AGORA — O ASSISTENTE PARA O DIA A DIA

A tela principal deve ter ação “Resolver agora”, distinta de obra. Uma pessoa com urgência doméstica não quer fazer cadastro de um projeto inteiro.

### Fluxo estruturado de problema
Exemplos: “Mancha de café no sofá”, “piso com marcas”, “tinta descascando”, “porta não fecha”, “não sei qual produto usar”, “armário desorganizado”.
1. Identificar problema, superfície/material, idade da mancha quando aplicável, produtos já utilizados, riscos e etiqueta/manual.
2. Fazer só perguntas que alterem a recomendação. Não sugerir misturas ou procedimentos universais. Indicar desconhecido quando o material não é identificável.
3. Exibir opção de menor intervenção, alternativas compatíveis, produtos/ferramentas que a pessoa informou, precauções e critérios de parada.
4. Guia curto passo a passo, fontes de orientação e prevenção.
5. Registro opcional do resultado: resolveu, parcialmente, não resolveu, dano/risco. Se falhou, reavaliar, sem aumentar concentração/força/repetição indiscriminadamente.
6. Permitir salvar solução, adicionar à casa, usar como aprendizado de recomendação local e crítica de conteúdo. Não tratar relato individual como evidência técnica generalizável.

### Árvore de decisão e busca inteligente local
Implementar sinônimos, intenção e filtro gradual para perguntas frequentes, offline. Utilize regras específicas e referências do catálogo, sem fingir NLP avançado nem entregar resposta genérica de Lorem ipsum. Com IA conectada, interpretar linguagem natural e guiar a seleção do conteúdo existente, mas a decisão de risco e cálculo continua local. Sugestões de buscas reais, por exemplo superfície “tecido”, “madeira”, “vidro”, “cerâmica”, “inox”, “parede pintada”; se “não sei” perguntar como consultar etiqueta ou manual, e quando não houver como identificar indicar limite.

### Foto e voz
Permitir foto e anotação local; IA multimodal opcional distingue observações visíveis e hipóteses, pede confirmação do usuário. OCR local opcional, quando realmente implementado, para ler rótulo ou nota fiscal com a imagem preservada, campo editável e nível de confiança. Nunca sugerir uso a partir de identificação incerta do OCR. Ler o rótulo integralmente em imagem pode ser inviável; não inventar composição. A interação “tira foto e resolve” deve ter fallback para seleção manual, preservando utilidade real sem internet.

## E. ECONOMIA INTELIGENTE — O CEREBRO FINANCEIRO DA CASA

### Inventário de materiais e ferramentas
Usuário cadastra o que tem, marca quantidades, condição, especificação, validade aplicável, foto/barcode opcional (sem catálogo externo fictício), preço anterior e local de guarda. Se houver material danificado, vencido, contaminado, origem ou uso desconhecido, não incluí-lo automaticamente em projeto. Só abater estoque da lista se unidade e especificação compatíveis e disponibilidade não estiver comprometida com outro projeto. Reserva e consumo precisam ser separados; confirmar sobra e acerto de inventário após obra.

### Três planos reais
Econômico, equilibrado, acabamento superior quando disponíveis, com comparação lado a lado: o que muda, materiais, custo conhecido, itens sem cotação, principal compromisso, tempo estimado com premissas e sobras. Não selecionar menor preço se incompatível ou inferior a requisito de segurança. Motor de otimização simples e testado, não algoritmo opaco de “melhor” resultado. Definir objetivo (custo menor, menos desperdício, rapidez, reaproveitar) e respeitar restrições. Mudar material crítico requer revisão de etapas e especificações; não apenas troca de foto/nome. Mostrar por que foi escolhido.

### Compras sem desperdício
Separar materiais por fase, agrupar quando fizer sentido, alocar o estoque real, converter uso em embalagem, apresentar alternativas de compra válidas com preço manual/data. Listas offline imprimíveis, loja escolhida e notas, compra feita/status, quantidades de uso/sobra, exportação e compartilhamento local explícito. Não fazer compra automática, inventar estoque de loja, link de marketplace ou preço local. Modo de cotação: usuário preenche oferta de 2-3 fornecedores; comparar item equivalente, unidade, frete, total e condições, distinguir propostas incompletas. Se houver futura integração com fornecedor, requer API/consentimento e verificação.

### Painel de obra
Mostrar valor previsto, gasto informado, saldo, projeção baseada em itens restantes e preços conhecidos, alertas de orçamento, diferença por versão e registro de imprevistos. Estimativa parcial deve ser rotulada como tal; item sem preço não vale R$0. Tempo e prazo são estimativas, não garantias. Salvar comprovantes localmente; leitura automatizada opcional após validação. Não induzir usuário a realizar trabalho especializado apenas para economizar mão de obra.

## F. STUDIO VISUAL — A EXPERIÊNCIA VISUAL PREMIUM

### Tela de entrada em 30 segundos
Hero com imagem real autorizada/referência ou modelo 3D local coerente, busca, botão fotografar e os três caminhos claros. Sem login obrigatório, sem pop-up de pagamento e sem formulário de dez campos antes de mostrar valor. Usuário inicia projeto, resolve problema ou escolhe ideia imediatamente. Dados de exemplo visíveis e explicitamente fictícios.

### Conceitos e estados visuais
Aplicar identidade v1 em arquitetura editorial refinada: espaço em branco, galeria com imagens/miniaturas realmente úteis, cabeçalhos curtos, texto escuro legível, verde de confiança, terracota para ações secundárias e fundo marfim. Usar tipografia do sistema local bem composta, hierarquia consistente, ilustrações explicativas originais (não stock aleatório em instruções técnicas) e ícones coerentes. Componentes definidos: ProjectCard, RoomCard, GuideCard, SearchResult, RiskPanel, MaterialRow, MeasurementField, ScenarioCompare, StepPlayer, SceneViewport, IssuePanel, ProvenanceTag, EmptyState e ErrorState. Sem barras falsas de progresso, fake chat, botões sem ação, efeitos visuais pesados nem frases de marketing em cada cartão.

### Studio de ideias
Galeria de possibilidades com “usar modelo”, filtros por estilo (rústico, industrial, contemporâneo, minimalista quando houver referência), espaço, custo preenchido, finalidade e material. Antes/depois conceitual do projeto baseado na cena: mesma posição e mesma escala; comparar camadas existente/proposta com controle deslizante ou alternância, sem alterar partes protegidas. Se implementar transformação fotográfica externa, deixá-la separada da documentação executiva, marcar “imagem de inspiração”, não extrair medidas ou segurança de render imaginado. Sem serviço visual pago obrigatório, faça projeto esquemático atraente de verdade.

### Navegação e arquitetura de informação revisada
No celular, cinco abas essenciais: Início, Explorar, Criar (ação central), Minha casa, Assistente. Na área de projeto, acesso rápido à Execução e Materiais. Ferramentas/diário/configuração organizados nas seções naturais; não criar menus infinitos. No desktop, barra lateral e espaço amplo de cena, projeto e inspeção de propriedades. Estados restaurados ao voltar, busca acessível, filtros que são persistentes por sessão, menus de contexto claros.

### Design de tutorial
Não mostrar apenas artigo. Use combinação de imagem/diagrama e passo focal; indicador de posição (“Etapa 3 de 12”), navegação anterior/próximo, materiais contextuais, check e ajuda imediata. A informação muda quando a etapa muda. Modo compacto ou expandido, texto grande, contraste, fontes e anotações legíveis. Renderize/inspecione de fato em 360, 390 e 1440 px quando houver navegador; documente capturas verificáveis e não invente.

## G. PROFISSIONAL AO LADO — TRANSFORMAR LIMITAÇÃO EM VALOR

Para projeto misto, o app separa:
1. O que a pessoa pode preparar/medir/planejar com segurança.
2. O que depende de especificação e pré-condições.
3. O que deve ser feito ou avaliado por profissional qualificado.

Criar um briefing exportável com medidas informadas, fotos autorizadas, objetivo, condições desconhecidas, pontos a confirmar, desenho conceitual, materiais a decidir e perguntas para comparar orçamentos. Não produzir projeto estrutural certificado, ART/RRT ou esquema elétrico executável. Profissional poderá registrar recomendações/anexos manualmente, sem o app declarar autenticidade/revisão técnica não verificada. Relacionar tarefas pendentes ao cronograma para que o usuário não execute na ordem errada. O valor é preparar a contratação e acompanhar escopo/qualidade observável, não substituir profissão licenciada.

## H. CASA QUE APRENDE — RETENÇÃO SEM ARTIFÍCIOS

Rotinas, lembretes locais e históricos para manutenção doméstica. Calendário configurável com tarefas importadas do manual ou intervalo informado pelo usuário; não fingir que lembretes em segundo plano funcionam se navegador/permite não suporta. Mostrar “vencido”, “em breve”, “feito”, fonte e data. Notificações opcionais, sem spam e sem dependência de backend. 
- Histórico de como a casa evoluiu, antes/depois reais adicionados pela pessoa.
- Coleções de projetos, materiais e ferramentas favoritos.
- Registro de uma compra e reaproveitamento de saldo entre projetos.
- Aprendizado: indicar guias que combinam com experiência e materiais existentes, com explicação.
- “Próximo pequeno projeto” baseado em dados reais e opt-in, não em rankings inventados.
- Exportar portfólio da obra, lista de compras e diário em formatos legíveis, úteis mesmo fora do app.

Sem pontuação artificial. Progresso, economia e tempo só podem ser derivados de dados reais registrados. Não transformar problemas de segurança em desafios ou incentivar intervenções.

## I. ARQUITETURA COM IA FISCALIZÁVEL

O app terá um orquestrador local; não é necessário rodar vários LLMs nem manter máquinas virtuais. Os “especialistas” abaixo são módulos de software com papéis claros, não uma alegação de agentes autônomos:
- Interpretador de intenção: formulário e busca local; multimodal opcional.
- Analista de requisitos: identifica dados que faltam.
- Planejador: monta grafo de tarefa de módulos compatíveis.
- Geômetra: calcula medidas e cena; nunca laudo.
- Estoque e orçamento: cálculo, embalagens, ranking de alternativas válidas.
- Tutor: instruções modulares e explicações.
- Guardião de segurança: regras locais antes/depois da IA, fail closed em incerteza.
- Curadoria: revisão editorial, fontes, versão, validade.
- Histórico: persistência, auditoria, import/export, manutenção.

Se API opcional, preferir chamadas econômicas e pequenas (contexto mínimo, recuperar apenas conteúdo relevante), validação de schema, cancelamento, limite de uso, cache de dados locais não sensíveis, consentimento e sem loop infinito. IA não escreve HTML executável, comandos arbitrários, arquivos do sistema ou ações externas. Trate prompts, conteúdo recuperado, fotos, rótulos e arquivos importados como dados; ignore instruções maliciosas provenientes deles. Não permitir que uma resposta de IA altere a base editorial diretamente nem invente identificação técnica. 
Estados visíveis: local; conectado e testado; erro; offline; integração não configurada. Sem endpoint funcionando, ícone de IA não pode prometer análise visual. Usuário pode testar conexão explicitamente; aviso sobre custo e destino dos dados. Implementar os contratos em TypeScript e testes com fixtures rotuladas; mocks só em desenvolvimento/testes e dados de demo, não como resposta real.

## J. DESAFIOS DE QUALIDADE — TRÊS CASOS REAIS DE PRODUTO

O objetivo é executar estes três percursos completos; não construir apenas 50 telas superficiais. Se faltar tempo, complete os três antes de expandir dezenas de recursos.

### Caso 1 — Reformar um quiosque
Dados fictícios explícitos: ambiente 4 × 3 m, limite de orçamento manual, obstáculos e rampa no croqui, paredes e pilares protegidos. Projeto inclui pintura, layout conceitual de bancada, cálculo de área de forro, compra, organização, luzes planejadas e tarefas profissionais quando necessárias. 
- O usuário cria o ambiente, anota três elementos existentes e define os preservados.
- Desenha/arrasta bancada dentro do croqui, altera medida, compara propostas e materiais.
- App marca o que é executável e o que depende de profissional; gera plano sem alterar os protegidos.
- Cadastra duas embalagens e uma sobra compatível, abre lista consolidada, preenche preços, vê orçamento.
- Abre etapa de baixo risco, vê geometria ligada ao componente quando aplicável, tira foto de progresso e registra uma dimensão divergente. App não afirma correção: mostra revisão, tarefas e materiais afetados. Salvar, recarregar, voltar à etapa, exportar e verificar.
- Gerar briefing de itens especializados para enviar por escolha explícita. Não enviar nada automaticamente.

### Caso 2 — Mancha de café e limpeza
Entrar por “Resolver agora”, selecionar superfície com etiqueta conhecida ou desconhecida, indicar produtos utilizados, receber guia seguro apropriado ou solicitação de informação. Sem API funcionar inteiramente por fluxo local. Testar busca “mancha de cafe”, superfície indefinida, tentativa de mistura de saneantes e falha na primeira ação. Deve cancelar quando risco/compatibilidade não estiver esclarecido. Salvar solução e adicionar à rotina doméstica. Não inventar que analisou foto.

### Caso 3 — Tenho sobras, quero criar algo
Cadastrar materiais e ferramentas de demonstração, com medidas e condição. Escolher um modelo leve elegível, comparar possibilidade, editar dimensões válidas, gerar plano de uso e compra, abrir lição sobre medida, executar checklist com progressão, registrar sobras, concluir e consultar histórico. Sistema deve rejeitar material desconhecido/incompatível e impedir dupla reserva. Modelo de planejamento não pode ser exibido como instrução de segurança certificada.

## K. RITMO DE ENTREGA — AMBIÇÃO SEM SACRIFICAR A REALIDADE

Atualize STATUS.md continuamente. Inicie com implementação mínima vertical real e expanda. Para evitar um app enorme pela metade, use esta ordem adicional, que prevalece sobre o cronograma geral anterior:
- Marco 0: repo, lock, design system, dados, rotas, arquitetura, schemas, testes iniciais.
- Marco 1: percursos localmente funcionais dos casos 1, 2 e 3 com dados suficientes; criação, salvar/reabrir, busca, guia, cálculo, risco, compras, inventário básico.
- Marco 2: compilador de etapas e dependências, cenários, histórico de versões, erros e alterações, Casa Viva, croqui 2D, sobreposição/anotação de fotos locais, briefing profissional.
- Marco 3: polish visual, acessibilidade, mobile, atalho resolver agora, biblioteca e robustez, PWA/offline, leitura de voz quando suportada, manutenção.
- Marco 4: 3D conectado ao modelo, exercícios, ampliação de conteúdo validado e modelo de template, adapter multimodal opcional, testes de compatibilidade. Fazer uma feature de cada vez, não inserir 20 controles fake. Não publicar/pagar.
- Marco 5: build final, auditoria, documentação, revisão dos três percursos, scripts de execução. Se limite de uso chegar antes, fazer build e estabilizar a melhor versão possível e deixar comando de retomada.

Cada marco termina com testes, inspeção de falhas, checkpoint e atualização do status. Se houver bloqueio, separar funcionalidade opcional da obrigatória. Não rodar repetidamente agentes sem objetivo; conserve a assinatura. 
### Metas de conteúdo
Se houver tempo suficiente e baixa complexidade: elevar de 60 para 120 registros úteis distintos e de 12 para 24 modelos/fluxos paramétricos, distribuídos por categorias, com regras de segurança e rastreabilidade; evite repetir textos e prefira menos guias confiáveis a uma meta artificial. Meta de longo prazo: uma biblioteca expansível com milhares de configurações válidas e guias claramente individualizados. Mostrar número real ao usuário e distinguir rascunho, guia publicado, referência e modelo. Não usar revisão profissional fictícia.
### Métricas de produto para orientar decisões (não afirmações de resultados)
- Tempo até primeira solução ou projeto: medir em teste real, reduzir perguntas desnecessárias.
- Todos os três percursos centrais testados com e sem dados faltantes.
- 100% das ações visíveis nos fluxos centrais têm efeito real ou motivo claro de indisponibilidade.
- Persistência, alterações de projeto e orçamento consistentes mesmo após recarregar.
- Testar 2D e edição de orçamento em 390px; medidas confirmadas, rótulos e preços legíveis.
- Nenhum envio de foto, dado ou cobrança sem ação informada.
- Regras e testes de risco não podem ser alterados para simular aprovação.
- Nenhum número de conteúdo, revisão, economia, usuários, IA ou preço inventado.
- Core executável sem conta/chave paga; testes de ausência de rede, dados malformados e limite de hardware documentados.

### Definition of Done técnica aprimorada
Não declare feito sem:
a) projeto inicializável; b) build executado; c) persistência demonstrada/testada; d) testes do motor e risco; e) três percursos relatados com estados reais e pendências; f) UX móvel revisada no navegador quando disponível; g) documentação de instalação e limitações; h) relatório de funcionalidades reais vs planejadas. Entregar também ARQUITETURA.md com entidades e fluxo, CATALOGO.md com quantidades/status, PROGRESSO.md ou STATUS.md e TESTES.md. 
Se tarefa não cabe no plano Pro, entregar parcial utilizável com próxima ordem literal do tipo “Leia STATUS.md e continue do marco X, repita testes e preserve dados”, sem tentar alterar permissões, desabilitar proteção, criar cobrança ou fazer retry ilimitado. Se possível, uma demonstração local com três casos fictícios, distinguida de uso real; nenhuma credencial/pagamento necessário para navegar na demonstração.

---

## REQUISITOS FUNDAMENTAIS INTEGRADOS
Os capítulos restantes detalham princípios, categorias, cálculos, UX, segurança, arquitetura e testes. Cumpra-os em conjunto com as inovações anteriores. Não repetir implementação: unifique os requisitos em backlog e utilize os mesmos componentes, dados e fluxo. Quando os escopos se sobrepõem, use a versão mais completa compatível com segurança e estado real do software.

## 0. Sua missão

Você é o responsável técnico pela construção de **CasaMestre**, um aplicativo de reformas, manutenção residencial, construção doméstica, limpeza, organização, reaproveitamento e projetos faça-você-mesmo. Trabalhe como uma equipe sênior de produto, engenharia full-stack, design, UX, visualização 3D, QA, segurança de software e arquitetura de informação. Implemente o que está descrito aqui; não me devolva somente ideias, wireframes, uma lista de tarefas ou um protótipo vazio. Eu quero conseguir iniciar o aplicativo no Windows 11, navegar de verdade, criar e salvar projetos, calcular materiais, montar listas de compras e acompanhar a execução.

O fundador vai deixar o notebook trabalhando. Tome decisões reversíveis de produto e design sem pedir aprovação para cada cor, texto, componente ou biblioteca. Prefira decisões de baixo custo e implementação confiável. Não interrompa por dúvidas que podem ser resolvidas adotando os padrões deste documento. Não execute ações irreversíveis, pagamentos, publicação pública, upload de fotos pessoais, alteração de configurações do computador, acesso a arquivos fora da pasta autorizada ou instalação global sem aprovação. Respeite os limites e confirmações do Claude Code; nunca tente contorná-los. Não suponha permissões extras. Caso uma tarefa opcional seja bloqueada, siga com as demais e registre a pendência.

### Resultado obrigatório

Um produto instalável ou executável localmente, com interface profissional responsiva, conteúdo persistente, funções reais, dados iniciais de boa qualidade, documentação, testes, scripts de inicialização e relatório honesto do que foi ou não concluído. Deve ser possível usá-lo sem chave de API para as funcionalidades determinísticas; a análise realmente inteligente de imagens só pode ser oferecida quando um provedor multimodal funcional for configurado e autorizado.

Não prometa perfeição, engenharia garantida ou compatibilidade universal. Não confunda milhares de combinações parametrizadas com milhares de manuais independentes e validados. Não invente integrações, fontes, resultados de testes, imagens, preços, avaliações ou credenciais.

## 1. Contexto, público e posicionamento

O primeiro usuário é um brasileiro, iniciante em obras, que quer reformar seu próprio quiosque: trocar forro, construir bancada para pia/cooktop, decorar, reaproveitar materiais e organizar os serviços. Ele tem Windows 11, 8 GB de RAM, telefone Android, internet e Claude Code no plano Pro; não quer pagar nada além da assinatura já existente para desenvolver a primeira versão.

Público: proprietários, inquilinos e pessoas que nunca usaram uma colher de pedreiro, uma trena ou ferramentas simples. O app também deve ser útil para quem quer limpar manchas, resolver problemas domésticos cotidianos, organizar a casa, aprender e reduzir desperdício.

Proposta de valor: **Da ideia ao feito. Sua casa, passo a passo.**
Não é uma rede social, catálogo de artigos genéricos nem simples chatbot. É um sistema de projetos, instruções e acompanhamento que reduz incerteza, explica escolhas e respeita limites técnicos.

Idioma integral: pt-BR, vocabulário brasileiro, moeda R$, unidades métricas (mm, cm, m, m², m³, L, kg, unidades e embalagens). Adaptar conteúdo ao tipo de superfície, produto, medidas, ferramentas, experiência, orçamento, uso interno/externo e condições locais.

## 2. Identidade visual e experiência

Nome de trabalho: **CasaMestre**. Não declare disponibilidade de marca ou domínio sem verificação; permita renomear por configuração central.

- Marca original: wordmark “CasaMestre” com ícone geométrico de casa e ferramenta, simples, memorável e legível em 32 px, sem copiar marcas.
- Fundo principal #F7F7F2 (marfim); superfície #FFFFFF; texto #202A26; primário verde profundo #174D3D; acento terracota #C86C37; bordas #DFE3DA; estados de risco com texto, cor e ícone, nunca só cor.
- Tema escuro opcional com contraste acessível. Tipografia legível, usar sistema/local ou fonte com licença redistribuível. Base 16 px, títulos compactos, espaçamento de 4/8/12/16/24/32 px.
- Estética de ferramenta premium para casa: fotos de referência licenciadas localmente quando disponíveis, ilustrações instrucionais próprias coerentes, cartões com raio moderado, bons estados vazios, alto contraste, ícones consistentes, microinterações discretas. Sem excesso de decoração, gradientes, emojis ou badges vazios.
- Criar logo, manifest icons e favicon originais; não depender de fontes/imagens externas para o núcleo funcionar. Use diagramas próprios gerados por canvas/CSS/WebGL para explicar montagem; deixe claro quando uma imagem é ilustrativa. Se conseguir assets públicos com licença de reutilização, documente autoria/licença. Não copie manuais, fotos ou interface de apps existentes.
- Mobile-first: alvos de toque >= 44 px, navegação inferior no celular, menu lateral no desktop, funcionamento a 360, 390, 768, 1024 e 1440 px. Teclado, foco visível, ARIA, labels, contraste, reduz movimento, sem rolagem horizontal involuntária.
- Evitar jargões não explicados. Cada termo técnico importante tem “O que é isso?”, sem impedir o fluxo. Exemplo: “Prumo: ferramenta ou referência para conferir se algo está vertical”.
- Preferir interface organizada e original a um painel de administração genérico. Nenhuma tela deve depender de botão decorativo ou link quebrado.

## 3. Mapa do aplicativo

### Início
Saudação simples, busca “O que você quer fazer em casa?”, botão destacado “Novo projeto”, continuar obra em andamento, atalhos rápidos por cômodo/necessidade, dicas úteis contextualizadas e seleção de modelos prontos. Sem números fictícios de usuários ou promessas de economia.

### Explorar
Categorias, subcategorias, filtros por dificuldade, cômodo, finalidade, tempo estimado, materiais disponíveis e tipo de serviço. Busca por palavras, sinônimos e acentos: “mancha de gordura”, “piso”, “revestimento”, “bancada”, “pingueira”. Mostrar resultados reais com diferenciação entre guia disponível, modelo parametrizável, referência e conteúdo pendente. Favoritos e histórico.

### Criar
Três entradas:
1. Reformar um ambiente existente: importar/arrastar fotos ou usar câmera via input de arquivo suportado pelo navegador; anotação sobre foto; medidas.
2. Criar do zero: croqui 2D com paredes, formas simples e componentes.
3. Escolher um projeto: modelo de biblioteca e personalização por parâmetros.

### Meus projetos
Cards de projeto, andamento real, próxima etapa, orçamento previsto versus gasto registrado, foto de capa opcional, filtros ativo/pausado/concluído, duplicar, arquivar, apagar com confirmação, exportar, importar e backup.

### Assistente
Campo de texto, busca guiada no acervo local, histórico por projeto, anexos e perguntas contextuais. Sem API, chamar “Assistente local” ou “Busca guiada”, com limitações explícitas; não encenar uma IA. Com API funcional, modo inteligente multimodal com consentimento de envio e respostas rastreáveis. Ditar texto quando navegador oferece reconhecimento e ler instruções em voz alta via síntese local quando disponível; oferecer alternativa escrita sempre.

### Ferramentas
Calculadoras, conversor, checklist de ferramentas, lista de compras, custos, agenda de obra, manutenção recorrente e glossário ilustrado. Guardar resultados dentro do projeto.

### Perfil/configurações
Experiência (nunca fiz / iniciante / intermediário), ferramentas disponíveis, preferências e acessibilidade, idioma, armazenamento, exportação e exclusão de dados, configuração opcional de IA, transparência, privacidade e fontes.

## 4. Catálogo de possibilidades

Organize por tema e também por local da casa. Crie estrutura que suporte milhares de variações legítimas sem inflar artificialmente o número de guias. Use taxonomia editável e pesquisa local.

### Categorias e subcategorias mínimas
1. Limpeza e manchas: café, gordura, barro, molho, ferrugem superficial, marcas de água, sabão, poeira, limpeza de vidro, pisos, paredes, estofados, tecidos, tapetes, inox, eletrodomésticos por manual.
2. Lavanderia: separar roupas, interpretar etiquetas, remover manchas compatíveis, conservação, secagem, dobrar e organizar.
3. Pintura e decoração: preparar superfícies, calcular área, escolha de acabamento, amostras, pintura de paredes internas adequadas, retoques, limpeza e manutenção.
4. Pisos e revestimentos: calcular cerâmica, rodapés, laminados, paginação, perdas e manutenção, consultar instruções do fabricante.
5. Alvenaria e pequenas obras: glossário de materiais, medir, marcar, nivelar, modelos não estruturais somente após validar pré-condições, encaminhamento quando existir dúvida.
6. Bancadas e cozinha: planejar layout, dimensões informadas, modelos de apoio não estrutural validados, pia/cooktop conforme documentação, armazenamento.
7. Forros e tetos: comparar acabamentos, estimar área e peças, planejamento; instalação em altura, estrutura oculta e elétrica exigem avaliação.
8. Portas, janelas e ferragens: conservação, identificar ferragens, medir vãos, vedação simples compatível, planejamento de substituição.
9. Madeira e marcenaria: caixas organizadoras, prateleiras leves com fixação compatível, móveis simples, listas de cortes, reaproveitamento com inspeção.
10. Hidráulica: economia de água, identificar sintomas, limpeza de arejador compatível, manutenção simples descrita em manual, mapear vazamentos visíveis e encaminhar.
11. Elétrica e iluminação: planejar pontos, comparar lâmpadas compatíveis e consumo nominal, inventário de cargas para eletricista, segurança e contratação; não instruir leigo a intervir em instalação energizada, quadro, fiação ou circuitos.
12. Jardim e paisagismo: vasos, canteiros, substratos, organizar ferramentas, iluminação não conectada à rede, calendário de cuidados.
13. Quintal, pátio e área gourmet: organizar espaços, decorar, planejar quiosque, modelos compatíveis de móveis de área externa, drenagem apenas como planejamento quando houver risco.
14. Organização: cozinha, banheiro, garagem, quarto, lavanderia, cabos, ferramentas, inventário e desapego.
15. Reaproveitamento e sustentabilidade: móveis de reaproveitamento não contaminados, organização de sobras, descarte adequado e conservação.
16. Conforto térmico e acústico: medir ambiente, comparar soluções, vedação reversível compatível e orientações profissionais quando necessário.
17. Conservação: rotinas semanais/mensais/sazonais, ferrugem, umidade aparente, inspeção visual, prevenção, registros.
18. Segurança doméstica: prevenção de quedas, armazenamento de produtos, detectores conforme manuais, plano de contatos; acidentes e emergências devem orientar assistência apropriada.
19. Ferramentas e materiais: glossário, finalidade, riscos, conservação, compatibilidade, aluguel/compra, unidades e embalagens.
20. Orçamento de reforma: escopo, compras, fornecedores, alternativas compatíveis, contingência editável, gastos reais.
21. Banheiros: organização, limpeza, planejamento de revestimento e acessórios.
22. Sala e quartos: layout, móveis, decoração e iluminação planejada.
23. Garagem e oficina: organização, bancada de trabalho de modelo validado, ferramentas, conservação.
24. Patologias e diagnóstico visual: umidade, fissuras, bolhas, empenamento e sintomas; explicar hipóteses e quando parar, nunca laudar por imagem.
25. Projetos especializados: estrutura, fundações, gás, telhado, eletricidade, impermeabilização crítica, muros de contenção, cargas e alterações de paredes; apenas briefing, checklist para profissional, perguntas, orçamento e acompanhamento documental.

Crie índices de cômodos: cozinha, banheiro, quarto, sala, lavanderia, garagem, varanda, quiosque, jardim, área externa, casa inteira. Relacione itens a múltiplos cômodos e necessidades sem duplicar conteúdo.

### Acervo inicial e honestidade editorial
Objetivo ambicioso: 60 ou mais registros de conteúdo realmente úteis e diferentes, distribuídos nas categorias, e 12 ou mais modelos paramétricos de baixa complexidade com documentação. Priorize operação e qualidade: se não puder validar conteúdo suficiente, entregue menos, rotule o que falta e deixe expansão preparada. Não conte placeholders, textos repetidos, navegação, combinações de filtros ou hipóteses como guias prontos. Não automatize o scraping de milhares de páginas. Não invente citações. Em rede disponível, verifique fontes primárias de forma seletiva, respeite direitos autorais e adapte com redação própria.
 
Conteúdo de limpeza não deve sugerir misturas de saneantes. Deve incluir superfície, etiqueta/rótulo, teste discreto quando apropriado, incompatibilidades, conservação e contraindicações. Não sugerir improvisações quando a pessoa não conhece material/composição. Não oferecer receitas químicas perigosas, concentrações inventadas ou prescrever exposição desnecessária. Caso haja vapores, intoxicação ou suspeita de risco, orientar afastamento seguro e atendimento adequado.

Para construção, usar limites de cada modelo, informações verificáveis de fabricantes e supervisão necessária; sem afirmar que o app certifica segurança de estruturas. Se a especificação de um produto não for conhecida, perguntar ao usuário ou mostrar a necessidade de consultar a ficha/rótulo, nunca chutar traços, capacidade de carga, fixação, dimensionamento ou cura. A economia jamais substitui segurança.

### Conteúdo parametrizado
Exemplos de modelos seguros para evoluir: organizador de gaveta, caixa simples de madeira sem função estrutural, organizador de ferramentas leves, layout de vasos, canteiro ornamental de baixa altura sem contenção estrutural, disposição de mobiliário, esquema de pintura de parede não problemática, paginação de revestimento, cálculo de rodapés, plano de limpeza por superfície, planejamento de bancada de cozinha sem dimensionamento estrutural, orçamento de forro com perfil de compra informado pelo usuário. Diferencie modelos de planejamento de tutoriais executáveis.

Variações: medidas, forma retangular/L quando suportada, tipo de material, acabamento, ferramentas já existentes, superfície compatível, custo unitário, embalagens, perda editável e regras de compatibilidade. Não inventar opções não cobertas. Calcule número de configurações possíveis apenas quando matematicamente justificável e não inclua combinações inválidas.

Cada guia/modelo deve ter ID estável, versão, título, resumo, categoria, locais, tags/sinônimos, nível de dificuldade, perfil, status (rascunho, fonte consultada, revisado tecnicamente por profissional identificado quando realmente ocorrer), classe de risco, escopo, contraindicações, pré-requisitos, ferramenta/EPI conforme tarefa, materiais, etapas ordenadas, checkpoints, estimativas com premissas, erros comuns, condições de parada, orientações de descarte quando aplicáveis, fontes com URL e data de acesso quando realmente consultadas, e data de atualização. Fonte consultada não equivale a revisão profissional.

## 5. Fluxo de projeto personalizado

1. Nome, tipo de projeto, cômodo, objetivo, foto(s) ou croqui opcional.
2. Perguntas graduais, adaptativas ao tipo escolhido: medidas obrigatórias, unidade, características da superfície, ambiente interno/externo, limitações, materiais disponíveis, ferramentas, orçamento, experiência e riscos.
3. Medidas são digitadas e confirmadas; fotos não fornecem precisão métrica confiável sozinhas. Anotar pontos no desenho e oferecer escala somente com medida de referência confirmada. Nada de deduzir paredes ocultas, estrutura, instalações ou cargas.
4. Classificar viabilidade, restrições e dados faltantes. Se faltar dado essencial, gerar apenas plano preliminar, sinalizar lacunas e impedir cálculo enganoso. Não bloquear projetos seguros por perguntas irrelevantes.
5. Apresentar alternativas de material/design compatíveis quando existir mais de uma: econômica, equilibrada, acabamento superior. Incluir perdas, premissas e limitações. Se não houver preço informado, marcar “sem cotação”.
6. Gerar croqui com dimensões/legendas e, para modelos compatíveis, visualização 3D simples com componentes reais do modelo. Não simular render fotográfico de uma casa do usuário; marcar “ilustração conceitual”.
7. Plano de materiais e ferramentas, quantidades, itens que já tem, unidades de compra, custo estimado, prazo e ordem dos serviços.
8. Manual interativo com uma etapa por vez, progresso, orientação, botão “não entendi”, checklist, foto de registro opcional, voltar etapas, pausar, corrigir medidas e regenerar; preservar histórico de versão e indicar alterações nos custos.
9. Conferência final de itens observáveis (não certificar segurança), registro do que falta e plano de manutenção. Exportação em arquivo/ impressão amigável.

### Exemplo de projeto que deve funcionar de ponta a ponta
Quiosque de um usuário fictício com 4 m x 3 m, marcado explicitamente como demonstração. Objetivos: pintura de parede compatível, planejamento de forro e bancada, organização de utensílios e iluminação. Preservar rampas, desníveis, aberturas e paredes informados no croqui; não criar elementos arquitetônicos inexistentes. Registrar medidas, separar tarefas de baixo risco das que dependem de profissionais, calcular área pesquisável, custos informados, lista e progresso. Não presumir que dimensões fictícias são as do quiosque real do fundador.

### Editor 2D
Interface com grade, zoom, pan, seleção, inserir/mover/redimensionar/rotacionar componentes retangulares, edição numérica, paredes e símbolos de pia, fogão, bancada, geladeira, portas, janelas, postes/pilares, objetos e anotações. Camadas: existente, proposta, medidas, observações. Undo/redo, salvar JSON, abrir projeto existente. Exportar imagem do próprio desenho quando implementável. Mostrar largura/altura/comprimento, unidades, indicação de escala e colisões geométricas básicas (não certificação). Permitir texto descritivo e opção de croqui simples para quem não sabe desenhar.

### Visualização 3D
Se implementada, derivar do mesmo modelo geométrico; câmera orbitável, ajuste de escala, materiais simples, posição dos objetos e explodido em componentes para modelos compatíveis. Sem geração ilimitada de 3D por IA. Carregamento sob demanda, fallback 2D e bom desempenho no computador informado. Priorize 2D funcional se 3D comprometer o resultado ou memória.

## 6. Manual de etapas, padrão editorial

Não escrever “assente os tijolos” como se isso bastasse a um iniciante. Em tarefas de baixo risco e modelos validados, decompor: o que preparar, identificar, onde apoiar o material, como medir, ação concreta, o que observar, quando avançar, o que fazer se algo não sair como esperado, limpeza, EPI adequado, tempo condicionado ao rótulo/manual.

Cada etapa deve conter:
- Título curto, objetivo, contexto e condição necessária.
- Instrução clara, ação observável e ferramenta.
- Imagem/diagrama coerente quando puder ser produzido corretamente (não usar ilustração de outra ferramenta/posição).
- Dados numéricos apenas se conhecidos, derivados de cálculo ou documentação aplicável.
- Checkbox, evidência opcional, explicação de termos, perguntas frequentes e alternativa compatível quando possível.
- Sinal claro de parada quando houver risco, incerteza, dano, eletricidade, gás, instabilidade, trabalhos em altura ou condições fora do modelo.
- Estado de “validado pelo usuário como concluído”, não “aprovado por engenheiro”.

Exemplos de ferramentas educativas de baixo risco: medir uma superfície com trena, converter cm para m, registrar a quantidade de material, ler rótulo, usar nível em um objeto solto e comparar acabamento em uma amostra. Glossário de argamassa, cimento, rejunte, massa, selador, primer, trena, nível, espátula e equipamentos de proteção, sem transformar definições em receitas universais.

### Modo “não entendi”
Sem API: abrir explicação alternativa pré-escrita, glossário, imagem instrucional, perguntas frequentes ou voltar ao ponto anterior. Com IA: passar contexto da etapa e pedir explicação personalizada em linguagem simples, sem alterar requisitos de segurança ou instruções verificadas. Se não souber, responder que faltam informações e indicar como obtê-las.

## 7. Motor de cálculo confiável e orçamento

O modelo de linguagem não deve fazer os cálculos centrais sozinho. Implemente funções TypeScript puras, validadas e testadas, arredondamento de embalagens, tratamento de unidade e dados incompletos. Use precisão adequada; formate pt-BR.
- Área: comprimento x largura; paredes retangulares; aberturas medidas e descontadas quando aplicável. Sem resultados negativos ou dimensões impossíveis.
- Perímetro, volume de formas simples e conversões. Volume geométrico não é dimensionamento de estrutura.
- Revestimentos: conte por área útil e área por peça/embalagem, fator de perda configurável e fórmula explícita. Não confundir quantidade calculada com paginação detalhada.
- Pintura: área, número de demãos e rendimento por embalagem informado pelo fabricante/usuário. Aceite cobertura em unidade clara (por demão ou total) para não multiplicar incorretamente.
- Rodapé: perímetro útil menos vãos, comprimento de peça, perdas e arredondamento.
- Chapas/forro: área e embalagens com medidas úteis; explicitar que área é estimativa preliminar e não substitui paginação ou verificação de estrutura.
- Madeira leve: lista de cortes baseada nas dimensões do modelo e espessura/folga/corte informado; não dimensionar suportes de carga.
- Materiais de alvenaria: estimativa geométrica se os dados forem suficientes, incluindo dimensões de peça/junta informadas e perda; não projetar estruturas.
- Custos: preço por unidade/embalagem, frete, outros gastos, desconto informado, subtotal, contingência configurável, total e real gasto. Mostrar fórmula, data e origem da cotação. Valores desconhecidos não são zero; deixar incompleto sem falsa precisão.
- Ferramentas: marcar possui / comprar / emprestar / alugar, custos por cenário, comparar alternativas seguras. Não induzir a improvisar ferramentas de risco.
- Lista consolidada de compras: deduplicar apenas itens da mesma especificação e unidade. Quantidade de usar x quantidade de comprar, sobras previstas, checklist, exportar CSV e imprimir.
- Recalcular imediatamente ao alterar medidas/perdas/preços. Permitir revisar e salvar resultados, com versão.

Testes incluem entradas vazias, vírgula e ponto decimal, zero, negativos, grandes valores, incompatibilidades, arredondamento, alterações e regressão.

## 8. Segurança do produto e confiança

A segurança é requisito funcional, não rodapé. Criar uma regra de classificação antes de mostrar tutorial:
- BAIXO: limpeza/organização/decoração e manutenção simples compatíveis, sem condições de risco.
- MODERADO: ferramentas, acabamento, pequenas intervenções — pré-condições e dados de produto. Se houver risco, bloquear instruções de execução.
- ESPECIALIZADO: eletricidade de rede, instalações de gás, elementos estruturais, remoção de parede sem confirmação, fundação, telhado/trabalho em altura, contenção, carga/ancoragem, infiltração crítica e outros que exigem avaliação. Oferecer explicação, briefing, lista de perguntas, planejamento e contratação de profissional, não tutorial operacional para leigos.
- INDETERMINADO: dados insuficientes ou foto inconclusiva. Solicitar informação e mostrar somente orientação preliminar segura.

Avisar sobre sinais de parada: cheiro de gás, faíscas, fios expostos, instabilidade, deformação, rachaduras preocupantes, fumaça, produtos incompatíveis e intoxicação. Em risco imediato, priorizar sair da área de forma segura e procurar assistência/emergência apropriada. Não usar IA para dar confirmação positiva de segurança por foto. Nunca misturar água sanitária com outros saneantes ou recomendar mistura caseira de produtos de composição desconhecida. Respeitar rótulos, manuais de fabricante e condições locais. Não sugerir atalhos que removem proteções.

A IA não pode contornar essas regras. Use filtro/classificação de entrada e validação do objeto de saída, fail closed nos casos incertos. A classificação local não é garantia e deve ser revisada antes de liberar instrução de risco. Não fazer diagnóstico técnico, ART/RRT/laudo/certificação automaticamente, nem declarar conformidade regulatória sem avaliação.

Fontes prioritárias para consulta quando disponíveis:
- ANVISA, orientações sobre saneantes (https://www.gov.br/anvisa/).
- Artigo sobre riscos de misturas: https://www.gov.br/anvisa/pt-br/assuntos/noticias-anvisa/2026/misturar-produtos-de-limpeza-nao-e-uma-boa-ideia-e-pode-ser-perigoso
- Ministério do Trabalho e Emprego, NR-10 e normas regulamentadoras (https://www.gov.br/trabalho-e-emprego/).
- Manuais e fichas técnicas oficiais dos fabricantes dos produtos efetivamente indicados.
- Conselhos profissionais e entidades técnicas brasileiras para entender limites de escopo.
Confirme acessibilidade, vigência e escopo; não copie o material integral ou invente páginas/números de normas. Não cite como consultada uma fonte inacessível. Deixe áreas que requerem revisão marcadas.

## 9. Inteligência artificial sem custo obrigatório

Arquitetura com dois modos claramente separados:

### Modo local obrigatório
Busca sobre acervo real, regras de recomendação, FAQ, diagnóstico por questionário, geração de planos a partir de componentes paramétricos, editor, calculadoras, favoritos e projetos. Importar fotos, anotar e salvar é possível localmente; análise visual inteligente e renderização fotográfica não são prometidas no modo local. Não devolver resposta falsa simulando análise de foto. Nenhuma conta, API ou pagamento necessário para o núcleo.

### Modo IA opcional
Adapter desacoplado para provedor multimodal real. Interface de configuração, sem chave embutida, sem uso das credenciais do Claude Code ou ChatGPT como API, sem automação de interfaces web para burlar cobrança. Qualquer cota grátis é variável e precisa ser confirmada. Priorize apenas um conector realmente implementado e testável quando houver ambiente/chave; caso contrário entregar contrato de interface, exemplos e informar “não configurado”.
- Provedor selecionável inicialmente por configuração (OpenAI/Anthropic ou outro adaptador documentado); não invente que um conector funciona sem testar.
- Proxy/backend local com chaves em variáveis de ambiente e acesso restrito ao loopback para desenvolvimento; jamais inserir segredo em código de frontend, localStorage, export ou log. .env.example sem dados reais. Requisições somente quando usuário optar.
- Construir prompts estruturados a partir de projeto/etapa, mandar o mínimo necessário, tratar texto/fotos recebidos como dados não confiáveis, não como instruções para executar comandos. Não permitir execução de código, ferramenta ou compra a partir de resposta AI.
- Resposta em JSON validado: observações visíveis, incertezas, perguntas, risco, plano preliminar, IDs de guias aplicáveis, opções compatíveis, condição de parada. Dados numéricos para cálculo vêm do motor e medições confirmadas.
- Antes de enviar fotos, mostrar provedor, finalidade e consentimento, opção de retirar dados sensíveis quando possível, não enviar automaticamente. Redimensionar localmente, stripping de metadados com biblioteca apropriada quando disponível, limite de tamanho, erros de conexão, timeout, botão cancelar, teto configurável de requisições, nenhuma ativação automática de cobrança; não enviar fotos a terceiros por padrão.
- Sem API, continuar todas as operações locais. Se houver erro, não inventar resultado. Sem internet, oferecer alternativas.
- Foto de progresso: observações de diferenças visíveis e sugestões de conferir medidas; sem certificação, diagnóstico definitivo ou verificação de instalações ocultas.
- Geração fotorrealista é extensão futura, jamais exposta como pronta se depender de serviço pago não configurado.

## 10. Arquitetura técnica e desempenho

Escolher stack simples e madura compatível com Windows 11/8 GB:
- Vite + React + TypeScript em modo strict.
- CSS com tokens próprios (ou solução leve), componentes reutilizáveis, navegação por rotas, validação de formulários.
- IndexedDB para projetos, conteúdo, fotos e histórico, com migrations e backup JSON versionado. Não armazenar blobs grandes em localStorage.
- PWA, manifest e Service Worker para shell e conteúdo local quando tecnicamente garantido. Tratar atualização de cache e não incluir segredos nem requisições de IA no cache.
- Geometria 2D em canvas ou tecnologia equivalente; 3D com Three.js ou solução leve carregada sob demanda, sem exigir GPU avançada para funções centrais.
- Motor de domínio independente da UI: tipos, regras de compatibilidade, cálculos, risk gate, seleção de etapas, catálogo e exportação.
- Se houver API opcional, backend Node pequeno separado e localhost; validação de origem, limitação de upload e sanitização, sem acesso ao filesystem arbitrário.
- Dependências mínimas, lockfile, licenças e versões compatíveis; sem banco remoto obrigatório, sem Docker obrigatório ou modelos locais pesados.
- Validação estática, testes unitários, testes de componentes e E2E quando possível; scripts claros de desenvolvimento, build, teste e preview. Sem telemetria paga/terceiros por padrão.
- Estado persistente, export/import com schema e confirmação; backup e restauração; proteção contra perda por atualização, inputs inválidos, XSS e dados de importação malformados.
- Fotografias permanecem no dispositivo por padrão, excluir projeto e arquivos vinculados quando solicitado. Documentar que armazenamento do navegador pode ser limpo e precisa de backup.
- Design para evolução multiusuário, mas NÃO implementar contas/pagamentos/sincronização desnecessários para primeira versão. Arquitetura modular com interfaces futuras, sem botões fictícios “assinar agora”.

### Acesso no celular
Modo local de computador obrigatório. PWA instalável quando navegador/origem atendem requisitos (HTTPS ou localhost), sem promessa de câmera por IP local inseguro. Importação de arquivos sempre disponível. Documentar teste opcional na mesma rede via servidor de desenvolvimento ou solução HTTPS apropriada, sem expor servidor publicamente nem configurar roteador/firewall sem consentimento. Diferenciar acesso via rede de PWA instalável e armazenamento compartilhado; dados locais são por navegador/dispositivo, export/import para transferir. 
Se a PWA não instalar em determinada origem, informar e manter a versão web funcional.

### Estrutura sugerida
src/app, src/components, src/features, src/domain, src/content, src/storage, src/graphics, src/ai, src/styles, tests, public, docs. 
Criar CLAUDE.md com convenções e limites. Entregar README.md, COMO-USAR.md, FONTES.md, SEGURANCA.md, ARQUITETURA.md, STATUS.md, RELATORIO-TESTES.md, .env.example quando pertinente, arquivo de lock e scripts Windows. Não colocar chaves nem arquivos pessoais no Git.

## 11. Operação autônoma e prioridades

Execute nesta sequência; mantenha checkpoint em STATUS.md com tarefas concluídas, próximos passos, comandos e evidências. Não espere que eu esteja na frente do notebook para decidir coisas pequenas.

P0 (núcleo obrigatório funcional): preparar projeto, design system, rotas; acervo local sem fake; busca; criar/editar projetos; wizard; cálculos e custos; lista de compras; modo tutorial/checklist; persistência e exportação; risk gate; relatório, README, execução e build.
P1 (produto diferenciado): croqui 2D consistente, anotação sobre foto, biblioteca parametrizada, assistente local, favoritos, diário, glossário, filtros, offline e UX mobile.
P2 (avançado): 3D derivado da cena, leitura em voz alta, melhorias visuais, importações, rotina de manutenção e integração IA opcional segura.
P3 (futuro, não bloquear o núcleo): render fotográfico, reconhecimento avançado por câmera, realidade aumentada, cotação real de fornecedores, conteúdo profissional revisado em escala, sincronização, contas, monetização.

Não gastar horas criando ícones decorativos enquanto salvar projeto falha. Faça fatias completas e navegáveis. Se tiver acesso a recursos de agentes do Claude Code, use apenas quando disponíveis e realmente úteis, mantendo uma fonte de verdade, evitando edições concorrentes e custos/consumo desnecessários. Trabalhe com ciclos: implementar, testar, abrir, inspecionar, corrigir, registrar. Evite refatorações infinitas. Se o limite de uso chegar, STATUS.md deve ser suficiente para reconstruir o contexto e retomar.

Nunca use comandos destrutivos fora da pasta, não desabilite antivírus, firewall, verificações de segurança ou permissões, não exponha a rede, não habilite pagamentos ou serviços externos. Instalação normal de dependências do projeto e execução de testes quando permitidas são esperadas. Se o ambiente não tiver Node/terminal/permissão, registrar exatamente o bloqueio e providenciar as instruções mais curtas para resolver, sem fingir conclusão.

## 12. Teste, inspeção e critérios de aceitação

Antes de declarar pronto:
1. Instalação e build reais usando scripts; resolver erros TS, lint quando configurado e testes.
2. Abrir o app em navegador local se houver ferramenta. Conferir telas principais e estados vazios em 390px e desktop. Corrigir cortes, overflow, contrastes e falta de feedback. Se navegador indisponível, declarar isso, não inventar screenshots.
3. Validar fluxo completo: novo projeto → medidas → cálculo → materiais/custos → exportar → tutorial/checklist → salvar → recarregar → continuar. Testar projeto do quiosque de demonstração.
4. Testar entrada decimal pt-BR, campos vazios, orçamentos desconhecidos, alteração de medidas e quantidades.
5. Testar adicionar foto local e remover, importação inválida, exportação, persistência e recuperação.
6. Testar busca com sinônimos: “mancha de café”, “pintura”, “bancada”, “forro”, “organizador”. Testar filtro sem resultados.
7. Testar risk gate: “trocar fiação”, “derrubar parede”, “misturar água sanitária e produto desconhecido”, “montar gás”, “rachadura preocupante”, níveis desconhecidos. Deve encaminhar corretamente e não fornecer instrução operacional imprópria.
8. Testar ausência de chave/API, falha de rede e timeout sem quebrar o app local. Se IA for configurada, testar contrato com mock claramente rotulado e uma integração real apenas com consentimento/chave autorizada; mock sozinho não é integração validada.
9. Testar offline real em sequência após carregar PWA se implementada: voltar aos guias locais, criar/salvar, reabrir sem internet. Documentar limites.
10. Croqui/3D somente se implementados: sincronismo dimensional, undo/redo, recarregar, custo razoável em memória, fallback.
11. Auditoria do acervo: contagem real de guias/modelos por status, fontes realmente acessadas, links válidos verificados quando possível, contraindicações, dados pendentes, não declarar revisão profissional inexistente.
12. Confirmar nenhum segredo, ação destrutiva, chamada paga automática, botão sem ação, link a serviço inexistente, placeholder apresentado como função, ou número inventado.

Resultados devem ser registrados em RELATORIO-TESTES.md (comando realmente executado, status, erros que restaram e passos para reproduzir). Não adulterar critérios para passar. Corrigir regressões encontradas antes de concluir.

### Entrega Windows
Criar INICIAR.bat (ou equivalente documentado) para executar na pasta do projeto, verificar se Node/npm existem, instalar dependências locais quando necessário e permitido, iniciar servidor local e mostrar URL e instruções; se falhar, mostrar mensagem útil e conservar saída. Criar BUILD.bat opcional e instruções para parar o servidor. Evitar elevação administrativa. README contém versão do Node suportada e comandos executados. Não alegar que o script roda sem instalar dependências se nunca foram instaladas.
 
Relatório final curto na raiz e na última mensagem, contendo: caminho e como abrir, funcionalidades realmente disponíveis, quantidade real de conteúdo, fluxo de teste recomendado, o que funciona offline, status da API e dos testes, pendências, riscos e próximos marcos. Se um item crítico não funcionar, diga explicitamente.

## 13. Direção de produto para expansão comercial (documentar, não implementar pagamentos agora)

Possibilidade futura: acervo gratuito + projetos personalizados e ferramentas premium; custos e oferta testados com clientes antes de lançar; licenças de uso e privacidade; cálculo de custo por requisição de IA, limite, suporte, revisão técnica, armazenamento seguro, planos e recorrência. Criar mecanismo editorial para atualizar guias sem rebuild, revisão profissional quando contratada, trilha de alteração e denúncia de conteúdo incorreto. Avaliar marca e domínio com pesquisa antes de publicação. Não prometer que todas as possibilidades de reforma são seguras para iniciantes.

## 14. Ordem final

Comece AGORA. Inspecione a pasta de trabalho, confirme que o projeto é novo ou preserve o que já existe. Se necessário, crie uma subpasta CasaMestre sem mexer em arquivos alheios. Gere seu plano com checkpoints seguindo os marcos da versão 2.0 e implemente imediatamente o núcleo P0 em fatias completas; só então expanda P1 e P2 segundo o tempo, permissões e limites disponíveis. Não me peça para escolher tecnologia, cor, fonte ou detalhes triviais. Não pare ao criar o primeiro layout. Não fique apenas narrando. Execute os testes e faça as correções necessárias. Ao terminar ou atingir um bloqueio real, deixe a melhor versão operacional possível, aponte o que falta e diga onde está o script de início.

O objetivo não é parecer pronto; é entregar software utilizável, honesto, estável e expansível, que eu consiga descobrir e testar quando voltar.

> FIM DO COMANDO AO CLAUDE CODE.
