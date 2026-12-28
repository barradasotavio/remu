# Entrada de dados

Pesquisa de UX sobre como pedir os dados da pessoa e confirmar o que o simulador deduz. Dezembro de 2026.

## Decisão

O mantenedor aprovou este fluxo como base, em 28/12/2026, a partir do [protótipo 1](https://claude.ai/artifact/TapkypBRUwFE5Qbk5sFDaX) (acesso privado):

1. **Três perguntas, uma por tela:** cargo, data de exercício e confirmação do padrão deduzido. Depois delas já aparece o líquido estimado.
2. **Padrão errado:** a pessoa escolhe o certo e informa quando chegou a ele, ou responde "Não sei".
3. **Fila de perguntas adiáveis:** função, títulos, previdência, LegisPrev e dependentes. Enquanto não há resposta, o simulador mostra o que está supondo. "Não sei agora" manda a pergunta para o fim da fila.
4. **Resultado em tela única:** "E se…?", composição do valor e "Alterar" em cada resposta, sem refazer o caminho.

Deduções: padrão em [Progressão](../contratos/regras-da-folha.md#progressão) e regime em [Previdência](../contratos/regras-da-folha.md#previdência).

| Sem resposta | O simulador supõe |
|---|---|
| Função | Nenhuma; para Consultor Legislativo, a FC-3 ([regra](../contratos/regras-da-folha.md#consultor-legislativo)) |
| Títulos | 1ª graduação para Analista; nenhum para Técnico |
| Previdência | Regime deduzido da data de exercício |
| LegisPrev | Não participa |
| Dependentes | Nenhum |
| Quando chegou ao padrão, se a pessoa o corrigiu | Próxima progressão sem data |

O protótipo 1 ainda supõe previdência limitada ao teto do RGPS para todos. Pró-Saúde, pré-escolar, Sindilegis, consignações, pensão e a especialidade Consultoria ainda não têm pergunta definida.

O visual **não** está aprovado; ver [próximo protótipo](#próximo-protótipo).

## Evidências

| Decisão | Base |
|---|---|
| Começar com uma pergunta por tela | [GOV.UK, estrutura de formulários](https://www.gov.uk/service-manual/design/form-structure) |
| Não usar passo a passo no uso repetido | [NN/g, wizards](https://www.nngroup.com/articles/wizards/) |
| Manter controles e resultado na mesma tela | [NN/g, progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/) |
| Deduzir o que for possível e adiar o que não é essencial | HIG: [entrada de dados](https://developer.apple.com/design/human-interface-guidelines/entering-data) e [onboarding](https://developer.apple.com/design/human-interface-guidelines/onboarding) |
| Aceitar "não sei" quando for resposta válida | [GOV.UK, páginas de pergunta](https://design-system.service.gov.uk/patterns/question-pages/) |
| Data em três campos, com mês em número ou nome | [GOV.UK, data](https://design-system.service.gov.uk/components/date-input/) |
| "Alterar" em cada resposta | [GOV.UK, revisão](https://design-system.service.gov.uk/patterns/check-answers/) |
| Fila única de dúvidas adiáveis | Experiência do mantenedor em outro projeto próprio |

## Limites

- A evidência de que uma pergunta por tela aumenta a conclusão é fraca e vem quase toda de fornecedores de formulários. [Thorndike et al. (2009)](https://www.projectimplicit.net/smyth/Thorndike.etal.09.singlevsmultipleitemsonwebpage.pdf) mediram respostas mais rápidas com vários itens por página.
- Não encontramos estudos sobre confirmar um valor deduzido. Essa parte é hipótese.
- As páginas do GOV.UK, da NN/g e da Apple trazem orientação e relatos, não estudos controlados.
- O protótipo foi percorrido em tamanho de celular e de desktop, com checagem automática de acessibilidade, em cópia local. Falta testar em iPhone real e com outros servidores.

## Próximo protótipo

O protótipo 1 consultou só entrada de dados, onboarding, seletores e indicadores de progresso. O próximo, a pedido do mantenedor, traz uma conferência por componente: o que o guia pede, o que foi feito e o motivo de cada desvio.

Pontos a revisar, ainda não conferidos com o HIG:

- chaves no lugar de caixas de seleção em "E se…?";
- confirmação ou desfazer em "Apagar respostas";
- perguntas da fila e "Alterar" em uma folha sobre o resultado;
- texto que acompanha o tamanho preferido da pessoa;
- modo escuro;
- melhor uso do espaço no desktop.

## Valores futuros

O mantenedor aprovou, em 28/12/2026, repetir os valores de 2026 enquanto não houver norma e deixar os índices de reajuste no "E se…?". Pediu também textos melhores do que "projetado". O que segue é hipótese para o próximo protótipo:

| Situação | Texto na tela |
|---|---|
| Valor em vigor | Nenhum aviso |
| Ano sem norma publicada | "Com as regras de 2026" |
| Reajuste ligado no "E se…?" | "Se o reajuste for sancionado" |
| Índice escolhido pela pessoa | "Com reajuste de 4% ao ano" |

- **Uma frase por ano**, logo abaixo do líquido, em vez de um selo em cada valor. Ela é tocável e abre o que foi repetido, o que mudou e as fontes.
- **Na linha do tempo**, os anos sem norma diferem também na forma, como traço pontilhado, e não só na cor.
- **No "E se…?"**, o reajuste da Câmara começa desligado; o índice é uma escolha entre opções, com "Nenhum" selecionado. Os dois se combinam.

Base: a premissa fica visível, em linguagem simples e perto do número ([Government Analysis Function](https://analysisfunction.civilservice.gov.uk/policy-store/communicating-quality-uncertainty-and-change/)); informação necessária não fica em dica flutuante ([NN/g](https://www.nngroup.com/articles/tooltip-guidelines/)); escolhas que se excluem usam botões de opção ([HIG, toggles](https://developer.apple.com/design/human-interface-guidelines/toggles)). Nenhuma dessas páginas traz teste com usuários.

## Em aberto

O próximo protótipo mostra opções para o mantenedor decidir:

- se haverá uma linha do tempo de 2026 a 2030;
- sobre quais valores incide o índice de reajuste e como ele se combina com o PL 6.339/2026.
