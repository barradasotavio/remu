import type { MouseEvent } from 'react'

/** Ignora o segundo clique de um clique duplo, que cairia em um controle da tela seguinte. */
export function umClique(e: MouseEvent): void {
  // O React também traz para cá os cliques nos menus, que ficam fora do elemento na página.
  if (e.detail < 2 || !e.currentTarget.contains(e.target as Element)) return
  e.preventDefault()
  e.stopPropagation()
}
