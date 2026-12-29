import { WarningCircleIcon } from '@phosphor-icons/react'
import { useEffect, useRef } from 'react'
import { useHoje } from '../comum/hoje'
import { DEFINICOES } from './definicoes'
import { passoAtual, useEdicao, type Edicao } from './edicao'

/** `pagina`: h1, a tela toda. `painel`: h2, ao lado do resultado. */
export function Pergunta({ edicao, lugar, funcaoSuposta }: { edicao: Edicao; lugar: 'pagina' | 'painel'; funcaoSuposta: boolean }) {
  const hoje = useHoje()
  const { mudar, ir, voltar } = useEdicao()
  const caixa = useRef<HTMLDivElement>(null)
  const passo = passoAtual(edicao)
  const definicao = DEFINICOES[passo]
  const titulo = definicao.titulo(edicao.d, hoje)
  const descricao = definicao.descricao?.(edicao.d, hoje) ?? ''

  // Cada etapa nova começa no título, para o leitor de tela anunciá-la.
  useEffect(() => {
    const alvo = caixa.current?.querySelector<HTMLElement>('[data-titulo]')
    alvo?.focus({ preventScroll: true })
    if (lugar === 'pagina') window.scrollTo(0, 0)
    else {
      const painel = alvo?.closest('.painel')
      // Com a página rolada, a barra do topo cobriria o começo do painel.
      if (painel && painel.getBoundingClientRect().top < 60) painel.scrollIntoView({ block: 'start' })
    }
  }, [passo, lugar])

  return (
    <div className="pergunta" ref={caixa}>
      <div className="cab">
        {lugar === 'pagina'
          ? <h1 tabIndex={-1} data-titulo id="titulo-da-pergunta">{titulo}</h1>
          : <h2 tabIndex={-1} data-titulo id="titulo-da-pergunta">{titulo}</h2>}
        {descricao !== '' && <p className="sec">{descricao}</p>}
      </div>
      <definicao.Corpo d={edicao.d} base={edicao.base} hoje={hoje} erro={edicao.erro} funcaoSuposta={funcaoSuposta} mudar={mudar} ir={ir} voltar={voltar} />
      <div role="alert">
        {edicao.erro && <p className="msg"><WarningCircleIcon className="icone" weight="bold" aria-hidden />{edicao.erro.texto}</p>}
      </div>
    </div>
  )
}
