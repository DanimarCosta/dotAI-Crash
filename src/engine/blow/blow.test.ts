import { describe, expect, it } from 'vitest'
import { Blow, type BlowEvent, type BlowInput } from './blow'
import { BLOW, LAST, LOTS, ROUNDS, type LotKind } from './config'

const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
const DT = 1 / 30
const REST: BlowInput = { x: 0, z: 0, breath: false }

/** Joga como uma pessoa razoável: remenda, desvia, compra o que prefere e toca o sino. */
function play(seed: number, wants: LotKind[], { leaveAt = 99, waitProducts = 0, patches = true } = {}) {
  const g = new Blow(seeded(seed))
  let steer = REST
  let think = 0
  while (!g.over && g.time < 900) {
    think -= DT
    if (think <= 0) {
      think = 0.2
      const p = g.player
      const dist = (o: { x: number; z: number }) => Math.hypot(o.x - p.x, o.z - p.z)
      const nearest = <T extends { x: number; z: number }>(list: T[]) => [...list].sort((a, b) => dist(a) - dist(b))[0]
      const holes = g.holes.map((h) => g.rim(h.angle, 1.5))
      const needles = g.threats.filter((t) => t.kind === 'agulha').map((t) => g.rim(t.angle, 1.5))
      const lots = g.lots.filter((l) => g.isOpen(l) && !l.built && l.kind !== 'ipo')
      const lot = wants.flatMap((k) => lots.filter((l) => l.kind === k)).find((l) => g.cash >= l.cost - l.paid)
      const owed = g.lots.filter((l) => l.kind === 'produto' && g.isOpen(l) && !l.built).length
      const goal =
        (patches && nearest(holes)) ||
        (patches && needles.find((n) => dist(n) < 30)) ||
        (g.round >= leaveAt && g.lots.find((l) => l.kind === 'ipo')) ||
        lot ||
        (g.ready && (g.round < LAST || owed === 0 || g.products >= waitProducts) && { x: 0, z: 0 }) ||
        nearest(g.coins) || { x: 0, z: 0 }
      const d = dist(goal)
      const close = g.threats.some((t) => t.kind !== 'juros' && dist(t) < BLOW.breath)
      steer = { x: d > 0.8 ? (goal.x - p.x) / d : 0, z: d > 0.8 ? (goal.z - p.z) / d : 0, breath: close }
    }
    g.tick(DT, steer)
  }
  return g
}
const runs = (n: number, ...args: [LotKind[], Parameters<typeof play>[2]?]) => Array.from({ length: n }, (_, i) => play(i * 977 + 13, ...args))
const share = (list: Blow[], ending: string) => list.filter((g) => g.over === ending).length / list.length
const mean = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length

describe('Sopra!: balanceamento', () => {
  const solid = runs(24, ['produto', 'gpu', 'assessoria'], { waitProducts: BLOW.solid })
  const greedy = runs(24, ['gpu', 'circular'])
  const quitter = runs(24, ['gpu'], { leaveAt: 3 })
  const careless = runs(24, ['gpu', 'circular'], { patches: false })

  it('quem investe em produto real consegue pousar', () => expect(share(solid, 'pousou')).toBeGreaterThan(0.6))
  it('quem só faz hype chega ao trilhão sem lastro ou estoura', () => {
    expect(share(greedy, 'pousou')).toBe(0)
    expect(share(greedy, 'trilhao')).toBeGreaterThan(0.2)
  })
  it('dá para sair pela porta do IPO', () => expect(share(quitter, 'ipo')).toBeGreaterThan(0.8))
  it('quem ignora os furos estoura', () => expect(share(careless, 'estourou')).toBeGreaterThan(0.9))
  it('a partida completa dura de 3 a 8 minutos', () => {
    for (const list of [solid, greedy]) {
      expect(mean(list.map((g) => g.time))).toBeGreaterThan(180)
      expect(mean(list.map((g) => g.time))).toBeLessThan(480)
    }
  })
})

describe('Sopra!: regras', () => {
  it('ninguém sai da bolha, e ela cresce com o sino', () => {
    const g = new Blow(seeded(3))
    for (let i = 0; i < 200; i++) g.tick(DT, { x: 1, z: 0, breath: false })
    expect(Math.hypot(g.player.x, g.player.z)).toBeLessThan(ROUNDS[0].radius)
  })
  it('acordo circular dá dinheiro na hora e afina a película para sempre', () => {
    const g = play(5, ['circular'], { leaveAt: 2 })
    expect(g.deals).toBeGreaterThan(0)
    expect(g.maxFilm).toBe(BLOW.film - g.deals * BLOW.circularFilm)
  })
  it('sopro só recarrega depois do intervalo', () => {
    const g = new Blow(seeded(3))
    let n = 0
    g.on((e: BlowEvent) => e.type === 'breath' && n++)
    for (let i = 0; i < 30; i++) g.tick(DT, { x: 0, z: 0, breath: true })
    expect(n).toBe(2)
  })
  it('todo terreno cabe na rodada que o abre, sem encostar em outro', () => {
    for (const l of LOTS) {
      expect(Math.hypot(l.x, l.z), l.id).toBeLessThan(ROUNDS[l.round].radius - 6)
      if (l.round) expect(Math.hypot(l.x, l.z), l.id).toBeGreaterThan(ROUNDS[l.round - 1].radius - 12)
      for (const o of LOTS) if (o !== l) expect(Math.hypot(l.x - o.x, l.z - o.z), `${l.id} ${o.id}`).toBeGreaterThan(14)
    }
  })
  it('sem jogar, a bolha não dura', () => {
    const g = new Blow(seeded(9))
    while (!g.over && g.time < 600) g.tick(DT, REST)
    expect(g.over).toBe('estourou')
  })
})
