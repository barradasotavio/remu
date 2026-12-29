import { WarningCircleIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { cn } from '../comum/classes'
import { DETALHE, NUMERO } from './estilos'

/** Parágrafo de apoio, abaixo de um título. */
export const Apoio = ({ children }: { children: ReactNode }) => <p className="text-muted-foreground">{children}</p>

/** `status`: o leitor de tela anuncia quando o texto muda. */
export const Nota = ({ children, status = false }: { children: ReactNode; status?: boolean }) => (
  <p className="text-note text-muted-foreground" role={status ? 'status' : undefined}>{children}</p>
)

export const Detalhe = ({ children }: { children: ReactNode }) => <span className={DETALHE}>{children}</span>

export const Destacado = ({ children }: { children: ReactNode }) => <span className={cn('font-semibold', NUMERO)}>{children}</span>

export const Subtitulo = ({ children }: { children: ReactNode }) => <h3 className="mx-4 mb-2.5 text-detail font-semibold text-muted-foreground">{children}</h3>

/** Título da pergunta, que recebe o foco quando ela abre. `h1` na tela toda; `h2` ao lado do resultado. */
export function Enunciado({ nivel: Titulo, id, titulo, descricao = '' }: { nivel: 'h1' | 'h2'; id?: string; titulo: string; descricao?: string }) {
  return (
    <div className="grid gap-2.5">
      <Titulo className="text-title font-bold text-balance wrap-break-word outline-none grande:hyphens-auto" tabIndex={-1} data-titulo id={id}>{titulo}</Titulo>
      {descricao !== '' && <Apoio>{descricao}</Apoio>}
    </div>
  )
}

export const Erro = ({ children }: { children: ReactNode }) => (
  <p className="flex items-start gap-2 font-semibold text-destructive"><WarningCircleIcon className="mt-0.5 shrink-0" weight="bold" aria-hidden />{children}</p>
)
