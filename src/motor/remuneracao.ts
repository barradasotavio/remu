import { parametros, type Titulo } from '../parametros/index'
import { lerData, primeiroDia, ultimoDia, type Competencia, type Data } from './datas'
import { aplicar, dividir, type Centavos } from './dinheiro'
import { padraoEm, ULTIMO_PADRAO } from './progressao'
import type { Cargo, Cenario, NivelFuncao, Situacao } from './tipos'
import { iniciosDe, valorEm, vigentes } from './vigencia'

interface Remuneracao {
  readonly vencimento: Centavos
  readonly gdae: Centavos
  readonly gal: Centavos
  readonly galConsultor: Centavos
  readonly especializacao: Centavos
  readonly vpi: Centavos
  readonly vantagensPessoais: Centavos
  readonly funcao: Centavos
}

/** Tabela de vencimentos na data. Cada reajuste arredonda a tabela inteira ao centavo. */
function tabelaDeVencimentos(cargo: Cargo, data: Data, cenario: Cenario): readonly Centavos[] {
  let tabela: readonly Centavos[] | null = null
  for (const { valor } of vigentes(parametros.vencimentos, data, cenario)) {
    if ('tabela' in valor) tabela = valor.tabela[cargo]
    else {
      const { reajuste } = valor
      tabela = (tabela ?? []).map((x: Centavos) => aplicar(x, reajuste))
    }
  }
  if (!tabela) throw new RangeError(`Sem tabela de vencimentos em ${data}`)
  return tabela
}

export function valorDaFuncao(nivel: NivelFuncao, data: Data, cenario: Cenario): Centavos {
  if (nivel === 0) return 0
  const base = valorEm(parametros.funcoes, data, cenario)[nivel - 1]
  if (base === undefined) throw new RangeError(`Função inexistente: ${nivel}`)
  return base
}

export function funcaoEm(s: Situacao, data: Data): NivelFuncao {
  return s.funcao.inicio === null || s.funcao.inicio <= data ? s.funcao.nivel : 0
}

function pontosDeEspecializacao(s: Situacao, data: Data, cenario: Cenario): number {
  const { limite, milesimos } = valorEm(parametros.especializacao, data, cenario)
  const titulos = new Set<Titulo>(s.titulos.filter((t) => t.inicio === null || t.inicio <= data).map((t) => t.titulo))
  if (s.cargo === 'analista') titulos.add('graduacao1')
  return Math.min(
    limite,
    [...titulos].reduce((total, t) => total + milesimos[t], 0),
  )
}

interface Fatores {
  readonly padrao: number
  readonly funcao: NivelFuncao
  readonly especializacao: number
  readonly maiorVencimento: Centavos
}

/** O que define a remuneração na data. `especializacao` em milésimos. */
export function fatoresEm(s: Situacao, data: Data, cenario: Cenario): Fatores {
  const maiorVencimento = tabelaDeVencimentos(s.cargo, data, cenario)[ULTIMO_PADRAO - 1]
  if (maiorVencimento === undefined) throw new RangeError('Tabela de vencimentos incompleta')
  return {
    padrao: padraoEm(s.progressao, data).atual,
    funcao: funcaoEm(s, data),
    especializacao: pontosDeEspecializacao(s, data, cenario),
    maiorVencimento,
  }
}

/** Remuneração mensal cheia com as regras de um único dia. */
export function remuneracaoNoDia(s: Situacao, data: Data, cenario: Cenario): Remuneracao {
  const { padrao, funcao: nivel, especializacao, maiorVencimento: maior } = fatoresEm(s, data, cenario)
  const vencimento = tabelaDeVencimentos(s.cargo, data, cenario)[padrao - 1]
  if (vencimento === undefined) throw new RangeError(`Padrão inexistente: ${padrao}`)
  const { gdae, gal, acrescimoConsultor } = valorEm(parametros.gratificacoes, data, cenario)
  return {
    vencimento,
    gdae: aplicar(maior, gdae),
    gal: aplicar(vencimento, gal),
    galConsultor: s.consultorComAcrescimo && nivel === 0 ? aplicar(maior, acrescimoConsultor) : 0,
    especializacao: aplicar(maior, [especializacao, 1000]),
    vpi: valorEm(parametros.vpi, data, cenario),
    vantagensPessoais: s.vantagensPessoais,
    funcao: valorDaFuncao(nivel, data, cenario),
  }
}

/** Remuneração do mês, proporcional quando algo muda no meio dele. Todo mês tem 30 dias. */
export function remuneracaoDoMes(s: Situacao, c: Competencia, cenario: Cenario): Remuneracao {
  const inicio = primeiroDia(c)
  const fim = ultimoDia(c)
  const mudancas = [
    ...iniciosDe(parametros.vencimentos, cenario),
    ...iniciosDe(parametros.funcoes, cenario),
    ...iniciosDe(parametros.gratificacoes, cenario),
    ...iniciosDe(parametros.especializacao, cenario),
    ...iniciosDe(parametros.vpi, cenario),
    ...s.titulos.map((t) => t.inicio),
    s.funcao.inicio,
    padraoEm(s.progressao, inicio).proximo,
  ]
    .filter((d) => d !== null)
    .filter((d) => d > inicio && d <= fim)
  const cortes = [inicio, ...new Set(mudancas.sort())]
  if (cortes.length === 1) return remuneracaoNoDia(s, inicio, cenario)
  const trechos = cortes.map((data, i) => {
    const proximo = cortes[i + 1]
    const diaFinal = proximo === undefined ? 31 : lerData(proximo).dia
    return { dias: diaFinal - lerData(data).dia, valores: remuneracaoNoDia(s, data, cenario) }
  })
  const media = (campo: keyof Remuneracao) =>
    dividir(
      trechos.reduce((total, t) => total + t.valores[campo] * t.dias, 0),
      30,
      'meio-para-cima',
    )
  return {
    vencimento: media('vencimento'),
    gdae: media('gdae'),
    gal: media('gal'),
    galConsultor: media('galConsultor'),
    especializacao: media('especializacao'),
    vpi: media('vpi'),
    vantagensPessoais: media('vantagensPessoais'),
    funcao: media('funcao'),
  }
}

export const remuneracaoDoCargo = (r: Remuneracao): Centavos =>
  r.vencimento + r.gdae + r.gal + r.galConsultor + r.especializacao + r.vpi + r.vantagensPessoais
