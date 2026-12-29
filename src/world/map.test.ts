import { describe, expect, it } from 'vitest'
import { MAX_LEVEL, OPENS } from '../engine/story/config'
import type { TalkId } from '../engine/story/types'
import { DOMES, SPAWN, talkSpot } from './map'

const inside = (x: number, z: number, level: number) => DOMES[level].r - Math.hypot(x - DOMES[level].x, z - DOMES[level].z)

describe('mapa que cresce com a bolha', () => {
  it('há um domo por tamanho, sempre maior', () => {
    expect(DOMES).toHaveLength(MAX_LEVEL + 1)
    for (let i = 1; i < DOMES.length; i++) expect(DOMES[i].r).toBeGreaterThan(DOMES[i - 1].r)
  })

  it('todo lugar está dentro, com folga, quando o motor o abre, e continua dentro', () => {
    for (const [id, level] of Object.entries(OPENS)) {
      const { x, z } = talkSpot(id as TalkId, false)
      for (let l = level; l <= MAX_LEVEL; l++) expect(inside(x, z, l), `${id} no tamanho ${l}`).toBeGreaterThan(5)
    }
    expect(inside(SPAWN.x, SPAWN.z, 0)).toBeGreaterThan(10)
  })

  it('nenhum lugar fechado fica ao alcance antes da hora', () => {
    for (const [id, level] of Object.entries(OPENS)) {
      if (!level) continue
      const { x, z } = talkSpot(id as TalkId, false)
      expect(inside(x, z, level - 1), id).toBeLessThan(-3)
    }
  })
})
