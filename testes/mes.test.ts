import { describe, expect, it } from 'vitest'
import { cortar } from '../src/motor/folha'
import { calcularMes, padraoPeloExercicio, SEM_MUDANCAS, valorDe, SEM_AJUSTE, type Ajuste } from '../src/motor/index'
import { impostoEm, tetoEm } from '../src/motor/vigencia'
import { analista, cenario, pessoa, tecnico, valores } from './apoio'

const DEZ = { ano: 2026, mes: 12 }
const JAN = { ano: 2027, mes: 1 }
const PL = cenario({ publicacaoDoPl: '2027-01-01' })

describe('exemplos do contrato', () => {
  it('Analista, padrão 5', () => {
    const f = calcularMes(analista(), DEZ, SEM_MUDANCAS)
    expect(valores(f)).toEqual({
      vencimento: 1607475,
      gdae: 763671,
      gal: 1189532,
      especializacao: 286377,
      vpi: 5987,
      'auxilio-alimentacao': 186044,
      psss: 98807,
      'imposto-de-renda': 941542,
    })
    expect(f.liquido).toBe(2998737)
  })

  it('Técnico, padrão 8, FC-2, LegisPrev e 1 dependente', () => {
    const f = calcularMes(tecnico(), DEZ, SEM_MUDANCAS)
    expect(valores(f)).toEqual({
      vencimento: 1336678,
      gdae: 618573,
      gal: 989142,
      especializacao: 231965,
      vpi: 5987,
      funcao: 694401,
      'auxilio-alimentacao': 186044,
      psss: 98807,
      legisprev: 257481,
      'imposto-de-renda': 872039,
    })
    expect(f.rubricas.find((r) => r.codigo === 'imposto-de-renda')?.memoria['base']).toBe(3501499)
    expect(f.liquido).toBe(2834463)
  })
})

describe('remuneração', () => {
  const topo = analista({ progressao: { padrao: 10, desde: null } })
  const titulos = (['graduacao2', 'mestrado', 'doutorado'] as const).map((titulo) => ({ titulo, inicio: null }))

  it('limita o AE a 30% e corta o cargo no teto', () => {
    const f = calcularMes({ ...topo, titulos }, DEZ, SEM_MUDANCAS)
    expect(valorDe(f, 'especializacao')).toBe(572753)
    expect(valorDe(f, 'corte-do-teto')).toBe(1909177 + 763671 + 1412791 + 572753 + 5987 - 4636619)
  })

  it('paga o acréscimo de Consultor só sem função', () => {
    const consultor = analista({ consultorComAcrescimo: true })
    expect(valorDe(calcularMes(consultor, DEZ, SEM_MUDANCAS), 'gal-consultor')).toBe(238647)
    const comFuncao = { ...consultor, funcao: { nivel: 3, inicio: null } } as const
    expect(valorDe(calcularMes(comFuncao, DEZ, SEM_MUDANCAS), 'gal-consultor')).toBe(0)
  })

  it('paga a progressão pelos dias do mês, com 30 dias', () => {
    // Dia 20: 11/30 da diferença de vencimento entre os padrões 5 e 6.
    const f = calcularMes(analista(), { ano: 2027, mes: 6 }, SEM_MUDANCAS)
    expect(valorDe(f, 'vencimento')).toBe(Math.round(1607475 + ((1663737 - 1607475) * 11) / 30))
  })

  it('mudança no dia 18 rende 13/30', () => {
    const s = analista({ progressao: { padrao: 5, desde: '2026-07-18' } })
    const f = calcularMes(s, { ano: 2027, mes: 7 }, SEM_MUDANCAS)
    expect(valorDe(f, 'vencimento')).toBe(Math.round(1607475 + ((1663737 - 1607475) * 13) / 30))
  })

  it('soma duas mudanças no mesmo mês', () => {
    const s = analista({ progressao: { padrao: 5, desde: '2026-01-21' } })
    const f = calcularMes(s, JAN, cenario({ publicacaoDoPl: '2027-01-11' }))
    const [p5, p5pl, p6pl] = [1607475, 1687849, 1746924]
    expect(valorDe(f, 'vencimento')).toBe(Math.round((p5 * 10 + p5pl * 10 + p6pl * 10) / 30))
  })

  it('aplica o teto em separado ao cargo e à função', () => {
    // Juntos, passam do teto; cada um fica abaixo dele.
    const f = calcularMes(analista({ funcao: { nivel: 6, inicio: null } }), DEZ, SEM_MUDANCAS)
    expect(valorDe(f, 'corte-do-teto')).toBe(0)
    expect(cortar(5000000, 4700000, 4636619)).toEqual({ cargo: 4636619, funcao: 4636619, corte: 363381 + 63381 })
  })

  it('limita ao teto a base do LegisPrev com função', () => {
    const f = calcularMes(analista({ funcao: { nivel: 6, inicio: null }, legisPrev: { aliquota: [85, 1000], comFuncao: true } }), DEZ, SEM_MUDANCAS)
    expect(valorDe(f, 'legisprev')).toBe(Math.round((4636619 - 847555) * 0.085))
  })

  it('recua o padrão em meses anteriores à data informada', () => {
    const s = analista({ progressao: { padrao: 5, desde: '2026-09-20' } })
    const em = (mes: number) => valorDe(calcularMes(s, { ano: 2026, mes }, SEM_MUDANCAS), 'vencimento')
    expect([em(7), em(10)]).toEqual([1553116, 1607475])
  })

  it('não paga antes do mês de exercício', () => {
    const novo = analista({ exercicio: '2027-03-15', progressao: padraoPeloExercicio('2027-03-15') })
    expect(calcularMes(novo, { ano: 2027, mes: 2 }, SEM_MUDANCAS).liquido).toBe(0)
    expect(calcularMes(novo, { ano: 2027, mes: 3 }, SEM_MUDANCAS).liquido).toBeGreaterThan(0)
  })

  it('função e título com data valem a partir do dia de início', () => {
    const s = analista({
      funcao: { nivel: 1, inicio: '2026-11-16' },
      titulos: [{ titulo: 'mestrado', inicio: '2026-11-21' }],
    })
    const em = (mes: number) => calcularMes(s, { ano: 2026, mes }, SEM_MUDANCAS)
    expect([10, 11, 12].map((m) => valorDe(em(m), 'funcao'))).toEqual([0, 253168, 506335])
    expect([10, 11, 12].map((m) => valorDe(em(m), 'especializacao'))).toEqual([286377, 337288, 439111])
  })

  it('recusa mês sem regras', () => {
    expect(() => calcularMes(analista(), { ano: 2026, mes: 6 }, SEM_MUDANCAS)).toThrow(RangeError)
  })
})

