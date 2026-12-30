import { useSyncExternalStore } from 'react'

/** Largura medida em tamanhos de texto: com letra maior, a tela "encolhe". */
function medir(): string {
  const h = document.documentElement
  const largura = h.clientWidth / parseFloat(getComputedStyle(h).fontSize)
  const classe = largura >= 54 ? 'regular' : 'compacta'
  h.dataset['classe'] = classe
  h.toggleAttribute('data-grande', largura < 16)
  return `${classe}${largura < 16 ? ' grande' : ''}`
}

const observar = (avisar: () => void) => {
  window.addEventListener('resize', avisar)
  return () => {
    window.removeEventListener('resize', avisar)
  }
}

/** Mede a tela já na abertura: `regular:` e `grande:` valem mesmo onde nenhum componente usa `useTela`. */
export function acompanharTela(): void {
  medir()
  window.addEventListener('resize', medir)
}

export function useTela(): { regular: boolean; grande: boolean } {
  const tela = useSyncExternalStore(observar, medir)
  return { regular: tela.startsWith('regular'), grande: tela.endsWith('grande') }
}

const observarRolagem = (avisar: () => void) => {
  window.addEventListener('scroll', avisar, { passive: true })
  return () => {
    window.removeEventListener('scroll', avisar)
  }
}

/** `rolou`: a página saiu do topo. `passou`: o elemento com o id saiu de vista por cima. */
export function useRolagem(id: string): { rolou: boolean; passou: boolean } {
  const estado = useSyncExternalStore(observarRolagem, () => {
    const alvo = document.getElementById(id)
    return `${window.scrollY > 6 ? 'r' : ''}${alvo && alvo.getBoundingClientRect().bottom < 56 ? 'p' : ''}`
  })
  return { rolou: estado.includes('r'), passou: estado.includes('p') }
}
