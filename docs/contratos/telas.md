# Telas

O que o simulador pergunta, supõe e mostra. O porquê e as evidências estão em [entrada de dados](../pesquisa/entrada-de-dados.md); as fórmulas, em [regras da folha](regras-da-folha.md).

O mantenedor aprovou o fluxo e o visual em 28/12/2026, pelo [protótipo 2](https://claude.ai/artifact/7f8G7mkZndHWrr1xur3p7z) (acesso privado). O que traz **[sem veredito]** também vale, mas ele ainda não o avaliou.

## Primeiras perguntas

Uma por tela. Depois delas já aparece o líquido estimado.

1. **Cargo.**
2. **Data de exercício.** Um segundo botão, "Informar o padrão", pula a data.
3. **Confirmação do padrão** deduzido da data ([Progressão](regras-da-folha.md#progressão)).

Se o padrão estiver errado, ou se a pessoa pulou a data, ela escolhe o padrão e informa mês e ano em que chegou a ele; conta o dia 1º **[dedução]** ou, se faz exatos 12 meses, o último dia do mês, porque a progressão pode ainda não ter chegado. No padrão 10, essa data não é pedida. Se a data já daria direito ao padrão seguinte, mostra erro e pede para conferir ou escolher "Não sei". Com "Não sei", o padrão fica igual até 2030, e o resultado oferece "Informar a data".

## Fila de perguntas

Perguntas adiáveis, uma por vez, nesta ordem. Enquanto não há resposta, o resultado mostra o valor suposto. "Não sei agora" manda a pergunta para o fim da fila.

| Pergunta | Quem vê | Pede | Sem resposta, supõe |
|---|---|---|---|
| Consultoria Legislativa [sem veredito] | Analistas | Sim ou não; se sim, a situação | Não |
| Função | Todos, menos quem já a informou na Consultoria | Nível | Nenhuma |
| Títulos | Todos | Os que a Câmara já reconheceu | 1ª graduação para Analista; nenhum para Técnico |
| Previdência limitada ao teto do RGPS | Todos | Sim ou não | Deduzida da data de exercício; sem data, limitada |
| LegisPrev | Quem é limitado ao teto do RGPS | Alíquota; se há função, se ela entra na base | Não participa; função fora da base |
| Família [sem veredito] | Todos | Ver abaixo | Ninguém |
| Pró-Saúde [sem veredito] | Todos | Mês e ano de nascimento do titular, quem mais está no plano e, opcional, a coparticipação média por mês, até o limite do contrato | Não participa |
| Sindilegis [sem veredito] | Todos | Sim ou não | Não contribui |
| Pensão alimentícia [sem veredito] | Todos | Valor fixo ou percentual | Nenhuma |
| Outros descontos fixos [sem veredito] | Todos | Valor mensal de consignados, associações, outros e, para quem é limitado ao teto do RGPS, LegisPrev facultativa | Nenhum |
| Abono de permanência [sem veredito] | 5 anos ou mais no cargo, ou sem data de exercício | Sim ou não | Não recebe |
| Vantagens pessoais [sem veredito] | Exercício anterior a 2000, ou sem data de exercício | Soma mensal | Nenhuma |

**Consultoria.** "Sim" marca a FC-3, se a pessoa ainda não respondeu sobre função. As outras situações são outra função, sem função, cargo em comissão e outro órgão ([regra](regras-da-folha.md#consultor-legislativo)).

**Família.** Uma lista só, usada também pelo Pró-Saúde. De cada pessoa, pede parentesco, mês e ano de nascimento. O simulador deduz pela idade quem pode contar em cada item, mês a mês, e a pessoa liga ou desliga. Se alguém conta para o pré-escolar, pergunta também a UF, com o DF já selecionado.

| Parentesco | Pergunta também | Pré-escolar | Imposto de renda | Pró-Saúde |
|---|---|---|---|---|
| Filho ou enteado | Se estuda e se tem invalidez, para quem fará 21 anos até 2030 | Ligado | Ligado | Ligado |
| Cônjuge ou companheiro | – | – | Desligado | Ligado |
| Pai ou mãe | Se depende financeiramente da pessoa | – | Desligado | Desligado |
| Ex-cônjuge | – | – | Não conta | Ligado |
| Irmão inválido | – | – | Desligado | Ligado |

**Nomes na tela.** Pré-escolar aparece como "auxílio-creche"; teto do RGPS, como "teto do INSS". "Projetado" é só status de parâmetro e fica fora da tela.

## Resultado

Tela única: líquido, linha do tempo, próxima pergunta da fila, "E se…?", 13º e férias, composição e respostas. Cada resposta tem "Alterar", sem refazer o caminho.

**Linha do tempo.** Barras de 2026 a 2030, que também escolhem o ano. Cada ano mostra o líquido de **dezembro**, sem o 13º, e o padrão que vale na maior parte desse mês. Os anos sem norma têm contorno tracejado.

**Frase do ano.** Uma só, logo abaixo do líquido. Tocá-la abre o que foi repetido, o que mudou e as fontes.

| Situação | Texto |
|---|---|
| Valor em vigor | Nenhum |
| Ano sem norma publicada | "Com as regras de 2026" |
| Reajuste da Câmara ligado | "Se o reajuste for sancionado" |
| Índice escolhido | "Com reajuste de 4% ao ano" |
| Os dois | "Se o reajuste for sancionado, com 4% ao ano no restante" |

**"E se…?".** Tudo começa desligado e vale a partir de 2027. Ligar algo com 2026 na tela leva a 2027.

| Opção | Controle | Detalhe |
|---|---|---|
| O reajuste da Câmara for sancionado | Chave | PL 6.339/2026 |
| Houver outro reajuste por ano | Segmentado: Nenhum, 3%, 4%, 5% | Continua ativo mesmo quando não altera o líquido |
| Eu concluir um mestrado | Chave | Some para quem já tem o título; desativada se o AE já soma 30% |
| Eu mudar de função | Menu | Não mudar, nenhuma ou FC-1 a FC-6 |

Mostra a diferença em reais no ano escolhido ou, com 2026 na tela, em 2027. Se houver corte nesse ano com alguma opção ligada, avisa ali: "O teto constitucional limita este valor". Se a função nova tirar o acréscimo do Consultor, avisa também.

**13º e férias.** Sem pergunta na fila: tudo sai das respostas já dadas. A seção traz o líquido de cada item no ano escolhido, e cada um abre uma folha:

| Item | Mostra | Ajuste opcional |
|---|---|---|
| 13º salário | Composição e, de 2027 em diante, quanto entra em janeiro e em dezembro | Meses na função em 2026, para quem tem função |
| Adicional de férias | Composição e, com o mês informado, quando é pago e o líquido desse mês | Mês de início das férias, de 2027 em diante; começa em "Não sei" |
| Ano mês a mês, de 2027 em diante | O que entra em cada mês, com 13º, férias e progressão indicados, e o total do ano | O mesmo mês de férias |

Sem o mês das férias, o adicional usa os valores de dezembro e fica fora do mês a mês, que convida a escolher o mês. O mês informado vale para todos os anos.

**Compartilhar e levar.** Ficam no fim das respostas **[sem veredito]**:

| Item | Mostra |
|---|---|
| Compartilhar o cenário | O que quem recebe verá, inclusive o líquido, e "Copiar link" ([o que o link leva](arquitetura.md#links-compartilháveis)) |
| Levar para outro aparelho | "Exportar respostas" e "Importar respostas", com aviso de que o arquivo tem tudo o que a pessoa respondeu. Importar pede confirmação antes de trocar as respostas |

A página de quem recebe o link é só de leitura e termina em "Fazer a minha simulação" ou, para quem já tem respostas, "Ver a minha simulação".

## Visual

Base: [HIG](https://developer.apple.com/design/human-interface-guidelines/).

- **Perguntas da fila e "Alterar":** folha sobre o resultado no celular; painel ao lado do resultado no desktop. Nos dois, o líquido se atualiza durante a resposta. Data de exercício, padrão e pessoa da família só contam ao concluir a etapa.
- **Barra do topo:** mostra o líquido quando ele sai da tela.
- **Data de exercício:** três campos.
- **Cor:** fundo neutro e um verde para ações e dados. Vermelho só para erro e para apagar, descartar ou trocar respostas. Nenhuma informação depende só da cor.
- **Texto:** segue o tamanho preferido da pessoa, sem corte nem rolagem lateral.
- **Tema:** segue o do sistema, sem controle próprio.
- **"Apagar respostas":** pede confirmação e não tem desfazer.
