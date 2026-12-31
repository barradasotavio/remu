import { NumberField } from '@base-ui/react/number-field'
import { Select } from '@base-ui/react/select'
import { Slider } from '@base-ui/react/slider'
import { Switch } from '@base-ui/react/switch'
import { CaretUpDownIcon, CheckIcon, MinusIcon, PlusIcon } from '@phosphor-icons/react'
import { useId, type ReactElement, type ReactNode } from 'react'
import { cn } from '../comum/classes'
import { BaseDaLinha, BaseDoCampo, CampoDeTexto, Flutuante } from './bases'
import { REDONDO } from './botoes'
import { Grupo } from './listas'
import { Detalhe, Numero } from './textos'

interface Opcao<V> {
  readonly valor: V
  readonly rotulo: string
  readonly detalhe?: string | undefined
  /** Texto curto à direita, na mesma linha. */
  readonly valorAoLado?: string
}

interface PropsEscolha<V> {
  readonly rotulo: string
  readonly opcoes: readonly Opcao<V>[]
  readonly valor: V | null
  readonly mudar: (valor: V) => void
}

/** Texto de uma opção, ao lado do controle. Fica em negrito enquanto a opção está marcada. */
const RotuloDaOpcao = ({ rotulo, detalhe }: { rotulo: string; detalhe?: string | undefined }) => (
  <span className="grid flex-1 gap-0.5 peer-checked:*:first:font-semibold">
    <span>{rotulo}</span>
    {detalhe !== undefined && <Detalhe>{detalhe}</Detalhe>}
  </span>
)
const AoLado = ({ children }: { children: string }) => <span className="text-muted-foreground"><Numero>{children}</Numero></span>

/** Lista de opções em que só uma vale. */
export function Opcoes<V>({ rotulo, opcoes, valor, mudar }: PropsEscolha<V>) {
  const nome = useId()
  return (
    <Grupo legenda={rotulo}>
      {opcoes.map((o) => (
        <BaseDaLinha key={o.rotulo} foco semQuebra alta={o.detalhe !== undefined} render={<label />}>
          <input className="peer sr-only" type="radio" name={nome} checked={valor === o.valor} onChange={() => { mudar(o.valor) }} />
          <RotuloDaOpcao rotulo={o.rotulo} detalhe={o.detalhe} />
          {o.valorAoLado !== undefined && <AoLado>{o.valorAoLado}</AoLado>}
          <CheckIcon className="shrink-0 text-primary peer-not-checked:invisible" weight="bold" aria-hidden />
        </BaseDaLinha>
      ))}
    </Grupo>
  )
}

/** Lista de opções em que valem várias. */
export function Marcacoes<V>({ rotulo, opcoes, marcada, mudar }: { rotulo: string; opcoes: readonly Opcao<V>[]; marcada: (valor: V) => boolean; mudar: (valor: V, marcar: boolean) => void }) {
  return (
    <Grupo legenda={rotulo}>
      {opcoes.map((o) => (
        <BaseDaLinha key={o.rotulo} foco semQuebra render={<label />}>
          <input className="peer sr-only" type="checkbox" checked={marcada(o.valor)} onChange={(e) => { mudar(o.valor, e.target.checked) }} />
          <span className="grid size-6 shrink-0 place-items-center rounded-md border-2 border-input text-detail text-transparent spacing-rem peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground"><CheckIcon weight="bold" aria-hidden /></span>
          <RotuloDaOpcao rotulo={o.rotulo} />
          {o.valorAoLado !== undefined && <AoLado>{o.valorAoLado}</AoLado>}
        </BaseDaLinha>
      ))}
    </Grupo>
  )
}

/** Números em botões, separados em blocos com nome. */
export function EscolhaDeNumero({ rotulo, blocos, valor, mudar }: { rotulo: string; blocos: readonly { nome: string; numeros: readonly number[] }[]; valor: number | null; mudar: (n: number) => void }) {
  const nome = useId()
  return (
    <fieldset className="grid gap-4">
      <legend className="sr-only">{rotulo}</legend>
      {blocos.map((b) => (
        <div key={b.nome} role="group" aria-label={b.nome}>
          <p className="mb-2 text-detail font-semibold text-muted-foreground" aria-hidden>{b.nome}</p>
          <div className="flex flex-wrap gap-2.5">
            {b.numeros.map((n) => (
              <label key={n} className="relative grid min-w-14 place-items-center rounded-xl bg-card px-4 py-3 text-heading font-semibold has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary">
                <input className="sr-only" type="radio" name={nome} checked={valor === n} onChange={() => { mudar(n) }} />
                {n}
              </label>
            ))}
          </div>
        </div>
      ))}
    </fieldset>
  )
}

