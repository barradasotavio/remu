import { CaretLeftIcon } from '@phosphor-icons/react'
import { useLocation, useNavigate } from 'react-router'
import { umClique } from '../comum/clique'
import { useHoje } from '../comum/hoje'
import { Barra } from '../pecas/barra'
import { useLoja } from '../respostas/loja'
import { FILA } from '../respostas/modelo'
import { pendentes } from '../respostas/situacao'
import { rotaDaPergunta, useVoltar, type Historico } from '../resultado/voltar'
import { DEFINICOES, type Conclusao } from './definicoes'
import { ehPergunta, juntarRespostas, passoAtual, useEdicao, type Edicao } from './edicao'
import { Pergunta } from './pergunta'
import type { Passo } from './rascunho'

/** Etapas sem prévia: o líquido só muda depois de concluí-las. */
export const SEM_PREVIA: readonly Passo[] = ['exercicio', 'confirma', 'padrao', 'desde', 'pessoa', 'efeitos']

/** Resposta a uma pergunta da fila ou alteração de uma resposta. No celular, ocupa a tela; no desktop, fica ao lado do resultado. */
export function Editor({ edicao, lugar }: { edicao: Edicao; lugar: 'pagina' | 'painel' }) {
  const hoje = useHoje()
  const navegar = useNavigate()
  const historico = useLocation().state as Historico | null
  const sairDaRota = useVoltar()
  const { respostas, fila, responder, adiar } = useLoja()
  const { voltar, concluir, resolver, sair: marcarSaida } = useEdicao()
  const passo = passoAtual(edicao)
  const definicao = DEFINICOES[passo]
  const { outro } = definicao
  const [primeira = 'cargo'] = edicao.passos
  const dentro = edicao.passos.length > 1
  const naFila = edicao.modo === 'fila'
  const pronta = definicao.pronta?.(edicao.d) ?? true

  const ordem = pendentes(FILA, respostas, hoje)
  const posicao = ordem.findIndex((p) => p === primeira)
  const anterior = naFila ? ordem[posicao - 1] : undefined
  const respondeFuncao = primeira === 'consultoria' && edicao.d.r.consultoria !== null
  const depoisDesta = () => {
    const { respostas: r, fila: f } = useLoja.getState()
    return pendentes(FILA, r, hoje).find((p) => FILA.indexOf(p) > FILA.indexOf(primeira as (typeof FILA)[number]) && f.includes(p))
  }

  const sair = () => {
    marcarSaida()
    sairDaRota()
  }
  const seguir = () => {
    resolver()
    const proxima = naFila ? depoisDesta() : undefined
    if (!proxima) {
      sair()
      return
    }
    const estado: Historico = { ...(historico?.nivel ? { nivel: historico.nivel + 1 } : {}), modo: 'fila', anteriores: [...(historico?.anteriores ?? []), primeira] }
    void navegar(rotaDaPergunta(proxima), { state: estado })
  }
  /** Se a pergunta anterior está no histórico, usa o voltar do navegador; senão, troca a rota por ela. */
  const recuar = () => {
    if (dentro) voltar(passo === 'pessoa' ? { pessoa: null } : {})
    else if (anterior !== undefined) {
      const abertas = historico?.anteriores ?? []
      const i = abertas.lastIndexOf(anterior)
      if (i >= 0) void navegar(i - abertas.length)
      else void navegar(rotaDaPergunta(anterior), { replace: true, state: { ...historico, modo: 'fila' } })
    }
  }
  const aplicar = (c: Conclusao) => {
    const fim = concluir(c)
    if (!fim) return
    responder(juntarRespostas(useLoja.getState().respostas, edicao.base, fim.d.r), fim.respondidas)
    seguir()
  }

  const temOutraEtapa =
    passo === 'exercicio' || passo === 'pessoa' || (passo === 'padrao' && edicao.d.padrao !== 10) ||
    (passo === 'consultoria' && respondeFuncao && edicao.d.outraFuncao)
  const ultima = !ordem.some((p, i) => i > posicao && fila.includes(p) && !(respondeFuncao && p === 'funcao'))
  const principal = temOutraEtapa ? 'Continuar' : passo === 'efeitos' || passo === 'confirma' || !naFila ? 'Salvar' : ultima ? 'Concluir' : 'Continuar'

  const topo = (
    <>
      {dentro || anterior !== undefined
        ? <button type="button" className="bt txt volta" onClick={recuar}><CaretLeftIcon className="icone" weight="bold" aria-hidden />Voltar</button>
        : <span className="lado" />}
      {naFila && <span className="sec peq">Pergunta {posicao + 1} de {ordem.length}</span>}
      <button type="button" className="bt txt" onClick={sair}>{naFila ? 'Fechar' : 'Cancelar'}</button>
    </>
  )
  return (
    <div onClickCapture={umClique}>
      {lugar === 'pagina' ? <Barra inicio={topo} /> : <div className="topo">{topo}</div>}
      <form
        className={lugar === 'pagina' ? 'inicio' : 'pilha'}
        onSubmit={(e) => {
          e.preventDefault()
          if (pronta) aplicar(definicao.concluir?.(edicao.d, hoje) ?? { tipo: 'fim', d: edicao.d })
        }}
      >
        {lugar === 'pagina'
          ? <main><Pergunta edicao={edicao} lugar={lugar} funcaoSuposta={fila.includes('funcao')} /></main>
          : <Pergunta edicao={edicao} lugar={lugar} funcaoSuposta={fila.includes('funcao')} />}
        <div className="pes">
          <button type="submit" className="bt pri largo" disabled={!pronta}>{principal}</button>
          {naFila && !dentro && ehPergunta(primeira) && fila.includes(primeira) && (
            <button type="button" className="bt txt largo" onClick={() => { adiar(primeira); seguir() }}>Não sei agora</button>
          )}
          {outro && (outro.visivel?.(edicao.d) ?? true) && (
            <button type="button" className="bt txt largo" onClick={() => { aplicar(outro.concluir(edicao.d, hoje)) }}>{outro.rotulo}</button>
          )}
        </div>
      </form>
    </div>
  )
}
