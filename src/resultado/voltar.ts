import { useLocation, useNavigate, type NavigateFunction } from 'react-router'

const DO_APP = { doApp: true }

/** Abre uma rota sobre o resultado e marca que há para onde voltar. */
export const abrirRota = (navegar: NavigateFunction, rota: string): void => { void navegar(`/resultado/${rota}`, { state: DO_APP }) }

/** Fecha o que está sobre o resultado. Quem chegou por endereço direto não tem o resultado no histórico. */
export function useVoltar(): () => void {
  const navegar = useNavigate()
  const local = useLocation()
  const { pathname } = local
  const state = local.state as typeof DO_APP | null
  return () => {
    // Segundo toque durante a animação de saída.
    if (pathname === '/resultado') return
    if (state?.doApp) void navegar(-1)
    else void navegar('/resultado', { replace: true })
  }
}
