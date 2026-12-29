import { ChartBarIcon, TableIcon } from '@phosphor-icons/react'
import { useState, type CSSProperties } from 'react'
import { cn } from '../comum/classes'
import { emMil, maiuscula, mesCurto, mesEAno, nomeDoMes, numero, reais } from '../comum/formato'
import { useTela } from '../comum/tela'
import type { Competencia } from '../motor/datas'
import type { Centavos } from '../motor/index'
import { Opcoes, Segmentos } from '../pecas/controles'
import { useLoja } from '../respostas/loja'
import { ANOS, type Ano } from '../respostas/modelo'
import { folhaDoMes, semMudancas, type Simulacao } from '../respostas/situacao'
import { diferencaEmReais, fraseDoMes, nomeDasMudancas } from './frases'

/** Em centavos: abaixo disso, a diferença arredonda para zero no gráfico. */
const MENOR_VISIVEL = 5000
/** Altura mínima para o tracejado aparecer. O que falta sai da barra: o topo fica no valor certo. */
const MENOR_TRECHO = '6px'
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
export const anoDosMeses = (ano: Ano): Ano => (ano === 2026 ? 2027 : ano)
/** Dezembro de 2026 abre 2027: é a base para ver o que muda primeiro. */
const mesesDe = (ano: number): Competencia[] => [...(ano === 2027 ? [{ ano: 2026, mes: 12 }] : []), ...Array.from({ length: 12 }, (_, i) => ({ ano, mes: i + 1 }))]

