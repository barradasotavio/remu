import { create } from 'zustand'
import type { Competencia } from '../motor/datas'
import { CENARIO_VAZIO, FILA, RESPOSTAS_VAZIAS, type Dados, type EscolhasDoCenario, type Pergunta, type Respostas } from './modelo'
import { ligouAlgo, primeiroMesComMudanca, ultimoAno } from './situacao'

const DADOS_VAZIOS: Dados = { respostas: RESPOSTAS_VAZIAS, fila: [...FILA], cenario: CENARIO_VAZIO, ano: 2026, mes: 12 }

interface Loja extends Dados {
  /** Troca as respostas e tira da fila as perguntas respondidas. */
  responder: (respostas: Respostas, respondidas?: readonly Pergunta[]) => void
  /** Manda a pergunta para o fim da fila. */
  adiar: (pergunta: Pergunta) => void
  mudarCenario: (mudanca: Partial<EscolhasDoCenario>) => void
  verMes: (quando: Competencia) => void
  substituir: (dados: Dados) => void
  apagar: () => void
}

export const dadosDe = ({ respostas, fila, cenario, ano, mes }: Dados): Dados => ({ respostas, fila, cenario, ano, mes })

/** Cada aba tem o seu estado, em memória, e o endereço dela o acompanha. */
export const useLoja = create<Loja>()((set) => ({
  ...DADOS_VAZIOS,
  responder: (respostas, respondidas = []) => {
    set((s) => ({
      respostas,
      // Uma resposta nova pode encurtar o período.
      ano: Math.min(s.ano, ultimoAno(respostas)),
      fila: [
        // A função veio com a Consultoria: sem ela, volta a ser pergunta.
        ...(s.respostas.consultoria !== null && respostas.consultoria === null && !s.fila.includes('funcao') ? ['funcao' as const] : []),
        ...s.fila.filter((p) => !respondidas.includes(p)),
      ],
    }))
  },
  adiar: (pergunta) => {
    set((s) => ({ fila: [...s.fila.filter((p) => p !== pergunta), pergunta] }))
  },
  mudarCenario: (mudanca) => {
    set((s) => {
      const cenario = { ...s.cenario, ...mudanca }
      return { cenario, ...(ligouAlgo(s.cenario, cenario) && s.ano === 2026 ? primeiroMesComMudanca(cenario) : {}) }
    })
  },
  verMes: ({ ano, mes }) => {
    set({ ano, mes })
  },
  substituir: (dados) => {
    set({ ...dadosDe(dados), ano: Math.min(dados.ano, ultimoAno(dados.respostas)) })
  },
  apagar: () => {
    set(DADOS_VAZIOS)
  },
}))

export const comecou = ({ cargo, progressao }: Respostas): boolean => cargo !== null && progressao !== null
