import { BLOW, LAST, LOTS, ROUNDS, TOP_VALUE, type BlowEndingId, type Lot, type LotKind, type ThreatKind } from './config'

export interface Coin {
  id: number
  x: number
  z: number
  value: number
  /** Fazenda que soltou a moeda. */
  from: string | null
  age: number
}

export interface Threat {
  id: number
  kind: ThreatKind
  x: number
  z: number
  /** Agulha: ponto da película em que vai bater. */
  angle: number
  /** Agulha e bigorna: tempo até bater. Baleia: tempo até desistir. */
  left: number
  total: number
  hits: number
  /** Empurrão do sopro. */
  push: { x: number; z: number }
}

export interface Hole {
  id: number
  angle: number
  /** De 0 a 1: quanto já foi remendado. */
  patch: number
}

export interface LotState extends Lot {
  paid: number
  cost: number
  built: boolean
  /** Recarga da torre ou da próxima moeda. */
  timer: number
}

export type BlowEvent =
  | { type: 'coin'; x: number; z: number; value: number; combo: number }
  | { type: 'pay'; lot: string; share: number }
  | { type: 'built'; lot: string; kind: LotKind }
  | { type: 'ready' }
  | { type: 'round'; round: number }
  | { type: 'threat'; kind: ThreatKind; id: number }
  | { type: 'hole'; x: number; z: number }
  | { type: 'patched'; x: number; z: number }
  | { type: 'breath'; x: number; z: number; hits: number }
  | { type: 'repelled'; kind: ThreatKind; x: number; z: number; by: 'voce' | 'torre' }
  | { type: 'robbed'; kind: ThreatKind; amount: number }
  | { type: 'film'; level: number }
  | { type: 'over'; ending: BlowEndingId }

/** Foto para a interface: muda no máximo dez vezes por segundo. */
export interface BlowHud {
  round: number
  cash: number
  value: number
  progress: number
  ready: boolean
  film: number
  maxFilm: number
  holes: number
  products: number
  combo: number
  breath: number
  time: number
  canLeave: boolean
  over: BlowEndingId | null
  dodged: number
  patched: number
  deals: number
}

export interface BlowInput {
  x: number
  z: number
  breath: boolean
}

const FILM_LEVELS = [50, 25]

/**
 * "Sopra!": a bolha da IA vista de dentro. Junte promessas, compre terrenos, toque o sino
 * e a bolha cresce com o mapa. Do lado de fora, a realidade manda agulhas.
 */
export class Blow {
  round = 0
  radius = ROUNDS[0].radius
  time = 0
  cash = 0
  film = BLOW.film
  maxFilm = BLOW.film
  products = 0
  deals = 0
  dodged = 0
  patches = 0
  over: BlowEndingId | null = null
  readonly player = { x: 0, z: 9, yaw: Math.PI, speed: 0, stun: 0 }
  coins: Coin[] = []
  threats: Threat[] = []
  holes: Hole[] = []
  readonly lots: LotState[] = LOTS.map((l) => ({ ...l, paid: 0, cost: l.price * ROUNDS[l.round].coin, built: false, timer: 0 }))
  /** De 0 a 1: tempo em cima do sino ou da saída. */
  bell = 0
  exit = 0

  private rng: () => number
  private raised = 0
  private combo = 0
  private comboLeft = 0
  private breathLeft = 0
  private nextThreat = 11
  private nextPromise = 0
  private ids = 0
  private hudLeft = 0
  private hud: BlowHud
  private listeners = new Set<() => void>()
  private handlers = new Set<(e: BlowEvent) => void>()

  constructor(rng: () => number = Math.random) {
    this.rng = rng
    for (let i = 0; i < 12; i++) this.dropPromise()
    this.hud = this.snap()
  }

  subscribe = (fn: () => void) => {
    this.listeners.add(fn)
    return () => void this.listeners.delete(fn)
  }
  getSnapshot = () => this.hud

  on(fn: (e: BlowEvent) => void) {
    this.handlers.add(fn)
    return () => void this.handlers.delete(fn)
  }

