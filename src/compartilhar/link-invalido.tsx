import { useNavigate } from 'react-router'
import { Botao } from '../pecas/botoes'
import { Pagina } from '../pecas/pagina'
import { Destacado, Enunciado } from '../pecas/textos'

export function LinkInvalido() {
  const navegar = useNavigate()
  return (
    <Pagina barra={{ inicio: <Destacado>Simulador</Destacado> }} acoes={<Botao tipo="principal" largo aoTocar={() => { void navegar('/') }}>Abrir o simulador</Botao>}>
      <Enunciado nivel="h1" titulo="Este link não funciona" descricao="Ele pode ter sido cortado ao copiar." />
    </Pagina>
  )
}
