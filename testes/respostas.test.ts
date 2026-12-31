import { mascarar } from '../src/comum/digitada'
import { describe, expect, it } from 'vitest'
import { escreverLink, lerLink } from '../src/compartilhar/link'
import { escreverValor, lerValor } from '../src/comum/formato'
import { lerDesde, lerExercicio } from '../src/perguntas/definicoes'
import { comTextosLidos, criarRascunho, lerNascimento } from '../src/perguntas/rascunho'
import { CENARIO_VAZIO, FILA, RESPOSTAS_VAZIAS, type Dados, type Respostas } from '../src/respostas/modelo'
import { doQueSeSoma, fraseDoMes } from '../src/resultado/frases'
import { useLoja } from '../src/respostas/loja'
import { comAjuste, comFerias, feriasDoAno, folhaDoMes, mesDasFeriasEm, padraoNoMes, pendentes, primeiroMesComMudanca, simular } from '../src/respostas/situacao'

const HOJE = '2026-12-28'
const respostas = (r: Partial<Respostas> = {}): Respostas => ({
  ...RESPOSTAS_VAZIAS,
  cargo: 'analista',
  exercicio: '2022-06-20',
  progressao: { padrao: 1, desde: '2022-06-20' },
  ...r,
})
const dados = (d: Partial<Dados> = {}): Dados => ({ respostas: respostas(), fila: [...FILA], cenario: CENARIO_VAZIO, ano: 2026, mes: 12, ...d })
const liquido = (r: Respostas, ano = 2026) => folhaDoMes(simular(r, CENARIO_VAZIO, HOJE), { ano, mes: 12 }).liquido

describe('valores digitados', () => {
  it.each([['', 0], ['1.250,00', 125000], ['1250', 125000], ['R$ 12,5', 1250], ['1.25', null], ['12,345', null], ['-5', null], ['abc', null]])('%s', (texto, valor) => {
    expect(lerValor(texto)).toBe(valor)
  })
  it('volta ao mesmo valor', () => {
    expect([0, 5, 99, 123456789].map((c) => lerValor(escreverValor(c)))).toEqual([0, 5, 99, 123456789])
  })
})

