import {
  ACT_START,
  BASE_GAIN,
  CIRCUIT,
  COLLAPSE_DURATION,
  COMBO,
  COMMISSION,
  EFFECTS,
  GOAL_VALUATION,
  LAP_BONUS,
  PRESSURE,
  PRODUCT,
  SPIN_COOLDOWN,
  START_VALUATION,
  THREAT_SCRIPT,
  THREAT_TIMING,
  THREATS,
  UPGRADES,
} from './config'
import type { ActId, EndingId, GameEvent, GameState, ThreatId, UpgradeId } from './types'

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/** De quanto em quanto tempo o tick publica um novo snapshot para a interface. */
const PUBLISH_EVERY = 0.05

export function createInitialState(): GameState {
  return {
    status: 'playing',
    ending: null,
    time: 0,
    act: 1,
    valuation: START_VALUATION,
    peakValuation: START_VALUATION,
    cash: 0,
    pressure: 4,
    cracks: 0,
    realValue: 0,
    productProgress: null,
    combo: 1,
    maxCombo: 1,
    hop: 0,
    spins: 0,
    laps: 0,
    threatsBeaten: 0,
    threat: null,
    owned: {},
    cashOutUnlocked: false,
    reachedGoal: false,
  }
}

export function upgradeCost(state: Pick<GameState, 'owned'>, id: UpgradeId): number {
  const rule = UPGRADES[id]
  return rule.cost * (rule.repeat ?? 1) ** (state.owned[id] ?? 0)
}

export function canBuy(state: GameState, id: UpgradeId): boolean {
  const rule = UPGRADES[id]
  const soldOut = !rule.repeat && !!state.owned[id]
  return state.status === 'playing' && !soldOut && state.act >= rule.act && state.cash >= upgradeCost(state, id)
}

/** Motor do jogo: sem DOM, sem React, sem textos. Tempo entra por `tick`, ações por métodos. */
export class Game {
  private s = createInitialState()
  private snapshot = { ...this.s }
  private subscribers = new Set<() => void>()
  private listeners = new Set<(e: GameEvent) => void>()
  private rng: () => number

  private sinceSpin = 99
  private comboTimer = 0
  private autoTimer = 0
  private publishTimer = 0
  private collapseTimer = 0
  private finalFloor = PRESSURE.floor[5]
  private threatTimer = Infinity
  private threatKey = 0
  private script: ThreatId[] = []
  private lastThreat: ThreatId | null = null

  constructor(rng: () => number = Math.random) {
    this.rng = rng
  }

  subscribe = (fn: () => void) => {
    this.subscribers.add(fn)
    return () => void this.subscribers.delete(fn)
  }

  getSnapshot = (): GameState => this.snapshot

  on(fn: (e: GameEvent) => void) {
    this.listeners.add(fn)
    return () => void this.listeners.delete(fn)
  }

  tick(dt: number) {
    const s = this.s
    if (s.status === 'over') return
    s.time += s.status === 'playing' ? dt : 0

    if (s.status === 'collapsing') {
      this.collapseTimer -= dt
      if (this.collapseTimer <= 0) {
        s.status = 'over'
        this.publish()
        this.emit({ type: 'over', ending: s.ending! })
      }
      return
    }

    this.sinceSpin += dt
    this.tickCombo(dt)
    this.tickAutoSpin(dt)
    this.tickProduct(dt)
    this.tickThreat(dt)
    this.tickPressure(dt)

    this.publishTimer += dt
    if (this.publishTimer >= PUBLISH_EVERY) this.publish()
  }

  /** Empurra o pacote de US$ 10 bi até o próximo prédio. */
  spin() {
    if (this.s.status !== 'playing' || this.sinceSpin < SPIN_COOLDOWN) return
    this.sinceSpin = 0
    this.comboTimer = 0
    this.doSpin(false)
    this.publish()
  }

  buy(id: UpgradeId): boolean {
    const s = this.s
    if (!canBuy(s, id)) return false
    s.cash -= upgradeCost(s, id)
    this.grant(id)
    this.publish()
    return true
  }

  startProduct() {
    const s = this.s
    if (s.status !== 'playing' || s.productProgress !== null || s.realValue >= 100) return
    s.productProgress = 0
    this.emit({ type: 'productStart' })
    this.publish()
  }

