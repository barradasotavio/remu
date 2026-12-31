import { CaretRightIcon, MinusIcon, PlusIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { cn } from '../comum/classes'
import { reais } from '../comum/formato'
import type { Centavos } from '../motor/index'
import { BaseDaLinha } from './bases'
import { REDONDO } from './botoes'
import { Detalhe, Numero } from './textos'

/** Bloco de linhas. `legenda`: nome do conjunto de opções, só para o leitor de tela. */
export function Grupo({ children, legenda }: { children: ReactNode; legenda?: string }) {
  const grupo = (
    <div
      className={cn(
        'overflow-hidden rounded-2xl bg-card in-data-painel:border in-data-painel:border-border',
        '*:relative *:not-first:before:absolute *:not-first:before:top-0 *:not-first:before:right-0 *:not-first:before:left-4 *:not-first:before:border-t *:not-first:before:border-border',
        // O contorno de foco segue a curva dos cantos do grupo.
        '*:first:rounded-t-2xl *:last:rounded-b-2xl',
        // Se uma linha tem detalhe ou campo, todas ficam da altura dela.
        'has-data-alta:*:min-h-row-double',
      )}
    >
      {children}
    </div>
  )
  return legenda === undefined ? grupo : <fieldset><legend className="sr-only">{legenda}</legend>{grupo}</fieldset>
}

/** Uma chave e os ajustes que dependem dela, em uma só linha do grupo. */
export const Conjunto = ({ chave, children }: { chave: ReactNode; children: ReactNode }) => (
  <div>{chave}<div className="grid px-4 pb-2.5">{children}</div></div>
)

export const NotaDoGrupo = ({ children, status = false }: { children: ReactNode; status?: boolean }) => (
  <p className="mx-4 mt-2.5 text-note text-muted-foreground" role={status ? 'status' : undefined}>{children}</p>
)

interface Textos {
  readonly titulo: ReactNode
  readonly detalhe?: string | undefined
}
const temDetalhe = (detalhe: string | undefined) => detalhe !== undefined && detalhe !== ''

const Rotulo = ({ titulo, detalhe }: Textos) => (
  <span className="grid grow basis-32 gap-0.5 spacing-rem">
    <span>{titulo}</span>
    {temDetalhe(detalhe) && <Detalhe>{detalhe}</Detalhe>}
  </span>
)
const Valor = ({ children, total = false }: { children: ReactNode; total?: boolean }) => (
  <span className={cn('ml-auto text-end', !total && 'text-muted-foreground')}><Numero>{children}</Numero></span>
)
const Seta = () => <CaretRightIcon className="shrink-0 text-muted-foreground" weight="bold" aria-hidden />

export function Linha({ titulo, detalhe, total = false, children }: Textos & { total?: boolean; children?: ReactNode }) {
  return (
    <BaseDaLinha alta={temDetalhe(detalhe)} render={<div className={cn(total && 'font-semibold')} />}>
      <Rotulo titulo={titulo} detalhe={detalhe} />
      {children !== undefined && <Valor total={total}>{children}</Valor>}
    </BaseDaLinha>
  )
}

/** Linha que se toca inteira. `seta`: leva a outra tela ou folha. */
export function LinhaDeBotao({ titulo, detalhe, tom, seta = false, atual = false, abreFolha = false, desativada = false, aoTocar, children }: Textos & {
  tom?: 'acao' | 'perigo'
  seta?: boolean
  /** O que a linha abre já está na tela, ao lado. */
  atual?: boolean
  abreFolha?: boolean
  desativada?: boolean
  aoTocar: () => void
  children?: ReactNode
}) {
  return (
    <BaseDaLinha
      alta={temDetalhe(detalhe)}
      render={
        <button
          type="button"
          className={cn('active:brightness-90', tom === 'acao' && 'text-primary', tom === 'perigo' && 'text-destructive')}
          disabled={desativada}
          aria-current={atual || undefined}
          aria-haspopup={abreFolha ? 'dialog' : undefined}
          onClick={aoTocar}
        />
      }
    >
      <Rotulo titulo={atual ? <span className="font-semibold text-primary">{titulo}</span> : titulo} detalhe={detalhe} />
      {children !== undefined && <Valor>{children}</Valor>}
      {seta && <Seta />}
    </BaseDaLinha>
  )
}

/** Pergunta e resposta, que quebram entre si sem levar a seta para outra linha. `falta`: a pergunta ainda espera resposta. */
export function LinhaDeResposta({ id, pergunta, resposta, falta, aoTocar }: { id: string; pergunta: string; resposta: string; falta: boolean; aoTocar: () => void }) {
  return (
    <BaseDaLinha semQuebra render={<button id={id} type="button" className="active:brightness-90" onClick={aoTocar} />}>
      <span className="flex flex-1 flex-wrap justify-between gap-x-3 gap-y-0.5">
        <span>{pergunta}</span>{' '}
        <span className={cn('ml-auto text-end grande:ml-0 grande:text-start', falta ? 'text-primary' : 'text-muted-foreground')}>{resposta}</span>
      </span>
      <Seta />
    </BaseDaLinha>
  )
}

/** Abre outro site, em outra aba. */
export const LinhaDeLink = ({ titulo, detalhe, endereco }: Textos & { endereco: string }) => (
  <BaseDaLinha alta={temDetalhe(detalhe)} render={<a href={endereco} target="_blank" rel="noopener noreferrer" />}>
    <Rotulo titulo={<span className="text-primary">{titulo}</span>} detalhe={detalhe} />
  </BaseDaLinha>
)

/** Número pequeno, com botões de menos e mais. */
export function LinhaDeContagem({ titulo, valor, minimo, maximo, mudar, menos, mais }: { titulo: string; valor: number; minimo: number; maximo: number; mudar: (n: number) => void; menos: string; mais: string }) {
  return (
    <BaseDaLinha foco>
      <Rotulo titulo={titulo} />
      <span className="ml-auto flex items-center justify-end gap-1">
        <button type="button" className={REDONDO} aria-label={menos} disabled={valor <= minimo} onClick={() => { mudar(valor - 1) }}><MinusIcon weight="bold" aria-hidden /></button>
        <output className="min-w-6 text-center text-heading font-semibold spacing-rem" aria-live="polite">{valor}</output>
        <button type="button" className={REDONDO} aria-label={mais} disabled={valor >= maximo} onClick={() => { mudar(valor + 1) }}><PlusIcon weight="bold" aria-hidden /></button>
      </span>
    </BaseDaLinha>
  )
}

export interface Parcela {
  readonly titulo: string
  readonly valor: Centavos
  readonly total?: boolean
}

/** Mostra as parcelas diferentes de zero e os totais. */
export const Parcelas = ({ itens }: { itens: readonly Parcela[] }) =>
  itens
    .filter((p) => p.valor !== 0 || p.total)
    .map((p) => <Linha key={p.titulo} titulo={p.titulo} total={p.total ?? false}>{reais(p.valor)}</Linha>)

/** Título e blocos. `id`: o título também nomeia a seção para o leitor de tela. */
export function Secao({ titulo, nivel: Titulo = 'h3', id, nota, children }: { titulo: string; nivel?: 'h2' | 'h3'; id?: string; nota?: string | undefined; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <Titulo className="mx-4 mb-3 text-heading font-semibold" id={id}>{titulo}</Titulo>
      {children}
      {nota !== undefined && <NotaDoGrupo>{nota}</NotaDoGrupo>}
    </section>
  )
}
