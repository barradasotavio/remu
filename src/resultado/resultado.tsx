import { ExportIcon, InfoIcon } from '@phosphor-icons/react'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Navigate, NavigationType, useBlocker, useLocation, useNavigate, useParams } from 'react-router'
import { FolhaDoLink } from '../compartilhar/folhas'
import { umClique } from '../comum/clique'
import { mesCurto, mesEAno, reais } from '../comum/formato'
import { useHoje } from '../comum/hoje'
import { useInflacao } from '../comum/inflacao'
import { useRolagem, useTela } from '../comum/tela'
import { Barra } from '../pecas/barra'
import { EscolhaDeMes } from '../pecas/data'
import { Confirmar, Folha } from '../pecas/folhas'
import { DEFINICOES } from '../perguntas/definicoes'
import { ehPergunta, mudou, passoAtual, useEdicao } from '../perguntas/edicao'
import { Editor, SEM_PREVIA } from '../perguntas/editor'
import { guardar } from '../perguntas/guardar'
import type { Passo } from '../perguntas/rascunho'
import { criarRascunho } from '../perguntas/rascunho'
import { comecou, useLoja } from '../respostas/loja'
import type { Ano } from '../respostas/modelo'
import { feriasDoAno, folhaDoMes, padraoNoMes, pendentes, seAplica, semMudancas, simular, type Simulacao } from '../respostas/situacao'
import { NOME_DO_CARGO } from '../respostas/textos'
import { Composicao, FolhaDasRubricas } from './composicao'
import { ESe } from './ese'
import { Extras } from './extras'
import { FolhaDoMes } from './folha-do-mes'
import { FolhaDasFerias, FolhaDoDecimo, FolhaMesAMes } from './folhas-extras'
import { fraseDoMes } from './frases'
import { Respostas } from './respostas'
import { anoDosMeses, LinhaDoTempo } from './tempo'
import { abrirRota, RESPONDER, rotaDaPergunta, useVoltar, type Historico } from './voltar'

/** Pergunta aberta na rota, ou null. */
function perguntaDaRota(rota: string): Passo | null {
  const [base, p = ''] = rota.split('/')
  return base === RESPONDER && (ehPergunta(p) || p === 'desde') ? p : null
}

