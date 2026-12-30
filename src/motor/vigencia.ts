import { parametros, type ImpostoDeRenda, type Inicio, type Previdencia, type Status } from '../parametros/index'
import { primeiroDia, type Competencia, type Data } from './datas'
import { aplicar, type Centavos, type Fracao } from './dinheiro'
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
const ULTIMO_ANO_PUBLICADO = 2026

/** Publicação suposta quando a pessoa liga o PL: o prazo de sanção. */
export const PUBLICACAO_SUPOSTA_DO_PL: Data = '2027-01-12'

export function exigirCobertura(c: Competencia): void {
  if (!Number.isInteger(c.mes) || c.mes < 1 || c.mes > 12) throw new RangeError(`Mês inválido: ${c.mes}`)
  if (primeiroDia(c) < primeiroDia(PRIMEIRA_COMPETENCIA)) throw new RangeError(`Sem regras para ${c.mes}/${c.ano}`)
}

/** Data em que a entrada passa a valer no cenário, ou null se o evento não ocorre nele. */
function inicioNoCenario(inicio: Inicio, cenario: Cenario): Data | null {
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

const anosDepois = (data: Data): number => Math.max(0, Number(data.slice(0, 4)) - ULTIMO_ANO_PUBLICADO)

/** Aplica o percentual uma vez por ano, com arredondamento a cada vez. */
function corrigir(valor: Centavos, [n, d]: Fracao, vezes: number): Centavos {
  let v = valor
  for (let i = 0; i < vezes; i++) v = aplicar(v, [d + n, d])
  return v
}

/** Teto constitucional na data. O aumento do cenário vale em janeiro, de 2027 em diante, e arredonda a cada ano. */
export function tetoEm(data: Data, cenario: Cenario): Centavos {
  const teto = valorEm(parametros.teto, data, cenario)
  if (cenario.aumentoDoTeto === null) return teto
  const { fracao, anos } = cenario.aumentoDoTeto
  return corrigir(teto, fracao, Math.min(anos, anosDepois(data)))
}

/** Teto do RGPS e faixas do PSSS na data, corrigidos juntos. */
export function previdenciaEm(data: Data, cenario: Cenario): Previdencia {
  const p = valorEm(parametros.previdencia, data, cenario)
  const fracao = cenario.correcaoDoRgps
  if (fracao === null) return p
  const novo = (x: Centavos) => corrigir(x, fracao, anosDepois(data))
  return { tetoRgps: novo(p.tetoRgps), faixas: p.faixas.map((f) => ({ ...f, ate: f.ate === null ? null : novo(f.ate) })) }
}

/** Auxílio-alimentação na data. A correção do cenário vale em março, mês do último reajuste publicado. */
export function auxilioAlimentacaoEm(data: Data, cenario: Cenario): Centavos {
  const auxilio = valorEm(parametros.auxilioAlimentacao, data, cenario)
  const fracao = cenario.correcaoDoAuxilio
  if (fracao === null) return auxilio
  const antesDeMarco = data.slice(5) < '03-01'
  return corrigir(auxilio, fracao, Math.max(0, anosDepois(data) - (antesDeMarco ? 1 : 0)))
}

/** Tabela do imposto na data. O PL 2924/2026 mantém a faixa isenta, corrige as demais e recalcula as parcelas a deduzir. */
export function impostoEm(data: Data, cenario: Cenario): ImpostoDeRenda {
  const tabela = valorEm(parametros.impostoDeRenda, data, cenario)
  const fracao = cenario.correcaoDoImposto
  if (fracao === null) return tabela
  let aMais = 0
  const faixas = tabela.faixas.map((f, i) => {
    const deduzir = f.deduzir + aMais
    if (f.ate === null || f.milesimos === 0) return { ...f, deduzir }
    const ate = corrigir(f.ate, fracao, anosDepois(data))
    const seguinte = tabela.faixas[i + 1]
    if (seguinte) aMais += aplicar(ate - f.ate, [seguinte.milesimos - f.milesimos, 1000])
    return { ...f, ate, deduzir }
  })
  return { ...tabela, faixas }
}
