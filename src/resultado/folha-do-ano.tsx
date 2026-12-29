import { nomeDoMes, reais } from '../comum/formato'
import { lerData, type Competencia } from '../motor/datas'
import { familiaNoMes } from '../motor/familia'
import { padraoEm, SEM_MUDANCAS } from '../motor/index'
import { parametros, type Fonte } from '../parametros/index'
import { FolhaDeLeitura } from '../pecas/folhas'
import { Linha, Secao } from '../pecas/listas'
import { useLoja } from '../respostas/loja'
import type { Ano } from '../respostas/modelo'
import { padraoNoAno, podeTerAcrescimo, type Simulacao } from '../respostas/situacao'

const quantos = (n: number) => (n === 0 ? 'nenhum' : String(n))

/** O que muda, o que repete 2026 e de onde vêm os valores. */
export function FolhaDoAno({ simulacao, ano }: { simulacao: Simulacao; ano: Ano }) {
  const { cenario: c } = useLoja()
  const { situacao: s, respostas: r } = simulacao
  const muda: [string, string][] = []
  const repete: string[] = []
  const comparar = (nome: string, mudancas: string) => {
    if (mudancas === '') repete.push(nome)
    else muda.push([nome, mudancas])
  }

  const [antes, depois] = [padraoNoAno(simulacao, 2026), padraoNoAno(simulacao, ano)]
  const { proximo } = padraoEm(s.progressao, '2026-12-31')
  if (antes !== depois && proximo) muda.push(['Padrão', `De ${antes} para ${depois}, com progressão em ${nomeDoMes(lerData(proximo).mes)}`])
  const indice = c.indice > 0 ? `${c.indice}% ao ano, do índice escolhido` : ''
  comparar('Vencimentos', c.pl ? '5% ao ano, do reajuste da Câmara' : indice)
  comparar(
    'Funções comissionadas',
    c.pl
      ? `Novos valores do reajuste da Câmara, de fevereiro de 2027${indice && ano > 2027 ? `; ${indice}, a partir de 2028` : ''}`
      : indice,
  )
  repete.push('Auxílio-alimentação', 'Teto constitucional', 'Faixas da previdência e do imposto de renda')

  const dezembro = (a: number): Competencia => ({ ano: a, mes: 12 })
  const [f0, f1] = [familiaNoMes(s, dezembro(2026), SEM_MUDANCAS), familiaNoMes(s, dezembro(ano), SEM_MUDANCAS)]
  if (f0.criancasNoPreEscolar > 0) {
    comparar('Auxílio-creche', f0.criancasNoPreEscolar === f1.criancasNoPreEscolar ? '' : `De ${f0.criancasNoPreEscolar} para ${quantos(f1.criancasNoPreEscolar)}, pela idade dos filhos`)
  }
  if (f0.dependentesNoImposto !== f1.dependentesNoImposto) {
    muda.push(['Dependentes no imposto de renda', `De ${quantos(f0.dependentesNoImposto)} para ${quantos(f1.dependentesNoImposto)}, pela idade`])
  }
  if (s.proSaude) comparar('Mensalidade do Pró-Saúde', f0.proSaude === f1.proSaude ? '' : `De ${reais(f0.proSaude)} para ${reais(f1.proSaude)}, pela idade das pessoas`)
  if (c.mestrado) muda.push(['Adicional de especialização', 'Mestrado a partir de 2027'])
  if (c.funcao !== null) {
    muda.push(['Função', c.funcao === 0 ? 'Nenhuma a partir de 2027' : `FC-${c.funcao} a partir de 2027`])
    if (podeTerAcrescimo(r) && (c.funcao === 0) !== (r.funcao.nivel === 0)) {
      muda.push(['Acréscimo de consultor', c.funcao === 0 ? 'Passa a ser pago, sem a função' : 'Deixa de ser pago, por causa da função'])
    }
  }

  const pl = parametros.vencimentos.find((e) => typeof e.inicio !== 'string')
  const fontes: [string, Fonte | undefined][] = [
    ['Vencimentos', parametros.vencimentos[0]?.fonte],
    ['Reajuste da Câmara', c.pl ? pl?.fonte : undefined],
    ['Funções', r.funcao.nivel > 0 || c.funcao ? parametros.funcoes[0]?.fonte : undefined],
    ['Imposto de renda', parametros.impostoDeRenda[0]?.fonte],
    ['Previdência', parametros.previdencia[0]?.fonte],
    ['Teto constitucional', parametros.teto[0]?.fonte],
    ['Auxílio-alimentação', parametros.auxilioAlimentacao[0]?.fonte],
    ['Auxílio-creche', f0.criancasNoPreEscolar > 0 ? parametros.preEscolar[0]?.fonte : undefined],
    ['Pró-Saúde', s.proSaude ? parametros.proSaude[0]?.fonte : undefined],
    ['Sindilegis', s.sindilegis ? parametros.sindilegis[0]?.fonte : undefined],
  ]
  return (
    <FolhaDeLeitura titulo={`Como calculamos ${ano}`}>
      <p className="sec">
        Ainda não há norma para {ano}. Sem ela, repetimos os valores de 2026.
        {c.pl && ' O reajuste da Câmara é o PL 6.339/2026, com prazo de sanção até 12 de janeiro de 2027. Supomos a publicação nesse dia.'}
      </p>
      <Secao titulo="Muda">{muda.length > 0 ? muda.map(([t, d]) => <Linha key={t} titulo={t} detalhe={d} />) : <Linha titulo="Nada" />}</Secao>
      <Secao titulo="Repete 2026">{repete.map((t) => <Linha key={t} titulo={t} />)}</Secao>
      <Secao titulo="Fontes">
        {fontes.map(([tema, fonte]) =>
          fonte?.url === undefined ? null : (
            <a key={tema} className="linha" href={fonte.url} target="_blank" rel="noopener noreferrer">
              <span className="rot"><span className="acao">{tema}</span><span className="sec peq">{fonte.texto}</span></span>
            </a>
          ),
        )}
      </Secao>
    </FolhaDeLeitura>
  )
}
