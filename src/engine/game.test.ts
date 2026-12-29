import { describe, expect, it } from 'vitest'
import { Game } from './game'
import type { GameEvent } from './types'

const fresh = () => {
  const game = new Game(() => 0.5)
  const events: GameEvent[] = []
  game.on((e) => events.push(e))
  const spin = (times: number) => {
    for (let i = 0; i < times; i++) {
      game.tick(0.15)
      game.spin()
    }
  }
  return { game, events, spin }
}

describe('Game', () => {
  it('no Ato 1 o dinheiro só vai e volta entre dois prédios', () => {
    const { events, spin } = fresh()
    spin(4)
    const hops = events.filter((e) => e.type === 'spin').map((e) => `${e.from}>${e.to}`)
    expect(hops).toEqual(['couro>closed', 'closed>couro', 'couro>closed', 'closed>couro'])
  })

  it('o combo sobe a cada volta e esfria quando o jogador para', () => {
    const { game, spin } = fresh()
    spin(4)
    expect(game.getSnapshot().combo).toBe(3)
    for (let i = 0; i < 40; i++) game.tick(0.05)
    expect(game.getSnapshot().combo).toBe(1)
  })

  it('ignora o botão vermelho antes do Ato 5', () => {
    const { game } = fresh()
    game.cashOut()
    expect(game.getSnapshot().status).toBe('playing')
  })

  it('não vende upgrade sem comissão suficiente', () => {
    const { game } = fresh()
    expect(game.buy('jaqueta')).toBe(false)
    expect(game.getSnapshot().owned.jaqueta).toBeUndefined()
  })

  it('produto útil sobe o Valor Real só quando termina', () => {
    const { game } = fresh()
    game.startProduct()
    for (let i = 0; i < 20; i++) game.tick(0.1)
    expect(game.getSnapshot().realValue).toBe(0)
    for (let i = 0; i < 10; i++) game.tick(0.1)
    expect(game.getSnapshot().realValue).toBeGreaterThan(0)
  })
})
