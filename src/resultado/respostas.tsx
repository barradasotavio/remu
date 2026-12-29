import { CaretRightIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useHoje } from '../comum/hoje'
import { Confirmar } from '../pecas/folhas'
import { useLoja } from '../respostas/loja'
import type { Pergunta } from '../respostas/modelo'
import { seAplica } from '../respostas/situacao'
import { GRUPOS, NOMES, resposta } from '../respostas/textos'

export function Respostas({ alterar }: { alterar: (p: Pergunta) => void }) {
  const hoje = useHoje()
  const { respostas: r, fila, apagar } = useLoja()
  const [apagando, setApagando] = useState(false)
  return (
    <section aria-labelledby="t-respostas">
      <h2 className="tit" id="t-respostas">Respostas</h2>
      <div className="grupos">
        {GRUPOS.map(([nome, perguntas]) => (
          <div key={nome}>
            <h3 className="subtit">{nome}</h3>
            <div className="grupo">
              {perguntas.filter((p) => seAplica(p, r, hoje)).map((p) => {
                const suposta = fila.includes(p) || (p === 'exercicio' && r.exercicio === null)
                return (
                  <button key={p} id={`resposta-${p}`} type="button" className="linha toca resposta" onClick={() => { alterar(p) }}>
                    <span className="nome-e-valor">
                      <span>{NOMES[p]}</span>{' '}
                      <span className={suposta ? 'acao' : 'sec'}>{suposta ? 'Responder' : resposta(p, r, hoje)}</span>
                    </span>
                    <CaretRightIcon className="icone sec" weight="bold" aria-hidden />
                  </button>
                )
              })}
            </div>
          </div>
        ))}
        <div className="grupo">
          <button type="button" className="linha toca perigo" onClick={() => { setApagando(true) }}>Recomeçar</button>
        </div>
      </div>
      <Confirmar
        pedido={apagando ? {
          titulo: 'Apagar todas as respostas?',
          texto: 'Elas saem também do endereço desta página.',
          acao: 'Apagar respostas',
          cancelar: 'Cancelar',
          confirmar: apagar,
        } : null}
        fechar={() => { setApagando(false) }}
      />
    </section>
  )
}
