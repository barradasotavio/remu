import type { Competencia } from '../motor/datas'

/** O que o campo pede: data completa, DD/MM/AAAA, ou só mês e ano, MM/AAAA. */
export type Precisao = 'dia' | 'mes'

const doisDigitos = (n: number) => String(n).padStart(2, '0')
/** Dígitos e maior primeiro dígito de cada parte: acima dele, o número só pode ter um dígito, como "5" em mês. */
const PARTES = { dia: [[2, 3], [2, 1], [4, 9]], mes: [[2, 1], [4, 9]] } as const

/** Põe as barras enquanto a pessoa digita ou cola. Ao apagar ou mexer no meio, só tira letras e recusa o que não cabe. */
export function mascarar(antes: string, texto: string, precisao: Precisao, noFim: boolean): string {
  const iso = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(texto.trim())
  if (iso) return [precisao === 'dia' ? iso[3] : undefined, iso[2], iso[1]].filter((x) => x !== undefined).join('/')
  const completa = /^\d{1,2}[/.-](\d{1,2})[/.-](\d{4})$/.exec(texto.trim())
  if (completa && precisao === 'mes') return `${(completa[1] ?? '').padStart(2, '0')}/${completa[2]}`
  const partes = PARTES[precisao]
  const tamanho = precisao === 'dia' ? 10 : 7
  if (antes.startsWith(texto) || !noFim) {
    const limpo = texto.replace(/[^\d/]/g, '')
    return limpo.length > tamanho ? antes : limpo
  }
  const prontas = ['']
  for (const letra of texto) {
    const i = prontas.length - 1
    const atual = prontas[i] ?? ''
    const [digitos, maior] = partes[i] ?? [0, 0]
    const ultima = i === partes.length - 1
    if (!/\d/.test(letra)) {
      if (atual !== '' && !ultima) prontas.splice(i, 1, atual.padStart(2, '0'), '')
    } else if (atual.length < digitos) {
      const nova = atual === '' && Number(letra) > maior ? `0${letra}` : atual + letra
      prontas[i] = nova
      if (nova.length === digitos && !ultima) prontas.push('')
    }
  }
  return prontas.join('/')
}

export function lerMesDigitado(texto: string): Competencia | null {
  const m = /^(\d{1,2})\/(\d{4})$/.exec(texto.trim())
  const c = { ano: Number(m?.[2]), mes: Number(m?.[1]) }
  return m && c.mes >= 1 && c.mes <= 12 ? c : null
}
/** Lê também dia que não existe no mês, para o erro poder dizer quantos dias o mês tem. */
export function lerDiaDigitado(texto: string): (Competencia & { dia: number }) | null {
  const [, dia, resto = ''] = /^(\d{1,2})\/(.+)$/.exec(texto.trim()) ?? []
  const c = lerMesDigitado(resto)
  return c && dia !== undefined ? { ...c, dia: Number(dia) } : null
}
export const escreverMes = ({ ano, mes }: Competencia): string => `${doisDigitos(mes)}/${ano}`
export const escreverDia = (c: Competencia, dia: number): string => `${doisDigitos(dia)}/${escreverMes(c)}`
