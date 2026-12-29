import { parametros } from '../parametros/index'
import { mesesEntre, primeiroDia, type Competencia } from './datas'
import { aplicar, somar, type Centavos } from './dinheiro'
import type { Cenario, Pessoa, Situacao } from './tipos'
import { valorEm } from './vigencia'

/** Idade em anos completos. O mês do aniversário já conta com a idade nova. Negativa antes de nascer. */
export const idadeEm = (nascimento: Competencia, c: Competencia): number =>
  Math.floor(mesesEntre(nascimento, c) / 12)

const nascida = (p: Pessoa, c: Competencia) => mesesEntre(p.nascimento, c) >= 0

export const podeNoPreEscolar = (p: Pessoa, c: Competencia): boolean =>
  p.parentesco === 'filho' && nascida(p, c) && idadeEm(p.nascimento, c) < 7

export function podeNoImposto(p: Pessoa, c: Competencia): boolean {
  if (!nascida(p, c) || p.parentesco === 'ex-conjuge') return false
  if (p.parentesco !== 'filho' || p.invalidez) return true
  return idadeEm(p.nascimento, c) < (p.estuda ? 25 : 22)
}

function porIdade(dimensao: string, idade: number, c: Competencia, cenario: Cenario): Centavos {
  const faixas = valorEm(parametros.proSaude, primeiroDia(c), cenario, dimensao)
  return faixas.find((f) => f.ate === null || idade <= f.ate)?.valor ?? 0
}

/** Mensalidade do Pró-Saúde de uma pessoa. Zero para quem já não pode ser dependente. */
export function mensalidade(p: Pessoa, c: Competencia, cenario: Cenario): Centavos {
  if (!nascida(p, c)) return 0
  const idade = idadeEm(p.nascimento, c)
  const titular = porIdade('titular', idade, c, cenario)
  switch (p.parentesco) {
    case 'conjuge':
      return aplicar(titular, [1, 2])
    case 'filho':
      return p.invalidez || idade < (p.estuda ? 25 : 21)
        ? aplicar(titular, [1, 2])
        : porIdade('filho-nao-estudante', idade, c, cenario)
    case 'ex-conjuge':
      return titular * 2
    case 'irmao-invalido':
      return titular * 3
    case 'pais':
      return p.dependeFinanceiramente ? titular * 3 : porIdade('pais-nao-dependentes', idade, c, cenario)
  }
}

/** Falso para quem não paga mensalidade: ainda não nasceu ou perdeu a condição de dependente. */
export const podeNoProSaude = (p: Pessoa, c: Competencia, cenario: Cenario): boolean => mensalidade(p, c, cenario) > 0

export interface Familia {
  readonly dependentesNoImposto: number
  readonly criancasNoPreEscolar: number
  readonly preEscolar: Centavos
  readonly proSaude: Centavos
  readonly coparticipacao: Centavos
}

export function familiaNoMes(s: Situacao, c: Competencia, cenario: Cenario): Familia {
  const criancas = s.familia.filter((p) => p.preEscolar && podeNoPreEscolar(p, c)).length
  const porCrianca = valorEm(parametros.preEscolar, primeiroDia(c), cenario)[s.uf]
  if (porCrianca === undefined) throw new RangeError(`UF inexistente: ${s.uf}`)
  return {
    dependentesNoImposto: s.familia.filter((p) => p.impostoDeRenda && podeNoImposto(p, c)).length,
    criancasNoPreEscolar: criancas,
    preEscolar: criancas * porCrianca,
    proSaude: s.proSaude
      ? porIdade('titular', idadeEm(s.proSaude.nascimento, c), c, cenario) +
        somar(s.familia.filter((p) => p.proSaude).map((p) => mensalidade(p, c, cenario)))
      : 0,
    coparticipacao: s.proSaude
      ? Math.min(s.proSaude.coparticipacao, valorEm(parametros.coparticipacao, primeiroDia(c), cenario))
      : 0,
  }
}
