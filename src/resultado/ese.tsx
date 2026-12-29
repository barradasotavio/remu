import { percentual, reais } from '../comum/formato'
import { valorDe, type NivelFuncao } from '../motor/index'
import { Chave, LinhaDeControle, Menu, Segmentado } from '../pecas/controles'
import { useLoja } from '../respostas/loja'
import { CENARIO_VAZIO } from '../respostas/modelo'
import { cenarioDe, folhaDoAno, podeTerAcrescimo, temMudanca, type Simulacao } from '../respostas/situacao'
import { LIMITE_DE_TITULOS, milesimosDo, nomeDaFuncao, somaDosTitulos } from '../respostas/textos'

export function ESe({ simulacao }: { simulacao: Simulacao }) {
  const { cenario, ano, mudarCenario } = useLoja()
  const { respostas: r } = simulacao
  const ligado = temMudanca(cenario)
  const referencia = Math.max(2027, ano)
  const folha = folhaDoAno(simulacao, referencia)
  const diferenca = folha.liquido - folhaDoAno({ ...simulacao, cenario: cenarioDe(CENARIO_VAZIO) }, referencia).liquido
  const pontos = Math.min(LIMITE_DE_TITULOS, somaDosTitulos(r))
  const comMestrado = Math.min(LIMITE_DE_TITULOS, somaDosTitulos(r) + milesimosDo('mestrado'))
  const noLimite = pontos === LIMITE_DE_TITULOS
  return (
    <section aria-labelledby="t-ese">
      <h2 className="tit" id="t-ese">E se…?</h2>
      <div className="grupo">
        <Chave titulo="O reajuste da Câmara for sancionado" detalhe="5% ao ano até 2030 e funções maiores em 2027" ligada={cenario.pl} mudar={(pl) => { mudarCenario({ pl }) }} />
        <div className="linha">
          <span className="rot">Houver outro reajuste por ano</span>
          <Segmentado
            rotulo="Outro reajuste por ano"
            valor={cenario.indice}
            mudar={(indice) => { mudarCenario({ indice }) }}
            opcoes={([0, 3, 4, 5] as const).map((n) => ({ valor: n, rotulo: n === 0 ? 'Nenhum' : `${n}%` }))}
          />
        </div>
        {!r.titulos.some((t) => t.titulo === 'mestrado') && (
          <Chave
            titulo="Eu concluir um mestrado"
            detalhe={noLimite ? `O adicional já está no limite de ${percentual(LIMITE_DE_TITULOS)}` : `O adicional vai de ${percentual(pontos)} para ${percentual(comMestrado)}`}
            desativada={noLimite && !cenario.mestrado}
            ligada={cenario.mestrado}
            mudar={(mestrado) => { mudarCenario({ mestrado }) }}
          />
        )}
        <LinhaDeControle titulo="Eu mudar de função">
          <Menu
            rotulo="Eu mudar de função"
            valor={cenario.funcao ?? -1}
            mudar={(n) => { mudarCenario({ funcao: n === -1 ? null : (n as NivelFuncao) }) }}
            opcoes={[
              { valor: -1, rotulo: 'Não mudar' },
              ...[0, 1, 2, 3, 4, 5, 6].filter((n) => n !== r.funcao.nivel || n === cenario.funcao).map((n) => ({ valor: n, rotulo: nomeDaFuncao(n) })),
            ]}
          />
        </LinhaDeControle>
        {ligado && (
          <div className="linha total dif">
            <span className="rot">Diferença em {referencia}</span>
            <span className="val num">{(diferenca > 0 ? '+ ' : '') + reais(diferenca)}</span>
          </div>
        )}
      </div>
      {(cenario.funcao ?? 0) > 0 && r.funcao.nivel === 0 && podeTerAcrescimo(r) && <p className="nota rodape">Com função, o acréscimo de consultor deixa de ser pago.</p>}
      {ligado && valorDe(folha, 'corte-do-teto') > 0 && <p className="nota rodape">O teto constitucional limita este valor.</p>}
      {ligado
        ? <button type="button" className="bt txt ml-2" onClick={() => { mudarCenario(CENARIO_VAZIO) }}>Desfazer todas as mudanças</button>
        : <p className="nota rodape">As mudanças valem a partir de 2027.</p>}
    </section>
  )
}
