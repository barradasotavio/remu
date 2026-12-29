import { Component, type ReactNode } from 'react'

/** Esconde só a parte que falhou. Para o que tem equivalente na tela. */
export class Protecao extends Component<{ children: ReactNode }, { falhou: boolean }> {
  override state = { falhou: false }
  static getDerivedStateFromError() {
    return { falhou: true }
  }
  override render() {
    return this.state.falhou ? null : this.props.children
  }
}
