import { useState } from 'react'
import { useTela } from '../comum/tela'
import type { Codigo, Folha } from '../motor/index'
import { valorDe } from '../motor/index'
import { Parcelas, type Parcela } from '../pecas/listas'
import type { Pergunta } from '../respostas/modelo'

const REMUNERACAO: readonly (readonly [Codigo, string])[] = [
  ['vencimento', 'Vencimento'],
  ['gdae', 'Gratificação de desempenho (GDAE)'],
  ['gal', 'Gratificação legislativa (GAL)'],
  ['gal-consultor', 'Acréscimo de consultor na GAL'],
  ['especializacao', 'Adicional de especialização'],
  ['vpi', 'VPI'],
  ['vantagens-pessoais', 'Vantagens pessoais'],
  ['funcao', 'Função comissionada'],
]
const DESCONTOS: readonly (readonly [Codigo, string])[] = [
  ['corte-do-teto', 'Corte pelo teto constitucional'],
  ['psss', 'Previdência (PSSS)'],
  ['legisprev', 'LegisPrev'],
  ['legisprev-facultativa', 'LegisPrev facultativa'],
  ['imposto-de-renda', 'Imposto de renda'],
  ['pensao', 'Pensão alimentícia'],
  ['pro-saude', 'Pró-Saúde, mensalidade'],
  ['coparticipacao', 'Pró-Saúde, coparticipação'],
  ['sindilegis', 'Sindilegis (estimativa)'],
  ['consignados', 'Empréstimos consignados'],
  ['associacoes', 'Associações'],
  ['outros-descontos', 'Outros descontos'],
]
const AINDA_FORA: Partial<Record<Pergunta, string>> = {
  familia: 'família',
  'pro-saude': 'Pró-Saúde',
  sindilegis: 'Sindilegis',
  pensao: 'pensão alimentícia',
  descontos: 'outros descontos',
}

export function Composicao({ folha, ano, fila }: { folha: Folha; ano: number; fila: readonly Pergunta[] }) {
  const { regular } = useTela()
  const [aberta, setAberta] = useState(false)
  const completa = regular || aberta
  const linhas = (lista: typeof REMUNERACAO, sinal: 1 | -1): Parcela[] => lista.map(([codigo, titulo]) => ({ titulo, valor: sinal * valorDe(folha, codigo) }))
  const remuneracao = linhas(REMUNERACAO, 1)
  const fora = fila.flatMap((p) => AINDA_FORA[p] ?? [])
  return (
    <section aria-labelledby="t-comp">
      <h2 className="tit" id="t-comp">Composição em {ano}</h2>
      <div className="grupo" id="composicao">
        {completa && <Parcelas itens={remuneracao} />}
        <Parcelas
          itens={[
            { titulo: 'Remuneração', valor: remuneracao.reduce((s, p) => s + p.valor, 0), total: true },
            { titulo: 'Abono de permanência', valor: valorDe(folha, 'abono-de-permanencia') },
          ]}
        />
        {completa && <Parcelas itens={linhas(DESCONTOS, -1)} />}
        <Parcelas
          itens={[
            { titulo: 'Descontos', valor: -folha.descontos, total: true },
            { titulo: 'Auxílio-alimentação', valor: valorDe(folha, 'auxilio-alimentacao') },
            { titulo: 'Auxílio-creche (pré-escolar)', valor: valorDe(folha, 'pre-escolar') },
            { titulo: 'Líquido', valor: folha.liquido, total: true },
          ]}
        />
      </div>
      {!regular && (
        <button type="button" className="bt txt ml-2" aria-expanded={aberta} aria-controls="composicao" onClick={() => { setAberta(!aberta) }}>
          {aberta ? 'Mostrar menos' : 'Mostrar cada parcela'}
        </button>
      )}
      <p className="nota rodape">
        Estimativa com GDAE de 40%.{fora.length > 0 && ` Ainda não considera: ${fora.join(', ')}.`}
        {valorDe(folha, 'sindilegis') > 0 && ' A base do Sindilegis ainda não foi confirmada na folha.'}
      </p>
    </section>
  )
}
