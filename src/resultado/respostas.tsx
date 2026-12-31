import { useState } from 'react'
import { useHoje } from '../comum/hoje'
import { Confirmar } from '../pecas/folhas'
import { Grupo, LinhaDeBotao, LinhaDeResposta, Secao } from '../pecas/listas'
import { Subtitulo } from '../pecas/textos'
import { useLoja } from '../respostas/loja'
import type { Pergunta } from '../respostas/modelo'
import { seAplica } from '../respostas/situacao'
import { GRUPOS, NOMES, resposta } from '../respostas/textos'

export function Respostas({ alterar }: { alterar: (p: Pergunta) => void }) {
  const hoje = useHoje()
  const { respostas: r, fila, apagar } = useLoja()
  const [apagando, setApagando] = useState(false)
  return (
    <Secao nivel="h2" id="t-respostas" titulo="Respostas">
      <div className="grid gap-7">
        {GRUPOS.map(([nome, perguntas]) => (
          <div key={nome}>
            <Subtitulo>{nome}</Subtitulo>
            <Grupo>
              {perguntas.filter((p) => seAplica(p, r, hoje)).map((p) => {
                const suposta = fila.includes(p) || (p === 'exercicio' && r.exercicio === null)
                return <LinhaDeResposta key={p} id={`resposta-${p}`} pergunta={NOMES[p]} resposta={suposta ? 'Responder' : resposta(p, r, hoje)} falta={suposta} aoTocar={() => { alterar(p) }} />
              })}
            </Grupo>
          </div>
        ))}
        <Grupo>
          <LinhaDeBotao titulo="Recomeçar" tom="perigo" aoTocar={() => { setApagando(true) }} />
        </Grupo>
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
    </Secao>
  )
}
