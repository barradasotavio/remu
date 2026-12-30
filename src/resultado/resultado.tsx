import { ExportIcon } from '@phosphor-icons/react'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Navigate, NavigationType, useBlocker, useLocation, useNavigate, useParams } from 'react-router'
import { FolhaDoLink } from '../compartilhar/folhas'
import { umClique } from '../comum/clique'
import { mesCurto, mesEAno, reais } from '../comum/formato'
import { useHoje } from '../comum/hoje'
import { useInflacao } from '../comum/inflacao'
import type { Competencia } from '../motor/datas'
import { useRolagem, useTela } from '../comum/tela'
import { Barra } from '../pecas/barra'
import { Botao, BotaoVoltar } from '../pecas/botoes'
import { EscolhaDeMes } from '../pecas/data'
import { Convite, Destaque } from '../pecas/destaque'
import { Confirmar, Folha } from '../pecas/folhas'
import { PaginaDoResultado } from '../pecas/pagina'
import { Destacado } from '../pecas/textos'
import { DEFINICOES } from '../perguntas/definicoes'
import { ehPergunta, mudou, passoAtual, useEdicao } from '../perguntas/edicao'
import { Editor, SEM_PREVIA } from '../perguntas/editor'
import { guardar } from '../perguntas/guardar'
import type { Passo } from '../perguntas/rascunho'
import { criarRascunho } from '../perguntas/rascunho'
import { comecou, useLoja } from '../respostas/loja'
import { anoCompleto, feriasDoAno, folhaDoMes, mesCompleto, padraoNoMes, pendentes, seAplica, semMudancas, simular, ultimoAno, type Simulacao } from '../respostas/situacao'
import { NOME_DO_CARGO } from '../respostas/textos'
import { CartaoDoAno, VisaoDoAno } from './ano'
import { ESe } from './ese'
import { FolhaDoMes, type Recebido } from './folha-do-mes'
import { FolhaDasFerias, FolhaDoDecimo } from './folhas-extras'
import { fraseDoMes } from './frases'
import { VisaoDoMes } from './mes'
import { Respostas } from './respostas'
import { anoDosMeses, LinhaDoTempo } from './tempo'
import { abrirRota, RESPONDER, rotaDaPergunta, useRecuar, useVoltar, type Historico } from './voltar'

/** Pergunta aberta na rota, ou null. */
function perguntaDaRota(rota: string): Passo | null {
  const [base, p = ''] = rota.split('/')
  return base === RESPONDER && (ehPergunta(p) || p === 'desde') ? p : null
}

type Tela = 'geral' | 'ano' | 'mes'
const TITULOS: Readonly<Record<Tela, string>> = { geral: 'titulo', ano: 'titulo-do-ano', mes: 'titulo-do-mes' }
const NIVEIS: readonly Tela[] = ['geral', 'ano', 'mes']

/** `meses` é o ano; `meses/mes`, o mês. O que vem depois é a folha aberta sobre a tela. */
function telaDaRota(rota: string): { tela: Tela; folha: string } {
  const [, ano, mes, folha = ''] = /^(meses(?:\/|$))?(mes(?:\/|$))?(.*)$/.exec(rota) ?? []
  return ano === undefined ? { tela: 'geral', folha: rota } : { tela: mes === undefined ? 'ano' : 'mes', folha }
}

/** O que a pessoa recebe no que a tela mostra, com e sem o "E se…?". */
function recebidoEm(s: Simulacao, { ano, mes }: Competencia, doAno: boolean): Recebido {
  const valor = (x: Simulacao) => (doAno ? anoCompleto(x, ano) : mesCompleto(x, { ano, mes })).recebido
  return { titulo: doAno && ano > 2026 ? String(ano) : mesEAno({ ano, mes }), doAno, hoje: valor(semMudancas(s)), cenario: valor(s) }
}

