import { Botao } from './pecas/botoes'
import { Pagina } from './pecas/pagina'
import { Enunciado } from './pecas/textos'
import { useLoja } from './respostas/loja'

/** Última saída para um erro inesperado. Recomeçar também sai da rota e das respostas, que podem ser a causa. */
export function Falha() {
  const recomecar = () => {
    useLoja.getState().apagar()
    window.location.hash = '#/'
    window.location.reload()
  }
  return (
    <Pagina
      acoes={
        <>
          <Botao tipo="principal" largo aoTocar={() => { window.location.reload() }}>Recarregar</Botao>
          <Botao tipo="texto" largo perigo aoTocar={recomecar}>Recomeçar</Botao>
        </>
      }
    >
      <Enunciado nivel="h1" titulo="Algo deu errado" descricao="Recarregue a página. Se o erro voltar, recomece: isso apaga as respostas." />
    </Pagina>
  )
}
