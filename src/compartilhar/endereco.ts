import { useEdicao } from '../perguntas/edicao'
import { comecou, useLoja } from '../respostas/loja'
import { escreverLink, lerLink } from './link'

const LINK_INVALIDO = '/cenario'
/** O Safari recusa mais de 100 trocas de endereço em 30 segundos. Perto disso, espaça uma por segundo. */
const JANELA = 30_000
const TROCAS_SEM_ESPERA = 50
const INTERVALO = 1000

const partes = (): [rota: string, parametros: string] => {
  const [rota = '', parametros = ''] = window.location.hash.slice(1).split('?')
  return [rota, parametros]
}
const trocar = (hash: string) => {
  if (window.location.hash !== hash) window.history.replaceState(window.history.state, '', hash)
}

const respostasDaAba = (): string => {
  const loja = useLoja.getState()
  return comecou(loja.respostas) ? `?${escreverLink(loja)}` : ''
}

export const enderecoCompleto = (parametros: string): string => `${window.location.origin}${window.location.pathname}#/resultado?${parametros}`

/** Troca o estado da aba pelo que o endereço traz. Sem dados no endereço, nada muda. */
export function abrirEndereco(aoCarregar: boolean): void {
  const [rota, parametros] = partes()
  if (parametros === '') return
  const dados = lerLink(new URLSearchParams(parametros))
  if (!dados) {
    trocar(`#${LINK_INVALIDO}${respostasDaAba()}`)
    return
  }
  useEdicao.getState().fechar()
  useLoja.getState().substituir(dados)
  // Ao recarregar, a pergunta, a folha ou o aviso de link inválido continua aberto.
  if (aoCarregar && (rota.startsWith('/resultado') || rota === LINK_INVALIDO)) return
  trocar(`#/resultado?${parametros}`)
  window.scrollTo(0, 0)
}

/** Mantém as respostas no endereço, para recarregar, favoritar ou copiar. O estado da aba sempre vence o de uma entrada antiga do histórico. */
export function espelharNoEndereco(aoNavegar: (f: () => void) => void): void {
  const escrever = () => {
    trocar(`#${partes()[0] || '/'}${respostasDaAba()}`)
  }
  let trocas: number[] = []
  let espera: number | undefined
  useLoja.subscribe(() => {
    if (espera !== undefined) return
    const agora = performance.now()
    trocas = trocas.filter((t) => t > agora - JANELA)
    const anotarEEscrever = () => {
      espera = undefined
      trocas.push(performance.now())
      escrever()
    }
    if (trocas.length < TROCAS_SEM_ESPERA) anotarEEscrever()
    else espera = window.setTimeout(anotarEEscrever, INTERVALO)
  })
  aoNavegar(escrever)
}
