# Arquitetura

Stack, organização do código e gates do remu. Confirmada pelo mantenedor em 28/12/2026.

## Stack

| Tema | Escolha | Condição |
|---|---|---|
| Interface | React com React Compiler, TypeScript estrito, Vite | Violação das regras do Compiler no lint é erro |
| Publicação | GitHub Pages por GitHub Actions, em `barradasotavio.github.io/remu` | Só arquivos estáticos; `base` é `/remu/` |
| Rotas | React Router com hash | O motivo está no [ADR 0001](../adr/0001-site-estatico-sem-servidor.md) |
| Componentes | Base UI com peças próprias em `src/pecas/`, Tailwind, ícones Phosphor | Celular primeiro |
| Gráficos | Recharts | Todo gráfico tem uma tabela equivalente |
| Estado | Zustand com `localStorage` | A pessoa pode exportar, importar e apagar tudo |
| Validação | Valibot | Valida parâmetros, dados salvos ou importados e links |
| Pacotes | pnpm, pacote único | – |
| Testes | Vitest, fast-check, Playwright e axe | – |

Nos dados salvos, função e títulos têm data de início opcional; sem ela, valem em todo o período calculado. Assim, o passado pode perguntar "desde quando" sem converter o que já foi salvo.

O uso offline (PWA) fica para depois da primeira versão, para ninguém calcular com tabelas antigas em cache.

## Organização

- `src/motor/`: cálculo puro.
- `src/parametros/`: tabelas legais.
- `src/perguntas/`, `src/resultado/`, `src/compartilhar/`: telas.
- `src/respostas/`: dados salvos e a ponte com o motor.
- `src/pecas/` e `src/comum/`: o que as telas dividem.
- `docs/contratos/`: regra em vigor. `docs/pesquisa/`: o porquê, com fontes. `docs/adr/`: decisões difíceis de reverter.

## Motor

As regras de cálculo, inclusive a representação de valores e o [arredondamento](regras-da-folha.md#arredondamento), estão em [regras da folha](regras-da-folha.md). O código segue estas:

- Funções puras: recebem situação, competência, mês de pagamento e cenário e devolvem cada rubrica com a memória de cálculo. O lint impede importar React ou interface.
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

## Links compartilháveis

O link leva só o ano na tela, cargo, padrão, função, percentuais e premissas, sempre depois do `#`. Data de exercício, dependentes, idades, pensões (inclusive o percentual), consignações e saúde ficam fora, assim como qualquer outro dado. A pessoa vê uma prévia do conteúdo antes de copiar, porque quem recebe o link consegue lê-lo.

O padrão do link é o que a tela mostra no ano escolhido, para não revelar a data da progressão. O adicional de especialização vai somado, sem os títulos. A página recebida supõe previdência limitada ao teto do RGPS, avisa disso e não altera as respostas salvas de quem a abre.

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