  get goal() {
    return ROUNDS[this.round].goal * ROUNDS[this.round].coin
  }
  get progress() {
    return Math.min(1, this.raised / this.goal)
  }
  get ready() {
    return this.raised >= this.goal
  }
  get solid() {
    return this.products >= BLOW.solid
  }
  /** Sobe em escala de investidor: a mesma corrida leva de milhões a trilhão. */
  get value() {
    const from = ROUNDS[this.round].value
    const to = ROUNDS[this.round + 1]?.value ?? TOP_VALUE
    return from * (to / from) ** this.progress
  }
  isOpen(lot: Lot) {
    return lot.round <= this.round
  }
  /** Ponto da película no ângulo dado. */
  rim(angle: number, inset = 0) {
    return { x: Math.cos(angle) * (this.radius - inset), z: Math.sin(angle) * (this.radius - inset) }
  }

  tick(dt: number, input: BlowInput) {
    if (this.over) return
    this.time += dt
    this.radius += (ROUNDS[this.round].radius - this.radius) * (1 - Math.exp(-1.7 * dt))
    this.walk(dt, input)
    this.breathLeft = Math.max(0, this.breathLeft - dt)
    if (input.breath) this.breathe()
    this.dropCoins(dt)
    this.collect(dt)
    this.stand(dt)
    this.spawnThreats(dt)
    this.moveThreats(dt)
    this.towers(dt)
    this.leak(dt)
    this.hudLeft -= dt
    if (this.hudLeft <= 0) this.publish()
  }

  // --- jogador ---

  private walk(dt: number, input: BlowInput) {
    const p = this.player
    p.stun = Math.max(0, p.stun - dt)
    const strength = p.stun ? 0 : Math.min(1, Math.hypot(input.x, input.z))
    const top = BLOW.speed + BLOW.speedPerRound * this.round
    p.speed += (strength * top - p.speed) * (1 - Math.exp(-12 * dt))
    if (strength > 0.05) {
      const goal = Math.atan2(input.x, input.z)
      p.yaw += Math.atan2(Math.sin(goal - p.yaw), Math.cos(goal - p.yaw)) * (1 - Math.exp(-16 * dt))
    }
    p.x += Math.sin(p.yaw) * p.speed * dt
    p.z += Math.cos(p.yaw) * p.speed * dt
    const d = Math.hypot(p.x, p.z)
    const limit = this.radius - 1.2
    if (d > limit) {
      p.x *= limit / d
      p.z *= limit / d
    }
  }

  private breathe() {
    if (this.breathLeft > 0 || this.player.stun) return
    this.breathLeft = BLOW.breathEvery
    const p = this.player
    let hits = 0
    for (const t of [...this.threats]) {
      if (t.kind === 'juros') continue
      const [dx, dz] = [t.x - p.x, t.z - p.z]
      const d = Math.hypot(dx, dz)
      if (d > BLOW.breath + (t.kind === 'agulha' ? 3 : 0)) continue
      hits++
      t.hits++
      t.push = { x: (dx / (d || 1)) * 26, z: (dz / (d || 1)) * 26 }
      if (t.kind !== 'baleia' || t.hits >= BLOW.whaleHits) this.repel(t, 'voce')
    }
    // O sopro também traz para perto as moedas da frente.
    for (const c of this.coins) if (Math.hypot(c.x - p.x, c.z - p.z) < BLOW.breath) c.age = Math.max(c.age, 1)
    this.emit({ type: 'breath', x: p.x, z: p.z, hits })
  }

  private repel(t: Threat, by: 'voce' | 'torre') {
    this.threats = this.threats.filter((o) => o !== t)
    if (by === 'voce') this.dodged++
    this.emit({ type: 'repelled', kind: t.kind, x: t.x, z: t.z, by })
    if (by === 'voce') this.earn(ROUNDS[this.round].coin * (t.kind === 'baleia' ? 6 : 3), t.x, t.z)
  }

