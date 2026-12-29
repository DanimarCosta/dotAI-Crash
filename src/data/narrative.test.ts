import { describe, expect, it } from 'vitest'
import { ACTS, COLLAPSE_LINES, CRACK_LINES, FIRST_PRODUCT_LINE, GOAL_LINES, SECRET_HINTS } from './acts'
import { THREAT_TEXT } from './threats'
import { UPGRADE_TEXT } from './upgrades'

const MAX_WORDS = 15

const balloons = [
  ...Object.values(ACTS).flatMap((a) => [a.banner, ...a.lines.map((l) => l.text)]),
  ...GOAL_LINES.map((l) => l.text),
  ...SECRET_HINTS.map((h) => h.line.text),
  ...Object.values(CRACK_LINES).map((l) => l.text),
  ...Object.values(COLLAPSE_LINES).flat().map((l) => l.text),
  ...Object.values(THREAT_TEXT).flatMap((t) => [t.shout, t.won[0].text, t.won[1].text, t.lost.text]),
  ...Object.values(UPGRADE_TEXT).map((u) => u.quip),
  FIRST_PRODUCT_LINE.text,
]

describe('ritmo cômico', () => {
  it.each(balloons)('cabe em 15 palavras: %s', (text) => {
    expect(text.split(/\s+/).length).toBeLessThanOrEqual(MAX_WORDS)
  })
})