  /** Opção 0 é "no braço" (vários toques); opção 1 resolve na hora, com um preço. */
  counter(option: 0 | 1): boolean {
    const s = this.s
    const t = s.threat
    if (!t || s.status !== 'playing') return false
    const rule = THREATS[t.id].options[option]

    if (option === 0) {
      const taps = t.taps + 1
      if (taps < t.tapsNeeded) {
        s.threat = { ...t, taps }
        this.emit({ type: 'threatTap', id: t.id })
        this.publish()
        return true
      }
    } else if (rule.cost) {
      if (s.cash < rule.cost) return false
      s.cash -= rule.cost
    }

    const gain = s.valuation * (rule.gain ?? 0)
    s.threat = null
    s.threatsBeaten++
    this.scheduleThreat()
    this.emit({ type: 'threatWon', id: t.id, option, gain })
    if (rule.grants) this.grant(rule.grants)
    if (rule.pressure) this.addPressure(rule.pressure)
    if (gain) this.addValuation(gain)
    this.publish()
    return true
  }

  cashOut() {
    if (this.s.status !== 'playing' || !this.s.cashOutUnlocked) return
    this.collapse('lobo')
  }

  // --- regras internas ---

  private doSpin(auto: boolean) {
    const s = this.s
    const circular = s.act >= 2
    const hops = circular ? CIRCUIT.length : 2
    const hop = s.hop % hops
    const from = CIRCUIT[hop]
    const to = CIRCUIT[(hop + 1) % hops]
    s.hop = (hop + 1) % hops
    s.spins += auto ? 0 : 1

    const multiplier = this.gainMultiplier()
    let gain = this.baseGain() * multiplier
    const lap = s.hop === 0
    this.emit({ type: 'spin', gain, combo: s.combo, from, to, pipe: circular ? hop : 0, reverse: !circular && hop === 1, auto })

    if (lap) {
      s.laps++
      const max = COMBO.max[s.act] + (s.owned.slides ? EFFECTS.slidesCombo : 0)
      const comboUp = !auto && s.combo < max
      if (comboUp) s.combo++
      s.maxCombo = Math.max(s.maxCombo, s.combo)
      const bonus = this.baseGain() * multiplier * LAP_BONUS * (s.owned.ecossistema ? EFFECTS.ecossistemaLap : 1)
      gain += bonus
      this.emit({ type: 'lap', gain: bonus, combo: s.combo, comboUp })
    }

    s.cash += gain * COMMISSION
    let heat = PRESSURE.perSpin[s.act] * (1 + PRESSURE.perComboLevel * (s.combo - 1))
    if (s.owned.agi) heat *= EFFECTS.agiPressure
    if (s.owned.contabilidade) heat *= EFFECTS.contabilidadePressure
    this.addPressure(auto ? heat * 0.4 : heat)
    this.addValuation(gain)
  }

  private baseGain() {
    const { act, valuation } = this.s
    return act === 1 ? clamp(valuation * 0.025, 0.1e9, BASE_GAIN[1]) : BASE_GAIN[act]
  }

  private gainMultiplier() {
    const s = this.s
    let m = 1 + COMBO.bonusPerLevel * (s.combo - 1)
    if (s.owned.jaqueta) m *= EFFECTS.jaquetaGain
    if (s.owned.agi) m *= EFFECTS.agiGain
    if (s.threat) m *= THREATS[s.threat.id].gainMultiplier
    return m
  }

  private grant(id: UpgradeId) {
    const s = this.s
    s.owned = { ...s.owned, [id]: (s.owned[id] ?? 0) + 1 }
    if (id === 'divida') this.addPressure(-EFFECTS.dividaRelief)
    this.emit({ type: 'upgrade', id })
  }

  private addValuation(delta: number) {
    const s = this.s
    if (s.status !== 'playing') return
    s.valuation = Math.max(START_VALUATION, s.valuation + delta)
    s.peakValuation = Math.max(s.peakValuation, s.valuation)
    while (s.act < 5 && s.valuation >= ACT_START[(s.act + 1) as ActId]) this.enterAct((s.act + 1) as ActId)
    if (!s.reachedGoal && s.valuation >= GOAL_VALUATION) {
      s.reachedGoal = true
      this.emit({ type: 'goal' })
    }
  }

  private enterAct(act: ActId) {
    const s = this.s
    s.act = act
    if (act === 2) s.hop = 0
    if (act === 5) s.cashOutUnlocked = true
    this.script = [...THREAT_SCRIPT[act]]
    if (!s.threat) this.threatTimer = THREAT_TIMING.firstDelay
    this.emit({ type: 'act', act })
  }

  private addPressure(delta: number) {
    const s = this.s
    if (s.status !== 'playing') return
    s.pressure = clamp(s.pressure + delta, 0, 100)
    const levels = PRESSURE.crackLevels
    while (s.cracks < levels.length && s.pressure >= levels[s.cracks]) this.emit({ type: 'crack', level: ++s.cracks })
    while (s.cracks > 0 && s.pressure < levels[s.cracks - 1] - PRESSURE.crackHysteresis) s.cracks--
    if (s.pressure >= 100) this.collapse(s.realValue >= 100 ? 'singularidade' : 'ultimo')
  }

