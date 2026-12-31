import { ChartBarIcon, TableIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { emMil, maiuscula, mesCurto, mesEAno, nomeDoMes, numero, reais } from '../comum/formato'
import { useTela } from '../comum/tela'
import type { Competencia } from '../motor/datas'
import type { Centavos } from '../motor/index'
import { Botao } from '../pecas/botoes'
import { Opcoes, Segmentos } from '../pecas/controles'
import { AvisoDoGrafico, Barras, CartaoDoGrafico, Face, Rolagem, Tabela, Troca } from '../pecas/grafico'
import { Nota } from '../pecas/textos'
import { useLoja } from '../respostas/loja'
import { anosDe, folhaDoMes, semMudancas, ultimoAno, type Simulacao } from '../respostas/situacao'
import { diferencaEmReais, fraseDoMes, nomeDasMudancas } from './frases'

/** Em centavos: abaixo disso, a diferença arredonda para zero no gráfico. */
const MENOR_VISIVEL = 5000
const comSinal = (c: Centavos, escrever: (c: Centavos) => string) => (c > 0 ? '+' : '−') + escrever(Math.abs(c))

interface Ponto {
  readonly quando: Competencia
  readonly liquido: Centavos
  readonly base: Centavos
  readonly diferenca: Centavos
}
const mesmo = (a: Competencia, b: Competencia) => a.ano === b.ano && a.mes === b.mes

const pontoEm = (simulacao: Simulacao, quando: Competencia): Ponto => {
  const [liquido, base] = [simulacao, semMudancas(simulacao)].map((s) => folhaDoMes(s, quando).liquido) as [Centavos, Centavos]
  return { quando, liquido, base, diferenca: liquido - base }
}
/** O futuro começa em 2027: com 2026 na tela, os meses são os de 2027. */
export const anoDosMeses = (ano: number): number => (ano === 2026 ? 2027 : ano)
/** Dezembro de 2026 abre 2027: é a base para ver o que muda primeiro. */
const mesesDe = (ano: number): Competencia[] => [...(ano === 2027 ? [{ ano: 2026, mes: 12 }] : []), ...Array.from({ length: 12 }, (_, i) => ({ ano, mes: i + 1 }))]

const TabelaDe = ({ dados }: { dados: readonly Ponto[] }) => (
  <Tabela
    colunas={['Mês', 'Líquido', 'Diferença']}
    linhas={dados.map((d) => ({ nome: mesEAno(d.quando), curto: mesCurto(d.quando), valores: [numero(d.liquido), d.diferenca === 0 ? '–' : comSinal(d.diferenca, numero)] }))}
  />
)

export function LinhaDoTempo({ simulacao, informarData }: { simulacao: Simulacao; informarData: () => void }) {
  const { ano, mes, verMes } = useLoja()
  const { grande } = useTela()
  const [porMes, setPorMes] = useState(false)
  const [tabela, setTabela] = useState(false)
  // De 2026 só há dezembro: passar por ele não troca o mês das outras barras.
  const [mesDosAnos, setMesDosAnos] = useState(mes)
  if (ano > 2026 && mesDosAnos !== mes) setMesDosAnos(mes)
  const anos = anosDe(simulacao.respostas).map((a) => pontoEm(simulacao, { ano: a, mes: a === 2026 ? 12 : mesDosAnos }))
  const muitosAnos = anos.length > 5
  const anoCurto = (q: Competencia) => (anos.length > 8 ? `’${String(q.ano).slice(2)}` : String(q.ano))
  const aberto = anoDosMeses(ano)
  const doAno = mesesDe(aberto).map((q) => pontoEm(simulacao, q))
  const { progressao } = simulacao.respostas
  const semData = progressao !== null && progressao.desde === null && progressao.padrao < 10

  const grafico = (dados: readonly Ponto[], nome: string, curto: (q: Competencia) => string) =>
    grande
      ? <Opcoes rotulo={nome} valor={dados.find((d) => mesmo(d.quando, { ano, mes }))?.quando ?? null} mudar={verMes} opcoes={dados.map((d) => ({ valor: d.quando, rotulo: maiuscula(mesEAno(d.quando)), detalhe: [reais(d.liquido), d.diferenca !== 0 && `(${diferencaEmReais(d.diferenca)})`].filter((t) => t !== false).join(' ') }))} />
      : <GraficoDe dados={dados} nome={nome} curto={curto} />

  return (
    <CartaoDoGrafico
      titulo={porMes ? `Líquido em ${aberto}` : `Líquido até ${ultimoAno(simulacao.respostas)}`}
      nota={
        <Troca>
          <Face visivel={!tabela && !grande}><Nota>Em milhares de reais, sem 13º e férias</Nota></Face>
          <Face visivel={tabela || grande}><Nota>Sem 13º e férias</Nota></Face>
        </Troca>
      }
      controles={
        <>
          <Segmentos rotulo="Período" valor={porMes} mudar={setPorMes} opcoes={[{ valor: false, rotulo: 'Anos' }, { valor: true, rotulo: 'Meses' }]} />
          <Segmentos rotulo="Ver como" valor={tabela} mudar={setTabela} opcoes={[{ valor: false, rotulo: 'Gráfico', icone: <ChartBarIcon aria-hidden /> }, { valor: true, rotulo: 'Tabela', icone: <TableIcon aria-hidden /> }]} />
        </>
      }
    >
      <Troca>
        <Face visivel={!porMes && tabela}>{muitosAnos ? <Rolagem rotulo="Líquido por ano, tabela"><TabelaDe dados={anos} /></Rolagem> : <TabelaDe dados={anos} />}</Face>
        <Face visivel={!porMes && !tabela}>{grafico(anos, 'Escolha o ano', muitosAnos ? anoCurto : mesCurto)}</Face>
        {/* A lista e a tabela de meses do texto ampliado só entram quando pedidas, por serem longas. */}
        {(!grande || porMes) && (
          <>
            <Face visivel={porMes && tabela}><Rolagem rotulo={`Líquido em ${aberto}, tabela`}><TabelaDe dados={doAno} /></Rolagem></Face>
            <Face visivel={porMes && !tabela}>{grafico(doAno, 'Escolha o mês', (q) => nomeDoMes(q.mes).charAt(0).toUpperCase())}</Face>
          </>
        )}
      </Troca>
      {semData && (
        <AvisoDoGrafico acao={<Botao tipo="texto" rente="dois-lados" aoTocar={informarData}>Informar a data</Botao>}>
          Sem a data da progressão, o padrão fica em {progressao.padrao}.
        </AvisoDoGrafico>
      )}
    </CartaoDoGrafico>
  )
}

/** Nos meses, só tem valor a primeira barra e a que difere da anterior no número mostrado. */
function GraficoDe({ dados, nome, curto }: { dados: readonly Ponto[]; nome: string; curto: (q: Competencia) => string }) {
  const { cenario, ano, mes, verMes } = useLoja()
  const { regular } = useTela()
  const maximo = Math.max(1, ...dados.flatMap((d) => [d.liquido, d.base]))
  const muitas = dados.length > 7
  const comValor = dados.map((d, i) => {
    const anterior = dados[i - 1]
    return !muitas || anterior === undefined || emMil(d.liquido) !== emMil(anterior.liquido)
  })
  // No celular, dois rótulos seguidos não cabem lado a lado: o segundo sobe.
  const emDoisNiveis = muitas && !regular
  const altos = comValor.reduce<boolean[]>((ate, x, i) => [...ate, emDoisNiveis && x && comValor[i - 1] === true && ate[i - 1] !== true], [])
  const aparece = (d: Ponto) => Math.abs(d.diferenca) >= MENOR_VISIVEL
  return (
    <Barras
      nome={nome}
      finas={muitas}
      legenda={`Diferença com ${nomeDasMudancas(cenario)}`}
      legendaVisivel={dados.some(aparece)}
      escolher={(i) => { const d = dados[i]; if (d) verMes(d.quando) }}
      barras={dados.map((d, i) => ({
        chave: mesEAno(d.quando),
        nome: `${maiuscula(mesEAno(d.quando))}: ${reais(d.liquido)}. ${fraseDoMes(d.quando.ano, cenario, d.diferenca)}`,
        curto: curto(d.quando),
        valor: comValor[i] ? emMil(d.liquido) : '',
        // Nos meses, a diferença pareceria o aumento sobre o mês anterior.
        diferenca: muitas || !aparece(d) ? '' : comSinal(d.diferenca, emMil),
        alto: altos[i] === true,
        marcada: mesmo(d.quando, { ano, mes }),
        altura: Math.max(0, aparece(d) ? Math.max(d.liquido, d.base) : d.liquido) / maximo,
        trecho: aparece(d) ? d.diferenca / maximo : 0,
      }))}
    />
  )
}