export function SimNao({ rotulo, valor, mudar, sim, nao }: { rotulo: string; valor: boolean; mudar: (v: boolean) => void; sim?: string; nao?: string }) {
  return (
    <Opcoes
      rotulo={rotulo}
      valor={valor}
      mudar={mudar}
      opcoes={[{ valor: true, rotulo: 'Sim', detalhe: sim }, { valor: false, rotulo: 'Não', detalhe: nao }]}
    />
  )
}

const TRILHA = cn('flex rounded-full bg-secondary p-0.5 grande:w-full grande:flex-col grande:rounded-2xl')
const SEGMENTO = cn(
  'relative grid flex-1 place-items-center rounded-full text-center grande:flex-none grande:rounded-xl',
  'has-checked:bg-segment has-checked:font-semibold has-checked:shadow-sm has-focus-visible:outline-3 has-focus-visible:outline-primary',
)

/** Controle segmentado que troca o que a seção mostra. Pequeno, para não disputar atenção com o conteúdo. Com ícones, o rótulo fica só para o leitor de tela. */
export function Segmentos<V>({ rotulo, opcoes, valor, mudar }: Omit<PropsEscolha<V>, 'opcoes'> & { opcoes: readonly { valor: V; rotulo: string; icone?: ReactElement }[] }) {
  const nome = useId()
  return (
    <fieldset className={TRILHA}>
      <legend className="sr-only">{rotulo}</legend>
      {opcoes.map((o) => (
        <label
          key={String(o.valor)}
          className={cn(
            SEGMENTO,
            // A área de toque passa da borda até 44 px.
            'min-h-7 after:absolute after:inset-x-0 after:-inset-y-2 grande:min-h-11 grande:px-3 grande:py-1 grande:after:inset-y-0',
            o.icone ? 'w-10 text-body grande:w-auto' : 'px-3 text-note',
          )}
        >
          <input className="sr-only" type="radio" name={nome} checked={valor === o.valor} onChange={() => { mudar(o.valor) }} />
          {o.icone ? <>{o.icone}<span className="sr-only">{o.rotulo}</span></> : o.rotulo}
        </label>
      ))}
    </fieldset>
  )
}

/** Rótulo, controle e valor em uma linha. Desativado, continua na tela, esmaecido. */
const AJUSTE = cn('flex min-h-12 items-center gap-3 disabled:text-muted-foreground data-disabled:text-muted-foreground grande:flex-col grande:items-stretch grande:gap-1')
const ROTULO_DO_AJUSTE = cn('w-17 shrink-0 text-detail spacing-rem grande:w-auto')
const FIM_DO_AJUSTE = cn('w-10 shrink-0 text-end spacing-rem grande:w-auto grande:text-start')

/** Escolha curta em uma linha: rótulo, opções e unidade. */
export function Segmentado<V>({ rotulo, unidade, opcoes, valor, mudar, desativado = false }: PropsEscolha<V> & { unidade: string; desativado?: boolean }) {
  const nome = useId()
  return (
    <fieldset className={cn('group/ajuste', AJUSTE)} disabled={desativado}>
      <legend className="sr-only">{`${rotulo}, em ${unidade}`}</legend>
      <span className={ROTULO_DO_AJUSTE} aria-hidden>{rotulo}</span>
      <div className={cn(TRILHA, 'flex-1 group-disabled/ajuste:opacity-45 grande:flex-none')}>
        {opcoes.map((o) => (
          <label
            key={String(o.valor)}
            className={cn(
              SEGMENTO,
              'min-h-10 px-1.5 py-1 text-detail group-disabled/ajuste:cursor-default',
              // A área de toque passa da borda até 44 px.
              'after:absolute after:inset-x-0 after:-inset-y-0.5 grande:min-h-11 grande:after:inset-y-0',
            )}
          >
            <input className="sr-only" type="radio" name={nome} checked={valor === o.valor} onChange={() => { mudar(o.valor) }} />
            {o.rotulo}
          </label>
        ))}
      </div>
      <span className={cn(FIM_DO_AJUSTE, 'text-detail')} aria-hidden>{unidade}</span>
    </fieldset>
  )
}

