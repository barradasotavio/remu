import { valorDe, type Codigo, type Folha, type MesCompleto } from '../motor/index'
import type { Parcela } from '../pecas/listas'

type Lista = readonly (readonly [Codigo, string])[]

const REMUNERACAO: Lista = [
  ['vencimento', 'Vencimento'],
  ['gdae', 'Desempenho (GDAE)'],
  ['gal', 'Atividade legislativa (GAL)'],
  ['gal-consultor', 'Acréscimo de consultor'],
  ['especializacao', 'Especialização (AE)'],
  ['vpi', 'VPI'],
  ['vantagens-pessoais', 'Vantagens pessoais'],
  ['funcao', 'Função comissionada'],
]
const OUTROS_CREDITOS: Lista = [
  ['horas-extras', 'Horas extras'],
  ['sessao-noturna', 'Sessão noturna'],
  ['terco-de-ferias', 'Adicional de férias'],
  ['abono-de-permanencia', 'Abono de permanência'],
  ['auxilio-alimentacao', 'Auxílio-alimentação'],
  ['pre-escolar', 'Auxílio-creche'],
]
const DESCONTOS: Lista = [
  ['faltas', 'Faltas'],
  ['horas-a-menos', 'Horas não trabalhadas'],
  ['corte-do-teto', 'Corte pelo teto'],
  ['psss', 'Previdência (PSSS)'],
  ['legisprev', 'LegisPrev'],
  ['legisprev-facultativa', 'LegisPrev facultativa'],
  ['imposto-de-renda', 'Imposto de renda'],
  ['pensao', 'Pensão alimentícia'],
  ['pro-saude', 'Pró-Saúde'],
  ['coparticipacao', 'Coparticipação'],
  ['sindilegis', 'Sindilegis (estimativa)'],
  ['consignados', 'Consignados'],
  ['associacoes', 'Associações'],
  ['outros-descontos', 'Outros descontos'],
]
const DESCONTOS_DO_DECIMO: Lista = [
  ['psss', 'Previdência do 13º'],
  ['legisprev', 'LegisPrev do 13º'],
  ['imposto-de-renda', 'Imposto de renda do 13º'],
  ['pensao', 'Pensão do 13º'],
]

const linhas = (folha: Folha, lista: Lista, sinal: 1 | -1 = 1): Parcela[] => lista.map(([codigo, titulo]) => ({ titulo, valor: sinal * valorDe(folha, codigo) }))

/** Todas as rubricas do mês, em blocos que terminam no seu total. */
export function blocosDoMes({ folha, decimoTerceiro, bruto, descontos, recebido }: MesCompleto): readonly (readonly Parcela[])[] {
  const remuneracao = linhas(folha, REMUNERACAO)
  const decimo: readonly Parcela[] = decimoTerceiro
    ? [
        { titulo: decimoTerceiro.parte === 'adiantamento' ? '40% do 13º' : 'Resto do 13º', valor: valorDe(decimoTerceiro.folha, 'decimo-terceiro') },
        { titulo: 'Abono de permanência do 13º', valor: valorDe(decimoTerceiro.folha, 'abono-de-permanencia') },
      ]
    : []
  return [
    [...remuneracao, { titulo: 'Remuneração', valor: remuneracao.reduce((t, p) => t + p.valor, 0), total: true }],
    [...linhas(folha, OUTROS_CREDITOS), ...decimo, { titulo: 'Bruto', valor: bruto, total: true }],
    [...linhas(folha, DESCONTOS, -1), ...(decimoTerceiro ? linhas(decimoTerceiro.folha, DESCONTOS_DO_DECIMO, -1) : []), { titulo: 'Descontos', valor: -descontos, total: true }],
    [{ titulo: 'Você recebe', valor: recebido, total: true }],
  ]
}
