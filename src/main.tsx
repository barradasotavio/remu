import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createHashRouter, Navigate } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { abrirEndereco, espelharNoEndereco } from './compartilhar/endereco'
import { LinkInvalido } from './compartilhar/link-invalido'
import { buscarInflacao } from './comum/inflacao'
import { acompanharTela } from './comum/tela'
import './estilo.css'
import { Falha } from './falha'
import { mudou, useEdicao } from './perguntas/edicao'
import { Inicio } from './perguntas/inicio'
import { Resultado } from './resultado/resultado'

// Um endereço digitado na mesma aba cria uma entrada sem a posição que o React Router usa para bloquear o voltar.
let posicao = 0
window.addEventListener('popstate', () => {
  const estado = window.history.state as { idx?: number } | null
  if (typeof estado?.idx === 'number') return
  window.history.replaceState({ ...estado, key: crypto.randomUUID().slice(0, 8), idx: posicao + 1 }, '')
  abrirEndereco(false)
})
abrirEndereco(true)
acompanharTela()
void buscarInflacao()

const rotas = createHashRouter([
  {
    errorElement: <Falha />,
    children: [
      { path: '/', element: <Inicio /> },
      { path: '/resultado/*', element: <Resultado /> },
      { path: '/cenario', element: <LinkInvalido /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])

const anotar = () => { posicao = (window.history.state as { idx?: number } | null)?.idx ?? posicao }
anotar()
rotas.subscribe(anotar)
espelharNoEndereco((escrever) => { rotas.subscribe(escrever) })

// A primeira versão do site guardava as respostas aqui.
try {
  window.localStorage.removeItem('remu')
} catch {
  // Com o armazenamento bloqueado, não há o que apagar.
}
window.addEventListener('beforeunload', (e) => { if (mudou(useEdicao.getState().edicao)) e.preventDefault() })

const raiz = document.getElementById('app')
if (raiz) createRoot(raiz).render(<StrictMode><RouterProvider router={rotas} /></StrictMode>)
