import { useState, type FormEvent } from 'react'
import type { Categoria, Gasto } from '../types'
import { gastosPorCategoria } from '../utils/calculos'
import ItemCategoria from './ItemCategoria'

interface Props {
  categorias: Categoria[]
  gastos: Gasto[]
  somenteLeitura?: boolean
  onAdicionar: (nome: string, teto: number) => Promise<unknown>
  onEditar: (id: string, nome: string, teto: number) => Promise<unknown>
  onRemover: (id: string) => Promise<unknown>
}

const ListaCategorias = ({ categorias, gastos, somenteLeitura = false, onAdicionar, onEditar, onRemover }: Props) => {
  const [aberto, setAberto] = useState(false)
  const [nome, setNome] = useState('')
  const [teto, setTeto] = useState('')
  const [salvando, setSalvando] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const v = parseFloat(teto.replace(',', '.'))
    if (!nome.trim() || isNaN(v) || v <= 0) return
    setSalvando(true)
    await onAdicionar(nome.trim(), v)
    setNome('')
    setTeto('')
    setAberto(false)
    setSalvando(false)
  }

  const handleCancelar = () => {
    setNome('')
    setTeto('')
    setAberto(false)
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200">
      <div className="px-5 py-4 border-b border-gray-100">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Categorias</h2>
      </div>

      {categorias.length === 0 && !aberto && (
        <p className="px-5 py-6 text-sm text-gray-400 text-center">
          Nenhuma categoria cadastrada.{!somenteLeitura && ' Crie categorias para organizar seus gastos.'}
        </p>
      )}

      {categorias.length > 0 && (
        <ul className="divide-y divide-gray-100">
          {categorias.map(cat => (
            <ItemCategoria
              key={cat.id}
              categoria={cat}
              gastoTotal={gastosPorCategoria(gastos, cat.id)}
              somenteLeitura={somenteLeitura}
              onEditar={onEditar}
              onRemover={onRemover}
            />
          ))}
        </ul>
      )}

      {aberto && !somenteLeitura && (
        <form
          onSubmit={handleSubmit}
          onKeyDown={e => e.key === 'Escape' && handleCancelar()}
          className="px-5 py-4 border-t border-gray-100 flex flex-wrap items-center gap-3"
        >
          <input
            type="text"
            placeholder="Nome da categoria"
            value={nome}
            onChange={e => setNome(e.target.value)}
            autoFocus
            className="flex-1 min-w-40 border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
          <input
            type="text"
            placeholder="Teto (R$)"
            value={teto}
            onChange={e => setTeto(e.target.value)}
            className="w-28 border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
          <button
            type="submit"
            disabled={salvando}
            className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white text-sm font-medium rounded-lg px-3 py-1.5 transition-colors"
          >
            {salvando ? '...' : 'Salvar'}
          </button>
          <button
            type="button"
            onClick={handleCancelar}
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
          >
            Cancelar
          </button>
        </form>
      )}

      {!aberto && !somenteLeitura && (
        <div className="px-5 py-3 border-t border-gray-100">
          <button
            onClick={() => setAberto(true)}
            className="text-sm text-emerald-600 hover:text-emerald-700 font-medium transition-colors"
          >
            + Nova categoria
          </button>
        </div>
      )}
    </div>
  )
}

export default ListaCategorias