function conteudoDaFolha(folha: string, simulacao: Simulacao, { ano, mes }: Competencia, recebido: Recebido | undefined): ReactNode {
  switch (folha) {
    case 'calculo':
      return <FolhaDoMes simulacao={simulacao} quando={{ ano, mes: recebido?.doAno ? 12 : mes }} {...(recebido ? { recebido } : {})} />
    case 'decimo-terceiro':
      return <FolhaDoDecimo simulacao={simulacao} ano={ano} />
    case 'ferias':
      return feriasDoAno(simulacao, ano) && <FolhaDasFerias simulacao={simulacao} ano={ano} />
    case 'compartilhar':
      return <FolhaDoLink />
    default:
      return null
  }
}

/** Visão geral, ano e mês, da tela mais ampla para a mais específica. Cada tela e o que abre por cima dela têm rota, para o botão de voltar do navegador. */
export function Resultado() {
  const hoje = useHoje()
  const navegar = useNavigate()
  const { '*': rota = '' } = useParams()
  const { regular } = useTela()
  const { passou } = useRolagem('titulo-valor')
  const voltar = useVoltar()
  const recuar = useRecuar()
  const { tela, folha: folhaAberta } = telaDaRota(rota)
  const telaAntes = useRef(tela)
  const rolagem = useRef<Record<Tela, number>>({ geral: 0, ano: 0, mes: 0 })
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
    // De uma pergunta para a próxima, a resposta completa fica salva.
    return !(e.modo !== 'alterar' && nextLocation.pathname.includes(`/${RESPONDER}/`) && guardar(e, hoje))
  })

  useEffect(() => {
    if (!soUmaEtapa || bloqueio.state !== 'blocked') return
    bloqueio.reset()
  }, [soUmaEtapa, bloqueio])

  // Entrar em uma tela começa do topo; voltar a ela restaura a rolagem.
  useLayoutEffect(() => {
    const antes = telaAntes.current
    if (tela === antes) return
    telaAntes.current = tela
    window.scrollTo(0, NIVEIS.indexOf(tela) > NIVEIS.indexOf(antes) ? 0 : rolagem.current[tela])
    document.getElementById(TITULOS[tela])?.focus({ preventScroll: true })
  }, [tela])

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
    const alvo = atual.modo === 'alterar' ? document.getElementById(`resposta-${primeiro}`) : document.getElementById(TITULOS.geral)
    if (atual.modo !== 'alterar') window.scrollTo(0, 0)
    alvo?.focus({ preventScroll: atual.modo !== 'alterar' })
  }, [aberta, modo, rota])

  if (!comecou(respostas)) return <Navigate to="/" replace />
  if (rota.startsWith(RESPONDER) && (aberta === null || (ehPergunta(aberta) && !seAplica(aberta, respostas, hoje)))) return <Navigate to="/resultado" replace />

  // Antes do primeiro resultado, as perguntas ocupam a tela, e não há o que mostrar atrás delas.
  const naEntrada = aberta !== null && modo === 'entrada'
  if (naEntrada && edicao === null) return null

  const editar = (m: 'fila' | 'alterar', p: Passo) => {
    // No desktop, dá para abrir outra pergunta com uma já aberta: ela toma o lugar da primeira.
    if (aberta === null) abrirRota(navegar, `${RESPONDER}/${p}`, m)
    else void navegar(rotaDaPergunta(p), { replace: true, state: { ...historico, modo: m } })
  }
  const abrir = (folha: string) => {
    origem.current = document.activeElement
    if (tela === 'geral') abrirRota(navegar, folha)
    else void navegar(`/resultado/meses/${tela === 'mes' ? 'mes/' : ''}${folha}`, { state: { nivel: (historico?.nivel ?? 0) + 1 } satisfies Historico })
  }
  const irAoAno = () => {
    rolagem.current.geral = window.scrollY
    // O cartão mostra o total de 2027 em diante.
    if (ano === 2026) verMes({ ano: anoDosMeses(ano), mes })
    abrirRota(navegar, 'meses')
  }
  const verOMes = (m: number) => {
    verMes({ ano, mes: m })
    // No desktop, o mês já está ao lado.
    if (regular) return
    rolagem.current.ano = window.scrollY
    abrir('mes')
  }
  // Quem abriu a folha pode ter saído da tela, como o cartão da fila depois da última resposta.
  const focoAoFechar = () => (origem.current instanceof HTMLElement && origem.current.isConnected ? origem.current : document.getElementById(TITULOS[tela]))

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
    <Destaque
      id={TITULOS.geral}
      titulo={`Líquido em ${mesEAno(quando)}`}
      comControle={<><span>Líquido em</span> <EscolhaDeMes rotulo="Mês do líquido" valor={quando} mudar={verMes} de="2026-12-01" ate={`${Math.max(ano, ultimoAno(viva.respostas))}-12-31`} /></>}
      valor={reais(folha.liquido)}
      detalhe={[NOME_DO_CARGO[viva.situacao.cargo], `padrão ${padraoNoMes(viva, quando)}`, nivel > 0 && `FC-${nivel}`].filter((x) => x !== false).join(', ')}
      frase={frase}
      aoTocar={() => { abrir('calculo') }}
    />
  )
  const cartao = proxima && (
    <Convite nota={faltam.length === 1 ? 'Falta 1 resposta' : `Faltam ${faltam.length} respostas`} titulo={DEFINICOES[proxima].titulo(criarRascunho(respostas), hoje)} aoClicar={umClique}>
      <Botao tipo="principal" largo aoTocar={() => { editar('fila', proxima) }}>Responder</Botao>
    </Convite>
  )
  const tempo = <LinhaDoTempo simulacao={viva} informarData={() => { editar('alterar', 'desde') }} />
  const ese = <ESe simulacao={salva} />
  const doAno = <CartaoDoAno simulacao={viva} ano={anoDosMeses(ano)} abrir={irAoAno} />
  const lista = <Respostas alterar={(p) => { editar('alterar', p) }} />

  const noMes = tela === 'mes' && !regular
  const recebido = tela === 'geral' ? undefined : recebidoEm(salva, quando, !noMes)
  const fraseDoRecebido = recebido && fraseDoMes(ano, cenario, recebido.cenario - recebido.hoje)
  const abrirCalculo = () => { abrir('calculo') }
  const naTelaToda = edicao !== null && (!regular || naEntrada)
  const tituloDaBarra = passou ? `${reais(folha.liquido)} em ${mesCurto(quando)}` : 'Visão geral'

  const pagina = () => {
    if (naEntrada) return null
    if (recebido !== undefined && fraseDoRecebido !== undefined) {
      return noMes
        ? <PaginaDoResultado><VisaoDoMes simulacao={salva} quando={quando} frase={fraseDoRecebido} abrirCalculo={abrirCalculo} /></PaginaDoResultado>
        : <PaginaDoResultado lateral={regular ? <VisaoDoMes simulacao={salva} quando={quando} /> : undefined}><VisaoDoAno simulacao={salva} quando={quando} frase={fraseDoRecebido} abrir={abrir} escolher={verOMes} /></PaginaDoResultado>
    }
    return regular
      ? <PaginaDoResultado lateral={edicao ? <section aria-labelledby="titulo-da-pergunta"><Editor edicao={edicao} lugar="painel" /></section> : <>{cartao}{lista}</>}>{topo}{doAno}{tempo}{ese}</PaginaDoResultado>
      : <PaginaDoResultado escondida={naTelaToda}>{topo}{doAno}{tempo}{ese}{cartao}{lista}</PaginaDoResultado>
  }

  return (
    <>
      {naTelaToda
        ? <Editor edicao={edicao} lugar="pagina" />
        : <Barra inicio={tela === 'geral' ? <Destacado>{tituloDaBarra}</Destacado> : <BotaoVoltar para={noMes ? String(ano) : 'Visão geral'} aoTocar={noMes ? recuar : voltar} />} fim={<Botao tipo="texto" rente="fim" icone={<ExportIcon weight="bold" aria-hidden />} abreFolha aoTocar={() => { abrir('compartilhar') }}>Compartilhar</Botao>} />}
      {pagina()}
      <Folha fechar={() => { if (folhaAberta !== '') recuar() }} focoAoFechar={focoAoFechar}>{conteudoDaFolha(folhaAberta, salva, quando, recebido)}</Folha>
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
