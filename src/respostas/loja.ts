import * as v from 'valibot'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CENARIO_VAZIO, esquemaDados, FILA, RESPOSTAS_VAZIAS, type Ano, type Dados, type EscolhasDoCenario, type Pergunta, type Respostas } from './modelo'
import { temMudanca } from './situacao'

const DADOS_VAZIOS: Dados = { respostas: RESPOSTAS_VAZIAS, fila: [...FILA], cenario: CENARIO_VAZIO, ano: 2026 }

interface Loja extends Dados {
  /** Troca as respostas e tira da fila as perguntas respondidas. */
  responder: (respostas: Respostas, respondidas?: readonly Pergunta[]) => void
  /** Manda a pergunta para o fim da fila. */
  adiar: (pergunta: Pergunta) => void
  mudarCenario: (mudanca: Partial<EscolhasDoCenario>) => void
  verAno: (ano: Ano) => void
  substituir: (dados: Dados) => void
  apagar: () => void
}

export const dadosDe = ({ respostas, fila, cenario, ano }: Dados): Dados => ({ respostas, fila, cenario, ano })

export const useLoja = create<Loja>()(
  persist<Loja, [], [], Dados>(
    (set) => ({
      ...DADOS_VAZIOS,
      responder: (respostas, respondidas = []) => {
        set((s) => ({
          respostas,
          fila: s.fila.filter((p) => !respondidas.includes(p)),
          // Com o título reconhecido, a opção some do "E se…?" e não teria como ser desligada.
          cenario: { ...s.cenario, mestrado: s.cenario.mestrado && !respostas.titulos.some((t) => t.titulo === 'mestrado') },
        }))
      },
      adiar: (pergunta) => {
        set((s) => ({ fila: [...s.fila.filter((p) => p !== pergunta), pergunta] }))
      },
      mudarCenario: (mudanca) => {
        set((s) => {
          const cenario = { ...s.cenario, ...mudanca }
          return { cenario, ano: temMudanca(cenario) && s.ano === 2026 ? 2027 : s.ano }
        })
      },
      verAno: (ano) => {
        set({ ano })
      },
      substituir: (dados) => {
        set(dadosDe(dados))
      },
      apagar: () => {
        set(DADOS_VAZIOS)
      },
    }),
    {
      name: 'remu',
      version: 1,
      partialize: dadosDe,
      // Dado salvo que não passa na validação é descartado: a pessoa recomeça.
      merge: (salvo, atual) => {
        const lido = v.safeParse(esquemaDados, salvo)
        return lido.success ? { ...atual, ...lido.output } : atual
      },
    },
  ),
)

// Outra aba salvou: sem isto, a próxima resposta desta aba apagaria a de lá.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === 'remu') void useLoja.persist.rehydrate()
  })
}

export const comecou = ({ cargo, progressao }: Respostas): boolean => cargo !== null && progressao !== null