  // --- dinheiro ---

  private dropPromise() {
    const a = this.rng() * Math.PI * 2
    const r = Math.sqrt(this.rng()) * (ROUNDS[this.round].radius - 4)
    this.coins.push({ id: ++this.ids, x: Math.cos(a) * r, z: Math.sin(a) * r, value: ROUNDS[this.round].coin, from: null, age: 0 })
  }

  private dropCoins(dt: number) {
    this.nextPromise -= dt
    if (this.nextPromise <= 0) {
      this.nextPromise = 1 / (BLOW.promisesPerSecond * (1 + this.round * 0.35))
      if (this.coins.filter((c) => !c.from).length < BLOW.maxLoose) this.dropPromise()
    }
    for (const lot of this.lots) {
      if (!lot.built || lot.kind !== 'gpu') continue
      lot.timer -= dt
      if (lot.timer > 0) continue
      lot.timer = 1 / BLOW.gpuPerSecond
      if (this.coins.filter((c) => c.from === lot.id).length >= BLOW.maxPerGpu) continue
      const a = this.rng() * Math.PI * 2
      const r = 4 + this.rng() * 3
      this.coins.push({ id: ++this.ids, x: lot.x + Math.cos(a) * r, z: lot.z + Math.sin(a) * r, value: ROUNDS[this.round].coin, from: lot.id, age: 0 })
    }
  }

  private collect(dt: number) {
    this.comboLeft -= dt
    if (this.comboLeft <= 0) this.combo = 0
    const p = this.player
    this.coins = this.coins.filter((c) => {
      c.age += dt
      const [dx, dz] = [p.x - c.x, p.z - c.z]
      const d = Math.hypot(dx, dz)
      if (d < BLOW.magnet) {
        const step = Math.min(d, (30 - d * 4) * dt)
        c.x += (dx / (d || 1)) * step
        c.z += (dz / (d || 1)) * step
      }
      if (d > 1.3) return true
      this.combo++
      this.comboLeft = BLOW.comboWindow
      this.earn(c.value * (1 + Math.min(20, this.combo) * BLOW.comboStep), c.x, c.z, this.combo)
      return false
    })
  }

  private earn(value: number, x: number, z: number, combo = 0) {
    const was = this.ready
    this.cash += value
    this.raised += value
    this.emit({ type: 'coin', x, z, value, combo })
    if (!was && this.ready) this.emit({ type: 'ready' })
  }

  /** Parar em cima do sino, da saída ou de um terreno faz as coisas andarem. */
  private stand(dt: number) {
    const p = this.player
    const near = (x: number, z: number, reach: number) => Math.hypot(p.x - x, p.z - z) < reach
    this.bell = this.ready && near(0, 0, BLOW.bellReach) ? this.bell + dt / BLOW.bellTime : 0
    if (this.bell >= 1) this.ring()
    let leaving = false
    for (const lot of this.lots) {
      if (!this.isOpen(lot) || !near(lot.x, lot.z, BLOW.lotReach)) continue
      if (lot.kind === 'ipo') {
        leaving = true
        this.exit += dt / BLOW.ipoTime
        if (this.exit >= 1) this.finish('ipo')
        continue
      }
      if (lot.built || this.cash <= 0) continue
      const pay = Math.min(this.cash, lot.cost - lot.paid, (lot.cost / BLOW.payTime) * dt)
      lot.paid += pay
      this.cash -= pay
      this.emit({ type: 'pay', lot: lot.id, share: lot.paid / lot.cost })
      if (lot.paid >= lot.cost * 0.9999) this.build(lot)
    }
    if (!leaving) this.exit = 0
  }

  private build(lot: LotState) {
    lot.built = true
    this.emit({ type: 'built', lot: lot.id, kind: lot.kind })
    if (lot.kind === 'produto') {
      this.products++
      this.maxFilm += BLOW.productFilm
      this.film = Math.min(this.maxFilm, this.film + BLOW.productFilm * 2)
    }
    if (lot.kind === 'circular') {
      this.deals++
      this.maxFilm -= BLOW.circularFilm
      this.film = Math.min(this.film, this.maxFilm)
      this.earn(lot.cost + this.goal * BLOW.circularGoal, lot.x, lot.z)
    }
  }

