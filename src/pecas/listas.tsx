import type { ReactNode } from 'react'
import { reais } from '../comum/formato'
import type { Centavos } from '../motor/index'

export function Linha({ titulo, detalhe, total = false, children }: { titulo: string; detalhe?: string | undefined; total?: boolean; children?: ReactNode }) {
  return (
    <div className={total ? 'linha total' : 'linha'}>
      <span className="rot">
        <span>{titulo}</span>
        {detalhe !== undefined && detalhe !== '' && <span className="sec peq">{detalhe}</span>}
      </span>
      {children !== undefined && <span className="val num">{children}</span>}
    </div>
  )
}

export interface Parcela {
  readonly titulo: string
  readonly valor: Centavos
  readonly total?: boolean
}

/** Mostra as parcelas diferentes de zero e os totais. */
export const Parcelas = ({ itens }: { itens: readonly Parcela[] }) =>
  itens
    .filter((p) => p.valor !== 0 || p.total)
    .map((p) => <Linha key={p.titulo} titulo={p.titulo} total={p.total ?? false}>{reais(p.valor)}</Linha>)

export function Secao({ titulo, children, nota }: { titulo: string; children: ReactNode; nota?: string | undefined }) {
  return (
    <section>
      <h3 className="tit">{titulo}</h3>
      <div className="grupo">{children}</div>
      {nota !== undefined && <p className="nota rodape">{nota}</p>}
    </section>
  )
}
