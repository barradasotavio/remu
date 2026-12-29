import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import * as v from 'valibot'
import { describe, expect, it } from 'vitest'
import { esquemas } from '../src/parametros/esquema'
import { parametros } from '../src/parametros/index'

/** CPF com ou sem pontuação e com dígitos verificadores corretos. */
export function contemCpf(texto: string): boolean {
  return [...texto.matchAll(/(?<![\d.])\d{3}\.?\d{3}\.?\d{3}-?\d{2}(?!\d)/g)].some(([achado]) => {
    const d = achado.replace(/\D/g, '').split('').map(Number)
    if (new Set(d).size === 1) return false
    const digito = (n: number) => ((d.slice(0, n).reduce((s, x, i) => s + x * (n + 1 - i), 0) * 10) % 11) % 10
    return digito(9) === d[9] && digito(10) === d[10]
  })
}

describe('privacidade', () => {
  const arquivos = execFileSync('git', ['ls-files', '-coz', '--exclude-standard'], { encoding: 'utf8' })
    .split('\0')
    .filter((a) => a !== '' && existsSync(a))

  it('reconhece CPF', () => {
    const [comPontos, invalido] = [['529.982', '247-25'].join('.'), ['529.982', '247-26'].join('.')]
    expect([comPontos, comPontos.replace(/\D/g, ''), invalido].map(contemCpf)).toEqual([true, true, false])
  })

  it('não há planilha, PDF nem CPF no repositório', () => {
    expect(arquivos.length).toBeGreaterThan(0)
    expect(arquivos.filter((a) => /\.(pdf|xls[xmb]?|ods|numbers|csv|tsv)$/i.test(a))).toEqual([])
    expect(arquivos.filter((a) => contemCpf(readFileSync(a, 'utf8')))).toEqual([])
  })
})

describe('parâmetros', () => {
  const [entrada] = parametros.vpi
  const valido = (entradas: unknown) => v.safeParse(esquemas.vpi, entradas).success

  it('recusa entrada sem fonte ou com vigência repetida', () => {
    expect(valido([entrada])).toBe(true)
    expect(valido([{ ...entrada, fonte: undefined }])).toBe(false)
    expect(valido([entrada, entrada])).toBe(false)
  })
})
