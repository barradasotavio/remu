import { useState } from 'react'
import { FolhaDeLeitura } from '../pecas/folhas'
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
      <p className="sec">Quem abrir o link verá todas as suas respostas. Para continuar depois, guarde o link ou favorite a página.</p>
      <div className="pilha">
        <input className="entrada endereco" readOnly aria-label="Endereço do link" value={endereco} onFocus={(e) => { e.target.select() }} />
        <button type="button" className="bt pri largo" onClick={() => { void copiar() }}>Copiar link</button>
        <p className="nota" role="status">{aviso}</p>
      </div>
    </FolhaDeLeitura>
  )
}
