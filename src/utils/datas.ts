const MESES_PT = [
  'Janeiro','Fevereiro','Março','Abril','Maio','Junho',
  'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro',
]

export const anoMesAtual = (): string => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export const anoMesAnterior = (anoMes: string): string => {
  const [ano, mes] = anoMes.split('-').map(Number)
  const d = new Date(ano, mes - 2)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export const anoMesProximo = (anoMes: string): string => {
  const [ano, mes] = anoMes.split('-').map(Number)
  const d = new Date(ano, mes)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export const formatarMes = (anoMes: string): string => {
  const [ano, mes] = anoMes.split('-').map(Number)
  return `${MESES_PT[mes - 1]} ${ano}`
}

export const ehMesAtual = (anoMes: string): boolean => anoMes === anoMesAtual()

export const ehHistorico = (anoMes: string): boolean => anoMes < anoMesAtual()
