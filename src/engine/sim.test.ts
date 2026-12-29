import { describe, expect, it } from 'vitest'
import { Game, canBuy } from './game'
import { UPGRADES } from './config'
import type { GameState, UpgradeId } from './types'

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

interface Bot {
  clicksPerSecond: number
  /** Para de girar nesta pressão e volta quando cai 25 pontos. */
  pauseAt: number
  product?: boolean
  /** Quando apertar o botão vermelho. */
  cashOut?: (s: GameState) => boolean
}

function play(bot: Bot, seed = 1) {
  const game = new Game(seeded(seed))
  const dt = 1 / 60
  let click = 0
  let tap = 0
  let resting = false
  for (let t = 0; t < 900 && game.getSnapshot().status !== 'over'; t += dt) {
    game.tick(dt)
    const s = game.getSnapshot()
    if (s.pressure >= bot.pauseAt) resting = true
    else if (s.pressure < bot.pauseAt - 25) resting = false
    if (s.threat) {
      tap += dt
      if (tap > 0.3) {
        tap = 0
        game.counter(0)
      }
    } else if (!resting) {
      click += dt
      if (click >= 1 / bot.clicksPerSecond) {
        click = 0
        game.spin()
      }
    }
    for (const id of Object.keys(UPGRADES) as UpgradeId[]) {
      if (id === 'divida' && s.pressure < bot.pauseAt - 5) continue
      if (canBuy(s, id)) game.buy(id)
    }
    if (bot.product) game.startProduct()
    if (bot.cashOut?.(s)) game.cashOut()
  }
  return { s: game.getSnapshot() }
}

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8]

describe('partidas simuladas', () => {
  it('jogador atento chega ao Ato 5 e foge como Lobo em 2 a 5 minutos', () => {
    for (const seed of SEEDS) {
      const { s } = play({ clicksPerSecond: 5, pauseAt: 85, cashOut: (s) => s.valuation >= 10e12 }, seed)
      expect(s.ending).toBe('lobo')
      expect(s.time).toBeGreaterThan(120)
      expect(s.time).toBeLessThan(300)
    }
  })

  it('jogador casual (3 cliques/s) também consegue ver o Ato 5', () => {
    for (const seed of SEEDS) {
      const { s } = play({ clicksPerSecond: 3, pauseAt: 80, cashOut: (s) => s.cashOutUnlocked }, seed)
      expect(s.ending).toBe('lobo')
    }
  })

  it('quem só esmaga o botão estoura a bolha, mas não antes do Ato 2', () => {
    for (const seed of SEEDS) {
      const { s } = play({ clicksPerSecond: 7, pauseAt: 999 }, seed)
      expect(s.ending).toBe('ultimo')
      expect(s.act).toBeGreaterThanOrEqual(2)
    }
  })

  it('segurar demais no Ato 5 termina em estouro', () => {
    for (const seed of SEEDS) {
      const { s } = play({ clicksPerSecond: 5, pauseAt: 85 }, seed)
      expect(s.ending).toBe('ultimo')
      expect(s.peakValuation).toBeGreaterThan(10e12)
    }
  })

  it('insistir no produto útil leva ao final secreto', () => {
    for (const seed of SEEDS) {
      const { s } = play({ clicksPerSecond: 5, pauseAt: 85, product: true }, seed)
      expect(s.ending).toBe('singularidade')
    }
  })
})
