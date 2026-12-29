import { CheckIcon } from '@phosphor-icons/react'
import type { ComponentType } from 'react'
import { lerValor, maiuscula, mesEAno, MESES, nomeDoMes, percentual, reais } from '../comum/formato'
import { criarData, diasNoMes, lerData, somarAnos, ultimoDia, type Data } from '../motor/datas'
import { mensalidade, podeNoImposto, podeNoPreEscolar, padraoEm, padraoPeloExercicio, SEM_MUDANCAS, type NivelFuncao } from '../motor/index'
import { remuneracaoNoDia, valorDaFuncao } from '../motor/remuneracao'
import { valorEm } from '../motor/vigencia'
import { parametros, type Titulo } from '../parametros/index'
import { Campo, Chave, LinhaDeControle, Menu, Opcoes, SimNao } from '../pecas/controles'
import { Linha } from '../pecas/listas'
import type { Pergunta, Pessoa, Respostas } from '../respostas/modelo'
import { limitadoAoRgps, situacaoDe } from '../respostas/situacao'
import { LIMITE_DE_TITULOS, mensalidadeDoPlano, milesimosDo, PARENTESCOS, pessoaComIdade, somaDosTitulos, TITULOS } from '../respostas/textos'
import { lerNascimento, type CampoDeValor, type Passo, type Rascunho, type RascunhoDePessoa } from './rascunho'
import { SIGLAS, UFS } from '../respostas/ufs'

export interface Erro {
  readonly texto: string
  readonly campo?: string
}

export type Conclusao =
  | { readonly tipo: 'erro'; readonly erro: Erro }
  /** Abre outra etapa da mesma pergunta. */
  | { readonly tipo: 'etapa'; readonly d: Rascunho; readonly passo: Passo }
  | { readonly tipo: 'volta'; readonly d: Rascunho }
  | { readonly tipo: 'fim'; readonly d: Rascunho; readonly tambem?: readonly Pergunta[] }

interface PropsCorpo {
  readonly d: Rascunho
  readonly hoje: Data
  readonly erro: Erro | null
  /** A função ainda não foi respondida: a Consultoria pode sugerir a FC-3. */
  readonly funcaoSuposta: boolean
  readonly mudar: (parte: Partial<Rascunho>) => void
  readonly ir: (passo: Passo, parte: Partial<Rascunho>) => void
  readonly voltar: (parte: Partial<Rascunho>) => void
}

interface Definicao {
  readonly titulo: (d: Rascunho, hoje: Data) => string
  readonly descricao?: (d: Rascunho) => string
  readonly pronta?: (d: Rascunho) => boolean
  readonly Corpo: ComponentType<PropsCorpo>
  readonly concluir?: (d: Rascunho, hoje: Data) => Conclusao
  /** Texto do botão principal nas primeiras perguntas. Sem ele, "Continuar". */
  readonly botao?: (d: Rascunho, hoje: Data) => string | null
  readonly outro?: { readonly rotulo: string; readonly concluir: (d: Rascunho, hoje: Data) => Conclusao; readonly visivel?: (d: Rascunho) => boolean }
}

const REFERENCIA: Data = '2026-12-01'
const fim = (d: Rascunho, tambem?: readonly Pergunta[]): Conclusao => (tambem ? { tipo: 'fim', d, tambem } : { tipo: 'fim', d })
const falha = (texto: string, campo?: string): Conclusao => ({ tipo: 'erro', erro: campo === undefined ? { texto } : { texto, campo } })
const comR = (d: Rascunho, r: Partial<Respostas>): Rascunho => ({ ...d, r: { ...d.r, ...r } })
const opcoesDeMes = MESES.map((rotulo, i) => ({ valor: i + 1, rotulo }))

const VALOR_INVALIDO = 'Escreva o valor só com números, como 1.250,00.'
const NASCIMENTO_INVALIDO = 'Escolha o mês e escreva o ano com quatro números, como 1985. A data não pode ser futura.'

export function lerExercicio({ dia, mes, ano }: Rascunho['exercicio'], hoje: Data): Data | Erro {
  if (!/^\d{1,2}$/.test(dia.trim())) return { texto: 'Escreva o dia só com números.', campo: 'dia' }
  if (mes === null) return { texto: 'Escolha o mês.', campo: 'mes' }
  if (!/^\d{4}$/.test(ano.trim())) return { texto: 'Escreva o ano com quatro números, como 2019.', campo: 'ano' }
  const c = { ano: Number(ano), mes }
  if (c.ano < 1970) return { texto: 'Use um ano a partir de 1970.', campo: 'ano' }
  if (Number(dia) < 1 || Number(dia) > diasNoMes(c)) {
    return { texto: `${maiuscula(nomeDoMes(mes))} de ${c.ano} tem ${diasNoMes(c)} dias. Confira o dia.`, campo: 'dia' }
  }
  const data = criarData(c.ano, mes, Number(dia))
  return data > hoje ? { texto: 'Use uma data até hoje.' } : data
}

