const UNITS: [number, string][] = [
  [1e12, 'T'],
  [1e9, 'B'],
  [1e6, 'M'],
]

function compact(value: number): string {
  for (const [size, unit] of UNITS) {
    // 0.9995 evita mostrar "1.000B" logo antes de virar "1T".
    if (value < size * 0.9995) continue
    const n = value / size
    const digits = unit === 'T' ? (n < 100 ? 2 : 1) : n < 10 ? 1 : 0
    return n.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: digits }) + unit
  }
  return Math.round(value).toLocaleString('pt-BR')
}

/** "US$ 8,5T" */
export const money = (value: number) => `US$ ${compact(value)}`

/** "+$120B" para textos flutuantes. */
export const delta = (value: number) => `${value < 0 ? '-' : '+'}$${compact(Math.abs(value))}`

/** "3:07" */
export function clock(seconds: number): string {
  const s = Math.floor(seconds)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** "R$ 50", "R$ 400 mil", "R$ 12 mi", "R$ 2,5 bi" */
export function reais(value: number): string {
  for (const [size, unit] of [[1e12, 'tri'], [1e9, 'bi'], [1e6, 'mi'], [1e3, 'mil']] as const) {
    if (value < size * 0.9995) continue
    const n = value / size
    return `R$ ${n.toLocaleString('pt-BR', { maximumFractionDigits: n < 100 ? 1 : 0 })} ${unit}`
  }
  return `R$ ${Math.round(value).toLocaleString('pt-BR')}`
}
