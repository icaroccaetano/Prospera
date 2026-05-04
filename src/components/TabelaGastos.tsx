import { useState, type FormEvent } from 'react'
import type { Categoria, Gasto } from '../types'
import { formatarMoeda } from '../utils/calculos'
import { exportarCSV } from '../utils/exportar'
import { useToast } from './Toast'

interface Props {
  className?: string
  gastos: Gasto[]
  categorias: Categoria[]
  anoMes: string
  somenteLeitura?: boolean
  onAdicionar: (gasto: Omit<Gasto, 'id' | 'mes_id'>) => Promise<unknown>
  onEditar: (id: string, gasto: Omit<Gasto, 'id' | 'mes_id'>) => Promise<unknown>
  onRemover: (id: string) => Promise<unknown>
}

const hoje = () => new Date().toISOString().split('T')[0]

const FormGasto = ({
  inicial,
  categorias,
  onSalvar,
  onCancelar,
}: {
  inicial?: Gasto
  categorias: Categoria[]
  onSalvar: (g: Omit<Gasto, 'id' | 'mes_id'>) => Promise<unknown>
  onCancelar: () => void
}) => {
  const [data, setData] = useState(inicial?.data ?? hoje())
  const [descricao, setDescricao] = useState(inicial?.descricao ?? '')
  const [valor, setValor] = useState(inicial ? String(inicial.valor) : '')
  const [categoriaId, setCategoriaId] = useState(inicial?.categoria_id ?? '')
  const [salvando, setSalvando] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const v = parseFloat(valor.replace(',', '.'))
    if (!descricao.trim() || isNaN(v) || v <= 0) return
    setSalvando(true)
    await onSalvar({ data, descricao: descricao.trim(), valor: v, categoria_id: categoriaId || null })
    setSalvando(false)
  }

  return (
    <form
      onSubmit={handleSubmit}
      onKeyDown={e => e.key === 'Escape' && onCancelar()}
      className="px-5 py-4 border-t border-gray-100 flex flex-wrap items-center gap-3"
    >
      <input
        type="date"
        value={data}
        onChange={e => setData(e.target.value)}
        className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
      />
      <input
        type="text"
        placeholder="Descrição"
        value={descricao}
        onChange={e => setDescricao(e.target.value)}
        autoFocus
        className="flex-1 min-w-32 border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
      />
      <input
        type="text"
        placeholder="Valor"
        value={valor}
        onChange={e => setValor(e.target.value)}
        className="w-24 border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
      />
      <select
        value={categoriaId}
        onChange={e => setCategoriaId(e.target.value)}
        className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-700"
      >
        <option value="">Sem categoria</option>
        {categorias.map(c => (
          <option key={c.id} value={c.id}>{c.nome}</option>
        ))}
      </select>
      <button
        type="submit"
        disabled={salvando}
        className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white text-sm font-medium rounded-lg px-3 py-1.5 transition-colors"
      >
        {salvando ? '...' : 'Salvar'}
      </button>
      <button type="button" onClick={onCancelar} className="text-sm text-gray-400 hover:text-gray-600 transition-colors">
        Cancelar
      </button>
    </form>
  )
}

const TabelaGastos = ({ className, gastos, categorias, anoMes, somenteLeitura = false, onAdicionar, onEditar, onRemover }: Props) => {
  const [adicionando, setAdicionando] = useState(false)
  const [editandoId, setEditandoId] = useState<string | null>(null)
  const { mostrarErro } = useToast()

  const nomCategoria = (id: string | null) =>
    categorias.find(c => c.id === id)?.nome ?? '—'

  const formatarData = (iso: string) => {
    const [, mes, dia] = iso.split('-')
    return `${dia}/${mes}`
  }

  const handleRemover = async (id: string) => {
    if (!window.confirm('Remover este gasto?')) return
    const err = await onRemover(id)
    if (err) mostrarErro('Erro ao remover gasto.')
  }

  return (
    <div className={`bg-white rounded-xl border border-gray-200 ${className || ''}`}>
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Gastos detalhados</h2>
        {gastos.length > 0 && (
          <button
            onClick={() => exportarCSV(gastos, categorias, anoMes)}
            className="text-xs text-gray-400 hover:text-emerald-600 transition-colors"
          >
            Exportar CSV
          </button>
        )}
      </div>

      {gastos.length === 0 && !adicionando && (
        <p className="px-5 py-6 text-sm text-gray-400 text-center">
          Nenhum gasto lançado ainda.
        </p>
      )}

      {gastos.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs text-gray-400 uppercase tracking-wide">
                <th className="px-5 py-2 text-left font-medium">Data</th>
                <th className="px-5 py-2 text-left font-medium">Descrição</th>
                <th className="px-5 py-2 text-right font-medium">Valor</th>
                <th className="px-5 py-2 text-left font-medium">Categoria</th>
                <th className="px-5 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {gastos.map(gasto => (
                editandoId === gasto.id ? (
                  <tr key={gasto.id}>
                    <td colSpan={5} className="p-0">
                      <FormGasto
                        inicial={gasto}
                        categorias={categorias}
                        onSalvar={async (g) => {
                          const err = await onEditar(gasto.id, g)
                          if (err) mostrarErro('Erro ao salvar gasto.')
                          else setEditandoId(null)
                        }}
                        onCancelar={() => setEditandoId(null)}
                      />
                    </td>
                  </tr>
                ) : (
                  <tr
                    key={gasto.id}
                    className={!somenteLeitura ? 'hover:bg-gray-50 cursor-pointer transition-colors' : ''}
                    onClick={() => !somenteLeitura && setEditandoId(gasto.id)}
                  >
                    <td className="px-5 py-3 text-gray-500 whitespace-nowrap">{formatarData(gasto.data)}</td>
                    <td className="px-5 py-3 text-gray-800">{gasto.descricao}</td>
                    <td className="px-5 py-3 text-right font-medium text-gray-900">{formatarMoeda(gasto.valor)}</td>
                    <td className="px-5 py-3 text-gray-500">{nomCategoria(gasto.categoria_id)}</td>
                    <td className="px-5 py-3 text-right">
                      {!somenteLeitura && (
                        <button
                          onClick={e => { e.stopPropagation(); handleRemover(gasto.id) }}
                          className="text-gray-300 hover:text-red-400 transition-colors text-xs"
                          title="Remover gasto"
                        >
                          ✕
                        </button>
                      )}
                    </td>
                  </tr>
                )
              ))}
            </tbody>
          </table>
        </div>
      )}

      {adicionando && !somenteLeitura && (
        <FormGasto
          categorias={categorias}
          onSalvar={async (g) => {
            const err = await onAdicionar(g)
            if (err) mostrarErro('Erro ao adicionar gasto.')
            else setAdicionando(false)
          }}
          onCancelar={() => setAdicionando(false)}
        />
      )}

      {!adicionando && !somenteLeitura && (
        <div className="px-5 py-3 border-t border-gray-100">
          <button
            onClick={() => setAdicionando(true)}
            className="text-sm text-emerald-600 hover:text-emerald-700 font-medium transition-colors"
          >
            + Adicionar gasto
          </button>
        </div>
      )}
    </div>
  )
}

export default TabelaGastos
