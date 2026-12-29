import { describe, expect, it } from 'vitest'
import { RUN, RUN_CIRCUIT, STORY } from './config'
import { Story } from './story'
import type { Dialogue, Script, TalkId } from './types'

/** Roteiro mínimo, para testar as regras sem depender do texto do jogo. */
function script(extra: Partial<Record<TalkId, Dialogue>> = {}): Script {
  const blank: Dialogue = { entries: [{ node: 'a' }], nodes: { a: { who: 'narrador', text: 'x' } } }
  const ids: TalkId[] = ['cida', 'dante', 'couro', 'sammy', 'leo', 'masa', 'urso', 'geronimo', 'bia', 'favorino', 'dario', 'nilo', 'barraca', 'banco', 'cofre', 'galpao', 'iate', 'heliponto']
  return { hero: 'voce', autoGrow: true, riskPerSecond: 0.04, timeout: [{ when: { all: ['assinou'] }, ending: 'laranja' }, { ending: 'plateia' }], dialogues: { ...(Object.fromEntries(ids.map((i) => [i, blank])) as Record<TalkId, Dialogue>), ...extra }, lapEnd: { talk: 'dante', node: 'a' } }
}
const choice = (effects: object): Dialogue => ({
  entries: [{ node: 'a' }],
  nodes: { a: { who: 'cida', text: 'x', choices: [{ text: 'sim', effects }, { text: 'caro', need: { pocket: 1e9 }, hint: 'falta' }, { text: 'segredo', need: { all: ['z'] } }] } },
})

describe('motor da história', () => {
  it('mostra opções trancadas com dica, esconde as sem dica e recusa as duas', () => {
    const s = new Story(script({ cida: choice({ pocket: 10 }) }))
    s.interact('cida')
    expect(s.choices().map((c) => c.locked)).toEqual([undefined, 'falta'])
    s.choose(1)
    s.choose(2)
    expect(s.getSnapshot().talk).not.toBeNull()
    s.choose(0)
    expect(s.getSnapshot()).toMatchObject({ talk: null, pocket: STORY.startPocket + 10 })
  })

  it('a mala segue o circuito, paga no fim e o bônus depende do prazo', () => {
    for (const late of [false, true]) {
      const s = new Story(script({ cida: choice({ startRun: true }) }))
      const grown: number[] = []
      s.on((e) => e.type === 'grow' && grown.push(e.level))
      s.interact('cida')
      s.choose(0)
      if (late) s.tick(RUN.seconds + 1)
      expect(grown).toEqual([STORY.runLevel])
      for (const stop of RUN_CIRCUIT) {
        expect(s.runTarget()).toBe(stop)
        s.interact(stop)
      }
      expect(s.getSnapshot()).toMatchObject({ laps: 1, run: null, pocket: STORY.startPocket + RUN.pay + (late ? 0 : RUN.onTimeBonus) })
    }
  })

  it('no estouro o papel some, o bolso fica e o tempo decide quem não decidiu', () => {
    const s = new Story(script({ cida: choice({ paper: 5e9, pocket: 7, set: ['assinou'], risk: 200 }) }))
    s.interact('cida')
    s.choose(0)
    expect(s.getSnapshot()).toMatchObject({ phase: 'estouro', paper: 0, pocket: STORY.startPocket + 7 })
    s.tick(STORY.crashSeconds + 1)
    expect(s.getSnapshot()).toMatchObject({ phase: 'fim', ending: 'laranja' })
  })

  it('o tempo para durante as conversas', () => {
    const s = new Story(script())
    s.interact('cida')
    s.tick(10)
    expect(s.getSnapshot().time).toBe(0)
  })

  it('cada limão de ouro vale uma vez só', () => {
    const s = new Story(script())
    s.collect(3)
    s.collect(3)
    expect(s.getSnapshot().pocket).toBe(STORY.startPocket + STORY.lemonValue)
  })

  it('fora da bolha não há com quem falar; ela cresce com risco e nunca encolhe', () => {
    const s = new Story(script({ cida: choice({ grow: 1 }), dante: choice({ risk: 20 }), couro: choice({ risk: -30 }) }))
    s.interact('dante')
    expect(s.getSnapshot().talk).toBeNull()
    const go = (id: TalkId) => {
      s.interact(id)
      s.choose(0)
    }
    go('cida')
    expect(s.getSnapshot().level).toBe(1)
    go('dante')
    expect(s.getSnapshot().level).toBe(2)
    go('couro')
    expect(s.getSnapshot()).toMatchObject({ level: 2, risk: 0 })
  })

  it('partida salva antes de o mapa crescer continua com a cidade inteira', () => {
    const { level: _, air: __, ...old } = new Story(script()).getSnapshot()
    expect(new Story(script(), old as never).getSnapshot().level).toBe(4)
  })
})
