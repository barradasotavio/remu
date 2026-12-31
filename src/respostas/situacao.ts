import {
  calcularAno, calcularDecimoTerceiro, calcularFerias, calcularMes, calcularMesCompleto, chaveDoMes, mesDasFerias, padraoEm, PUBLICACAO_SUPOSTA_DO_PL, SEM_AJUSTE,
  SEM_MUDANCAS, ultimoAnoDaProjecao, type AdicionalDeFerias, type Ajuste, type AnoCompleto, type Cenario, type DecimoTerceiro, type Folha, type MesCompleto, type Situacao,
} from '../motor/index'
import { INDICES_GUARDADOS, type Indices } from '../comum/inflacao'
import { criarData, somarAnos, type Competencia, type Data } from '../motor/datas'
import { type EscolhasDoCenario, type Pergunta, type Respostas } from './modelo'

const SEM_DATA = { padrao: 1, desde: null }
export const ultimoAno = ({ progressao }: Respostas): number => ultimoAnoDaProjecao(progressao ?? SEM_DATA)
export const anosDe = (r: Respostas): number[] => Array.from({ length: ultimoAno(r) - 2025 }, (_, i) => 2026 + i)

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
const podeTerAcrescimo = (r: Respostas): boolean => r.cargo === 'analista' && r.consultoria === 'na-camara'

/** Respostas que deixaram de se aplicar ficam guardadas, mas fora da conta. */
export function situacaoDe(r: Respostas, hoje: Data): Situacao {
  const { milesimos, comFuncao } = r.legisPrev
  return {
    cargo: r.cargo ?? 'analista',
    exercicio: r.exercicio,
    progressao: r.progressao ?? SEM_DATA,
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

const cenarioDe = (c: EscolhasDoCenario, { inpc, ipca }: Indices): Cenario => ({
  publicacaoDoPl: c.pl ? PUBLICACAO_SUPOSTA_DO_PL : null,
  aumentoDoTeto: c.teto.ligado ? { fracao: [c.teto.percentual, 100], anos: c.teto.anos } : null,
  correcaoDoRgps: c.inflacao.inss ? [inpc.centesimos, 10_000] : null,
  correcaoDoImposto: c.inflacao.imposto ? [ipca.centesimos, 10_000] : null,
  correcaoDoAuxilio: c.inflacao.auxilio ? [ipca.centesimos, 10_000] : null,
})

const ligadas = (c: EscolhasDoCenario): boolean[] => [c.pl, c.teto.ligado, c.inflacao.inss, c.inflacao.imposto, c.inflacao.auxilio]
export const temMudanca = (c: EscolhasDoCenario): boolean => ligadas(c).some(Boolean)

/** Se alguma opção passou de desligada a ligada. */
export const ligouAlgo = (antes: EscolhasDoCenario, depois: EscolhasDoCenario): boolean => ligadas(depois).some((x, i) => x && !ligadas(antes)[i])

/** Primeiro mês em que tudo o que foi ligado já vale por inteiro: com o auxílio corrigido, março; com o reajuste, fevereiro, quando as funções mudam. */
export const primeiroMesComMudanca = (c: EscolhasDoCenario): Competencia => ({ ano: 2027, mes: c.inflacao.auxilio ? 3 : c.pl ? 2 : 1 })

/** Tudo o que a tela mostra a partir das mesmas respostas e premissas. */
export interface Simulacao {
  readonly situacao: Situacao
  readonly cenario: Cenario
  readonly respostas: Respostas
}
export const simular = (respostas: Respostas, escolhas: EscolhasDoCenario, hoje: Data, indices: Indices = INDICES_GUARDADOS): Simulacao => ({
  respostas,
  situacao: situacaoDe(respostas, hoje),
  cenario: cenarioDe(escolhas, indices),
})

/** A mesma pessoa, com as regras de hoje. */
export const semMudancas = (s: Simulacao): Simulacao => ({ ...s, cenario: SEM_MUDANCAS })

export const folhaDoMes = ({ situacao, cenario }: Simulacao, c: Competencia): Folha => calcularMes(situacao, c, cenario)
/** Padrão na maior parte do mês. */
export const padraoNoMes = ({ situacao }: Simulacao, { ano, mes }: Competencia): number => padraoEm(situacao.progressao, criarData(ano, mes, 16)).atual

export const decimoDoAno = ({ situacao, cenario, respostas }: Simulacao, ano: number): DecimoTerceiro =>
  calcularDecimoTerceiro(situacao, ano, cenario, ano === 2026 ? respostas.mesesNaFuncaoEm2026 : null)

export const mesDasFeriasEm = ({ situacao, respostas }: Simulacao, ano: number): number | null => mesDasFerias(situacao, ano, respostas.ferias)
/** Null sem direito ou se a pessoa disse que não terá o 1º período no ano. */
export const feriasDoAno = (s: Simulacao, ano: number): AdicionalDeFerias | null =>
  s.respostas.ferias[ano] === 'nenhuma' ? null : calcularFerias(s.situacao, ano, mesDasFeriasEm(s, ano), s.cenario)

/** Com 13º, férias e ajustes. */
export const mesCompleto = ({ situacao, cenario, respostas }: Simulacao, c: Competencia): MesCompleto => calcularMesCompleto(situacao, c, respostas, cenario)
export const anoCompleto = ({ situacao, cenario, respostas }: Simulacao, ano: number): AnoCompleto => calcularAno(situacao, ano, respostas, cenario)

/** Troca o que é só de um mês. Um ajuste zerado sai das respostas e do link. */
export function comAjuste(r: Respostas, c: Competencia, parte: Partial<Ajuste>): Respostas {
  const { [chaveDoMes(c)]: atual = SEM_AJUSTE, ...outros } = r.ajustes
  const ajuste = { ...atual, ...parte }
  return { ...r, ajustes: Object.values(ajuste).some((n) => n > 0) ? { ...outros, [chaveDoMes(c)]: ajuste } : outros }
}
/** Null: a pessoa não sabe. */
export function comFerias(r: Respostas, ano: number, mes: number | 'nenhuma' | null): Respostas {
  const outras = Object.fromEntries(Object.entries(r.ferias).filter(([a]) => a !== String(ano)))
  return { ...r, ferias: mes === null ? outras : { ...outras, [ano]: mes } }
}
