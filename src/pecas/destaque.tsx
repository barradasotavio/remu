import { InfoIcon } from '@phosphor-icons/react'
import { useId, type MouseEvent, type ReactNode } from 'react'

/** O líquido do mês, com o título que troca o mês e a frase que abre o cálculo. */
export function Destaque({ titulo, valor, detalhe, frase, aoTocar }: { titulo: ReactNode; valor: string; detalhe: string; frase: string; aoTocar: () => void }) {
  return (
    <section className="px-1">
      <h1 className="font-semibold text-muted-foreground outline-none" id="titulo" tabIndex={-1}>{titulo}</h1>
      <p className="text-amount font-bold tracking-tight whitespace-nowrap tabular-nums regular:text-amount-wide" id="liquido" aria-live="polite">{valor}</p>
      <p className="text-muted-foreground">{detalhe}</p>
      <button type="button" className="inline-flex min-h-11 items-center gap-1.5 py-1 text-start text-primary" aria-haspopup="dialog" onClick={aoTocar}>
        <span className="tabular-nums">{frase}</span>
        <InfoIcon className="shrink-0" weight="bold" aria-hidden />
      </button>
    </section>
  )
}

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