export function Deslizante({ rotulo, valor, mudar, minimo, maximo, escrever, desativado = false }: {
  rotulo: string
  valor: number
  mudar: (valor: number) => void
  minimo: number
  maximo: number
  escrever: (valor: number) => string
  desativado?: boolean
}) {
  return (
    <Slider.Root className={AJUSTE} value={valor} min={minimo} max={maximo} disabled={desativado} onValueChange={mudar} thumbAlignment="edge">
      <Slider.Label className={ROTULO_DO_AJUSTE}>{rotulo}</Slider.Label>
      <Slider.Control className="flex min-h-11 flex-1 cursor-pointer touch-none items-center data-disabled:cursor-default data-disabled:opacity-45">
        <Slider.Track className="h-1.5 w-full rounded-full bg-secondary">
          <Slider.Indicator className="rounded-full bg-primary" />
          <Slider.Thumb className="size-7 rounded-full bg-thumb shadow-md ring ring-input spacing-rem has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary" getAriaValueText={(_, v) => escrever(v)} />
        </Slider.Track>
      </Slider.Control>
      <Slider.Value className={cn(FIM_DO_AJUSTE, 'font-semibold')}>{() => <Numero>{escrever(valor)}</Numero>}</Slider.Value>
    </Slider.Root>
  )
}

export function Chave({ titulo, detalhe, ligada, mudar, desativada = false }: { titulo: string; detalhe?: string; ligada: boolean; mudar: (v: boolean) => void; desativada?: boolean }) {
  const id = useId()
  return (
    <BaseDaLinha foco semQuebra alta={detalhe !== undefined}>
      <label className="grid flex-1 gap-0.5" htmlFor={id}>
        <span id={`${id}-t`}>{titulo}</span>
        {detalhe !== undefined && <Detalhe id={`${id}-d`}>{detalhe}</Detalhe>}
      </label>
      <Switch.Root
        id={id}
        nativeButton
        render={<button type="button" />}
        className="relative -my-1 h-7 w-13 shrink-0 rounded-full bg-input p-0.5 transition-colors duration-200 spacing-rem after:absolute after:inset-x-0 after:-inset-y-2 data-checked:bg-switch data-disabled:cursor-default data-disabled:opacity-45 motion-reduce:transition-none"
        checked={ligada}
        disabled={desativada}
        onCheckedChange={mudar}
        aria-labelledby={`${id}-t`}
        aria-describedby={detalhe === undefined ? undefined : `${id}-d`}
      >
        <Switch.Thumb className="block h-6 w-8 spacing-rem rounded-full bg-thumb shadow-sm transition-transform duration-200 data-checked:translate-x-4 motion-reduce:transition-none" />
      </Switch.Root>
    </BaseDaLinha>
  )
}

/** Lista suspensa. */
export function Menu<V extends string | number>({ id, rotulo, opcoes, valor, mudar, vazio = 'Escolha', desativado = false }: {
  id?: string
  rotulo: string
  opcoes: readonly Opcao<V>[]
  valor: V | null
  mudar: (valor: V) => void
  vazio?: string
  desativado?: boolean
}) {
  const itens = opcoes.map((o) => ({ value: o.valor, label: o.rotulo }))
  return (
    <Select.Root items={itens} value={valor} disabled={desativado} onValueChange={(v) => { if (v !== null) mudar(v) }}>
      <Select.Trigger id={id} className="ml-auto inline-flex min-h-11 max-w-full items-center justify-end gap-1 rounded-lg pl-2 text-end text-primary" aria-label={rotulo}>
        <Select.Value className="data-placeholder:text-muted-foreground" placeholder={vazio} />
        <Select.Icon className="shrink-0"><CaretUpDownIcon weight="bold" aria-hidden /></Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner className="z-30" alignItemWithTrigger={false} sideOffset={4} align="end">
          <Flutuante render={<Select.Popup className="min-w-(--anchor-width)" />}>
            <Select.List className="max-h-96 min-w-44 overflow-y-auto overscroll-contain p-1.5 outline-none spacing-rem">
              {itens.map((i) => (
                <Select.Item key={i.value} value={i.value} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl py-1.5 pr-3.5 pl-2 outline-none data-highlighted:bg-secondary">
                  <span className="w-4 shrink-0 text-primary spacing-rem"><Select.ItemIndicator><CheckIcon weight="bold" aria-hidden /></Select.ItemIndicator></span>
                  <Select.ItemText>{i.label}</Select.ItemText>
                </Select.Item>
              ))}
            </Select.List>
          </Flutuante>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  )
}

