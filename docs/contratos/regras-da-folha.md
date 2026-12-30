# Regras da folha

Como o simulador calcula a remuneração dos servidores efetivos da Câmara dos Deputados. Fontes, grau de confirmação e dúvidas: [normativos da folha](../pesquisa/normativos-da-folha.md).

Levantado em 28/12/2026. Sem indicação em contrário, os valores estão **vigentes** nessa data; os demais trazem **projetado** ou **pendente de sanção**. Esses são status dos parâmetros; os textos da tela estão em [Telas](telas.md#resultado). Marcas usadas no texto:

- **[planilha]**: só consta na planilha de origem. Implemente assim, como parâmetro fácil de trocar.
- **[dedução]**: regra deduzida pelo mantenedor ou de norma parecida, sem confirmação da folha. Implemente assim, como parâmetro fácil de trocar.

**Remuneração do cargo** é a soma de vencimento, GDAE, GAL, AE, VPI e vantagens pessoais. **Remuneração** é a do cargo mais a FC. Antes do mês de exercício não há folha; o próprio mês de entrada sai cheio, simplificação da primeira versão.

## Remuneração

| Rubrica | Cálculo |
|---|---|
| Vencimento | Tabela por cargo e padrão |
| GDAE | 40% a 100% do maior vencimento do cargo. Padrão do simulador: 40%, até sair o ato da Mesa com os critérios acima disso |
| GAL | 0,74 × vencimento do servidor |
| GAL de Consultor Legislativo | Acréscimo × maior vencimento do cargo, somado à GAL comum; ver [Consultor Legislativo](#consultor-legislativo) |
| Adicional de especialização (AE) | Soma dos percentuais, até 30%, × maior vencimento do cargo |
| VPI | R$ 59,87 |
| Vantagens pessoais (quintos incorporados, anuênio e outras VPNI) | Valor mensal informado pela pessoa, sem reajuste nos cenários **[planilha]** |
| Função comissionada (FC) | Tabela por nível |

### Consultor Legislativo

É um Analista da especialidade Consultoria e usa a tabela de Analista. Quem atua na Consultoria costuma ter a função FC-3 de Consultor, que ocupa o lugar do acréscimo. A pessoa escolhe a própria situação ([Telas](telas.md#fila-de-perguntas)).

| Situação | Fator do acréscimo |
|---|---:|
| Com função comissionada, inclusive a FC-3 de Consultor, ou cargo em comissão | 0 |
| Em exercício na Câmara, sem função nem cargo em comissão | 0,125 |
| Em exercício em outro órgão, com ou sem função | 0 |

A lei prevê o fator de 0,50, reduzido em 75% no exercício exclusivo do cargo efetivo, o que dá 0,125. O simulador trata todo Consultor sem função como exercício exclusivo e não oferece o 0,50 **[dedução]**; ver [dúvidas](../pesquisa/normativos-da-folha.md#dúvidas-em-aberto).

### Vencimentos (vigentes desde 18/02/2026)

Classes: A (1 a 4), B (5 a 8) e Especial (9 e 10).

| Padrão | Analista | Técnico |
|---:|---:|---:|
| 1 | 14.008,22 | 8.825,18 |
| 2 | 14.498,51 | 9.279,04 |
| 3 | 15.005,96 | 9.753,87 |
| 4 | 15.531,16 | 10.405,88 |
| 5 | 16.074,75 | 11.091,58 |
| 6 | 16.637,37 | 11.812,53 |
| 7 | 17.219,68 | 12.570,37 |
| 8 | 17.822,37 | 13.366,78 |
| 9 | 18.446,15 | 14.388,00 |
| 10 | 19.091,77 | 15.464,33 |

### Funções comissionadas

As colunas de 2027 em diante estão **pendentes de sanção**.

| Nível | 2026 (vigente) | 01/02/2027 | 01/01/2028 | 01/01/2029 | 01/01/2030 |
|---|---:|---:|---:|---:|---:|
| FC-1 | 5.063,35 | 8.062,12 | 8.465,23 | 8.888,49 | 9.332,92 |
| FC-2 | 6.944,01 | 10.734,56 | 11.271,29 | 11.834,85 | 12.426,60 |
| FC-3 | 9.692,68 | 15.188,64 | 15.948,07 | 16.745,47 | 17.582,75 |
| FC-4 | 10.994,70 | 18.751,88 | 19.689,48 | 20.673,95 | 21.707,64 |
| FC-5 | 11.862,69 | 22.315,15 | 23.430,90 | 24.602,45 | 25.832,58 |
| FC-6 | 13.642,09 | 27.660,03 | 29.043,03 | 30.495,18 | 32.019,95 |

No PL, a função vale 1,55 × o vencimento do cargo de natureza especial correspondente: FC-1 a FC-6 seguem CD-7, CD-10, CD-13, CD-15, CD-17 e CD-20. A tabela dos CD começa em 01/02/2027 e sobe 5% em 1º de janeiro de 2028, 2029 e 2030.

### Adicional de especialização

| Título | Percentual |
|---|---:|
| 1ª graduação | 15% |
| 2ª graduação | 6% |
| 1ª especialização | 6% |
| 2ª especialização | 3% |
| Mestrado | 8% |
| Doutorado | 10% |
| Cinco certificações (fora do cálculo até o ato da Mesa) | até 10% |
| Doze ações de treinamento (fora do cálculo até o ato da Mesa) | até 6% |

Certificações e treinamentos entram no cálculo quando o ato da Mesa fixar requisitos e pontuação. Os percentuais acima são os máximos da Lei 15.349/2026, art. 6º, que conta no máximo uma ação de treinamento, de 60 horas, por ano.

O simulador inclui a 1ª graduação para todo Analista, como faz a planilha de origem.

### Reajuste do PL 6.339/2026 (pendente de sanção)

- Prazo de sanção: 12/01/2027. Antes de tratar qualquer valor como vigente, confira se houve sanção ou veto, total ou parcial.
- O simulador supõe a publicação em 12/01/2027, o fim do prazo de sanção **[dedução]**. Em janeiro, os vencimentos novos contam do dia 12 em diante, em trinta avos.
- Vencimentos: 5% na publicação da lei e mais 5% em 1º/01/2028, 2029 e 2030.
- Funções: novos valores em 1º/02/2027 e em 1º/01/2028, 2029 e 2030 ([tabela](#funções-comissionadas)). Use a tabela: os 5% incidem sobre o CD, e aplicá-los à função pode dar R$ 0,01 de diferença.
- Suposição: arredondar ao centavo, a cada parcela, a tabela de vencimentos e a dos CD.

### Bruto e recebido

- **Bruto:** soma de todos os créditos do mês: remuneração, horas extras (com a sessão noturna), terço de férias, 13º, abono de permanência e auxílios. A remuneração entra antes do corte pelo teto, que é um desconto; o 13º, já cortado.
- **Recebido:** bruto menos todos os descontos.
- **Ano:** a soma dos meses. Entra também o terço de férias cujo mês a pessoa não informou.

## Mudança no meio do mês

Vale para reajuste e progressão. Todo mês tem 30 dias, e o dia da mudança já conta com o valor novo: `antigo + (novo − antigo) × (31 − dia) / 30`. Exemplo: mudança no dia 18 rende 13/30 da diferença.

## Teto constitucional

R$ 46.366,19, aplicado **em separado** à remuneração do cargo e à FC desde julho de 2026. O excesso é o **corte**.

- O IR usa a remuneração depois do corte. **[planilha]**
- O 13º tem o próprio teto e o terço de férias também: não se somam entre si nem ao salário do mês. **[dedução]**

O simulador mostra o corte, que já ocorre em 2026 no fim da carreira: Analista no padrão 10, com GDAE de 40% e AE de 30%.

## Progressão

1. O servidor avança um padrão a cada 12 meses contados da **data de exercício** (não da posse), com nota mínima de 50 pontos, até o padrão 10. Suposição: o mesmo prazo vale nas mudanças de classe (4 para 5 e 8 para 9); ver [dúvidas](../pesquisa/normativos-da-folha.md#dúvidas-em-aberto).
2. O simulador deduz o padrão pela data de exercício e **pede confirmação**. A pessoa pode corrigir o padrão e informar a data da última progressão.
3. Interrompem a contagem:
   - licença para interesses particulares;
   - licença para acompanhar cônjuge sem lotação provisória;
   - suspensão disciplinar ou preventiva;
   - prisão judicial;
   - afastamento que conte só para aposentadoria, exceto para tratamento de saúde.
4. No retorno, o período anterior é desprezado e a contagem recomeça no 1º de abril ou 1º de outubro seguinte.
5. Reposicionamento por outra norma reinicia a contagem na data dele.
6. Quem ficou afastado por mais da metade do período, sem interrupção, usa a última nota. Se for a primeira avaliação, não progride.

O pagamento pode sair meses depois, com atrasados. O simulador ainda não calcula atrasados. As regras são estas:

- **LegisPrev:** alíquota × diferença de cada rubrica, arredondando cada uma antes de somar. Só conta a parte da base entre o teto do RGPS e o teto constitucional ([Lei 12.618/2012](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2012/lei/l12618.htm), art. 16).
- **PSSS:** em cada competência, a contribuição sobre a base corrigida menos a que já foi paga **[dedução]**. Quem é limitado ao teto do RGPS e já o atingia não paga nada a mais.
- **IR, atrasados do mesmo ano:** somam-se à renda do mês do pagamento.
- **IR, atrasados de anos anteriores:** tributação separada, com a tabela multiplicada pelo número de meses.

## Previdência

Base: remuneração do cargo. A FC entra por opção do servidor, feita em separado para PSSS e LegisPrev. No PSSS, o simulador deixa a FC fora da base até o mantenedor decidir se pergunta **[dedução]**. Auxílios e terço de férias ficam fora.

**Regime:** exercício a partir de 07/05/2013, PSSS sobre `mín(base, teto do RGPS)`. Antes disso, PSSS sobre `mín(base, teto constitucional)`, com cargo e função limitados **juntos** se a FC estiver na base **[planilha]**. Peça confirmação: quem veio de outro cargo público pode ter mantido o regime anterior, e quem entrou antes pode ter migrado.

### PSSS de 2026

| Base até | Alíquota |
|---:|---:|
| 1.621,00 | 7,5% |
| 2.902,84 | 9% |
| 4.354,27 | 12% |
| 8.475,55 | 14% |
| 14.514,30 | 14,5% |
| 29.028,57 | 16,5% |
| 56.605,73 | 19% |
| acima | 22% |

- Parcela a deduzir: comece em 0 e, a cada mudança de faixa, some `limite da faixa anterior × (alíquota nova − alíquota anterior)`, **arredondado ao centavo**.
- Contribuição: `base × alíquota − parcela`, **truncada** ao centavo.
- Conferência: base 8.475,55, parcela 198,50, contribuição **R$ 988,07**.
- As faixas e o teto do RGPS de 2027 dependem do INPC, previsto para 12/01/2027. Até a publicação, vale [Depois de 2026](#depois-de-2026).

### LegisPrev

`alíquota × (mín(base, teto constitucional) − teto do RGPS)`, nunca negativa. A alíquota é escolhida pelo servidor: 7,5%, 8% ou 8,5%. O patrocinador contribui com o mesmo percentual.

Com FC na base, cargo e função são limitados **juntos** **[planilha]**. Isso difere do teto da remuneração, que é separado.

**LegisPrev facultativa:** valor mensal informado pela pessoa, além da contribuição básica. Deduz do IR como ela **[planilha]**. Só existe para quem é limitado ao teto do RGPS.

### Abono de permanência

Igual ao PSSS do mês, para quem já pode se aposentar e continua trabalhando (EC 103/2019, arts. 3º, § 3º, e 8º). No 13º, igual ao PSSS do 13º **[planilha]**. Fica fora do corte pelo teto **[planilha]** e da base de previdência; entra onde a fórmula o cita.

## Imposto de renda de 2026

| Base até | Alíquota | Parcela a deduzir |
|---:|---:|---:|
| 2.428,80 | isento | 0 |
| 2.826,65 | 7,5% | 182,16 |
| 3.751,05 | 15% | 394,16 |
| 4.664,68 | 22,5% | 675,49 |
| acima | 27,5% | 908,73 |

- Renda: remuneração depois do corte, mais o abono de permanência e o terço de férias. Horas e faltas a alteram ([regra](#horas-e-faltas)). Auxílios ficam fora.
- Dedução: o maior valor entre (a) a **soma** de PSSS, LegisPrev básica e facultativa, pensão e R$ 189,59 por dependente e (b) R$ 607,20.
- Dependentes: podem contar filhos e enteados até o mês anterior ao de completar 22 anos, ou 25 se estudantes, e sem limite se inválidos; cônjuge, pais e irmão inválido. Ex-cônjuge não conta. A pessoa confirma cada um **[dedução]**.
- Redutor, sobre a renda **antes** das deduções: até R$ 5.000,00, `mín(imposto, 312,89)`; de R$ 5.000,01 a R$ 7.350,00, `mín(imposto, 978,62 − 0,133145 × renda)`; acima disso, zero. Vale também para o 13º.

## Férias e 13º

- **Terço de férias:** 1/3 da soma de remuneração depois do corte, com FC, e abono de permanência **[planilha]**. Soma-se à renda do mês para o IR. É pago até o mês anterior ao início das férias, inteiro no 1º período se elas forem divididas. Sem 1º período no ano, não há adicional. O simulador usa a remuneração do mês do pagamento **[dedução]**. O primeiro período exige 12 meses de exercício; sem data de exercício, o simulador supõe que já se completaram.
- **13º:** `mín(remuneração do cargo, teto constitucional) × avos do cargo/12 + mín(FC, teto constitucional) × avos da função/12`, com a remuneração da folha de **dezembro**, proporcional se algo muda nesse mês **[dedução]**. O corte vem antes dos avos **[dedução]**. Um avo por mês com pelo menos 15 dias de exercício, no cargo ou na função. Sem data de exercício, são 12 avos.
- **Adiantamento do 13º:** `40% × (mín(remuneração do cargo, teto constitucional) + FC)`, sem tributos. A pensão em percentual incide sobre ele **[dedução]**. Usa a remuneração do mês em que é pago: janeiro. Quem entra em exercício depois desse pagamento recebe tudo em dezembro. Na parcela final, desconta-se o valor recebido, e a diferença para a remuneração de dezembro se acerta ali. A planilha não aplica avos nem teto à FC nesse cálculo **[planilha]**.
- **Tributos do 13º:** PSSS, LegisPrev e IR são apurados só sobre o 13º, em separado do salário do mês. O abono de permanência do 13º soma-se ao valor recebido e às bases do IR e da pensão do 13º **[planilha]**.
- **LegisPrev no 13º:** usa a FC integral, mesmo com avos de função; sem nenhum avo, a FC não entra **[dedução]**. Evidência fraca; ver [dúvidas](../pesquisa/normativos-da-folha.md#dúvidas-em-aberto).

## Horas e faltas

Valem só para o mês informado. A base é a **remuneração devida**: a do mês depois do corte **[planilha]**, sem o abono de permanência. A FC entra nela, como confirmou o mantenedor. Mostre como estimativa: a norma diz o que se paga e se desconta, mas não a conta ([fontes e lacunas](../pesquisa/normativos-da-folha.md#horas-e-faltas)).

| Item | Cálculo |
|---|---|
| Hora extra em sábado ou ponto facultativo, ou hora de sessão noturna | 1,5 × base ÷ 200 |
| Hora extra em domingo ou feriado | 2 × base ÷ 200 |
| Hora não trabalhada e não compensada | base ÷ 200 **[planilha]** |
| Falta injustificada, por dia | base ÷ 30 + auxílio-alimentação ÷ 22 **[planilha]** |

- **Horas extras:** os acréscimos são do Ato da Mesa 24/2015, art. 5º, § 5º; o divisor 200 foi conferido por recálculo da sessão noturna e vale para as demais **[dedução]**. Até 44 por mês e 220 por ano; a sessão noturna, que é hora extra, conta nos dois limites. O simulador não confere o anual. Fora da sessão noturna, hora a mais em dia útil vai ao banco de horas, sem acréscimo nem pagamento: não a ofereça. O simulador supõe que as de sábado, ponto facultativo, domingo e feriado são pagas em dinheiro, embora a Administração possa mandá-las ao banco. Toda hora extra, inclusive a da sessão noturna, fica fora do teto constitucional, como confirmou o mantenedor, e da previdência.
- **Sessão noturna:** até 2 horas por dia, das 19h às 21h, só para o que passa de 40 horas na semana, ou 30 para médico e fisioterapeuta ([condições](../pesquisa/normativos-da-folha.md#sessão-noturna)). É paga como a hora extra de sábado, na mesma linha da tela: 50% sobre 1/200, com imposto de renda, conforme o recálculo.
- **Horas ou falta:** atraso e saída antecipada são horas não trabalhadas, que podem ser compensadas; ausência de um dia inteiro sem justificativa é falta. O simulador soma as duas e não confere se são do mesmo dia: 8 horas descontam 8/200 da base; uma falta, 1/30, mais 1/22 do auxílio-alimentação.
- **Imposto de renda:** horas extras somam à renda, o que o recálculo confirmou na sessão noturna; horas não trabalhadas e faltas a reduzem **[dedução]**. O auxílio-alimentação não entra nela.
- **Previdência:** as faltas reduzem as bases do PSSS e do LegisPrev; as horas não trabalhadas, não **[planilha]**.
- **Pré-escolar:** não muda. A planilha desconta 1/30 por falta, mas a norma lista quando o auxílio cessa e não cita faltas.
- **Terço de férias, 13º e pensão:** o terço e o 13º ignoram horas e faltas **[dedução]**. A pensão em percentual acompanha a renda do imposto **[dedução]**.
- **Sindilegis:** horas e faltas não entram na base; só a alteram pelo PSSS, pelo LegisPrev e pelo IR. O recálculo confirmou isso na sessão noturna; nas demais, é **[dedução]**. A planilha soma as horas extras e desconta as não trabalhadas.

## Auxílios

Somam-se ao líquido e ficam fora da remuneração e da base de previdência.

**Auxílio-alimentação:** R$ 1.860,44, desde 01/03/2026, fora do IR.

**Pré-escolar:** por dependente, desde 01/03/2026, fora do IR **[dedução]**.

- O último pagamento é o do mês anterior ao do 7º aniversário.
- No mês da inscrição, é proporcional aos dias a partir do requerimento.
- Não acumula com benefício semelhante recebido pelo cônjuge em outro órgão público.
- Pergunte a UF, com o DF já selecionado: a norma fala em média regional, sem dizer se vale a lotação ou a residência. **[dedução]**

| UF | Valor |
|---|---:|
| DF | 1.364,92 |
| MG, RJ, SP | 1.284,50 |
| PR, RS, SC | 1.175,22 |
| BA, CE, ES, GO, MS, MT | 1.065,94 |
| Demais | 956,67 |

## Pró-Saúde de 2026

| Idade | Titular | Pais não dependentes |
|---|---:|---:|
| até 18 | 332,00 | 2.705,70 |
| 19 a 23 | 365,20 | 2.976,27 |
| 24 a 28 | 398,40 | 3.246,84 |
| 29 a 33 | 431,60 | 3.517,40 |
| 34 a 38 | 498,00 | 4.058,54 |
| 39 a 43 | 564,40 | 4.599,68 |
| 44 a 48 | 630,80 | 5.140,82 |
| 49 a 53 | 697,20 | 5.681,96 |
| 54 a 58 | 763,60 | 6.223,10 |
| 59 ou mais | 830,00 | 6.764,24 |

Outros beneficiários, pela faixa de idade de cada um:

- Cônjuge, filhos menores de 21 anos, filhos estudantes menores de 25 e filhos inválidos: metade do valor do titular.
- Ex-cônjuge: o dobro.
- Pais dependentes e irmão inválido: o triplo.
- Demais filhos de 21 anos até completar 33, desde maio de 2026: 849,78 (21 a 23 anos), 898,27 (24 a 28) e 941,23 (29 anos em diante). Ao completar 33 anos, o filho deixa de ser dependente, salvo invalidez.

Coparticipação de 25%, até R$ 1.536,00 por mês **por núcleo familiar**. Instituições de notória especialização: 30%, com limite próprio de R$ 1.536,00. Os dois limites se somam: até R$ 3.072,00 por mês.

## Outros descontos

- **Sindilegis:** 0,9% da base, entre R$ 114,69 e R$ 218,95, limites válidos desde abril de 2026. Base: remuneração depois do corte + abono de permanência − PSSS − LegisPrev básica − IR do mês − uma segunda parcela, que ignora o terço de férias, as horas e o desconto das faltas:
  - com função: o IR de novo;
  - sem função: o que o IR aumentaria se o PSSS não fosse dedutível.

  Terço, atrasados e o IR dos atrasados ficam fora da base. O IR do terço é descontado uma vez, dentro do IR do mês. Efeito das horas e faltas: [regra](#horas-e-faltas). A base vem de recálculo, sem norma, e pode não valer para todos os regimes de previdência. Mostre como estimativa ([dúvidas](../pesquisa/normativos-da-folha.md#dúvidas-em-aberto)).
- **Consignações facultativas:** até 35% da remuneração, **já incluídos** 5% reservados ao cartão. Somadas às compulsórias, até 70% da remuneração. Auxílios, terço de férias e 13º ficam fora da base, e a coparticipação do Pró-Saúde, fora do limite. Prazo: empréstimo em até 120 meses, exceto financiamento de imóvel residencial; parcelamento de dívida do cartão em até 48.
- **Pensão alimentícia:** a pessoa informa um valor fixo ou um percentual. O percentual incide sobre `remuneração depois do corte + abono de permanência + terço de férias − PSSS − IR calculado sem a pensão`, e também sobre o 13º. Horas e faltas alteram a base ([regra](#horas-e-faltas)). O valor fixo não se repete no 13º. O IR final deduz a pensão. **[dedução]** A decisão judicial prevalece: avise a pessoa disso.

## Depois de 2026

O cálculo vai até 2030 ou, se for depois, até o primeiro ano inteiro no padrão 10. Depois de 2030, nenhum reajuste de vencimentos e funções é suposto; as correções pela inflação continuam todo ano.

Sem norma publicada, repita os últimos valores publicados de todos os parâmetros, inclusive vencimentos e funções, com status **projetado**. O que ainda não é norma começa desligado no "E se…?": o PL 6.339/2026, até a sanção, o aumento do teto constitucional e as correções pela inflação.

O aumento do teto constitucional é um percentual de 1% a 20%, aplicado em janeiro **[dedução]** de cada ano escolhido, de 1 a 4 anos, a partir de 2027. Acumula ano a ano, com arredondamento ao centavo a cada vez. Vale em toda regra que cita o teto constitucional, inclusive 13º e LegisPrev. Depois do último ano escolhido, o teto fica no valor alcançado.

As correções repetem a inflação dos últimos 12 meses a cada ano desde 2027 **[dedução]**, com arredondamento ao centavo a cada vez: INPC na previdência e IPCA no imposto, em janeiro, e IPCA no auxílio-alimentação, em março. Inflação negativa conta como zero **[dedução]**.

- **Teto do RGPS e faixas do PSSS:** na norma, o índice é o INPC. O simulador corrige todas as faixas; a primeira, na prática, segue o salário mínimo **[dedução]**.
- **Imposto de renda:** o [PL 2924/2026](https://www25.senado.leg.br/web/atividade/materias/-/materia/174472) corrige pelo IPCA os limites das faixas acima da isenta, desde o ano-calendário de 2027, e recalcula as parcelas a deduzir. A faixa isenta, a dedução por dependente, o desconto simplificado e o redutor não mudam. Cada parcela a deduzir soma, para todos os limites abaixo da faixa, `aumento do limite × diferença entre as alíquotas dos dois lados dele` **[dedução]**.
- **Auxílio-alimentação:** não encontramos norma que fixe índice ou data de reajuste. O IPCA e o mês de março são suposição aprovada pelo mantenedor: o valor atual vale desde 01/03/2026. Continua fora do imposto de renda.

## Arredondamento

Valores em centavos inteiros e percentuais em frações inteiras. O modo é escolhido por rubrica: PSSS como descrito em [PSSS de 2026](#psss-de-2026); as demais, uma vez por rubrica, com meio centavo para cima (suposição). Diferença de R$ 0,01 em relação à folha pode ocorrer.

## Exemplos fictícios

Tributos e tabelas de 2026, GDAE de 40%, AE de 15%, previdência limitada ao teto do RGPS, sem plano de saúde nem outros descontos.

| | Analista, padrão 5 | Técnico, padrão 8, FC-2, LegisPrev 8,5% com FC, 1 dependente |
|---|---:|---:|
| Vencimento | 16.074,75 | 13.366,78 |
| GDAE | 7.636,71 | 6.185,73 |
| GAL | 11.895,32 | 9.891,42 |
| AE | 2.863,77 | 2.319,65 |
| VPI | 59,87 | 59,87 |
| FC | – | 6.944,01 |
| **Remuneração** | **38.530,42** | **38.767,46** |
| Auxílio-alimentação | 1.860,44 | 1.860,44 |
| PSSS | −988,07 | −988,07 |
| LegisPrev | – | −2.574,81 |
| Base do IR | 37.542,35 | 35.014,99 |
| IR | −9.415,42 | −8.720,39 |
| **Líquido** | **29.987,37** | **28.344,63** |

## Privacidade

As respostas ficam só na aba e no endereço dela, que leva todas elas ([regras do link](arquitetura.md#links-compartilháveis)).
