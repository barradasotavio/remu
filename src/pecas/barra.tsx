import type { ReactNode } from 'react'
import { useRolagem } from '../comum/tela'

export function Barra({ inicio, fim }: { inicio: ReactNode; fim?: ReactNode }) {
  const { rolou } = useRolagem('')
  return <header className={rolou ? 'barra sob' : 'barra'}>{inicio}{fim}</header>
}
