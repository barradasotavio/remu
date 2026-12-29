import { AlertDialog } from '@base-ui/react/alert-dialog'
import { Drawer } from '@base-ui/react/drawer'
import { XIcon } from '@phosphor-icons/react'
import { useRef, useState, type ReactNode } from 'react'
import { umClique } from '../comum/clique'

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
        <Drawer.Backdrop className="veu" />
        <Drawer.Viewport className="palco">
          <Drawer.Popup ref={popup} className="folha elevado" finalFocus={focoAoFechar} initialFocus={() => popup.current?.querySelector<HTMLElement>('[data-titulo]') ?? true}>
            <div className="conteudo">{conteudo}</div>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  )
}

export const TituloDaFolha = ({ children, className = 'tit-folha' }: { children: ReactNode; className?: string }) => (
  <Drawer.Title className={className} tabIndex={-1} data-titulo>{children}</Drawer.Title>
)

/** Folha só de leitura, com título e botão de fechar. */
export function FolhaDeLeitura({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <>
      <div className="topo">
        <span />
        <Drawer.Close onClickCapture={umClique} className="bt redondo" aria-label="Fechar"><XIcon weight="bold" aria-hidden /></Drawer.Close>
      </div>
      <Drawer.Content className="corpo">
        <TituloDaFolha>{titulo}</TituloDaFolha>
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
        <AlertDialog.Backdrop className="veu alto" />
        <AlertDialog.Popup className="acoes">
          {p !== null && (
            <>
              <div className="txts">
                <AlertDialog.Title>{p.titulo}</AlertDialog.Title>
                {p.texto !== undefined && <AlertDialog.Description className="sec peq">{p.texto}</AlertDialog.Description>}
              </div>
              <button type="button" className="bt largo apagar" onClick={p.confirmar}>{p.acao}</button>
              <AlertDialog.Close className="bt largo">{p.cancelar}</AlertDialog.Close>
            </>
          )}
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
