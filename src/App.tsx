import { lazy, Suspense, useState } from 'react'
import { ConfettiCanvas } from './components/Confetti'
import { GameScreen } from './components/GameScreen'
import { LemonadeIntro } from './components/LemonadeIntro'
import { NewspaperEnding } from './components/NewspaperEnding'
import { StartScreen } from './components/StartScreen'
import { Game } from './engine/game'
import { loadRecords, saveResult } from './engine/storage'
import type { GameState } from './engine/types'

/** O 3D pesa mais, então só carrega quando é usado. */
const StoryGame = lazy(() => import('./components/story/StoryGame'))
const BlowGame = lazy(() => import('./components/blow/BlowGame'))

type Phase =
  | { name: 'cidade' }
  | { name: 'sopra' }
  | { name: 'start' }
  | { name: 'lemonade' }
  | { name: 'game'; game: Game }
  | { name: 'ending'; final: GameState; isRecord: boolean }

function newGame(): Phase {
  const game = new Game()
  // Atalho de teste: no `npm run dev`, dá para inspecionar o motor pelo console.
  if (import.meta.env.DEV) Object.assign(window, { __game: game })
  return { name: 'game', game }
}

export function App() {
  const [phase, setPhase] = useState<Phase>({ name: 'cidade' })
  const [records, setRecords] = useState(loadRecords)

  const finish = (final: GameState) => {
    const result = saveResult(final.ending!, final.valuation)
    setRecords(result.records)
    setPhase({ name: 'ending', final, isRecord: result.isRecord })
  }

  return (
    <>
      {phase.name === 'cidade' && (
        <Suspense fallback={<p className="grid h-dvh place-items-center font-display text-3xl">Abrindo o pregão…</p>}>
          <StoryGame onArcade={() => setPhase({ name: 'start' })} onBlow={() => setPhase({ name: 'sopra' })} />
        </Suspense>
      )}
      {phase.name === 'sopra' && (
        <Suspense fallback={<p className="grid h-dvh place-items-center font-display text-3xl">Enchendo a bolha…</p>}>
          <BlowGame onQuit={() => setPhase({ name: 'cidade' })} />
        </Suspense>
      )}
      {phase.name === 'start' && <StartScreen records={records} onBack={() => setPhase({ name: 'cidade' })} onStart={() => setPhase({ name: 'lemonade' })} />}
      {phase.name === 'lemonade' && <LemonadeIntro onDone={() => setPhase(newGame())} />}
      {phase.name === 'game' && <GameScreen key="game" game={phase.game} onOver={finish} />}
      {phase.name === 'ending' && (
        <NewspaperEnding state={phase.final} isRecord={phase.isRecord} onRestart={() => setPhase(newGame())} />
      )}
      <ConfettiCanvas />
    </>
  )
}
