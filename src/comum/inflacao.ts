import * as v from 'valibot'
import { create } from 'zustand'
import type { Competencia } from '../motor/datas'

export interface Indice {
  /** Variação em 12 meses, em centésimos de ponto percentual: 489 é 4,89%. */
  readonly centesimos: number
  readonly ate: Competencia
}
export interface Indices {
  /** Corrige o teto do INSS. */
  readonly inpc: Indice
  /** Corrige o imposto, conforme o PL 2924/2026, e o auxílio-alimentação. */
  readonly ipca: Indice
}

/** Usados até a resposta do IBGE chegar e quando ela falha. */
export const INDICES_GUARDADOS: Indices = {
  inpc: { centesimos: 489, ate: { ano: 2026, mes: 11 } },
  ipca: { centesimos: 482, ate: { ano: 2026, mes: 11 } },
}

/** Tabela e variável "variação acumulada em 12 meses" de cada índice no IBGE. */
const SERIES = { inpc: '1736/periodos/-1/variaveis/2292', ipca: '1737/periodos/-1/variaveis/2265' } as const

const esquema = v.pipe(
  v.array(v.object({ resultados: v.array(v.object({ series: v.array(v.object({ serie: v.record(v.string(), v.string()) })) })) })),
  v.transform((r) => Object.entries(r[0]?.resultados[0]?.series[0]?.serie ?? {}).at(-1) ?? ['', '']),
  v.tuple([v.pipe(v.string(), v.regex(/^20\d{2}(0[1-9]|1[0-2])$/)), v.pipe(v.string(), v.regex(/^-?\d{1,2}(\.\d+)?$/))]),
)

/** Lê a resposta do IBGE. Inflação negativa vira zero: ela não reduz teto, faixa nem auxílio. */
export function lerIndice(resposta: unknown): Indice {
  const [mes, valor] = v.parse(esquema, resposta)
  return { centesimos: Math.max(0, Math.round(Number(valor) * 100)), ate: { ano: Number(mes.slice(0, 4)), mes: Number(mes.slice(4)) } }
}

export const useInflacao = create<Indices>()(() => INDICES_GUARDADOS)

/** Busca a inflação mais recente. O pedido não leva nenhum dado da pessoa. */
export async function buscarInflacao(): Promise<void> {
  const ler = async (serie: string) => {
    const r = await fetch(`https://servicodados.ibge.gov.br/api/v3/agregados/${serie}?localidades=N1[all]`, { signal: AbortSignal.timeout(8000), referrerPolicy: 'no-referrer' })
    if (!r.ok) throw new Error(`IBGE: ${r.status}`)
    return lerIndice(await r.json())
  }
  try {
    const [inpc, ipca] = await Promise.all([ler(SERIES.inpc), ler(SERIES.ipca)])
    useInflacao.setState({ inpc, ipca })
  } catch {
    // Sem rede ou com o IBGE fora do ar, ficam os índices guardados.
  }
}
