const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export const formatMoney = (cents: number) => currency.format(cents / 100)

/** Recebe AAAA-MM-DD e devolve DD/MM/AA, sem conversão de fuso. */
export const formatDate = (date: string) => {
  const [year = '', month, day] = date.split('-')
  return `${day}/${month}/${year.slice(2)}`
}

export const formatMonth = (month: string) => {
  const [year, number] = month.split('-').map(Number)
  const name = new Date(year!, number! - 1).toLocaleDateString('pt-BR', { month: 'long' })
  return `${name[0]!.toUpperCase()}${name.slice(1)} / ${year}`
}

export const currentMonth = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export const initials = (name: string) => {
  const parts = name.trim().split(/\s+/)
  const last = parts.length > 1 ? parts[parts.length - 1]![0] : ''
  return `${parts[0]?.[0] ?? ''}${last}`.toUpperCase()
}
