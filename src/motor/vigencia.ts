import type { Inicio, Status } from '../parametros/index'
import { criarData, primeiroDia, type Competencia, type Data } from './datas'
import type { Cenario } from './tipos'

interface Entrada<T> {
  readonly inicio: Inicio
  readonly status: Status
  readonly dimensao?: string | undefined
  readonly valor: T
}

/** Primeira competência com regras completas. O passado entra como regras novas. */
export const PRIMEIRA_COMPETENCIA: Competencia = { ano: 2026, mes: 7 }
/** Depois deste ano, os valores vigentes se repetem como projetados. */
export const ULTIMO_ANO_PUBLICADO = 2026

/** Publicação suposta quando a pessoa liga o PL: o prazo de sanção. */
export const PUBLICACAO_SUPOSTA_DO_PL: Data = '2027-01-12'
/** O PL traz os valores das funções deste ano; o índice só as corrige depois. */
export const ANO_DAS_FUNCOES_DO_PL = 2027

export function exigirCobertura(c: Competencia): void {
  if (!Number.isInteger(c.mes) || c.mes < 1 || c.mes > 12) throw new RangeError(`Mês inválido: ${c.mes}`)
  if (primeiroDia(c) < primeiroDia(PRIMEIRA_COMPETENCIA)) throw new RangeError(`Sem regras para ${c.mes}/${c.ano}`)
}

/** Data em que a entrada passa a valer no cenário, ou null se o evento não ocorre nele. */
export function inicioNoCenario(inicio: Inicio, cenario: Cenario): Data | null {
  if (typeof inicio === 'string') return inicio
  if (cenario.publicacaoDoPl === null) return null
  return inicio.data !== undefined && inicio.data > cenario.publicacaoDoPl ? inicio.data : cenario.publicacaoDoPl
}

/** Entradas que já valem na data, da mais antiga para a mais nova. */
export const vigentes = <E extends Entrada<unknown>>(
  tema: readonly E[],
  data: Data,
  cenario: Cenario,
): (E & { desde: Data })[] =>
  tema
    .flatMap((entrada) => {
      const desde = inicioNoCenario(entrada.inicio, cenario)
      return desde !== null && desde <= data ? [{ ...entrada, desde }] : []
    })
    .sort((a, b) => (a.desde < b.desde ? -1 : a.desde > b.desde ? 1 : 0))

export function valorEm<T>(tema: readonly Entrada<T>[], data: Data, cenario: Cenario, dimensao?: string): T {
  const entrada = vigentes(tema, data, cenario)
    .filter((e) => e.dimensao === dimensao)
    .at(-1)
  if (!entrada) throw new RangeError(`Sem parâmetro vigente em ${data}`)
  return entrada.valor
}

/** Datas em que as entradas do tema começam a valer no cenário. */
export const iniciosDe = (tema: readonly Entrada<unknown>[], cenario: Cenario): Data[] =>
  tema.flatMap((e) => inicioNoCenario(e.inicio, cenario) ?? [])

/** Anos cujo índice já foi aplicado até a data: 1º de janeiro de 2027 em diante. */
export function anosComIndice(data: Data): number[] {
  const ultimo = Number(data.slice(0, 4))
  return Array.from({ length: Math.max(0, ultimo - ULTIMO_ANO_PUBLICADO) }, (_, i) => ULTIMO_ANO_PUBLICADO + 1 + i)
}

export const INICIO_DAS_PREMISSAS: Data = criarData(ULTIMO_ANO_PUBLICADO + 1, 1, 1)
