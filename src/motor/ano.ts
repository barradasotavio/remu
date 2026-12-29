import type { Centavos } from './dinheiro'
import { somar } from './dinheiro'
import { calcularDecimoTerceiro } from './decimo-terceiro'
import { calcularFerias } from './ferias'
import { calcularMes } from './mes'
import { padraoEm } from './progressao'
import { criarData, ultimoDia } from './datas'
import type { Cenario, Folha, Situacao } from './tipos'

export interface MesDoAno {
  readonly mes: number
  readonly folha: Folha
  readonly decimoTerceiro: Centavos
  readonly ferias: Centavos
  readonly recebido: Centavos
  readonly padrao: number
  readonly mudouDePadrao: boolean
}

/** O que entra em cada mês de 2027 em diante, com 13º e férias. O mês das férias vale para todos os anos. */
export function calcularAno(
  s: Situacao,
  ano: number,
  mesDasFerias: number | null,
  cenario: Cenario,
): { readonly meses: readonly MesDoAno[]; readonly total: Centavos } {
  const { parcelas } = calcularDecimoTerceiro(s, ano, cenario)
  if (!parcelas) throw new RangeError(`Sem regras para todos os meses de ${ano}`)
  // Férias em janeiro são pagas em dezembro do ano anterior.
  const ferias =
    mesDasFerias === null
      ? []
      : [ano, ano + 1].flatMap((a) => calcularFerias(s, a, mesDasFerias, cenario) ?? []).filter((f) => f.pagamento.ano === ano)
  const meses = Array.from({ length: 12 }, (_, i): MesDoAno => {
    const mes = i + 1
    const folha = calcularMes(s, { ano, mes }, cenario)
    const decimoTerceiro =
      (mes === parcelas.mes ? parcelas.adiantamento.liquido : 0) + (mes === 12 ? parcelas.dezembro : 0)
    const adicional = somar(ferias.filter((f) => f.pagamento.mes === mes).map((f) => f.liquido))
    const padrao = padraoEm(s.progressao, ultimoDia({ ano, mes })).atual
    const anterior = padraoEm(s.progressao, mes === 1 ? criarData(ano - 1, 12, 31) : ultimoDia({ ano, mes: mes - 1 })).atual
    return {
      mes,
      folha,
      decimoTerceiro,
      ferias: adicional,
      recebido: folha.liquido + decimoTerceiro + adicional,
      padrao,
      mudouDePadrao: padrao !== anterior,
    }
  })
  return { meses, total: somar(meses.map((m) => m.recebido)) }
}
