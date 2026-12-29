import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createHashRouter, Navigate } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { CenarioRecebido } from './compartilhar/recebido'
import './estilo.css'
import { Falha } from './falha'
import { Inicio } from './perguntas/inicio'
import { Resultado } from './resultado/resultado'

const rotas = createHashRouter([
  {
    errorElement: <Falha />,
    children: [
      { path: '/', element: <Inicio /> },
      { path: '/resultado/*', element: <Resultado /> },
      { path: '/cenario', element: <CenarioRecebido /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])

const raiz = document.getElementById('app')
if (raiz) createRoot(raiz).render(<StrictMode><RouterProvider router={rotas} /></StrictMode>)
