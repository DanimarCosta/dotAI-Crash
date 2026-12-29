import { describe, expect, it } from 'vitest'

const load = (files: Record<string, unknown>) => (Object.entries(files) as [string, string][]).filter(([path]) => !path.endsWith('.test.ts'))
const engine = load(import.meta.glob('./engine/**/*.ts', { query: '?raw', import: 'default', eager: true }))
const data = load(import.meta.glob('./data/**/*.ts', { query: '?raw', import: 'default', eager: true }))
const world = load(import.meta.glob('./world/**/*.ts', { query: '?raw', import: 'default', eager: true }))

/** Ver "Separação de camadas" no CLAUDE.md. */
describe('separação de camadas', () => {
  it.each(engine)('%s não importa dados, mundo, interface nem React', (_, source) => {
    expect(source).not.toMatch(/from '[^']*(\/(data|world|components)\/|react|lucide|three)/)
  })
  it.each(data)('%s só importa tipos do motor', (_, source) => {
    expect(source).not.toMatch(/from '[^']*(\/(world|components)\/|react|lucide|three)/)
    expect(source).not.toMatch(/^import (?!type).*\/engine\//m)
  })
  it.each(world)('%s não conhece React nem a interface', (_, source) => {
    expect(source).not.toMatch(/from '[^']*(\/components\/|react|lucide)/)
  })
})
