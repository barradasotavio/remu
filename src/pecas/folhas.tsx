import { AlertDialog } from '@base-ui/react/alert-dialog'
import { Drawer } from '@base-ui/react/drawer'
import { XIcon } from '@phosphor-icons/react'
import { useRef, useState, type ReactNode } from 'react'
import { umClique } from '../comum/clique'
import { estiloDoBotao, REDONDO } from './botoes'
import { DETALHE } from './estilos'

/** Guarda o último conteúdo para a animação de saída. */
function useUltimo<T>(atual: T | null): T | null {
  const [ultimo, setUltimo] = useState(atual)
  if (atual !== null && atual !== ultimo) setUltimo(atual)
  return atual ?? ultimo
}

/** Gaveta no celular e janela no desktop. Fechada quando `children` é null. */
export function Folha({ children, fechar, focoAoFechar }: { children: ReactNode; fechar: () => void; focoAoFechar: () => HTMLElement | null }) {
  const conteudo = useUltimo(children)
  const popup = useRef<HTMLDivElement>(null)
  return (
    <Drawer.Root open={children !== null} onOpenChange={(aberta) => { if (!aberta) fechar() }}>
      <Drawer.Portal>
        <Drawer.Backdrop className="fixed inset-0 z-10 bg-overlay motion-overlay" />
        <Drawer.Viewport className="fixed inset-0 z-10 flex items-end justify-center pt-6 regular:items-center regular:pt-0">
          <Drawer.Popup ref={popup} className="flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-t-4xl bg-sheet outline-none elevated motion-drawer regular:max-h-sheet regular:max-w-xl regular:rounded-3xl" finalFocus={focoAoFechar} initialFocus={() => popup.current?.querySelector<HTMLElement>('[data-titulo]') ?? true}>
            <div className="flex min-h-0 flex-col">{conteudo}</div>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  )
}

/** Folha com título e botão de fechar. */
export function FolhaDeLeitura({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <>
      <div className="flex shrink-0 justify-end px-4 pt-3.5 pb-2">
        <Drawer.Close onClickCapture={umClique} className={REDONDO} aria-label="Fechar"><XIcon weight="bold" aria-hidden /></Drawer.Close>
      </div>
      <Drawer.Content className="grid auto-rows-max content-start gap-8 overflow-y-auto overscroll-contain px-5 pt-2.5 pb-safe-7">
        <Drawer.Title className="text-title font-bold outline-none" tabIndex={-1} data-titulo>{titulo}</Drawer.Title>
        {children}
      </Drawer.Content>
    </>
  )
}

interface Confirmacao {
  readonly titulo: string
  readonly texto?: string
  readonly acao: string
  readonly cancelar: string
  /** Quem pede também fecha o aviso. */
  readonly confirmar: () => void
}

export function Confirmar({ pedido, fechar }: { pedido: Confirmacao | null; fechar: () => void }) {
  const p = useUltimo(pedido)
  return (
    <AlertDialog.Root open={pedido !== null} onOpenChange={(aberto) => { if (!aberto) fechar() }}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-20 bg-overlay motion-overlay" />
        <AlertDialog.Popup className="fixed inset-x-2 bottom-safe-2 z-20 mx-auto grid max-h-11/12 max-w-md gap-2 overflow-y-auto rounded-4xl bg-popover px-4 pt-5 pb-4 outline-none motion-dialog regular:inset-0 regular:m-auto regular:h-max regular:w-xs regular:rounded-3xl">
          {p !== null && (
            <>
              <div className="grid gap-1 px-2 pb-2.5">
                <AlertDialog.Title className="font-semibold">{p.titulo}</AlertDialog.Title>
                {p.texto !== undefined && <AlertDialog.Description className={DETALHE}>{p.texto}</AlertDialog.Description>}
              </div>
              <button type="button" className={estiloDoBotao({ largo: true, perigo: true })} onClick={p.confirmar}>{p.acao}</button>
              <AlertDialog.Close className={estiloDoBotao({ largo: true })}>{p.cancelar}</AlertDialog.Close>
            </>
          )}
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
