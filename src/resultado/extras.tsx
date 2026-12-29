import { mesEAno, reais } from '../comum/formato'
import { Grupo, Linha, LinhaDeBotao, Secao } from '../pecas/listas'
import type { Ano } from '../respostas/modelo'
import { decimoDoAno, feriasDoAno, mesDasFeriasEm, type Simulacao } from '../respostas/situacao'

export const quantosMeses = (n: number): string => (n === 1 ? '1 mês' : `${n} meses`)

export function Extras({ simulacao, ano, abrir }: { simulacao: Simulacao; ano: Ano; abrir: (folha: string) => void }) {
  const decimo = decimoDoAno(simulacao, ano)
  const ferias = feriasDoAno(simulacao, ano)
  const comMes = mesDasFeriasEm(simulacao, ano) !== null
  const linha = (folha: string, titulo: string, detalhe: string | undefined, valor: number) => (
    <LinhaDeBotao titulo={titulo} detalhe={detalhe} seta abreFolha aoTocar={() => { abrir(folha) }}>{reais(valor)}</LinhaDeBotao>
  )
  return (
    <Secao nivel="h2" id="t-extras" titulo={`13º e férias em ${ano}`}>
      <Grupo>
        {linha(
          'decimo-terceiro',
          '13º salário',
          ano === 2026 && decimo.avosDoCargo < 12 ? `Proporcional a ${quantosMeses(decimo.avosDoCargo)}` : undefined,
          decimo.folha.liquido,
        )}
        {ferias
          ? linha('ferias', 'Adicional de férias', comMes ? `Em ${mesEAno(ferias.pagamento)}` : undefined, ferias.liquido)
          : <Linha titulo="Adicional de férias" detalhe="Depois de 12 meses de exercício" />}
        <LinhaDeBotao titulo={`Ver ${Math.max(2027, ano)} mês a mês`} tom="acao" abreFolha aoTocar={() => { abrir('mes-a-mes') }} />
      </Grupo>
    </Secao>
  )
}
