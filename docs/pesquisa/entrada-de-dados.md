# Entrada de dados

O porquê das [telas](../contratos/telas.md): decisões do mantenedor, evidências, limites e o que falta decidir. Dezembro de 2026.

## Decisões

- **Protótipos:** o [primeiro](https://claude.ai/artifact/TapkypBRUwFE5Qbk5sFDaX) definiu o fluxo; o [segundo](https://claude.ai/artifact/7f8G7mkZndHWrr1xur3p7z), o visual (acesso privado). Ajustes de aparência se fazem direto no app.
- **Consultoria, família, saúde e descontos:** o mantenedor pediu essas perguntas depois de aprovar o visual. Família usa uma lista só porque ele não queria exigir que a pessoa conhecesse as regras de creche e dependentes.
- **Índice e teto:** com o PL ligado ou no teto, o índice pode não mudar nada. Ele preferiu mostrar isso como é, sem desativar o controle.
- **13º e férias:** ele pediu que entrassem na primeira versão e deixou a forma a cargo da pesquisa. Aprovou calcular sem perguntar antes: o 13º tem calendário fixo, e o mês das férias define mais quando o dinheiro entra do que o valor.
- **Primeira versão:** cobre hoje e o futuro. Mês trabalhado em parte, faltas, jornada incompleta e horas extras, que a planilha de origem calcula, ficam para depois.
- **Passado:** fica para depois. O interesse dele é ver quanto o salário cresceu, com a opção de descontar a inflação. Ele recusou pedir que a pessoa digite o líquido do contracheque para conferir: ninguém faria isso. Fontes disponíveis: [histórico da folha](historico-da-folha.md).

## Escolhas do agente

Entraram nos protótipos sem comentário dele:

- **Três campos na data:** chegar a um ano distante num calendário é lento.
- **Painel no desktop:** o líquido muda à vista enquanto a pessoa responde.
- **Apagar sem desfazer:** desfazer guardaria dados que a pessoa mandou apagar.
- **Contorno tracejado:** distingue os anos sem norma sem depender da cor.

## Em aberto

- **Função na base do PSSS:** o [contrato](../contratos/regras-da-folha.md#previdência) a trata como opção do servidor, e o protótipo não pergunta. Só afeta quem não é limitado ao teto do RGPS.
- **Consultoria no link compartilhável:** sem ela, quem recebe o link de um Consultor sem função vê um líquido sem o acréscimo.

## Evidências

| Decisão | Base |
|---|---|
| Começar com uma pergunta por tela | [GOV.UK, estrutura de formulários](https://www.gov.uk/service-manual/design/form-structure) |
| Não usar passo a passo no uso repetido | [NN/g, wizards](https://www.nngroup.com/articles/wizards/) |
| Manter controles e resultado na mesma tela | [NN/g, progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/) |
| Deduzir o que for possível e adiar o que não é essencial | HIG: [entrada de dados](https://developer.apple.com/design/human-interface-guidelines/entering-data) e [onboarding](https://developer.apple.com/design/human-interface-guidelines/onboarding) |
| Botões de opção para escolhas que se excluem | [HIG, toggles](https://developer.apple.com/design/human-interface-guidelines/toggles) |
| Aceitar "não sei" quando for resposta válida | [GOV.UK, páginas de pergunta](https://design-system.service.gov.uk/patterns/question-pages/) |
| Data em três campos, com mês em número ou nome | [GOV.UK, data](https://design-system.service.gov.uk/components/date-input/) |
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
