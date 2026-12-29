import { describe, expect, it } from 'vitest'
import { lerIndice } from '../src/comum/inflacao'

const resposta = (serie: Record<string, string>) => [{ id: '2292', resultados: [{ classificacoes: [], series: [{ localidade: {}, serie }] }] }]

describe('inflação do IBGE', () => {
  it('lê o valor e o mês', () => {
    expect(lerIndice(resposta({ 202611: '4.89' }))).toEqual({ centesimos: 489, ate: { ano: 2026, mes: 11 } })
  })
  it('trata a inflação negativa como zero', () => {
    expect(lerIndice(resposta({ 202611: '-0.35' })).centesimos).toBe(0)
  })
  it.each([{ r: [] }, { r: [{}] }, { r: resposta({}) }, { r: resposta({ 202611: '...' }) }, { r: resposta({ 202613: '4.89' }) }])('recusa $r', ({ r }) => {
    expect(() => lerIndice(r)).toThrow()
  })
})
