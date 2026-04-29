import { useState, type FormEvent } from 'react'
import type { Entrada } from '../types'
import { formatarMoeda } from '../utils/calculos'
import { useToast } from './Toast'

interface Props {
  entradas: Entrada[]
  somenteLeitura?: boolean
  onAdicionar: (descricao: string, valor: number) => Promise<unknown>
  onRemover: (id: string) => Promise<unknown>
}

const PainelEntradas = ({ entradas, somenteLeitura = false, onAdicionar, onRemover }: Props) => {
  const [aberto, setAberto] = useState(false)
  const [descricao, setDescricao] = useState('')
  const [valor, setValor] = useState('')
  const [salvando, setSalvando] = useState(false)
  const { mostrarErro } = useToast()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const v = parseFloat(valor.replace(',', '.'))
    if (!descricao.trim() || isNaN(v) || v <= 0) return
    setSalvando(true)
    const err = await onAdicionar(descricao.trim(), v)
    if (err) mostrarErro('Erro ao adicionar entrada.')
    else { setDescricao(''); setValor(''); setAberto(false) }
    setSalvando(false)
  }

  const handleCancelar = () => {
    setDescricao('')
    setValor('')
    setAberto(false)
  }

  const handleRemover = async (id: string) => {
    if (!window.confirm('Remover esta entrada?')) return
    const err = await onRemover(id)
    if (err) mostrarErro('Erro ao remover entrada.')
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Entradas</h2>
      </div>

      {entradas.length === 0 && !aberto && (
        <p className="px-5 py-6 text-sm text-gray-400 text-center">
          Nenhuma entrada cadastrada.{!somenteLeitura && ' Adicione suas fontes de renda.'}
        </p>
      )}

      {entradas.length > 0 && (
        <ul className="divide-y divide-gray-100">
          {entradas.map(entrada => (
            <li key={entrada.id} className="px-5 py-3 flex items-center justify-between">
              <span className="text-sm text-gray-700 min-w-0 truncate pr-4">{entrada.descricao}</span>
              <div className="flex items-center gap-4 flex-shrink-0">
                <span className="text-sm font-medium text-emerald-600">{formatarMoeda(entrada.valor)}</span>
                {!somenteLeitura && (
                  <button
                    onClick={() => handleRemover(entrada.id)}
                    className="text-gray-300 hover:text-red-400 transition-colors text-xs"
                    title="Remover"
                  >
                    ✕
                  </button>
                )}
              </div>
            </li>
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
            placeholder="Descrição"
            value={descricao}
            onChange={e => setDescricao(e.target.value)}
            autoFocus
            className="flex-1 min-w-40 border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
          <input
            type="text"
            placeholder="Valor"
            value={valor}
            onChange={e => setValor(e.target.value)}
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
            + Adicionar entrada
          </button>
        </div>
      )}
    </div>
  )
}

export default PainelEntradas
