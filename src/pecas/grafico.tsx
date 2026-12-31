import { useId, type CSSProperties, type ReactNode } from 'react'
import { cn } from '../comum/classes'

/** Cartão com título, controles e, embaixo, o que eles escolhem. */
export function CartaoDoGrafico({ titulo, nota, controles, children }: { titulo: string; nota: ReactNode; controles: ReactNode; children: ReactNode }) {
  const id = useId()
  return (
    <section className="rounded-2xl bg-card p-4" aria-labelledby={id}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 regular:flex-nowrap">
        <div>
          <h2 className="text-heading font-semibold" id={id}>{titulo}</h2>
          {nota}
        </div>
        <div className="flex w-full justify-between gap-2 regular:w-auto grande:flex-col">{controles}</div>
      </div>
      {children}
    </section>
  )
}

/** Faces que dividem o mesmo lugar: trocar a visível não muda a altura nem a posição do resto. */
export const Troca = ({ children }: { children: ReactNode }) => <div className="grid *:col-start-1 *:row-start-1">{children}</div>
export const Face = ({ visivel, children }: { visivel: boolean; children: ReactNode }) => <div className={cn(!visivel && 'invisible')}>{children}</div>

export const AvisoDoGrafico = ({ children, acao }: { children: ReactNode; acao: ReactNode }) => (
  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-x-3 text-detail text-muted-foreground"><span>{children}</span>{acao}</div>
)

interface LinhaDaTabela {
  readonly nome: string
  readonly curto: string
  readonly valores: readonly string[]
}
/** Com o texto ampliado, cada linha vira um bloco, com o nome da coluna antes do valor. */
export function Tabela({ colunas, linhas }: { colunas: readonly [string, ...string[]]; linhas: readonly LinhaDaTabela[] }) {
  const [primeira, ...outras] = colunas
  const celula = cn('h-11 border-t border-border px-1 regular:h-14 grande:block grande:h-auto grande:border-0 grande:px-0 grande:py-0.5 grande:text-start')
  const cabeca = cn('bg-card px-1 py-2 align-bottom font-semibold text-muted-foreground in-data-rolagem:sticky in-data-rolagem:top-0')
  return (
    <table className="w-full border-collapse text-detail tabular-nums grande:block">
      <thead className="grande:sr-only grande:whitespace-normal">
        <tr>
          <th className={cn(cabeca, 'text-start')} scope="col">{primeira}</th>
          {outras.map((c) => <th key={c} className={cn(cabeca, 'text-end')} scope="col">{c} (R$)</th>)}
        </tr>
      </thead>
      <tbody className="grande:block">
        {linhas.map((l) => (
          <tr key={l.nome} className="grande:block grande:border-t grande:border-border grande:py-2">
            <th className={cn(celula, 'text-start font-semibold')} scope="row" aria-label={l.nome}>{l.curto}</th>
            {l.valores.map((v, i) => (
              <td key={outras[i]} className={cn(celula, 'text-end')}><span className="hidden text-muted-foreground grande:inline">{outras[i]} </span>{v}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Tabela que rola dentro da altura da `Troca`. O fim esmaecido mostra que há mais linhas. */
export const Rolagem = ({ rotulo, children }: { rotulo: string; children: ReactNode }) => (
  <div className="relative h-full has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary">
    <div className="absolute inset-0 overflow-y-auto mask-b-from-85% pb-7 outline-none grande:static grande:mask-none grande:pb-0" data-rolagem role="region" aria-label={rotulo} tabIndex={0}>{children}</div>
  </div>
)

interface Barra {
  readonly chave: string
  readonly nome: string
  readonly curto: string
  /** Vazio quando repete o da barra anterior. */
  readonly valor: string
  readonly diferenca: string
  /** O rótulo sobe um nível, para não encostar no anterior, e um fio o liga à barra. */
  readonly alto: boolean
  readonly marcada: boolean
  /** Altura até o topo, de 0 a 1, com o trecho tracejado incluído. */
  readonly altura: number
  /** Parte tracejada da altura: positiva se o cenário soma, negativa se tira, 0 se não aparece. */
  readonly trecho: number
}

/** Altura mínima para o tracejado aparecer. O que falta sai da barra: o topo fica no valor certo. */
const MENOR_TRECHO = '6px'
const TRACEJADO = cn('border-2 border-dashed border-primary')
const pct = (fracao: number) => `${fracao * 100}%`

/** Cada barra é também uma opção. `finas`: muitas barras, com letras menores. A legenda oculta continua ocupando o lugar dela. */
export function Barras({ nome, barras, finas, legenda, legendaVisivel, escolher }: { nome: string; barras: readonly Barra[]; finas: boolean; legenda: string; legendaVisivel: boolean; escolher: (indice: number) => void }) {
  const cantos = cn(finas ? 'rounded-t-sm' : 'rounded-t-md')
  const largura = cn(finas ? 'w-3/4' : 'w-3/5 max-w-16')
  return (
    <fieldset className="relative">
      <legend className="sr-only">{nome}</legend>
      <div className="grid auto-cols-fr grid-flow-col">
        {barras.map((b, i) => {
          const trecho = `max(${pct(Math.abs(b.trecho))}, ${MENOR_TRECHO})`
          return (
            <label key={b.chave} className={cn('chart-column justify-items-center rounded-xl py-1 has-focus-visible:outline-3 has-focus-visible:outline-primary', finas ? 'text-note' : 'text-detail')}>
              <input className="peer sr-only" type="radio" name={nome} checked={b.marcada} onChange={() => { escolher(i) }} aria-label={b.nome} />
              <span className="row-start-1 -mb-1 self-end text-note whitespace-nowrap text-muted-foreground tabular-nums" aria-hidden>{b.diferenca}</span>
              <span className={cn('whitespace-nowrap tabular-nums peer-checked:font-bold', b.alto ? 'chart-wire row-start-1' : 'row-start-2')} style={{ '--vao': 1 - b.altura } as CSSProperties} data-valor aria-hidden>{b.valor}</span>
              <span className="row-start-3 flex h-chart flex-col-reverse items-center justify-self-stretch border-b border-border" aria-hidden>
                <span className={cn('shrink-0 bg-primary', largura, b.trecho === 0 && cantos)} style={{ height: b.trecho === 0 ? pct(b.altura) : `calc(${pct(b.altura)} - ${trecho})` }} />
                {b.trecho !== 0 && <span className={cn('shrink-0', TRACEJADO, 'border-b-0', largura, cantos, b.trecho > 0 && 'bg-primary-muted')} style={{ height: trecho }} />}
              </span>
              <span className={cn('row-start-4 rounded-full py-0.5 text-center text-note peer-checked:bg-foreground peer-checked:font-semibold peer-checked:text-card', finas ? 'w-6 spacing-rem' : 'px-2')} aria-hidden>{b.curto}</span>
            </label>
          )
        })}
      </div>
      <p className={cn('mt-2.5 flex items-center justify-center gap-2 text-note text-muted-foreground', !legendaVisivel && 'invisible')} aria-hidden>
        <span className={cn('h-3 w-3.5 shrink-0 rounded-sm', TRACEJADO, barras.some((b) => b.trecho > 0) && 'bg-primary-muted')} />{legenda}
      </p>
    </fieldset>
  )
}
