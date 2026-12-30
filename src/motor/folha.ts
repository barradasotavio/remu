import { naoNegativo, somar, type Centavos } from './dinheiro'
import type { Codigo, Folha, Rubrica } from './tipos'

export const credito = (codigo: Codigo, valor: Centavos, memoria: Rubrica['memoria'] = {}): Rubrica => ({
  codigo,
  tipo: 'credito',
  valor,
  memoria,
})
export const desconto = (codigo: Codigo, valor: Centavos, memoria: Rubrica['memoria'] = {}): Rubrica => ({
  codigo,
  tipo: 'desconto',
  valor,
  memoria,
})

export function fechar(todas: readonly Rubrica[]): Folha {
  const rubricas = todas.filter((r) => r.valor !== 0)
  const total = (tipo: Rubrica['tipo']) => somar(rubricas.filter((r) => r.tipo === tipo).map((r) => r.valor))
  const creditos = total('credito')
  const descontos = total('desconto')
  return { rubricas, creditos, descontos, liquido: creditos - descontos }
}

export const valorDe = (folha: Folha, codigo: Codigo): Centavos =>
  folha.rubricas.find((r) => r.codigo === codigo)?.valor ?? 0

/** O que falta pagar e descontar de `folha` depois de `paga`. */
export const menos = (folha: Folha, paga: Folha): Folha =>
  fechar(folha.rubricas.map((r) => ({ ...r, valor: r.valor - valorDe(paga, r.codigo) })))

/** Aplica o teto constitucional em separado ao cargo e à função. */
export function cortar(cargo: Centavos, funcao: Centavos, teto: Centavos) {
  const corteDoCargo = naoNegativo(cargo - teto)
  const corteDaFuncao = naoNegativo(funcao - teto)
  return { cargo: cargo - corteDoCargo, funcao: funcao - corteDaFuncao, corte: corteDoCargo + corteDaFuncao }
}
