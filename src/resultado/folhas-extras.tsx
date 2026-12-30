import { maiuscula, mesEAno, nomeDoMes } from '../comum/formato'
import { calcularMes, valorDe, type Codigo } from '../motor/index'
import { FolhaDeLeitura } from '../pecas/folhas'
import { Grupo, Linha, LinhaDeContagem, NotaDoGrupo, Parcelas, Secao } from '../pecas/listas'
import { Apoio, Nota } from '../pecas/textos'
import { useLoja } from '../respostas/loja'
import { decimoDoAno, feriasDoAno, mesDasFeriasEm, type Simulacao } from '../respostas/situacao'

const quantosMeses = (n: number): string => (n === 1 ? '1 mês' : `${n} meses`)

interface Props {
  readonly simulacao: Simulacao
  readonly ano: number
}

export function FolhaDoDecimo({ simulacao, ano }: Props) {
  const { responder } = useLoja()
  const { respostas: r } = simulacao
  const { folha, avosDoCargo, avosDaFuncao, parcelas } = decimoDoAno(simulacao, ano)
  const valor = (codigo: Codigo) => valorDe(folha, codigo)
  const ajustar = (n: number) => { responder({ ...r, mesesNaFuncaoEm2026: n }) }
  return (
    <FolhaDeLeitura titulo={`13º salário em ${ano}`}>
      <Apoio>
        {ano > 2026
          ? 'Em janeiro, 40% sem descontos. Em dezembro, o resto.'
          : 'Total do ano, já com os descontos.'}
      </Apoio>
      {ano === 2026 && r.funcao.nivel > 0 && (
        <section>
          <Grupo>
            <LinhaDeContagem titulo={`Meses com a FC-${r.funcao.nivel} em 2026`} valor={avosDaFuncao} minimo={0} maximo={avosDoCargo} mudar={ajustar} menos="Menos um mês" mais="Mais um mês" />
          </Grupo>
          <NotaDoGrupo>Conta o mês com 15 dias ou mais na função.</NotaDoGrupo>
        </section>
      )}
      {parcelas && (
        <Secao titulo="Quando você recebe">
          <Grupo>
            <Parcelas itens={[{ titulo: maiuscula(nomeDoMes(parcelas.mes)), valor: parcelas.adiantamento.liquido }, { titulo: 'Dezembro', valor: parcelas.dezembro.liquido }]} />
          </Grupo>
        </Secao>
      )}
      <Secao titulo="Composição" nota={r.pensao?.tipo === 'fixa' ? 'A pensão em valor fixo não entra no 13º. A decisão judicial prevalece.' : undefined}>
        <Grupo>
          <Parcelas
            itens={[
              { titulo: `13º bruto${avosDoCargo < 12 ? `, ${quantosMeses(avosDoCargo)}` : ''}`, valor: valor('decimo-terceiro') },
              { titulo: 'Abono de permanência', valor: valor('abono-de-permanencia') },
              { titulo: 'Previdência (PSSS)', valor: -valor('psss') },
              { titulo: 'LegisPrev', valor: -valor('legisprev') },
              { titulo: 'Imposto de renda', valor: -valor('imposto-de-renda') },
              { titulo: 'Pensão alimentícia', valor: -valor('pensao') },
              { titulo: 'Líquido', valor: folha.liquido, total: true },
            ]}
          />
        </Grupo>
      </Secao>
    </FolhaDeLeitura>
  )
}

export function FolhaDasFerias({ simulacao, ano }: Props) {
  const ferias = feriasDoAno(simulacao, ano)
  if (!ferias) return null
  const comMes = mesDasFeriasEm(simulacao, ano) !== null
  const semFerias = calcularMes(simulacao.situacao, ferias.pagamento, simulacao.cenario)
  const aMais = (codigo: Codigo) => valorDe(semFerias, codigo) - valorDe(ferias.folha, codigo)
  return (
    <FolhaDeLeitura titulo={`Adicional de férias em ${ano}`}>
      <Apoio>Um terço da remuneração, uma vez por ano. Com férias divididas, sai inteiro no primeiro período.</Apoio>
      {ano > 2026 ? (
        <section>
          <Grupo>
            <Linha titulo="Pagamento">{comMes ? mesEAno(ferias.pagamento) : 'Sem mês definido'}</Linha>
          </Grupo>
          <NotaDoGrupo>
            {comMes ? `Vale para férias aprovadas até o dia ${ferias.pagamento.mes === 12 ? 10 : 15} do mês do pagamento.` : 'Com os valores de dezembro. Informe o 1º período para saber o mês.'}
          </NotaDoGrupo>
        </section>
      ) : (
        <Nota>Estimativa com a tabela e o padrão atuais.</Nota>
      )}
      <Secao titulo="Composição">
        <Grupo>
          <Parcelas
            itens={[
              { titulo: 'Um terço da remuneração', valor: ferias.bruto },
              { titulo: 'Imposto de renda a mais no mês', valor: aMais('imposto-de-renda') },
              { titulo: 'Pensão alimentícia', valor: aMais('pensao') },
              { titulo: 'Sindilegis', valor: aMais('sindilegis') },
              { titulo: 'Líquido', valor: ferias.liquido, total: true },
            ]}
          />
        </Grupo>
      </Secao>
    </FolhaDeLeitura>
  )
}
