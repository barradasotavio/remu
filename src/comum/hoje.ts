import { useState } from 'react'
import { criarData, type Data } from '../motor/datas'

/** Data local do aparelho. */
export function hoje(): Data {
  const d = new Date()
  return criarData(d.getFullYear(), d.getMonth() + 1, d.getDate())
}

/** A data não muda enquanto a tela está aberta. */
export const useHoje = (): Data => useState(hoje)[0]
