import { useNavigate, useSearchParams } from 'react-router'
import { useHoje } from '../comum/hoje'
import { Barra } from '../pecas/barra'
import { comecou, useLoja } from '../respostas/loja'
import { lerLink } from './link'
import { PreviaDoLink } from './previa'

/** Página de quem recebeu um link. Não toca nas respostas salvas. */
export function CenarioRecebido() {
  const [parametros] = useSearchParams()
  const navegar = useNavigate()
  const hoje = useHoje()
  const link = lerLink(parametros)
  const ja = comecou(useLoja((s) => s.respostas))
  return (
    <>
      <Barra inicio={<span className="meio">Simulador</span>} />
      <div className="inicio">
        <main className="pergunta">
          <div className="cab">
            <h1>{link ? 'Compartilharam este cenário com você' : 'Este link não funciona'}</h1>
            <p className="sec">{link ? 'É uma estimativa do salário de servidor efetivo da Câmara dos Deputados.' : 'Ele pode ter sido cortado ao copiar. Peça o link de novo.'}</p>
          </div>
          {link && <div><PreviaDoLink link={link} hoje={hoje} /></div>}
        </main>
        <div className="pes">
          <button type="button" className="bt pri largo" onClick={() => { void navegar('/') }}>{ja ? 'Ver a minha simulação' : 'Fazer a minha simulação'}</button>
        </div>
      </div>
    </>
  )
}