function conteudoDaFolha(folha: string, simulacao: Simulacao, ano: Ano, mes: number): ReactNode {
  switch (folha) {
    case 'calculo':
      return <FolhaDoMes simulacao={simulacao} quando={{ ano, mes }} />
    case 'decimo-terceiro':
      return <FolhaDoDecimo simulacao={simulacao} ano={ano} />
    case 'ferias':
      return feriasDoAno(simulacao, ano) && <FolhaDasFerias simulacao={simulacao} ano={ano} />
    case 'mes-a-mes':
      return <FolhaMesAMes simulacao={simulacao} ano={anoDosMeses(ano)} />
    case 'compartilhar':
      return <FolhaDoLink />
    case 'rubricas':
      return <FolhaDasRubricas folha={folhaDoMes(simulacao, { ano, mes })} quando={{ ano, mes }} />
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
  const [soUmaEtapa, setSoUmaEtapa] = useState(false)
  const { respostas, fila, cenario, ano, mes, verMes } = useLoja()
  const indices = useInflacao()
  const emEdicao = useEdicao((e) => e.edicao)
  const aberta = perguntaDaRota(rota)
  const historico = useLocation().state as Historico | null
  const modo = historico?.modo ?? 'alterar'
  const edicao = aberta !== null && emEdicao?.modo !== 'inicio' ? emEdicao : null
  const bloqueio = useBlocker(({ currentLocation, nextLocation, historyAction }) => {
    const { edicao: e, saindo, voltar: voltarEtapa } = useEdicao.getState()
    // O aviso de link inválido aparece mesmo com uma resposta em edição.
    if (nextLocation.pathname === '/cenario') return false
    // Se a pessoa recomeçou, não há o que proteger.
    if (!e || aberta === null || nextLocation.pathname === currentLocation.pathname || !comecou(useLoja.getState().respostas)) return false
    // O voltar do navegador, dentro de uma pergunta, volta só uma etapa.
    if (historyAction === NavigationType.Pop && e.passos.length > 1 && !saindo) {
      voltarEtapa(passoAtual(e) === 'pessoa' ? { pessoa: null } : {})
      setSoUmaEtapa(true)
      return true
    }
    setSoUmaEtapa(false)
    if (!mudou(e)) return false
    // Na fila, de uma pergunta para outra, a resposta completa fica salva.
    return !(e.modo === 'fila' && nextLocation.pathname.includes(`/${RESPONDER}/`) && guardar(e, hoje))
  })

  useEffect(() => {
    if (!soUmaEtapa || bloqueio.state !== 'blocked') return
    bloqueio.reset()
  }, [soUmaEtapa, bloqueio])

  // A rota manda: o voltar e o avançar do navegador também trocam de pergunta.
  useLayoutEffect(() => {
    const { edicao: atual, abrir: abrirEdicao, fechar } = useEdicao.getState()
    if (aberta !== null) {
      if (atual?.passos[0] !== aberta || atual.modo !== modo) abrirEdicao(modo, aberta, useLoja.getState().respostas)
      return
    }
    if (!atual) return
    fechar()
    if (rota !== '') return
    const primeiro = atual.passos[0] === 'desde' ? 'padrao' : atual.passos[0]
    const alvo = atual.modo === 'alterar' ? document.getElementById(`resposta-${primeiro}`) : document.getElementById('titulo')
    if (atual.modo === 'fila') window.scrollTo(0, 0)
    alvo?.focus({ preventScroll: atual.modo !== 'alterar' })
  }, [aberta, modo, rota])

  if (!comecou(respostas)) return <Navigate to="/" replace />
  if (rota.startsWith(RESPONDER) && (aberta === null || (ehPergunta(aberta) && !seAplica(aberta, respostas, hoje)))) return <Navigate to="/resultado" replace />

  const editar = (m: 'fila' | 'alterar', p: Passo) => {
    // No desktop, dá para abrir outra pergunta com uma já aberta: ela toma o lugar da primeira.
    if (aberta === null) abrirRota(navegar, `${RESPONDER}/${p}`, m)
    else void navegar(rotaDaPergunta(p), { replace: true, state: { ...historico, modo: m } })
  }
  const abrir = (folha: string) => {
    origem.current = document.activeElement
    abrirRota(navegar, folha)
  }
  // Quem abriu a folha pode ter saído da tela, como o cartão da fila depois da última resposta.
  const focoAoFechar = () => (origem.current instanceof HTMLElement && origem.current.isConnected ? origem.current : document.getElementById('titulo'))

  const salva = simular(respostas, cenario, hoje, indices)
  // No desktop, o resultado ao lado acompanha a resposta em edição.
  const viva = regular && edicao && !SEM_PREVIA.includes(passoAtual(edicao)) ? simular(edicao.d.r, cenario, hoje, indices) : salva
  const quando = { ano, mes }
  const folha = folhaDoMes(viva, quando)
  const { nivel } = viva.respostas.funcao
  const frase = fraseDoMes(ano, cenario, folha.liquido - folhaDoMes(semMudancas(viva), quando).liquido)
  const faltam = pendentes(fila, respostas, hoje)
  const [proxima] = faltam

  const topo = (
    <section className="heroi">
      <h1 id="titulo" tabIndex={-1}>
        <EscolhaDeMes rotulo="Mês do líquido" valor={quando} mudar={verMes} de="2026-12-01" ate="2030-12-31">Líquido em {mesEAno(quando)}</EscolhaDeMes>
      </h1>
      <p className="liquido num" id="liquido" aria-live="polite">{reais(folha.liquido)}</p>
      <p className="sec">
        {[NOME_DO_CARGO[viva.situacao.cargo], `padrão ${padraoNoMes(viva, quando)}`, nivel > 0 && `FC-${nivel}`].filter((x) => x !== false).join(', ')}
      </p>
      <button type="button" className="frase" aria-haspopup="dialog" onClick={() => { abrir('calculo') }}>
        <span className="num">{frase}</span>
        <InfoIcon className="icone" weight="bold" aria-hidden />
      </button>
    </section>
  )
  const cartao = proxima && (
    <section className="grupo fila" onClickCapture={umClique} aria-labelledby="t-fila">
      <div>
        <p className="nota">{faltam.length === 1 ? 'Falta 1 resposta' : `Faltam ${faltam.length} respostas`}</p>
        <h2 id="t-fila">{DEFINICOES[proxima].titulo(criarRascunho(respostas), hoje)}</h2>
      </div>
      <button type="button" className="bt pri largo" onClick={() => { editar('fila', proxima) }}>Responder</button>
    </section>
  )
  const tempo = <LinhaDoTempo simulacao={viva} informarData={() => { editar('alterar', 'desde') }} />
  const ese = <ESe simulacao={salva} />
  const extras = <Extras simulacao={viva} ano={ano} abrir={abrir} />
  const composicao = <Composicao folha={folha} quando={quando} abrir={abrir} />
  const lista = <Respostas alterar={(p) => { editar('alterar', p) }} />

  const naTelaToda = edicao !== null && !regular

  return (
    <>
      {naTelaToda
        ? <Editor edicao={edicao} lugar="pagina" />
        : <Barra inicio={passou ? <span className="meio num">{reais(folha.liquido)} em {mesCurto(quando)}</span> : <span className="meio">Simulador</span>} fim={<button type="button" className="bt txt partilha" aria-haspopup="dialog" onClick={() => { abrir('compartilhar') }}><ExportIcon className="icone" weight="bold" aria-hidden />Compartilhar</button>} />}
      {regular ? (
        <main className="res">
          <div className="col">{topo}{tempo}{extras}{composicao}</div>
          <div className="col">
            {edicao
              ? <section className="painel" aria-labelledby="titulo-da-pergunta"><Editor edicao={edicao} lugar="painel" /></section>
              : <>{cartao}{ese}{lista}</>}
          </div>
        </main>
      ) : (
        // Escondido, e não desmontado, para voltar do jeito que estava.
        <main className="res" hidden={naTelaToda}>{topo}{tempo}{cartao}{ese}{extras}{composicao}{lista}</main>
      )}
      <Folha fechar={voltar} focoAoFechar={focoAoFechar}>{conteudoDaFolha(rota, salva, ano, mes)}</Folha>
      <Confirmar
        pedido={bloqueio.state === 'blocked' && !soUmaEtapa ? {
          titulo: 'Descartar esta resposta?',
          acao: 'Descartar',
          cancelar: 'Continuar editando',
          confirmar: () => { if (useEdicao.getState().edicao) bloqueio.proceed() },
        } : null}
        fechar={() => {
          useEdicao.getState().ficar()
          if (bloqueio.state === 'blocked') bloqueio.reset()
        }}
      />
    </>
  )
}
