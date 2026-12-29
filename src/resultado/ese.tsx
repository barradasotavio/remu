import { percentualDoIndice, reais } from '../comum/formato'
import { useInflacao } from '../comum/inflacao'
import { previdenciaEm, tetoEm } from '../motor/vigencia'
import { Chave, Deslizante, Segmentado } from '../pecas/controles'
import { useLoja } from '../respostas/loja'
import type { Simulacao } from '../respostas/situacao'

export function ESe({ simulacao }: { simulacao: Simulacao }) {
  const { cenario, ano, mudarCenario } = useLoja()
  const { inpc, ipca } = useInflacao()
  const { teto, inflacao } = cenario
  const mudarTeto = (parte: Partial<typeof teto>) => { mudarCenario({ teto: { ...teto, ...parte } }) }
  const mudarInflacao = (parte: Partial<typeof inflacao>) => { mudarCenario({ inflacao: { ...inflacao, ...parte } }) }
  const anoDoTeto = teto.ligado ? Math.max(2027, ano) : 2026
  const anoDoInss = inflacao.inss ? Math.max(2027, ano) : 2026
  return (
    <section aria-labelledby="t-ese">
      <h2 className="tit" id="t-ese">E se…?</h2>
      <div className="grupo">
        <Chave titulo="Reajuste da Câmara sancionado" detalhe="PL 6.339/2026, até 2030" ligada={cenario.pl} mudar={(pl) => { mudarCenario({ pl }) }} />
        <div className="conjunto">
          <Chave titulo="Teto constitucional maior" detalhe={`${reais(tetoEm(`${anoDoTeto}-12-01`, simulacao.cenario))} em ${anoDoTeto}`} ligada={teto.ligado} mudar={(ligado) => { mudarTeto({ ligado }) }} />
          <div className="ajustes">
            <Deslizante rotulo="Por ano" minimo={1} maximo={20} escrever={(n) => `${n}%`} valor={teto.percentual} mudar={(percentual) => { mudarTeto({ percentual }) }} desativado={!teto.ligado} />
            <Segmentado rotulo="Durante" unidade={teto.anos === 1 ? 'ano' : 'anos'} desativado={!teto.ligado} valor={teto.anos} mudar={(anos) => { mudarTeto({ anos }) }} opcoes={[1, 2, 3, 4].map((n) => ({ valor: n, rotulo: String(n) }))} />
          </div>
        </div>
        <Chave titulo="Teto do INSS corrigido" detalhe={`${reais(previdenciaEm(`${anoDoInss}-12-01`, simulacao.cenario).tetoRgps)} em ${anoDoInss} (INPC ${percentualDoIndice(inpc.centesimos)})`} ligada={inflacao.inss} mudar={(inss) => { mudarInflacao({ inss }) }} />
        <Chave titulo="Imposto de renda corrigido" detalhe={`PL 2924/2026 (IPCA ${percentualDoIndice(ipca.centesimos)})`} ligada={inflacao.imposto} mudar={(imposto) => { mudarInflacao({ imposto }) }} />
      </div>
    </section>
  )
}