describe('cenários', () => {
  const vencimento = (ano: number, c = PL) => valorDe(calcularMes(analista({ progressao: { padrao: 1, desde: null } }), { ano, mes: 12 }, c), 'vencimento')
  const funcao = (ano: number, mes: number, c = PL) => valorDe(calcularMes(tecnico(), { ano, mes }, c), 'funcao')

  it('repete 2026 sem norma nova', () => {
    expect(vencimento(2030, SEM_MUDANCAS)).toBe(1400822)
  })

  it('aplica o PL em cascata, com funções a partir de fevereiro', () => {
    expect([2027, 2028, 2029, 2030].map((a) => vencimento(a))).toEqual([1470863, 1544406, 1621626, 1702707])
    expect([funcao(2027, 1), funcao(2027, 2)]).toEqual([694401, 1073456])
  })

  it('não antecipa o PL se a publicação atrasar', () => {
    const tarde = cenario({ publicacaoDoPl: '2027-03-01' })
    expect([funcao(2027, 2, tarde), funcao(2027, 3, tarde)]).toEqual([694401, 1073456])
  })

  it('com o PL, a função sobe 5% em janeiro de 2028, 2029 e 2030', () => {
    const fc3 = tecnico({ funcao: { nivel: 3, inicio: null } })
    const em = (ano: number, mes: number) => valorDe(calcularMes(fc3, { ano, mes }, PL), 'funcao')
    expect([em(2027, 12), em(2028, 1), em(2029, 1), em(2030, 12)]).toEqual([1518864, 1594807, 1674547, 1758275])
  })

  it('aumenta o teto em janeiro, só pelos anos escolhidos', () => {
    const c = cenario({ aumentoDoTeto: { fracao: [5, 100], anos: 2 } })
    expect(['2026-12-31', '2027-01-01', '2028-12-01', '2029-01-01', '2030-12-01'].map((d) => tetoEm(d, c))).toEqual([4636619, 4868450, 5111873, 5111873, 5111873])
    const topo = analista({ progressao: { padrao: 10, desde: null }, titulos: [{ titulo: 'doutorado', inicio: null }, { titulo: 'especializacao1', inicio: null }] })
    const corte = (x: typeof c) => valorDe(calcularMes(topo, JAN, x), 'corte-do-teto')
    expect(corte(SEM_MUDANCAS) - corte(c)).toBe(Math.min(corte(SEM_MUDANCAS), 4868450 - 4636619))
    expect(corte(SEM_MUDANCAS)).toBeGreaterThan(0)
  })
})

