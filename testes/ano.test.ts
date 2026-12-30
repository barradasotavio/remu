import { describe, expect, it } from 'vitest'
import { calcularAno, calcularDecimoTerceiro, calcularFerias, calcularMes, padraoPeloExercicio, primeiroMesDeFerias, SEM_AJUSTE, SEM_MUDANCAS, ultimoAnoDaProjecao, valorDe, type Eventos, type MesCompleto } from '../src/motor/index'
import { analista, tecnico } from './apoio'

describe('13º', () => {
  it('tributa em separado e, com 12 avos, rende o líquido do mês sem auxílio', () => {
    for (const s of [analista(), tecnico()]) {
      const mes = calcularMes(s, { ano: 2026, mes: 12 }, SEM_MUDANCAS)
      expect(calcularDecimoTerceiro(s, 2026, SEM_MUDANCAS).folha.liquido).toBe(mes.liquido - 186044)
    }
  })

  it.each([
    ['2026-06-16', 7],
    ['2026-06-17', 6],
    ['2026-02-14', 11],
    ['2026-02-15', 10],
    ['2025-01-01', 12],
    ['2027-01-01', 0],
  ])('exercício em %s dá %i avos', (exercicio, avos) => {
    expect(calcularDecimoTerceiro(analista({ exercicio }), 2026, SEM_MUDANCAS).avosDoCargo).toBe(avos)
  })

  it('paga a função por avos, mas usa a função inteira no LegisPrev', () => {
    const s = tecnico({ funcao: { nivel: 2, inicio: '2026-07-10' } })
    const d = calcularDecimoTerceiro(s, 2026, SEM_MUDANCAS)
    expect(d.avosDaFuncao).toBe(6)
    expect(valorDe(d.folha, 'decimo-terceiro')).toBe(3182345 + Math.round((694401 * 6) / 12))
    expect(valorDe(d.folha, 'legisprev')).toBe(257481)
    expect(calcularDecimoTerceiro(s, 2026, SEM_MUDANCAS, 3).avosDaFuncao).toBe(3)
  })

  it('adianta 40% em janeiro e acerta em dezembro', () => {
    const d = calcularDecimoTerceiro(analista(), 2027, SEM_MUDANCAS)
    expect(d.parcelas?.adiantamento.liquido).toBe(Math.round(3853042 * 0.4))
    expect((d.parcelas?.adiantamento.liquido ?? 0) + (d.parcelas?.dezembro.liquido ?? 0)).toBe(d.folha.liquido)
    expect(calcularDecimoTerceiro(analista(), 2026, SEM_MUDANCAS).parcelas).toBeNull()
  })

  it('adiantamento inclui a função, para no teto e desconta a pensão percentual', () => {
    const topo = { progressao: { padrao: 10, desde: null }, titulos: (['graduacao2', 'mestrado', 'doutorado'] as const).map((titulo) => ({ titulo, inicio: null })) }
    const s = analista({ ...topo, funcao: { nivel: 1, inicio: null }, pensao: { tipo: 'percentual', fracao: [30, 100] } })
    const bruto = Math.round((4636619 + 506335) * 0.4)
    const { parcelas, folha } = calcularDecimoTerceiro(s, 2027, SEM_MUDANCAS)
    expect(parcelas?.adiantamento.liquido).toBe(bruto - Math.round(bruto * 0.3))
    expect(valorDe(folha, 'decimo-terceiro')).toBe(4636619 + 506335)
  })

  it('não adianta a quem entra depois', () => {
    const novo = analista({ exercicio: '2027-03-15', progressao: padraoPeloExercicio('2027-03-15') })
    const { parcelas, folha } = calcularDecimoTerceiro(novo, 2027, SEM_MUDANCAS)
    expect([parcelas?.adiantamento.liquido, parcelas?.dezembro.liquido]).toEqual([0, folha.liquido])
  })

  it('sem avos, não há 13º nem desconto', () => {
    const s = tecnico({ exercicio: '2026-12-20', progressao: padraoPeloExercicio('2026-12-20') })
    expect(calcularDecimoTerceiro(s, 2026, SEM_MUDANCAS).folha.rubricas).toEqual([])
  })

  it('usa a remuneração proporcional de dezembro', () => {
    const s = analista({ progressao: { padrao: 5, desde: '2026-12-20' } })
    const mes = calcularMes(s, { ano: 2027, mes: 12 }, SEM_MUDANCAS)
    expect(calcularDecimoTerceiro(s, 2027, SEM_MUDANCAS).folha.liquido).toBe(mes.liquido - 186044)
  })

  it('aplica o redutor do imposto e soma o abono de permanência', () => {
    const novo = analista({ exercicio: '2026-11-10', progressao: padraoPeloExercicio('2026-11-10'), titulos: [] })
    const d = calcularDecimoTerceiro(novo, 2026, SEM_MUDANCAS)
    const renda = valorDe(d.folha, 'decimo-terceiro')
    const redutor = 97862 - Math.round(renda * 0.133145)
    const base = d.folha.rubricas.find((r) => r.codigo === 'imposto-de-renda')?.memoria['base'] ?? 0
    expect(redutor).toBeGreaterThan(0)
    expect(valorDe(d.folha, 'imposto-de-renda')).toBe(Math.round(base * 0.275) - 90873 - redutor)
    const abono = calcularDecimoTerceiro(analista({ abonoDePermanencia: true }), 2026, SEM_MUDANCAS)
    expect(valorDe(abono.folha, 'abono-de-permanencia')).toBe(98807)
  })

  it('usa o desconto simplificado quando ele supera as deduções', () => {
    const novo = tecnico({ exercicio: '2026-11-10', funcao: { nivel: 0, inicio: null }, legisPrev: null, familia: [] })
    const { folha } = calcularDecimoTerceiro(novo, 2026, SEM_MUDANCAS)
    expect(valorDe(folha, 'decimo-terceiro')).toBe(530391)
    // Base de 4.696,71: imposto de 382,87 menos redutor de 272,43.
    expect(valorDe(folha, 'imposto-de-renda')).toBe(11044)
  })

  it('função futura conta avos desde o início', () => {
    const s = tecnico({ funcao: { nivel: 2, inicio: '2027-07-10' } })
    expect(calcularDecimoTerceiro(s, 2027, SEM_MUDANCAS).avosDaFuncao).toBe(6)
  })

  it('recusa meses na função fora de 0 a 12', () => {
    expect(() => calcularDecimoTerceiro(tecnico(), 2026, SEM_MUDANCAS, -3)).toThrow('Meses na função')
  })

  it('pensão fixa não se repete; a percentual incide', () => {
    const fixa = calcularDecimoTerceiro(analista({ pensao: { tipo: 'fixa', valor: 100000 } }), 2026, SEM_MUDANCAS)
    const percentual = calcularDecimoTerceiro(analista({ pensao: { tipo: 'percentual', fracao: [20, 100] } }), 2026, SEM_MUDANCAS)
    expect([valorDe(fixa.folha, 'pensao'), valorDe(percentual.folha, 'pensao')]).toEqual([0, 562539])
  })
})

