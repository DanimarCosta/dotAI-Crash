import { describe, expect, it } from 'vitest'
import { Story, holds } from '../../engine/story/story'
import type { Choice, Condition, Goto, StoryNode, TalkId } from '../../engine/story/types'
import { CONCEPTS } from './concepts'
import { SCRIPT } from './dialogues'
import { EPILOGUES, STORY_ENDINGS } from './endings'
import { STORY_HEADLINES } from './world'

const talks = Object.keys(SCRIPT.dialogues) as TalkId[]
const nodes = talks.flatMap((t) => Object.entries(SCRIPT.dialogues[t].nodes).map(([id, n]) => ({ t, id, n })))
const targets = (g?: Goto) => (!g ? [] : typeof g === 'string' ? [g] : g.map((x) => x.to))
const choicesOf = (n: StoryNode): Choice[] => n.choices ?? []

describe('roteiro', () => {
  it('todo caminho leva a uma fala que existe, e toda fala é alcançável', () => {
    for (const t of talks) {
      const { entries, nodes: all } = SCRIPT.dialogues[t]
      const reached = new Set(entries.map((e) => e.node))
      if (SCRIPT.lapEnd.talk === t) reached.add(SCRIPT.lapEnd.node)
      for (const n of Object.values(all)) for (const g of [n.goto, ...choicesOf(n).map((c) => c.goto)]) targets(g).forEach((id) => reached.add(id))
      expect([...reached].sort(), t).toEqual(Object.keys(all).sort())
    }
  })

  it('falas têm até 26 palavras e escolhas até 10', () => {
    for (const { t, id, n } of nodes) {
      expect(n.text.split(/\s+/).length, `${t}.${id}`).toBeLessThanOrEqual(26)
      for (const c of choicesOf(n)) expect(c.text.split(/\s+/).length, c.text).toBeLessThanOrEqual(10)
    }
  })

  it('toda marca lida é gravada por alguma escolha', () => {
    const set = new Set(nodes.flatMap(({ n }) => [n.effects, ...choicesOf(n).map((c) => c.effects)]).flatMap((e) => e?.set ?? []))
    const conditions: (Condition | undefined)[] = [
      ...talks.flatMap((t) => SCRIPT.dialogues[t].entries.map((e) => e.when)),
      ...nodes.flatMap(({ n }) => choicesOf(n).map((c) => c.need)),
      ...EPILOGUES.flat().map((e) => e.when),
      ...STORY_HEADLINES.map((h) => (h.flag ? { all: [h.flag] } : undefined)),
    ]
    const read = conditions.flatMap((c) => [...(c?.all ?? []), ...(c?.none ?? []), ...(c?.any ?? [])])
    expect(read.filter((f) => !set.has(f))).toEqual([])
  })

  it('todo conceito do caderninho pode ser aprendido', () => {
    const learned = new Set(nodes.flatMap(({ n }) => [n.effects, ...choicesOf(n).map((c) => c.effects)]).map((e) => e?.learn))
    expect(Object.keys(CONCEPTS).filter((c) => !learned.has(c as never))).toEqual([])
  })

  it('nenhuma conversa deixa o jogador preso', () => {
    for (const { t, id, n } of nodes) {
      if (!n.choices) continue
      const free = n.choices.some((c) => !c.need || (Object.keys(c.need).length === 1 && c.need.none))
      expect(free, `${t}.${id}`).toBe(true)
    }
  })
})

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

/** Joga ao acaso: anda até alguém, escolhe qualquer coisa, repete. */
function wander(seed: number) {
  const rng = seeded(seed)
  const story = new Story(SCRIPT)
  const pick = <T,>(list: T[]) => list[Math.floor(rng() * list.length)]
  story.interact('cida')
  for (let step = 0; step < 4000 && story.getSnapshot().phase !== 'fim'; step++) {
    const s = story.getSnapshot()
    if (s.talk) {
      const open = story.choices().filter((c) => !c.locked)
      if (open.length) story.choose(pick(open).index)
      else story.advance()
      continue
    }
    for (let t = 0; t < 12; t++) story.tick(1)
    story.interact(story.runTarget() && rng() < 0.7 ? story.runTarget()! : s.flags.includes('aberto') ? pick(talks) : 'cida')
  }
  return story.getSnapshot()
}

describe('história não linear', () => {
  const runs = Array.from({ length: 1500 }, (_, i) => wander(i * 7919 + 13))

  it('toda partida termina', () => {
    expect(runs.filter((r) => r.phase !== 'fim')).toHaveLength(0)
  })

  it('os oito finais são alcançáveis jogando ao acaso', () => {
    const tally: Record<string, number> = {}
    for (const r of runs) tally[r.ending!] = (tally[r.ending!] ?? 0) + 1
    expect(Object.keys(tally).sort()).toEqual(Object.keys(STORY_ENDINGS).sort())
  })

  it('todo final tem um epílogo por grupo obrigatório', () => {
    for (const r of runs.slice(0, 200)) {
      const lines = EPILOGUES.map((g) => g.find((e) => (!e.when?.endings || e.when.endings.includes(r.ending!)) && holds(r, e.when)))
      expect(lines.filter(Boolean).length).toBeGreaterThanOrEqual(4)
    }
  })
})
