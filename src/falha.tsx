import { useLoja } from './respostas/loja'

/** Última saída para um erro inesperado. Recomeçar também sai da rota e das respostas, que podem ser a causa. */
export function Falha() {
  const recomecar = () => {
    useLoja.getState().apagar()
    window.location.hash = '#/'
    window.location.reload()
  }
  return (
    <div className="inicio">
      <main className="pergunta">
        <div className="cab">
          <h1>Algo deu errado</h1>
          <p className="sec">Recarregue a página. Se o erro voltar, recomece: isso apaga as respostas.</p>
        </div>
      </main>
      <div className="pes">
        <button type="button" className="bt pri largo" onClick={() => { window.location.reload() }}>Recarregar</button>
        <button type="button" className="bt txt largo apagar" onClick={recomecar}>Recomeçar</button>
      </div>
    </div>
  )
}
