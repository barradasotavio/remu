import { useState } from 'react'
import { useHoje } from '../comum/hoje'
import { Confirmar } from '../pecas/folhas'
import { useLoja } from '../respostas/loja'
import type { Pergunta } from '../respostas/modelo'
import { seAplica } from '../respostas/situacao'
import { NOMES, resposta } from '../respostas/textos'

const GRUPOS: readonly (readonly [string, readonly Pergunta[]])[] = [
  ['Carreira', ['cargo', 'exercicio', 'padrao', 'consultoria', 'funcao', 'titulos', 'abono', 'vantagens']],
  ['Previdência', ['regime', 'legisprev']],
  ['Família e saúde', ['familia', 'pro-saude']],
  ['Descontos', ['sindilegis', 'pensao', 'descontos']],
]

export function Respostas({ alterar, abrir }: { alterar: (p: Pergunta) => void; abrir: (folha: string) => void }) {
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
                const suposta = fila.includes(p)
                return (
                  <button key={p} id={`resposta-${p}`} type="button" className="linha toca" onClick={() => { alterar(p) }}>
                    <span className="rot">
                      <span className="sec peq">{NOMES[p]}</span>
                      <span>{resposta(p, r, hoje)}{suposta && <span className="sec"> (suposto)</span>}</span>
                    </span>
                    <span className="acao">{suposta || (p === 'exercicio' && r.exercicio === null) ? 'Responder' : 'Alterar'}</span>
                  </button>
                )
              })}
            </div>
          </div>
        ))}
        <div className="grupo">
          <button type="button" className="linha toca acao" aria-haspopup="dialog" onClick={() => { abrir('compartilhar') }}>Compartilhar o cenário</button>
          <button type="button" className="linha toca acao" aria-haspopup="dialog" onClick={() => { abrir('dados') }}>Levar para outro aparelho</button>
        </div>
      </div>
      <button type="button" className="bt txt apagar ml-2" onClick={() => { setApagando(true) }}>Apagar respostas…</button>
      <Confirmar
        pedido={apagando ? {
          titulo: 'Apagar todas as respostas?',
          texto: 'Elas estão só neste navegador e não podem ser recuperadas.',
          acao: 'Apagar respostas',
          cancelar: 'Cancelar',
          confirmar: apagar,
        } : null}
        fechar={() => { setApagando(false) }}
      />
    </section>
  )
}
