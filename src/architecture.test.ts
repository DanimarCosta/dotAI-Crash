import { describe, expect, it } from 'vitest'

const load = (files: Record<string, unknown>) => Object.entries(files) as [string, string][]
const engine = load(import.meta.glob('./engine/*.ts', { query: '?raw', import: 'default', eager: true }))
const data = load(import.meta.glob('./data/*.ts', { query: '?raw', import: 'default', eager: true }))

/** Ver "Separação de camadas" no CLAUDE.md. */
describe('separação de camadas', () => {
  it.each(engine)('%s não importa dados, interface nem React', (_, source) => {
    expect(source).not.toMatch(/from '(\.\.\/|react|lucide)/)
  })
  it.each(data)('%s só importa tipos do motor', (_, source) => {
    expect(source).not.toMatch(/from '(\.\.\/components|react|lucide)/)
    expect(source).not.toMatch(/^import (?!type).*\.\.\/engine/m)
  })
})