  private tickPressure(dt: number) {
    const s = this.s
    if (s.act === 5) this.finalFloor += PRESSURE.finalFloorPerSecond * dt
    const floor = s.act === 5 ? this.finalFloor : PRESSURE.floor[s.act]
    const cooling = this.sinceSpin > PRESSURE.idleAfter ? PRESSURE.coolIdle : PRESSURE.coolSpinning
    if (s.pressure > floor) this.addPressure(-Math.min(cooling * dt, s.pressure - floor))
    else this.addPressure(Math.min(4 * dt, floor - s.pressure))

    if (s.act === 5 && s.pressure > PRESSURE.suddenDeathFrom) {
      const danger = (s.pressure - PRESSURE.suddenDeathFrom) / (100 - PRESSURE.suddenDeathFrom)
      if (this.rng() < danger * PRESSURE.suddenDeathMaxPerSecond * dt) this.addPressure(100)
    }
  }

  private tickCombo(dt: number) {
    const s = this.s
    if (s.combo <= 1) return
    this.comboTimer += dt
    const window = COMBO.window * (s.owned.slides ? EFFECTS.slidesWindow : 1)
    if (this.comboTimer < window) return
    this.comboTimer -= COMBO.decayEvery
    s.combo--
    if (s.combo === 1) this.emit({ type: 'comboLost' })
  }

  private tickAutoSpin(dt: number) {
    if (!this.s.owned.estagiario) return
    this.autoTimer += dt
    if (this.autoTimer < 1 / EFFECTS.autoSpinsPerSecond) return
    this.autoTimer = 0
    this.doSpin(true)
  }

  private tickProduct(dt: number) {
    const s = this.s
    if (s.productProgress === null) return
    s.productProgress += dt / PRODUCT.duration
    if (s.productProgress < 1) return
    s.productProgress = null
    s.realValue = Math.min(100, s.realValue + PRODUCT.valuePerUnit)
    const loss = s.valuation * PRODUCT.valuationLoss
    this.emit({ type: 'productDone', realValue: s.realValue, loss })
    this.addValuation(-loss)
    this.addPressure(-PRODUCT.pressureRelief)
  }

  private tickThreat(dt: number) {
    const s = this.s
    if (!s.threat) {
      this.threatTimer -= dt
      if (this.threatTimer <= 0) this.startThreat()
      return
    }
    const rule = THREATS[s.threat.id]
    if (rule.pressurePerSecond) {
      const softened = s.threat.id === 'geronimo' && s.owned.lobista ? EFFECTS.lobistaRate : 1
      this.addPressure(rule.pressurePerSecond * softened * dt)
      if (s.status !== 'playing') return
    }
    const timeLeft = s.threat.timeLeft - dt
    if (timeLeft > 0) {
      s.threat = { ...s.threat, timeLeft }
      return
    }
    const { id } = s.threat
    const loss = s.valuation * rule.loss
    s.threat = null
    this.scheduleThreat()
    this.emit({ type: 'threatLost', id, loss })
    this.addValuation(-loss)
    this.addPressure(rule.lossPressure)
  }

  private startThreat() {
    const s = this.s
    const available = (id: ThreatId) => s.act >= THREATS[id].act && !(id === 'apagao' && s.owned.usina)
    let id = this.script.shift()
    while (id && !available(id)) id = this.script.shift()
    if (!id) {
      const pool = (Object.keys(THREATS) as ThreatId[]).filter((t) => available(t) && t !== this.lastThreat)
      id = pool[Math.floor(this.rng() * pool.length)]
    }
    if (!id) return this.scheduleThreat()

    const rule = THREATS[id]
    this.lastThreat = id
    s.threat = {
      id,
      key: ++this.threatKey,
      timeLeft: rule.duration,
      duration: rule.duration,
      taps: 0,
      tapsNeeded: id === 'geronimo' && s.owned.lobista ? 2 : rule.options[0].taps,
    }
    this.emit({ type: 'threatStart', id })
  }

  private scheduleThreat() {
    this.threatTimer = THREAT_TIMING.gap[this.s.act] + this.rng() * THREAT_TIMING.jitter
  }

  private collapse(ending: EndingId) {
    const s = this.s
    s.status = 'collapsing'
    s.ending = ending
    s.threat = null
    s.productProgress = null
    this.collapseTimer = COLLAPSE_DURATION
    this.publish()
    this.emit({ type: 'collapse', ending })
  }

  private emit(e: GameEvent) {
    for (const fn of this.listeners) fn(e)
  }

  private publish() {
    this.publishTimer = 0
    this.snapshot = { ...this.s }
    for (const fn of this.subscribers) fn()
  }
}
