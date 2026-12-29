import { Popover } from '@base-ui/react/popover'
import { CalendarBlankIcon, CaretDownIcon, CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '../comum/classes'
import { escreverDia, escreverMes, lerDiaDigitado, lerMesDigitado, mascarar, type Precisao } from '../comum/digitada'
import { maiuscula, mesEAno, MESES } from '../comum/formato'
import { REDONDO } from './botoes'
import { PAR, ROTULO_DO_CAMPO } from './controles'
import { CAMPO, DETALHE, FLUTUANTE, LINHA } from './estilos'
import { alta } from './listas'
import { criarData, diasNoMes, lerData, ultimoDia, type Competencia, type Data } from '../motor/datas'

interface PropsDeData {
  readonly rotulo: string
  readonly dica?: string
  readonly precisao: Precisao
  readonly valor: string
  readonly mudar: (texto: string) => void
  /** Primeira e última datas que o calendário oferece. */
  readonly de: Data
  readonly ate: Data
  /** Ano em que o calendário abre quando o campo está vazio. */
  readonly anoProvavel?: number
  /** Rótulo à esquerda e campo à direita, dentro de um grupo. */
  readonly emLinha?: boolean
  readonly invalido?: boolean
  readonly desativado?: boolean
}

const CALENDARIO = cn(FLUTUANTE, 'flex w-xs flex-col overflow-hidden p-3 grande:overflow-y-auto')
const TITULO = cn('flex min-h-11 flex-1 items-center justify-center gap-1.5 text-center font-semibold')
const COLUNAS = {
  3: cn('grid-cols-3 gap-1 overflow-y-auto grande:grid-cols-1'),
  4: cn('max-h-80 grid-cols-4 gap-1 overflow-y-auto grande:grid-cols-3'),
  7: cn('grid-cols-7 overflow-y-auto'),
}

/** Data para digitar no campo ou escolher no calendário. */
export function CampoDeData(p: PropsDeData) {
  const id = useId()
  const [aberto, setAberto] = useState(false)
  const popup = useRef<HTMLDivElement>(null)
  const { rotulo, dica, precisao, valor, mudar, emLinha = false, invalido = false, desativado = false } = p
  const campo = (
    <span className={cn('relative block grande:w-full', emLinha && 'w-36 spacing-rem')}>
      <input
        id={id}
        className={cn(CAMPO, 'pr-12 tabular-nums', emLinha ? 'min-h-11 pl-3 text-end' : 'min-h-12 pl-3.5')}
        inputMode="numeric"
        autoComplete="off"
        placeholder={precisao === 'dia' ? 'dd/mm/aaaa' : 'mm/aaaa'}
        aria-invalid={invalido}
        aria-describedby={dica === undefined ? undefined : `${id}-d`}
        disabled={desativado}
        value={valor}
        onChange={(e) => {
          const alvo = e.target
          const { value, selectionStart } = alvo
          const noFim = selectionStart === value.length
          const texto = mascarar(valor, value, precisao, noFim)
          mudar(texto)
          // Quando o texto muda em relação ao digitado, o navegador joga o cursor para o fim.
          if (!noFim && selectionStart !== null && texto !== value) {
            const cursor = Math.max(0, selectionStart - (value.length - texto.length))
            requestAnimationFrame(() => { alvo.setSelectionRange(cursor, cursor) })
          }
        }}
      />
      <Popover.Root open={aberto} onOpenChange={setAberto}>
        <Popover.Trigger className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-xl text-heading text-primary disabled:cursor-default disabled:text-inherit disabled:opacity-45" disabled={desativado} aria-label={`${rotulo}: escolher no calendário`}><CalendarBlankIcon aria-hidden /></Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner className="z-30" sideOffset={6} align="end" collisionPadding={12}>
            <Popover.Popup ref={popup} className={CALENDARIO} aria-label={rotulo} initialFocus={() => popup.current?.querySelector<HTMLElement>('[data-grade] [tabindex="0"]') ?? true}>
              <Calendario {...p} escolher={(texto) => { mudar(texto); setAberto(false) }} />
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </span>
  )
  const textos = (
    <>
      <span>{rotulo}</span>
      {dica !== undefined && <span className={DETALHE} id={`${id}-d`}>{dica}</span>}
    </>
  )
  return emLinha ? (
    <div className={cn(LINHA, 'has-disabled:text-muted-foreground')} data-alta={alta(true)}>
      <label className={ROTULO_DO_CAMPO} htmlFor={id}>{textos}</label>
      <span className={cn(PAR, 'grande:w-full')}>{campo}</span>
    </div>
  ) : (
    <div className="grid w-60 max-w-full gap-1.5 text-detail spacing-rem grande:w-full"><label htmlFor={id}>{textos}</label>{campo}</div>
  )
}

/** Título que abre o calendário para trocar o mês mostrado. */
export function EscolhaDeMes({ children, rotulo, valor, mudar, de, ate }: { children: ReactNode; rotulo: string; valor: Competencia; mudar: (c: Competencia) => void; de: Data; ate: Data }) {
  const [aberto, setAberto] = useState(false)
  const popup = useRef<HTMLDivElement>(null)
  return (
    <Popover.Root open={aberto} onOpenChange={setAberto}>
      <Popover.Trigger className="-mt-2 -mb-1.5 inline-flex min-h-11 items-center gap-1.5 rounded-lg text-start"><span>{children}</span><CaretDownIcon className="shrink-0 text-primary" weight="bold" aria-hidden /></Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner className="z-30" sideOffset={4} align="start" collisionPadding={12}>
          <Popover.Popup ref={popup} className={CALENDARIO} aria-label={rotulo} initialFocus={() => popup.current?.querySelector<HTMLElement>('[data-grade] [tabindex="0"]') ?? true}>
            <Calendario precisao="mes" valor={escreverMes(valor)} de={de} ate={ate} escolher={(texto) => { const c = lerMesDigitado(texto); if (c) mudar(c); setAberto(false) }} />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}

type Visao = 'ano' | 'mes' | 'dia'

/** Vai do ano ao mês e ao dia. O título volta para a escolha do ano. */
function Calendario({ precisao, valor, de, ate, anoProvavel, escolher }: Pick<PropsDeData, 'precisao' | 'valor' | 'de' | 'ate' | 'anoProvavel'> & { escolher: (texto: string) => void }) {
  const [inicio, fim] = [lerData(de), lerData(ate)]
  const atual = precisao === 'dia' ? lerDiaDigitado(valor) : lerMesDigitado(valor)
  const dentro = atual !== null && atual.ano >= inicio.ano && atual.ano <= fim.ano ? atual : null
  const [c, setC] = useState<Competencia>(dentro ?? { ano: anoProvavel ?? fim.ano, mes: 1 })
  const [visao, setVisao] = useState<Visao>(dentro ? precisao : fim.ano - inicio.ano <= 1 ? 'mes' : 'ano')
  const mesFora = (x: Competencia) => criarData(x.ano, x.mes, 1) > ate || ultimoDia(x) < de
  const somar = (n: number): Competencia => {
    if (visao === 'mes') return { ...c, ano: c.ano + n }
    const m = c.ano * 12 + c.mes - 1 + n
    return { ano: Math.floor(m / 12), mes: (m % 12) + 1 }
  }
  const setaFora = (n: number) => { const x = somar(n); return visao === 'mes' ? x.ano < inicio.ano || x.ano > fim.ano : mesFora(x) }
  const seta = (n: 1 | -1) => (
    <button type="button" className={cn(REDONDO, 'bg-transparent text-primary aria-disabled:cursor-default aria-disabled:text-muted-foreground aria-disabled:opacity-45')} aria-disabled={setaFora(n)} aria-label={`${visao === 'mes' ? 'Ano' : 'Mês'} ${n > 0 ? 'seguinte' : 'anterior'}`} onClick={() => { if (!setaFora(n)) setC(somar(n)) }}>
      {n > 0 ? <CaretRightIcon weight="bold" aria-hidden /> : <CaretLeftIcon weight="bold" aria-hidden />}
    </button>
  )
  const doMes = dentro !== null && dentro.ano === c.ano
  return (
    <>
      <div className="mb-2 flex min-h-11 items-center justify-between">
        {visao === 'ano' ? <p className={TITULO}>Escolha o ano</p> : (
          <>
            {seta(-1)}
            <button type="button" className={cn(TITULO, 'active:brightness-90')} onClick={() => { setVisao('ano') }}>
              <span aria-live="polite">{visao === 'mes' ? c.ano : maiuscula(mesEAno(c))}</span>
              <CaretDownIcon weight="bold" aria-hidden /><span className="sr-only">, trocar o ano</span>
            </button>
            {seta(1)}
          </>
        )}
      </div>
      {visao === 'ano' && (
        <Grade key="ano" rotulo="Ano" colunas={4}>
          {Array.from({ length: fim.ano - inicio.ano + 1 }, (_, i) => inicio.ano + i).map((ano) => (
            <Celula key={ano} marcada={dentro?.ano === ano} foco={ano === c.ano} aoEscolher={() => { setC({ ...c, ano }); setVisao('mes') }}>{ano}</Celula>
          ))}
        </Grade>
      )}
      {visao === 'mes' && (
        <Grade key="mes" rotulo="Mês" colunas={3}>
          {MESES.map((nome, i) => {
            const x = { ano: c.ano, mes: i + 1 }
            return (
              <Celula key={nome} nome={mesEAno(x)} marcada={doMes && dentro.mes === x.mes} foco={x.mes === c.mes} fora={mesFora(x)} aoEscolher={() => { if (precisao === 'mes') escolher(escreverMes(x)); else { setC(x); setVisao('dia') } }}>
                {nome}
              </Celula>
            )
          })}
        </Grade>
      )}
      {visao === 'dia' && (
        <Grade key="dia" rotulo="Dia" colunas={7} vazias={new Date(Date.UTC(c.ano, c.mes - 1, 1)).getUTCDay()} topo={['D', 'S', 'T', 'Q', 'Q', 'S', 'S']}>
          {Array.from({ length: diasNoMes(c) }, (_, i) => i + 1).map((dia) => {
            const data = criarData(c.ano, c.mes, dia)
            const marcada = doMes && dentro.mes === c.mes && 'dia' in dentro && dentro.dia === dia
            return <Celula key={dia} nome={`${dia} de ${mesEAno(c)}`} marcada={marcada} foco={marcada || dia === 1} fora={data < de || data > ate} aoEscolher={() => { escolher(escreverDia(c, dia)) }}>{dia}</Celula>
          })}
        </Grade>
      )}
    </>
  )
}

/** Botões em colunas; as setas do teclado andam entre eles, e só um recebe o Tab. */
function Grade({ rotulo, colunas, vazias = 0, topo, children }: { rotulo: string; colunas: keyof typeof COLUNAS; vazias?: number; topo?: readonly string[]; children: ReactNode }) {
  const caixa = useRef<HTMLDivElement>(null)
  const ativas = () => [...(caixa.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? [])]
  // Uma célula por vez no Tab: a marcada, a sugerida ou a primeira disponível.
  useLayoutEffect(() => {
    const lista = ativas()
    const alvo = lista.find((b) => b.ariaPressed === 'true') ?? lista.find((b) => b.dataset.foco === 'true') ?? lista[0]
    for (const b of lista) b.tabIndex = b === alvo ? 0 : -1
  })
  // Cada grade nova começa na sua célula, que no caso do ano pode estar longe do começo.
  useLayoutEffect(() => {
    const celula = caixa.current?.querySelector<HTMLElement>('[tabindex="0"]')
    celula?.focus({ preventScroll: true })
    // A altura só é definitiva depois que o calendário se posiciona.
    const quadro = requestAnimationFrame(() => {
      if (caixa.current && celula) caixa.current.scrollTop = celula.offsetTop - (caixa.current.clientHeight - celula.offsetHeight) / 2
    })
    return () => { cancelAnimationFrame(quadro) }
  }, [])
  const andar = (e: KeyboardEvent) => {
    const porLinha = caixa.current ? getComputedStyle(caixa.current).gridTemplateColumns.split(' ').length : colunas
    const passo = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -porLinha, ArrowDown: porLinha }[e.key]
    if (passo === undefined) return
    e.preventDefault()
    const lista = ativas()
    const alvo = lista[lista.indexOf(document.activeElement as HTMLButtonElement) + passo]
    if (!alvo) return
    for (const b of lista) b.tabIndex = b === alvo ? 0 : -1
    alvo.focus()
  }
  return (
    <div ref={caixa} className={cn('relative grid overscroll-contain', COLUNAS[colunas])} data-grade role="group" aria-label={rotulo} onKeyDown={andar}>
      {topo?.map((t, i) => <span key={i} className="py-1 text-center text-note text-muted-foreground" aria-hidden>{t}</span>)}
      {vazias > 0 && <span style={{ gridColumn: `span ${vazias}` }} aria-hidden />}
      {children}
    </div>
  )
}

const Celula = ({ nome, marcada, foco, fora = false, aoEscolher, children }: { nome?: string; marcada: boolean; foco: boolean; fora?: boolean; aoEscolher: () => void; children: ReactNode }) => (
  <button
    type="button"
    className="min-h-11 rounded-xl tabular-nums hover:enabled:bg-secondary focus-visible:-outline-offset-3 disabled:cursor-default disabled:text-muted-foreground disabled:opacity-45 aria-pressed:bg-primary aria-pressed:font-semibold aria-pressed:text-primary-foreground aria-pressed:focus-visible:outline-foreground"
    aria-label={nome}
    aria-pressed={marcada}
    data-foco={foco}
    disabled={fora}
    onClick={aoEscolher}
  >
    {children}
  </button>
)
