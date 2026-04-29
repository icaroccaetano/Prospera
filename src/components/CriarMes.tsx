import { useState } from 'react'
import { formatarMoeda } from '../utils/calculos'
import { anoMesAnterior, formatarMes } from '../utils/datas'

interface Props {
  anoMes: string
  mesAnteriorExiste: boolean
  sobraAnterior: number | null
  onCriar: (opcoes: { copiarCategorias: boolean; incluirSobra: boolean }) => Promise<unknown>
}

const CriarMes = ({ anoMes, mesAnteriorExiste, sobraAnterior, onCriar }: Props) => {
  const [incluirSobra, setIncluirSobra] = useState(sobraAnterior !== null && sobraAnterior > 0)
  const [criando, setCriando] = useState(false)

  const mesAnt = anoMesAnterior(anoMes)
  const temSobra = sobraAnterior !== null && sobraAnterior > 0

  const handleCriar = async (copiarCategorias: boolean) => {
    setCriando(true)
    await onCriar({ copiarCategorias, incluirSobra: incluirSobra && temSobra })
    setCriando(false)
  }

  return (
    <div className="flex flex-col items-center gap-6 py-20 text-center">
      <div>
        <p className="text-sm text-gray-500">
          Nenhum dado para <strong className="text-gray-700">{formatarMes(anoMes)}</strong>.
        </p>
        <p className="text-sm text-gray-400 mt-1">Como deseja iniciar este mês?</p>
      </div>

      {temSobra && (
        <label className="flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer">
          <input
            type="checkbox"
            checked={incluirSobra}
            onChange={e => setIncluirSobra(e.target.checked)}
            className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
          />
          Adicionar sobra de {formatarMes(mesAnt)} ({formatarMoeda(sobraAnterior!)}) como entrada
        </label>
      )}

      <div className="flex gap-3 flex-wrap justify-center">
        {mesAnteriorExiste && (
          <button
            onClick={() => handleCriar(true)}
            disabled={criando}
            className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white text-sm font-medium rounded-xl px-5 py-2.5 transition-colors"
          >
            {criando ? '...' : `Copiar categorias de ${formatarMes(mesAnt)}`}
          </button>
        )}
        <button
          onClick={() => handleCriar(false)}
          disabled={criando}
          className="border border-gray-300 hover:border-gray-400 text-gray-700 text-sm font-medium rounded-xl px-5 py-2.5 transition-colors"
        >
          {criando ? '...' : 'Começar do zero'}
        </button>
      </div>
    </div>
  )
}

export default CriarMes
