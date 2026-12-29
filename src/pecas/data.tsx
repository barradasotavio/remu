import { Popover } from '@base-ui/react/popover'
import { CalendarBlankIcon, CaretDownIcon, CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '../comum/classes'
import { escreverDia, escreverMes, lerDiaDigitado, lerMesDigitado, mascarar, type Precisao } from '../comum/digitada'
import { maiuscula, mesEAno, MESES } from '../comum/formato'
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

/** Data para digitar no campo ou escolher no calendário. */
export function CampoDeData(p: PropsDeData) {
  const id = useId()
  const [aberto, setAberto] = useState(false)
  const popup = useRef<HTMLDivElement>(null)
  const { rotulo, dica, precisao, valor, mudar, emLinha = false, invalido = false, desativado = false } = p
  const campo = (
    <span className="data">
      <input
        id={id}
        className={emLinha ? 'entrada' : undefined}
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
        <Popover.Trigger className="abre-calendario" disabled={desativado} aria-label={`${rotulo}: escolher no calendário`}><CalendarBlankIcon className="icone" aria-hidden /></Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner className="menu-camada" sideOffset={6} align="end" collisionPadding={12}>
            <Popover.Popup ref={popup} className="menu-lista calendario" aria-label={rotulo} initialFocus={() => popup.current?.querySelector<HTMLElement>('.grade [tabindex="0"]') ?? true}>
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
      {dica !== undefined && <span className="sec peq" id={`${id}-d`}>{dica}</span>}
    </>
  )
  return emLinha ? (
    <div className={cn('linha', invalido && 'erro', desativado && 'desativada')}>
      <label className="rot" htmlFor={id}>{textos}</label>
      <span className="par">{campo}</span>
    </div>
  ) : (
    <div className={cn('campo campo-de-data', invalido && 'erro')}><label htmlFor={id}>{textos}</label>{campo}</div>
  )
}

/** Título que abre o calendário para trocar o mês mostrado. */
export function EscolhaDeMes({ children, rotulo, valor, mudar, de, ate }: { children: ReactNode; rotulo: string; valor: Competencia; mudar: (c: Competencia) => void; de: Data; ate: Data }) {
  const [aberto, setAberto] = useState(false)
  const popup = useRef<HTMLDivElement>(null)
  return (
    <Popover.Root open={aberto} onOpenChange={setAberto}>
      <Popover.Trigger className="escolha-de-mes"><span>{children}</span><CaretDownIcon className="icone" weight="bold" aria-hidden /></Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner className="menu-camada" sideOffset={4} align="start" collisionPadding={12}>
          <Popover.Popup ref={popup} className="menu-lista calendario" aria-label={rotulo} initialFocus={() => popup.current?.querySelector<HTMLElement>('.grade [tabindex="0"]') ?? true}>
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
    <button type="button" className="bt redondo" aria-disabled={setaFora(n)} aria-label={`${visao === 'mes' ? 'Ano' : 'Mês'} ${n > 0 ? 'seguinte' : 'anterior'}`} onClick={() => { if (!setaFora(n)) setC(somar(n)) }}>
      {n > 0 ? <CaretRightIcon weight="bold" aria-hidden /> : <CaretLeftIcon weight="bold" aria-hidden />}
    </button>
  )
  const doMes = dentro !== null && dentro.ano === c.ano
  return (
    <>
      <div className="cab-calendario">
        {visao === 'ano' ? <p className="titulo">Escolha o ano</p> : (
          <>
            {seta(-1)}
            <button type="button" className="bt txt titulo" onClick={() => { setVisao('ano') }}>
              <span aria-live="polite">{visao === 'mes' ? c.ano : maiuscula(mesEAno(c))}</span>
              <CaretDownIcon className="icone" weight="bold" aria-hidden /><span className="vh">, trocar o ano</span>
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
function Grade({ rotulo, colunas, vazias = 0, topo, children }: { rotulo: string; colunas: number; vazias?: number; topo?: readonly string[]; children: ReactNode }) {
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
    <div ref={caixa} className="grade" data-colunas={colunas} role="group" aria-label={rotulo} onKeyDown={andar}>
      {topo?.map((t, i) => <span key={i} className="semana" aria-hidden>{t}</span>)}
      {vazias > 0 && <span style={{ gridColumn: `span ${vazias}` }} aria-hidden />}
      {children}
    </div>
  )
}

const Celula = ({ nome, marcada, foco, fora = false, aoEscolher, children }: { nome?: string; marcada: boolean; foco: boolean; fora?: boolean; aoEscolher: () => void; children: ReactNode }) => (
  <button type="button" aria-label={nome} aria-pressed={marcada} data-foco={foco} disabled={fora} onClick={aoEscolher}>{children}</button>
)
