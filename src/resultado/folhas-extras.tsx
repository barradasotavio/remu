import { maiuscula, mesEAno, MESES, nomeDoMes, reais } from '../comum/formato'
import { iniciosDe } from '../motor/vigencia'
import { lerData, primeiroDia, ultimoDia, type Competencia, type Data } from '../motor/datas'
import { parametros } from '../parametros/index'
import { calcularMes, primeiroMesDeFerias, valorDe, type Codigo } from '../motor/index'
import { LinhaDeControle, Menu } from '../pecas/controles'
import { FolhaDeLeitura } from '../pecas/folhas'
import { Grupo, Linha, LinhaDeContagem, NotaDoGrupo, Parcelas, Secao } from '../pecas/listas'
import { Apoio, Nota } from '../pecas/textos'
import { useLoja } from '../respostas/loja'
import type { Ano } from '../respostas/modelo'
import { anoMesAMes, decimoDoAno, feriasDoAno, mesDasFeriasEm, type Simulacao } from '../respostas/situacao'
import { quantosMeses } from './extras'

interface Props {
  readonly simulacao: Simulacao
  readonly ano: Ano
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
            <Parcelas itens={[{ titulo: maiuscula(nomeDoMes(parcelas.mes)), valor: parcelas.adiantamento.liquido }, { titulo: 'Dezembro', valor: parcelas.dezembro }]} />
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

function MenuDasFerias({ simulacao, ano }: Props) {
  const { responder } = useLoja()
  const primeiro = primeiroMesDeFerias(simulacao.situacao, ano) ?? 1
  return (
    <LinhaDeControle titulo="Início das férias">
      <Menu
        rotulo="Início das férias"
        valor={mesDasFeriasEm(simulacao, ano) ?? 0}
        mudar={(mes) => { responder({ ...simulacao.respostas, mesDasFerias: mes === 0 ? null : mes }) }}
        opcoes={[{ valor: 0, rotulo: 'Não sei' }, ...MESES.map((rotulo, i) => ({ valor: i + 1, rotulo })).filter((o) => o.valor >= primeiro)]}
      />
    </LinhaDeControle>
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
            <MenuDasFerias simulacao={simulacao} ano={ano} />
            {comMes && (
              <>
                <Linha titulo="Pagamento">{mesEAno(ferias.pagamento)}</Linha>
                <Linha titulo="Líquido do mês, com o adicional" total>{reais(ferias.folha.liquido)}</Linha>
              </>
            )}
          </Grupo>
          <NotaDoGrupo>
            {comMes ? `Vale para férias aprovadas até o dia ${ferias.pagamento.mes === 12 ? 10 : 15} do mês do pagamento.` : 'Com os valores de dezembro. Escolha o mês para ver quando o dinheiro entra.'}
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

/** O que o "E se…?" muda a partir daquele mês. */
function mudancasDoMes({ cenario, situacao }: Simulacao, c: Competencia): string[] {
  const comeca = (tema: 'vencimentos' | 'funcoes') => (cenario.publicacaoDoPl === null ? undefined : iniciosDe(parametros[tema], cenario).find((d) => d >= primeiroDia(c) && d <= ultimoDia(c)))
  const desde = (d: Data) => { const { dia } = lerData(d); return dia === 1 ? '' : ` desde o dia ${dia}` }
  const [reajuste, funcoes] = [comeca('vencimentos'), situacao.funcao.nivel > 0 ? comeca('funcoes') : undefined]
  return [
    ...(reajuste === undefined ? [] : [`Reajuste${desde(reajuste)}`]),
    ...(funcoes === undefined ? [] : [`Função maior${desde(funcoes)}`]),
  ]
}

export function FolhaMesAMes({ simulacao, ano }: Props) {
  const { meses, total } = anoMesAMes(simulacao, ano)
  const temDireito = primeiroMesDeFerias(simulacao.situacao, ano) !== null
  const comFerias = meses.some((m) => m.ferias !== 0)
  return (
    <FolhaDeLeitura titulo={`${ano} mês a mês`}>
      <Apoio>Líquido de cada mês, já com 13º e férias.</Apoio>
      {temDireito && (
        <section>
          <Grupo><MenuDasFerias simulacao={simulacao} ano={ano} /></Grupo>
          <NotaDoGrupo>
            {simulacao.respostas.mesDasFerias === 1
              ? 'Com férias em janeiro, o adicional sai em dezembro do ano anterior.'
              : comFerias ? 'O adicional sai no mês anterior.' : 'Escolha o mês para somar o adicional de férias.'}
          </NotaDoGrupo>
        </section>
      )}
      <Grupo>
        {meses.map((m) => {
          const partes = [m.decimoTerceiro !== 0 && (m.mes === 12 ? 'resto do 13º' : '40% do 13º'), m.ferias !== 0 && 'adicional de férias'].filter((x) => x !== false)
          const detalhe = [partes.length > 0 && `Com ${partes.join(' e ')}`, m.mudouDePadrao && `Padrão ${m.padrao}`, ...mudancasDoMes(simulacao, { ano, mes: m.mes })].filter((x) => x !== false).join('. ')
          return <Linha key={m.mes} titulo={maiuscula(nomeDoMes(m.mes))} detalhe={detalhe}>{reais(m.recebido)}</Linha>
        })}
        <Linha titulo={`Total em ${ano}`} total>{reais(total)}</Linha>
      </Grupo>
    </FolhaDeLeitura>
  )
}
