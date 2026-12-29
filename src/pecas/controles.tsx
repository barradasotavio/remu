import { Select } from '@base-ui/react/select'
import { Switch } from '@base-ui/react/switch'
import { CaretUpDownIcon, CheckIcon } from '@phosphor-icons/react'
import { useId, type ReactNode } from 'react'
import { cn } from '../comum/classes'

interface Opcao<V> {
  readonly valor: V
  readonly rotulo: string
  readonly detalhe?: string | undefined
}

interface PropsEscolha<V> {
  readonly rotulo: string
  readonly opcoes: readonly Opcao<V>[]
  readonly valor: V | null
  readonly mudar: (valor: V) => void
}

/** Lista de opções em que só uma vale. */
export function Opcoes<V>({ rotulo, opcoes, valor, mudar }: PropsEscolha<V>) {
  const nome = useId()
  return (
    <fieldset className="grupo">
      <legend className="vh">{rotulo}</legend>
      {opcoes.map((o) => (
        <label key={String(o.valor)} className="linha op">
          <input className="vh" type="radio" name={nome} checked={valor === o.valor} onChange={() => { mudar(o.valor) }} />
          <span className="rot">
            <span>{o.rotulo}</span>
            {o.detalhe !== undefined && <span className="sec peq">{o.detalhe}</span>}
          </span>
          <CheckIcon className="visto" weight="bold" aria-hidden />
        </label>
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

export function Segmentado<V>({ rotulo, opcoes, valor, mudar }: PropsEscolha<V>) {
  const nome = useId()
  return (
    <fieldset className="seg">
      <legend className="vh">{rotulo}</legend>
      {opcoes.map((o) => (
        <label key={String(o.valor)}>
          <input className="vh" type="radio" name={nome} checked={valor === o.valor} onChange={() => { mudar(o.valor) }} />
          {o.rotulo}
        </label>
      ))}
    </fieldset>
  )
}

export function Chave({ titulo, detalhe, ligada, mudar, desativada = false }: { titulo: string; detalhe?: string; ligada: boolean; mudar: (v: boolean) => void; desativada?: boolean }) {
  const id = useId()
  return (
    <div className="linha op">
      <label className="rot" htmlFor={id}>
        <span id={`${id}-t`}>{titulo}</span>
        {detalhe !== undefined && <span className="sec peq" id={`${id}-d`}>{detalhe}</span>}
      </label>
      <Switch.Root
        id={id}
        nativeButton
        render={<button type="button" />}
        className="chave"
        checked={ligada}
        disabled={desativada}
        onCheckedChange={mudar}
        aria-labelledby={`${id}-t`}
        aria-describedby={detalhe === undefined ? undefined : `${id}-d`}
      >
        <Switch.Thumb />
      </Switch.Root>
    </div>
  )
}

/** Lista suspensa. `caixa` a desenha como campo de formulário. */
export function Menu<V extends string | number>({ id, rotulo, opcoes, valor, mudar, caixa = false, vazio = 'Escolha' }: {
  id?: string
  rotulo: string
  opcoes: readonly Opcao<V>[]
  valor: V | null
  mudar: (valor: V) => void
  caixa?: boolean
  vazio?: string
}) {
  const itens = opcoes.map((o) => ({ value: o.valor, label: o.rotulo }))
  return (
    <Select.Root items={itens} value={valor} onValueChange={(v) => { if (v !== null) mudar(v) }}>
      <Select.Trigger id={id} className={cn('menu', caixa && 'caixa')} aria-label={rotulo}>
        <Select.Value placeholder={vazio} />
        <Select.Icon><CaretUpDownIcon weight="bold" aria-hidden /></Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner className="menu-camada" alignItemWithTrigger={false} sideOffset={4} align={caixa ? 'start' : 'end'}>
          <Select.Popup className="menu-lista">
            {itens.map((i) => (
              <Select.Item key={i.value} value={i.value}>
                <span className="marca"><Select.ItemIndicator><CheckIcon weight="bold" aria-hidden /></Select.ItemIndicator></span>
                <Select.ItemText>{i.label}</Select.ItemText>
              </Select.Item>
            ))}
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  )
}

export function Campo({ rotulo, dica, valor, mudar, largura = '100%', exemplo = '0,00', inteiro = false, limite = 14, invalido = false }: {
  rotulo: string
  dica?: string | undefined
  valor: string
  mudar: (texto: string) => void
  largura?: string
  exemplo?: string
  inteiro?: boolean
  limite?: number
  invalido?: boolean
}) {
  const id = useId()
  return (
    <div className="campo" style={{ width: largura }}>
      <label htmlFor={id}>{rotulo}</label>
      <input
        id={id}
        inputMode={inteiro ? 'numeric' : 'decimal'}
        autoComplete="off"
        maxLength={limite}
        placeholder={exemplo}
        aria-invalid={invalido}
        aria-describedby={dica === undefined ? undefined : `${id}-d`}
        value={valor}
        onChange={(e) => { mudar(e.target.value) }}
      />
      {dica !== undefined && <span className="nota" id={`${id}-d`}>{dica}</span>}
    </div>
  )
}

/** Linha com um controle à direita. */
export function LinhaDeControle({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="linha">
      <span className="rot" aria-hidden>{titulo}</span>
      {children}
    </div>
  )
}
