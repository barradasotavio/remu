import type { EscolhasDoCenario } from '../respostas/modelo'

/** Em que o líquido do ano se apoia. Vazia para o ano com norma publicada. */
export function fraseDoAno(ano: number, { pl, indice }: EscolhasDoCenario): string {
  if (ano === 2026) return ''
  if (pl) return `Se o reajuste for sancionado${indice > 0 ? `, com ${indice}% ao ano no restante` : ''}`
  return indice > 0 ? `Com reajuste de ${indice}% ao ano` : 'Com as regras de 2026'
}
