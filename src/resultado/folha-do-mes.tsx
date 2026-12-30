import { dataPorExtenso, mesEAno, nomeDoMes, percentualDoIndice, reais } from '../comum/formato'
import { useInflacao, type Indice } from '../comum/inflacao'
import { lerData, primeiroDia, ultimoDia, type Competencia, type Data } from '../motor/datas'
import { familiaNoMes } from '../motor/familia'
import { padraoEm, type PadraoNaData, PUBLICACAO_SUPOSTA_DO_PL, SEM_MUDANCAS, valorDe, type Centavos, type Codigo, type Folha } from '../motor/index'
import { auxilioAlimentacaoEm, iniciosDe, previdenciaEm, tetoEm } from '../motor/vigencia'
import { parametros, type Fonte } from '../parametros/index'
import { FolhaDeLeitura } from '../pecas/folhas'
import { Grupo, Linha, LinhaDeLink, Secao } from '../pecas/listas'
import { Apoio } from '../pecas/textos'
import { useLoja } from '../respostas/loja'
import { folhaDoMes, semMudancas, temMudanca, type Simulacao } from '../respostas/situacao'
import { diferencaEmReais } from './frases'

const PL_DO_IMPOSTO: Fonte = { tipo: 'norma', texto: 'PL 2924/2026, ainda sem votação', url: 'https://www25.senado.leg.br/web/atividade/materias/-/materia/174472' }

const DEZEMBRO: Competencia = { ano: 2026, mes: 12 }
const fonteDoIbge = (i: Indice, tabela: number): Fonte => ({ tipo: 'norma', texto: `IBGE, até ${mesEAno(i.ate)}`, url: `https://sidra.ibge.gov.br/tabela/${tabela}` })

const quantos = (n: number) => (n === 0 ? 'nenhum' : String(n))

/** Dias do mês que contam a partir da data. A folha usa mês de 30 dias. */
const diasPagos = (d: Data) => Math.max(0, 31 - lerData(d).dia)

/** Datas em que o reajuste da Câmara muda os vencimentos, até o fim do mês. */
const iniciosDoReajuste = ({ cenario }: Simulacao, c: Competencia, tema: 'vencimentos' | 'funcoes' = 'vencimentos'): Data[] =>
  cenario.publicacaoDoPl === null ? [] : iniciosDe(parametros[tema], cenario).filter((d) => d > '2026-12-31' && d <= ultimoDia(c)).sort()

/** O que a pessoa recebe no mês ou no ano, com 13º, férias e ajustes. */
export interface Recebido {
  readonly titulo: string
  readonly doAno: boolean
  readonly hoje: Centavos
  readonly cenario: Centavos
}

/** O valor com e sem o "E se…?" e o que nele surpreende. */
function Comparacao({ simulacao, quando, recebido }: { simulacao: Simulacao; quando: Competencia; recebido: Recebido | undefined }) {
  const folha = folhaDoMes(simulacao, quando)
  const antes = folhaDoMes(semMudancas(simulacao), quando)
  const sem = (parte: Partial<Simulacao['cenario']>) => folhaDoMes({ ...simulacao, cenario: { ...simulacao.cenario, ...parte } }, quando)
  const { hoje, cenario: comMudancas } = recebido ?? { hoje: antes.liquido, cenario: folha.liquido }
  const semTeto = sem({ aumentoDoTeto: null })
  const semInss = sem({ correcaoDoRgps: null })
  const semImposto = sem({ correcaoDoImposto: null })
  const maisAuxilio = valorDe(folha, 'auxilio-alimentacao') - valorDe(antes, 'auxilio-alimentacao')
  const aMais = (codigo: Codigo, outra: Folha) => valorDe(folha, codigo) - valorDe(outra, codigo)
  const maisLegisPrev = aMais('legisprev', semTeto)
  const maisPsss = aMais('psss', semInss)
  const menosLegisPrev = -aMais('legisprev', semInss)
  const menosImposto = -aMais('imposto-de-renda', semImposto)
  const abono = aMais('abono-de-permanencia', semInss) === 0 ? '' : ' O abono de permanência muda no mesmo valor.'
  const noMeio = iniciosDoReajuste(simulacao, quando).find((d) => d > primeiroDia(quando))
  const porques = [
    noMeio !== undefined && `O reajuste vale do dia ${lerData(noMeio).dia} em diante: ${diasPagos(noMeio)} de 30 dias.`,
    valorDe(folha, 'corte-do-teto') > 0 && 'O teto constitucional ainda limita este valor.',
    folha.liquido < semTeto.liquido && maisLegisPrev > 0 && `O teto maior leva mais ${reais(maisLegisPrev)} para o seu LegisPrev.`,
    maisPsss > 0 && `O teto do INSS maior aumenta a previdência (PSSS) em ${reais(maisPsss)}${menosLegisPrev > 0 ? ` e reduz o LegisPrev em ${reais(menosLegisPrev)}` : ''}.${abono}`,
    maisPsss < 0 && `As faixas corrigidas reduzem a previdência (PSSS) em ${reais(-maisPsss)}.${abono}`,
    menosImposto > 0 && `A correção do imposto reduz o desconto em ${reais(menosImposto)}.`,
    maisAuxilio > 0 && `O auxílio-alimentação aumenta ${reais(maisAuxilio)}, sem imposto.`,
  ].filter((x) => x !== false).join(' ')
  return (
    <Secao titulo={recebido ? 'Diferença no que você recebe' : 'Diferença no líquido'} nota={recebido?.doAno || porques === '' ? undefined : porques}>
      <Grupo>
        <Linha titulo="Com as regras de hoje">{reais(hoje)}</Linha>
        <Linha titulo="Com o “E se…?”">{reais(comMudancas)}</Linha>
        <Linha titulo="Diferença" total>{diferencaEmReais(comMudancas - hoje)}</Linha>
      </Grupo>
    </Secao>
  )
}

