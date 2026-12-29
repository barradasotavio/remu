import * as v from 'valibot'
import { dadosDe } from '../respostas/loja'
import { esquemaDados, type Dados } from '../respostas/modelo'

const esquema = v.strictObject({ app: v.literal('remu'), versao: v.literal(1), dados: esquemaDados })

export const escreverArquivo = (dados: Dados): string => JSON.stringify({ app: 'remu', versao: 1, dados: dadosDe(dados) }, null, 2)

/** Null quando o arquivo não é uma exportação válida. */
export function lerArquivo(texto: string): Dados | null {
  try {
    const { dados } = v.parse(esquema, JSON.parse(texto))
    const { cargo, progressao } = dados.respostas
    return cargo !== null && progressao !== null ? dados : null
  } catch {
    return null
  }
}
