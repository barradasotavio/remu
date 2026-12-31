import type { ReactNode } from 'react'
import { cn } from '../comum/classes'
import { useRolagem } from '../comum/tela'

/** Barra do topo. Fica translúcida quando o conteúdo passa por baixo. */
export function Barra({ inicio, fim }: { inicio: ReactNode; fim?: ReactNode }) {
  const { rolou } = useRolagem('')
  return (
    <header className={cn('sticky top-0 z-2 border-b border-transparent grande:static', rolou && 'border-border bg-toolbar backdrop-blur-xl backdrop-saturate-180')}>
      <div className="mx-auto flex min-h-13 max-w-7xl flex-wrap items-center justify-between gap-x-3 px-safe-4 pt-safe-1 pb-1 regular:px-8">{inicio}{fim}</div>
    </header>
  )
}
