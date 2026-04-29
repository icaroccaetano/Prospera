import type { Categoria, Gasto } from '../types'
import { gastosPorCategoria, formatarMoeda } from '../utils/calculos'

interface Props {
  categorias: Categoria[]
  gastos: Gasto[]
}

const PainelQuantoFalta = ({ categorias, gastos }: Props) => {
  if (categorias.length === 0) return null

  const itens = categorias
    .map(c => ({
      nome: c.nome,
      teto: c.teto,
      falta: c.teto - gastosPorCategoria(gastos, c.id),
    }))
    .sort((a, b) => b.falta - a.falta)

  return (
    <div className="bg-white rounded-xl border border-gray-200">
      <div className="px-5 py-4 border-b border-gray-100">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Quanto falta</h2>
      </div>
      <ul className="divide-y divide-gray-100">
        {itens.map(item => {
          const positivo = item.falta >= 0
          const pct = item.teto > 0 ? Math.round((item.falta / item.teto) * 100) : 0
          return (
            <li key={item.nome} className="px-5 py-3 flex items-center justify-between">
              <span className="text-sm text-gray-700">{item.nome}</span>
              <div className="flex items-center gap-4">
                <span className={`text-sm font-medium ${positivo ? 'text-emerald-600' : 'text-red-500'}`}>
                  {formatarMoeda(item.falta)}
                </span>
                <span className="text-xs text-gray-400 w-12 text-right">{pct}%</span>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default PainelQuantoFalta