describe('férias', () => {
  it('soma um terço à renda do mês anterior ao início', () => {
    const f = calcularFerias(analista(), 2027, 4, SEM_MUDANCAS)
    expect(f?.pagamento).toEqual({ ano: 2027, mes: 3 })
    expect(f?.bruto).toBe(Math.round(3853042 / 3))
    expect(f?.liquido).toBe(Math.round(3853042 / 3) - 353195)
  })

  it('férias em janeiro são pagas em dezembro do ano anterior', () => {
    expect(calcularFerias(analista(), 2027, 1, SEM_MUDANCAS)?.pagamento).toEqual({ ano: 2026, mes: 12 })
  })

  it('exigem 12 meses de exercício', () => {
    const novo = analista({ exercicio: '2026-06-20', progressao: padraoPeloExercicio('2026-06-20') })
    expect([2026, 2027, 2028].map((a) => primeiroMesDeFerias(novo, a))).toEqual([null, 7, 1])
    expect(calcularFerias(novo, 2027, 6, SEM_MUDANCAS)).toBeNull()
  })
})

describe('ano mês a mês', () => {
  const eventos = (e: Partial<Eventos> = {}): Eventos => ({ ferias: {}, ajustes: {}, ...e })
  const pagaFerias = (ano: number, ferias: Eventos['ferias']) => calcularAno(analista(), ano, eventos({ ferias }), SEM_MUDANCAS).meses.filter((m) => m.anoDasFerias !== null).map((m) => [m.mes, m.anoDasFerias])

  it('não depende do dia em que o padrão foi informado', () => {
    const total = (padrao: number, desde: string) => calcularAno(analista({ progressao: { padrao, desde } }), 2027, eventos(), SEM_MUDANCAS).recebido
    expect(total(6, '2027-06-20')).toBe(total(1, '2022-06-20'))
  })

  it('soma folha, 13º e férias, e o bruto menos os descontos dá o recebido', () => {
    const { meses, recebido, feriasSemMes } = calcularAno(analista(), 2027, eventos({ ferias: { 2027: 7 } }), SEM_MUDANCAS)
    expect(meses).toHaveLength(12)
    expect(meses.filter((m) => m.decimoTerceiro !== null).map((m) => [m.mes, m.decimoTerceiro?.parte])).toEqual([[1, 'adiantamento'], [12, 'resto']])
    expect(meses.filter((m) => m.anoDasFerias !== null).map((m) => m.mes)).toEqual([6])
    expect(meses.filter((m) => m.mudouDePadrao).map((m) => [m.mes, m.padrao])).toEqual([[6, 6]])
    expect(feriasSemMes).toBeNull()
    expect(meses.every((m) => m.bruto - m.descontos === m.recebido)).toBe(true)
    const folhas = meses.reduce((t, m) => t + calcularMes(analista(), { ano: 2027, mes: m.mes }, SEM_MUDANCAS).liquido, 0)
    const extras = calcularDecimoTerceiro(analista(), 2027, SEM_MUDANCAS).folha.liquido + (calcularFerias(analista(), 2027, 7, SEM_MUDANCAS)?.liquido ?? 0)
    expect(recebido).toBe(folhas + extras)
  })

  it('o 1º período vale só para o ano dele, e o de janeiro sai em dezembro do ano anterior', () => {
    expect(pagaFerias(2027, { 2027: 1, 2028: 1 })).toEqual([[12, 2028]])
    expect(pagaFerias(2026, { 2027: 1 })).toEqual([[12, 2027]])
    expect(pagaFerias(2028, { 2027: 7 })).toEqual([])
    // O período do exemplo termina em 2032.
    expect(pagaFerias(2032, { 2033: 1 })).toEqual([])
  })

  it('sem o mês, o adicional entra só no total do ano; sem 1º período, não entra', () => {
    const ano = (ferias: Eventos['ferias']) => calcularAno(analista(), 2027, eventos({ ferias }), SEM_MUDANCAS)
    const adicional = calcularFerias(analista(), 2027, null, SEM_MUDANCAS)
    expect(ano({}).meses).toEqual(ano({ 2027: 'nenhuma' }).meses)
    expect(ano({}).recebido - ano({ 2027: 'nenhuma' }).recebido).toBe(adicional?.liquido)
    expect(ano({}).bruto - ano({ 2027: 'nenhuma' }).bruto).toBe(adicional?.bruto)
  })

  it('o ajuste muda só o mês dele', () => {
    const [com, sem] = [{ '2027-03': { ...SEM_AJUSTE, horas100: 10 } }, {}].map((ajustes) => calcularAno(analista(), 2027, eventos({ ajustes }), SEM_MUDANCAS).meses) as [readonly MesCompleto[], readonly MesCompleto[]]
    expect(com.filter((m, i) => m.recebido !== sem[i]?.recebido).map((m) => m.mes)).toEqual([3])
  })
})

describe('fim da projeção', () => {
  it.each([[5, null, 2030], [10, '2020-01-01', 2030], [6, '2026-06-20', 2031], [1, '2026-06-20', 2036], [1, '2026-01-01', 2035], [9, '2026-06-20', 2030]] as const)('padrão %s desde %s: %s', (padrao, desde, ano) => {
    expect(ultimoAnoDaProjecao({ padrao, desde })).toBe(ano)
  })
})
