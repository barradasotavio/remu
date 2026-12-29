import { reais } from '../comum/formato'
import type { Centavos } from '../motor/index'
import type { EscolhasDoCenario } from '../respostas/modelo'

export const diferencaEmReais = (c: Centavos): string => (c > 0 ? '+' : '') + reais(c)

/** O que está ligado no "E se…?": o nome da única mudança ou quantas são. Null sem nenhuma. */
export function nomeDasMudancas({ pl, teto, inflacao }: EscolhasDoCenario): string | null {
  const mudancas = [
    pl && 'o reajuste',
    teto.ligado && 'o teto constitucional maior',
    inflacao.inss && 'o teto do INSS corrigido',
    inflacao.imposto && 'o imposto corrigido',
  ].filter((x) => x !== false)
  const [unica] = mudancas
  if (unica === undefined) return null
  return mudancas.length === 1 ? unica : `${mudancas.length} mudanças`
}

/** Em que o líquido do mês se apoia e quanto o "E se…?" muda nele. */
export function fraseDoMes(ano: number, cenario: EscolhasDoCenario, diferenca: Centavos): string {
  const mudancas = nomeDasMudancas(cenario)
  if (ano === 2026 || mudancas === null) return 'Com as regras de hoje'
  return `${diferenca === 0 ? 'Igual' : diferencaEmReais(diferenca)} com ${mudancas}`
}