describe('correção pela inflação', () => {
  const cinco = [5, 100] as const
  it('o teto do RGPS e as faixas do PSSS sobem juntos a cada ano', () => {
    const f = (ano: number, c = cenario({ correcaoDoRgps: cinco })) => calcularMes(tecnico(), { ano, mes: 12 }, c)
    expect([valorDe(f(2026), 'psss'), valorDe(f(2027), 'psss'), valorDe(f(2028), 'psss')]).toEqual([98807, 103749, 108937])
    // 8,5% de 423,78, a alta do teto de 8.475,55 para 8.899,33.
    expect(valorDe(f(2027, SEM_MUDANCAS), 'legisprev') - valorDe(f(2027), 'legisprev')).toBe(3602)
  })
  it('o imposto mantém a faixa isenta e aumenta a parcela a deduzir', () => {
    const imposto = (ano: number, c = SEM_MUDANCAS) => valorDe(calcularMes(analista(), { ano, mes: 12 }, c), 'imposto-de-renda')
    const c = cenario({ correcaoDoImposto: cinco })
    // 5% de 2.826,65, 3.751,05 e 4.664,68, vezes 7,5%, 7,5% e 5%.
    expect([imposto(2026) - imposto(2026, c), imposto(2027) - imposto(2027, c)]).toEqual([0, 3633])
    expect(impostoEm('2027-01-01', c).faixas.map((x) => x.ate)).toEqual([242880, 296798, 393860, 489791, null])
  })
  it('o auxílio-alimentação sobe em março de cada ano, sem imposto', () => {
    const c = cenario({ correcaoDoAuxilio: [482, 10_000] })
    const auxilio = (ano: number, mes: number) => valorDe(calcularMes(analista(), { ano, mes }, c), 'auxilio-alimentacao')
    // 1.860,44 × 1,0482 = 1.950,11, e outra vez = 2.044,11.
    expect([auxilio(2026, 12), auxilio(2027, 2), auxilio(2027, 3), auxilio(2028, 2), auxilio(2028, 3)]).toEqual([186044, 186044, 195011, 195011, 204411])
    const marco = (x: typeof c) => calcularMes(analista(), { ano: 2027, mes: 3 }, x)
    expect(marco(c).liquido - marco(SEM_MUDANCAS).liquido).toBe(195011 - 186044)
  })
})

