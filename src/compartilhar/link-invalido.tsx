import { useNavigate } from 'react-router'
import { Barra } from '../pecas/barra'

export function LinkInvalido() {
  const navegar = useNavigate()
  return (
    <>
      <Barra inicio={<span className="meio">Simulador</span>} />
      <div className="inicio">
        <main className="pergunta">
          <div className="cab">
            <h1>Este link não funciona</h1>
            <p className="sec">Ele pode ter sido cortado ao copiar.</p>
          </div>
        </main>
        <div className="pes">
          <button type="button" className="bt pri largo" onClick={() => { void navegar('/') }}>Abrir o simulador</button>
        </div>
      </div>
    </>
  )
}
