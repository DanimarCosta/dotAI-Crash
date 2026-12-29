import { MAX_LEVEL, OPENS, RUN, RUN_CIRCUIT, STORY } from './config'
import type {
  Choice, Condition, Effects, Entry, Goto, NpcId, Script, StoryEvent, StoryNode, StoryState, TalkId,
} from './types'

const NPCS: NpcId[] = ['cida', 'dante', 'couro', 'sammy', 'leo', 'masa', 'urso', 'geronimo', 'bia', 'favorino', 'dario', 'nilo']

export function createStoryState(): StoryState {
  return {
    phase: 'livre',
    pocket: STORY.startPocket,
    paper: 0,
    risk: 6,
    level: 0,
    air: 0,
    trust: Object.fromEntries(NPCS.map((n) => [n, 0])) as Record<NpcId, number>,
    flags: [],
    evidence: [],
    concepts: [],
    lastro: 0,
    laps: 0,
    run: null,
    time: 0,
    crashTimeLeft: STORY.crashSeconds,
    talk: null,
    ending: null,
    lemons: [],
  }
}

export function holds(s: StoryState, c?: Condition): boolean {
  if (!c) return true
  const has = (f: string) => s.flags.includes(f)
  return (
    (!c.all || c.all.every(has)) &&
    (!c.none || !c.none.some(has)) &&
    (!c.any || c.any.some(has)) &&
    (!c.trust || Object.entries(c.trust).every(([id, min]) => s.trust[id as NpcId] >= min)) &&
    s.pocket >= (c.pocket ?? 0) &&
    s.evidence.length >= (c.evidence ?? 0) &&
    (!c.lacks || !c.lacks.some((e) => s.evidence.includes(e))) &&
    s.lastro >= (c.lastro ?? 0) &&
    s.laps >= (c.laps ?? 0) &&
    s.risk >= (c.riskMin ?? 0) &&
    (!c.phase || s.phase === c.phase)
  )
}

export interface ChoiceView {
  /** Índice em `node.choices`. */
  index: number
  text: string
  locked?: string
}

/**
 * Motor da história: um grafo de conversas com condições e efeitos.
 * Não conhece texto, 3D nem React. O roteiro chega pelo construtor.
 */
export class Story {
  private s: StoryState
  private snapshot: StoryState
  readonly script: Script
  private subscribers = new Set<() => void>()
  private listeners = new Set<(e: StoryEvent) => void>()
  private publishTimer = 0

  constructor(script: Script, saved?: StoryState | null) {
    this.script = script
    const base = createStoryState()
    this.s = base
    if (saved) {
      // Partidas salvas antes de o mapa crescer já tinham a cidade inteira.
      this.s = { ...base, ...structuredClone(saved), level: (saved as Partial<StoryState>).level ?? MAX_LEVEL, talk: null }
      this.s.trust = { ...base.trust, ...this.s.trust }
    }
    this.snapshot = { ...this.s }
  }

  getSnapshot = () => this.snapshot

  subscribe = (fn: () => void) => {
    this.subscribers.add(fn)
    return () => void this.subscribers.delete(fn)
  }

  on(fn: (e: StoryEvent) => void) {
    this.listeners.add(fn)
    return () => void this.listeners.delete(fn)
  }

  /** O tempo para durante as conversas: ninguém perde por ler devagar. */
  tick(dt: number) {
    const s = this.s
    if (s.phase === 'fim' || s.talk) return
    s.time += dt
    if (s.run) s.run = { ...s.run, timeLeft: Math.max(0, s.run.timeLeft - dt) }
    if (s.phase === 'livre' && s.flags.includes('aberto')) this.addRisk(this.script.riskPerSecond * dt)
    if (s.phase === 'estouro') {
      s.crashTimeLeft -= dt
      if (s.crashTimeLeft <= 0) this.end(this.script.timeout.find((t) => holds(s, t.when))!.ending)
    }
    this.publishTimer += dt
    if (this.publishTimer > 0.2) this.publish()
  }

  entryFor(id: TalkId): Entry | undefined {
    return this.script.dialogues[id].entries.find((e) => holds(this.s, e.when))
  }

  /** Destino atual da mala, se houver. */
  runTarget(): NpcId | null {
    return this.s.run ? RUN_CIRCUIT[this.s.run.step] : null
  }

  /** A bolha já alcança este lugar? Depois do estouro não há mais borda. */
  isOpen(id: TalkId): boolean {
    return this.s.phase !== 'livre' || this.s.level >= OPENS[id]
  }

  hasNews(id: TalkId): boolean {
    if (!this.isOpen(id)) return false
    return this.runTarget() === id || !!this.entryFor(id)?.fresh
  }

  interact(id: TalkId) {
    const s = this.s
    if (s.talk || s.phase === 'fim' || !this.isOpen(id)) return
    if (this.runTarget() === id) return this.checkpoint(id as NpcId)
    const entry = this.entryFor(id)
    if (entry) this.open(id, entry.node)
  }

  /** Atualizado na hora, antes do próximo snapshot. */
  evidenceCount = () => this.s.evidence.length

  collect(lemon: number) {
    const s = this.s
    if (s.phase === 'fim' || s.lemons.includes(lemon)) return
    s.lemons = [...s.lemons, lemon]
    s.pocket += STORY.lemonValue
    this.emit({ type: 'lemon', found: s.lemons.length })
    this.publish()
  }

  node(): StoryNode | null {
    const { talk } = this.s
    return talk ? this.script.dialogues[talk.id].nodes[talk.node] : null
  }

  choices(): ChoiceView[] {
    return (this.node()?.choices ?? []).flatMap((c: Choice, index) => {
      if (holds(this.s, c.need)) return [{ index, text: c.text }]
      return c.hint ? [{ index, text: c.text, locked: c.hint }] : []
    })
  }

