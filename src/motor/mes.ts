import { parametros } from '../parametros/index'
import { primeiroDia, ultimoDia, type Competencia } from './datas'
import { aplicar, naoNegativo, type Centavos, type Fracao } from './dinheiro'
import { familiaNoMes } from './familia'
import { cortar, credito, desconto, fechar } from './folha'
import { fatoresEm, remuneracaoDoCargo, remuneracaoDoMes } from './remuneracao'
import type { Ajuste, Cenario, Folha, Situacao } from './tipos'
import { legisPrev, psss, tributar, type Tributacao } from './tributos'
import { exigirCobertura, impostoEm, previdenciaEm, tetoEm, valorEm } from './vigencia'

export const SEM_AJUSTE: Ajuste = { horas50: 0, horas100: 0, noturnas: 0, horasAMenos: 0, faltas: 0 }

/** Folha de um mês. O 13º tem folha própria. Vazia antes do exercício; o mês de entrada sai cheio. */
export function calcularMes(
  s: Situacao,
  c: Competencia,
  cenario: Cenario,
  { comTercoDeFerias = false, ajuste = SEM_AJUSTE }: { readonly comTercoDeFerias?: boolean; readonly ajuste?: Ajuste } = {},
): Folha {
  exigirCobertura(c)
  if (s.exercicio !== null && s.exercicio > ultimoDia(c)) return fechar([])
  const dia = primeiroDia(c)
  const teto = tetoEm(dia, cenario)
  const previdencia = previdenciaEm(dia, cenario)
  const tabela = impostoEm(dia, cenario)
  const familia = familiaNoMes(s, c, cenario)

  const r = remuneracaoDoMes(s, c, cenario)
  const fatores = fatoresEm(s, ultimoDia(c), cenario)
  const { gdae, gal } = valorEm(parametros.gratificacoes, ultimoDia(c), cenario)
  const { cargo, funcao, corte } = cortar(remuneracaoDoCargo(r), r.funcao, teto)

  const jornada = valorEm(parametros.jornada, dia, cenario)
  const hora = (quantas: number, [n, d]: Fracao = [0, 1]) => aplicar(cargo + funcao, [quantas * (d + n), jornada.horasDoMes * d])
  const horasExtras = hora(ajuste.horas50, jornada.acrescimo) + hora(ajuste.horas100, jornada.acrescimoDeDomingo)
  const sessaoNoturna = hora(ajuste.noturnas, jornada.acrescimoDaSessaoNoturna)
  const horasAMenos = hora(ajuste.horasAMenos)
  const porFalta = (valor: Centavos) => aplicar(valor, [ajuste.faltas, 30])
  const faltas = porFalta(cargo + funcao)
  const auxilio = valorEm(parametros.auxilioAlimentacao, dia, cenario)
  const faltasNoAuxilio = aplicar(auxilio, [Math.min(ajuste.faltas, jornada.diasDoAuxilio), jornada.diasDoAuxilio])

  const baseDaPrevidencia = cargo - porFalta(cargo)
  const limitada = (base: Centavos) => (s.limitadoAoRgps ? Math.min(base, previdencia.tetoRgps) : base)
  const baseDoPsss = limitada(baseDaPrevidencia)
  const contribuicao = psss(baseDoPsss, previdencia)
  const baseDoLegisPrev = baseDaPrevidencia + (s.legisPrev?.comFuncao ? funcao - porFalta(funcao) : 0)
  const complementar =
    s.limitadoAoRgps && s.legisPrev ? legisPrev(baseDoLegisPrev, s.legisPrev.aliquota, teto, previdencia) : 0
  const facultativa = s.limitadoAoRgps ? s.legisPrevFacultativa : 0

  const abono = s.abonoDePermanencia ? contribuicao : 0
  const remuneracao = cargo + funcao + abono
  // O adicional não muda com as faltas do mês.
  const baseDoTerco = cargo + funcao + (s.abonoDePermanencia ? psss(limitada(cargo), previdencia) : 0)
  const terco = comTercoDeFerias ? aplicar(baseDoTerco, [1, 3]) : 0

  const tributarRenda = (renda: Centavos): Tributacao =>
    tributar({
      renda,
      psss: contribuicao,
      previdenciaComplementar: complementar + facultativa,
      dependentes: familia.dependentesNoImposto,
      pensao: s.pensao === null ? 0 : s.pensao.tipo === 'fixa' ? s.pensao.valor : s.pensao.fracao,
      tabela,
    })
  const renda = naoNegativo(remuneracao + terco + horasExtras + sessaoNoturna - horasAMenos - faltas)
  const t = tributarRenda(renda)

  let sindilegis = 0
  let baseDoSindilegis = 0
  if (s.sindilegis) {
    const regra = valorEm(parametros.sindilegis, dia, cenario)
    // Com função, a base estimada desconta o imposto duas vezes; a segunda ignora o terço, as horas e o desconto das faltas.
    const segundoImposto = r.funcao > 0 ? tributarRenda(remuneracao).imposto : 0
    baseDoSindilegis = naoNegativo(remuneracao + horasExtras + sessaoNoturna - horasAMenos - contribuicao - complementar - t.imposto - segundoImposto)
    sindilegis = Math.min(regra.maximo, Math.max(regra.minimo, aplicar(baseDoSindilegis, regra.percentual)))
  }

  return fechar([
    credito('vencimento', r.vencimento, { padrao: fatores.padrao }),
    credito('gdae', r.gdae, { base: fatores.maiorVencimento, milesimos: (gdae[0] * 1000) / gdae[1] }),
    credito('gal', r.gal, { base: r.vencimento, milesimos: (gal[0] * 1000) / gal[1] }),
    credito('gal-consultor', r.galConsultor, { base: fatores.maiorVencimento }),
    credito('especializacao', r.especializacao, {
      base: fatores.maiorVencimento,
      milesimos: fatores.especializacao,
    }),
    credito('vpi', r.vpi),
    credito('vantagens-pessoais', r.vantagensPessoais),
    credito('funcao', r.funcao, { nivel: fatores.funcao }),
    credito('abono-de-permanencia', abono),
    credito('terco-de-ferias', terco, { base: baseDoTerco }),
    credito('horas-extras', horasExtras, { horas50: ajuste.horas50, horas100: ajuste.horas100 }),
    credito('sessao-noturna', sessaoNoturna, { horas: ajuste.noturnas }),
    credito('auxilio-alimentacao', auxilio),
    credito('pre-escolar', familia.preEscolar, { criancas: familia.criancasNoPreEscolar }),
    desconto('corte-do-teto', corte, { teto }),
    desconto('faltas', faltas + faltasNoAuxilio, { dias: ajuste.faltas }),
    desconto('horas-a-menos', horasAMenos, { horas: ajuste.horasAMenos }),
    desconto('psss', contribuicao, { base: baseDoPsss }),
    desconto('legisprev', complementar, { base: Math.min(baseDoLegisPrev, teto), tetoRgps: previdencia.tetoRgps }),
    desconto('legisprev-facultativa', facultativa),
    desconto('imposto-de-renda', t.imposto, {
      renda,
      deducoes: t.deducoes,
      base: t.baseDoImposto,
      dependentes: familia.dependentesNoImposto,
    }),
    desconto('pensao', t.pensao),
    desconto('pro-saude', familia.proSaude),
    desconto('coparticipacao', familia.coparticipacao),
    desconto('sindilegis', sindilegis, { base: baseDoSindilegis }),
    desconto('consignados', s.consignados),
    desconto('associacoes', s.associacoes),
    desconto('outros-descontos', s.outrosDescontos),
  ])
}
