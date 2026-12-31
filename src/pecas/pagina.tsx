import type { ReactNode, SubmitEvent } from 'react'
import { cn } from '../comum/classes'
import { Barra } from './barra'

/** Tela de uma pergunta ou de um aviso: conteúdo em cima, ações no pé. Com `enviar`, é um formulário, e as ações ficam presas ao pé da tela, menos com texto ampliado. */
export function Pagina({ barra, enviar, acoes, children }: { barra?: { inicio: ReactNode; fim?: ReactNode }; enviar?: () => void; acoes: ReactNode; children: ReactNode }) {
  const caixa = cn('mx-auto flex w-full max-w-lg flex-1 flex-col gap-6 px-5 pt-3 pb-safe-5 regular:flex-none regular:pt-24')
  const pe = cn('grid gap-1.5', enviar && 'sticky bottom-0 -mx-5 bg-background px-5 pt-2.5 pb-safe-2.5 grande:static')
  const conteudo = <><main className="flex-1">{children}</main><div className={pe}>{acoes}</div></>
  return (
    <div className="flex min-h-dvh flex-col">
      {barra && <Barra {...barra} />}
      {enviar ? <form className={caixa} onSubmit={aoEnviar(enviar)}>{conteudo}</form> : <div className={caixa}>{conteudo}</div>}
    </div>
  )
}

const aoEnviar = (enviar: () => void) => (e: SubmitEvent) => {
  e.preventDefault()
  enviar()
}

/** A mesma pergunta em um cartão, ao lado do resultado. */
export const Painel = ({ topo, enviar, acoes, children }: { topo: ReactNode; enviar: () => void; acoes: ReactNode; children: ReactNode }) => (
  <div className="rounded-3xl bg-card px-5 pt-3.5 pb-6" data-painel>
    <div className="elevated">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pb-3">{topo}</div>
      <form className="grid gap-5" onSubmit={aoEnviar(enviar)}>{children}<div className="grid gap-1.5">{acoes}</div></form>
    </div>
  </div>
)

const COLUNA = cn('grid content-start gap-11')

/** Página do resultado: uma coluna no celular; com `lateral`, duas. `escondida`: continua montada, para voltar do jeito que estava. */
export function PaginaDoResultado({ children, lateral, escondida = false }: { children: ReactNode; lateral?: ReactNode; escondida?: boolean }) {
  return (
    <main className={cn('mx-auto', lateral === undefined ? cn(COLUNA, 'max-w-lg px-4 pt-1 pb-safe-10') : 'flex max-w-7xl gap-12 px-8 pt-4 pb-14')} hidden={escondida}>
      {lateral === undefined ? children : <><div className={cn(COLUNA, 'flex-3')}>{children}</div><div className={cn(COLUNA, 'min-w-xs flex-2')}>{lateral}</div></>}
    </main>
  )
}
