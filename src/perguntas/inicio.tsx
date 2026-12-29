import { useEffect } from 'react'
import { Navigate } from 'react-router'
import { useHoje } from '../comum/hoje'
import { Botao, BotaoVoltar } from '../pecas/botoes'
import { Pagina } from '../pecas/pagina'
import { Destacado, Detalhe } from '../pecas/textos'
import { comecou, useLoja } from '../respostas/loja'
import { DEFINICOES, type Conclusao } from './definicoes'
import { passoAtual, useEdicao } from './edicao'
import { Pergunta } from './pergunta'

/** As três primeiras perguntas, uma por tela. */
export function Inicio() {
  const hoje = useHoje()
  const { respostas, responder } = useLoja()
  const { edicao, abrir, ir, voltar, concluir } = useEdicao()
  const ja = comecou(respostas)

  useEffect(() => {
    if (!ja) useEdicao.getState().abrir('inicio', 'cargo', useLoja.getState().respostas)
  }, [ja, abrir])

  if (ja) return <Navigate to="/resultado" replace />
  if (edicao?.modo !== 'inicio') return null
  const passo = passoAtual(edicao)
  const definicao = DEFINICOES[passo]
  const { outro } = definicao
  const etapa = edicao.passos.length

  const aplicar = (c: Conclusao) => {
    if (passo === 'cargo') {
      ir('exercicio')
      return
    }
    const fim = concluir(c)
    if (fim) responder(fim.d.r, fim.respondidas)
  }

  const pronta = definicao.pronta?.(edicao.d) ?? true

  return (
    <Pagina
      barra={{
        inicio: etapa > 1 ? <BotaoVoltar aoTocar={() => { voltar() }} /> : <Destacado>Simulador</Destacado>,
        fim: <Detalhe>Pergunta {Math.min(3, etapa)} de 3</Detalhe>,
      }}
      enviar={() => { if (pronta) aplicar(definicao.concluir?.(edicao.d, hoje) ?? { tipo: 'fim', d: edicao.d }) }}
      acoes={
        <>
          <Botao tipo="principal" largo enviar desativado={!pronta}>{definicao.botao?.(edicao.d, hoje) ?? 'Continuar'}</Botao>
          {outro && <Botao tipo="texto" largo aoTocar={() => { aplicar(outro.concluir(edicao.d, hoje)) }}>{outro.rotulo}</Botao>}
        </>
      }
    >
      <Pergunta edicao={edicao} lugar="pagina" funcaoSuposta />
    </Pagina>
  )
}
