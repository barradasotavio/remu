# Entrada de dados

O porquê das [telas](../contratos/telas.md): decisões do mantenedor, evidências, limites e o que falta decidir. Dezembro de 2026.

## Decisões

- **Protótipos:** o [primeiro](https://claude.ai/artifact/TapkypBRUwFE5Qbk5sFDaX) definiu o fluxo; o [segundo](https://claude.ai/artifact/7f8G7mkZndHWrr1xur3p7z), o visual; o [terceiro](https://claude.ai/artifact/F5rWmH7rGPjWDWnJQJ2U61), as três telas do resultado e as perguntas em sequência (acesso privado). Ajustes de aparência se fazem direto no app.
- **Consultoria, família, saúde e descontos:** o mantenedor pediu essas perguntas depois de aprovar o visual. Família usa uma lista só porque ele não queria exigir que a pessoa conhecesse as regras de creche e dependentes.
- **Aumento do teto:** ele trocou o reajuste genérico por ano pelo aumento do teto constitucional, em 29/12/2026. O controle continua ativo mesmo quando o aumento não muda o líquido: a frase do mês diz "Igual".
- **Navegação:** ele pediu para voltar à pergunta anterior, menos folhas sobrepostas e nada surgindo ao ligar uma opção.
- **Link completo:** ele quis que o link levasse o cenário inteiro, o que dispensou exportar arquivo.
- **Nada gravado no navegador:** em 29/12/2026, ele preferiu que as respostas existissem só na aba, para que abrir um link não disputasse com dados salvos. Para não perder tudo ao recarregar, ele pediu que o endereço acompanhasse as respostas. O custo é elas ficarem no histórico do navegador.
- **Pró-Saúde antes da família:** ele pediu a inversão para evitar perguntas redundantes.
- **Menos texto e mais espaço:** ele achou o texto excessivo e os grupos apertados. Seguimos [layout](https://developer.apple.com/design/human-interface-guidelines/layout) e [texto](https://developer.apple.com/design/human-interface-guidelines/writing) do HIG.
- **"E se…?" sem mestrado e função:** ele os tirou, porque já se mudam nas respostas.
- **Teto do INSS e imposto de renda:** ele pediu cenários do que as pessoas costumam simular, com o teto da previdência como exemplo, e uma pesquisa sobre o imposto ([resultado](normativos-da-folha.md#o-que-pode-mudar-depois-de-2026)). Essas correções dependem da inflação. Ele preferiu a inflação oficial dos últimos 12 meses a um controle deslizante.
- **Auxílio-alimentação corrigido ([issue 8](https://github.com/barradasotavio/remu/issues/8)):** parado, ele escondia quanto um reajuste mudaria o líquido. O mantenedor aprovou supor o IPCA, em março, sem norma encontrada.
- **Datas:** ele achou irritante preencher dia, mês e ano em controles separados. Agora é um campo com calendário, como o seletor compacto da [HIG](https://developer.apple.com/design/human-interface-guidelines/pickers). O calendário começa pelo ano porque nascimento e exercício podem estar décadas atrás.
- **Diferença no gráfico:** ele achou dispensável uma linha só para ela e quis a frase do mês sempre visível. O valor exato foi para a frase, e o de cada ano ou mês, para a tabela. O gráfico dos anos o arredonda; o dos meses só o representa no tracejado, porque ele achou que o número parecia aumento sobre o mês anterior. Não depende do mouse, conforme o HIG para [gráficos](https://developer.apple.com/design/human-interface-guidelines/charting-data).
- **13º e férias:** ele pediu que entrassem na primeira versão e deixou a forma a cargo da pesquisa. Aprovou calcular sem perguntar antes: o 13º tem calendário fixo, e o mês das férias define mais quando o dinheiro entra do que o valor.
- **Primeira versão:** cobre hoje e o futuro. Mês trabalhado em parte, que a planilha de origem calcula, fica para depois. A [sessão noturna](normativos-da-folha.md#sessão-noturna) entra na linha das horas extras com 50%, porque vale o mesmo.
- **Mês mostrado:** ele quer ver a mudança mais próxima, como a de fevereiro, e não só dezembro. Por isso o resultado é de um mês, com o gráfico em anos ou meses.
- **Data do reajuste:** a pessoa precisa ver quanto recebe se a regra mudar no meio do mês. O mês da mudança sai proporcional e a tela explica a conta. Ele dispensou um campo para trocar a data suposta.
- **Passado:** fica para depois. O interesse dele é ver quanto o salário cresceu, com a opção de descontar a inflação. Ele recusou pedir que a pessoa digite o líquido do contracheque para conferir: ninguém faria isso. Fontes disponíveis: [histórico da folha](historico-da-folha.md).
- **Horas, faltas e férias ([issue 3](https://github.com/barradasotavio/remu/issues/3)):** servem para prever um mês, não para conferir um contracheque. Ele recusou abas e escolheu três telas, do geral ao mês. O que vale para um só mês fica fora do líquido e do gráfico, para não afetar a simulação do futuro. O 1º período de férias vale por ano. Por padrão, o adicional conta mesmo sem o mês; só sai quando a pessoa diz que não haverá 1º período.
- **Bruto:** só no detalhamento. Na visão geral, ele achou que havia texto demais no topo.
- **Período:** vai além de 2030 para quem só chega ao padrão 10 depois disso.
- **Perguntas em sequência:** ele pediu todas antes do primeiro resultado, com saída a qualquer momento.

## Escolhas do agente

Entraram nos protótipos sem comentário dele:

- **Painel no desktop:** o líquido muda à vista enquanto a pessoa responde.
- **Contorno tracejado:** distingue a diferença do "E se…?" sem depender da cor.

## Em aberto

- **Função na base do PSSS:** o [contrato](../contratos/regras-da-folha.md#previdência) a trata como opção do servidor, e o app não pergunta. Só afeta quem não é limitado ao teto do RGPS.

## Evidências

| Decisão | Base |
|---|---|
| Começar com uma pergunta por tela | [GOV.UK, estrutura de formulários](https://www.gov.uk/service-manual/design/form-structure) |
| Não usar passo a passo no uso repetido | [NN/g, wizards](https://www.nngroup.com/articles/wizards/) |
| Manter controles e resultado na mesma tela | [NN/g, progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/) |
| Deduzir o que for possível e adiar o que não é essencial | HIG: [entrada de dados](https://developer.apple.com/design/human-interface-guidelines/entering-data) e [onboarding](https://developer.apple.com/design/human-interface-guidelines/onboarding) |
| Botões de opção para escolhas que se excluem | [HIG, toggles](https://developer.apple.com/design/human-interface-guidelines/toggles) |
| Aceitar "não sei" quando for resposta válida | [GOV.UK, páginas de pergunta](https://design-system.service.gov.uk/patterns/question-pages/) |
| "Alterar" em cada resposta | [GOV.UK, revisão](https://design-system.service.gov.uk/patterns/check-answers/) |
| Exigir só o essencial e permitir ajustes depois do resultado | [NN/g, calculadoras](https://www.nngroup.com/articles/recommendations-calculator/) |
| Fila única de dúvidas adiáveis | Experiência do mantenedor em outro projeto próprio |
| Premissa visível, em linguagem simples e perto do número | [Government Analysis Function](https://analysisfunction.civilservice.gov.uk/policy-store/communicating-quality-uncertainty-and-change/) |
| Informação necessária fora de dica flutuante | [NN/g, tooltips](https://www.nngroup.com/articles/tooltip-guidelines/) |

## Limites

- A evidência de que uma pergunta por tela aumenta a conclusão é fraca e vem quase toda de fornecedores de formulários. [Thorndike et al. (2009)](https://www.projectimplicit.net/smyth/Thorndike.etal.09.singlevsmultipleitemsonwebpage.pdf) mediram respostas mais rápidas com vários itens por página.
- Não encontramos estudos sobre confirmar um valor deduzido nem sobre férias e 13º em simuladores. Essas partes são hipótese.
- As páginas do GOV.UK, da NN/g, da Apple e da Government Analysis Function trazem orientação e relatos, não estudos controlados.
- O protótipo 2 passou em testes automáticos de fluxo e acessibilidade, em cópia local, em tamanho de celular e de desktop. Falta testar em iPhone real, com VoiceOver e com outros servidores.