/** Rótulo à esquerda e campo à direita, dentro de um grupo. */
export function LinhaDeCampo({ rotulo, dica, valor, mudar, unidade = 'R$', exemplo = '0,00', invalido = false, desativado = false }: {
  rotulo: string
  dica?: string | undefined
  valor: string
  mudar: (texto: string) => void
  unidade?: 'R$' | '%'
  exemplo?: string
  invalido?: boolean
  desativado?: boolean
}) {
  const id = useId()
  return (
    <BaseDoCampo
      id={id}
      rotulo={
        <>
          <span>{rotulo}<span className="sr-only">{unidade === '%' ? ', em %' : ', em reais'}</span></span>
          {dica !== undefined && <Detalhe>{dica}</Detalhe>}
        </>
      }
    >
      {unidade === 'R$' && <span className="shrink-0 text-muted-foreground" aria-hidden>R$</span>}
      <span className="w-30 spacing-rem">
        <CampoDeTexto id={id} aoFim numerico inputMode="decimal" autoComplete="off" maxLength={14} placeholder={exemplo} aria-invalid={invalido} disabled={desativado} value={valor} onChange={(e) => { mudar(e.target.value) }} />
      </span>
      {unidade === '%' && <span className="shrink-0 text-muted-foreground" aria-hidden>%</span>}
    </BaseDoCampo>
  )
}

/** Número com botões para mudanças pequenas e campo para as grandes. */
export function LinhaDeQuantidade({ titulo, detalhe, valor, maximo, mudar }: { titulo: string; detalhe?: string; valor: number; maximo: number; mudar: (n: number) => void }) {
  const id = useId()
  const nome = detalhe === undefined ? titulo : `${titulo}, ${detalhe}`
  return (
    <BaseDaLinha alta={detalhe !== undefined}>
      <label className="grid grow basis-32 gap-0.5 spacing-rem" htmlFor={id}>
        <span>{titulo}</span>
        {detalhe !== undefined && <Detalhe>{detalhe}</Detalhe>}
      </label>
      <NumberField.Root id={id} value={valor} min={0} max={maximo} onValueChange={(n) => { mudar(Math.round(n ?? 0)) }} className="ml-auto">
        <NumberField.Group className="flex items-center gap-1">
          <NumberField.Decrement className={REDONDO} aria-label={`Menos: ${nome}`}><MinusIcon weight="bold" aria-hidden /></NumberField.Decrement>
          <NumberField.Input className="min-h-11 w-11 rounded-lg bg-transparent text-center text-heading font-semibold tabular-nums spacing-rem" inputMode="numeric" />
          <NumberField.Increment className={REDONDO} aria-label={`Mais: ${nome}`}><PlusIcon weight="bold" aria-hidden /></NumberField.Increment>
        </NumberField.Group>
      </NumberField.Root>
    </BaseDaLinha>
  )
}

/** Linha com um controle à direita. */
export function LinhaDeControle({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <BaseDaLinha foco baixa>
      <span className="grow basis-32 spacing-rem" aria-hidden>{titulo}</span>
      {children}
    </BaseDaLinha>
  )
}

/** Endereço para copiar: um toque seleciona tudo. */
export const Endereco = ({ rotulo, endereco }: { rotulo: string; endereco: string }) => (
  <CampoDeTexto apagado readOnly aria-label={rotulo} value={endereco} onFocus={(e) => { e.target.select() }} />
)
