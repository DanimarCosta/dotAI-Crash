import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent, type PointerEvent } from 'react'
import { sfx } from '../engine/audio'
import type { Game } from '../engine/game'
import type { GameEvent } from '../engine/types'

export const useGameState = (game: Game) => useSyncExternalStore(game.subscribe, game.getSnapshot)

/** Assina eventos do motor sem reassinar a cada render. */
export function useGameEvents(game: Game, handler: (e: GameEvent) => void) {
  const latest = useRef(handler)
  useEffect(() => {
    latest.current = handler
  })
  useEffect(() => game.on((e) => latest.current(e)), [game])
}

/** Alimenta o motor com o relógio real. A aba em segundo plano pausa o jogo sozinha. */
export function useGameLoop(game: Game) {
  useEffect(() => {
    let frame = 0
    let last = performance.now()
    const loop = (now: number) => {
      game.tick(Math.min(0.05, (now - last) / 1000))
      last = now
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [game])
}

/** Batimento que acelera conforme a pressão se aproxima de 100%. */
export function useTension(game: Game) {
  useEffect(() => {
    let timer = 0
    const beat = () => {
      const { pressure, status } = game.getSnapshot()
      const tense = status === 'playing' && pressure > 65 && !document.hidden
      if (tense) sfx.heartbeat()
      timer = window.setTimeout(beat, tense ? 1000 - (pressure - 65) * 17 : 300)
    }
    beat()
    return () => clearTimeout(timer)
  }, [game])
}

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const mq = matchMedia(query)
    const update = () => setMatches(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [query])
  return matches
}

/** Reage no toque (e não ao soltar), mas continua funcionando com teclado e leitor de tela. */
export function usePress(action: () => void) {
  const handledByPointer = useRef(false)
  return {
    onPointerDown: (e: PointerEvent) => {
      if (e.button !== 0) return
      handledByPointer.current = true
      action()
    },
    onClick: (e: MouseEvent) => {
      if (handledByPointer.current && e.detail > 0) {
        handledByPointer.current = false
        return
      }
      action()
    },
  }
}