describe('descontos', () => {
  const com = (m: Parameters<typeof analista>[0]) => calcularMes(analista(m), DEZ, SEM_MUDANCAS)

  it('soma vantagens pessoais e subtrai descontos fixos', () => {
    const imposto = 941542
    const f = com({ vantagensPessoais: 100000, consignados: 1000, associacoes: 200, outrosDescontos: 30, legisPrevFacultativa: 40000 })
    expect(valorDe(f, 'vantagens-pessoais')).toBe(100000)
    expect(valorDe(f, 'imposto-de-renda')).toBe(imposto + 27500 - 11000)
    expect(f.liquido).toBe(2998737 + 100000 - 27500 + 11000 - 40000 - 1230)
  })

  it('pensão fixa deduz do imposto', () => {
    const f = com({ pensao: { tipo: 'fixa', valor: 100000 } })
    expect(f.liquido).toBe(2998737 - 100000 + 27500)
  })

  it('pensão percentual incide depois de PSSS e imposto', () => {
    const f = com({ pensao: { tipo: 'percentual', fracao: [20, 100] } })
    expect(valorDe(f, 'pensao')).toBe(562539)
  })

  it('abono de permanência devolve o PSSS e paga imposto', () => {
    const f = com({ abonoDePermanencia: true })
    expect(f.liquido).toBe(2998737 + 98807 - 27172)
  })

  it('quem não é limitado ao RGPS paga PSSS sobre a remuneração do cargo e não tem LegisPrev', () => {
    const f = com({ limitadoAoRgps: false, legisPrev: { aliquota: [85, 1000], comFuncao: false }, legisPrevFacultativa: 5000 })
    // 38.530,42 a 19%, menos as parcelas de cada faixa.
    expect(valorDe(f, 'psss')).toBe(Math.floor((3853042 * 190 - (2432 + 8709 + 8709 + 4238 + 29029 + 72571) * 1000) / 1000))
    expect(valorDe(f, 'legisprev') + valorDe(f, 'legisprev-facultativa')).toBe(0)
  })

  it('Sindilegis respeita os limites', () => {
    expect(valorDe(com({ sindilegis: true }), 'sindilegis')).toBe(21895)
    // O imposto do terço leva a base abaixo do mínimo.
    const minimo = tecnico({ sindilegis: true, progressao: { padrao: 1, desde: null }, titulos: [] })
    expect(valorDe(calcularMes(minimo, DEZ, SEM_MUDANCAS, { comTercoDeFerias: true }), 'sindilegis')).toBe(11469)
  })

  it('Sindilegis de quem não tem função usa o imposto sem deduzir o PSSS', () => {
    const f = calcularMes(tecnico({ sindilegis: true, funcao: { nivel: 0, inicio: null }, progressao: { padrao: 1, desde: null }, titulos: [] }), DEZ, SEM_MUDANCAS)
    const [psss, imposto] = [valorDe(f, 'psss'), valorDe(f, 'imposto-de-renda')]
    const remuneracao = (['vencimento', 'gdae', 'gal', 'especializacao', 'vpi'] as const).reduce((t, codigo) => t + valorDe(f, codigo), 0)
    const base = remuneracao - psss - valorDe(f, 'legisprev') - imposto - Math.round(psss * 0.275)
    expect(Math.abs(valorDe(f, 'sindilegis') - base * 0.009)).toBeLessThan(1)
  })

  it('Sindilegis de quem tem função desconta o imposto duas vezes, a segunda sem o terço', () => {
    const s = tecnico({ sindilegis: true })
    const base = 3876746 - 98807 - 257481 - 872039
    expect(valorDe(calcularMes(s, DEZ, SEM_MUDANCAS), 'sindilegis')).toBe(Math.round(((base - 872039) * 9) / 1000))
    const ferias = calcularMes(s, DEZ, SEM_MUDANCAS, { comTercoDeFerias: true })
    const imposto = valorDe(ferias, 'imposto-de-renda')
    const esperado = Math.max(11469, Math.round(((base - imposto) * 9) / 1000))
    expect(valorDe(ferias, 'sindilegis')).toBe(esperado)
  })
})

describe('horas e faltas', () => {
  const com = (ajuste: Partial<Ajuste>, s = analista()) => calcularMes(s, { ano: 2026, mes: 12 }, SEM_MUDANCAS, { ajuste: { ...SEM_AJUSTE, ...ajuste } })
  const base = com({})
  const devida = 3853042 // Remuneração do exemplo, abaixo do teto.

  it('hora extra vale 1/200 com acréscimo, paga imposto e fica fora da previdência', () => {
    const f = com({ horas50: 10, horas100: 4 })
    expect(valorDe(f, 'horas-extras')).toBe(Math.round((devida * 15) / 200) + Math.round((devida * 8) / 200))
    expect(valorDe(f, 'psss')).toBe(valorDe(base, 'psss'))
    expect(valorDe(f, 'imposto-de-renda')).toBeGreaterThan(valorDe(base, 'imposto-de-renda'))
  })

  it('hora extra não passa pelo teto', () => {
    const topo = analista({ progressao: { padrao: 10, desde: null }, titulos: (['graduacao2', 'mestrado', 'doutorado'] as const).map((titulo) => ({ titulo, inicio: null })) })
    expect(valorDe(com({ horas100: 1 }, topo), 'horas-extras')).toBe(Math.round((4636619 * 2) / 200))
  })

  it('horas e faltas só mudam a base do Sindilegis pelos tributos', () => {
    const s = tecnico({ sindilegis: true, funcao: { nivel: 0, inicio: null } })
    const baseDe = (ajuste: Partial<Ajuste>) => {
      const f = com(ajuste, s)
      const memoria = f.rubricas.find((r) => r.codigo === 'sindilegis')?.memoria['base'] ?? 0
      return memoria + valorDe(f, 'psss') + valorDe(f, 'legisprev') + valorDe(f, 'imposto-de-renda')
    }
    // O arredondamento da segunda parcela pode mudar um centavo.
    for (const ajuste of [{ horas50: 2 }, { horasAMenos: 3 }, { faltas: 1 }]) expect(Math.abs(baseDe(ajuste) - baseDe({}))).toBeLessThanOrEqual(1)
  })

  it('hora não trabalhada desconta 1/200 e reduz o imposto', () => {
    const f = com({ horasAMenos: 6 })
    expect(valorDe(f, 'horas-a-menos')).toBe(Math.round((devida * 6) / 200))
    expect(valorDe(f, 'imposto-de-renda')).toBeLessThan(valorDe(base, 'imposto-de-renda'))
    expect(valorDe(f, 'psss')).toBe(valorDe(base, 'psss'))
  })

  it('falta não muda o adicional de férias de quem recebe abono de permanência', () => {
    const s = analista({ limitadoAoRgps: false, abonoDePermanencia: true })
    const terco = (faltas: number) => valorDe(calcularMes(s, { ano: 2026, mes: 12 }, SEM_MUDANCAS, { comTercoDeFerias: true, ajuste: { ...SEM_AJUSTE, faltas } }), 'terco-de-ferias')
    expect(terco(3)).toBe(terco(0))
  })

  it('falta desconta 1/30 da remuneração e 1/22 do auxílio-alimentação', () => {
    const f = com({ faltas: 2 })
    expect(valorDe(f, 'faltas')).toBe(Math.round((devida * 2) / 30) + Math.round((valorDe(base, 'auxilio-alimentacao') * 2) / 22))
    const semRgps = analista({ limitadoAoRgps: false })
    expect(valorDe(com({ faltas: 2 }, semRgps), 'psss')).toBeLessThan(valorDe(com({}, semRgps), 'psss'))
  })
})

