import { CaretRightIcon, CheckIcon } from '@phosphor-icons/react'
import type { ComponentType } from 'react'
import { escreverMes, lerDiaDigitado, lerMesDigitado } from '../comum/digitada'
import { lerValor, maiuscula, mesEAno, percentual, reais } from '../comum/formato'
import { criarData, diasNoMes, lerData, somarAnos, ultimoDia, type Data } from '../motor/datas'
import { mensalidade, podeNoImposto, podeNoPreEscolar, padraoEm, padraoPeloExercicio, SEM_MUDANCAS, type NivelFuncao } from '../motor/index'
import { remuneracaoNoDia, valorDaFuncao } from '../motor/remuneracao'
import { valorEm } from '../motor/vigencia'
import { parametros, type Titulo } from '../parametros/index'
import { Chave, LinhaDeCampo, LinhaDeControle, Menu, Opcoes, SimNao } from '../pecas/controles'
import { CampoDeData } from '../pecas/data'
import { Linha } from '../pecas/listas'
import { LIMITE_DA_FAMILIA, type Pergunta, type Pessoa, type Respostas } from '../respostas/modelo'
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
  /** Conclui a pessoa e volta à lista de onde ela foi aberta. */
  | { readonly tipo: 'volta'; readonly d: Rascunho }
  | { readonly tipo: 'fim'; readonly d: Rascunho; readonly tambem?: readonly Pergunta[] }

