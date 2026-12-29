import { mesAnterior, primeiroDia, somarAnos, type Competencia } from './datas'
import type { Centavos } from './dinheiro'
import { valorDe } from './folha'
import { calcularMes } from './mes'
import type { Cenario, Folha, Situacao } from './tipos'
import { PRIMEIRA_COMPETENCIA } from './vigencia'

/** Primeiro mês do ano em que as férias podem começar, ou null se nenhum. Exigem 12 meses de exercício. */
export function primeiroMesDeFerias(s: Situacao, ano: number): number | null {
  if (s.exercicio === null) return 1
  const direito = somarAnos(s.exercicio, 1)
  for (let mes = 1; mes <= 12; mes++) if (direito <= primeiroDia({ ano, mes })) return mes
  return null
}

export interface AdicionalDeFerias {
  readonly pagamento: Competencia
  /** Folha do mês do pagamento, já com o terço. */
  readonly folha: Folha
  readonly bruto: Centavos
  /** Quanto o adicional acrescenta ao líquido do mês. */
  readonly liquido: Centavos
}

/** Sem o mês de início, usa os valores de dezembro. Null quando não há direito ou regras para o mês do pagamento. */
export function calcularFerias(
  s: Situacao,
  ano: number,
  mesDeInicio: number | null,
  cenario: Cenario,
): AdicionalDeFerias | null {
  const primeiro = primeiroMesDeFerias(s, ano)
  if (primeiro === null || (mesDeInicio !== null && mesDeInicio < primeiro)) return null
  const pagamento = mesDeInicio === null ? { ano, mes: 12 } : mesAnterior({ ano, mes: mesDeInicio })
  if (primeiroDia(pagamento) < primeiroDia(PRIMEIRA_COMPETENCIA)) return null
  const folha = calcularMes(s, pagamento, cenario, { comTercoDeFerias: true })
  return {
    pagamento,
    folha,
    bruto: valorDe(folha, 'terco-de-ferias'),
    liquido: folha.liquido - calcularMes(s, pagamento, cenario).liquido,
  }
}
