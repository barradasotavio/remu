/** Valor em centavos inteiros. */
export type Centavos = number
/** Fração exata: [numerador, denominador]. */
export type Fracao = readonly [number, number]
export type Modo = 'truncar' | 'meio-para-cima'

/** Única função que arredonda. Recebe um numerador não negativo, em centavos. */
export function dividir(numerador: number, denominador: number, modo: Modo): Centavos {
  if (!Number.isSafeInteger(numerador) || numerador < 0 || !Number.isSafeInteger(denominador) || denominador <= 0) {
    throw new RangeError(`Divisão fora do intervalo exato: ${numerador}/${denominador}`)
  }
  const resto = numerador % denominador
  const inteiro = (numerador - resto) / denominador
  return modo === 'meio-para-cima' && resto * 2 >= denominador ? inteiro + 1 : inteiro
}

export const aplicar = (valor: Centavos, [n, d]: Fracao, modo: Modo = 'meio-para-cima'): Centavos =>
  dividir(valor * n, d, modo)

export const naoNegativo = (valor: Centavos): Centavos => Math.max(0, valor)
export const somar = (valores: readonly Centavos[]): Centavos => valores.reduce((s, x) => s + x, 0)
