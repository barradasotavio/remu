import { describe, expect, it } from 'vitest'
import { escreverArquivo, lerArquivo } from '../src/compartilhar/arquivo'
import { aplicarLink, escreverLink, lerLink } from '../src/compartilhar/link'
import { escreverValor, lerValor } from '../src/comum/formato'
import { lerDesde, lerExercicio } from '../src/perguntas/definicoes'
import { comTextosLidos, criarRascunho, lerNascimento } from '../src/perguntas/rascunho'
import { CENARIO_VAZIO, FILA, RESPOSTAS_VAZIAS, type Dados, type Respostas } from '../src/respostas/modelo'
import { fraseDoAno } from '../src/resultado/frases'
import { folhaDoAno, mesDasFeriasEm, padraoNoAno, pendentes, simular } from '../src/respostas/situacao'

const HOJE = '2026-12-28'
const respostas = (r: Partial<Respostas> = {}): Respostas => ({
  ...RESPOSTAS_VAZIAS,
  cargo: 'analista',
  exercicio: '2022-06-20',
  progressao: { padrao: 1, desde: '2022-06-20' },
  ...r,
})
const dados = (d: Partial<Dados> = {}): Dados => ({ respostas: respostas(), fila: [...FILA], cenario: CENARIO_VAZIO, ano: 2026, ...d })
const liquido = (r: Respostas, ano = 2026) => folhaDoAno(simular(r, CENARIO_VAZIO, HOJE), ano).liquido

describe('valores digitados', () => {
  it.each([['', 0], ['1.250,00', 125000], ['1250', 125000], ['R$ 12,5', 1250], ['1.25', null], ['12,345', null], ['-5', null], ['abc', null]])('%s', (texto, valor) => {
    expect(lerValor(texto)).toBe(valor)
  })
  it('volta ao mesmo valor', () => {
    expect([0, 5, 99, 123456789].map((c) => lerValor(escreverValor(c)))).toEqual([0, 5, 99, 123456789])
  })
})

describe('datas digitadas', () => {
  const exercicio = (dia: string, mes: number, ano: string) => lerExercicio({ dia, mes, ano }, HOJE)
  it('recusa dia inexistente e data futura', () => {
    expect(exercicio('29', 2, '2024')).toBe('2024-02-29')
    expect(exercicio('29', 2, '2023')).toMatchObject({ campo: 'dia' })
    expect(exercicio('29', 12, '2026')).toHaveProperty('texto')
  })
  it('a data do padrão vale até um ano atrás', () => {
    expect(lerDesde(5, 3, 2026, HOJE)).toBe('2026-03-01')
    expect(lerDesde(5, 12, 2025, HOJE)).toBe('2025-12-31')
    expect(lerDesde(5, 12, 2025, '2026-12-31')).toHaveProperty('texto')
    expect(lerDesde(5, 11, 2025, HOJE)).toHaveProperty('texto')
    expect(lerDesde(5, 1, 2027, HOJE)).toHaveProperty('texto')
  })
  it('nascimento não pode ser futuro', () => {
    expect(lerNascimento(12, '2026', HOJE)).toEqual({ ano: 2026, mes: 12 })
    expect([lerNascimento(1, '2027', HOJE), lerNascimento(1, '85', HOJE), lerNascimento(null, '1985', HOJE)]).toEqual([null, null, null])
  })
})

describe('respostas', () => {
  it('a fila só traz o que se aplica', () => {
    expect(pendentes(FILA, respostas({ exercicio: '2024-01-10' }), HOJE)).not.toContain('abono')
    const antigo = pendentes(FILA, respostas({ cargo: 'tecnico', exercicio: '1998-01-10' }), HOJE)
    expect(antigo).toEqual(expect.arrayContaining(['abono', 'vantagens']))
    expect(antigo).not.toContain('consultoria')
    expect(antigo).not.toContain('legisprev')
  })

  it('resposta que deixou de se aplicar sai da conta', () => {
    expect(liquido(respostas({ exercicio: '2024-02-20', abono: true, vantagensPessoais: 100000 }))).toBe(liquido(respostas({ exercicio: '2024-02-20' })))
    const consultor = respostas({ consultoria: 'na-camara' })
    expect(liquido(consultor)).toBeGreaterThan(liquido(respostas()))
    expect(liquido({ ...consultor, consultoria: 'outro-orgao' })).toBe(liquido(respostas()))
  })

  it('o mês das férias só vale de 2027 em diante e com 12 meses de exercício', () => {
    const s = simular(respostas({ exercicio: '2026-03-10', mesDasFerias: 3 }), CENARIO_VAZIO, HOJE)
    expect([2026, 2027, 2028].map((a) => mesDasFeriasEm(s, a))).toEqual([null, null, 3])
  })

  it('o padrão mostrado é o que o líquido de dezembro paga', () => {
    const noAno = (desde: string) => padraoNoAno(simular(respostas({ progressao: { padrao: 5, desde } }), CENARIO_VAZIO, HOJE), 2026)
    expect([noAno('2025-12-31'), noAno('2025-12-05')]).toEqual([5, 6])
  })

  it('a frase do ano diz em que o líquido se apoia', () => {
    const frase = (ano: number, pl: boolean, indice: 0 | 4) => fraseDoAno(ano, { ...CENARIO_VAZIO, pl, indice })
    expect([frase(2026, true, 4), frase(2027, false, 0), frase(2027, true, 0), frase(2027, false, 4), frase(2027, true, 4)]).toEqual([
      '',
      'Com as regras de 2026',
      'Se o reajuste for sancionado',
      'Com reajuste de 4% ao ano',
      'Se o reajuste for sancionado, com 4% ao ano no restante',
    ])
  })

  it('o rascunho lê o que já dá para ler', () => {
    const d = criarRascunho(respostas({ consignados: 5000 }))
    const lido = comTextosLidos({ ...d, pensao: { tipo: 'percentual', valor: '', percentual: '12,5' }, valores: { ...d.valores, consignados: '1.' } }, HOJE)
    expect(lido.r.pensao).toEqual({ tipo: 'percentual', centesimos: 1250 })
    expect(lido.r.consignados).toBe(5000)
  })
})

