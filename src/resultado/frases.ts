import { reais } from '../comum/formato'
import type { Centavos, MesCompleto } from '../motor/index'
import type { EscolhasDoCenario } from '../respostas/modelo'

export const diferencaEmReais = (c: Centavos): string => (c > 0 ? '+' : '') + reais(c)

/** O que está ligado no "E se…?": o nome da única mudança ou quantas são. Null sem nenhuma. */
export function nomeDasMudancas({ pl, teto, inflacao }: EscolhasDoCenario): string | null {
  const mudancas = [
    pl && 'o reajuste',
    teto.ligado && 'o teto constitucional maior',
    inflacao.inss && 'o teto do INSS corrigido',
    inflacao.imposto && 'o imposto corrigido',
  ].filter((x) => x !== false)
  const [unica] = mudancas
  if (unica === undefined) return null
  return mudancas.length === 1 ? unica : `${mudancas.length} mudanças`
}

/** Em que o líquido do mês se apoia e quanto o "E se…?" muda nele. */
export function fraseDoMes(ano: number, cenario: EscolhasDoCenario, diferenca: Centavos): string {
  const mudancas = nomeDasMudancas(cenario)
  if (ano === 2026 || mudancas === null) return 'Com as regras de hoje'
  return `${diferenca === 0 ? 'Igual' : diferencaEmReais(diferenca)} com ${mudancas}`
}

const quantidade = (n: number, um: string, muitos: string): string => (n === 0 ? '' : `${n} ${n === 1 ? um : muitos}`)

/** O que entra ou sai só naquele mês: "Com 40% do 13º e 10 horas extras". Vazio sem nada. */
export function doQueSeSoma({ decimoTerceiro, anoDasFerias, ajuste: a }: Pick<MesCompleto, 'decimoTerceiro' | 'anoDasFerias' | 'ajuste'>, ano: number): string {
  const partes = [
    decimoTerceiro === null ? '' : decimoTerceiro.parte === 'adiantamento' ? '40% do 13º' : 'resto do 13º',
    anoDasFerias === null ? '' : `adicional de férias${anoDasFerias === ano ? '' : ` de ${anoDasFerias}`}`,
    quantidade(a.horas50 + a.horas100, 'hora extra', 'horas extras'),
    quantidade(a.noturnas, 'hora de sessão noturna', 'horas de sessão noturna'),
    quantidade(a.horasAMenos, 'hora não trabalhada', 'horas não trabalhadas'),
    quantidade(a.faltas, 'falta', 'faltas'),
  ].filter((x) => x !== '')
  return partes.length === 0 ? '' : `Com ${partes.join(', ').replace(/, ([^,]*)$/, ' e $1')}`
}
