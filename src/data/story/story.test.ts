import { describe, expect, it } from 'vitest'
import { OPENS } from '../../engine/story/config'
import { Story, holds } from '../../engine/story/story'
import type { CampaignId, Choice, Condition, Goto, StoryNode, TalkId } from '../../engine/story/types'
import { CAMPAIGNS, conceptsIn } from './campaigns'
import { CONCEPTS } from './concepts'

it('todo conceito do caderninho pode ser aprendido em alguma história', () => {
  const learned = Object.values(CAMPAIGNS).flatMap((c) => conceptsIn(c.script))
  expect(Object.keys(CONCEPTS).filter((c) => !learned.includes(c as never))).toEqual([])
})

describe.each(Object.keys(CAMPAIGNS) as CampaignId[])('campanha %s', (campaign) => {
const { script: SCRIPT, endings, epilogues, headlines, chapters } = CAMPAIGNS[campaign]
const talks = Object.keys(SCRIPT.dialogues) as TalkId[]
const nodes = talks.flatMap((t) => Object.entries(SCRIPT.dialogues[t].nodes).map(([id, n]) => ({ t, id, n })))
const targets = (g?: Goto) => (!g ? [] : typeof g === 'string' ? [g] : g.map((x) => x.to))
const choicesOf = (n: StoryNode): Choice[] => n.choices ?? []

describe('roteiro', () => {
  it('todo caminho leva a uma fala que existe, e toda fala é alcançável', () => {
    for (const t of talks) {
      const { entries, nodes: all } = SCRIPT.dialogues[t]
      const reached = new Set(entries.map((e) => e.node))
      if (SCRIPT.lapEnd?.talk === t) reached.add(SCRIPT.lapEnd.node)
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
      ...epilogues.flat().map((e) => e.when),
      ...headlines.map((h) => (h.flag ? { all: [h.flag] } : undefined)),
      ...chapters.map((c) => ({ all: [c.done] })),
      ...SCRIPT.timeout.map((t) => t.when),
    ]
    const read = conditions.flatMap((c) => [...(c?.all ?? []), ...(c?.none ?? []), ...(c?.any ?? [])])
    expect(read.filter((f) => !set.has(f))).toEqual([])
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

  it('todos os finais são alcançáveis jogando ao acaso', () => {
    const tally: Record<string, number> = {}
    for (const r of runs) tally[r.ending!] = (tally[r.ending!] ?? 0) + 1
    expect(Object.keys(tally).sort()).toEqual(Object.keys(endings).sort())
  })

  it('todo final tem um epílogo por grupo obrigatório', () => {
    for (const r of runs.slice(0, 200)) {
      const lines = epilogues.map((g) => g.find((e) => (!e.when?.endings || e.when.endings.includes(r.ending!)) && holds(r, e.when)))
      expect(lines.filter(Boolean).length).toBeGreaterThanOrEqual(4)
    }
  })
})

describe('mapa e história andam juntos', () => {
  it('nunca falta novidade dentro da bolha, a não ser que a cidade inteira já esteja aberta', () => {
    for (let seed = 1; seed < 160; seed++) {
      const rng = seeded(seed * 104729)
      const story = new Story(SCRIPT)
      const pick = <T,>(list: T[]) => list[Math.floor(rng() * list.length)]
      for (let step = 0; step < 400 && story.getSnapshot().phase === 'livre'; step++) {
        const s = story.getSnapshot()
        if (s.talk) {
          const open = story.choices().filter((c) => !c.locked)
          if (open.length) story.choose(pick(open).index)
          else story.advance()
          continue
        }
        // Só procura gente que o jogo sugere, sem deixar o relógio ajudar.
        const news = talks.filter((t) => story.hasNews(t))
        if (!news.length) {
          expect(s.level, `semente ${seed}: ${s.flags}`).toBeGreaterThanOrEqual(campaign === 'limonada' ? 3 : 4)
          break
        }
        for (const t of news) if (story.runTarget() !== t) expect(OPENS[t]).toBeLessThanOrEqual(s.level)
        story.interact(pick(news))
      }
    }
  })

  it('cada capítulo pendente tem alguém esperando no lugar indicado', () => {
    if (!chapters.length) return
    for (let seed = 1; seed < 160; seed++) {
      const rng = seeded(seed * 7907)
      const story = new Story(SCRIPT)
      for (let step = 0; step < 300 && story.getSnapshot().phase === 'livre'; step++) {
        const s = story.getSnapshot()
        if (s.talk) {
          const open = story.choices().filter((c) => !c.locked)
          if (open.length) story.choose(open[Math.floor(rng() * open.length)].index)
          else story.advance()
          continue
        }
        const next = chapters.find((c) => !s.flags.includes(c.done))
        if (!next) break
        // Depois do convite, o capítulo da festa continua no iate.
        const at = next.done === 'c4' && s.flags.includes('convite') ? 'iate' : next.at
        expect(story.hasNews(at), `${next.title} em ${at}: ${s.flags}`).toBe(true)
        story.interact(at)
      }
    }
  })
})
})