interface PropsCorpo {
  /** Respostas de quando a pergunta foi aberta. */
  readonly base: Respostas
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
  readonly descricao?: (d: Rascunho, hoje: Data) => string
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

const VALOR_INVALIDO = 'Escreva o valor só com números, como 1.250,00.'
const NASCIMENTO_INVALIDO = 'Escreva mês e ano, como 07/1985. A data não pode ser futura.'

export function lerExercicio(texto: string, hoje: Data): Data | Erro {
  const c = lerDiaDigitado(texto)
  if (!c) return { texto: 'Escreva dia, mês e ano, como 27/05/2019.' }
  if (c.ano < 1970) return { texto: 'Use um ano a partir de 1970.' }
  if (c.dia < 1 || c.dia > diasNoMes(c)) return { texto: `${maiuscula(mesEAno(c))} tem ${diasNoMes(c)} dias. Confira o dia.` }
  const data = criarData(c.ano, c.mes, c.dia)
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
  d.r.funcao.nivel === 3 ? 'fc3' : d.outraFuncao ? 'outra' : d.r.funcao.nivel > 0 ? 'fc-atual' : (d.r.consultoria ?? 'na-camara')

const novaPessoa: RascunhoDePessoa = {
  indice: null, parentesco: null, nascimento: '', estuda: false, invalidez: false, dependeFinanceiramente: false,
  preEscolar: true, impostoDeRenda: false, proSaude: true,
}
function pessoaPronta(x: RascunhoDePessoa, nascimento: Pessoa['nascimento']): Pessoa | null {
  const { parentesco, estuda, invalidez, dependeFinanceiramente, preEscolar, impostoDeRenda, proSaude } = x
  return parentesco && { parentesco, nascimento, estuda, invalidez, dependeFinanceiramente, preEscolar, impostoDeRenda, proSaude }
}
const pessoaDoRascunho = ({ pessoa: x }: Rascunho, hoje: Data) => {
  const nascimento = x && lerNascimento(x.nascimento, hoje)
  return nascimento ? pessoaPronta(x, nascimento) : null
}
const PODE_DEPENDER: readonly Pessoa['parentesco'][] = ['filho', 'conjuge', 'pais', 'irmao-invalido']
const editar = (p: Pessoa, indice: number): RascunhoDePessoa => {
  const { nascimento, ...resto } = p
  return { ...resto, indice, nascimento: escreverMes(nascimento) }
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

const Nascimento = ({ anoProvavel, ...p }: { rotulo: string; valor: string; mudar: (texto: string) => void; hoje: Data; anoProvavel?: number; invalido: boolean; desativado?: boolean }) => (
  <CampoDeData {...p} emLinha dica="Mês e ano" precisao="mes" de="1900-01-01" ate={p.hoje} anoProvavel={anoProvavel ?? lerData(p.hoje).ano} />
)

const CampoEmReais = ({ campo, rotulo, dica, d, erro, mudar }: PropsCorpo & { campo: CampoDeValor; rotulo: string; dica?: string }) => (
  <LinhaDeCampo rotulo={rotulo} dica={dica} valor={d.valores[campo]} invalido={erro !== null && lerValor(d.valores[campo]) === null} mudar={(v) => { mudar({ valores: { ...d.valores, [campo]: v } }) }} />
)
const valoresValidos = (d: Rascunho, campos: readonly CampoDeValor[]): Conclusao =>
  campos.some((c) => lerValor(d.valores[c]) === null) ? falha(VALOR_INVALIDO) : fim(d)

export const DEFINICOES: Readonly<Record<Passo, Definicao>> = {
  cargo: {
    titulo: () => 'Qual é o seu cargo?',
    descricao: () => 'Uma estimativa do salário líquido. Suas respostas ficam só no endereço desta página.',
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
    descricao: () => 'O primeiro dia de trabalho, não o da posse.',
    pronta: ({ exercicio }) => exercicio !== '',
    Corpo: ({ d, hoje, erro, mudar }) => (
      <CampoDeData rotulo="Dia, mês e ano" precisao="dia" de="1970-01-01" ate={hoje} valor={d.exercicio} invalido={erro !== null} mudar={(exercicio) => { mudar({ exercicio }) }} />
    ),
    concluir: (d, hoje) => {
      const data = lerExercicio(d.exercicio, hoje)
      return typeof data === 'string' ? { tipo: 'etapa', d, passo: 'confirma' } : { tipo: 'erro', erro: data }
    },
    outro: { rotulo: 'Informar o padrão', concluir: (d) => ({ tipo: 'etapa', d, passo: 'padrao' }), visivel: (d) => d.r.exercicio === null },
  },

  confirma: {
    titulo: (d, hoje) => `Você está no padrão ${padraoEm(padraoPeloExercicio(exercicioLido(d, hoje)), hoje).atual}?`,
    descricao: () => 'A regra é um padrão a cada 12 meses.',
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
          <p className="nota rodape">Suspensão e algumas licenças reiniciam a contagem.</p>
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
          <div key={classe} role="group" aria-label={classe}>
            <p className="classe" aria-hidden>{classe}</p>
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
    pronta: ({ desde }) => desde !== '',
    Corpo: ({ d, hoje, erro, mudar }) => {
      const { ano, mes } = lerData(hoje)
      return <CampoDeData rotulo="Mês e ano" precisao="mes" de={criarData(ano - 1, mes, 1)} ate={hoje} valor={d.desde} invalido={erro !== null} mudar={(desde) => { mudar({ desde }) }} />
    },
    concluir: (d, hoje) => {
      const c = lerMesDigitado(d.desde)
      if (!c) return falha('Escreva mês e ano, como 03/2026.')
      const padrao = padraoDoRascunho(d, hoje)
      const desde = lerDesde(padrao, c.mes, c.ano, hoje)
      return typeof desde === 'string' ? fim(comR(comExercicio(d, hoje), { progressao: { padrao, desde } })) : { tipo: 'erro', erro: desde }
    },
    outro: {
      rotulo: 'Não sei',
      concluir: (d, hoje) => fim(comR(comExercicio(d, hoje), { progressao: { padrao: padraoDoRascunho(d, hoje), desde: null } })),
    },
  },

  consultoria: {
    titulo: () => 'Você é da Consultoria Legislativa?',
    Corpo: ({ d, base, hoje, funcaoSuposta, mudar }) => {
      const { r } = d
      const deAntes = { funcao: base.funcao, mesesNaFuncaoEm2026: base.mesesNaFuncaoEm2026 }
      const comNivel = (nivel: NivelFuncao) => ({ nivel, inicio: null })
      const acrescimo = remuneracaoNoDia(situacaoDe({ ...r, cargo: 'analista', consultoria: 'na-camara', funcao: comNivel(0) }, hoje), REFERENCIA, SEM_MUDANCAS).galConsultor
      const { nivel } = base.funcao
      return (
        <Opcoes
          rotulo="Consultoria Legislativa"
          valor={r.consultoria === null ? 'nao' : situacaoNaConsultoria(d)}
          mudar={(v) => {
            if (v === 'fc-atual') {
              mudar({ ...comR(d, { ...deAntes, consultoria: 'na-camara' }), outraFuncao: false })
              return
            }
            // Só vale guardar a função que a pessoa respondeu por si, e não a que veio da Consultoria.
            const funcao = v === 'nao' && !funcaoSuposta && base.consultoria === null ? deAntes : { funcao: comNivel(v === 'fc3' ? 3 : 0), mesesNaFuncaoEm2026: null }
            mudar({ ...comR(d, { ...funcao, consultoria: v === 'nao' ? null : v === 'cargo-em-comissao' || v === 'outro-orgao' ? v : 'na-camara' }), outraFuncao: v === 'outra' })
          }}
          opcoes={[
            { valor: 'nao', rotulo: 'Não' },
            { valor: 'fc3', rotulo: 'Sim, com a função FC-3', detalhe: reais(valorDaFuncao(3, REFERENCIA, SEM_MUDANCAS)) },
            nivel !== 0 && nivel !== 3
              ? { valor: 'fc-atual', rotulo: `Sim, com a função FC-${nivel}` }
              : { valor: 'outra', rotulo: 'Sim, com outra função' },
            { valor: 'na-camara', rotulo: 'Sim, sem função', detalhe: `Acréscimo de ${reais(acrescimo)}` },
            { valor: 'cargo-em-comissao', rotulo: 'Sim, em cargo em comissão' },
            { valor: 'outro-orgao', rotulo: 'Sim, em outro órgão' },
          ]}
        />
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
    Corpo: ({ d, mudar }) => (
      <Opcoes
        rotulo="Função comissionada"
        valor={d.r.funcao.nivel}
        mudar={(nivel) => { mudar(comR(d, { funcao: { nivel, inicio: null }, mesesNaFuncaoEm2026: null })) }}
        opcoes={([0, 1, 2, 3, 4, 5, 6] as const).map((n) =>
          n === 0 ? { valor: n, rotulo: 'Nenhuma' } : { valor: n, rotulo: `FC-${n}`, valorAoLado: reais(valorDaFuncao(n, REFERENCIA, SEM_MUDANCAS)) },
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
                <span className="caixinha"><CheckIcon weight="bold" aria-hidden /></span>
                <span className="rot"><span>{nome}</span></span>
                <span className="sec num">{percentual(milesimosDo(titulo))}</span>
              </label>
            ))}
          </fieldset>
          <p className="nota rodape" role="status">
            {soma > LIMITE_DE_TITULOS
              ? `Os títulos somam ${percentual(soma)}, mas o adicional para em ${percentual(LIMITE_DE_TITULOS)}.`
              : `Adicional de ${percentual(soma)}, de um limite de ${percentual(LIMITE_DE_TITULOS)}.`}
          </p>
          <p className="nota rodape">Certificações e treinamentos ainda não contam.</p>
        </div>
      )
    },
  },

  regime: {
    titulo: () => 'Sua previdência é limitada ao teto do INSS?',
    descricao: (d) => (d.r.exercicio === null ? '' : 'Quem entrou desde maio de 2013 costuma ter o limite.'),
    Corpo: ({ d, mudar }) => (
      <SimNao
        rotulo="Previdência limitada ao teto do INSS"
        valor={limitadoAoRgps(d.r)}
        mudar={(v) => { mudar(comR(d, { limitadoAoRgps: v })) }}
        sim="No contracheque, “PSSS - TETO RGPS”"
      />
    ),
    concluir: (d) => fim(comR(d, { limitadoAoRgps: limitadoAoRgps(d.r) })),
  },

  legisprev: {
    titulo: () => 'Quanto você contribui para o LegisPrev?',
    descricao: () => 'O percentual vale sobre o que passa do teto do INSS.',
    Corpo: ({ d, mudar }) => {
      const { legisPrev, funcao } = d.r
      const ativa = funcao.nivel > 0 && legisPrev.milesimos > 0
      return (
        <>
          <Opcoes
            rotulo="Contribuição para o LegisPrev"
            valor={legisPrev.milesimos}
            mudar={(milesimos) => { mudar(comR(d, { legisPrev: { ...legisPrev, milesimos } })) }}
            opcoes={([0, 75, 80, 85] as const).map((n) => ({ valor: n, rotulo: n === 0 ? 'Não participo' : percentual(n) }))}
          />
          <div className="grupo">
            <Chave
              titulo={funcao.nivel > 0 ? `Incluir a FC-${funcao.nivel} na base` : 'Incluir a função na base'}
              desativada={!ativa}
              ligada={ativa && legisPrev.comFuncao}
              mudar={(comFuncao) => { mudar(comR(d, { legisPrev: { ...legisPrev, comFuncao } })) }}
            />
          </div>
        </>
      )
    },
  },

  'pro-saude': {
    titulo: () => 'Você tem o Pró-Saúde?',
    pronta: ({ plano: p }) => !p.tem || p.nascimento !== '',
    Corpo: ({ d, hoje, erro, mudar }) => {
      const muda = (x: Partial<Rascunho['plano']>) => { mudar({ plano: { ...d.plano, ...x } }) }
      const { tem } = d.plano
      const daFamilia = d.r.familia.filter((p) => p.proSaude && mensalidade(p, lerData(hoje), SEM_MUDANCAS) > 0).length
      return (
        <>
          <SimNao rotulo="Pró-Saúde" valor={tem} mudar={(v) => { muda({ tem: v }) }} />
          <div className="grupo">
            <Nascimento rotulo="Seu nascimento" hoje={hoje} anoProvavel={1985} desativado={!tem} valor={d.plano.nascimento} invalido={erro?.campo === 'nascimento'} mudar={(nascimento) => { muda({ nascimento }) }} />
            <LinhaDeCampo rotulo="Coparticipação" dica="Média por mês" desativado={!tem} valor={d.plano.coparticipacao} invalido={erro?.campo === 'coparticipacao'} mudar={(coparticipacao) => { muda({ coparticipacao }) }} />
            <Linha titulo="Mensalidade" detalhe={daFamilia === 0 ? undefined : `Com ${daFamilia === 1 ? '1 pessoa' : `${daFamilia} pessoas`} da família`}>{d.r.proSaude ? reais(mensalidadeDoPlano(d.r, hoje)) : '–'}</Linha>
          </div>
        </>
      )
    },
    concluir: (d, hoje) => {
      if (!d.plano.tem) return fim(d)
      if (!lerNascimento(d.plano.nascimento, hoje)) return falha(NASCIMENTO_INVALIDO, 'nascimento')
      const valor = lerValor(d.plano.coparticipacao)
      const limite = valorEm(parametros.coparticipacao, REFERENCIA, SEM_MUDANCAS)
      if (valor === null) return falha(VALOR_INVALIDO, 'coparticipacao')
      if (valor > limite) return falha(`A coparticipação para em ${reais(limite)} por mês. Confira o valor.`, 'coparticipacao')
      return fim(d)
    },
  },

  familia: {
    titulo: () => 'Quem faz parte da sua família?',
    descricao: (d) => (d.r.proSaude ? 'Para creche, imposto de renda e plano de saúde.' : 'Para creche e imposto de renda.'),
    Corpo: ({ d, hoje, mudar, ir }) => (
      <>
        <div className="grupo">
          {d.r.familia.map((p, i) => (
            <button key={i} type="button" className="linha toca" onClick={() => { ir('pessoa', { pessoa: editar(p, i) }) }}>
              <span className="rot"><span>{pessoaComIdade(p, hoje)}</span><span className="sec peq">{efeitos(p, d.r, hoje)}</span></span>
              <CaretRightIcon className="icone sec" weight="bold" aria-hidden />
            </button>
          ))}
          <button type="button" className="linha toca acao" disabled={d.r.familia.length >= LIMITE_DA_FAMILIA} onClick={() => { ir('pessoa', { pessoa: novaPessoa }) }}>Adicionar pessoa</button>
        </div>
        {d.r.familia.some((p) => p.preEscolar && podeNoPreEscolar(p, lerData(hoje))) && (
          <div className="grupo">
            <LinhaDeControle titulo="Estado da creche">
              <Menu rotulo="Estado da creche" opcoes={SIGLAS.map((valor) => ({ valor, rotulo: UFS[valor] }))} valor={d.r.uf} mudar={(uf) => { mudar(comR(d, { uf })) }} />
            </LinhaDeControle>
          </div>
        )}
      </>
    ),
  },

  pessoa: {
    titulo: (d) => (d.pessoa?.indice == null ? 'Quem você quer adicionar?' : 'Alterar pessoa'),
    pronta: ({ pessoa: p }) => p !== null && p.parentesco !== null && p.nascimento !== '',
    Corpo: ({ d, hoje, erro, mudar, voltar }) => {
      const x = d.pessoa ?? novaPessoa
      const muda = (parte: Partial<RascunhoDePessoa>) => { mudar({ pessoa: { ...x, ...parte } }) }
      return (
        <>
          <Opcoes
            rotulo="Parentesco"
            valor={x.parentesco}
            mudar={(parentesco) => {
              muda({ parentesco, impostoDeRenda: parentesco === 'filho', preEscolar: true, proSaude: parentesco !== 'pais', dependeFinanceiramente: false, estuda: false, invalidez: false })
            }}
            opcoes={(Object.keys(PARENTESCOS) as Pessoa['parentesco'][]).filter((p) => p !== 'ex-conjuge' || d.r.proSaude !== null || x.parentesco === p).map((valor) => ({ valor, rotulo: PARENTESCOS[valor] }))}
          />
          <div className="grupo"><Nascimento rotulo="Nascimento" hoje={hoje} valor={x.nascimento} invalido={erro !== null} mudar={(nascimento) => { muda({ nascimento }) }} /></div>
          {x.indice !== null && (
            <button type="button" className="bt apagar largo" onClick={() => { voltar({ ...comR(d, { familia: d.r.familia.filter((_, i) => i !== x.indice) }), pessoa: null }) }}>Remover pessoa</button>
          )}
        </>
      )
    },
    concluir: (d, hoje) => (d.pessoa && lerNascimento(d.pessoa.nascimento, hoje) ? { tipo: 'etapa', d, passo: 'efeitos' } : falha(NASCIMENTO_INVALIDO)),
  },

  efeitos: {
    titulo: () => 'O que vale para essa pessoa?',
    descricao: (d, hoje) => {
      const p = pessoaDoRascunho(d, hoje)
      return p ? pessoaComIdade(p, hoje) : ''
    },
    Corpo: ({ d, hoje, mudar }) => {
      const x = d.pessoa ?? novaPessoa
      const p = pessoaDoRascunho(d, hoje)
      if (!p) return null
      const muda = (parte: Partial<RascunhoDePessoa>) => { mudar({ pessoa: { ...x, ...parte } }) }
      const c = lerData(hoje)
      const preco = mensalidade(p, c, SEM_MUDANCAS)
      return (
        <div className="grupo">
          {podeNoPreEscolar(p, c) && <Chave titulo="Recebo auxílio-creche" detalhe="Só um dos pais recebe" ligada={x.preEscolar} mudar={(preEscolar) => { muda({ preEscolar }) }} />}
          {p.parentesco === 'filho' && 2030 - p.nascimento.ano >= 21 && (
            <>
              <Chave titulo={c.ano - p.nascimento.ano >= 21 ? 'Faz faculdade ou curso técnico' : 'Vai estudar depois dos 21 anos'} detalhe="Dependente até os 24 anos" ligada={x.estuda} mudar={(estuda) => { muda({ estuda }) }} />
              <Chave titulo="Tem invalidez" detalhe="Dependente sem limite de idade" ligada={x.invalidez} mudar={(invalidez) => { muda({ invalidez }) }} />
            </>
          )}
          {p.parentesco === 'pais' && d.r.proSaude && <Chave titulo="Depende financeiramente de mim" ligada={x.dependeFinanceiramente} mudar={(dependeFinanceiramente) => { muda({ dependeFinanceiramente }) }} />}
          {PODE_DEPENDER.includes(p.parentesco) && (
            <Chave titulo="Dependente no imposto de renda" detalhe={podeNoImposto(p, c) ? 'Declarado na folha' : 'Fora do limite de idade'} desativada={!podeNoImposto(p, c)} ligada={podeNoImposto(p, c) && x.impostoDeRenda} mudar={(impostoDeRenda) => { muda({ impostoDeRenda }) }} />
          )}
          {d.r.proSaude && <Chave titulo="No meu Pró-Saúde" detalhe={preco > 0 ? `${reais(preco)} por mês` : 'Sem direito a partir dos 33 anos'} ligada={x.proSaude} mudar={(proSaude) => { muda({ proSaude }) }} />}
          {!d.r.proSaude && !PODE_DEPENDER.includes(p.parentesco) && <Linha titulo="Sem efeito na folha" />}
        </div>
      )
    },
    concluir: (d, hoje) => {
      const x = d.pessoa
      const p = pessoaDoRascunho(d, hoje)
      if (!x || !p) return falha(NASCIMENTO_INVALIDO)
      const familia = x.indice === null ? [...d.r.familia, p] : d.r.familia.map((y, i) => (i === x.indice ? p : y))
      return { tipo: 'volta', d: { ...comR(d, { familia }), pessoa: null } }
    },
  },

  sindilegis: {
    titulo: () => 'Você contribui para o Sindilegis?',
    descricao: () => {
      const { minimo, maximo } = valorEm(parametros.sindilegis, REFERENCIA, SEM_MUDANCAS)
      return `Estimativa entre ${reais(minimo)} e ${reais(maximo)} por mês.`
    },
    Corpo: ({ d, mudar }) => <SimNao rotulo="Sindilegis" valor={d.r.sindilegis} mudar={(sindilegis) => { mudar(comR(d, { sindilegis })) }} />,
  },

  pensao: {
    titulo: () => 'Você paga pensão alimentícia pela folha?',
    descricao: () => 'É uma estimativa: vale a decisão judicial.',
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
              { valor: 'percentual', rotulo: 'Sim, um percentual', detalhe: 'Depois da previdência e do imposto' },
            ]}
          />
          <div className="grupo">
            <LinhaDeCampo rotulo="Valor por mês" desativado={tipo !== 'fixa'} valor={valor} invalido={erro !== null && tipo === 'fixa'} mudar={(v) => { muda({ valor: v }) }} />
            <LinhaDeCampo rotulo="Percentual" unidade="%" exemplo="20" desativado={tipo !== 'percentual'} valor={pct} invalido={erro !== null && tipo === 'percentual'} mudar={(v) => { muda({ percentual: v }) }} />
          </div>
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
    descricao: () => 'Valores por mês, como no contracheque.',
    Corpo: (props) => (
      <div className="grupo">
        <CampoEmReais {...props} campo="consignados" rotulo="Empréstimos consignados" />
        {limitadoAoRgps(props.d.r) && <CampoEmReais {...props} campo="legisPrevFacultativa" rotulo="LegisPrev facultativa" dica="Além da básica" />}
        <CampoEmReais {...props} campo="associacoes" rotulo="Ascade e outras associações" />
        <CampoEmReais {...props} campo="outrosDescontos" rotulo="Outros" dica="Seguros e planos privados" />
      </div>
    ),
    concluir: (d) => valoresValidos(d, ['consignados', 'legisPrevFacultativa', 'associacoes', 'outrosDescontos']),
  },

  abono: {
    titulo: () => 'Você recebe abono de permanência?',
    descricao: () => 'Para quem já pode se aposentar e continua trabalhando.',
    Corpo: ({ d, mudar }) => <SimNao rotulo="Abono de permanência" valor={d.r.abono} mudar={(abono) => { mudar(comR(d, { abono })) }} />,
  },

  vantagens: {
    titulo: () => 'Você recebe vantagens pessoais antigas?',
    descricao: () => 'Quintos, anuênio e rubricas com “VPNI”.',
    Corpo: (props) => <div className="grupo"><CampoEmReais {...props} campo="vantagensPessoais" rotulo="Soma por mês" /></div>,
    concluir: (d) => valoresValidos(d, ['vantagensPessoais']),
  },
}

/** Quem corrige o padrão deduzido mantém a data de exercício digitada. */
function comExercicio(d: Rascunho, hoje: Data): Rascunho {
  const data = lerExercicio(d.exercicio, hoje)
  return typeof data === 'string' ? comR(d, { exercicio: data }) : d
}
