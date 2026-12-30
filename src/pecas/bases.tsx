import { useRender } from '@base-ui/react/use-render'
import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { cn } from '../comum/classes'

/** Elemento que recebe a aparência da base. Se uma classe dele conflitar com uma da base, a dele vence. */
type Elemento = ReactElement<{ className?: string }>

/** Uma linha de um grupo. */
export function BaseDaLinha({ render, children, alta = false, foco = false, semQuebra = false, baixa = false }: {
  /** Sem ele, a linha é uma `div`. */
  render?: Elemento
  children: ReactNode
  /** Tem detalhe ou campo. O `Grupo` usa isso para igualar a altura das linhas. */
  alta?: boolean
  /** Contorna a linha toda quando o foco está no controle dentro dela. */
  foco?: boolean
  semQuebra?: boolean
  baixa?: boolean
}) {
  return useRender({
    render,
    props: {
      children,
      'data-alta': alta ? '' : undefined,
      className: cn(
        'flex min-h-13 w-full flex-wrap items-center justify-between gap-x-3 gap-y-0.5 px-4 py-3 text-start',
        // O `Grupo` corta o que passa da borda: o contorno de foco da linha fica para dentro.
        'focus-visible:-outline-offset-3',
        foco && 'has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-primary',
        semQuebra && 'flex-nowrap',
        baixa && 'py-1',
        render?.props.className,
      ),
    },
  })
}

/** Linha com rótulo à esquerda e campo à direita. `larga`: com texto ampliado, o campo ocupa a linha inteira. */
export const BaseDoCampo = ({ id, rotulo, larga = false, children }: { id: string; rotulo: ReactNode; larga?: boolean; children: ReactNode }) => (
  <BaseDaLinha alta render={<div className="has-disabled:text-muted-foreground" />}>
    <label className="grid grow basis-22 gap-0.5 spacing-rem" htmlFor={id}>{rotulo}</label>
    <span className={cn('ml-auto flex items-center justify-end gap-2 grande:flex-wrap', larga && 'grande:w-full')}>{children}</span>
  </BaseDaLinha>
)

/** Campo de digitação. `comBotao`: reserva o espaço de um botão sobre o fim do campo. */
export const CampoDeTexto = ({ alto = false, aoFim = false, comBotao = false, apagado = false, numerico = false, ...props }: Omit<ComponentProps<'input'>, 'className'> & {
  alto?: boolean
  aoFim?: boolean
  comBotao?: boolean
  apagado?: boolean
  numerico?: boolean
}) => (
  <input
    {...props}
    className={cn(
      'w-full rounded-xl border border-input bg-card text-body placeholder:text-muted-foreground',
      'disabled:opacity-45 aria-invalid:border-2 aria-invalid:border-destructive',
      alto ? 'min-h-12 pl-3.5' : 'min-h-11 pl-3',
      comBotao ? 'pr-12' : 'pr-3',
      aoFim && 'text-end',
      apagado && 'text-muted-foreground',
      numerico && 'tabular-nums',
    )}
  />
)

/** Menus e calendários, que flutuam sobre a página. */
export function Flutuante({ render, children }: { render: Elemento; children: ReactNode }) {
  return useRender({
    render,
    props: {
      children,
      className: cn(
        'flex max-h-(--available-height) max-w-(--available-width) flex-col overflow-hidden rounded-2xl bg-popover text-foreground shadow-popover ring ring-border outline-none',
        'transition-opacity duration-100 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none',
        render.props.className,
      ),
    },
  })
}
