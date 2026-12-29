import { somarAnos, type Data } from './datas'
import type { Padrao } from './tipos'

export const ULTIMO_PADRAO = 10

/** Progressão contada da data de exercício: um padrão a cada 12 meses. */
export const padraoPeloExercicio = (exercicio: Data): Padrao => ({ padrao: 1, desde: exercicio })

export interface PadraoNaData {
  readonly atual: number
  /** Data da próxima progressão, ou null no último padrão ou sem data conhecida. */
  readonly proximo: Data | null
}

/** Padrão em qualquer data, antes ou depois de `desde`. Sem `desde`, o padrão não muda. */
export function padraoEm({ padrao, desde }: Padrao, data: Data): PadraoNaData {
  if (desde === null) return { atual: padrao, proximo: null }
  let n = 0
  while (somarAnos(desde, n + 1) <= data) n++
  while (somarAnos(desde, n) > data) n--
  const atual = Math.min(ULTIMO_PADRAO, Math.max(1, padrao + n))
  return { atual, proximo: atual < ULTIMO_PADRAO ? somarAnos(desde, atual + 1 - padrao) : null }
}
