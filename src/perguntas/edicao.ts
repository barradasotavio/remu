import { create } from 'zustand'
import { hoje } from '../comum/hoje'
import type { Pergunta, Respostas } from '../respostas/modelo'
import { PERGUNTAS } from '../respostas/modelo'
import type { Conclusao, Erro } from './definicoes'
import { comTextosLidos, criarRascunho, type Passo, type Rascunho } from './rascunho'

/** `inicio`: as três primeiras perguntas. `entrada`: as outras, antes do primeiro resultado. `fila`: as que ficaram sem resposta. `alterar`: só uma. */
export type Modo = 'inicio' | 'entrada' | 'fila' | 'alterar'

export interface Edicao {
  readonly modo: Modo
  readonly passos: readonly Passo[]
  /** Respostas ao abrir, para salvar só o que mudou. */
  readonly base: Respostas
  readonly d: Rascunho
  readonly original: string
  readonly erro: Erro | null
}

interface LojaDaEdicao {
  readonly edicao: Edicao | null
  /** A pessoa pediu para sair das perguntas, e não para voltar uma etapa. */
  readonly saindo: boolean
  abrir: (modo: Modo, passo: Passo, r: Respostas) => void
  mudar: (parte: Partial<Rascunho>) => void
  ir: (passo: Passo, parte?: Partial<Rascunho>) => void
  /** Volta uma etapa dentro da pergunta. */
  voltar: (parte?: Partial<Rascunho>) => void
  /** Mostra o erro ou troca de etapa. Devolve o rascunho quando a pergunta terminou. */
  concluir: (c: Conclusao) => { readonly d: Rascunho; readonly respondidas: readonly Pergunta[] } | null
  /** Dá a resposta por resolvida, salva ou não: sair dela deixa de pedir confirmação. */
  resolver: () => void
  sair: () => void
  ficar: () => void
  fechar: () => void
}

export const ehPergunta = (p: string): p is Pergunta => (PERGUNTAS as readonly string[]).includes(p)

export const useEdicao = create<LojaDaEdicao>()((set, get) => {
  const muda = (f: (e: Edicao) => Partial<Edicao>) => {
    set(({ edicao }) => (edicao ? { edicao: { ...edicao, erro: null, ...f(edicao) } } : {}))
  }
  const junta = (e: Edicao, parte: Partial<Rascunho>) => comTextosLidos({ ...e.d, ...parte }, hoje())
  return {
    edicao: null,
    saindo: false,
    abrir: (modo, passo, r) => {
      const d = criarRascunho(r)
      set({ saindo: false, edicao: { modo, passos: [passo], base: r, d, original: JSON.stringify(d), erro: null } })
    },
    mudar: (parte) => {
      muda((e) => ({ d: junta(e, parte) }))
    },
    ir: (passo, parte = {}) => {
      muda((e) => ({ d: junta(e, parte), passos: [...e.passos, passo] }))
    },
    voltar: (parte = {}) => {
      muda((e) => ({ d: junta(e, parte), passos: e.passos.slice(0, -1) }))
    },
    concluir: (c) => {
      switch (c.tipo) {
        case 'erro':
          muda(() => ({ erro: c.erro }))
          return null
        case 'etapa':
          get().ir(c.passo, c.d)
          return null
        case 'volta':
          muda((e) => ({ d: junta(e, c.d), passos: e.passos.slice(0, e.passos.indexOf('pessoa')) }))
          return null
        case 'fim':
          return { d: c.d, respondidas: [...(get().edicao?.passos ?? []).filter(ehPergunta), ...(c.tambem ?? [])] }
      }
    },
    resolver: () => {
      muda((e) => ({ original: JSON.stringify(e.d) }))
    },
    sair: () => {
      set({ saindo: true })
    },
    ficar: () => {
      set({ saindo: false })
    },
    fechar: () => {
      set({ edicao: null, saindo: false })
    },
  }
})

export const passoAtual = (e: Edicao): Passo => e.passos.at(-1) ?? 'cargo'
export const mudou = (e: Edicao | null): boolean => e !== null && JSON.stringify(e.d) !== e.original

/** Aplica ao estado atual só o que a edição mudou: no desktop, uma folha aberta ao lado pode ter mudado outra resposta. */
export function juntarRespostas(atual: Respostas, base: Respostas, editada: Respostas): Respostas {
  const mudadas = Object.entries(editada).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(base[k as keyof Respostas]))
  return { ...atual, ...(Object.fromEntries(mudadas) as Partial<Respostas>) }
}
