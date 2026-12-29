import { CaretRightIcon } from '@phosphor-icons/react'
import { mesEAno, reais } from '../comum/formato'
import type { Ano } from '../respostas/modelo'
import { decimoDoAno, feriasDoAno, mesDasFeriasEm, type Simulacao } from '../respostas/situacao'

export const quantosMeses = (n: number): string => (n === 1 ? '1 mês' : `${n} meses`)

export function Extras({ simulacao, ano, abrir }: { simulacao: Simulacao; ano: Ano; abrir: (folha: string) => void }) {
  const decimo = decimoDoAno(simulacao, ano)
  const ferias = feriasDoAno(simulacao, ano)
  const comMes = mesDasFeriasEm(simulacao, ano) !== null
  const linha = (folha: string, titulo: string, detalhe: string, valor: number) => (
    <button type="button" className="linha toca" aria-haspopup="dialog" onClick={() => { abrir(folha) }}>
      <span className="rot"><span>{titulo}</span><span className="sec peq">{detalhe}</span></span>
      <span className="val num">{reais(valor)}</span>
      <CaretRightIcon className="icone sec" weight="bold" aria-hidden />
    </button>
  )
  return (
    <section aria-labelledby="t-extras">
      <h2 className="tit" id="t-extras">13º e férias em {ano}</h2>
      <div className="grupo">
        {linha(
          'decimo-terceiro',
          '13º salário',
          ano > 2026 ? 'Em janeiro e dezembro' : decimo.avosDoCargo < 12 ? `Proporcional a ${quantosMeses(decimo.avosDoCargo)}` : 'Valor do ano todo',
          decimo.folha.liquido,
        )}
        {ferias
          ? linha('ferias', 'Adicional de férias', comMes ? `Em ${mesEAno(ferias.pagamento)}` : 'No mês anterior às férias', ferias.liquido)
          : <div className="linha"><span className="rot"><span>Adicional de férias</span><span className="sec peq">Depois de 12 meses de exercício</span></span></div>}
        <button type="button" className="linha toca acao" aria-haspopup="dialog" onClick={() => { abrir('mes-a-mes') }}>Ver {Math.max(2027, ano)} mês a mês</button>
      </div>
      <p className="nota rodape">Valores líquidos, além do salário do mês.</p>
    </section>
  )
}
