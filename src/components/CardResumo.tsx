import { formatarMoeda } from '../utils/calculos'

interface Props {
  className?: string
  totalEntradas: number
  totalPlanejado: number
  totalGasto: number
}

const CardResumo = ({ className, totalEntradas, totalPlanejado, totalGasto }: Props) => {
  const planejadoUltrapassaEntradas = totalPlanejado > totalEntradas

  return (
    <div className={`flex flex-col gap-3 ${className || ''}`}>
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 px-5 py-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Entradas</p>
          <p className="text-xl font-semibold text-gray-900">{formatarMoeda(totalEntradas)}</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 px-5 py-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Planejado</p>
          <p className={`text-xl font-semibold ${planejadoUltrapassaEntradas ? 'text-amber-600' : 'text-gray-900'}`}>
            {formatarMoeda(totalPlanejado)}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 px-5 py-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Gasto real</p>
          <p className="text-xl font-semibold text-gray-900">{formatarMoeda(totalGasto)}</p>
        </div>
      </div>

      {planejadoUltrapassaEntradas && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-3 flex items-center gap-2">
          <span className="text-amber-500">⚠</span>
          <p className="text-sm text-amber-700">
            Total planejado ultrapassa as entradas em{' '}
            <span className="font-semibold">{formatarMoeda(totalPlanejado - totalEntradas)}</span>
          </p>
        </div>
      )}
    </div>
  )
}

export default CardResumo
