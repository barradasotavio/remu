import { InfoIcon } from '@phosphor-icons/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Navigate, useBlocker, useNavigate, useParams } from 'react-router'
import { FolhaDosDados, FolhaDoLink } from '../compartilhar/folhas'
import { umClique } from '../comum/clique'
import { reais } from '../comum/formato'
import { useHoje } from '../comum/hoje'
import { useRolagem, useTela } from '../comum/tela'
import { Barra } from '../pecas/barra'
import { Confirmar, Folha } from '../pecas/folhas'
import { DEFINICOES } from '../perguntas/definicoes'
import { mudou, passoAtual, useEdicao } from '../perguntas/edicao'
import { Editor, SEM_PREVIA } from '../perguntas/editor'
import type { Passo } from '../perguntas/rascunho'
import { criarRascunho } from '../perguntas/rascunho'
import { comecou, useLoja } from '../respostas/loja'
import type { Ano } from '../respostas/modelo'
import { feriasDoAno, folhaDoAno, padraoNoAno, pendentes, simular, type Simulacao } from '../respostas/situacao'
import { NOME_DO_CARGO, resposta } from '../respostas/textos'
import { Composicao } from './composicao'
import { ESe } from './ese'
import { Extras } from './extras'
import { FolhaDoAno } from './folha-do-ano'
import { FolhaDasFerias, FolhaDoDecimo, FolhaMesAMes } from './folhas-extras'
import { fraseDoAno } from './frases'
import { Respostas } from './respostas'
import { LinhaDoTempo } from './tempo'
import { abrirRota, useVoltar } from './voltar'

const EDITANDO = 'responder'

function conteudoDaFolha(folha: string, simulacao: Simulacao, ano: Ano, fechar: () => void): ReactNode {
  switch (folha) {
    case 'ano':
      return ano === 2026 ? null : <FolhaDoAno simulacao={simulacao} ano={ano} />
    case 'decimo-terceiro':
      return <FolhaDoDecimo simulacao={simulacao} ano={ano} />
    case 'ferias':
      return feriasDoAno(simulacao, ano) && <FolhaDasFerias simulacao={simulacao} ano={ano} />
    case 'mes-a-mes':
      return <FolhaMesAMes simulacao={simulacao} ano={ano === 2026 ? 2027 : ano} />
    case 'compartilhar':
      return <FolhaDoLink />
    case 'dados':
      return <FolhaDosDados depois={fechar} />
    default:
      return null
  }
}

