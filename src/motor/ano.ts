import { calcularDecimoTerceiro } from './decimo-terceiro'
import { criarData, ultimoDia, type Competencia } from './datas'
import { somar, type Centavos } from './dinheiro'
import { calcularFerias, mesDasFerias, type AdicionalDeFerias, type FeriasDosAnos } from './ferias'
import { calcularMes, SEM_AJUSTE } from './mes'
import { padraoEm, ultimoAnoDaProjecao } from './progressao'
import type { Ajuste, Cenario, Folha, Situacao } from './tipos'

/** O que a pessoa informa para um só ano ou um só mês. */
export interface Eventos {
  readonly ferias: FeriasDosAnos
  /** Por mês, com a chave de `chaveDoMes`. */
  readonly ajustes: Readonly<Record<string, Ajuste>>
}

export const chaveDoMes = ({ ano, mes }: Competencia): string => `${ano}-${String(mes).padStart(2, '0')}`

export interface MesCompleto {
  readonly mes: number
  /** Folha do mês com o adicional de férias e os ajustes. O 13º tem folha própria. */
  readonly folha: Folha
  /** Parte do 13º paga no mês. */
  readonly decimoTerceiro: { readonly parte: 'adiantamento' | 'resto'; readonly folha: Folha } | null
  /** Ano das férias cujo adicional sai no mês: as de janeiro são pagas em dezembro do ano anterior. */
  readonly anoDasFerias: number | null
  readonly ajuste: Ajuste
  readonly bruto: Centavos
  readonly descontos: Centavos
  readonly recebido: Centavos
  readonly padrao: number
  readonly mudouDePadrao: boolean
}

export interface AnoCompleto {
  readonly meses: readonly MesCompleto[]
  /** Adicional de férias de mês desconhecido: entra no total, mas em nenhum mês. */
  readonly feriasSemMes: AdicionalDeFerias | null
  readonly bruto: Centavos
  readonly recebido: Centavos
}

/** Tudo o que entra e sai no mês. */
export function calcularMesCompleto(s: Situacao, c: Competencia, eventos: Eventos, cenario: Cenario): MesCompleto {
  const { ano, mes } = c
  const { parcelas } = calcularDecimoTerceiro(s, ano, cenario)
  const decimoTerceiro =
    parcelas?.mes === mes ? { parte: 'adiantamento' as const, folha: parcelas.adiantamento }
    : parcelas && mes === 12 ? { parte: 'resto' as const, folha: parcelas.dezembro }
    : null
  const anoDasFerias =
    [ano, ano + 1].find((a) => {
      // Um mês guardado além do período não aparece em tela nenhuma.
      if (a > ultimoAnoDaProjecao(s.progressao)) return false
      const inicio = mesDasFerias(s, a, eventos.ferias)
      const pagamento = inicio === null ? undefined : calcularFerias(s, a, inicio, cenario)?.pagamento
      return pagamento?.ano === ano && pagamento.mes === mes
    }) ?? null
  const ajuste = eventos.ajustes[chaveDoMes(c)] ?? SEM_AJUSTE
  const folha = calcularMes(s, c, cenario, { comTercoDeFerias: anoDasFerias !== null, ajuste })
  const partes = [folha, ...(decimoTerceiro ? [decimoTerceiro.folha] : [])]
  const padrao = padraoEm(s.progressao, ultimoDia(c)).atual
  return {
    mes,
    folha,
    decimoTerceiro,
    anoDasFerias,
    ajuste,
    bruto: somar(partes.map((f) => f.creditos)),
    descontos: somar(partes.map((f) => f.descontos)),
    recebido: somar(partes.map((f) => f.liquido)),
    padrao,
    mudouDePadrao: padrao !== padraoEm(s.progressao, mes === 1 ? criarData(ano - 1, 12, 31) : ultimoDia({ ano, mes: mes - 1 })).atual,
  }
}

/** O ano mês a mês, com 13º, férias e ajustes. De 2026, só dezembro. */
export function calcularAno(s: Situacao, ano: number, eventos: Eventos, cenario: Cenario): AnoCompleto {
  const numeros = ano === 2026 ? [12] : Array.from({ length: 12 }, (_, i) => i + 1)
  const meses = numeros.map((mes) => calcularMesCompleto(s, { ano, mes }, eventos, cenario))
  const semMes = ano > 2026 && eventos.ferias[ano] !== 'nenhuma' && mesDasFerias(s, ano, eventos.ferias) === null
  const feriasSemMes = semMes ? calcularFerias(s, ano, null, cenario) : null
  return {
    meses,
    feriasSemMes,
    bruto: somar(meses.map((m) => m.bruto)) + (feriasSemMes?.bruto ?? 0),
    recebido: somar(meses.map((m) => m.recebido)) + (feriasSemMes?.liquido ?? 0),
  }
}
