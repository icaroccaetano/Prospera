export interface Mes {
  id: string
  usuario_id: string
  ano_mes: string // "YYYY-MM"
}

export interface Entrada {
  id: string
  mes_id: string
  descricao: string
  valor: number
}

export interface Categoria {
  id: string
  mes_id: string
  nome: string
  teto: number
}

export interface Gasto {
  id: string
  mes_id: string
  categoria_id: string | null
  data: string // "YYYY-MM-DD"
  descricao: string
  valor: number
}
