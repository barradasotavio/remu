import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { calcularMes, padraoEm, padraoPeloExercicio, SEM_MUDANCAS, type NivelFuncao } from '../src/motor/index'
import { dividir } from '../src/motor/dinheiro'
import { criarData, somarAnos } from '../src/motor/datas'
import { analista } from './apoio'

const situacao = fc
  .record({
    cargo: fc.constantFrom('analista', 'tecnico'),
    atual: fc.integer({ min: 1, max: 10 }),
    nivel: fc.integer({ min: 0, max: 6 }),
    limitadoAoRgps: fc.boolean(),
    sindilegis: fc.boolean(),
    percentual: fc.integer({ min: 0, max: 50 }),
  })
  .map(({ cargo, atual, nivel, limitadoAoRgps, sindilegis, percentual }) =>
    analista({
      cargo,
      progressao: { padrao: atual, desde: null },
      funcao: { nivel: nivel as NivelFuncao, inicio: null },
      limitadoAoRgps,
      sindilegis,
      pensao: percentual === 0 ? null : { tipo: 'percentual', fracao: [percentual, 100] },
    }),
  )

describe('propriedades', () => {
  it('toda folha tem centavos inteiros e fecha', async () => {
    await fc.assert(
      fc.property(situacao, fc.integer({ min: 2027, max: 2030 }), fc.integer({ min: 1, max: 12 }), (s, ano, mes) => {
        const f = calcularMes(s, { ano, mes }, SEM_MUDANCAS)
        const soma = f.rubricas.reduce((t, r) => t + (r.tipo === 'credito' ? r.valor : -r.valor), 0)
        expect(f.rubricas.every((r) => Number.isSafeInteger(r.valor) && r.valor > 0)).toBe(true)
        expect(f.liquido).toBe(soma)
      }),
    )
  })

  it('padrão maior nunca reduz o líquido', async () => {
    await fc.assert(
      fc.property(situacao, fc.integer({ min: 1, max: 9 }), (s, atual) => {
        const em = (n: number) => calcularMes({ ...s, progressao: { padrao: n, desde: null } }, { ano: 2026, mes: 12 }, SEM_MUDANCAS).liquido
        expect(em(atual + 1)).toBeGreaterThanOrEqual(em(atual))
      }),
    )
  })

  it('informar o padrão atual ou partir do exercício dá o mesmo em qualquer data', async () => {
    const data = (min: number, max: number) =>
      fc
        .tuple(fc.integer({ min, max }), fc.integer({ min: 1, max: 12 }), fc.integer({ min: 1, max: 28 }))
        .map(([ano, mes, dia]) => criarData(ano, mes, dia))
    await fc.assert(
      fc.property(data(2018, 2026), fc.integer({ min: 0, max: 8 }), data(2026, 2030), (exercicio, n, quando) => {
        const informado = { padrao: 1 + n, desde: somarAnos(exercicio, n) }
        expect(padraoEm(informado, quando)).toEqual(padraoEm(padraoPeloExercicio(exercicio), quando))
      }),
    )
  })

  it('arredonda meio centavo para cima, ou trunca, e recusa o que não é exato', () => {
    expect([dividir(5, 10, 'meio-para-cima'), dividir(4, 10, 'meio-para-cima'), dividir(9, 10, 'truncar')]).toEqual([1, 0, 0])
    expect(() => dividir(-1, 10, 'truncar')).toThrow(RangeError)
    expect(() => dividir(2 ** 53, 10, 'truncar')).toThrow(RangeError)
    expect(somarAnos('2024-02-29', 1)).toBe('2025-03-01')
  })
})
