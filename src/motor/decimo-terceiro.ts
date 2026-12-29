import { parametros } from '../parametros/index'
import { criarData, diasNoMes, lerData, primeiroDia, ultimoDia, type Competencia, type Data } from './datas'
import { aplicar, type Centavos } from './dinheiro'
import { familiaNoMes } from './familia'
import { cortar, credito, desconto, fechar } from './folha'
import { funcaoEm, remuneracaoDoCargo, remuneracaoDoMes } from './remuneracao'
import type { Cenario, Folha, Situacao } from './tipos'
import { legisPrev, psss, tributar } from './tributos'
import { exigirCobertura, impostoEm, PRIMEIRA_COMPETENCIA, previdenciaEm, tetoEm, valorEm } from './vigencia'

const MESES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const

/** O mês vale um avo com pelo menos 15 dias a partir do início. */
const contaAvo = (inicio: Data | null, c: Competencia): boolean => {
  if (inicio === null || inicio <= primeiroDia(c)) return true
  return inicio <= ultimoDia(c) && diasNoMes(c) - lerData(inicio).dia + 1 >= 15
}

const avosDoCargo = (s: Situacao, ano: number): number =>
  MESES.filter((mes) => contaAvo(s.exercicio, { ano, mes })).length

/** Avos do nível de função que a pessoa tem em dezembro. */
function avosDaFuncao(s: Situacao, ano: number): number {
  if (funcaoEm(s, criarData(ano, 12, 31)) === 0) return 0
  return MESES.filter((mes) => {
    const c = { ano, mes }
    return contaAvo(s.exercicio, c) && contaAvo(s.funcao.inicio, c)
  }).length
}

export interface DecimoTerceiro {
  /** O 13º inteiro, com os tributos, sem descontar o adiantamento. */
  readonly folha: Folha
  readonly avosDoCargo: number
  readonly avosDaFuncao: number
  /** Null quando o mês do adiantamento é anterior às regras cobertas. */
  readonly parcelas: { readonly mes: number; readonly adiantamento: Folha; readonly dezembro: Centavos } | null
}

export function calcularDecimoTerceiro(
  s: Situacao,
  ano: number,
  cenario: Cenario,
  /** A pessoa pode corrigir quantos meses ficou na função. */
  mesesNaFuncao: number | null = null,
): DecimoTerceiro {
  const dezembro = { ano, mes: 12 }
  exigirCobertura(dezembro)
  const dia = primeiroDia(dezembro)
  const teto = tetoEm(dia, cenario)
  const previdencia = previdenciaEm(dia, cenario)
  const doCargo = avosDoCargo(s, ano)
  if (mesesNaFuncao !== null && !(Number.isInteger(mesesNaFuncao) && mesesNaFuncao >= 0 && mesesNaFuncao <= 12)) {
    throw new RangeError(`Meses na função fora de 0 a 12: ${mesesNaFuncao}`)
  }
  const temFuncao = funcaoEm(s, ultimoDia(dezembro)) > 0
  const daFuncao = temFuncao ? Math.min(doCargo, mesesNaFuncao ?? avosDaFuncao(s, ano)) : 0

  const r = remuneracaoDoMes(s, dezembro, cenario)
  const inteiro = cortar(remuneracaoDoCargo(r), r.funcao, teto)
  const cargo = aplicar(inteiro.cargo, [doCargo, 12])
  const funcao = aplicar(inteiro.funcao, [daFuncao, 12])

  const contribuicao = psss(s.limitadoAoRgps ? Math.min(cargo, previdencia.tetoRgps) : cargo, previdencia)
  // A folha usa a função integral no LegisPrev, mesmo com avos. Sem nenhum avo, ela não entra.
  const funcaoNoLegisPrev = s.legisPrev?.comFuncao && daFuncao > 0 ? inteiro.funcao : 0
  const complementar =
    s.limitadoAoRgps && s.legisPrev && doCargo > 0
      ? legisPrev(cargo + funcaoNoLegisPrev, s.legisPrev.aliquota, teto, previdencia)
      : 0
  const abono = s.abonoDePermanencia ? contribuicao : 0
  const renda = cargo + funcao + abono
  const t = tributar({
    renda,
    psss: contribuicao,
    previdenciaComplementar: complementar,
    dependentes: familiaNoMes(s, dezembro, cenario).dependentesNoImposto,
    // O valor fixo não se repete no 13º.
    pensao: s.pensao?.tipo === 'percentual' ? s.pensao.fracao : 0,
    tabela: impostoEm(dia, cenario),
  })
  const folha = fechar([
    credito('decimo-terceiro', cargo + funcao, { avosDoCargo: doCargo, avosDaFuncao: daFuncao }),
    credito('abono-de-permanencia', abono),
    desconto('psss', contribuicao, { base: s.limitadoAoRgps ? Math.min(cargo, previdencia.tetoRgps) : cargo }),
    desconto('legisprev', complementar, { base: Math.min(cargo + funcaoNoLegisPrev, teto), tetoRgps: previdencia.tetoRgps }),
    desconto('imposto-de-renda', t.imposto, { renda, deducoes: t.deducoes, base: t.baseDoImposto }),
    desconto('pensao', t.pensao),
  ])

  const { mesDoAdiantamento } = valorEm(parametros.decimoTerceiro, dia, cenario)
  const mesPago = { ano, mes: mesDoAdiantamento }
  if (primeiroDia(mesPago) < primeiroDia(PRIMEIRA_COMPETENCIA)) {
    return { folha, avosDoCargo: doCargo, avosDaFuncao: daFuncao, parcelas: null }
  }
  const adiantamento = calcularAdiantamento(s, mesPago, cenario)
  return {
    folha,
    avosDoCargo: doCargo,
    avosDaFuncao: daFuncao,
    parcelas: { mes: mesDoAdiantamento, adiantamento, dezembro: folha.liquido - adiantamento.liquido },
  }
}

/** Sem tributos, só com a pensão em percentual. Vazio para quem ainda não entrou. */
function calcularAdiantamento(s: Situacao, c: Competencia, cenario: Cenario): Folha {
  const dia = primeiroDia(c)
  if (s.exercicio !== null && s.exercicio > dia) return fechar([])
  const r = remuneracaoDoMes(s, c, cenario)
  const base = Math.min(remuneracaoDoCargo(r), tetoEm(dia, cenario)) + r.funcao
  const valor = aplicar(base, valorEm(parametros.decimoTerceiro, dia, cenario).adiantamento)
  return fechar([
    credito('decimo-terceiro', valor, { base }),
    desconto('pensao', s.pensao?.tipo === 'percentual' ? aplicar(valor, s.pensao.fracao) : 0),
  ])
}
