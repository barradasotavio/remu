# Site estático, sem servidor

O remu é um site estático no GitHub Pages, sem conta nem servidor próprio. O simulador lida com salário e dependentes, e assim nenhum desses dados é enviado a um servidor do projeto: eles ficam no navegador e só saem quando a pessoa exporta um arquivo ou compartilha um link, que não leva dependentes.

## Consequências

- Não há sincronização entre aparelhos; a pessoa leva os dados exportando e importando um arquivo.
- As rotas usam hash, porque o GitHub Pages responde 404 ao recarregar uma rota comum.
- O estado compartilhado viaja no link, depois do `#`, trecho que o navegador não envia ao servidor.
- As tabelas legais são publicadas com o site; atualizá-las exige um novo deploy.