describe('família e saúde', () => {
  const em = (familia: ReturnType<typeof pessoa>[], ano: number, mes: number) =>
    calcularMes(analista({ familia, proSaude: { nascimento: { ano: 1986, mes: 7 }, coparticipacao: 0 } }), { ano, mes }, SEM_MUDANCAS)
  const dependentes = (f: ReturnType<typeof em>) => f.rubricas.find((r) => r.codigo === 'imposto-de-renda')?.memoria['dependentes']

  it('paga o pré-escolar até o mês anterior ao 7º aniversário', () => {
    const filho = pessoa('filho', 2020, 5)
    expect(valorDe(em([filho], 2027, 4), 'pre-escolar')).toBe(136492)
    expect(valorDe(em([filho], 2027, 5), 'pre-escolar')).toBe(0)
  })

  it('conta o filho no imposto até o mês anterior aos 22 anos, ou 25 se estuda', () => {
    const meses = [
      [2027, 2],
      [2027, 3],
      [2030, 2],
      [2030, 3],
    ] as const
    const contagem = (estuda: boolean) => meses.map(([a, m]) => dependentes(em([pessoa('filho', 2005, 3, { estuda })], a, m)))
    expect(contagem(false)).toEqual([1, 0, 0, 0])
    expect(contagem(true)).toEqual([1, 1, 1, 0])
  })

  it('ex-cônjuge fica fora do imposto', () => {
    expect(dependentes(em([pessoa('ex-conjuge', 1986, 1)], 2026, 12))).toBe(0)
  })

  it.each([
    ['cônjuge de 40', pessoa('conjuge', 1986, 12), 28220],
    ['ex-cônjuge de 40', pessoa('ex-conjuge', 1986, 12), 112880],
    ['irmão de 18', pessoa('irmao-invalido', 2008, 12), 99600],
    ['pai não dependente de 70', pessoa('pais', 1956, 12), 676424],
    ['pai dependente de 70', pessoa('pais', 1956, 12, { dependeFinanceiramente: true }), 249000],
    ['filho de 20', pessoa('filho', 2006, 12), 18260],
    ['filho de 21', pessoa('filho', 2005, 12), 84978],
    ['filho de 24 que estuda', pessoa('filho', 2002, 12, { estuda: true }), 19920],
    ['filho de 25 que estuda', pessoa('filho', 2001, 12, { estuda: true }), 89827],
    ['filho de 32', pessoa('filho', 1994, 12), 94123],
    ['filho de 33', pessoa('filho', 1993, 12), 0],
    ['filho inválido de 40', pessoa('filho', 1986, 12, { invalidez: true }), 28220],
    ['filho que ainda vai nascer', pessoa('filho', 2027, 1), 0],
  ])('mensalidade: %s', (_, p, valor) => {
    const titular = 56440
    expect(valorDe(em([p], 2026, 12), 'pro-saude')).toBe(titular + valor)
  })

  it('limita a coparticipação', () => {
    const s = analista({ proSaude: { nascimento: { ano: 1990, mes: 1 }, coparticipacao: 500000 } })
    expect(valorDe(calcularMes(s, DEZ, SEM_MUDANCAS), 'coparticipacao')).toBe(307200)
  })
})
