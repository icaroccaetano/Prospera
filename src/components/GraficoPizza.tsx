import { Pie } from 'react-chartjs-2'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import type { Categoria, Gasto } from '../types'
import { gastosPorCategoria, formatarMoeda } from '../utils/calculos'

ChartJS.register(ArcElement, Tooltip, Legend)

const CORES = [
  '#10b981','#3b82f6','#f59e0b','#ef4444','#8b5cf6',
  '#ec4899','#14b8a6','#f97316','#6366f1','#84cc16',
]

interface Props {
  categorias: Categoria[]
  gastos: Gasto[]
}

const GraficoPizza = ({ categorias, gastos }: Props) => {
  const dados = categorias
    .map((c, i) => ({
      nome: c.nome,
      valor: gastosPorCategoria(gastos, c.id),
      cor: CORES[i % CORES.length],
    }))
    .filter(d => d.valor > 0)

  if (dados.length === 0) return null

  const total = dados.reduce((acc, d) => acc + d.valor, 0)

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4">
        Distribuição de gastos
      </h2>
      <div className="max-w-xs mx-auto">
        <Pie
          data={{
            labels: dados.map(d => d.nome),
            datasets: [{
              data: dados.map(d => d.valor),
              backgroundColor: dados.map(d => d.cor),
              borderWidth: 0,
            }],
          }}
          options={{
            plugins: {
              legend: {
                position: 'bottom',
                labels: { padding: 16, font: { size: 12 }, boxWidth: 12 },
              },
              tooltip: {
                callbacks: {
                  label: ctx => {
                    const v = ctx.parsed as number
                    const pct = total > 0 ? Math.round((v / total) * 100) : 0
                    return ` ${formatarMoeda(v)} (${pct}%)`
                  },
                },
              },
            },
          }}
        />
      </div>
    </div>
  )
}

export default GraficoPizza