  choose(index: number) {
    const choice = this.node()?.choices?.[index]
    if (!choice || !holds(this.s, choice.need)) return
    const { talk } = this.s
    if (choice.effects) this.apply(choice.effects)
    if (this.s.talk === talk) this.follow(choice.goto)
  }

  /** Avança uma fala sem opções. */
  advance() {
    const node = this.node()
    if (!node || this.choices().length) return
    this.follow(node.goto)
  }

  // --- regras internas ---

  private open(id: TalkId, node: string) {
    this.s.talk = { id, node }
    const current = this.node()
    if (!current) throw new Error(`Nó inexistente: ${id}.${node}`)
    this.emit({ type: 'line', who: current.who })
    if (current.effects) this.apply(current.effects)
    this.publish()
  }

  private follow(goto?: Goto) {
    const { talk } = this.s
    if (!talk) return
    const next = typeof goto === 'string' ? goto : goto?.find((g) => holds(this.s, g.when))?.to
    if (next) return this.open(talk.id, next)
    this.s.talk = null
    this.publish()
    if (this.s.phase === 'livre' && this.s.risk >= 100) this.crash()
  }

  private checkpoint(at: NpcId) {
    const s = this.s
    const run = s.run!
    this.emit({ type: 'checkpoint', at, step: run.step })
    if (run.step < RUN_CIRCUIT.length - 1) {
      s.run = { ...run, step: run.step + 1 }
      return this.publish()
    }
    const onTime = run.timeLeft > 0
    const pay = RUN.pay + (onTime ? RUN.onTimeBonus : 0)
    s.run = null
    s.laps++
    this.emit({ type: 'lap', laps: s.laps, onTime, pay })
    this.apply({ pocket: pay, paper: RUN.paper, risk: RUN.risk, trust: { dante: 1 } })
    const { lapEnd } = this.script
    if (lapEnd) this.open(lapEnd.talk, lapEnd.node)
    else this.publish()
  }

  private apply(e: Effects) {
    const s = this.s
    if (e.pocket) s.pocket = Math.max(0, s.pocket + e.pocket)
    if (e.paperTimes && s.phase === 'livre') s.paper *= e.paperTimes
    if (e.paper && s.phase === 'livre') s.paper = Math.max(0, s.paper + e.paper)
    if (e.trust) {
      const trust = { ...s.trust }
      for (const [id, d] of Object.entries(e.trust)) {
        trust[id as NpcId] = Math.max(-STORY.trustMax, Math.min(STORY.trustMax, trust[id as NpcId] + d))
      }
      s.trust = trust
    }
    if (e.set) s.flags = [...new Set([...s.flags, ...e.set])]
    if (e.lastro) s.lastro = Math.min(3, s.lastro + e.lastro)
    if (e.dropEvidence) s.evidence = []
    if (e.evidence && !s.evidence.includes(e.evidence)) {
      s.evidence = [...s.evidence, e.evidence]
      this.emit({ type: 'evidence', id: e.evidence })
      this.inflate(STORY.airPerEvidence)
    }
    if (e.learn && !s.concepts.includes(e.learn)) {
      s.concepts = [...s.concepts, e.learn]
      this.emit({ type: 'learn', concept: e.learn })
      this.inflate(STORY.airPerConcept)
    }
    if (e.grow) this.growTo(e.grow)
    if (e.startRun) {
      this.growTo(STORY.runLevel)
      s.run = { step: 0, timeLeft: RUN.seconds }
      this.emit({ type: 'runStart' })
    }
    this.emit({ type: 'effects', effects: e })
    if (e.risk) this.addRisk(e.risk)
    if (e.crash) this.crash()
    if (e.ending) this.end(e.ending)
  }

  private addRisk(delta: number) {
    const s = this.s
    if (s.phase !== 'livre') return
    const before = s.risk
    s.risk = Math.max(0, Math.min(100, s.risk + delta))
    if (delta > 0) this.inflate(delta)
    for (const level of STORY.riskLevels) {
      if (before < level && s.risk >= level) this.emit({ type: 'riskLevel', level })
    }
    // No meio de uma conversa, o estouro espera a fala terminar.
    if (s.risk >= 100 && !s.talk) this.crash()
  }

  private inflate(air: number) {
    const s = this.s
    if (!this.script.autoGrow || s.level < 1 || s.phase !== 'livre') return
    s.air += air
    while (s.level < MAX_LEVEL && s.air >= STORY.airFor[s.level + 1]) this.growTo(s.level + 1)
  }

  private growTo(level: number) {
    const s = this.s
    if (level <= s.level || s.phase !== 'livre') return
    s.level = Math.min(MAX_LEVEL, level)
    s.air = Math.max(s.air, STORY.airFor[s.level] === Infinity ? 0 : STORY.airFor[s.level])
    this.emit({ type: 'grow', level: s.level })
  }

  private crash() {
    const s = this.s
    if (s.phase !== 'livre') return
    s.phase = 'estouro'
    s.risk = 100
    s.paper = 0
    s.run = null
    this.emit({ type: 'crash' })
    this.publish()
  }

  private end(id: NonNullable<StoryState['ending']>) {
    const s = this.s
    if (s.phase === 'fim') return
    s.phase = 'fim'
    s.ending = id
    s.talk = null
    this.publish()
    this.emit({ type: 'ending', id })
  }

  private emit(e: StoryEvent) {
    for (const fn of this.listeners) fn(e)
  }

  private publish() {
    this.publishTimer = 0
    this.snapshot = { ...this.s }
    for (const fn of this.subscribers) fn()
  }
}
