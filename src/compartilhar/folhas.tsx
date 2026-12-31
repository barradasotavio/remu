import { useState } from 'react'
import { Botao } from '../pecas/botoes'
import { Endereco } from '../pecas/controles'
import { FolhaDeLeitura } from '../pecas/folhas'
import { Apoio, Nota } from '../pecas/textos'
import { useLoja } from '../respostas/loja'
import { enderecoCompleto } from './endereco'
import { escreverLink } from './link'

export function FolhaDoLink() {
  const loja = useLoja()
  const [aviso, setAviso] = useState('')
  const endereco = enderecoCompleto(escreverLink(loja))
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(endereco)
      setAviso('Link copiado.')
    } catch {
      setAviso('Não deu para copiar. Selecione o endereço acima.')
    }
  }
  return (
    <FolhaDeLeitura titulo="Compartilhar o cenário">
      <Apoio>Quem abrir o link verá todas as suas respostas. Para continuar depois, guarde o link ou favorite a página.</Apoio>
      <div className="grid gap-5">
        <Endereco rotulo="Endereço do link" endereco={endereco} />
        <Botao tipo="principal" largo aoTocar={() => { void copiar() }}>Copiar link</Botao>
        <Nota status>{aviso}</Nota>
      </div>
    </FolhaDeLeitura>
  )
}