describe('link', () => {
  const titulos = (['especializacao1', 'mestrado', 'doutorado'] as const).map((titulo) => ({ titulo, inicio: null }))
  const completo = dados({
    respostas: respostas({
      titulos,
      funcao: { nivel: 2, inicio: null },
      legisPrev: { milesimos: 85, comFuncao: true },
      familia: [{ parentesco: 'filho', nascimento: { ano: 2020, mes: 5 }, estuda: false, invalidez: false, dependeFinanceiramente: false, preEscolar: true, impostoDeRenda: true, proSaude: true }],
      pensao: { tipo: 'percentual', centesimos: 2000 },
      proSaude: { nascimento: { ano: 1986, mes: 7 }, coparticipacao: 12345 },
      consignados: 67890,
      limitadoAoRgps: true,
    }),
    cenario: { pl: true, indice: 4, mestrado: false, funcao: 3 },
    ano: 2028,
  })
  const texto = escreverLink(completo, HOJE)

  it('leva só os campos decididos', () => {
    expect(texto).toBe('v=1&ano=2028&cargo=analista&padrao=7&fc=2&ae=390&legisprev=85&legisprevfc=1&pl=1&indice=4&mestrado=0&novafc=3')
  })

  it('reproduz o líquido do ano, sem família e descontos', () => {
    const link = lerLink(new URLSearchParams(texto))
    if (!link) throw new Error('link recusado')
    const { respostas: r, cenario } = aplicarLink(link)
    const simples = { ...completo.respostas, familia: [], pensao: null, proSaude: null, consignados: 0 }
    expect(folhaDoAno(simular(r, cenario, HOJE), 2028).liquido).toBe(folhaDoAno(simular(simples, completo.cenario, HOJE), 2028).liquido)
  })

  it('funciona com o mestrado já reconhecido e a premissa ligada', () => {
    const d = dados({ respostas: respostas({ titulos: [{ titulo: 'mestrado', inicio: null }] }), cenario: { ...CENARIO_VAZIO, mestrado: true } })
    expect(lerLink(new URLSearchParams(escreverLink(d, HOJE)))).toMatchObject({ ae: 230, mestrado: false })
  })

  it('não leva o LegisPrev que deixou de se aplicar', () => {
    const d = dados({ respostas: respostas({ limitadoAoRgps: false, legisPrev: { milesimos: 85, comFuncao: true } }) })
    expect(lerLink(new URLSearchParams(escreverLink(d, HOJE)))).toMatchObject({ legisprev: 0, legisprevfc: false })
  })

  it.each(['', 'v=2', texto.replace('padrao=7', 'padrao=11'), texto.replace('ae=390', 'ae=151'), `${texto}&nome=x`, texto.replace('cargo=analista', 'cargo=x')])('recusa "%s"', (t) => {
    expect(lerLink(new URLSearchParams(t))).toBeNull()
  })
})

describe('arquivo', () => {
  it('importa o que exportou', () => {
    expect(lerArquivo(escreverArquivo(dados({ ano: 2029 })))).toEqual(dados({ ano: 2029 }))
  })
  it.each(['', '{}', '[]', escreverArquivo(dados()).replace('"DF"', '"XX"'), escreverArquivo(dados({ respostas: respostas({ progressao: { padrao: 12, desde: null } }) })), escreverArquivo(dados({ respostas: RESPOSTAS_VAZIAS }))])('recusa arquivo inválido', (t) => {
    expect(lerArquivo(t)).toBeNull()
  })
})
