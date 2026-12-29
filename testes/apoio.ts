import { SEM_MUDANCAS, valorDe, type Cenario, type Codigo, type Folha, type Pessoa, type Situacao } from '../src/motor/index'

/** Analista fictício do exemplo do contrato: padrão 5, sem descontos opcionais. */
export const analista = (mudancas: Partial<Situacao> = {}): Situacao => ({
  cargo: 'analista',
  exercicio: '2022-06-20',
  progressao: { padrao: 5, desde: '2026-06-20' },
  funcao: { nivel: 0, inicio: null },
  titulos: [],
  consultorComAcrescimo: false,
  limitadoAoRgps: true,
  legisPrev: null,
  legisPrevFacultativa: 0,
  abonoDePermanencia: false,
  vantagensPessoais: 0,
  familia: [],
  uf: 'DF',
  proSaude: null,
  sindilegis: false,
  pensao: null,
  consignados: 0,
  associacoes: 0,
  outrosDescontos: 0,
  ...mudancas,
})

export const pessoa = (parentesco: Pessoa['parentesco'], ano: number, mes: number, mudancas: Partial<Pessoa> = {}): Pessoa => ({
  parentesco,
  nascimento: { ano, mes },
  estuda: false,
  invalidez: false,
  dependeFinanceiramente: false,
  preEscolar: true,
  impostoDeRenda: true,
  proSaude: true,
  ...mudancas,
})

/** Técnico fictício do exemplo do contrato: padrão 8, FC-2, LegisPrev de 8,5% com FC e 1 dependente. */
export const tecnico = (mudancas: Partial<Situacao> = {}): Situacao =>
  analista({
    cargo: 'tecnico',
    exercicio: '2019-03-11',
    progressao: { padrao: 8, desde: '2026-03-11' },
    funcao: { nivel: 2, inicio: null },
    titulos: [{ titulo: 'graduacao1', inicio: null }],
    legisPrev: { aliquota: [85, 1000], comFuncao: true },
    familia: [pessoa('filho', 2016, 4, { preEscolar: false })],
    ...mudancas,
  })

export const cenario = (mudancas: Partial<Cenario> = {}): Cenario => ({ ...SEM_MUDANCAS, ...mudancas })

export const valores = (folha: Folha): Partial<Record<Codigo, number>> =>
  Object.fromEntries(folha.rubricas.map((r) => [r.codigo, valorDe(folha, r.codigo)]))
