# Arquitetura

Stack, organização do código e gates do remu. Confirmada pelo mantenedor em 28/12/2026.

## Stack

| Tema | Escolha | Condição |
|---|---|---|
| Interface | React com React Compiler, TypeScript estrito, Vite | Violação das regras do Compiler no lint é erro |
| Publicação | GitHub Pages por GitHub Actions, em `barradasotavio.github.io/remu` | Só arquivos estáticos; `base` é `/remu/` |
| Rotas | React Router com hash | O motivo está no [ADR 0001](../adr/0001-site-estatico-sem-servidor.md) |
| Componentes | Base UI com peças próprias em `src/pecas/`, Tailwind, ícones Phosphor | Celular primeiro |
| Gráficos | HTML e CSS próprios | Todo gráfico tem uma tabela equivalente. Barras simples não justificam uma biblioteca, que atrasava a entrada do gráfico |
| Estado | Zustand em memória, copiado no endereço | Sem armazenamento do navegador; cada aba tem o seu estado |
| Validação | Valibot | Valida parâmetros, endereços e a resposta do IBGE |
| Pacotes | pnpm, pacote único | – |
| Testes | Vitest, fast-check, Playwright e axe | – |

Nas respostas, função e títulos têm data de início opcional; sem ela, valem em todo o período calculado. Assim, o passado pode perguntar "desde quando" sem converter os links já enviados.

O uso offline (PWA) fica para depois da primeira versão, para ninguém calcular com tabelas antigas em cache.

## Organização

- `src/motor/`: cálculo puro.
- `src/parametros/`: tabelas legais.
- `src/perguntas/`, `src/resultado/`, `src/compartilhar/`: telas.
- `src/respostas/`: estado da aba e a ponte com o motor.
- `src/pecas/` e `src/comum/`: o que as telas dividem.
- `docs/contratos/`: regra em vigor. `docs/pesquisa/`: o porquê, com fontes. `docs/adr/`: decisões difíceis de reverter.

## Motor

As regras de cálculo, inclusive a representação de valores e o [arredondamento](regras-da-folha.md#arredondamento), estão em [regras da folha](regras-da-folha.md). O código segue estas:

- Funções puras: recebem situação, competência ou ano, e cenário e devolvem cada rubrica com a memória de cálculo. O lint impede importar React ou interface.
- Cada regra de cálculo tem vigência, como os valores: o motor escolhe a fórmula pela competência. A primeira versão traz só as regras atuais e futuras, e o [passado](../pesquisa/historico-da-folha.md) entra como regras novas, sem alterar as existentes.
- Uma única função arredonda e recebe o modo (truncar ou arredondar). Cada rubrica declara o modo de cada etapa em que arredonda.
- Os testes exigem o valor exato em centavos. A diferença de R$ 0,01 citada nas regras da folha só é tolerada na conferência com contracheques reais, feita fora do repositório.

## Parâmetros

- Um JSON por tema, com vigência, fonte e status: `vigente`, `projetado` ou `pendente de sanção`.
- O início da vigência é uma data fixa ou a referência a um evento do cenário, como a publicação do PL 6.339/2026.
- O tema pode ter dimensões próprias, como UF, faixa etária ou tipo de dependente.
- Valor novo entra como nova entrada, e a anterior permanece.
- O `pnpm check` reprova entrada sem fonte (norma, planilha de origem ou dedução) e vigências sobrepostas entre entradas de mesmo tema, dimensão e status.

## Cenários

Um cenário é uma base comum mais premissas que a pessoa escolhe no "E se…?", sem copiar tabelas. As opções e a linha do tempo estão em [Telas](telas.md#resultado).

## Inflação

O site busca no IBGE o INPC e o IPCA acumulados em 12 meses, uma vez por abertura ([`inflacao.ts`](../../src/comum/inflacao.ts)). O pedido não leva dados da pessoa. Até a resposta chegar, e quando ela falha ou vem em outro formato, valem os índices guardados no código: atualize-os ao mexer nos parâmetros.

O índice fica fora do link, por não ser escolha da pessoa: o mesmo endereço pode mostrar outro valor depois que o IBGE publica um mês novo.

## Links compartilháveis

O endereço da página é o link: a partir do primeiro resultado, muda a cada resposta e leva tudo o que a pessoa respondeu e escolheu, inclusive família, datas e descontos, por decisão do mantenedor. Serve para recarregar, continuar depois ou em outro aparelho e mostrar o cenário a alguém.

- O conteúdo vai depois do `#`, que o navegador não envia ao servidor. Quem recebe o link consegue ler tudo, e a folha de compartilhar avisa isso. Ele também fica no histórico do navegador, que pode ser sincronizado entre aparelhos.
- Só vai o que difere do valor inicial, em JSON codificado. Mudar um valor inicial, a ordem da fila ou um campo do modelo muda o sentido dos links já enviados: crie outra versão (`v`) e mantenha a leitura da anterior. A exceção é a versão 1, que não é lida.
- A troca do endereço não cria entrada no histórico. Ao voltar para uma entrada antiga, valem as respostas da aba, não as daquela entrada.
- Um link válido substitui sem perguntar o que houver naquela aba. Um inválido mostra um aviso e mantém as respostas. As outras abas não mudam.
- Recarregar volta à mesma pergunta ou folha, na primeira etapa. Perdem-se a resposta ainda não salva e, antes do primeiro resultado, todas. O navegador pede confirmação antes; no iPhone, ele pode não pedir.

## Pesquisa de UX

Cada fluxo passa por pesquisa, hipóteses, protótipo com dados fictícios, veredito do mantenedor e contrato. O veredito fica na issue; o contrato guarda só a regra atual.

## Gates

| Comando | Quando | O que roda | Meta |
|---|---|---|---|
| `pnpm check` | Antes do commit | Lint, tipos e testes, incluindo parâmetros e privacidade | 20 s |
| `pnpm check:full` | No CI, em PRs e na `main`; o push na `main` só publica se ele passar | Tudo acima, fallow, build e poucas jornadas no Chrome com axe | 2 min |

- Os tempos são metas, não medições.
- O gate só verifica, sem corrigir.
- A checagem de privacidade barra planilhas, PDFs e CPFs no repositório.
- Cada regra é testada na camada mais baixa que a cobre. Além dos checks listados aqui, um novo só entra depois que a regra for quebrada uma vez.
- Cada comando roda todos os seus testes, sem selecionar pelo que mudou, enquanto o `pnpm check` couber na meta.
