import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabaseClient'
import type { Mes, Entrada, Categoria, Gasto } from '../types'
import { anoMesAnterior, formatarMes } from '../utils/datas'
import { totalEntradas, totalGasto } from '../utils/calculos'

export const useMes = (userId: string, anoMes: string) => {
  const [mes, setMes] = useState<Mes | null>(null)
  const [mesExiste, setMesExiste] = useState(false)
  const [entradas, setEntradas] = useState<Entrada[]>([])
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [gastos, setGastos] = useState<Gasto[]>([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [mesAnteriorExiste, setMesAnteriorExiste] = useState(false)
  const [sobraAnterior, setSobraAnterior] = useState<number | null>(null)

  const carregarMes = useCallback(async () => {
    setLoading(true)
    setErro(null)
    setMes(null)
    setMesExiste(false)
    setEntradas([])
    setCategorias([])
    setGastos([])
    setMesAnteriorExiste(false)
    setSobraAnterior(null)

    const { data: mesData, error: mesErro } = await supabase
      .from('meses')
      .select('*')
      .eq('usuario_id', userId)
      .eq('ano_mes', anoMes)
      .single()

    if (mesErro && mesErro.code === 'PGRST116') {
      const anoMesAnt = anoMesAnterior(anoMes)
      const { data: mesAnt } = await supabase
        .from('meses')
        .select('*')
        .eq('usuario_id', userId)
        .eq('ano_mes', anoMesAnt)
        .single()

      if (mesAnt) {
        setMesAnteriorExiste(true)
        const [{ data: entradasAnt }, { data: gastosAnt }] = await Promise.all([
          supabase.from('entradas').select('*').eq('mes_id', mesAnt.id),
          supabase.from('gastos').select('*').eq('mes_id', mesAnt.id),
        ])
        setSobraAnterior(totalEntradas(entradasAnt ?? []) - totalGasto(gastosAnt ?? []))
      }

      setLoading(false)
      return
    }

    if (mesErro) {
      setErro(mesErro.message)
      setLoading(false)
      return
    }

    setMes(mesData)
    setMesExiste(true)

    const [{ data: entradasData }, { data: categoriasData }, { data: gastosData }] =
      await Promise.all([
        supabase.from('entradas').select('*').eq('mes_id', mesData.id),
        supabase.from('categorias').select('*').eq('mes_id', mesData.id),
        supabase.from('gastos').select('*').eq('mes_id', mesData.id).order('data', { ascending: false }),
      ])

    setEntradas(entradasData ?? [])
    setCategorias(categoriasData ?? [])
    setGastos(gastosData ?? [])
    setLoading(false)
  }, [userId, anoMes])

  useEffect(() => { carregarMes() }, [carregarMes])

  const criarMes = async (opcoes: { copiarCategorias: boolean; incluirSobra: boolean }) => {
    const { data: novoMes, error } = await supabase
      .from('meses')
      .insert({ usuario_id: userId, ano_mes: anoMes })
      .select()
      .single()

    if (error || !novoMes) return error

    if (opcoes.copiarCategorias) {
      const { data: mesAnt } = await supabase
        .from('meses')
        .select('*')
        .eq('usuario_id', userId)
        .eq('ano_mes', anoMesAnterior(anoMes))
        .single()

      if (mesAnt) {
        const { data: cats } = await supabase
          .from('categorias')
          .select('*')
          .eq('mes_id', mesAnt.id)

        if (cats && cats.length > 0) {
          await supabase.from('categorias').insert(
            cats.map(c => ({ mes_id: novoMes.id, nome: c.nome, teto: c.teto }))
          )
        }
      }
    }

    if (opcoes.incluirSobra && sobraAnterior !== null && sobraAnterior > 0) {
      await supabase.from('entradas').insert({
        mes_id: novoMes.id,
        descricao: `Sobra ${formatarMes(anoMesAnterior(anoMes))}`,
        valor: sobraAnterior,
      })
    }

    await carregarMes()
    return null
  }

  // --- Entradas ---
  const adicionarEntrada = async (descricao: string, valor: number) => {
    if (!mes) return
    const { data, error } = await supabase
      .from('entradas')
      .insert({ mes_id: mes.id, descricao, valor })
      .select()
      .single()
    if (!error && data) setEntradas(prev => [...prev, data])
    return error
  }

  const removerEntrada = async (id: string) => {
    const { error } = await supabase.from('entradas').delete().eq('id', id)
    if (!error) setEntradas(prev => prev.filter(e => e.id !== id))
    return error
  }

  // --- Categorias ---
  const adicionarCategoria = async (nome: string, teto: number) => {
    if (!mes) return
    const { data, error } = await supabase
      .from('categorias')
      .insert({ mes_id: mes.id, nome, teto })
      .select()
      .single()
    if (!error && data) setCategorias(prev => [...prev, data])
    return error
  }

  const editarCategoria = async (id: string, nome: string, teto: number) => {
    const { data, error } = await supabase
      .from('categorias')
      .update({ nome, teto })
      .eq('id', id)
      .select()
      .single()
    if (!error && data) setCategorias(prev => prev.map(c => c.id === id ? data : c))
    return error
  }

  const removerCategoria = async (id: string) => {
    const { error } = await supabase.from('categorias').delete().eq('id', id)
    if (!error) setCategorias(prev => prev.filter(c => c.id !== id))
    return error
  }

  // --- Gastos ---
  const adicionarGasto = async (gasto: Omit<Gasto, 'id' | 'mes_id'>) => {
    if (!mes) return
    const { data, error } = await supabase
      .from('gastos')
      .insert({ ...gasto, mes_id: mes.id })
      .select()
      .single()
    if (!error && data) setGastos(prev => [data, ...prev])
    return error
  }

  const editarGasto = async (id: string, gasto: Omit<Gasto, 'id' | 'mes_id'>) => {
    const { data, error } = await supabase
      .from('gastos')
      .update(gasto)
      .eq('id', id)
      .select()
      .single()
    if (!error && data) setGastos(prev => prev.map(g => g.id === id ? data : g))
    return error
  }

  const removerGasto = async (id: string) => {
    const { error } = await supabase.from('gastos').delete().eq('id', id)
    if (!error) setGastos(prev => prev.filter(g => g.id !== id))
    return error
  }

  return {
    mes,
    mesExiste,
    mesAnteriorExiste,
    sobraAnterior,
    entradas,
    categorias,
    gastos,
    loading,
    erro,
    criarMes,
    adicionarEntrada,
    removerEntrada,
    adicionarCategoria,
    editarCategoria,
    removerCategoria,
    adicionarGasto,
    editarGasto,
    removerGasto,
  }
}