/** Dia 1º do mês informado; se a progressão seguinte cairia no mês atual, o último dia, porque ela pode ainda não ter chegado. */
export function lerDesde(padrao: number, mes: number, ano: number, hoje: Data): Data | Erro {
  const atual = lerData(hoje)
  const passaram = (atual.ano - ano) * 12 + atual.mes - mes
  if (passaram < 0) return { texto: `Use um mês até ${mesEAno(atual)}.` }
  const desde = passaram === 12 ? ultimoDia({ ano, mes }) : criarData(ano, mes, 1)
  return padraoEm({ padrao, desde }, hoje).atual === padrao
    ? desde
    : { texto: `Com essa data, o padrão já seria ${padrao + 1}. Confira a data ou escolha Não sei.` }
}

const exercicioLido = (d: Rascunho, hoje: Data) => {
  const data = lerExercicio(d.exercicio, hoje)
  return typeof data === 'string' ? data : hoje
}
const padraoDoRascunho = (d: Rascunho, hoje: Data) => d.padrao ?? (d.r.progressao ? padraoEm(d.r.progressao, hoje).atual : 1)

const situacaoNaConsultoria = (d: Rascunho) =>
  d.r.funcao.nivel === 3 ? 'fc3' : d.r.funcao.nivel > 0 ? 'fc-atual' : d.outraFuncao ? 'outra' : (d.r.consultoria ?? 'na-camara')

const novaPessoa: RascunhoDePessoa = {
  indice: null, parentesco: null, mes: null, ano: '', estuda: false, invalidez: false, dependeFinanceiramente: false,
  preEscolar: true, impostoDeRenda: false, proSaude: true,
}
function pessoaPronta(x: RascunhoDePessoa, nascimento: Pessoa['nascimento']): Pessoa | null {
  const { parentesco, estuda, invalidez, dependeFinanceiramente, preEscolar, impostoDeRenda, proSaude } = x
  return parentesco && { parentesco, nascimento, estuda, invalidez, dependeFinanceiramente, preEscolar, impostoDeRenda, proSaude }
}
const editar = (p: Pessoa, indice: number): RascunhoDePessoa => {
  const { nascimento, ...resto } = p
  return { ...resto, indice, mes: nascimento.mes, ano: String(nascimento.ano) }
}

function efeitos(p: Pessoa, r: Respostas, hoje: Data): string {
  const c = lerData(hoje)
  const lista = [
    p.preEscolar && podeNoPreEscolar(p, c) && 'creche',
    p.impostoDeRenda && podeNoImposto(p, c) && 'imposto de renda',
    p.proSaude && r.proSaude !== null && mensalidade(p, c, SEM_MUDANCAS) > 0 && 'Pró-Saúde',
  ].filter((x) => x !== false)
  return maiuscula(lista.join(', ')) || 'Sem efeito na folha'
}

const Nascimento = ({ mes, ano, mudar, invalido, rotulo }: { mes: number | null; ano: string; mudar: (x: { mes?: number; ano?: string }) => void; invalido: boolean; rotulo: string }) => (
  <fieldset className={invalido ? 'erro' : ''}>
    <legend className="peq mb-1.5">{rotulo}</legend>
    <div className="campos">
      <div className="campo" style={{ width: '9.4rem' }}>
        <span aria-hidden>Mês</span>
        <Menu caixa rotulo="Mês" opcoes={opcoesDeMes} valor={mes} mudar={(v) => { mudar({ mes: v }) }} />
      </div>
      <Campo rotulo="Ano" inteiro limite={4} largura="5.6rem" exemplo="1985" valor={ano} invalido={invalido} mudar={(v) => { mudar({ ano: v }) }} />
    </div>
  </fieldset>
)

const CampoEmReais = ({ campo, rotulo, dica, d, erro, mudar }: PropsCorpo & { campo: CampoDeValor; rotulo: string; dica?: string }) => (
  <div className={erro && lerValor(d.valores[campo]) === null ? 'erro' : ''}>
    <Campo rotulo={rotulo} dica={dica} valor={d.valores[campo]} invalido={erro !== null && lerValor(d.valores[campo]) === null} mudar={(v) => { mudar({ valores: { ...d.valores, [campo]: v } }) }} />
  </div>
)
const valoresValidos = (d: Rascunho, campos: readonly CampoDeValor[]): Conclusao =>
  campos.some((c) => lerValor(d.valores[c]) === null) ? falha(VALOR_INVALIDO) : fim(d)