function Tabela({ dados }: { dados: readonly Ponto[] }) {
  return (
    <table>
      <thead>
        <tr><th scope="col">Mês</th><th scope="col">Líquido (R$)</th><th scope="col">Diferença (R$)</th></tr>
      </thead>
      <tbody>
        {dados.map((d) => (
          <tr key={mesEAno(d.quando)}>
            <th scope="row" aria-label={mesEAno(d.quando)}>{mesCurto(d.quando)}</th>
            <td data-l="Líquido">{numero(d.liquido)}</td>
            <td data-l="Diferença">{d.diferenca === 0 ? '–' : comSinal(d.diferenca, numero)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const visivel = (sim: boolean) => (sim ? undefined : 'oculto')

export function LinhaDoTempo({ simulacao, informarData }: { simulacao: Simulacao; informarData: () => void }) {
  const { ano, mes, verMes } = useLoja()
  const { grande } = useTela()
  const [porMes, setPorMes] = useState(false)
  const [tabela, setTabela] = useState(false)
  // De 2026 só há dezembro: passar por ele não troca o mês das outras barras.
  const [mesDosAnos, setMesDosAnos] = useState(mes)
  if (ano > 2026 && mesDosAnos !== mes) setMesDosAnos(mes)
  const anos = ANOS.map((a) => pontoEm(simulacao, { ano: a, mes: a === 2026 ? 12 : mesDosAnos }))
  const aberto = anoDosMeses(ano)
  const doAno = mesesDe(aberto).map((q) => pontoEm(simulacao, q))
  const { progressao } = simulacao.respostas
  const semData = progressao !== null && progressao.desde === null && progressao.padrao < 10

  const grafico = (dados: readonly Ponto[], nome: string, curto: (q: Competencia) => string) =>
    grande
      ? <Opcoes rotulo={nome} valor={dados.find((d) => mesmo(d.quando, { ano, mes }))?.quando ?? null} mudar={verMes} opcoes={dados.map((d) => ({ valor: d.quando, rotulo: maiuscula(mesEAno(d.quando)), detalhe: [reais(d.liquido), d.diferenca !== 0 && `(${diferencaEmReais(d.diferenca)})`].filter((t) => t !== false).join(' ') }))} />
      : <Barras dados={dados} nome={nome} curto={curto} />

  return (
    <section className="grupo tempo" aria-labelledby="t-tempo">
      <div className="cab">
        <div>
          <h2 id="t-tempo">{porMes ? `Líquido em ${aberto}` : 'Líquido até 2030'}</h2>
          {/* As duas notas dividem o lugar, para a troca não mudar a altura. */}
          <p className="nota troca">
            <span className={visivel(!tabela && !grande)}>Em milhares de reais, sem 13º e férias</span>
            <span className={visivel(tabela || grande)}>Sem 13º e férias</span>
          </p>
        </div>
        <div className="controles">
          <Segmentos rotulo="Período" valor={porMes} mudar={setPorMes} opcoes={[{ valor: false, rotulo: 'Anos' }, { valor: true, rotulo: 'Meses' }]} />
          <Segmentos rotulo="Ver como" valor={tabela} mudar={setTabela} opcoes={[{ valor: false, rotulo: 'Gráfico', icone: <ChartBarIcon className="icone" aria-hidden /> }, { valor: true, rotulo: 'Tabela', icone: <TableIcon className="icone" aria-hidden /> }]} />
        </div>
      </div>
      {/* Tudo ocupa o mesmo lugar, para nada mudar de posição ao alternar. A lista e a tabela de meses do texto ampliado só entram quando pedidas, por serem longas. */}
      <div className="troca">
        <div className={visivel(!porMes && tabela)}><Tabela dados={anos} /></div>
        <div className={visivel(!porMes && !tabela)}>{grafico(anos, 'Escolha o ano', mesCurto)}</div>
        {(!grande || porMes) && (
          <>
            {/* Treze linhas não cabem na altura do gráfico: elas rolam dentro dela, e o fim esmaecido mostra que há mais. */}
            <div className={cn('tabela-longa', visivel(porMes && tabela))}>
              <div role="region" aria-label={`Líquido em ${aberto}, tabela`} tabIndex={0}><Tabela dados={doAno} /></div>
            </div>
            <div className={visivel(porMes && !tabela)}>{grafico(doAno, 'Escolha o mês', (q) => nomeDoMes(q.mes).charAt(0).toUpperCase())}</div>
          </>
        )}
      </div>
      {semData && (
        <div className="aviso peq">
          <span>Sem a data da progressão, o padrão fica em {progressao.padrao}.</span>
          <button type="button" className="bt txt" onClick={informarData}>Informar a data</button>
        </div>
      )}
    </section>
  )
}

/** Cada barra é também a opção do ano ou do mês. Nos meses, só tem valor a primeira barra e a que difere da anterior no número mostrado. */
function Barras({ dados, nome, curto }: { dados: readonly Ponto[]; nome: string; curto: (q: Competencia) => string }) {
  const { cenario, ano, mes, verMes } = useLoja()
  const { regular } = useTela()
  const maximo = Math.max(1, ...dados.flatMap((d) => [d.liquido, d.base]))
  const altura = (valor: number) => `${(Math.max(0, valor) / maximo) * 100}%`
  const muitas = dados.length > 5
  const comValor = dados.map((d, i) => {
    const anterior = dados[i - 1]
    return !muitas || anterior === undefined || emMil(d.liquido) !== emMil(anterior.liquido)
  })
  const [ganha, perde] = [dados.some((d) => d.diferenca >= MENOR_VISIVEL), dados.some((d) => d.diferenca <= -MENOR_VISIVEL)]
  // No celular, dois rótulos seguidos não cabem lado a lado: o segundo sobe.
  const emDoisNiveis = muitas && !regular
  const altos = comValor.reduce<boolean[]>((ate, x, i) => [...ate, emDoisNiveis && x && comValor[i - 1] === true && ate[i - 1] !== true], [])
  return (
    <fieldset className={muitas ? 'anos muitas' : 'anos'}>
      <legend className="vh">{nome}</legend>
      <div className="colunas" style={{ gridTemplateColumns: `repeat(${dados.length}, minmax(0, 1fr))` }}>
        {dados.map((d, i) => {
          const escolhida = mesmo(d.quando, { ano, mes })
          const comTexto = comValor[i] === true
          const comTrecho = Math.abs(d.diferenca) >= MENOR_VISIVEL
          const trecho = `max(${altura(Math.abs(d.diferenca))}, ${MENOR_TRECHO})`
          return (
            <label key={mesEAno(d.quando)} className="ano">
              <input
                className="vh"
                type="radio"
                name={nome}
                checked={escolhida}
                onChange={() => { verMes(d.quando) }}
                aria-label={`${maiuscula(mesEAno(d.quando))}: ${reais(d.liquido)}. ${fraseDoMes(d.quando.ano, cenario, d.diferenca)}`}
              />
              {/* Nos meses, o rótulo aparece quando o valor muda, e a diferença ali pareceria o aumento sobre o mês anterior. */}
              <span className="mais num" aria-hidden>{muitas || Math.abs(d.diferenca) < MENOR_VISIVEL ? '' : comSinal(d.diferenca, emMil)}</span>
              <span className={cn('valor num', altos[i] === true && 'alto')} style={{ '--vao': 1 - Math.max(d.liquido, d.base) / maximo } as CSSProperties} aria-hidden>{comTexto ? emMil(d.liquido) : ''}</span>
              <span className="trilho" aria-hidden>
                <span className="barra-ano" style={{ height: comTrecho ? `calc(${altura(Math.max(d.liquido, d.base))} - ${trecho})` : altura(d.liquido) }} />
                {comTrecho && <span className={d.diferenca > 0 ? 'trecho ganho' : 'trecho'} style={{ height: trecho }} />}
              </span>
              <span className="rot-ano" aria-hidden>{curto(d.quando)}</span>
            </label>
          )
        })}
      </div>
      {/* O lugar da legenda fica reservado, para ligar uma opção não mudar a altura. */}
      <p className={cn('legenda', visivel(ganha || perde))} aria-hidden><span className={cn('amostra', ganha && 'ganho')} />Diferença com {nomeDasMudancas(cenario)}</p>
    </fieldset>
  )
}
