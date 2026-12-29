import {
  calcularAno, calcularDecimoTerceiro, calcularFerias, calcularMes, padraoEm, primeiroMesDeFerias, PUBLICACAO_SUPOSTA_DO_PL,
  type AdicionalDeFerias, type Cenario, type DecimoTerceiro, type Folha, type Situacao,
} from '../motor/index'
import { somarAnos, type Data } from '../motor/datas'
import type { Ano, EscolhasDoCenario, Pergunta, Respostas } from './modelo'

const INICIO_DO_LIMITE_DO_RGPS: Data = '2013-05-07'

export const limitadoAoRgps = (r: Respostas): boolean =>
  r.limitadoAoRgps ?? (r.exercicio === null || r.exercicio >= INICIO_DO_LIMITE_DO_RGPS)

/** Perguntas que só valem para parte das pessoas. */
export function seAplica(p: Pergunta, r: Respostas, hoje: Data): boolean {
  switch (p) {
    case 'consultoria':
      return r.cargo === 'analista'
    case 'legisprev':
      return limitadoAoRgps(r)
    case 'abono':
      return r.exercicio === null || somarAnos(r.exercicio, 5) <= hoje
    case 'vantagens':
      return r.exercicio === null || r.exercicio < '2000-01-01'
    default:
      return true
  }
}

export const pendentes = (fila: readonly Pergunta[], r: Respostas, hoje: Data): Pergunta[] => fila.filter((p) => seAplica(p, r, hoje))

/** Consultor em exercício na Câmara e fora de cargo em comissão. O motor só paga o acréscimo sem função. */
export const podeTerAcrescimo = (r: Respostas): boolean => r.cargo === 'analista' && r.consultoria === 'na-camara'

/** Respostas que deixaram de se aplicar ficam guardadas, mas fora da conta. */
export function situacaoDe(r: Respostas, hoje: Data): Situacao {
  const { milesimos, comFuncao } = r.legisPrev
  return {
    cargo: r.cargo ?? 'analista',
    exercicio: r.exercicio,
    progressao: r.progressao ?? { padrao: 1, desde: null },
    funcao: r.funcao,
    titulos: r.titulos,
    consultorComAcrescimo: podeTerAcrescimo(r),
    limitadoAoRgps: limitadoAoRgps(r),
    legisPrev: milesimos === 0 ? null : { aliquota: [milesimos, 1000], comFuncao },
    legisPrevFacultativa: r.legisPrevFacultativa,
    abonoDePermanencia: r.abono && seAplica('abono', r, hoje),
    vantagensPessoais: seAplica('vantagens', r, hoje) ? r.vantagensPessoais : 0,
    familia: r.familia,
    uf: r.uf,
    proSaude: r.proSaude,
    sindilegis: r.sindilegis,
    pensao:
      r.pensao?.tipo === 'percentual' ? { tipo: 'percentual', fracao: [r.pensao.centesimos, 10_000] } : r.pensao,
    consignados: r.consignados,
    associacoes: r.associacoes,
    outrosDescontos: r.outrosDescontos,
  }
}

export const cenarioDe = (c: EscolhasDoCenario): Cenario => ({
  publicacaoDoPl: c.pl ? PUBLICACAO_SUPOSTA_DO_PL : null,
  indiceAnual: c.indice === 0 ? null : [c.indice, 100],
  mestrado: c.mestrado,
  funcao: c.funcao,
})

export const temMudanca = (c: EscolhasDoCenario): boolean => c.pl || c.indice > 0 || c.mestrado || c.funcao !== null

/** Tudo o que a tela mostra a partir das mesmas respostas e premissas. */
export interface Simulacao {
  readonly situacao: Situacao
  readonly cenario: Cenario
  readonly respostas: Respostas
}
export const simular = (respostas: Respostas, escolhas: EscolhasDoCenario, hoje: Data): Simulacao => ({
  respostas,
  situacao: situacaoDe(respostas, hoje),
  cenario: cenarioDe(escolhas),
})

/** Folha de dezembro, a referência de cada ano. */
export const folhaDoAno = ({ situacao, cenario }: Simulacao, ano: number): Folha => calcularMes(situacao, { ano, mes: 12 }, cenario)
/** Padrão na maior parte de dezembro, o mês do líquido mostrado. */
export const padraoNoAno = ({ situacao }: Simulacao, ano: number): number => padraoEm(situacao.progressao, `${ano}-12-16`).atual

export const decimoDoAno = ({ situacao, cenario, respostas }: Simulacao, ano: Ano): DecimoTerceiro =>
  calcularDecimoTerceiro(situacao, ano, cenario, ano === 2026 ? respostas.mesesNaFuncaoEm2026 : null)

/** Mês escolhido, se ele for possível no ano. Em 2026, sempre null. */
export function mesDasFeriasEm({ situacao, respostas }: Simulacao, ano: number): number | null {
  const primeiro = primeiroMesDeFerias(situacao, ano)
  const { mesDasFerias } = respostas
  return ano > 2026 && mesDasFerias !== null && primeiro !== null && mesDasFerias >= primeiro ? mesDasFerias : null
}
export const feriasDoAno = (s: Simulacao, ano: Ano): AdicionalDeFerias | null =>
  calcularFerias(s.situacao, ano, mesDasFeriasEm(s, ano), s.cenario)
export const anoMesAMes = (s: Simulacao, ano: Ano): ReturnType<typeof calcularAno> =>
  calcularAno(s.situacao, ano, s.respostas.mesDasFerias, s.cenario)