  private ring() {
    this.bell = 0
    if (this.round === LAST) return this.finish(this.solid ? 'pousou' : 'trilhao')
    this.round++
    this.raised = 0
    this.film = Math.min(this.maxFilm, this.film + BLOW.roundHeal)
    this.nextThreat = Math.max(this.nextThreat, 4)
    // As promessas antigas são reavaliadas pela rodada nova.
    for (const c of this.coins) c.value = ROUNDS[this.round].coin
    for (let i = 0; i < 6; i++) this.dropPromise()
    this.emit({ type: 'round', round: this.round })
    this.publish()
  }

  // --- realidade ---

  private spawnThreats(dt: number) {
    this.nextThreat -= dt
    if (this.nextThreat > 0) return
    const { every, threats } = ROUNDS[this.round]
    this.nextThreat = every * (0.8 + this.rng() * 0.4)
    const list = Object.entries(threats) as [ThreatKind, number][]
    let pick = this.rng() * list.reduce((n, [, w]) => n + w, 0)
    let kind = list.find(([, w]) => (pick -= w) < 0)?.[0] ?? 'agulha'
    const gpus = this.lots.filter((l) => l.built && l.kind === 'gpu')
    if (kind === 'conta' && !gpus.length) kind = 'agulha'
    const angle = this.rng() * Math.PI * 2
    const t: Threat = { id: ++this.ids, kind, x: 0, z: 0, angle, left: 0, total: 1, hits: 0, push: { x: 0, z: 0 } }
    if (kind === 'agulha') t.left = BLOW.needleTime + BLOW.needleTimePerRound * this.round
    if (kind === 'baleia') {
      t.left = BLOW.whaleStay
      Object.assign(t, this.rim(angle, 2))
    }
    if (kind === 'conta') {
      const from = gpus[Math.floor(this.rng() * gpus.length)]
      t.left = 14
      t.x = from.x
      t.z = from.z
    }
    if (kind === 'juros') {
      const p = this.player
      t.left = BLOW.anvilTime
      t.x = p.x + Math.sin(p.yaw) * p.speed * 0.7
      t.z = p.z + Math.cos(p.yaw) * p.speed * 0.7
    }
    t.total = t.left
    if (kind === 'agulha') this.placeNeedle(t)
    this.threats.push(t)
    this.emit({ type: 'threat', kind, id: t.id })
  }

  private placeNeedle(t: Threat) {
    const at = this.rim(t.angle, -(t.left / t.total) * 60)
    t.x = at.x
    t.z = at.z
  }

  private moveThreats(dt: number) {
    const p = this.player
    for (const t of [...this.threats]) {
      t.left -= dt
      t.x += t.push.x * dt
      t.z += t.push.z * dt
      t.push.x *= Math.exp(-4 * dt)
      t.push.z *= Math.exp(-4 * dt)
      if (t.kind === 'agulha') {
        this.placeNeedle(t)
        if (t.left <= 0) this.puncture(t)
      } else if (t.kind === 'baleia') {
        const food = this.coins.reduce<Coin | null>((best, c) => (!best || Math.hypot(c.x - t.x, c.z - t.z) < Math.hypot(best.x - t.x, best.z - t.z) ? c : best), null)
        if (food) this.chase(t, food, BLOW.whaleSpeed, dt)
        this.coins = this.coins.filter((c) => Math.hypot(c.x - t.x, c.z - t.z) > 2.6)
        if (t.left <= 0) this.drop(t)
      } else if (t.kind === 'conta') {
        this.chase(t, p, (BLOW.speed + BLOW.speedPerRound * this.round) * BLOW.billSpeed, dt)
        if (Math.hypot(t.x - p.x, t.z - p.z) < 1.8) this.rob(t, BLOW.billTax)
        else if (t.left <= 0) this.drop(t)
      } else if (t.left <= 0) {
        if (Math.hypot(t.x - p.x, t.z - p.z) < BLOW.anvilReach) {
          p.stun = BLOW.stun
          this.rob(t, BLOW.anvilTax)
        } else {
          this.dodged++
          this.drop(t)
          this.emit({ type: 'repelled', kind: 'juros', x: t.x, z: t.z, by: 'voce' })
        }
      }
    }
  }