describe('datas digitadas', () => {
  const digitar = (teclas: string, precisao: 'dia' | 'mes') => Array.from(teclas).reduce((t, x) => mascarar(t, t + x, precisao, true), '')
  it('põe as barras sozinha e aceita as que a pessoa digita', () => {
    expect([digitar('27052019', 'dia'), digitar('27/5/2019', 'dia'), digitar('5/2/2019', 'dia'), digitar('72019', 'mes'), digitar('1/2020', 'mes'), digitar('112020', 'mes')]).toEqual(['27/05/2019', '27/05/2019', '05/02/2019', '07/2019', '01/2020', '11/2020'])
    expect([mascarar('', '27.5.2019', 'dia', true), mascarar('', '2019-05-27', 'dia', true), mascarar('', '2019-05-27', 'mes', true)]).toEqual(['27/05/2019', '27/05/2019', '05/2019'])
  })
  it('colar sobre uma data troca tudo, e uma data completa serve ao campo de mês', () => {
    expect(['27.05.2019', '27-05-2019', '27052019'].map((t) => mascarar('20/06/2022', t, 'dia', true))).toEqual(['27/05/2019', '27/05/2019', '27/05/2019'])
    expect(mascarar('', '10/7/1985', 'mes', true)).toBe('07/1985')
  })
  it('deixa apagar e corrigir no meio', () => {
    expect(mascarar('20/06/2022', '120/06/2022', 'dia', false)).toBe('20/06/2022')
    expect([mascarar('27/', '27', 'dia', true), mascarar('27/05/2019', '27/0/2019', 'dia', false), mascarar('27/0/2019', '27/06/2019', 'dia', false)]).toEqual(['27', '27/0/2019', '27/06/2019'])
  })
  it('recusa dia inexistente e data futura', () => {
    expect(lerExercicio('29/02/2024', HOJE)).toBe('2024-02-29')
    expect(lerExercicio('29/02/2023', HOJE)).toEqual({ texto: 'Fevereiro de 2023 tem 28 dias. Confira o dia.' })
    expect(lerExercicio('29/12/2026', HOJE)).toHaveProperty('texto')
  })
  it('a data do padrão vale até um ano atrás', () => {
    expect(lerDesde(5, 3, 2026, HOJE)).toBe('2026-03-01')
    expect(lerDesde(5, 12, 2025, HOJE)).toBe('2025-12-31')
    expect(lerDesde(5, 12, 2025, '2026-12-31')).toHaveProperty('texto')
    expect(lerDesde(5, 11, 2025, HOJE)).toHaveProperty('texto')
    expect(lerDesde(5, 1, 2027, HOJE)).toHaveProperty('texto')
  })
  it('nascimento não pode ser futuro', () => {
    expect(lerNascimento('12/2026', HOJE)).toEqual({ ano: 2026, mes: 12 })
    expect(['01/2027', '01/85', '13/1985', '1985'].map((t) => lerNascimento(t, HOJE))).toEqual([null, null, null, null])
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
    const s = simular(respostas({ exercicio: '2026-03-10', ferias: { 2027: 3, 2028: 3 } }), CENARIO_VAZIO, HOJE)
    expect([2026, 2027, 2028].map((a) => mesDasFeriasEm(s, a))).toEqual([null, null, 3])
  })

  it('sem 1º período no ano, não há adicional; sem resposta, há', () => {
    const s = simular(comFerias(respostas(), 2027, 'nenhuma'), CENARIO_VAZIO, HOJE)
    expect([2027, 2028].map((a) => feriasDoAno(s, a) === null)).toEqual([true, false])
    expect(comFerias(s.respostas, 2027, null)).toEqual(respostas())
  })

  it('zerar um ajuste devolve as respostas de antes', () => {
    const r = comAjuste(respostas(), { ano: 2027, mes: 3 }, { faltas: 2 })
    expect(r.ajustes).toEqual({ '2027-03': { horas50: 0, horas100: 0, horasAMenos: 0, faltas: 2 } })
    expect(comAjuste(r, { ano: 2027, mes: 3 }, { faltas: 0 })).toEqual(respostas())
  })

  it('uma resposta que encurta o período traz o ano mostrado de volta', () => {
    const { substituir, responder, apagar } = useLoja.getState()
    substituir(dados({ respostas: respostas({ progressao: { padrao: 1, desde: '2026-06-20' } }), ano: 2036, mes: 5 }))
    expect(useLoja.getState().ano).toBe(2036)
    responder(respostas({ progressao: { padrao: 10, desde: null } }))
    expect(useLoja.getState()).toMatchObject({ ano: 2030, mes: 5 })
    apagar()
  })

  it('o mês diz o que só entra ou sai nele', () => {
    const ajuste = { horas50: 0, horas100: 0, horasAMenos: 0, faltas: 0 }
    const texto = (m: Partial<Parameters<typeof doQueSeSoma>[0]>) => doQueSeSoma({ decimoTerceiro: null, anoDasFerias: null, ajuste, ...m }, 2027)
    expect([texto({}), texto({ anoDasFerias: 2027 }), texto({ anoDasFerias: 2028, ajuste: { horas50: 6, horas100: 4, horasAMenos: 1, faltas: 1 } })]).toEqual([
      '', 'Com adicional de férias', 'Com adicional de férias de 2028, 10 horas extras, 1 hora não trabalhada e 1 falta',
    ])
  })

  it('o padrão mostrado é o da maior parte do mês', () => {
    const noAno = (desde: string) => padraoNoMes(simular(respostas({ progressao: { padrao: 5, desde } }), CENARIO_VAZIO, HOJE), { ano: 2026, mes: 12 })
    expect([noAno('2025-12-31'), noAno('2025-12-05')]).toEqual([5, 6])
  })

  it('a frase do mês diz em que o líquido se apoia e quanto muda', () => {
    const teto = { ligado: true, percentual: 5, anos: 4 }
    const frase = (ano: number, c: Partial<typeof CENARIO_VAZIO>, diferenca = 0) => fraseDoMes(ano, { ...CENARIO_VAZIO, ...c }, diferenca)
    expect([frase(2026, { pl: true }), frase(2027, {}), frase(2027, { pl: true }, 345401), frase(2027, { teto }, -14287), frase(2027, { teto }), frase(2027, { pl: true, teto }, 100)]).toEqual([
      'Com as regras de hoje',
      'Com as regras de hoje',
      '+R$ 3.454,01 com o reajuste',
      '−R$ 142,87 com o teto constitucional maior',
      'Igual com o teto constitucional maior',
      '+R$ 1,00 com 2 mudanças',
    ])
  })

  it('ligar algo leva ao primeiro mês em que tudo já vale por inteiro', () => {
    const inflacao = { ...CENARIO_VAZIO.inflacao, auxilio: true }
    const mes = (c: Partial<typeof CENARIO_VAZIO>) => primeiroMesComMudanca({ ...CENARIO_VAZIO, ...c })
    expect([mes({}), mes({ pl: true }), mes({ inflacao }), mes({ pl: true, inflacao })]).toEqual([1, 2, 3, 3].map((m) => ({ ano: 2027, mes: m })))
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
      ferias: { 2027: 7, 2028: 'nenhuma' },
      ajustes: { '2028-02': { horas50: 10, horas100: 0, horasAMenos: 3, faltas: 1 } },
    }),
    cenario: { pl: true, teto: { ligado: true, percentual: 7, anos: 2 }, inflacao: { inss: true, imposto: false, auxilio: true } },
    ano: 2028,
    mes: 2,
  })
  const ler = (texto: string) => lerLink(new URLSearchParams(texto))
  const texto = escreverLink(completo)
  const codificar = (x: unknown, versao = 3) => `v=${versao}&d=${btoa(JSON.stringify(x)).replace(/=+$/, '')}`

  it('leva tudo o que a pessoa respondeu e escolheu', () => {
    expect(ler(texto)).toEqual(completo)
    expect(ler(escreverLink(dados({ fila: ['pensao', 'funcao'] })))).toEqual(dados({ fila: ['pensao', 'funcao'] }))
  })

  it.each([2, 3])('continua lendo um link da versão %s já enviado', (versao) => {
    // Se falhar, um valor inicial ou a ordem da fila mudou: o link precisa de nova versão.
    const enviado = codificar({ r: { cargo: 'tecnico', progressao: { padrao: 8, desde: null } }, f: [1, 11], c: { pl: true }, a: 2028 }, versao)
    expect(ler(enviado)).toEqual({
      respostas: {
        cargo: 'tecnico', exercicio: null, progressao: { padrao: 8, desde: null }, consultoria: null, funcao: { nivel: 0, inicio: null }, titulos: [],
        limitadoAoRgps: null, legisPrev: { milesimos: 0, comFuncao: true }, familia: [], uf: 'DF', proSaude: null, sindilegis: false, pensao: null,
        consignados: 0, associacoes: 0, outrosDescontos: 0, legisPrevFacultativa: 0, abono: false, vantagensPessoais: 0, ferias: {}, ajustes: {}, mesesNaFuncaoEm2026: null,
      },
      fila: ['funcao', 'vantagens'],
      cenario: { pl: true, teto: { ligado: false, percentual: 5, anos: 4 }, inflacao: { inss: false, imposto: false, auxilio: false } },
      ano: 2028,
      mes: 12,
    })
  })

  it('abre com o auxílio parado um link que só traz as outras correções', () => {
    const enviado = codificar({ r: { cargo: 'tecnico', progressao: { padrao: 8, desde: null } }, f: [], c: { inflacao: { inss: true, imposto: true } }, a: 2027 }, 2)
    expect(ler(enviado)?.cenario.inflacao).toEqual({ inss: true, imposto: true, auxilio: false })
  })

  it('leva o mês das férias da versão 2 a todos os anos', () => {
    const r = { cargo: 'tecnico', progressao: { padrao: 6, desde: '2026-06-20' }, mesDasFerias: 7 }
    expect(ler(codificar({ r, f: [], c: {}, a: 2027 }, 2))?.respostas.ferias).toEqual({ 2027: 7, 2028: 7, 2029: 7, 2030: 7, 2031: 7 })
    expect(ler(codificar({ r: { ...r, mesDasFerias: 13 }, f: [], c: {}, a: 2027 }, 2))).toBeNull()
    expect(ler(codificar({ r, f: [], c: {}, a: 2027 }))).toBeNull()
  })

  const base = { r: { cargo: 'tecnico', progressao: { padrao: 8, desde: null } }, f: [], c: {}, a: 2026 }
  it('aceita o caso de base dos inválidos', () => {
    expect(ler(codificar(base))).not.toBeNull()
  })
  it.each([
    '', 'v=1&ano=2026', 'v=2&d=%', 'v=4&d=e30', texto.slice(0, -9), `${texto}&nome=x`,
    codificar({ ...base, r: {} }), codificar({ ...base, r: { ...base.r, nome: 'x' } }), codificar({ ...base, r: { ...base.r, uf: 'XX' } }),
    codificar({ ...base, r: { ...base.r, progressao: { padrao: 12, desde: null } } }), codificar({ ...base, f: [99] }), codificar({ ...base, a: 2050 }), codificar({ ...base, m: 6 }), codificar({ ...base, a: 2027, m: 13 }),
    ...[{ ferias: { 2026: 7 } }, { ferias: { 2027: 13 } }, { ajustes: { '2026-11': { horas50: 1, horas100: 0, horasAMenos: 0, faltas: 0 } } }, { ajustes: { '2027-01': { horas50: 40, horas100: 5, horasAMenos: 0, faltas: 0 } } }].map((x) => codificar({ ...base, r: { ...base.r, ...x } })),
  ])('recusa "%s"', (t) => {
    expect(ler(t)).toBeNull()
  })
})
