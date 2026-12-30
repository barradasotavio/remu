import { useLocation, useNavigate, type NavigateFunction } from 'react-router'
import type { Modo } from '../perguntas/edicao'
import type { Passo } from '../perguntas/rascunho'

/** `nivel`: quantos passos do histórico até o resultado. Sem ele, a pessoa chegou por endereço direto ou está na sequência inicial. */
export interface Historico {
  readonly nivel?: number
  readonly modo?: Exclude<Modo, 'inicio'>
  /** Perguntas já abertas entre o resultado e esta, na ordem do histórico. */
  readonly anteriores?: readonly Passo[]
}

export const RESPONDER = 'responder'
export const rotaDaPergunta = (p: Passo): string => `/resultado/${RESPONDER}/${p}`

/** Abre uma rota sobre o resultado e marca que há para onde voltar. */
export const abrirRota = (navegar: NavigateFunction, rota: string, modo?: Historico['modo']): void => {
  void navegar(`/resultado/${rota}`, { state: { nivel: 1, modo } })
}

/** Volta um passo: fecha a folha ou sai da tela aberta. */
export function useRecuar(): () => void {
  const navegar = useNavigate()
  const local = useLocation()
  const { pathname } = local
  return () => {
    if (pathname === '/resultado') return
    if ((local.state as Historico | null)?.nivel) void navegar(-1)
    else void navegar(pathname.slice(0, pathname.lastIndexOf('/')), { replace: true })
  }
}

/** Volta ao resultado de uma vez, mesmo depois de várias perguntas. */
export function useVoltar(): () => void {
  const navegar = useNavigate()
  const local = useLocation()
  const { pathname } = local
  const nivel = (local.state as Historico | null)?.nivel
  return () => {
    // Segundo toque durante a animação de saída.
    if (pathname === '/resultado') return
    if (nivel) void navegar(-nivel)
    else void navegar('/resultado', { replace: true })
  }
}
