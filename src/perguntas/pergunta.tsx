import { WarningCircleIcon } from '@phosphor-icons/react'
import { useEffect, useRef, type ReactNode } from 'react'
import { useHoje } from '../comum/hoje'
import { TituloDaFolha } from '../pecas/folhas'
import { DEFINICOES } from './definicoes'
import { passoAtual, useEdicao, type Edicao } from './edicao'

/** `pagina`: h1. `painel`: h2 ao lado do resultado. `folha`: título da gaveta. */
type Lugar = 'pagina' | 'painel' | 'folha'

export function Pergunta({ edicao, lugar, funcaoSuposta, children }: { edicao: Edicao; lugar: Lugar; funcaoSuposta: boolean; children?: ReactNode }) {
  const hoje = useHoje()
  const { mudar, ir, voltar } = useEdicao()
  const caixa = useRef<HTMLDivElement>(null)
  const passo = passoAtual(edicao)
  const definicao = DEFINICOES[passo]
  const titulo = definicao.titulo(edicao.d, hoje)
  const descricao = definicao.descricao?.(edicao.d) ?? ''

  // Cada etapa nova começa no título, para o leitor de tela anunciá-la.
  useEffect(() => {
    const alvo = caixa.current?.querySelector<HTMLElement>('[data-titulo]')
    alvo?.focus({ preventScroll: true })
    alvo?.closest('.corpo')?.scrollTo(0, 0)
    if (lugar === 'pagina') window.scrollTo(0, 0)
    if (lugar === 'painel') alvo?.scrollIntoView({ block: 'nearest' })
  }, [passo, lugar])

  return (
    <div className="pergunta" ref={caixa}>
      <div className="cab">
        {lugar === 'pagina' && <h1 tabIndex={-1} data-titulo>{titulo}</h1>}
        {lugar === 'painel' && <h2 tabIndex={-1} data-titulo id="titulo-do-painel">{titulo}</h2>}
        {lugar === 'folha' && <TituloDaFolha className="outline-none">{titulo}</TituloDaFolha>}
        {descricao !== '' && <p className="sec">{descricao}</p>}
      </div>
      <definicao.Corpo d={edicao.d} hoje={hoje} erro={edicao.erro} funcaoSuposta={funcaoSuposta} mudar={mudar} ir={ir} voltar={voltar} />
      <div role="alert">
        {edicao.erro && <p className="msg"><WarningCircleIcon className="icone" weight="bold" aria-hidden />{edicao.erro.texto}</p>}
      </div>
      {children}
    </div>
  )
}
