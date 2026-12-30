import { mesEAno, nomeDoMes, reais } from '../comum/formato'
import type { Competencia } from '../motor/datas'
import { SEM_AJUSTE, type Ajuste } from '../motor/index'
import { LinhaDeQuantidade } from '../pecas/controles'
import { Destaque } from '../pecas/destaque'
import { Grupo, Parcelas, Secao } from '../pecas/listas'
import { useLoja } from '../respostas/loja'
import { LIMITE_DE_FALTAS, LIMITE_DE_HORAS_A_MENOS, LIMITE_DE_HORAS_EXTRAS, LIMITE_DE_HORAS_NOTURNAS } from '../respostas/modelo'
import { comAjuste, mesCompleto, type Simulacao } from '../respostas/situacao'
import { diferencaEmReais } from './frases'
import { blocosDoMes } from './rubricas'

function Quantidades({ quando, ajuste: a }: { quando: Competencia; ajuste: Ajuste }) {
  const { responder } = useLoja()
  const mudar = (parte: Partial<Ajuste>) => { responder(comAjuste(useLoja.getState().respostas, quando, parte)) }
  return (
    <Grupo>
      <LinhaDeQuantidade titulo="Horas extras" detalhe="Sábado ou ponto facultativo, +50%" valor={a.horas50} maximo={LIMITE_DE_HORAS_EXTRAS - a.horas100} mudar={(horas50) => { mudar({ horas50 }) }} />
      <LinhaDeQuantidade titulo="Horas extras" detalhe="Domingo ou feriado, +100%" valor={a.horas100} maximo={LIMITE_DE_HORAS_EXTRAS - a.horas50} mudar={(horas100) => { mudar({ horas100 }) }} />
      <LinhaDeQuantidade titulo="Horas de sessão noturna" detalhe="Das 19h às 21h, +50% estimado" valor={a.noturnas} maximo={LIMITE_DE_HORAS_NOTURNAS} mudar={(noturnas) => { mudar({ noturnas }) }} />
      <LinhaDeQuantidade titulo="Horas não trabalhadas" detalhe="Atraso ou saída antecipada" valor={a.horasAMenos} maximo={LIMITE_DE_HORAS_A_MENOS} mudar={(horasAMenos) => { mudar({ horasAMenos }) }} />
      <LinhaDeQuantidade titulo="Dias de falta" detalhe="Dia inteiro, sem justificativa" valor={a.faltas} maximo={LIMITE_DE_FALTAS} mudar={(faltas) => { mudar({ faltas }) }} />
    </Grupo>
  )
}

/** O mês, com o que é só dele e todas as rubricas. Sem `abrirCalculo`, fica ao lado do ano. */
export function VisaoDoMes({ simulacao, quando, frase, abrirCalculo }: { simulacao: Simulacao; quando: Competencia; frase?: string; abrirCalculo?: () => void }) {
  const m = mesCompleto(simulacao, quando)
  const semAjuste = mesCompleto({ ...simulacao, respostas: comAjuste(simulacao.respostas, quando, SEM_AJUSTE) }, quando)
  const efeito = m.recebido - semAjuste.recebido
  const nome = nomeDoMes(quando.mes)
  return (
    <>
      <Destaque nivel={abrirCalculo ? 'h1' : 'h2'} id="titulo-do-mes" titulo={`Você recebe em ${mesEAno(quando)}`} valor={reais(m.recebido)} detalhe={`Bruto de ${reais(m.bruto)}`} frase={frase} {...(abrirCalculo ? { aoTocar: abrirCalculo } : {})} />
      <Secao nivel="h2" id="t-ajustes" titulo={`Só em ${nome}`} nota={`${efeito === 0 ? '' : `Muda ${diferencaEmReais(efeito)} no que você recebe. `}Estimativa, com as horas extras pagas em dinheiro e sem compensação das horas não trabalhadas. Na sessão noturna, informe só o que passou da sua jornada semanal.`}>
        <Quantidades quando={quando} ajuste={m.ajuste} />
      </Secao>
      <Secao nivel="h2" id="t-rubricas" titulo={`Rubricas de ${nome}`} nota="Estimativa com GDAE de 40%.">
        <div className="grid gap-5">{blocosDoMes(m).map((itens, i) => <Grupo key={i}><Parcelas itens={itens} /></Grupo>)}</div>
      </Secao>
    </>
  )
}
