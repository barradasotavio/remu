import * as v from 'valibot'
import { CENARIO_VAZIO, esquemaDados, FILA, RESPOSTAS_VAZIAS, type Dados } from '../respostas/modelo'
import { comecou, dadosDe } from '../respostas/loja'
import { anosDe } from '../respostas/situacao'

/** Só o que difere do valor inicial. Mudar um valor inicial, a ordem de `FILA` ou um campo do modelo muda o sentido dos links antigos: exige nova versão. */
const diferencas = <T extends object>(atual: T, inicial: T): Partial<T> =>
  Object.fromEntries(Object.entries(atual).filter(([k, x]) => JSON.stringify(x) !== JSON.stringify(inicial[k as keyof T]))) as Partial<T>

const esquema = v.strictObject({ v: v.picklist(['2', '3']), d: v.pipe(v.string(), v.regex(/^[\w-]+$/), v.maxLength(20_000)) })
const conteudo = v.strictObject({ r: v.looseObject({}), f: v.array(v.number()), c: v.looseObject({}), a: v.number(), m: v.optional(v.number(), 12) })

/** Na versão 2, o mês das férias era um só, para todos os anos. */
function daVersao2({ mesDasFerias: mes = null, ...r }: Record<string, unknown>): Record<string, unknown> {
  if (mes === null) return r
  const anos = anosDe({ ...RESPOSTAS_VAZIAS, ...r }).filter((a) => a > 2026)
  return { ...r, ferias: Object.fromEntries(anos.map((a) => [a, mes])) }
}

/** Tudo o que a pessoa respondeu e escolheu, depois do `#`: não chega ao servidor. */
export function escreverLink(dados: Dados): string {
  const { respostas, fila, cenario, ano, mes } = dadosDe(dados)
  const json = JSON.stringify({ r: diferencas(respostas, RESPOSTAS_VAZIAS), f: fila.map((p) => FILA.indexOf(p)), c: diferencas(cenario, CENARIO_VAZIO), a: ano, m: mes })
  return `v=3&d=${btoa(json).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`
}

export function lerLink(parametros: URLSearchParams): Dados | null {
  try {
    const { v: versao, d } = v.parse(esquema, Object.fromEntries(parametros))
    const { r, f, c, a, m } = v.parse(conteudo, JSON.parse(atob(d.replace(/-/g, '+').replace(/_/g, '/'))))
    const dados = v.parse(esquemaDados, { respostas: { ...RESPOSTAS_VAZIAS, ...(versao === '2' ? daVersao2(r) : r) }, fila: f.map((i) => FILA[i]), cenario: { ...CENARIO_VAZIO, ...c }, ano: a, mes: m })
    return comecou(dados.respostas) ? dados : null
  } catch {
    return null
  }
}
