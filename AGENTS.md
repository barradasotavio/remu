# remu

Simulador de remuneração dos servidores efetivos da Câmara dos Deputados.

O repositório é público: código, testes, documentos, commits, issues e PRs usam só exemplos fictícios. Dados pessoais e valores de contracheques reais ficam fora.

Código, documentação e commits em português, exceto os nomes de tokens e utilitários de estilo, em inglês. Commits em Conventional Commits, sem linha de coautoria do agente.

## Documentação

- Cálculo, tabela ou parâmetro da folha: `docs/contratos/regras-da-folha.md`. Fonte ou dúvida sobre uma regra: `docs/pesquisa/normativos-da-folha.md`. Competência anterior a julho de 2026: `docs/pesquisa/historico-da-folha.md`.
- Código, dependência, gate, deploy ou processo de um fluxo de UX novo: `docs/contratos/arquitetura.md`.
- Aparência, classe do Tailwind ou peça de interface: `docs/contratos/arquitetura.md#estilo`.
- Tela, pergunta ou texto da interface: `docs/contratos/telas.md`. O porquê e o que falta decidir: `docs/pesquisa/entrada-de-dados.md`.
- Antes de um commit: `pnpm check`.
- Todo texto de referência que você criar ou alterar (documentação, skill, instrução para agentes, comentário em código) passa, antes do commit, pela revisão de um agente que não o escreveu, com a skill `writing-for-agents`. A revisão termina quando cada apontamento foi aplicado ou recusado com motivo.

## Agent skills

### Issue tracker

Issues e specs vivem no GitHub Issues de `barradasotavio/remu`. Veja `docs/agents/issue-tracker.md`.

### Triage labels

Cinco rótulos com os nomes padrão das skills, usados mesmo sem a skill `triage` instalada. Veja `docs/agents/triage-labels.md`.

### Domain docs

Contexto único: `GLOSSARY.md` na raiz e ADRs em `docs/adr/`. Veja `docs/agents/domain.md`.
