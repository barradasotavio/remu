import type { Titulo } from '../parametros/index'
import type { Centavos, Fracao } from './dinheiro'
import type { Competencia, Data } from './datas'

export type Cargo = 'analista' | 'tecnico'
/** 0 é sem função. */
export type NivelFuncao = 0 | 1 | 2 | 3 | 4 | 5 | 6

export type Parentesco = 'filho' | 'conjuge' | 'pais' | 'ex-conjuge' | 'irmao-invalido'

export interface Pessoa {
  readonly parentesco: Parentesco
  readonly nascimento: Competencia
  readonly estuda: boolean
  readonly invalidez: boolean
  readonly dependeFinanceiramente: boolean
  /** O que a pessoa ligou. O motor ainda confere se a idade permite. */
  readonly preEscolar: boolean
  readonly impostoDeRenda: boolean
  readonly proSaude: boolean
}

export type Pensao =
  | { readonly tipo: 'fixa'; readonly valor: Centavos }
  | { readonly tipo: 'percentual'; readonly fracao: Fracao }

/** Padrão e a data em que a pessoa chegou a ele, ou null se ela não sabe. */
export interface Padrao {
  readonly padrao: number
  readonly desde: Data | null
}

export interface Situacao {
  readonly cargo: Cargo
  readonly exercicio: Data | null
  readonly progressao: Padrao
  /** Sem `inicio`, vale em todo o período calculado. */
  readonly funcao: { readonly nivel: NivelFuncao; readonly inicio: Data | null }
  readonly titulos: readonly { readonly titulo: Titulo; readonly inicio: Data | null }[]
  /** Consultor Legislativo em exercício na Câmara e fora de cargo em comissão. */
  readonly consultorComAcrescimo: boolean
  readonly limitadoAoRgps: boolean
  readonly legisPrev: { readonly aliquota: Fracao; readonly comFuncao: boolean } | null
  readonly legisPrevFacultativa: Centavos
  readonly abonoDePermanencia: boolean
  readonly vantagensPessoais: Centavos
  readonly familia: readonly Pessoa[]
  readonly uf: string
  readonly proSaude: { readonly nascimento: Competencia; readonly coparticipacao: Centavos } | null
  readonly sindilegis: boolean
  readonly pensao: Pensao | null
  readonly consignados: Centavos
  readonly associacoes: Centavos
  readonly outrosDescontos: Centavos
}

/** Premissas do "E se…?". Mestrado e função valem a partir de 1º de janeiro de 2027. */
export interface Cenario {
  /** Data de publicação da lei do PL 6.339/2026, ou null enquanto não há sanção. */
  readonly publicacaoDoPl: Data | null
  readonly indiceAnual: Fracao | null
  readonly mestrado: boolean
  readonly funcao: NivelFuncao | null
}

export const SEM_MUDANCAS: Cenario = { publicacaoDoPl: null, indiceAnual: null, mestrado: false, funcao: null }

export type Codigo =
  | 'vencimento'
  | 'gdae'
  | 'gal'
  | 'gal-consultor'
  | 'especializacao'
  | 'vpi'
  | 'vantagens-pessoais'
  | 'funcao'
  | 'abono-de-permanencia'
  | 'terco-de-ferias'
  | 'decimo-terceiro'
  | 'auxilio-alimentacao'
  | 'pre-escolar'
  | 'corte-do-teto'
  | 'psss'
  | 'legisprev'
  | 'legisprev-facultativa'
  | 'imposto-de-renda'
  | 'pensao'
  | 'pro-saude'
  | 'coparticipacao'
  | 'sindilegis'
  | 'consignados'
  | 'associacoes'
  | 'outros-descontos'

export interface Rubrica {
  readonly codigo: Codigo
  readonly tipo: 'credito' | 'desconto'
  readonly valor: Centavos
  /** Valores usados na conta: centavos, quantidades ou milésimos. Em mês com mudança, os do último dia. */
  readonly memoria: Readonly<Record<string, number>>
}

export interface Folha {
  /** Só rubricas com valor diferente de zero. */
  readonly rubricas: readonly Rubrica[]
  readonly creditos: Centavos
  readonly descontos: Centavos
  readonly liquido: Centavos
}
