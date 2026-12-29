import { parametros } from '../parametros/index'
import { primeiroDia, ultimoDia, type Competencia } from './datas'
import { aplicar, naoNegativo, type Centavos } from './dinheiro'
import { familiaNoMes } from './familia'
import { cortar, credito, desconto, fechar } from './folha'
import { fatoresEm, remuneracaoDoCargo, remuneracaoDoMes } from './remuneracao'
import type { Cenario, Folha, Situacao } from './tipos'
import { legisPrev, psss, tributar, type Tributacao } from './tributos'
import { exigirCobertura, valorEm } from './vigencia'

/** Folha normal de um mês. O 13º tem folha própria. Vazia antes do exercício; o mês de entrada sai cheio. */
export function calcularMes(
  s: Situacao,
  c: Competencia,
  cenario: Cenario,
  { comTercoDeFerias = false }: { readonly comTercoDeFerias?: boolean } = {},
): Folha {
  exigirCobertura(c)
  if (s.exercicio !== null && s.exercicio > ultimoDia(c)) return fechar([])
  const dia = primeiroDia(c)
  const teto = valorEm(parametros.teto, dia, cenario)
  const previdencia = valorEm(parametros.previdencia, dia, cenario)
  const tabela = valorEm(parametros.impostoDeRenda, dia, cenario)
  const familia = familiaNoMes(s, c, cenario)

  const r = remuneracaoDoMes(s, c, cenario)
  const fatores = fatoresEm(s, ultimoDia(c), cenario)
  const { gdae, gal } = valorEm(parametros.gratificacoes, ultimoDia(c), cenario)
  const { cargo, funcao, corte } = cortar(remuneracaoDoCargo(r), r.funcao, teto)

  const contribuicao = psss(s.limitadoAoRgps ? Math.min(cargo, previdencia.tetoRgps) : cargo, previdencia)
  const baseDoLegisPrev = cargo + (s.legisPrev?.comFuncao ? funcao : 0)
  const complementar =
    s.limitadoAoRgps && s.legisPrev ? legisPrev(baseDoLegisPrev, s.legisPrev.aliquota, teto, previdencia) : 0
  const facultativa = s.limitadoAoRgps ? s.legisPrevFacultativa : 0

  const abono = s.abonoDePermanencia ? contribuicao : 0
  const remuneracao = cargo + funcao + abono
  const terco = comTercoDeFerias ? aplicar(remuneracao, [1, 3]) : 0

  const tributarRenda = (renda: Centavos): Tributacao =>
    tributar({
      renda,
      psss: contribuicao,
      previdenciaComplementar: complementar + facultativa,
      dependentes: familia.dependentesNoImposto,
      pensao: s.pensao === null ? 0 : s.pensao.tipo === 'fixa' ? s.pensao.valor : s.pensao.fracao,
      tabela,
    })
  const t = tributarRenda(remuneracao + terco)

  let sindilegis = 0
  let baseDoSindilegis = 0
  if (s.sindilegis) {
    const regra = valorEm(parametros.sindilegis, dia, cenario)
    // Com função, a folha desconta o imposto duas vezes, a segunda sem a parte do terço.
    const segundoImposto = r.funcao > 0 ? tributarRenda(remuneracao).imposto : 0
    baseDoSindilegis = naoNegativo(remuneracao - contribuicao - complementar - t.imposto - segundoImposto)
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
    credito('terco-de-ferias', terco, { base: remuneracao }),
    credito('auxilio-alimentacao', valorEm(parametros.auxilioAlimentacao, dia, cenario)),
    credito('pre-escolar', familia.preEscolar, { criancas: familia.criancasNoPreEscolar }),
    desconto('corte-do-teto', corte, { teto }),
    desconto('psss', contribuicao, { base: s.limitadoAoRgps ? Math.min(cargo, previdencia.tetoRgps) : cargo }),
    desconto('legisprev', complementar, { base: Math.min(baseDoLegisPrev, teto), tetoRgps: previdencia.tetoRgps }),
    desconto('legisprev-facultativa', facultativa),
    desconto('imposto-de-renda', t.imposto, {
      renda: remuneracao + terco,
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
