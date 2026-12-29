/** Data AAAA-MM-DD. A ordem alfabética é a ordem do calendário. */
export type Data = string
export interface Competencia {
  readonly ano: number
  readonly mes: number
}

const doisDigitos = (n: number) => String(n).padStart(2, '0')
const bissexto = (ano: number) => (ano % 4 === 0 && ano % 100 !== 0) || ano % 400 === 0

export const diasNoMes = ({ ano, mes }: Competencia): number =>
  mes === 2 ? (bissexto(ano) ? 29 : 28) : [4, 6, 9, 11].includes(mes) ? 30 : 31

export const criarData = (ano: number, mes: number, dia: number): Data =>
  `${String(ano).padStart(4, '0')}-${doisDigitos(mes)}-${doisDigitos(dia)}`

export function lerData(data: Data): { ano: number; mes: number; dia: number } {
  const [ano, mes, dia] = data.split('-').map(Number)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || ano === undefined || mes === undefined || dia === undefined) {
    throw new RangeError(`Data inválida: ${data}`)
  }
  if (mes < 1 || mes > 12 || dia < 1 || dia > diasNoMes({ ano, mes })) throw new RangeError(`Data inválida: ${data}`)
  return { ano, mes, dia }
}

export const primeiroDia = ({ ano, mes }: Competencia): Data => criarData(ano, mes, 1)
export const ultimoDia = (c: Competencia): Data => criarData(c.ano, c.mes, diasNoMes(c))

/** Mesmo dia, `n` anos depois. 29 de fevereiro vira 1º de março em ano comum. */
export function somarAnos(data: Data, n: number): Data {
  const { ano, mes, dia } = lerData(data)
  const alvo = { ano: ano + n, mes }
  return dia > diasNoMes(alvo) ? criarData(alvo.ano, mes + 1, 1) : criarData(alvo.ano, mes, dia)
}

export const mesAnterior = ({ ano, mes }: Competencia): Competencia =>
  mes === 1 ? { ano: ano - 1, mes: 12 } : { ano, mes: mes - 1 }

export const mesesEntre = (de: Competencia, ate: Competencia): number => (ate.ano - de.ano) * 12 + ate.mes - de.mes
