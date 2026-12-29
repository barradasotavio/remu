import { escreverMes, lerMesDigitado } from '../comum/digitada'
import { dataCurta, escreverValor, lerValor } from '../comum/formato'
import { primeiroDia, type Competencia, type Data } from '../motor/datas'
import type { Pergunta, Pessoa, Respostas } from '../respostas/modelo'

/** Uma pergunta ou uma etapa que só existe dentro de outra. */
export type Passo = Pergunta | 'confirma' | 'desde' | 'pessoa' | 'efeitos'

export interface RascunhoDePessoa extends Omit<Pessoa, 'parentesco' | 'nascimento'> {
  /** Posição na família, ou null para uma pessoa nova. */
  readonly indice: number | null
  readonly parentesco: Pessoa['parentesco'] | null
  /** MM/AAAA. */
  readonly nascimento: string
}

const CAMPOS_DE_VALOR = ['consignados', 'legisPrevFacultativa', 'associacoes', 'outrosDescontos', 'vantagensPessoais'] as const
export type CampoDeValor = (typeof CAMPOS_DE_VALOR)[number]

/** Respostas em edição e o que ainda é só texto digitado. */
export interface Rascunho {
  readonly r: Respostas
  /** DD/MM/AAAA. */
  readonly exercicio: string
  readonly padrao: number | null
  /** MM/AAAA. */
  readonly desde: string
  readonly outraFuncao: boolean
  readonly pessoa: RascunhoDePessoa | null
  readonly plano: { readonly tem: boolean; readonly nascimento: string; readonly coparticipacao: string }
  readonly pensao: { readonly tipo: 'nao' | 'fixa' | 'percentual'; readonly valor: string; readonly percentual: string }
  readonly valores: Readonly<Record<CampoDeValor, string>>
}

export function criarRascunho(r: Respostas): Rascunho {
  return {
    r,
    exercicio: r.exercicio === null ? '' : dataCurta(r.exercicio),
    padrao: null,
    desde: '',
    outraFuncao: false,
    pessoa: null,
    plano: {
      tem: r.proSaude !== null,
      nascimento: r.proSaude ? escreverMes(r.proSaude.nascimento) : '',
      coparticipacao: escreverValor(r.proSaude?.coparticipacao ?? 0),
    },
    pensao: {
      tipo: r.pensao?.tipo ?? 'nao',
      valor: r.pensao?.tipo === 'fixa' ? escreverValor(r.pensao.valor) : '',
      percentual: r.pensao?.tipo === 'percentual' ? escreverValor(r.pensao.centesimos).replace(/,00$/, '') : '',
    },
    valores: {
      consignados: escreverValor(r.consignados),
      legisPrevFacultativa: escreverValor(r.legisPrevFacultativa),
      associacoes: escreverValor(r.associacoes),
      outrosDescontos: escreverValor(r.outrosDescontos),
      vantagensPessoais: escreverValor(r.vantagensPessoais),
    },
  }
}

/** Mês de 1900 até hoje, ou null. */
export function lerNascimento(texto: string, hoje: Data): Competencia | null {
  const c = lerMesDigitado(texto)
  return c && c.ano >= 1900 && primeiroDia(c) <= hoje ? c : null
}

/** Leva para as respostas o que já dá para ler, para o líquido mudar durante a digitação. */
export function comTextosLidos(d: Rascunho, hoje: Data): Rascunho {
  const nascimento = lerNascimento(d.plano.nascimento, hoje)
  const valor = lerValor(d.pensao.valor) ?? 0
  const centesimos = lerValor(d.pensao.percentual) ?? 0
  const lidos = Object.fromEntries(CAMPOS_DE_VALOR.map((c) => [c, lerValor(d.valores[c]) ?? d.r[c]])) as Record<CampoDeValor, number>
  return {
    ...d,
    r: {
      ...d.r,
      ...lidos,
      proSaude: d.plano.tem && nascimento ? { nascimento, coparticipacao: lerValor(d.plano.coparticipacao) ?? 0 } : null,
      pensao:
        d.pensao.tipo === 'fixa' && valor > 0
          ? { tipo: 'fixa', valor }
          : d.pensao.tipo === 'percentual' && centesimos > 0 && centesimos <= 10_000
            ? { tipo: 'percentual', centesimos }
            : null,
    },
  }
}
