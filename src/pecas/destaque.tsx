import { CaretRightIcon, InfoIcon } from '@phosphor-icons/react'
import { useId, type MouseEvent, type ReactElement, type ReactNode } from 'react'
import { cn } from '../comum/classes'
import { Numero } from './textos'

interface PropsDoDestaque {
  /** `h2` ao lado de outra tela, com o valor menor. */
  readonly nivel?: 'h1' | 'h2'
  readonly id: string
  readonly titulo: string
  /** O título com um controle dentro. O leitor de tela lê `titulo`. */
  readonly comControle?: ReactNode
  readonly valor: string
  readonly detalhe: string
  /** Com que regras o valor foi calculado. Abre o cálculo. */
  readonly frase?: string | undefined
  readonly aoTocar?: () => void
}

/** Título, valor principal e a frase que abre o cálculo. A altura não muda com um controle no título: trocar de tela não desloca o que vem abaixo. */
export function Destaque({ nivel: Titulo = 'h1', id, titulo, comControle, valor, detalhe, frase, aoTocar }: PropsDoDestaque) {
  return (
    // A frase tem folga de toque: sem o desconto, o vão até o primeiro bloco pareceria maior que os outros.
    <section className={cn('px-1', frase !== undefined && '-mb-2.5')}>
      <Titulo className="flex min-h-8 flex-wrap items-center gap-x-1 font-semibold text-muted-foreground outline-none *:-my-2 *:ml-0" id={id} tabIndex={-1} aria-label={comControle === undefined ? undefined : titulo}>{comControle ?? <span>{titulo}</span>}</Titulo>
      <p className={cn('text-amount font-bold tracking-tight whitespace-nowrap tabular-nums', Titulo === 'h1' && 'regular:text-amount-wide')} id={`${id}-valor`} aria-live="polite">{valor}</p>
      <p className="text-muted-foreground tabular-nums">{detalhe}</p>
      {frase !== undefined && (
        <button type="button" className="inline-flex min-h-11 items-center gap-1.5 py-1 text-start text-primary" aria-haspopup="dialog" onClick={aoTocar}>
          <span className="tabular-nums">{frase}</span>
          <InfoIcon className="shrink-0" weight="bold" aria-hidden />
        </button>
      )}
    </section>
  )
}

/** Um total e, abaixo do separador, a ação que leva à tela dele. O cartão se toca inteiro. */
export const CartaoDoTotal = ({ titulo, valor, icone, acao, aoTocar }: { titulo: string; valor: string; icone: ReactElement; acao: string; aoTocar: () => void }) => (
  <button type="button" className="grid w-full rounded-2xl bg-card text-start active:brightness-90" onClick={aoTocar}>
    <span className="flex min-h-13 flex-wrap items-center justify-between gap-x-3 px-4 py-3">
      <span>{titulo}</span>{' '}
      <span className="ml-auto text-heading font-semibold"><Numero>{valor}</Numero></span>
    </span>{' '}
    <span className="ml-4 flex min-h-13 items-center gap-2 border-t border-border py-3 pr-4 text-primary">
      <span className="shrink-0">{icone}</span>
      <span className="flex-1">{acao}</span>
      <CaretRightIcon className="shrink-0" weight="bold" aria-hidden />
    </span>
  </button>
)

/** Cartão que chama para a próxima pergunta. */
export function Convite({ nota, titulo, aoClicar, children }: { nota: string; titulo: string; aoClicar: (e: MouseEvent) => void; children: ReactNode }) {
  const id = useId()
  return (
    <section className="grid gap-4 rounded-2xl bg-card px-4 pt-5 pb-4" onClickCapture={aoClicar} aria-labelledby={id}>
      <div className="grid gap-1">
        <p className="text-note text-muted-foreground">{nota}</p>
        <h2 className="text-heading font-bold" id={id}>{titulo}</h2>
      </div>
      {children}
    </section>
  )
}
