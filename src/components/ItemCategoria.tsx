import { useState, type FormEvent } from 'react'
import type { Categoria } from '../types'
import { formatarMoeda, percentualGasto, corBarra } from '../utils/calculos'
import { useToast } from './Toast'

interface Props {
  categoria: Categoria
  gastoTotal: number
  somenteLeitura?: boolean
  onEditar: (id: string, nome: string, teto: number) => Promise<unknown>
  onRemover: (id: string) => Promise<unknown>
}

const COR_BARRA = {
  green: 'bg-emerald-500',
  yellow: 'bg-amber-400',
  red: 'bg-red-500',
}

const COR_TEXTO = {
  green: 'text-emerald-600',
  yellow: 'text-amber-600',
  red: 'text-red-600',
}

const ItemCategoria = ({ categoria, gastoTotal, somenteLeitura = false, onEditar, onRemover }: Props) => {
  const [editandoTeto, setEditandoTeto] = useState(false)
  const [novoTeto, setNovoTeto] = useState(String(categoria.teto))
  const [salvando, setSalvando] = useState(false)
  const { mostrarErro } = useToast()

  const pct = percentualGasto(gastoTotal, categoria.teto)
  const cor = corBarra(pct)
  const larguraBarra = Math.min(pct, 100)

  const handleSalvarTeto = async (e: FormEvent) => {
    e.preventDefault()
    const v = parseFloat(novoTeto.replace(',', '.'))
    if (isNaN(v) || v <= 0) return
    setSalvando(true)
    const err = await onEditar(categoria.id, categoria.nome, v)
    if (err) mostrarErro('Erro ao salvar categoria.')
    setEditandoTeto(false)
    setSalvando(false)
  }

  const cancelarEdicao = () => {
    setNovoTeto(String(categoria.teto))
    setEditandoTeto(false)
  }

  const handleRemover = async () => {
    if (!window.confirm(`Remover "${categoria.nome}"?`)) return
    const err = await onRemover(categoria.id)
    if (err) mostrarErro('Erro ao remover categoria.')
  }

  return (
    <li className="px-5 py-4 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-gray-800 min-w-0 truncate">{categoria.nome}</span>
        <div className="flex items-center gap-3 flex-shrink-0">
          <span className={`text-sm font-medium ${COR_TEXTO[cor]}`}>
            {formatarMoeda(gastoTotal)}
            {' / '}
            {!somenteLeitura && editandoTeto ? (
              <form
                onSubmit={handleSalvarTeto}
                onKeyDown={e => e.key === 'Escape' && cancelarEdicao()}
                className="inline-flex items-center gap-1"
              >
                <input
                  type="text"
                  value={novoTeto}
                  onChange={e => setNovoTeto(e.target.value)}
                  autoFocus
                  className="w-20 border border-gray-300 rounded px-1.5 py-0.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button type="submit" disabled={salvando} className="text-emerald-600 hover:text-emerald-700 text-xs font-medium">
                  {salvando ? '...' : 'OK'}
                </button>
                <button type="button" onClick={cancelarEdicao} className="text-gray-400 hover:text-gray-600 text-xs">
                  ✕
                </button>
              </form>
            ) : (
              <button
                onClick={() => !somenteLeitura && setEditandoTeto(true)}
                className={!somenteLeitura ? 'hover:underline' : 'cursor-default'}
                title={!somenteLeitura ? 'Editar teto' : undefined}
              >
                {formatarMoeda(categoria.teto)}
              </button>
            )}
          </span>
          <span className="text-xs text-gray-400 w-9 text-right">{Math.round(pct)}%</span>
          {!somenteLeitura && (
            <button
              onClick={handleRemover}
              className="text-gray-300 hover:text-red-400 transition-colors text-xs"
              title="Remover categoria"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${COR_BARRA[cor]}`}
          style={{ width: `${larguraBarra}%` }}
        />
      </div>
    </li>
  )
}

export default ItemCategoria
