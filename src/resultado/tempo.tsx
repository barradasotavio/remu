import { lazy, Suspense, useState } from 'react'
import { emMil, numero, reais } from '../comum/formato'
import { useTela } from '../comum/tela'
import { Opcoes } from '../pecas/controles'
import { Protecao } from '../pecas/protecao'
import { useLoja } from '../respostas/loja'
import { ANOS, CENARIO_VAZIO } from '../respostas/modelo'
import { cenarioDe, folhaDoAno, temMudanca, type Simulacao } from '../respostas/situacao'
import { fraseDoAno } from './frases'

const Grafico = lazy(() => import('./grafico'))

export function LinhaDoTempo({ simulacao, informarData }: { simulacao: Simulacao; informarData: () => void }) {
  const { cenario, ano, verAno } = useLoja()
  const { grande } = useTela()
  const [tabela, setTabela] = useState(false)
  const comMudanca = temMudanca(cenario)
  const original = { ...simulacao, cenario: cenarioDe(CENARIO_VAZIO) }
  const dados = ANOS.map((a) => ({
    ano: a,
    liquido: folhaDoAno(simulacao, a).liquido,
    semMudancas: folhaDoAno(original, a).liquido,
    comMarca: comMudanca && a > 2026,
  }))
  const [primeiro, ultimo] = [dados[0]?.liquido ?? 0, dados.at(-1)?.liquido ?? 0]
  const { progressao } = simulacao.respostas
  const semData = progressao !== null && progressao.desde === null && progressao.padrao < 10

  return (
    <section className="grupo tempo" aria-labelledby="t-tempo">
      <h2 id="t-tempo">{primeiro === ultimo ? 'O líquido não muda até 2030' : `O líquido vai de ${emMil(primeiro)} para ${emMil(ultimo)} mil reais até 2030`}</h2>
      <p className="nota">Dezembro de cada ano{tabela || grande ? '' : ', em milhares de reais'}</p>
      {tabela ? (
        <table>
          <thead>
            <tr><th scope="col">Ano</th><th scope="col">Líquido (R$)</th>{comMudanca && <th scope="col">Sem as mudanças (R$)</th>}</tr>
          </thead>
          <tbody>
            {dados.map((d) => (
              <tr key={d.ano}>
                <th scope="row">{d.ano}</th>
                <td data-l="Líquido">{numero(d.liquido)}</td>
                {comMudanca && <td data-l="Sem as mudanças">{numero(d.semMudancas)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      ) : grande ? (
        <Opcoes rotulo="Escolha o ano" valor={ano} mudar={verAno} opcoes={dados.map((d) => ({ valor: d.ano, rotulo: String(d.ano), detalhe: reais(d.liquido) }))} />
      ) : (
        <>
          <fieldset className="anos">
            <legend className="vh">Escolha o ano</legend>
            <div className="grafico" aria-hidden><Protecao><Suspense><Grafico dados={dados} /></Suspense></Protecao></div>
            <div className="colunas">
              {dados.map((d) => (
                <label key={d.ano} className="ano">
                  <input
                    className="vh"
                    type="radio"
                    name="ano"
                    checked={ano === d.ano}
                    onChange={() => { verAno(d.ano) }}
                    aria-label={[`${d.ano}: ${reais(d.liquido)}`, fraseDoAno(d.ano, cenario), d.comMarca ? `Sem as mudanças, ${reais(d.semMudancas)}` : ''].filter((t) => t !== '').join('. ')}
                  />
                  <span className="valor num" aria-hidden>{emMil(d.liquido)}</span>
                  <span className="rot-ano" aria-hidden>{d.ano}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <ul className="legenda nota">
            <li><i />Regras em vigor</li>
            <li><i className="t" />Ano sem norma</li>
            {comMudanca && <li><i className="m" />Sem as mudanças</li>}
          </ul>
        </>
      )}
      {semData && (
        <p className="peq mt-3">
          Sem a data da última progressão, o padrão fica em {progressao.padrao} até 2030.{' '}
          <button type="button" className="bt txt px-0!" onClick={informarData}>Informar a data</button>
        </p>
      )}
      <button type="button" className="bt txt pl-0!" aria-pressed={tabela} onClick={() => { setTabela(!tabela) }}>{tabela ? 'Mostrar gráfico' : 'Mostrar tabela'}</button>
    </section>
  )
}
