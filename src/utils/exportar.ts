import { supabase } from '../lib/supabaseClient'
import type { Categoria, Gasto } from '../types'

const baixar = (blob: Blob, nome: string) => {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nome
  a.click()
  URL.revokeObjectURL(url)
}

export const exportarCSV = (gastos: Gasto[], categorias: Categoria[], anoMes: string) => {
  const nomCategoria = (id: string | null) => categorias.find(c => c.id === id)?.nome ?? ''
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`
  const linhas = [
    ['Data', 'Descrição', 'Valor', 'Categoria'].map(escape).join(','),
    ...gastos.map(g =>
      [g.data, g.descricao, String(g.valor), nomCategoria(g.categoria_id)].map(escape).join(',')
    ),
  ]
  baixar(new Blob(['﻿' + linhas.join('\r\n')], { type: 'text/csv;charset=utf-8' }), `prospera-${anoMes}.csv`)
}

export const exportarJSON = async (userId: string) => {
  const { data: meses } = await supabase.from('meses').select('*').eq('usuario_id', userId)
  if (!meses || meses.length === 0) return

  const dados = await Promise.all(
    meses.map(async mes => {
      const [{ data: entradas }, { data: categorias }, { data: gastos }] = await Promise.all([
        supabase.from('entradas').select('*').eq('mes_id', mes.id),
        supabase.from('categorias').select('*').eq('mes_id', mes.id),
        supabase.from('gastos').select('*').eq('mes_id', mes.id),
      ])
      return { mes, entradas: entradas ?? [], categorias: categorias ?? [], gastos: gastos ?? [] }
    })
  )

  const data = new Date().toISOString().split('T')[0]
  baixar(new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' }), `prospera-backup-${data}.json`)
}
