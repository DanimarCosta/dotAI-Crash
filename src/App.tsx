import { useState } from 'react'
import { ConfettiCanvas } from './components/Confetti'
import { GameScreen } from './components/GameScreen'
import { LemonadeIntro } from './components/LemonadeIntro'
import { NewspaperEnding } from './components/NewspaperEnding'
import { StartScreen } from './components/StartScreen'
import { Game } from './engine/game'
import { loadRecords, saveResult } from './engine/storage'
import type { GameState } from './engine/types'

type Phase =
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
  const [phase, setPhase] = useState<Phase>({ name: 'start' })
  const [records, setRecords] = useState(loadRecords)

  const finish = (final: GameState) => {
    const result = saveResult(final.ending!, final.valuation)
    setRecords(result.records)
    setPhase({ name: 'ending', final, isRecord: result.isRecord })
  }

  return (
    <>
      {phase.name === 'start' && <StartScreen records={records} onStart={() => setPhase({ name: 'lemonade' })} />}
      {phase.name === 'lemonade' && <LemonadeIntro onDone={() => setPhase(newGame())} />}
      {phase.name === 'game' && <GameScreen key="game" game={phase.game} onOver={finish} />}
      {phase.name === 'ending' && (
        <NewspaperEnding state={phase.final} isRecord={phase.isRecord} onRestart={() => setPhase(newGame())} />
      )}
      <ConfettiCanvas />
    </>
  )
}
