import { CalendarDotsIcon } from '@phosphor-icons/react'
import { maiuscula, mesEAno, MESES, nomeDoMes, reais } from '../comum/formato'
import { useTela } from '../comum/tela'
import { lerData, primeiroDia, ultimoDia, type Competencia, type Data } from '../motor/datas'
import { primeiroMesDeFerias, type MesCompleto } from '../motor/index'
import { iniciosDe } from '../motor/vigencia'
import { parametros } from '../parametros/index'
import { LinhaDeControle, Menu } from '../pecas/controles'
import { CartaoDoTotal, Destaque } from '../pecas/destaque'
import { Grupo, Linha, LinhaDeBotao, Secao } from '../pecas/listas'
import { useLoja } from '../respostas/loja'
import { anoCompleto, anosDe, comFerias, decimoDoAno, feriasDoAno, mesDasFeriasEm, type Simulacao } from '../respostas/situacao'
import { doQueSeSoma } from './frases'

/** O ano em um cartão, que leva ao detalhamento. */
export const CartaoDoAno = ({ simulacao, ano, abrir }: { simulacao: Simulacao; ano: number; abrir: () => void }) => (
  <CartaoDoTotal titulo={`Você recebe em ${ano}`} valor={reais(anoCompleto(simulacao, ano).recebido)} icone={<CalendarDotsIcon weight="bold" aria-hidden />} acao="Veja e edite o detalhamento mensal" aoTocar={abrir} />
)

const [NAO_SEI, NENHUM] = [0, 13]

function PrimeiroPeriodo({ simulacao, ano }: { simulacao: Simulacao; ano: number }) {
  const { responder } = useLoja()
  const { situacao, respostas } = simulacao
  const primeiro = primeiroMesDeFerias(situacao, ano) ?? 1
  return (
    <LinhaDeControle titulo="1º período de férias">
      <Menu
        rotulo="1º período de férias"
        valor={respostas.ferias[ano] === 'nenhuma' ? NENHUM : mesDasFeriasEm(simulacao, ano) ?? NAO_SEI}
        mudar={(v) => { responder(comFerias(respostas, ano, v === NAO_SEI ? null : v === NENHUM ? 'nenhuma' : v)) }}
        opcoes={[{ valor: NAO_SEI, rotulo: 'Não sei' }, { valor: NENHUM, rotulo: 'Nenhum' }, ...MESES.map((rotulo, i) => ({ valor: i + 1, rotulo })).filter((o) => o.valor >= primeiro)]}
      />
    </LinhaDeControle>
  )
}

function DecimoEFerias({ simulacao, ano, abrir }: { simulacao: Simulacao; ano: number; abrir: (folha: string) => void }) {
  const soDezembro = ano === 2026
  const temDireito = primeiroMesDeFerias(simulacao.situacao, ano) !== null
  const ferias = feriasDoAno(simulacao, ano)
  const quandoSaiOAdicional = () => {
    if (soDezembro) return 'Fora do valor de dezembro'
    return ferias && mesDasFeriasEm(simulacao, ano) !== null ? `Em ${mesEAno(ferias.pagamento)}` : 'Estimado, sem o mês'
  }
  return (
    <Secao nivel="h2" id="t-extras" titulo="13º e férias" nota={temDireito && !soDezembro ? `Vale só para ${ano}. O adicional sai no mês anterior ao do 1º período.` : undefined}>
      <Grupo>
        <LinhaDeBotao titulo="13º salário" detalhe={soDezembro ? 'Fora do valor de dezembro' : 'Em janeiro e dezembro'} seta abreFolha aoTocar={() => { abrir('decimo-terceiro') }}>{reais(decimoDoAno(simulacao, ano).folha.liquido)}</LinhaDeBotao>
        {ferias
          ? <LinhaDeBotao titulo="Adicional de férias" detalhe={quandoSaiOAdicional()} seta abreFolha aoTocar={() => { abrir('ferias') }}>{reais(ferias.liquido)}</LinhaDeBotao>
          : temDireito ? <Linha titulo="Adicional de férias">{reais(0)}</Linha> : <Linha titulo="Adicional de férias" detalhe="Depois de 12 meses de exercício" />}
        {temDireito && !soDezembro && <PrimeiroPeriodo simulacao={simulacao} ano={ano} />}
      </Grupo>
    </Secao>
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
const detalheDoMes = (simulacao: Simulacao, ano: number, m: MesCompleto): string =>
  [doQueSeSoma(m, ano), ...(m.mudouDePadrao ? [`Padrão ${m.padrao}`] : []), ...mudancasDoMes(simulacao, { ano, mes: m.mes })].filter((x) => x !== '').join('. ')

interface Props {
  readonly simulacao: Simulacao
  readonly quando: Competencia
  readonly frase: string
  readonly escolher: (mes: number) => void
  readonly abrir: (folha: string) => void
}

/** O ano: 13º e férias são dele; o resto é de cada mês. */
export function VisaoDoAno({ simulacao, quando: { ano, mes }, frase, escolher, abrir }: Props) {
  const { regular } = useTela()
  const { verMes } = useLoja()
  const { meses, feriasSemMes, bruto, recebido } = anoCompleto(simulacao, ano)
  return (
    <>
      <Destaque
        id="titulo-do-ano"
        titulo={`Você recebe em ${ano === 2026 ? 'dezembro de ' : ''}${ano}`}
        comControle={<><span>Você recebe em{ano === 2026 && ' dezembro de'}</span> <Menu rotulo="Ano" valor={ano} mudar={(a) => { verMes({ ano: a, mes: a === 2026 ? 12 : mes }) }} opcoes={anosDe(simulacao.respostas).map((a) => ({ valor: a, rotulo: String(a) }))} /></>}
        valor={reais(recebido)}
        detalhe={`Bruto de ${reais(bruto)}`}
        frase={frase}
        aoTocar={() => { abrir('calculo') }}
      />
      <DecimoEFerias simulacao={simulacao} ano={ano} abrir={abrir} />
      <Secao nivel="h2" id="t-meses" titulo="Mês a mês" nota="Abra um mês para ver as rubricas e informar horas extras, sessão noturna ou faltas.">
        <Grupo>
          {feriasSemMes && <Linha titulo="Sem mês definido" detalhe="Adicional de férias">{reais(feriasSemMes.liquido)}</Linha>}
          {meses.map((m) => (
            <LinhaDeBotao key={m.mes} titulo={maiuscula(nomeDoMes(m.mes))} detalhe={detalheDoMes(simulacao, ano, m)} seta atual={regular && m.mes === mes} aoTocar={() => { escolher(m.mes) }}>{reais(m.recebido)}</LinhaDeBotao>
          ))}
        </Grupo>
      </Secao>
    </>
  )
}
