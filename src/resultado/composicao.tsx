import type { ReactNode } from 'react'
import { mesEAno } from '../comum/formato'
import { useTela } from '../comum/tela'
import type { Competencia } from '../motor/datas'
import type { Codigo, Folha } from '../motor/index'
import { valorDe } from '../motor/index'
import { FolhaDeLeitura } from '../pecas/folhas'
import { Parcelas, type Parcela } from '../pecas/listas'

const REMUNERACAO: readonly (readonly [Codigo, string])[] = [
  ['vencimento', 'Vencimento'],
  ['gdae', 'Desempenho (GDAE)'],
  ['gal', 'Atividade legislativa (GAL)'],
  ['gal-consultor', 'Acréscimo de consultor'],
  ['especializacao', 'Especialização (AE)'],
  ['vpi', 'VPI'],
  ['vantagens-pessoais', 'Vantagens pessoais'],
  ['funcao', 'Função comissionada'],
]
const DESCONTOS: readonly (readonly [Codigo, string])[] = [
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

const linhas = (folha: Folha, lista: typeof REMUNERACAO, sinal: 1 | -1): Parcela[] => lista.map(([codigo, titulo]) => ({ titulo, valor: sinal * valorDe(folha, codigo) }))

/** Com todas as rubricas, cada bloco termina no seu total. */
function Rubricas({ folha, completa, children }: { folha: Folha; completa: boolean; children?: ReactNode }) {
  const remuneracao = linhas(folha, REMUNERACAO, 1)
  const blocos: readonly (readonly Parcela[])[] = [
    [
      ...(completa ? remuneracao : []),
      { titulo: 'Remuneração', valor: remuneracao.reduce((s, p) => s + p.valor, 0), total: true },
    ],
    [...(completa ? linhas(folha, DESCONTOS, -1) : []), { titulo: 'Descontos', valor: -folha.descontos, total: true }],
    [
      { titulo: 'Abono de permanência', valor: valorDe(folha, 'abono-de-permanencia') },
      { titulo: 'Auxílio-alimentação', valor: valorDe(folha, 'auxilio-alimentacao') },
      { titulo: 'Auxílio-creche', valor: valorDe(folha, 'pre-escolar') },
      { titulo: 'Líquido', valor: folha.liquido, total: true },
    ],
  ]
  return completa
    ? <div className="pilha">{blocos.map((itens, i) => <div key={i} className="grupo"><Parcelas itens={itens} /></div>)}</div>
    : <div className="grupo"><Parcelas itens={blocos.flat()} />{children}</div>
}

export const FolhaDasRubricas = ({ folha, quando }: { folha: Folha; quando: Competencia }) => (
  <FolhaDeLeitura titulo={`Rubricas de ${mesEAno(quando)}`}>
    <Rubricas folha={folha} completa />
  </FolhaDeLeitura>
)

/** No desktop, mostra todas as rubricas. No celular, só os totais, e as rubricas abrem em uma folha. */
export function Composicao({ folha, quando, abrir }: { folha: Folha; quando: Competencia; abrir: (folha: string) => void }) {
  const { regular } = useTela()
  return (
    <section aria-labelledby="t-comp">
      <h2 className="tit" id="t-comp">Composição em {mesEAno(quando)}</h2>
      <Rubricas folha={folha} completa={regular}>
        <button type="button" className="linha toca acao" aria-haspopup="dialog" onClick={() => { abrir('rubricas') }}>Mostrar cada rubrica</button>
      </Rubricas>
      <p className="nota rodape">Estimativa com GDAE de 40%.</p>
    </section>
  )
}
