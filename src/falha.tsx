import { useState } from 'react'
import { Confirmar } from './pecas/folhas'
import { useLoja } from './respostas/loja'

/** Última saída para um erro inesperado, sem depender das respostas salvas. */
export function Falha() {
  const { apagar } = useLoja()
  const [apagando, setApagando] = useState(false)
  const recomecar = () => {
    apagar()
    window.location.hash = '#/'
    window.location.reload()
  }
  return (
    <div className="inicio">
      <main className="pergunta">
        <div className="cab">
          <h1>Algo deu errado</h1>
          <p className="sec">Recarregue a página. Se o erro voltar, apague as respostas e comece de novo.</p>
        </div>
      </main>
      <div className="pes">
        <button type="button" className="bt pri largo" onClick={() => { window.location.reload() }}>Recarregar</button>
        <button type="button" className="bt txt largo apagar" onClick={() => { setApagando(true) }}>Apagar respostas…</button>
      </div>
      <Confirmar
        pedido={apagando ? {
          titulo: 'Apagar todas as respostas?',
          texto: 'Elas estão só neste navegador e não podem ser recuperadas.',
          acao: 'Apagar respostas',
          cancelar: 'Cancelar',
          confirmar: recomecar,
        } : null}
        fechar={() => { setApagando(false) }}
      />
    </div>
  )
}
