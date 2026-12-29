import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import type { Centavos } from '../motor/index'

interface AnoDoGrafico {
  readonly ano: number
  readonly liquido: Centavos
  readonly semMudancas: Centavos
  readonly comMarca: boolean
}

interface PropsDaBarra {
  x?: number
  y?: number
  width?: number
  height?: number
  payload?: AnoDoGrafico
}

/** Barra do ano e, por cima, o risco do líquido sem as mudanças. */
function BarraDoAno({ x = 0, y = 0, width = 0, height = 0, payload }: PropsDaBarra) {
  if (!payload || payload.liquido <= 0) return null
  const largura = Math.min(width * 0.62, 64)
  const base = y + height
  const marca = base - (payload.semMudancas / payload.liquido) * height
  const larguraDaMarca = Math.min(width * 0.78, 80)
  const esquerda = x + (width - largura) / 2
  const raio = Math.min(7, height)
  return (
    <g>
      <path
        className={payload.ano > 2026 ? 'barra-ano sem' : 'barra-ano'}
        d={`M${esquerda} ${base}V${y + raio + 1}Q${esquerda} ${y + 1} ${esquerda + raio} ${y + 1}H${esquerda + largura - raio}Q${esquerda + largura} ${y + 1} ${esquerda + largura} ${y + raio + 1}V${base}`}
      />
      {payload.comMarca && <rect className="marca-antes" x={x + (width - larguraDaMarca) / 2} y={marca - 2} width={larguraDaMarca} height={4} rx={2} />}
    </g>
  )
}

/** Só desenho: os valores e a escolha do ano ficam nas opções por cima e na tabela. */
export default function Grafico({ dados }: { dados: readonly AnoDoGrafico[] }) {
  const maximo = Math.max(1, ...dados.flatMap((d) => [d.liquido, d.semMudancas]))
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={[...dados]} margin={{ top: 3, right: 0, bottom: 0, left: 0 }} barCategoryGap={0} accessibilityLayer={false}>
        <XAxis dataKey="ano" hide />
        <YAxis hide domain={[0, maximo]} />
        <Bar dataKey="liquido" shape={BarraDoAno} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  )
}
