import { umClique } from '../comum/clique'
import { reais } from '../comum/formato'
import { useHoje } from '../comum/hoje'
import { useLoja } from '../respostas/loja'
import type { Pergunta as NomeDaPergunta } from '../respostas/modelo'
import { folhaDoAno, pendentes, simular } from '../respostas/situacao'
import { useVoltar } from '../resultado/voltar'
import { DEFINICOES, type Conclusao } from './definicoes'
import { juntarRespostas, passoAtual, useEdicao, type Edicao } from './edicao'
import { Pergunta } from './pergunta'
import type { Passo } from './rascunho'

/** Etapas sem prévia: o líquido só muda depois de concluí-las. */
export const SEM_PREVIA: readonly Passo[] = ['exercicio', 'confirma', 'padrao', 'desde', 'pessoa']

/** Resposta a uma pergunta da fila ou alteração de uma resposta. */
export function Editor({ edicao, lugar }: { edicao: Edicao; lugar: 'folha' | 'painel' }) {
  const hoje = useHoje()
  const sairDaRota = useVoltar()
  const { fila, cenario, ano, responder, adiar } = useLoja()
  const { abrir, voltar, concluir, resolver } = useEdicao()
  const passo = passoAtual(edicao)
  const definicao = DEFINICOES[passo]
  const { outro } = definicao
  const dentro = edicao.passos.length > 1
  const naFila = edicao.modo === 'fila'
  const pronta = definicao.pronta?.(edicao.d) ?? true

  const proximas = (pulados: readonly NomeDaPergunta[]) =>
    pendentes(useLoja.getState().fila, useLoja.getState().respostas, hoje).filter((p) => !pulados.includes(p))
  const sair = () => {
    resolver()
    sairDaRota()
  }
  const seguir = (pulados: readonly NomeDaPergunta[]) => {
    const [proxima] = proximas(pulados)
    if (naFila && proxima) abrir('fila', proxima, useLoja.getState().respostas, pulados)
    else sair()
  }
  const aplicar = (c: Conclusao) => {
    const fim = concluir(c)
    if (!fim) return
    responder(juntarRespostas(useLoja.getState().respostas, edicao.base, fim.d.r), fim.respondidas)
    seguir(edicao.pulados)
  }

  const [primeira] = edicao.passos
  const respondeFuncao = passo === 'consultoria' && edicao.d.r.consultoria !== null
  const restam = pendentes(fila, edicao.d.r, hoje).filter((p) => !edicao.pulados.includes(p) && p !== primeira && !(respondeFuncao && p === 'funcao'))
  const temOutraEtapa =
    passo === 'exercicio' || (passo === 'padrao' && edicao.d.padrao !== 10) || (respondeFuncao && edicao.d.outraFuncao)
  const principal =
    passo === 'pessoa' || passo === 'confirma' ? 'Salvar' : temOutraEtapa ? 'Continuar' : !naFila ? 'Salvar' : restam.length > 0 ? 'Continuar' : 'Concluir'

  return (
    <form
      onClickCapture={umClique}
      onSubmit={(e) => {
        e.preventDefault()
        if (pronta) aplicar(definicao.concluir?.(edicao.d, hoje) ?? { tipo: 'fim', d: edicao.d })
      }}
    >
      <div className="topo">
        {dentro
          ? <button type="button" className="bt" onClick={() => { voltar({ pessoa: null }) }}>Voltar</button>
          : <button type="button" className="bt" onClick={() => { if (naFila) sairDaRota(); else sair() }}>{naFila ? 'Fechar' : 'Cancelar'}</button>}
        <button type="submit" className="bt pri" disabled={!pronta}>{principal}</button>
      </div>
      <div className="corpo">
        <Pergunta edicao={edicao} lugar={lugar} funcaoSuposta={fila.includes('funcao')}>
          {lugar === 'folha' && !SEM_PREVIA.includes(passo) && (
            <p className="previa">
              <span>Líquido em {ano}</span>
              <strong className="num">{reais(folhaDoAno(simular(edicao.d.r, cenario, hoje), ano).liquido)}</strong>
            </p>
          )}
          {naFila && !dentro && primeira !== undefined && (
            <button
              type="button"
              className="bt largo"
              onClick={() => {
                adiar(primeira as NomeDaPergunta)
                seguir([...edicao.pulados, primeira as NomeDaPergunta])
              }}
            >
              Não sei agora
            </button>
          )}
          {outro && (outro.visivel?.(edicao.d) ?? true) && (
            <button type="button" className="bt largo" onClick={() => { aplicar(outro.concluir(edicao.d, hoje)) }}>{outro.rotulo}</button>
          )}
        </Pergunta>
      </div>
    </form>
  )
}
