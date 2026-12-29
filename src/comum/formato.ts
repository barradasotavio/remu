import { lerData, type Competencia, type Data } from '../motor/datas'
import type { Centavos } from '../motor/index'

export const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'] as const

export const nomeDoMes = (mes: number): string => MESES[mes - 1] ?? ''
export const maiuscula = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1)
export const mesEAno = ({ ano, mes }: Competencia): string => `${nomeDoMes(mes)} de ${ano}`
/** "fev/27", para o gráfico. */
export const mesCurto = ({ ano, mes }: Competencia): string => `${nomeDoMes(mes).slice(0, 3)}/${String(ano).slice(2)}`
/** "12 de janeiro de 2027". */
export const dataPorExtenso = (d: Data): string => { const { dia, ...c } = lerData(d); return `${dia === 1 ? '1º' : dia} de ${mesEAno(c)}` }
export const dataCurta = (d: Data): string => d.split('-').reverse().join('/')
/** "1.234,56", sem o R$. */
export const numero = (c: Centavos): string =>
  (c < 0 ? '−' : '') +
  String(Math.floor(Math.abs(c) / 100)).replace(/\B(?=(\d{3})+$)/g, '.') +
  ',' +
  String(Math.abs(c) % 100).padStart(2, '0')
export const reais = (c: Centavos): string => (c < 0 ? '−' : '') + 'R$ ' + numero(Math.abs(c))
/** Milhares de reais com uma casa: 2998737 vira "30,0". */
export const emMil = (c: Centavos): string => (Math.round(c / 10000) / 10).toFixed(1).replace('.', ',')
/** Milésimos em percentual: 85 vira "8,5%". */
export const percentual = (milesimos: number): string => String(milesimos / 10).replace('.', ',') + '%'

/** Centésimos em percentual: 489 vira "4,89%". */
export const percentualDoIndice = (centesimos: number): string => `${numero(centesimos)}%`

/** Lê "1.234,56" em centésimos. Vazio é zero; texto inválido é null. */
export function lerValor(texto: string): number | null {
  const t = texto.replace(/R\$|\s/g, '')
  if (t === '') return 0
  if (!/^(\d{1,9}|\d{1,3}(\.\d{3}){1,2})(,\d{1,2})?$/.test(t)) return null
  const [inteiro = '', decimais = ''] = t.replace(/\./g, '').split(',')
  return Number(inteiro) * 100 + Number(decimais.padEnd(2, '0'))
}
export const escreverValor = (centesimos: number): string => (centesimos === 0 ? '' : numero(centesimos))
