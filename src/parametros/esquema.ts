import * as v from 'valibot'

const centavos = v.pipe(v.number(), v.safeInteger(), v.minValue(0))
const inteiro = v.pipe(v.number(), v.safeInteger(), v.minValue(0))
const fracao = v.tuple([inteiro, v.pipe(v.number(), v.safeInteger(), v.minValue(1))])
const data = v.pipe(v.string(), v.isoDate())

const EVENTOS = ['pl-6339-2026'] as const
const inicio = v.union([
  data,
  // Sem data, vale a partir da data do evento no cenário.
  v.strictObject({ evento: v.picklist(EVENTOS), data: v.optional(data) }),
])

const fonte = v.strictObject({
  tipo: v.picklist(['norma', 'planilha', 'dedução']),
  texto: v.pipe(v.string(), v.minLength(3)),
  url: v.optional(v.pipe(v.string(), v.url())),
})

interface Faixa {
  readonly ate: number | null
}
const crescentes = (faixas: readonly Faixa[]) =>
  faixas.every((f, i) => {
    const anterior = faixas[i - 1]
    return !anterior || (anterior.ate !== null && (f.ate === null || f.ate > anterior.ate))
  })
const cobremTudo = (faixas: readonly Faixa[]) => crescentes(faixas) && faixas.at(-1)?.ate === null
const FORA_DE_ORDEM = 'As faixas devem crescer.'
const INCOMPLETAS = 'As faixas devem crescer, e a última deve ser aberta.'

const tema = <T extends v.GenericSchema>(valor: T) =>
  v.pipe(
    v.array(
      v.strictObject({
        inicio,
        status: v.picklist(['vigente', 'projetado', 'pendente de sanção']),
        fonte,
        dimensao: v.optional(v.string()),
        valor,
      }),
    ),
    v.minLength(1),
    v.check((entradas) => {
      const chaves = entradas.map((e) => JSON.stringify([e.inicio, e.status, e.dimensao]))
      return new Set(chaves).size === chaves.length
    }, 'Duas entradas do mesmo tema, dimensão e status começam juntas.'),
  )

const ate = v.nullable(inteiro)
const dezPadroes = v.pipe(v.array(centavos), v.length(10))
const faixaDeIdade = v.strictObject({ ate, valor: centavos })

export const esquemas = {
  vencimentos: tema(
    v.union([
      v.strictObject({ tabela: v.strictObject({ analista: dezPadroes, tecnico: dezPadroes }) }),
      v.strictObject({ reajuste: fracao }),
    ]),
  ),
  funcoes: tema(v.pipe(v.array(centavos), v.length(6))),
  gratificacoes: tema(v.strictObject({ gdae: fracao, gal: fracao, acrescimoConsultor: fracao })),
  especializacao: tema(
    v.strictObject({
      limite: inteiro,
      milesimos: v.strictObject({
        graduacao1: inteiro,
        graduacao2: inteiro,
        especializacao1: inteiro,
        especializacao2: inteiro,
        mestrado: inteiro,
        doutorado: inteiro,
      }),
    }),
  ),
  vpi: tema(centavos),
  teto: tema(centavos),
  previdencia: tema(
    v.strictObject({
      tetoRgps: centavos,
      faixas: v.pipe(
        v.array(v.strictObject({ ate, milesimos: inteiro })),
        v.check((f) => cobremTudo(f), INCOMPLETAS),
      ),
    }),
  ),
  impostoDeRenda: tema(
    v.strictObject({
      faixas: v.pipe(
        v.array(v.strictObject({ ate, milesimos: inteiro, deduzir: centavos })),
        v.check((f) => cobremTudo(f), INCOMPLETAS),
      ),
      porDependente: centavos,
      descontoSimplificado: centavos,
      redutor: v.strictObject({
        integralAte: centavos,
        parcialAte: centavos,
        maximo: centavos,
        constante: centavos,
        fator: fracao,
      }),
    }),
  ),
  auxilioAlimentacao: tema(centavos),
  preEscolar: tema(v.record(v.pipe(v.string(), v.length(2)), centavos)),
  proSaude: tema(v.pipe(v.array(faixaDeIdade), v.check((f) => crescentes(f), FORA_DE_ORDEM))),
  coparticipacao: tema(centavos),
  sindilegis: tema(v.strictObject({ percentual: fracao, minimo: centavos, maximo: centavos })),
  jornada: tema(v.strictObject({ horasDoMes: inteiro, diasDoAuxilio: inteiro, acrescimo: fracao, acrescimoDeDomingo: fracao, acrescimoDaSessaoNoturna: fracao })),
  decimoTerceiro: tema(
    v.strictObject({
      mesDoAdiantamento: v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(12)),
      adiantamento: fracao,
    }),
  ),
}

export type Inicio = v.InferOutput<typeof inicio>
export type Fonte = v.InferOutput<typeof fonte>
export type Status = 'vigente' | 'projetado' | 'pendente de sanção'
export type Titulo = keyof v.InferOutput<typeof esquemas.especializacao>[number]['valor']['milesimos']
export type Previdencia = v.InferOutput<typeof esquemas.previdencia>[number]['valor']
export type ImpostoDeRenda = v.InferOutput<typeof esquemas.impostoDeRenda>[number]['valor']
