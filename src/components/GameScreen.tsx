import { useEffect, useRef, useState } from 'react'
import { ACTS } from '../data/acts'
import { sfx } from '../engine/audio'
import type { Game } from '../engine/game'
import type { ActId, GameState } from '../engine/types'
import { ActionBar } from './ActionBar'
import { BubbleBoard } from './BubbleBoard'
import { confetti } from './Confetti'
import { Hud } from './Hud'
import { useGameEvents, useGameLoop, useGameState, useMediaQuery, useTension } from './hooks'
import { NewsTicker } from './NewsTicker'
import { Sky } from './Sky'
import { ThreatOverlay } from './ThreatOverlay'
import { VipPhoneChat } from './VipPhoneChat'

/** Liga cada evento do motor ao seu som e ao seu confete. */
function useJuice(game: Game) {
  useGameEvents(game, (e) => {
    switch (e.type) {
      case 'spin':
        if (!e.auto) sfx.coin(e.combo, game.getSnapshot().spins)
        return
      case 'lap':
        if (e.comboUp) sfx.lap(e.combo)
        return
      case 'act':
        sfx.bell(e.act === 5 ? 3 : 2)
        return confetti(110, 0.5, 0.4)
      case 'goal':
        sfx.bell(4)
        return confetti(320, 0.5, 0.4)
      case 'upgrade':
        return sfx.buy()
      case 'productStart':
        return sfx.pop()
      case 'productDone':
        return sfx.product()
      case 'threatStart':
        return e.id === 'apagao' ? sfx.powerDown() : sfx.alarm()
      case 'threatTap': {
        const t = game.getSnapshot().threat
        return sfx.tap(t ? t.taps / t.tapsNeeded : 1)
      }
      case 'threatWon':
        return sfx.win()
      case 'threatLost':
        return sfx.lose()
      case 'crack':
        return sfx.crack(e.level)
      case 'collapse':
        if (e.ending === 'singularidade') {
          sfx.explosion()
          sfx.diamond()
          return confetti(320, 0.4, 0.4)
        }
        sfx.explosion()
        for (let i = 0; i < 4; i++) sfx.thud(0.9 + i * 0.42)
        if (e.ending === 'lobo') confetti(260, 0.5, 0.5)
    }
  })
}

/** Espaço gira, P cria produto, 1 e 2 respondem à ameaça. */
function useKeyboard(game: Game) {
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.code === 'Space') e.preventDefault()
      if (e.repeat) return
      if (e.code === 'Space') game.spin()
      else if (e.code === 'KeyP') game.startProduct()
      else if (e.key === '1') game.counter(0)
      else if (e.key === '2') game.counter(1)
    }
    // Sem isto, Espaço também "clicaria" no botão que estiver com foco.
    const onUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') e.preventDefault()
    }
    addEventListener('keydown', onDown)
    addEventListener('keyup', onUp)
    return () => {
      removeEventListener('keydown', onDown)
      removeEventListener('keyup', onUp)
    }
  }, [game])
}

function ActBanner({ game }: { game: Game }) {
  const [act, setAct] = useState<ActId | null>(1)
  useGameEvents(game, (e) => {
    if (e.type === 'act') setAct(e.act)
    if (e.type === 'collapse') setAct(null)
  })
  useEffect(() => {
    if (!act) return
    const timer = setTimeout(() => setAct(null), 2600)
    return () => clearTimeout(timer)
  }, [act])
  if (!act) return null
  return (
    <div key={act} role="status" className="pointer-events-none absolute inset-x-0 top-[6%] z-30 grid justify-items-center px-3 text-center">
      <div className="animate-slam">
        <p className="font-display text-4xl leading-none text-gold outlined lg:text-6xl">{ACTS[act].title}</p>
        <p className="mt-2 inline-block rounded-xl bg-ink px-3 py-1 font-semibold lg:text-lg">{ACTS[act].banner}</p>
      </div>
    </div>
  )
}

export function GameScreen({ game, onOver }: { game: Game; onOver: (final: GameState) => void }) {
  const state = useGameState(game)
  const portrait = useMediaQuery('(max-aspect-ratio: 1/1)')
  const done = useRef(onOver)
  useEffect(() => {
    done.current = onOver
  })

  useGameLoop(game)
  useTension(game)
  useKeyboard(game)
  useJuice(game)
  useGameEvents(game, (e) => {
    if (e.type === 'over') done.current(game.getSnapshot())
  })

  const shake = state.status === 'playing' && state.pressure > 80 ? 1 + ((state.pressure - 80) / 20) * 3 : 0
  const collapsing = state.status !== 'playing'

  return (
    <main className="relative flex h-dvh flex-col overflow-hidden">
      <Sky mood={state.ending === 'singularidade' || !state.cracks ? 0 : state.cracks >= 3 ? 2 : 1} />
      <div
        className={`flex min-h-0 flex-1 flex-col ${collapsing ? 'shaking-hard' : shake ? 'shaking' : ''}`}
        style={shake ? { ['--amp' as string]: `${shake}px` } : undefined}
      >
        <Hud state={state} />
        <div className="flex min-h-0 flex-1 flex-col short:flex-row">
          <div className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_19rem] lg:grid-rows-[minmax(0,1fr)]">
            <section aria-label="Tabuleiro" className="relative z-20 min-h-0 flex-1 p-1 lg:px-4">
              <BubbleBoard game={game} state={state} compact={portrait} />
              <ActBanner game={game} />
              <ThreatOverlay game={game} state={state} />
            </section>
            <VipPhoneChat game={game} />
          </div>
          <ActionBar game={game} state={state} />
        </div>
      </div>
      <NewsTicker game={game} />
      {collapsing && <div className="flash pointer-events-none absolute inset-0 z-40 bg-white" />}
    </main>
  )
}
