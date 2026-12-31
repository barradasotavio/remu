import { CaretLeftIcon } from '@phosphor-icons/react'
import type { ReactElement, ReactNode } from 'react'
import { cn } from '../comum/classes'

const TOQUE = cn('active:brightness-90 disabled:cursor-default disabled:text-muted-foreground disabled:active:brightness-100')

interface Aparencia {
  /** `texto`: sem fundo, para a ação secundária. */
  readonly tipo?: 'principal' | 'neutro' | 'texto'
  readonly perigo?: boolean
  readonly largo?: boolean
  /** Tira o espaço desse lado, para o texto alinhar com a borda do conteúdo. */
  readonly rente?: 'inicio' | 'fim' | 'dois-lados' | undefined
}

export const estiloDoBotao = ({ tipo = 'neutro', perigo = false, largo = false, rente }: Aparencia): string =>
  cn(
    TOQUE,
    'min-h-11 rounded-full px-5 py-2 text-center font-semibold',
    tipo === 'principal' && 'bg-primary text-primary-foreground disabled:bg-secondary',
    tipo === 'neutro' && 'bg-secondary',
    tipo === 'texto' && 'px-2 font-normal text-primary',
    perigo && 'text-destructive',
    largo && 'min-h-12 w-full',
    rente === 'inicio' && 'pl-0',
    rente === 'fim' && '-mr-2',
    rente === 'dois-lados' && 'px-0',
  )

export function Botao({ children, icone, enviar = false, desativado = false, abreFolha = false, aoTocar, ...aparencia }: Aparencia & {
  children: ReactNode
  icone?: ReactElement
  /** Envia o formulário em que está. */
  enviar?: boolean
  desativado?: boolean
  abreFolha?: boolean
  aoTocar?: () => void
}) {
  return (
    <button type={enviar ? 'submit' : 'button'} className={cn(estiloDoBotao(aparencia), icone && 'flex items-center gap-1.5')} disabled={desativado} aria-haspopup={abreFolha ? 'dialog' : undefined} onClick={aoTocar}>
      {icone}{children}
    </button>
  )
}

/** `para`: nome da tela a que ele volta. */
export const BotaoVoltar = ({ para = 'Voltar', aoTocar }: { para?: string; aoTocar: () => void }) => (
  <Botao tipo="texto" rente="inicio" icone={<CaretLeftIcon weight="bold" aria-hidden />} aoTocar={aoTocar}>{para}</Botao>
)

/** Botão redondo, só com um ícone. */
export const REDONDO = cn(TOQUE, 'grid size-touch shrink-0 place-items-center rounded-full bg-secondary')
