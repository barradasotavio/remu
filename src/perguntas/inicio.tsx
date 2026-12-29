import { CaretLeftIcon } from '@phosphor-icons/react'
import { useEffect } from 'react'
import { Navigate } from 'react-router'
import { useHoje } from '../comum/hoje'
import { Barra } from '../pecas/barra'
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

  return (
    <>
      <Barra
        inicio={
          etapa > 1
            ? <button type="button" className="bt txt volta" onClick={() => { voltar() }}><CaretLeftIcon className="icone" weight="bold" aria-hidden />Voltar</button>
            : <span className="meio">Simulador</span>
        }
        fim={<span className="sec peq">Pergunta {Math.min(3, etapa)} de 3</span>}
      />
      <form
        className="inicio"
        onSubmit={(e) => {
          e.preventDefault()
          if (definicao.pronta?.(edicao.d) ?? true) aplicar(definicao.concluir?.(edicao.d, hoje) ?? { tipo: 'fim', d: edicao.d })
        }}
      >
        <main><Pergunta edicao={edicao} lugar="pagina" funcaoSuposta /></main>
        <div className="pes">
          <button type="submit" className="bt pri largo" disabled={!(definicao.pronta?.(edicao.d) ?? true)}>{definicao.botao?.(edicao.d, hoje) ?? 'Continuar'}</button>
          {outro && <button type="button" className="bt txt largo" onClick={() => { aplicar(outro.concluir(edicao.d, hoje)) }}>{outro.rotulo}</button>}
        </div>
      </form>
    </>
  )
}