  private chase(t: Threat, to: { x: number; z: number }, speed: number, dt: number) {
    const [dx, dz] = [to.x - t.x, to.z - t.z]
    const d = Math.hypot(dx, dz)
    if (d < 0.1) return
    const step = Math.min(d, speed * dt)
    t.x += (dx / d) * step
    t.z += (dz / d) * step
    t.angle = Math.atan2(dx, dz)
  }

  private drop(t: Threat) {
    this.threats = this.threats.filter((o) => o !== t)
  }

  private rob(t: Threat, share: number) {
    const amount = this.cash * share
    this.cash -= amount
    this.combo = 0
    this.drop(t)
    this.emit({ type: 'robbed', kind: t.kind, amount })
  }

  private puncture(t: Threat) {
    this.drop(t)
    this.holes.push({ id: t.id, angle: t.angle, patch: 0 })
    this.emit({ type: 'hole', ...this.rim(t.angle) })
    this.hurt(BLOW.hit)
  }

  private towers(dt: number) {
    for (const lot of this.lots) {
      if (!lot.built || lot.kind !== 'assessoria') continue
      lot.timer -= dt
      if (lot.timer > 0) continue
      const target = this.threats.find((t) => t.kind !== 'juros' && Math.hypot(t.x - lot.x, t.z - lot.z) < BLOW.towerReach)
      if (!target) continue
      lot.timer = BLOW.towerEvery
      this.repel(target, 'torre')
    }
  }

  private leak(dt: number) {
    const p = this.player
    const rate = (BLOW.leak + BLOW.leakPerRound * this.round) * Math.max(0.3, 1 - this.products * BLOW.productLeak)
    this.holes = this.holes.filter((h) => {
      const at = this.rim(h.angle)
      const near = Math.hypot(at.x - p.x, at.z - p.z) < BLOW.patchReach
      h.patch = near ? h.patch + dt / BLOW.patchTime : Math.max(0, h.patch - dt)
      if (h.patch < 1) return true
      this.patches++
      this.film = Math.min(this.maxFilm, this.film + 3)
      this.emit({ type: 'patched', ...at })
      return false
    })
    if (this.holes.length) this.hurt(this.holes.length * rate * dt)
    else this.film = Math.min(this.maxFilm, this.film + dt * 0.35)
  }

  private hurt(amount: number) {
    const was = this.film
    this.film = Math.max(0, was - amount)
    for (const level of FILM_LEVELS) if (was > level && this.film <= level) this.emit({ type: 'film', level })
    if (this.film <= 0) this.finish('estourou')
  }

  private finish(ending: BlowEndingId) {
    if (this.over) return
    this.over = ending
    this.publish()
    this.emit({ type: 'over', ending })
  }

  // --- saída ---

  private snap(): BlowHud {
    return {
      round: this.round, cash: this.cash, value: this.value, progress: this.progress, ready: this.ready,
      film: this.film, maxFilm: this.maxFilm, holes: this.holes.length, products: this.products, combo: this.combo,
      breath: 1 - this.breathLeft / BLOW.breathEvery, time: this.time,
      canLeave: this.lots.some((l) => l.kind === 'ipo' && this.isOpen(l)),
      over: this.over, dodged: this.dodged, patched: this.patches, deals: this.deals,
    }
  }

  private publish() {
    this.hudLeft = 0.1
    this.hud = this.snap()
    for (const fn of this.listeners) fn()
  }

  private emit(e: BlowEvent) {
    for (const fn of this.handlers) fn(e)
  }
}