/** O que muda, o que repete 2026 e de onde vêm os valores. */
export function FolhaDoMes({ simulacao, quando, recebido }: { simulacao: Simulacao; quando: Competencia; recebido?: Recebido }) {
  const { ano } = quando
  const { inpc, ipca } = useInflacao()
  const { cenario: c } = useLoja()
  const { situacao: s, respostas: r } = simulacao
  const muda: [string, string][] = []
  const repete: string[] = []
  const comparar = (nome: string, mudancas: string) => {
    if (mudancas === '') repete.push(nome)
    else muda.push([nome, mudancas])
  }

  const [antes, noComeco, noFim] = [primeiroDia(DEZEMBRO), primeiroDia(quando), ultimoDia(quando)].map((d) => padraoEm(s.progressao, d)) as [PadraoNaData, PadraoNaData, PadraoNaData]
  if (antes.atual !== noFim.atual && antes.proximo) {
    const noMeio = noComeco.atual !== noFim.atual ? noComeco.proximo : null
    muda.push(['Padrão', `De ${antes.atual} para ${noFim.atual}, ${noMeio ? `com progressão no dia ${lerData(noMeio).dia}: ${diasPagos(noMeio)} de 30 dias` : `com progressão em ${nomeDoMes(lerData(antes.proximo).mes)}`}`])
  }
  /** "5%", "5% ao ano" e desde quando, conforme quantos aumentos já valem. */
  const aumentos = (inicios: readonly Data[], primeiro: string) => {
    const [inicio] = inicios
    if (inicio === undefined) return ''
    return `${primeiro} desde ${dataPorExtenso(inicio)}${inicios.length > 1 ? ' e 5% ao ano desde 2028' : ''}`
  }
  comparar('Vencimentos', aumentos(iniciosDoReajuste(simulacao, quando), '5% a mais'))
  comparar('Funções comissionadas', aumentos(iniciosDoReajuste(simulacao, quando, 'funcoes'), 'Novos valores'))
  comparar('Teto constitucional', c.teto.ligado ? `De ${reais(tetoEm('2026-12-01', simulacao.cenario))} para ${reais(tetoEm(`${ano}-12-01`, simulacao.cenario))}, do aumento que você escolheu` : '')
  const [auxilioAntes, auxilioNoMes] = [auxilioAlimentacaoEm('2026-12-01', simulacao.cenario), auxilioAlimentacaoEm(primeiroDia(quando), simulacao.cenario)]
  comparar('Auxílio-alimentação', auxilioAntes === auxilioNoMes ? '' : `De ${reais(auxilioAntes)} para ${reais(auxilioNoMes)}, com o IPCA de ${percentualDoIndice(ipca.centesimos)} a cada março`)
  comparar('Teto do INSS e faixas da previdência', c.inflacao.inss ? `Teto de ${reais(previdenciaEm('2026-12-01', simulacao.cenario).tetoRgps)} para ${reais(previdenciaEm(`${ano}-12-01`, simulacao.cenario).tetoRgps)}, pelo INPC de ${percentualDoIndice(inpc.centesimos)}` : '')
  comparar('Imposto de renda', c.inflacao.imposto ? `Faixas acima da isenta corrigidas pelo IPCA de ${percentualDoIndice(ipca.centesimos)}` : '')

  const [f0, f1] = [familiaNoMes(s, DEZEMBRO, SEM_MUDANCAS), familiaNoMes(s, quando, SEM_MUDANCAS)]
  if (f0.criancasNoPreEscolar > 0) {
    comparar('Auxílio-creche', f0.criancasNoPreEscolar === f1.criancasNoPreEscolar ? '' : `De ${f0.criancasNoPreEscolar} para ${quantos(f1.criancasNoPreEscolar)}, pela idade dos filhos`)
  }
  if (f0.dependentesNoImposto !== f1.dependentesNoImposto) {
    muda.push(['Dependentes no imposto de renda', `De ${quantos(f0.dependentesNoImposto)} para ${quantos(f1.dependentesNoImposto)}, pela idade`])
  }
  if (s.proSaude) comparar('Mensalidade do Pró-Saúde', f0.proSaude === f1.proSaude ? '' : `De ${reais(f0.proSaude)} para ${reais(f1.proSaude)}, pela idade das pessoas`)

  const pl = parametros.vencimentos.find((e) => typeof e.inicio !== 'string')
  const fontes: [string, Fonte | undefined][] = [
    ['Vencimentos', parametros.vencimentos[0]?.fonte],
    ['Reajuste da Câmara', c.pl ? pl?.fonte : undefined],
    ['Funções', r.funcao.nivel > 0 ? parametros.funcoes[0]?.fonte : undefined],
    ['INPC em 12 meses', c.inflacao.inss ? fonteDoIbge(inpc, 1736) : undefined],
    ['IPCA em 12 meses', c.inflacao.imposto || c.inflacao.auxilio ? fonteDoIbge(ipca, 1737) : undefined],
    ['Correção do imposto', c.inflacao.imposto ? PL_DO_IMPOSTO : undefined],
    ['Imposto de renda', parametros.impostoDeRenda[0]?.fonte],
    ['Previdência', parametros.previdencia[0]?.fonte],
    ['Teto constitucional', parametros.teto[0]?.fonte],
    ['Auxílio-alimentação', parametros.auxilioAlimentacao[0]?.fonte],
    ['Auxílio-creche', f0.criancasNoPreEscolar > 0 ? parametros.preEscolar[0]?.fonte : undefined],
    ['Pró-Saúde', s.proSaude ? parametros.proSaude[0]?.fonte : undefined],
    ['Sindilegis', s.sindilegis ? parametros.sindilegis[0]?.fonte : undefined],
  ]
  return (
    <FolhaDeLeitura titulo={`Como calculamos ${recebido?.titulo ?? mesEAno(quando)}`}>
      <Apoio>
        {ano === 2026 ? 'Os valores de 2026 já estão em vigor.' : 'Sem norma nova, valem os valores de 2026.'}
        {ano > 2026 && c.pl && ` O reajuste da Câmara é o PL 6.339/2026, com publicação suposta em ${dataPorExtenso(PUBLICACAO_SUPOSTA_DO_PL)}.`}
        {ano > 2030 && ' Depois de 2030, não supomos novos reajustes dos vencimentos e das funções.'}
      </Apoio>
      {ano > 2026 && (
        <>
          {temMudanca(c) && <Comparacao simulacao={simulacao} quando={quando} recebido={recebido} />}
          <Secao titulo="Muda"><Grupo>{muda.length > 0 ? muda.map(([t, d]) => <Linha key={t} titulo={t} detalhe={d} />) : <Linha titulo="Nada" />}</Grupo></Secao>
          <Secao titulo="Repete 2026"><Grupo>{repete.map((t) => <Linha key={t} titulo={t} />)}</Grupo></Secao>
        </>
      )}
      <Secao titulo="Fontes">
        <Grupo>
          {fontes.map(([tema, fonte]) =>
            fonte?.url === undefined ? null : (
              <LinhaDeLink key={tema} titulo={tema} detalhe={fonte.texto} endereco={fonte.url} />
            ),
          )}
        </Grupo>
      </Secao>
    </FolhaDeLeitura>
  )
}
