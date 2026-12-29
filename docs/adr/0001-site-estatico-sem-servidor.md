# Site estático, sem servidor

O remu é um site estático no GitHub Pages, sem conta nem servidor próprio. O simulador lida com salário e dependentes, e assim nenhum desses dados é enviado a um servidor do projeto: eles ficam na aba e no endereço dela, e só saem quando a pessoa passa o link adiante ou o navegador sincroniza o histórico.

## Consequências

- Sem conta, guardar os dados ou levá-los a outro aparelho exige guardar o link.
- As rotas usam hash, porque o GitHub Pages responde 404 ao recarregar uma rota comum.
- O estado compartilhado viaja no link, depois do `#`, trecho que o navegador não envia ao servidor.
- As tabelas legais são publicadas com o site; atualizá-las exige um novo deploy. A exceção é a inflação, que o navegador busca no IBGE sem enviar dados da pessoa ([detalhes](../contratos/arquitetura.md#inflação)).
