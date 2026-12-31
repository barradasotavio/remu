# Telas

O que o simulador pergunta, supõe e mostra. O porquê e as evidências estão em [entrada de dados](../pesquisa/entrada-de-dados.md); as fórmulas, em [regras da folha](regras-da-folha.md).

O mantenedor aprovou o fluxo e o visual em 28/12/2026, pelo [protótipo 2](https://claude.ai/artifact/7f8G7mkZndHWrr1xur3p7z) (acesso privado). A visão geral, o detalhamento por ano e mês e as perguntas em sequência vêm da versão D do [protótipo 3](https://claude.ai/artifact/F5rWmH7rGPjWDWnJQJ2U61), aprovada em 30/12/2026. O que traz **[sem veredito]** também vale, mas ele ainda não o avaliou.

## Primeiras perguntas

Uma por tela. Só estas três são obrigatórias. A primeira avisa que as respostas ficam só no endereço da página.

1. **Cargo.**
2. **Data de exercício.** Um segundo botão, "Informar o padrão", pula a data.
3. **Confirmação do padrão** deduzido da data ([Progressão](regras-da-folha.md#progressão)).

Se o padrão estiver errado, ou se a pessoa pulou a data, ela escolhe o padrão e informa mês e ano em que chegou a ele; conta o dia 1º **[dedução]** ou, se faz exatos 12 meses, o último dia do mês, porque a progressão pode ainda não ter chegado. No padrão 10, essa data não é pedida. Se a data já daria direito ao padrão seguinte, mostra erro e pede para conferir ou escolher "Não sei". Com "Não sei", o padrão fica igual até 2030, fim do período calculado, e o resultado oferece "Informar a data".

## Fila de perguntas

Perguntas adiáveis, uma por vez, nesta ordem. Enquanto não há resposta, o cálculo usa o valor suposto.

Aparecem primeiro logo depois das três iniciais, em tela inteira também no desktop, com "Ver resultado" para sair a qualquer momento. As que ficarem sem resposta voltam no cartão da visão geral, que as abre com "Fechar" no lugar de "Ver resultado".

- **"Voltar"** abre a pergunta anterior da ordem, mesmo já respondida. O voltar do navegador abre a última pergunta vista. Da primeira aberta pelo cartão, leva ao resultado; da primeira da sequência inicial, sai do simulador. De uma pergunta para outra, a resposta completa fica salva, e a incompleta pede confirmação para descartar. Sair para o resultado sem concluir também pede confirmação, se algo mudou.
- **Pergunta com etapas:** os dois voltam uma etapa. Na de pessoa da família, o que foi digitado se perde.
- **"Continuar"** salva e segue para a próxima sem resposta, à frente na ordem. Na última, vira "Concluir" e volta ao resultado.
- **"Não sei agora"** segue sem responder. No cartão do resultado, a pergunta vai para o fim da fila.
- O topo mostra a posição, como "Pergunta 2 de 10". Na sequência inicial, a conta inclui as três primeiras: "Pergunta 5 de 13".

| Pergunta | Quem vê | Pede | Sem resposta, supõe |
|---|---|---|---|
| Consultoria Legislativa [sem veredito] | Analistas | Não ou a situação, em uma lista só | Não |
| Função | Todos, menos quem já a informou na Consultoria | Nível | Nenhuma |
| Títulos | Todos | Os que a Câmara já reconheceu | 1ª graduação para Analista; nenhum para Técnico |
| Previdência limitada ao teto do RGPS | Todos | Sim ou não | Deduzida da data de exercício; sem data, limitada |
| LegisPrev | Quem é limitado ao teto do RGPS | Alíquota e se a função entra na base | Não participa; função dentro da base |
| Pró-Saúde | Todos | Sim ou não; se sim, mês e ano de nascimento do titular e, opcional, a coparticipação média por mês, até o limite do contrato. Mostra a mensalidade e quantos da família já entram nela | Não participa |
| Família | Todos | Ver abaixo | Ninguém |
| Sindilegis [sem veredito] | Todos | Sim ou não | Não contribui |
| Pensão alimentícia [sem veredito] | Todos | Valor fixo ou percentual | Nenhuma |
| Outros descontos fixos [sem veredito] | Todos | Valor mensal de consignados, associações, outros e, para quem é limitado ao teto do RGPS, LegisPrev facultativa | Nenhum |
| Abono de permanência [sem veredito] | 5 anos ou mais no cargo, ou sem data de exercício | Sim ou não | Não recebe |
| Vantagens pessoais [sem veredito] | Exercício anterior a 2000, ou sem data de exercício | Soma mensal | Nenhuma |

**Consultoria.** As situações são: com a FC-3, outra função, sem função, cargo em comissão e outro órgão ([regra](regras-da-folha.md#consultor-legislativo)).

**Família.** Vem depois do Pró-Saúde para só falar do plano com quem o tem: sem ele, somem a opção do plano, a dependência financeira de pai ou mãe e o ex-cônjuge. De cada pessoa, pede parentesco, mês e ano de nascimento e, na etapa seguinte, o que vale para ela. O simulador deduz pela idade quem pode contar em cada item, mês a mês, e a pessoa liga ou desliga. Se alguém conta para o pré-escolar, pergunta também a UF, com o DF já selecionado.

| Parentesco | Pergunta também | Pré-escolar | Imposto de renda | Pró-Saúde |
|---|---|---|---|---|
| Filho ou enteado | Se estuda e se tem invalidez, para quem fará 21 anos até o fim do período | Ligado | Ligado | Ligado |
| Cônjuge ou companheiro | – | – | Desligado | Ligado |
| Pai ou mãe | Se depende financeiramente da pessoa | – | Desligado | Desligado |
| Ex-cônjuge | – | – | Não conta | Ligado |
| Irmão inválido | – | – | Desligado | Ligado |

**LegisPrev.** A opção de incluir a função na base aparece sempre e só fica ativa para quem participa e tem função. Ativa, começa ligada.

**Nomes na tela.** Pré-escolar aparece como "auxílio-creche"; teto do RGPS, como "teto do INSS". "Projetado" é só status de parâmetro e fica fora da tela.

## Resultado

Três telas, da mais ampla para a mais específica. Cada uma tem rota, e o voltar do navegador passa por elas sem perder respostas. Entrar em uma começa do topo; voltar a ela restaura a rolagem.

| Tela | Mostra | Muda |
|---|---|---|
| Visão geral | Líquido de um mês, total do ano, linha do tempo, "E se…?", próxima pergunta da fila e respostas | Mês, "E se…?" e respostas |
| Ano | Total e bruto do ano, 13º e férias, mês a mês | Ano e 1º período de férias |
| Mês | Total e bruto do mês, horas e faltas, todas as rubricas | Horas e faltas |

No desktop, o mês fica ao lado do ano.

### Visão geral

Cada resposta é uma linha que abre a pergunta. A que falta mostra "Responder" no lugar do valor suposto.

**Mês mostrado.** O líquido e a frase são de um mês, que a pessoa troca pelo título ("Líquido em fevereiro de 2027") ou pelo gráfico. O período começa em dezembro de 2026, o único mês desse ano, e vai até dezembro de 2030 ou, se for depois, do primeiro ano inteiro no padrão 10. Sem a data do padrão, 2030. Uma resposta que encurta o período traz o ano mostrado para o último dele. Ligar algo no "E se…?" com 2026 na tela leva ao primeiro mês em que a mudança vale por inteiro: janeiro de 2027; com o reajuste, fevereiro, quando as funções também mudam; com o auxílio-alimentação corrigido, março.

**Total do ano.** Um cartão com o que a pessoa recebe no ano mostrado, de 2027 em diante, com 13º, férias, horas e faltas. Leva ao ano por "Veja e edite o detalhamento mensal".

**Linha do tempo.** Barras em milhares de reais, que também escolhem o mês. "Anos" compara dezembro de 2026 com o mês mostrado de cada ano do período; "Meses" abre o ano mostrado, e 2027 começa por dezembro de 2026. Dois controles segmentados pequenos, do mesmo estilo, trocam o período, com texto, e a forma, gráfico ou tabela, com ícones. No desktop ficam ao lado do título; no celular, abaixo dele. As quatro combinações ocupam a mesma altura; as tabelas têm linhas iguais, e a dos meses e a de mais de cinco anos rolam dentro dela, e a posição de cada elemento é fixa com qualquer opção ligada ou desligada. Com o texto ampliado, os gráficos viram listas e a altura varia.

- **Valor:** sem 13º, férias, horas e faltas, proporcional aos dias quando algo muda no meio do mês. O padrão escrito sob o líquido é o da maior parte do mês. As regras de hoje valem até que outras as substituam: sem mudança no "E se…?", o líquido só varia com a progressão e as idades da pessoa e da família.
- **Rótulos:** todo ano mostra o valor, enquanto forem até sete barras. Nos meses, e nos anos acima disso, só o primeiro e os que diferem do anterior no número mostrado. Com mais de cinco anos, o rótulo da barra é só o ano. No celular, as barras mantêm distância igual: rótulos seguidos se alternam em duas alturas, e o mais alto se liga à barra por um fio.
- **Diferença do "E se…?":** nos anos, com até sete barras, aparece acima do valor, como "+3,5". Com mais barras, não cabe. Nos meses, não: pareceria o aumento sobre o mês anterior. Em toda barra com diferença de R$ 50 ou mais, um trecho tracejado no topo a representa: cheio se soma, vazio se tira, sempre com altura mínima. Abaixo disso, só a frase e a tabela a mostram. Uma legenda sob o gráfico diz o que é o tracejado, como "Diferença com o reajuste"; sem tracejado no gráfico, o lugar dela fica vazio.
- **Tabela:** tem sempre a coluna "Diferença".
- **Toque:** toda informação aparece sem passar o mouse.

**Frase do mês.** Sempre presente, logo abaixo do líquido: em que ele se apoia e quanto o "E se…?" muda no mês. Tocá-la abre a comparação com as regras de hoje, o que mudou, o que foi repetido e as fontes; em 2026, só as fontes. A comparação explica o que surpreende: reajuste que começou no meio do mês, corte pelo teto, líquido menor porque a base do LegisPrev cresceu, e quanto as correções mudam no PSSS, no LegisPrev, no abono de permanência, no imposto e no auxílio-alimentação.

| Situação | Texto |
|---|---|
| 2026, ou nada ligado no "E se…?" | "Com as regras de hoje" |
| Reajuste da Câmara ligado | "+R$ 3.454,01 com o reajuste" |
| Aumento do teto constitucional ligado | "−R$ 142,87 com o teto constitucional maior" |
| Correção do teto do INSS ligada | "−R$ 35,83 com o teto do INSS corrigido" |
| Correção do imposto ligada | "+R$ 36,33 com o imposto corrigido" |
| Correção do auxílio-alimentação ligada | "+R$ 89,67 com o auxílio-alimentação corrigido" |
| Mais de uma | "+R$ 0,50 com 2 mudanças" |
| Ligado, sem mudar o valor | "Igual com o teto constitucional maior" |

**"E se…?".** Só o que não depende da pessoa; título e função se mudam nas respostas. Tudo começa desligado e vale a partir de 2027.

| Opção | Controle | Detalhe |
|---|---|---|
| Reajuste da Câmara sancionado | Chave | PL 6.339/2026 |
| Teto constitucional maior | Chave, com controle deslizante de 1% a 20% por ano e segmentado de 1 a 4 anos, cada um em uma linha com o seu rótulo | Mostra o teto no ano. Começa em 5% e 4 anos. Desligada, os ajustes continuam na tela, desativados |
| Teto do INSS corrigido | Chave | Mostra o teto no ano e o INPC |
| Imposto de renda corrigido | Chave | PL 2924/2026 e o IPCA |
| Auxílio-alimentação corrigido | Chave | Mostra o valor em março do ano e o IPCA |

Os tetos e o auxílio aparecem no ano do mês mostrado, a partir de 2027, ou em 2026 com a chave desligada. As três últimas usam a inflação oficial dos últimos 12 meses, sem controle para a pessoa ajustar. As regras estão em [Depois de 2026](regras-da-folha.md#depois-de-2026).

### Ano

Começa em 2027; 2026 pode ser escolhido no título e traz só dezembro. O bruto aparece aqui e no mês, não na visão geral ([definição](regras-da-folha.md#bruto-e-recebido)). A frase compara o que a pessoa recebe no ano; a folha dela descreve as regras de dezembro, sem as explicações de um mês. Em 2026, o 13º e o adicional aparecem, mas ficam fora do total, e o 1º período não é pedido.

**13º e férias.** Sem pergunta na fila: o cálculo usa as respostas já dadas, e o mês das férias se escolhe aqui. O 13º e o adicional mostram o líquido e abrem uma folha com a composição; a do 13º traz também quanto entra em janeiro e em dezembro e, em 2026, os meses na função, que a pessoa pode ajustar.

O "1º período de férias" vale só para o ano mostrado:

| Escolha | Efeito |
|---|---|
| "Não sei", a inicial | O adicional usa os valores de dezembro, soma ao total do ano e aparece em "Sem mês definido", antes de janeiro |
| Um mês | O adicional soma ao mês anterior. O de janeiro sai em dezembro do ano anterior |
| "Nenhum" | A linha do adicional continua, com R$ 0,00 |

**Mês a mês.** O que entra em cada mês. O detalhe da linha diz o que é só dele: 13º, adicional, horas extras, horas não trabalhadas, faltas, progressão, reajuste e função maior.

### Mês

- **Só naquele mês:** horas extras com 50%, que incluem a sessão noturna, e com 100% de acréscimo, até 44 somadas; horas não trabalhadas, até 99, para atraso ou saída antecipada; dias de falta, até 22, para o dia inteiro sem justificativa. Cada uma tem botões de menos e mais e campo para digitar. A nota diz quanto elas mudam o que a pessoa recebe, que o valor é estimativa e que, na sessão noturna, só contam as horas que passaram da jornada semanal ([contas](regras-da-folha.md#horas-e-faltas)). Ficam fora do líquido e do gráfico da visão geral, que mostram o que se repete.
- **Rubricas:** quatro blocos, cada um fechado pelo seu total: remuneração, bruto, descontos e "Você recebe". O 13º do mês entra com os descontos dele em separado.

### Compartilhar

Abre uma folha com o endereço e "Copiar link". O endereço da página já traz as mesmas respostas. O link da folha abre o resultado; o endereço copiado da barra abre também, em outra aba, a tela, a pergunta ou a folha que estava aberta ([regras do link](arquitetura.md#links-compartilháveis)).

## Visual

Base: [HIG](https://developer.apple.com/design/human-interface-guidelines/).

- **Datas:** um campo só, que a pessoa digita ou preenche pelo calendário do botão ao lado. Ao digitar, as barras entram sozinhas. O calendário vai do ano ao mês e, quando a pergunta pede, ao dia, e só oferece datas que a pergunta aceita. Nada é gravado antes da última escolha.
- **Perguntas da fila e alteração de resposta:** tela inteira no celular; painel ao lado do resultado no desktop, onde o líquido se atualiza durante a resposta. Data de exercício, padrão e pessoa da família só contam ao concluir a etapa. As perguntas não mostram o líquido.
- **Folha:** para consulta, uma por vez, no máximo com um ajuste opcional, como os meses na função no 13º de 2026. As perguntas usam tela ou painel.
- **Opção que depende de outra:** fica sempre na tela, desativada enquanto não vale. O que não se aplica pelos dados já informados, como idade ou título, não aparece.
- **Campos:** rótulo e campo na mesma linha; com texto ampliado, o campo pode descer para a linha de baixo.
- **Texto:** só o que muda a decisão da pessoa. Uma linha de lista tem no máximo um detalhe curto; explicação e fonte ficam nas folhas.
- **Agrupamento:** o espaço entre seções é bem maior que o espaço dentro delas. Valor curto fica à direita, na linha do rótulo. As linhas de um mesmo bloco têm a mesma altura mínima: a de duas linhas de texto, se alguma tiver detalhe ou campo. Prefira rótulos que caibam em uma linha a 390 px.
- **Escolha múltipla:** caixa de seleção quadrada. **Escolha única:** marca de visto à direita.
- **Barra do topo:** no resultado, mostra sempre "Compartilhar". Na visão geral traz o nome da tela e, quando o líquido sai da tela, o valor dele; no ano e no mês, o voltar com o nome da tela anterior.
- **Título das telas do resultado:** mesma altura nas três, com ou sem controle, para o que vem abaixo não mudar de lugar.
- **Cor:** fundo neutro e um verde para ações e dados. Vermelho só para erro e para recomeçar, remover pessoa ou descartar respostas. Nenhuma informação depende só da cor.
- **Tamanho do texto:** segue o preferido da pessoa, sem corte nem rolagem lateral.
- **Tema:** segue o do sistema, sem controle próprio.
- **"Recomeçar":** apaga as respostas da aba e do endereço atual. Pede confirmação e não tem desfazer.
