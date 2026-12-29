import type { ImpostoDeRenda, Previdencia } from '../parametros/index'
import { aplicar, dividir, naoNegativo, type Centavos, type Fracao } from './dinheiro'

/** PSSS progressivo: parcela a deduzir arredondada por faixa e contribuição truncada. */
export function psss(base: Centavos, { faixas }: Previdencia): Centavos {
  let deduzir = 0
  for (const [i, faixa] of faixas.entries()) {
    if (faixa.ate === null || base <= faixa.ate) return dividir(base * faixa.milesimos - deduzir * 1000, 1000, 'truncar')
    const proxima = faixas[i + 1]
    if (proxima) deduzir += aplicar(faixa.ate, [proxima.milesimos - faixa.milesimos, 1000])
  }
  throw new RangeError('A tabela do PSSS não tem faixa aberta.')
}

export const legisPrev = (base: Centavos, aliquota: Fracao, teto: Centavos, { tetoRgps }: Previdencia): Centavos =>
  aplicar(naoNegativo(Math.min(base, teto) - tetoRgps), aliquota)

/** `renda` é o valor antes das deduções, que define o redutor. */
export function imposto(base: Centavos, renda: Centavos, tabela: ImpostoDeRenda): Centavos {
  const faixa = tabela.faixas.find((f) => f.ate === null || base <= f.ate)
  if (!faixa) throw new RangeError('A tabela do imposto não tem faixa aberta.')
  const bruto = naoNegativo(aplicar(base, [faixa.milesimos, 1000]) - faixa.deduzir)
  const { integralAte, parcialAte, maximo, constante, fator } = tabela.redutor
  const redutor =
    renda <= integralAte ? maximo : renda <= parcialAte ? naoNegativo(constante - aplicar(renda, fator)) : 0
  return bruto - Math.min(bruto, redutor)
}

export interface Tributacao {
  readonly baseDoImposto: Centavos
  readonly deducoes: Centavos
  readonly imposto: Centavos
  readonly pensao: Centavos
}

/** Imposto e pensão, que dependem um do outro: a pensão percentual usa o imposto calculado sem ela. */
export function tributar(dados: {
  readonly renda: Centavos
  readonly psss: Centavos
  readonly previdenciaComplementar: Centavos
  readonly dependentes: number
  readonly pensao: Centavos | Fracao
  readonly tabela: ImpostoDeRenda
}): Tributacao {
  const { renda, tabela } = dados
  const calcular = (pensao: Centavos) => {
    const deducoes = Math.max(
      dados.psss + dados.previdenciaComplementar + pensao + dados.dependentes * tabela.porDependente,
      tabela.descontoSimplificado,
    )
    const baseDoImposto = naoNegativo(renda - deducoes)
    return { baseDoImposto, deducoes, imposto: imposto(baseDoImposto, renda, tabela), pensao }
  }
  if (typeof dados.pensao === 'number') return calcular(dados.pensao)
  return calcular(aplicar(naoNegativo(renda - dados.psss - calcular(0).imposto), dados.pensao))
}
