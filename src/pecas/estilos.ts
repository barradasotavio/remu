import { cn } from '../comum/classes'

/** Uma linha de um grupo. Os fios e a altura das linhas de um mesmo grupo são de `Grupo`. */
export const LINHA = cn('flex min-h-13 w-full flex-wrap items-center justify-between gap-x-3 gap-y-0.5 px-4 py-3 text-start')
/** Contorna a linha toda quando o foco está no controle dentro dela. */
export const FOCO_NA_LINHA = cn('has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-primary')
export const NUMERO = cn('whitespace-nowrap tabular-nums grande:whitespace-normal')
export const DETALHE = cn('text-detail text-muted-foreground')
export const CAMPO = cn(
  'w-full rounded-xl border border-input bg-card text-body placeholder:text-muted-foreground',
  'disabled:opacity-45 aria-invalid:border-2 aria-invalid:border-destructive',
)
/** Menus e calendários, que flutuam sobre a página. */
export const FLUTUANTE = cn(
  'max-h-(--available-height) max-w-(--available-width) rounded-2xl bg-popover text-foreground shadow-popover ring ring-border outline-none',
  'transition-opacity duration-100 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none',
)
