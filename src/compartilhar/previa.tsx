import { percentual, reais } from '../comum/formato'
import type { Data } from '../motor/datas'
import { Linha } from '../pecas/listas'
import { folhaDoAno, simular } from '../respostas/situacao'
import { LIMITE_DE_TITULOS, NOME_DO_CARGO, nomeDaFuncao } from '../respostas/textos'
import { aplicarLink, type CenarioDoLink } from './link'

/** O que o link mostra a quem o abre. Serve de prévia e de conteúdo da página recebida. */
export function PreviaDoLink({ link, hoje }: { link: CenarioDoLink; hoje: Data }) {
  const { respostas, cenario } = aplicarLink(link)
  const premissas = [
    link.pl && 'Reajuste da Câmara sancionado',
    link.indice > 0 && `Reajuste de ${link.indice}% ao ano`,
    link.mestrado && 'Mestrado concluído',
    link.novafc !== undefined && `Função: ${nomeDaFuncao(link.novafc).toLowerCase().replace('fc', 'FC')}`,
  ].filter((p) => p !== false)
  return (
    <>
      <div className="grupo">
        <Linha titulo={`Líquido por mês em ${link.ano}`} total>{reais(folhaDoAno(simular(respostas, cenario, hoje), link.ano).liquido)}</Linha>
        <Linha titulo="Cargo">{NOME_DO_CARGO[link.cargo]}</Linha>
        <Linha titulo={`Padrão em ${link.ano}`}>{link.padrao}</Linha>
        <Linha titulo="Função">{nomeDaFuncao(link.fc)}</Linha>
        <Linha titulo="Adicional de especialização">{percentual(Math.min(LIMITE_DE_TITULOS, link.ae))}</Linha>
        <Linha titulo="LegisPrev">{link.legisprev === 0 ? 'Não participa' : percentual(link.legisprev) + (link.legisprevfc && link.fc > 0 ? ', com a função' : '')}</Linha>
        {premissas.map((p) => <Linha key={p} titulo={p} detalhe="Premissa a partir de 2027" />)}
      </div>
      <p className="nota rodape">Supõe previdência limitada ao teto do INSS. Não considera família, plano de saúde, pensão nem outros descontos.</p>
    </>
  )
}
