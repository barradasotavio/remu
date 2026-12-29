import { Select } from '@base-ui/react/select'
import { Slider } from '@base-ui/react/slider'
import { Switch } from '@base-ui/react/switch'
import { CaretUpDownIcon, CheckIcon } from '@phosphor-icons/react'
import { useId, type ReactElement, type ReactNode } from 'react'
import { cn } from '../comum/classes'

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

/** Lista de opções em que só uma vale. */
export function Opcoes<V>({ rotulo, opcoes, valor, mudar }: PropsEscolha<V>) {
  const nome = useId()
  return (
    <fieldset className="grupo">
      <legend className="vh">{rotulo}</legend>
      {opcoes.map((o) => (
        <label key={o.rotulo} className="linha op">
          <input className="vh" type="radio" name={nome} checked={valor === o.valor} onChange={() => { mudar(o.valor) }} />
          <span className="rot">
            <span>{o.rotulo}</span>
            {o.detalhe !== undefined && <span className="sec peq">{o.detalhe}</span>}
          </span>
          {o.valorAoLado !== undefined && <span className="sec num">{o.valorAoLado}</span>}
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

/** Controle segmentado que troca o que a seção mostra. Com ícones, o rótulo fica só para o leitor de tela. */
export function Segmentos<V>({ rotulo, opcoes, valor, mudar }: Omit<PropsEscolha<V>, 'opcoes'> & { opcoes: readonly { valor: V; rotulo: string; icone?: ReactElement }[] }) {
  const nome = useId()
  return (
    <fieldset className={cn('seg', opcoes.some((o) => o.icone !== undefined) && 'so-icones')}>
      <legend className="vh">{rotulo}</legend>
      {opcoes.map((o) => (
        <label key={String(o.valor)}>
          <input className="vh" type="radio" name={nome} checked={valor === o.valor} onChange={() => { mudar(o.valor) }} />
          {o.icone ? <>{o.icone}<span className="vh">{o.rotulo}</span></> : o.rotulo}
        </label>
      ))}
    </fieldset>
  )
}

/** Escolha curta em uma linha: rótulo, opções e unidade. */
export function Segmentado<V>({ rotulo, unidade, opcoes, valor, mudar, desativado = false }: PropsEscolha<V> & { unidade: string; desativado?: boolean }) {
  const nome = useId()
  return (
    <fieldset className="ajuste" disabled={desativado}>
      <legend className="vh">{`${rotulo}, em ${unidade}`}</legend>
      <span className="peq" aria-hidden>{rotulo}</span>
      <div className="seg">
        {opcoes.map((o) => (
          <label key={String(o.valor)}>
            <input className="vh" type="radio" name={nome} checked={valor === o.valor} onChange={() => { mudar(o.valor) }} />
            {o.rotulo}
          </label>
        ))}
      </div>
      <span className="peq" aria-hidden>{unidade}</span>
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
    <Slider.Root className="ajuste deslizante" value={valor} min={minimo} max={maximo} disabled={desativado} onValueChange={mudar} thumbAlignment="edge">
      <Slider.Label className="peq">{rotulo}</Slider.Label>
      <Slider.Control className="controle">
        <Slider.Track className="pista">
          <Slider.Indicator className="cheio" />
          <Slider.Thumb className="botao" getAriaValueText={(_, v) => escrever(v)} />
        </Slider.Track>
      </Slider.Control>
      <Slider.Value className="num">{() => escrever(valor)}</Slider.Value>
    </Slider.Root>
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
      <Select.Trigger id={id} className="menu" aria-label={rotulo}>
        <Select.Value placeholder={vazio} />
        <Select.Icon><CaretUpDownIcon weight="bold" aria-hidden /></Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner className="menu-camada" alignItemWithTrigger={false} sideOffset={4} align="end">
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
    <div className={cn('linha', invalido && 'erro', desativado && 'desativada')}>
      <label className="rot" htmlFor={id}>
        <span>{rotulo}<span className="vh">{unidade === '%' ? ', em %' : ', em reais'}</span></span>
        {dica !== undefined && <span className="sec peq">{dica}</span>}
      </label>
      <span className="par">
        {unidade === 'R$' && <span className="sec" aria-hidden>R$</span>}
        <input id={id} className="entrada" inputMode="decimal" autoComplete="off" maxLength={14} placeholder={exemplo} aria-invalid={invalido} disabled={desativado} value={valor} onChange={(e) => { mudar(e.target.value) }} />
        {unidade === '%' && <span className="sec" aria-hidden>%</span>}
      </span>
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
