import * as v from 'valibot'
import type { Titulo } from '../parametros/index'
import { ANOS, RESPOSTAS_VAZIAS, type Dados, type EscolhasDoCenario, type Respostas } from '../respostas/modelo'
import { limitadoAoRgps, padraoNoAno, simular } from '../respostas/situacao'
import { milesimosDo, somaDosTitulos, TITULOS } from '../respostas/textos'

const numero = (opcoes: readonly number[]) => v.pipe(v.string(), v.regex(/^\d{1,4}$/), v.transform(Number), v.check((n) => opcoes.includes(n)))
const sim = v.pipe(v.picklist(['0', '1']), v.transform((x) => x === '1'))
const niveis = [0, 1, 2, 3, 4, 5, 6]

/** Tudo o que o link leva. Campo novo exige decisão do mantenedor: veja "Links compartilháveis" em docs/contratos/arquitetura.md. */
const esquema = v.strictObject({
  v: v.literal('1'),
  ano: numero(ANOS),
  cargo: v.picklist(['analista', 'tecnico']),
  padrao: numero([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
  fc: numero(niveis),
  /** Adicional de especialização, em milésimos, somado antes do limite. */
  ae: v.pipe(v.string(), v.regex(/^\d{1,3}$/), v.transform(Number)),
  legisprev: numero([0, 75, 80, 85]),
  legisprevfc: sim,
  pl: sim,
  indice: numero([0, 3, 4, 5]),
  mestrado: sim,
  novafc: v.optional(numero(niveis)),
})
export type CenarioDoLink = v.InferOutput<typeof esquema>

export function escreverLink({ respostas: r, cenario: c, ano }: Dados, hoje: string): string {
  const { milesimos, comFuncao } = limitadoAoRgps(r) ? r.legisPrev : { milesimos: 0, comFuncao: false }
  return new URLSearchParams({
    v: '1',
    ano: String(ano),
    cargo: r.cargo ?? 'analista',
    padrao: String(padraoNoAno(simular(r, c, hoje), ano)),
    fc: String(r.funcao.nivel),
    ae: String(somaDosTitulos(r)),
    legisprev: String(milesimos),
    legisprevfc: comFuncao ? '1' : '0',
    pl: c.pl ? '1' : '0',
    indice: String(c.indice),
    // Com o título já reconhecido, o adicional somado inclui o mestrado.
    mestrado: c.mestrado && !r.titulos.some((t) => t.titulo === 'mestrado') ? '1' : '0',
    ...(c.funcao === null ? {} : { novafc: String(c.funcao) }),
  }).toString()
}

export function lerLink(parametros: URLSearchParams): CenarioDoLink | null {
  const lido = v.safeParse(esquema, Object.fromEntries(parametros))
  return lido.success && titulosQueSomam(lido.output) !== null ? lido.output : null
}

/** Títulos que dão o mesmo adicional. O link leva só a soma. */
function titulosQueSomam({ cargo, ae, mestrado }: CenarioDoLink): Titulo[] | null {
  const livres = TITULOS.map((t) => t.titulo).filter((t) => (cargo !== 'analista' || t !== 'graduacao1') && (!mestrado || t !== 'mestrado'))
  const falta = ae - (cargo === 'analista' ? milesimosDo('graduacao1') : 0)
  for (let combinacao = 0; combinacao < 2 ** livres.length; combinacao++) {
    const escolhidos = livres.filter((_, i) => Math.floor(combinacao / 2 ** i) % 2 === 1)
    if (escolhidos.reduce((s, t) => s + milesimosDo(t), 0) === falta) return escolhidos
  }
  return null
}

/** Respostas e premissas que reproduzem o link. O que ele não leva fica no valor suposto. */
export function aplicarLink(l: CenarioDoLink): { respostas: Respostas; cenario: EscolhasDoCenario } {
  return {
    respostas: {
      ...RESPOSTAS_VAZIAS,
      cargo: l.cargo,
      progressao: { padrao: l.padrao, desde: null },
      funcao: { nivel: l.fc as Respostas['funcao']['nivel'], inicio: null },
      titulos: (titulosQueSomam(l) ?? []).map((titulo) => ({ titulo, inicio: null })),
      legisPrev: { milesimos: l.legisprev as Respostas['legisPrev']['milesimos'], comFuncao: l.legisprevfc },
    },
    cenario: {
      pl: l.pl,
      indice: l.indice as EscolhasDoCenario['indice'],
      mestrado: l.mestrado,
      funcao: (l.novafc ?? null) as EscolhasDoCenario['funcao'],
    },
  }
}
