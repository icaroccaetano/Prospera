import type { Entrada, Categoria, Gasto } from '../types'

export const totalEntradas = (entradas: Entrada[]): number =>
  entradas.reduce((acc, e) => acc + e.valor, 0)

export const totalPlanejado = (categorias: Categoria[]): number =>
  categorias.reduce((acc, c) => acc + c.teto, 0)

export const totalGasto = (gastos: Gasto[]): number =>
  gastos.reduce((acc, g) => acc + g.valor, 0)

export const gastosPorCategoria = (gastos: Gasto[], categoriaId: string): number =>
  gastos.filter(g => g.categoria_id === categoriaId).reduce((acc, g) => acc + g.valor, 0)

export const percentualGasto = (gasto: number, teto: number): number =>
  teto === 0 ? 0 : (gasto / teto) * 100

export const corBarra = (percentual: number): 'green' | 'yellow' | 'red' => {
  if (percentual >= 100) return 'red'
  if (percentual >= 80) return 'yellow'
  return 'green'
}

export const formatarMoeda = (valor: number): string =>
  valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
