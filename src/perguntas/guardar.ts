import type { Data } from '../motor/datas'
import { useLoja } from '../respostas/loja'
import { DEFINICOES } from './definicoes'
import { ehPergunta, juntarRespostas, passoAtual, type Edicao } from './edicao'

/** Salva a resposta em edição se ela já estiver completa. Devolve se salvou. */
export function guardar(e: Edicao, hoje: Data): boolean {
  const definicao = DEFINICOES[passoAtual(e)]
  if (e.passos.length > 1 || !(definicao.pronta?.(e.d) ?? true)) return false
  const c = definicao.concluir?.(e.d, hoje) ?? { tipo: 'fim', d: e.d }
  if (c.tipo !== 'fim') return false
  const { respostas, responder } = useLoja.getState()
  responder(juntarRespostas(respostas, e.base, c.d.r), [...e.passos.filter(ehPergunta), ...(c.tambem ?? [])])
  return true
}
