import { useRef, useState } from 'react'
import { useHoje } from '../comum/hoje'
import { Confirmar, FolhaDeLeitura } from '../pecas/folhas'
import { useLoja } from '../respostas/loja'
import type { Dados } from '../respostas/modelo'
import { escreverArquivo, lerArquivo } from './arquivo'
import { escreverLink, lerLink } from './link'
import { PreviaDoLink } from './previa'

export function FolhaDoLink() {
  const hoje = useHoje()
  const loja = useLoja()
  const [aviso, setAviso] = useState('')
  const texto = escreverLink(loja, hoje)
  const link = lerLink(new URLSearchParams(texto))
  const endereco = `${window.location.origin}${window.location.pathname}#/cenario?${texto}`
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(endereco)
      setAviso('Link copiado.')
    } catch {
      setAviso('Não deu para copiar. Selecione o endereço abaixo.')
    }
  }
  return (
    <FolhaDeLeitura titulo="Compartilhar o cenário">
      <p className="sec">Quem receber o link vê isto e nada mais. O líquido pode ser diferente do seu.</p>
      {link && <div><PreviaDoLink link={link} hoje={hoje} /></div>}
      <button type="button" className="bt pri largo" onClick={() => { void copiar() }}>Copiar link</button>
      <p className="peq" role="status">{aviso}</p>
      <p className="nota break-all select-all">{endereco}</p>
    </FolhaDeLeitura>
  )
}

export function FolhaDosDados({ depois }: { depois: () => void }) {
  const loja = useLoja()
  const escolha = useRef<HTMLInputElement>(null)
  const [erro, setErro] = useState('')
  const [lido, setLido] = useState<Dados | null>(null)
  const exportar = () => {
    const url = URL.createObjectURL(new Blob([escreverArquivo(loja)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'remu.json'
    a.click()
    setTimeout(() => { URL.revokeObjectURL(url) }, 1000)
  }
  const importar = async (arquivo: File | undefined) => {
    if (!arquivo) return
    const dados = arquivo.size > 1_000_000 ? null : lerArquivo(await arquivo.text())
    setErro(dados ? '' : 'Este arquivo não é uma exportação deste simulador.')
    setLido(dados)
  }
  return (
    <FolhaDeLeitura titulo="Levar para outro aparelho">
      <p className="sec">Suas respostas ficam só neste navegador. Exporte um arquivo e importe-o no outro aparelho.</p>
      <div className="grupo">
        <button type="button" className="linha toca acao" onClick={exportar}>Exportar respostas</button>
        <button type="button" className="linha toca acao" onClick={() => { escolha.current?.click() }}>Importar respostas</button>
      </div>
      <p className="nota rodape">O arquivo tem tudo o que você respondeu, inclusive família e descontos. Guarde-o como guarda um contracheque.</p>
      <input
        ref={escolha}
        className="hidden"
        type="file"
        accept="application/json,.json"
        aria-label="Arquivo exportado"
        onChange={(e) => {
          void importar(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      <div role="alert">{erro !== '' && <p className="msg">{erro}</p>}</div>
      <Confirmar
        pedido={lido && {
          titulo: 'Trocar as respostas atuais?',
          texto: 'As respostas deste navegador serão substituídas pelas do arquivo.',
          acao: 'Trocar respostas',
          cancelar: 'Cancelar',
          confirmar: () => {
            loja.substituir(lido)
            setLido(null)
            depois()
          },
        }}
        fechar={() => { setLido(null) }}
      />
    </FolhaDeLeitura>
  )
}