export const DEFINICOES: Readonly<Record<Passo, Definicao>> = {
  cargo: {
    titulo: () => 'Qual é o seu cargo?',
    descricao: () => 'Com três respostas, o líquido estimado já aparece.',
    pronta: (d) => d.r.cargo !== null,
    Corpo: ({ d, mudar }) => (
      <Opcoes
        rotulo="Cargo"
        valor={d.r.cargo}
        mudar={(cargo) => { mudar(comR(d, { cargo })) }}
        opcoes={[{ valor: 'analista' as const, rotulo: 'Analista Legislativo' }, { valor: 'tecnico' as const, rotulo: 'Técnico Legislativo' }]}
      />
    ),
  },

  exercicio: {
    titulo: () => 'Quando você entrou em exercício?',
    descricao: () => 'É o primeiro dia de trabalho no cargo, não o da posse.',
    pronta: ({ exercicio: e }) => e.dia !== '' && e.mes !== null && e.ano !== '',
    Corpo: ({ d, erro, mudar }) => {
      const muda = (x: Partial<Rascunho['exercicio']>) => { mudar({ exercicio: { ...d.exercicio, ...x } }) }
      const ruim = (campo: string) => erro !== null && (erro.campo ?? campo) === campo
      return (
        <fieldset className={erro ? 'erro' : ''}>
          <legend className="vh">Data de exercício</legend>
          <div className="campos">
            <Campo rotulo="Dia" inteiro limite={2} largura="4rem" exemplo="27" valor={d.exercicio.dia} invalido={ruim('dia')} mudar={(dia) => { muda({ dia }) }} />
            <div className="campo" style={{ width: '9.4rem' }}>
              <span aria-hidden>Mês</span>
              <Menu caixa rotulo="Mês" opcoes={opcoesDeMes} valor={d.exercicio.mes} mudar={(mes) => { muda({ mes }) }} />
            </div>
            <Campo rotulo="Ano" inteiro limite={4} largura="5.4rem" exemplo="2019" valor={d.exercicio.ano} invalido={ruim('ano')} mudar={(ano) => { muda({ ano }) }} />
          </div>
        </fieldset>
      )
    },
    concluir: (d, hoje) => {
      const data = lerExercicio(d.exercicio, hoje)
      return typeof data === 'string' ? { tipo: 'etapa', d, passo: 'confirma' } : { tipo: 'erro', erro: data }
    },
    outro: { rotulo: 'Informar o padrão', concluir: (d) => ({ tipo: 'etapa', d, passo: 'padrao' }), visivel: (d) => d.r.exercicio === null },
  },

  confirma: {
    titulo: (d, hoje) => `Você está no padrão ${padraoEm(padraoPeloExercicio(exercicioLido(d, hoje)), hoje).atual}?`,
    descricao: () => 'A regra é um padrão a cada 12 meses de exercício.',
    botao: (d, hoje) => `Sim, padrão ${padraoEm(padraoPeloExercicio(exercicioLido(d, hoje)), hoje).atual}`,
    Corpo: ({ d, hoje }) => {
      const data = exercicioLido(d, hoje)
      const { proximo } = padraoEm(padraoPeloExercicio(data), hoje)
      let anos = 0
      while (somarAnos(data, anos + 1) <= hoje) anos++
      return (
        <div>
          <div className="grupo">
            <Linha titulo="Tempo de exercício">{anos === 0 ? 'Menos de 1 ano' : anos === 1 ? '1 ano' : `${anos} anos`}</Linha>
            <Linha titulo="Próxima progressão">{proximo ? mesEAno(lerData(proximo)) : 'Nenhuma, é o último padrão'}</Linha>
          </div>
          <p className="nota rodape">Licença para interesses particulares, licença para acompanhar cônjuge sem lotação e suspensão reiniciam a contagem.</p>
        </div>
      )
    },
    concluir: (d, hoje) => {
      const exercicio = exercicioLido(d, hoje)
      return fim(comR(d, { exercicio, progressao: padraoPeloExercicio(exercicio) }))
    },
    outro: { rotulo: 'Não, é outro', concluir: (d) => ({ tipo: 'etapa', d, passo: 'padrao' }) },
  },

  padrao: {
    titulo: () => 'Qual é o seu padrão?',
    descricao: () => 'No contracheque, ele aparece em “Nível/Ref”.',
    pronta: (d) => d.padrao !== null,
    Corpo: ({ d, mudar }) => (
      <fieldset className="classes">
        <legend className="vh">Padrão</legend>
        {([['Classe A', [1, 2, 3, 4]], ['Classe B', [5, 6, 7, 8]], ['Classe Especial', [9, 10]]] as const).map(([classe, padroes]) => (
          <div key={classe}>
            <h3>{classe}</h3>
            <div className="padroes">
              {padroes.map((n) => (
                <label key={n}>
                  <input className="vh" type="radio" name="padrao" checked={d.padrao === n} onChange={() => { mudar({ padrao: n }) }} />
                  {n}
                </label>
              ))}
            </div>
          </div>
        ))}
      </fieldset>
    ),
    concluir: (d, hoje) =>
      d.padrao === 10
        ? fim(comR(comExercicio(d, hoje), { progressao: { padrao: 10, desde: null } }))
        : { tipo: 'etapa', d, passo: 'desde' },
  },

  desde: {
    titulo: (d, hoje) => `Quando você chegou ao padrão ${padraoDoRascunho(d, hoje)}?`,
    descricao: () => 'A data define a próxima progressão.',
    pronta: ({ desde }) => desde.mes !== null && desde.ano !== null,
    Corpo: ({ d, hoje, erro, mudar }) => {
      const { ano } = lerData(hoje)
      return (
        <fieldset className={erro ? 'erro' : ''}>
          <legend className="vh">Mês e ano</legend>
          <div className="campos">
            <div className="campo" style={{ width: '9.4rem' }}>
              <span aria-hidden>Mês</span>
              <Menu caixa rotulo="Mês" opcoes={opcoesDeMes} valor={d.desde.mes} mudar={(mes) => { mudar({ desde: { ...d.desde, mes } }) }} />
            </div>
            <div className="campo" style={{ width: '8rem' }}>
              <span aria-hidden>Ano</span>
              <Menu caixa rotulo="Ano" opcoes={[ano, ano - 1].map((a) => ({ valor: a, rotulo: String(a) }))} valor={d.desde.ano} mudar={(a) => { mudar({ desde: { ...d.desde, ano: a } }) }} />
            </div>
          </div>
        </fieldset>
      )
    },
    concluir: (d, hoje) => {
      const { mes, ano } = d.desde
      if (mes === null || ano === null) return falha('Escolha o mês e o ano.')
      const padrao = padraoDoRascunho(d, hoje)
      const desde = lerDesde(padrao, mes, ano, hoje)
      return typeof desde === 'string' ? fim(comR(comExercicio(d, hoje), { progressao: { padrao, desde } })) : { tipo: 'erro', erro: desde }
    },
    outro: {
      rotulo: 'Não sei',
      concluir: (d, hoje) => fim(comR(comExercicio(d, hoje), { progressao: { padrao: padraoDoRascunho(d, hoje), desde: null } })),
    },
  },

  consultoria: {
    titulo: () => 'Você é da Consultoria Legislativa?',
    descricao: () => 'Quem atua nela costuma ter a função FC-3. Sem função, recebe um acréscimo na gratificação legislativa (GAL).',
    Corpo: ({ d, hoje, funcaoSuposta, mudar }) => {
      const { r } = d
      const comNivel = (nivel: NivelFuncao) => ({ nivel, inicio: null })
      const acrescimo = remuneracaoNoDia(situacaoDe({ ...r, cargo: 'analista', consultoria: 'na-camara', funcao: comNivel(0) }, hoje), REFERENCIA, SEM_MUDANCAS).galConsultor
      const { nivel } = r.funcao
      return (
        <>
          <SimNao
            rotulo="Consultoria Legislativa"
            valor={r.consultoria !== null}
            mudar={(sim) => {
              mudar({
                ...comR(d, { consultoria: sim ? 'na-camara' : null, ...(funcaoSuposta ? { funcao: comNivel(sim ? 3 : 0), mesesNaFuncaoEm2026: null } : {}) }),
                outraFuncao: false,
              })
            }}
          />
          {r.consultoria !== null && (
            <section>
              <h3 className="tit">Como você trabalha hoje?</h3>
              <Opcoes
                rotulo="Como você trabalha hoje?"
                valor={situacaoNaConsultoria(d)}
                mudar={(v) => {
                  if (v === 'fc-atual') return
                  const funcao = comNivel(v === 'fc3' ? 3 : 0)
                  mudar({ ...comR(d, { funcao, mesesNaFuncaoEm2026: null, consultoria: v === 'cargo-em-comissao' || v === 'outro-orgao' ? v : 'na-camara' }), outraFuncao: v === 'outra' })
                }}
                opcoes={[
                  { valor: 'fc3', rotulo: 'Com a função FC-3 de Consultor', detalhe: `${reais(valorDaFuncao(3, REFERENCIA, SEM_MUDANCAS))}, sem acréscimo` },
                  nivel !== 0 && nivel !== 3
                    ? { valor: 'fc-atual', rotulo: `Com a função FC-${nivel}`, detalhe: 'Sem acréscimo' }
                    : { valor: 'outra', rotulo: 'Com outra função', detalhe: 'Você escolhe a seguir' },
                  { valor: 'na-camara', rotulo: 'Sem função', detalhe: `Acréscimo de ${reais(acrescimo)}` },
                  { valor: 'cargo-em-comissao', rotulo: 'Em cargo em comissão', detalhe: 'Sem acréscimo' },
                  { valor: 'outro-orgao', rotulo: 'Em outro órgão', detalhe: 'Sem acréscimo' },
                ]}
              />
            </section>
          )}
        </>
      )
    },
    concluir: (d) =>
      d.r.consultoria === null
        ? fim(d)
        : situacaoNaConsultoria(d) === 'outra'
          ? { tipo: 'etapa', d, passo: 'funcao' }
          : fim(d, ['funcao']),
  },

  funcao: {
    titulo: () => 'Você tem função comissionada?',
    descricao: (d) => (d.r.consultoria !== null && d.r.cargo === 'analista' ? 'Consultores costumam ter a FC-3. Valores de 2026.' : 'Valores de 2026.'),
    Corpo: ({ d, mudar }) => (
      <Opcoes
        rotulo="Função comissionada"
        valor={d.r.funcao.nivel}
        mudar={(nivel) => { mudar(comR(d, { funcao: { nivel, inicio: null }, mesesNaFuncaoEm2026: null })) }}
        opcoes={([0, 1, 2, 3, 4, 5, 6] as const).map((n) =>
          n === 0 ? { valor: n, rotulo: 'Nenhuma' } : { valor: n, rotulo: `FC-${n}`, detalhe: reais(valorDaFuncao(n, REFERENCIA, SEM_MUDANCAS)) },
        )}
      />
    ),
    concluir: (d) => fim({ ...d, outraFuncao: false }),
  },

  titulos: {
    titulo: () => 'Quais títulos a Câmara já reconheceu?',
    descricao: (d) => (d.r.cargo === 'analista' ? 'A 1ª graduação já está incluída.' : ''),
    Corpo: ({ d, mudar }) => {
      const soma = somaDosTitulos(d.r)
      const tem = (t: Titulo) => d.r.titulos.some((x) => x.titulo === t)
      return (
        <div>
          <fieldset className="grupo">
            <legend className="vh">Títulos</legend>
            {TITULOS.filter((t) => t.titulo !== 'graduacao1' || d.r.cargo !== 'analista').map(({ titulo, nome }) => (
              <label key={titulo} className="linha op">
                <input
                  className="vh"
                  type="checkbox"
                  checked={tem(titulo)}
                  onChange={(e) => {
                    const outros = d.r.titulos.filter((x) => x.titulo !== titulo)
                    mudar(comR(d, { titulos: e.target.checked ? [...outros, { titulo, inicio: null }] : outros }))
                  }}
                />
                <span className="bola"><CheckIcon weight="bold" aria-hidden /></span>
                <span className="rot"><span>{nome}</span></span>
                <span className="sec num">{percentual(milesimosDo(titulo))}</span>
              </label>
            ))}
          </fieldset>
          <p className="nota rodape" role="status">
            {soma > LIMITE_DE_TITULOS
              ? `Os títulos somam ${percentual(soma)}, mas o adicional para em ${percentual(LIMITE_DE_TITULOS)}.`
              : `Adicional de ${percentual(soma)}. O limite é ${percentual(LIMITE_DE_TITULOS)}.`}
          </p>
          <p className="nota rodape">Certificações e treinamentos já estão na lei, mas só contam quando sair o ato da Mesa.</p>
        </div>
      )
    },
  },

  regime: {
    titulo: () => 'Sua previdência é limitada ao teto do INSS?',
    descricao: (d) => (d.r.exercicio === null ? 'No contracheque, o desconto aparece como “PSSS - TETO RGPS”.' : 'Quem entrou a partir de maio de 2013 costuma ter o limite.'),
    Corpo: ({ d, mudar }) => (
      <SimNao
        rotulo="Previdência limitada ao teto do INSS"
        valor={limitadoAoRgps(d.r)}
        mudar={(v) => { mudar(comR(d, { limitadoAoRgps: v })) }}
        sim="O contracheque mostra “PSSS - TETO RGPS”"
        nao="Comum para quem já era do serviço público"
      />
    ),
    concluir: (d) => fim(comR(d, { limitadoAoRgps: limitadoAoRgps(d.r) })),
  },

  legisprev: {
    titulo: () => 'Quanto você contribui para o LegisPrev?',
    descricao: () => 'O percentual incide sobre o que passa do teto do INSS.',
    Corpo: ({ d, mudar }) => {
      const { legisPrev, funcao } = d.r
      return (
        <>
          <Opcoes
            rotulo="Contribuição para o LegisPrev"
            valor={legisPrev.milesimos}
            mudar={(milesimos) => { mudar(comR(d, { legisPrev: { ...legisPrev, milesimos } })) }}
            opcoes={([0, 75, 80, 85] as const).map((n) => ({ valor: n, rotulo: n === 0 ? 'Não participo' : percentual(n) }))}
          />
          {funcao.nivel > 0 && legisPrev.milesimos > 0 && (
            <div className="grupo">
              <Chave titulo={`Incluir a FC-${funcao.nivel} na base`} ligada={legisPrev.comFuncao} mudar={(comFuncao) => { mudar(comR(d, { legisPrev: { ...legisPrev, comFuncao } })) }} />
            </div>
          )}
        </>
      )
    },
  },

  familia: {
    titulo: () => 'Quem faz parte da sua família?',
    descricao: () => 'Pelo nascimento, o simulador vê quem conta para creche, imposto de renda e plano de saúde.',
    Corpo: ({ d, hoje, mudar, ir }) => (
      <>
        <div className="grupo">
          {d.r.familia.map((p, i) => (
            <button key={i} type="button" className="linha toca" onClick={() => { ir('pessoa', { pessoa: editar(p, i) }) }}>
              <span className="rot"><span>{pessoaComIdade(p, hoje)}</span><span className="sec peq">{efeitos(p, d.r, hoje)}</span></span>
              <span className="acao">Alterar</span>
            </button>
          ))}
          <button type="button" className="linha toca acao" onClick={() => { ir('pessoa', { pessoa: novaPessoa }) }}>Adicionar pessoa</button>
        </div>
        {d.r.familia.some((p) => p.preEscolar && podeNoPreEscolar(p, lerData(hoje))) && (
          <div className="grupo">
            <LinhaDeControle titulo="Estado da creche">
              <Menu rotulo="Estado da creche" opcoes={SIGLAS.map((valor) => ({ valor, rotulo: UFS[valor] }))} valor={d.r.uf} mudar={(uf) => { mudar(comR(d, { uf })) }} />
            </LinhaDeControle>
          </div>
        )}
        {d.r.familia.length === 0 && <p className="nota rodape">Se ninguém depende de você, siga sem adicionar.</p>}
      </>
    ),
  },

  pessoa: {
    titulo: (d) => (d.pessoa?.indice == null ? 'Quem você quer adicionar?' : 'Alterar pessoa'),
    pronta: ({ pessoa: p }) => p !== null && p.parentesco !== null && p.mes !== null && p.ano !== '',
    Corpo: ({ d, hoje, erro, mudar, voltar }) => {
      const x = d.pessoa ?? novaPessoa
      const muda = (parte: Partial<RascunhoDePessoa>) => { mudar({ pessoa: { ...x, ...parte } }) }
      const nascimento = lerNascimento(x.mes, x.ano, hoje)
      const p = nascimento && pessoaPronta(x, nascimento)
      const c = lerData(hoje)
      const preco = p ? mensalidade(p, c, SEM_MUDANCAS) : 0
      return (
        <>
          <Opcoes
            rotulo="Parentesco"
            valor={x.parentesco}
            mudar={(parentesco) => {
              muda({ parentesco, impostoDeRenda: parentesco === 'filho', preEscolar: true, proSaude: parentesco !== 'pais', dependeFinanceiramente: false, estuda: false, invalidez: false })
            }}
            opcoes={(Object.keys(PARENTESCOS) as Pessoa['parentesco'][]).map((valor) => ({ valor, rotulo: PARENTESCOS[valor] }))}
          />
          <Nascimento rotulo="Nascimento" mes={x.mes} ano={x.ano} invalido={erro !== null} mudar={muda} />
          {p && (
            <div className="grupo">
              {podeNoPreEscolar(p, c) && <Chave titulo="Recebo auxílio-creche" detalhe="Até o mês anterior aos 7 anos. Só um dos pais recebe." ligada={x.preEscolar} mudar={(preEscolar) => { muda({ preEscolar }) }} />}
              {p.parentesco === 'filho' && 2030 - p.nascimento.ano >= 21 && (
                <>
                  <Chave titulo={c.ano - p.nascimento.ano >= 21 ? 'Faz faculdade ou curso técnico' : 'Vai estudar depois dos 21 anos'} detalhe="Continua dependente até os 24 anos" ligada={x.estuda} mudar={(estuda) => { muda({ estuda }) }} />
                  <Chave titulo="Tem invalidez" detalhe="Continua dependente sem limite de idade" ligada={x.invalidez} mudar={(invalidez) => { muda({ invalidez }) }} />
                </>
              )}
              {p.parentesco === 'pais' && <Chave titulo="Depende financeiramente de mim" detalhe="Muda a mensalidade do Pró-Saúde" ligada={x.dependeFinanceiramente} mudar={(dependeFinanceiramente) => { muda({ dependeFinanceiramente }) }} />}
              {podeNoImposto(p, c) && <Chave titulo="É meu dependente no imposto de renda" detalhe="Conta só se estiver declarado na folha" ligada={x.impostoDeRenda} mudar={(impostoDeRenda) => { muda({ impostoDeRenda }) }} />}
              <Chave titulo="Está no meu Pró-Saúde" detalhe={(preco > 0 ? `${reais(preco)} por mês` : 'Sem direito a partir dos 33 anos') + (d.r.proSaude ? '' : ', se você tiver o plano')} ligada={x.proSaude} mudar={(proSaude) => { muda({ proSaude }) }} />
            </div>
          )}
          {x.indice !== null && (
            <button type="button" className="bt apagar largo" onClick={() => { voltar({ ...comR(d, { familia: d.r.familia.filter((_, i) => i !== x.indice) }), pessoa: null }) }}>Remover pessoa</button>
          )}
        </>
      )
    },
    concluir: (d, hoje) => {
      const x = d.pessoa
      const nascimento = x && lerNascimento(x.mes, x.ano, hoje)
      const p = nascimento ? pessoaPronta(x, nascimento) : null
      if (!x || !p) return falha(NASCIMENTO_INVALIDO)
      const familia = x.indice === null ? [...d.r.familia, p] : d.r.familia.map((y, i) => (i === x.indice ? p : y))
      return { tipo: 'volta', d: { ...comR(d, { familia }), pessoa: null } }
    },
  },

  'pro-saude': {
    titulo: () => 'Você tem o Pró-Saúde?',
    descricao: () => 'É o plano de saúde da Câmara. A mensalidade depende da idade de cada pessoa.',
    pronta: ({ plano }) => !plano.tem || (plano.mes !== null && plano.ano !== ''),
    Corpo: ({ d, hoje, erro, mudar, ir }) => {
      const muda = (x: Partial<Rascunho['plano']>) => { mudar({ plano: { ...d.plano, ...x } }) }
      const c = lerData(hoje)
      return (
        <>
          <SimNao rotulo="Pró-Saúde" valor={d.plano.tem} mudar={(tem) => { muda({ tem }) }} />
          {d.plano.tem && (
            <>
              <div className="pilha">
                <Nascimento rotulo="Seu nascimento" mes={d.plano.mes} ano={d.plano.ano} invalido={erro?.campo === 'nascimento'} mudar={muda} />
                <div className={erro?.campo === 'coparticipacao' ? 'erro' : ''}>
                  <Campo rotulo="Coparticipação média por mês, em reais" dica="Opcional. No contracheque, “PRO-SAUDE/CD-PARTICIPACAO”." valor={d.plano.coparticipacao} invalido={erro?.campo === 'coparticipacao'} mudar={(coparticipacao) => { muda({ coparticipacao }) }} />
                </div>
              </div>
              <section>
                <h3 className="tit">Quem mais está no plano</h3>
                <div className="grupo">
                  {d.r.familia.map((p, i) => {
                    const preco = mensalidade(p, c, SEM_MUDANCAS)
                    return (
                      <Chave
                        key={i}
                        titulo={pessoaComIdade(p, hoje)}
                        detalhe={preco > 0 ? reais(preco) : 'Sem direito a partir dos 33 anos'}
                        ligada={p.proSaude}
                        mudar={(proSaude) => { mudar(comR(d, { familia: d.r.familia.map((y, j) => (j === i ? { ...y, proSaude } : y)) })) }}
                      />
                    )
                  })}
                  <button type="button" className="linha toca acao" onClick={() => { ir('pessoa', { pessoa: novaPessoa }) }}>Adicionar pessoa</button>
                  {d.r.proSaude && <Linha titulo="Mensalidade" total>{reais(mensalidadeDoPlano(d.r, hoje))}</Linha>}
                </div>
              </section>
            </>
          )}
        </>
      )
    },
    concluir: (d, hoje) => {
      if (!d.plano.tem) return fim(d)
      if (!lerNascimento(d.plano.mes, d.plano.ano, hoje)) return falha(NASCIMENTO_INVALIDO, 'nascimento')
      const valor = lerValor(d.plano.coparticipacao)
      const limite = valorEm(parametros.coparticipacao, REFERENCIA, SEM_MUDANCAS)
      if (valor === null) return falha(VALOR_INVALIDO, 'coparticipacao')
      if (valor > limite) return falha(`A coparticipação para em ${reais(limite)} por mês. Confira o valor.`, 'coparticipacao')
      return fim(d)
    },
  },

  sindilegis: {
    titulo: () => 'Você contribui para o Sindilegis?',
    descricao: () => {
      const { minimo, maximo } = valorEm(parametros.sindilegis, REFERENCIA, SEM_MUDANCAS)
      return `Estimativa: 0,9% da remuneração líquida, entre ${reais(minimo)} e ${reais(maximo)}.`
    },
    Corpo: ({ d, mudar }) => <SimNao rotulo="Sindilegis" valor={d.r.sindilegis} mudar={(sindilegis) => { mudar(comR(d, { sindilegis })) }} />,
  },

  pensao: {
    titulo: () => 'Você paga pensão alimentícia pela folha?',
    descricao: () => 'O cálculo é uma estimativa. Vale o que a decisão judicial disser.',
    pronta: ({ pensao: p }) => p.tipo === 'nao' || (p.tipo === 'fixa' ? p.valor : p.percentual) !== '',
    Corpo: ({ d, erro, mudar }) => {
      const { tipo, valor, percentual: pct } = d.pensao
      const muda = (x: Partial<Rascunho['pensao']>) => { mudar({ pensao: { ...d.pensao, ...x } }) }
      return (
        <>
          <Opcoes<Rascunho['pensao']['tipo']>
            rotulo="Pensão alimentícia"
            valor={tipo}
            mudar={(t) => { muda({ tipo: t }) }}
            opcoes={[
              { valor: 'nao', rotulo: 'Não' },
              { valor: 'fixa', rotulo: 'Sim, um valor fixo' },
              { valor: 'percentual', rotulo: 'Sim, um percentual', detalhe: 'Da remuneração, menos previdência e imposto' },
            ]}
          />
          {tipo !== 'nao' && (
            <div className={erro ? 'erro' : ''}>
              {tipo === 'fixa'
                ? <Campo key="valor" rotulo="Valor por mês, em reais" valor={valor} invalido={erro !== null} mudar={(v) => { muda({ valor: v }) }} />
                : <Campo key="percentual" rotulo="Percentual" largura="9rem" exemplo="20" valor={pct} invalido={erro !== null} mudar={(v) => { muda({ percentual: v }) }} />}
            </div>
          )}
        </>
      )
    },
    concluir: (d) => {
      const { tipo, valor, percentual: pct } = d.pensao
      if (tipo === 'fixa' && !lerValor(valor)) return falha(VALOR_INVALIDO)
      const lido = lerValor(pct)
      if (tipo === 'percentual' && (!lido || lido > 10_000)) return falha('Escreva um percentual maior que 0 e até 100.')
      return fim(d)
    },
  },

  descontos: {
    titulo: () => 'Há outros descontos fixos na sua folha?',
    descricao: () => 'Copie do contracheque os valores por mês, em reais. Deixe vazio o que não houver.',
    Corpo: (props) => (
      <div className="pilha">
        <CampoEmReais {...props} campo="consignados" rotulo="Empréstimos consignados" />
        {limitadoAoRgps(props.d.r) && <CampoEmReais {...props} campo="legisPrevFacultativa" rotulo="LegisPrev facultativa" dica="O que você paga além da contribuição básica" />}
        <CampoEmReais {...props} campo="associacoes" rotulo="Ascade e outras associações" />
        <CampoEmReais {...props} campo="outrosDescontos" rotulo="Outros" dica="Seguro, previdência privada, plano de saúde privado" />
      </div>
    ),
    concluir: (d) => valoresValidos(d, ['consignados', 'legisPrevFacultativa', 'associacoes', 'outrosDescontos']),
  },

  abono: {
    titulo: () => 'Você recebe abono de permanência?',
    descricao: () => 'É para quem já pode se aposentar e continua trabalhando. Ele devolve o valor do PSSS, mas paga imposto de renda.',
    Corpo: ({ d, mudar }) => <SimNao rotulo="Abono de permanência" valor={d.r.abono} mudar={(abono) => { mudar(comR(d, { abono })) }} />,
  },

  vantagens: {
    titulo: () => 'Você recebe vantagens pessoais antigas?',
    descricao: () => 'São quintos incorporados, anuênio e outras rubricas com “VPNI”, comuns para quem entrou até os anos 1990.',
    Corpo: (props) => <CampoEmReais {...props} campo="vantagensPessoais" rotulo="Soma por mês, em reais" dica="Deixe vazio se não receber." />,
    concluir: (d) => valoresValidos(d, ['vantagensPessoais']),
  },
}

/** Quem corrige o padrão deduzido mantém a data de exercício digitada. */
function comExercicio(d: Rascunho, hoje: Data): Rascunho {
  const data = lerExercicio(d.exercicio, hoje)
  return typeof data === 'string' ? comR(d, { exercicio: data }) : d
}
