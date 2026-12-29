import { mesEAno, percentual, reais, dataCurta } from '../comum/formato'
import { lerData, type Data } from '../motor/datas'
import { familiaNoMes, idadeEm } from '../motor/familia'
import { padraoEm, SEM_MUDANCAS } from '../motor/index'
import { parametros, type Titulo } from '../parametros/index'
import type { Pergunta, Pessoa, Respostas } from './modelo'
import { limitadoAoRgps, situacaoDe } from './situacao'

const [especializacao] = parametros.especializacao
export const TITULOS: readonly { titulo: Titulo; nome: string }[] = [
  { titulo: 'graduacao1', nome: '1ª graduação' },
  { titulo: 'graduacao2', nome: '2ª graduação' },
  { titulo: 'especializacao1', nome: '1ª especialização' },
  { titulo: 'especializacao2', nome: '2ª especialização' },
  { titulo: 'mestrado', nome: 'Mestrado' },
  { titulo: 'doutorado', nome: 'Doutorado' },
]
export const milesimosDo = (t: Titulo): number => especializacao?.valor.milesimos[t] ?? 0
export const LIMITE_DE_TITULOS = especializacao?.valor.limite ?? 0

const titulosDe = (r: Respostas): Titulo[] =>
  TITULOS.map((t) => t.titulo).filter((t) => (t === 'graduacao1' && r.cargo === 'analista') || r.titulos.some((x) => x.titulo === t))
/** Soma dos títulos, sem o limite. */
export const somaDosTitulos = (r: Respostas): number => titulosDe(r).reduce((s, t) => s + milesimosDo(t), 0)

export const NOME_DO_CARGO = { analista: 'Analista', tecnico: 'Técnico' } as const
export const PARENTESCOS: Readonly<Record<Pessoa['parentesco'], string>> = {
  filho: 'Filho ou enteado',
  conjuge: 'Cônjuge ou companheiro',
  pais: 'Pai ou mãe',
  'ex-conjuge': 'Ex-cônjuge',
  'irmao-invalido': 'Irmão inválido',
}
const anos = (n: number) => (n < 1 ? 'menos de 1 ano' : n === 1 ? '1 ano' : `${n} anos`)
export const pessoaComIdade = (p: Pessoa, hoje: Data): string => `${PARENTESCOS[p.parentesco]}, ${anos(idadeEm(p.nascimento, lerData(hoje)))}`
export const mensalidadeDoPlano = (r: Respostas, hoje: Data): number => familiaNoMes(situacaoDe(r, hoje), lerData(hoje), SEM_MUDANCAS).proSaude
const nomeDaFuncao = (nivel: number): string => (nivel === 0 ? 'Nenhuma' : `FC-${nivel}`)

export const NOMES: Readonly<Record<Pergunta, string>> = {
  cargo: 'Cargo',
  exercicio: 'Data de exercício',
  padrao: 'Padrão',
  consultoria: 'Consultoria Legislativa',
  funcao: 'Função',
  titulos: 'Títulos',
  regime: 'Teto do INSS',
  legisprev: 'LegisPrev',
  familia: 'Família',
  'pro-saude': 'Pró-Saúde',
  sindilegis: 'Sindilegis',
  pensao: 'Pensão alimentícia',
  descontos: 'Outros descontos',
  abono: 'Abono de permanência',
  vantagens: 'Vantagens pessoais',
}

export const GRUPOS: readonly (readonly [string, readonly Pergunta[]])[] = [
  ['Carreira', ['cargo', 'exercicio', 'padrao', 'consultoria', 'funcao', 'titulos', 'abono', 'vantagens']],
  ['Previdência', ['regime', 'legisprev']],
  ['Saúde e família', ['pro-saude', 'familia']],
  ['Descontos', ['sindilegis', 'pensao', 'descontos']],
]

const consultoria = (r: Respostas): string => {
  if (r.consultoria === null) return 'Não'
  if (r.funcao.nivel > 0) return `Sim, com a FC-${r.funcao.nivel}`
  return { 'na-camara': 'Sim, sem função', 'cargo-em-comissao': 'Sim, em cargo em comissão', 'outro-orgao': 'Sim, em outro órgão' }[r.consultoria]
}

/** A resposta em palavras. */
export function resposta(p: Pergunta, r: Respostas, hoje: Data): string {
  switch (p) {
    case 'cargo':
      return r.cargo === 'tecnico' ? 'Técnico Legislativo' : 'Analista Legislativo'
    case 'exercicio':
      return r.exercicio === null ? 'Não informada' : dataCurta(r.exercicio)
    case 'padrao': {
      if (r.progressao === null) return 'Não informado'
      const { atual, proximo } = padraoEm(r.progressao, hoje)
      if (atual === 10) return '10, o último'
      return proximo === null ? `${atual}, sem data` : `${atual}, até ${mesEAno(lerData(proximo))}`
    }
    case 'consultoria':
      return consultoria(r)
    case 'funcao':
      return nomeDaFuncao(r.funcao.nivel)
    case 'titulos':
      return somaDosTitulos(r) === 0 ? 'Nenhum' : `Adicional de ${percentual(Math.min(LIMITE_DE_TITULOS, somaDosTitulos(r)))}`
    case 'regime':
      return limitadoAoRgps(r) ? 'Limitada' : 'Sem limite'
    case 'legisprev':
      if (r.legisPrev.milesimos === 0) return 'Não participa'
      return percentual(r.legisPrev.milesimos) + (r.legisPrev.comFuncao && r.funcao.nivel > 0 ? ', com a função' : '')
    case 'familia':
      return r.familia.length === 0 ? 'Ninguém' : r.familia.length === 1 ? '1 pessoa' : `${r.familia.length} pessoas`
    case 'pro-saude':
      if (r.proSaude === null) return 'Não participa'
      return `${reais(mensalidadeDoPlano(r, hoje))} por mês${r.proSaude.coparticipacao > 0 ? ', mais coparticipação' : ''}`
    case 'sindilegis':
      return r.sindilegis ? 'Contribui' : 'Não contribui'
    case 'pensao':
      if (r.pensao === null) return 'Nenhuma'
      return r.pensao.tipo === 'fixa' ? reais(r.pensao.valor) : `${String(r.pensao.centesimos / 100).replace('.', ',')}%`
    case 'descontos': {
      const facultativa = limitadoAoRgps(r) ? r.legisPrevFacultativa : 0
      const soma = r.consignados + r.associacoes + r.outrosDescontos + facultativa
      return soma === 0 ? 'Nenhum' : `${reais(soma)} por mês`
    }
    case 'abono':
      return r.abono ? 'Recebe' : 'Não recebe'
    case 'vantagens':
      return r.vantagensPessoais === 0 ? 'Nenhuma' : reais(r.vantagensPessoais)
  }
}
