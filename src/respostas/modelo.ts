import * as v from 'valibot'
import { lerData } from '../motor/datas'
import { SIGLAS } from './ufs'

const data = v.pipe(
  v.string(),
  v.check((texto) => {
    try {
      return lerData(texto).ano >= 1900
    } catch {
      return false
    }
  }),
)
const entre = (min: number, max: number) => v.pipe(v.number(), v.integer(), v.minValue(min), v.maxValue(max))
const centavos = entre(0, 99_999_999_999)
const competencia = v.strictObject({ ano: entre(1900, 2100), mes: entre(1, 12) })
const nivel = v.picklist([0, 1, 2, 3, 4, 5, 6])

export const LIMITE_DA_FAMILIA = 30

export const PERGUNTAS = [
  'cargo', 'exercicio', 'padrao', 'consultoria', 'funcao', 'titulos', 'regime', 'legisprev',
  'pro-saude', 'familia', 'sindilegis', 'pensao', 'descontos', 'abono', 'vantagens',
] as const
export type Pergunta = (typeof PERGUNTAS)[number]
/** Perguntas adiáveis, na ordem em que aparecem. */
export const FILA: readonly Pergunta[] = PERGUNTAS.slice(3)

const esquemaRespostas = v.strictObject({
  cargo: v.nullable(v.picklist(['analista', 'tecnico'])),
  exercicio: v.nullable(data),
  progressao: v.nullable(v.strictObject({ padrao: entre(1, 10), desde: v.nullable(data) })),
  consultoria: v.nullable(v.picklist(['na-camara', 'cargo-em-comissao', 'outro-orgao'])),
  funcao: v.strictObject({ nivel, inicio: v.nullable(data) }),
  titulos: v.array(
    v.strictObject({
      titulo: v.picklist(['graduacao1', 'graduacao2', 'especializacao1', 'especializacao2', 'mestrado', 'doutorado']),
      inicio: v.nullable(data),
    }),
  ),
  /** Null: deduzido da data de exercício. */
  limitadoAoRgps: v.nullable(v.boolean()),
  legisPrev: v.strictObject({ milesimos: v.picklist([0, 75, 80, 85]), comFuncao: v.boolean() }),
  familia: v.pipe(
    v.array(
      v.strictObject({
        parentesco: v.picklist(['filho', 'conjuge', 'pais', 'ex-conjuge', 'irmao-invalido']),
        nascimento: competencia,
        estuda: v.boolean(),
        invalidez: v.boolean(),
        dependeFinanceiramente: v.boolean(),
        preEscolar: v.boolean(),
        impostoDeRenda: v.boolean(),
        proSaude: v.boolean(),
      }),
    ),
    v.maxLength(LIMITE_DA_FAMILIA),
  ),
  uf: v.picklist(SIGLAS),
  proSaude: v.nullable(v.strictObject({ nascimento: competencia, coparticipacao: centavos })),
  sindilegis: v.boolean(),
  pensao: v.nullable(
    v.variant('tipo', [
      v.strictObject({ tipo: v.literal('fixa'), valor: centavos }),
      v.strictObject({ tipo: v.literal('percentual'), centesimos: entre(1, 10_000) }),
    ]),
  ),
  consignados: centavos,
  associacoes: centavos,
  outrosDescontos: centavos,
  legisPrevFacultativa: centavos,
  abono: v.boolean(),
  vantagensPessoais: centavos,
  mesDasFerias: v.nullable(entre(1, 12)),
  mesesNaFuncaoEm2026: v.nullable(entre(0, 12)),
})

const esquemaCenario = v.strictObject({
  pl: v.boolean(),
  /** Guarda o percentual e os anos mesmo com a opção desligada. */
  teto: v.strictObject({ ligado: v.boolean(), percentual: entre(1, 20), anos: entre(1, 4) }),
  /** Correção anual pela inflação dos últimos 12 meses. */
  inflacao: v.strictObject({ inss: v.boolean(), imposto: v.boolean() }),
})

export const ANOS = [2026, 2027, 2028, 2029, 2030] as const
const esquemaAno = v.picklist(ANOS)

/** O que vai no endereço. */
export const esquemaDados = v.pipe(v.strictObject({
  respostas: esquemaRespostas,
  fila: v.array(v.picklist(PERGUNTAS)),
  cenario: esquemaCenario,
  /** Mês mostrado. Em 2026, só dezembro, o retrato das regras de hoje. */
  ano: esquemaAno,
  mes: entre(1, 12),
}), v.check((d) => d.ano > 2026 || d.mes === 12))

export type Respostas = v.InferOutput<typeof esquemaRespostas>
export type Pessoa = Respostas['familia'][number]
export type EscolhasDoCenario = v.InferOutput<typeof esquemaCenario>
export type Dados = v.InferOutput<typeof esquemaDados>
export type Ano = (typeof ANOS)[number]

export const RESPOSTAS_VAZIAS: Respostas = {
  cargo: null,
  exercicio: null,
  progressao: null,
  consultoria: null,
  funcao: { nivel: 0, inicio: null },
  titulos: [],
  limitadoAoRgps: null,
  legisPrev: { milesimos: 0, comFuncao: true },
  familia: [],
  uf: 'DF',
  proSaude: null,
  sindilegis: false,
  pensao: null,
  consignados: 0,
  associacoes: 0,
  outrosDescontos: 0,
  legisPrevFacultativa: 0,
  abono: false,
  vantagensPessoais: 0,
  mesDasFerias: null,
  mesesNaFuncaoEm2026: null,
}
export const CENARIO_VAZIO: EscolhasDoCenario = {
  pl: false,
  teto: { ligado: false, percentual: 5, anos: 4 },
  inflacao: { inss: false, imposto: false },
}