/** Tela única do resultado. O que abre por cima dela tem rota, para o botão de voltar fechar. */
export function Resultado() {
  const hoje = useHoje()
  const navegar = useNavigate()
  const { '*': rota = '' } = useParams()
  const { regular } = useTela()
  const { passou } = useRolagem('liquido')
  const voltar = useVoltar()
  const origem = useRef<Element | null>(null)
  const [troca, setTroca] = useState<Passo | null>(null)
  const { respostas, fila, cenario, ano } = useLoja()
  const { edicao: emEdicao, abrir: abrirEdicao } = useEdicao()
  const edicao = rota === EDITANDO && emEdicao?.modo !== 'inicio' ? emEdicao : null
  const bloqueio = useBlocker(({ nextLocation }) =>
    // Se outra aba apagou as respostas, não há o que proteger.
    comecou(useLoja.getState().respostas) && rota === EDITANDO && !nextLocation.pathname.endsWith(EDITANDO) && mudou(useEdicao.getState().edicao))

  useEffect(() => {
    if (rota === EDITANDO) return
    const { edicao: saindo, fechar } = useEdicao.getState()
    if (!saindo) return
    fechar()
    // No celular, a própria folha devolve o foco. Nos outros casos, o que tinha o foco saiu da tela.
    if (rota !== '' || !(regular || saindo.modo === 'inicio')) return
    const primeiro = saindo.passos[0] === 'desde' ? 'padrao' : saindo.passos[0]
    const alvo = saindo.modo === 'alterar' ? document.getElementById(`resposta-${primeiro}`) : document.getElementById('titulo')
    alvo?.focus({ preventScroll: saindo.modo !== 'alterar' })
  }, [rota, regular])

  if (!comecou(respostas)) return <Navigate to="/" replace />
  if (rota === EDITANDO && !edicao) return <Navigate to="/resultado" replace />

  const editar = (modo: 'fila' | 'alterar', passo: Passo) => {
    if (rota === EDITANDO && mudou(emEdicao)) {
      setTroca(passo)
      return
    }
    origem.current = document.activeElement
    abrirEdicao(modo, passo, respostas)
    if (rota !== EDITANDO) abrirRota(navegar, EDITANDO)
  }
  const abrir = (folha: string) => {
    origem.current = document.activeElement
    abrirRota(navegar, folha)
  }
  // Quem abriu a folha pode ter saído da tela, como o cartão da fila depois da última resposta.
  const focoAoFechar = () => (origem.current instanceof HTMLElement && origem.current.isConnected ? origem.current : document.getElementById('titulo'))

  const salva = simular(respostas, cenario, hoje)
  // No desktop, o resultado ao lado acompanha a resposta em edição.
  const viva = regular && edicao && !SEM_PREVIA.includes(passoAtual(edicao)) ? simular(edicao.d.r, cenario, hoje) : salva
  const folha = folhaDoAno(viva, ano)
  const funcao = ano > 2026 && cenario.funcao !== null ? cenario.funcao : viva.respostas.funcao.nivel
  const frase = fraseDoAno(ano, cenario)
  const faltam = pendentes(fila, respostas, hoje)
  const [proxima] = faltam

  const topo = (
    <section className="heroi">
      <h1 id="titulo" tabIndex={-1}>Líquido por mês em {ano}</h1>
      <p className="liquido num" id="liquido" aria-live="polite">{reais(folha.liquido)}</p>
      <p className="sec">
        {[NOME_DO_CARGO[viva.situacao.cargo], `padrão ${padraoNoAno(viva, ano)}`, funcao > 0 && `FC-${funcao}`, ano > 2026 && cenario.mestrado && 'com mestrado'].filter((x) => x !== false).join(', ')}
      </p>
      {frase !== '' && (
        <button type="button" className="frase" aria-haspopup="dialog" onClick={() => { abrir('ano') }}>
          <span>{frase}</span>
          <InfoIcon className="icone" weight="bold" aria-hidden />
        </button>
      )}
    </section>
  )
  const cartao = proxima && (
    <section className="grupo fila" onClickCapture={umClique} aria-labelledby="t-fila">
      <div>
        <p className="nota">{faltam.length === 1 ? 'Falta 1 resposta para refinar' : `Faltam ${faltam.length} respostas para refinar`}</p>
        <h2 id="t-fila">{DEFINICOES[proxima].titulo(criarRascunho(respostas), hoje)}</h2>
        <p className="sec peq">Valor suposto: {resposta(proxima, respostas, hoje).toLowerCase().replace('inss', 'INSS')}</p>
      </div>
      <button type="button" className="bt pri largo" onClick={() => { editar('fila', proxima) }}>Responder</button>
    </section>
  )
  const tempo = <LinhaDoTempo simulacao={viva} informarData={() => { editar('alterar', 'desde') }} />
  const ese = <ESe simulacao={salva} />
  const extras = <Extras simulacao={viva} ano={ano} abrir={abrir} />
  const composicao = <Composicao folha={folha} ano={ano} fila={faltam} />
  const lista = <Respostas alterar={(p) => { editar('alterar', p) }} abrir={abrir} />

  return (
    <>
      <Barra inicio={passou ? <span className="meio num">{reais(folha.liquido)} em {ano}</span> : <span className="meio">Simulador</span>} />
      {regular ? (
        <main className="res">
          <div className="col">{topo}{tempo}{extras}{composicao}</div>
          <div className="col">
            {edicao
              ? <section className="painel" aria-labelledby="titulo-do-painel"><Editor edicao={edicao} lugar="painel" /></section>
              : <>{cartao}{ese}{lista}</>}
          </div>
        </main>
      ) : (
        <main className="res">{topo}{tempo}{cartao}{ese}{extras}{composicao}{lista}</main>
      )}
      <Folha fechar={voltar} focoAoFechar={focoAoFechar}>
        {edicao ? (regular ? null : <Editor edicao={edicao} lugar="folha" />) : conteudoDaFolha(rota, salva, ano, voltar)}
      </Folha>
      <Confirmar
        pedido={bloqueio.state === 'blocked' || troca ? {
          titulo: 'Descartar esta resposta?',
          acao: 'Descartar',
          cancelar: 'Continuar editando',
          confirmar: () => {
            if (troca) {
              abrirEdicao('alterar', troca, respostas)
              setTroca(null)
            } else if (bloqueio.state === 'blocked') bloqueio.proceed()
          },
        } : null}
        fechar={() => {
          setTroca(null)
          if (bloqueio.state === 'blocked') bloqueio.reset()
        }}
      />
    </>
  )
}
