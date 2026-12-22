# Situação

Atualizado em 22/12/2026.

## Funciona

- **Meu espaço:** a pessoa mede o lugar real em 8 partes (lados, portas, degraus, o que existe, água, luz, gás, sinais de risco), com 3D ao vivo e rascunho guardado.
- **O que dá para fazer:** 14 desejos (pia, balcão, fogão e outros) avaliados nesse espaço, com lugares ordenados, motivos, cuidados e "não cabe porque".
- **Plano no espaço real:** só o que é novo, com 3D por etapa, planta cotada, vista da base, contagem de blocos e 58 erros comuns filtrados pela obra.
- 52 ambientes prontos em 3D realista, 83 módulos, 53 acabamentos, 7 estilos, luz de dia e de noite.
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

- O espaço é um retângulo. Planta em L ou parede inclinada: use o maior retângulo e marque o resto como "Outra coisa fixa". A diferença das diagonais vira aviso, não muda o desenho.
- O 3D foi medido só com vídeo por software. As distâncias conferidas são recomendações usuais; estrutura, chaminé, gás, água e elétrica não são calculadas.
- Assistente é busca por regras, não IA. O contrato em `src/ai` não está ligado a provedor nem à interface.
- Só uma fonte oficial foi lida (ver FONTES.md). Acervo sem revisão profissional.
- Lembrete com o app fechado depende da agenda do celular.
- Dados não sincronizam entre aparelhos; use backup.
- Plano de corte é uma sugestão simples, não o melhor aproveitamento possível.

## Próximos passos

1. Uma pessoa da área revisar `src/montagem/obra.ts` e `erros.ts`: são cuidados usuais, sem revisão profissional.
1. Testar num Android real, principalmente a fluidez do 3D em aparelhos simples.
2. Ler NR-10, NR-35 e outras fontes oficiais e registrar a data em `src/content/fontes.ts`.
3. Ampliar guias por categoria, com revisão de profissionais.
