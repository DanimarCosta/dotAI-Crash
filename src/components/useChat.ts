import { useEffect, useRef, useState } from 'react'
import {
  ACTS, COLLAPSE_LINES, CRACK_LINES, FIRST_PRODUCT_LINE, GOAL_LINES, SECRET_HINTS, URSO_RETURNS, type ChatLine,
} from '../data/acts'
import { THREAT_TEXT } from '../data/threats'
import { UPGRADE_SPEAKER, UPGRADE_TEXT } from '../data/upgrades'
import { sfx } from '../engine/audio'
import type { Game } from '../engine/game'
import { useGameEvents } from './hooks'

export interface ChatMessage extends ChatLine {
  id: number
}

const CADENCE_MS = 1500
const HISTORY = 24
/** Com a fila cheia, comentários de reação são descartados; a história não. */
const MAX_WAITING = 3

/** Traduz eventos do motor em mensagens do grupo, uma de cada vez, sem parar o jogo. */
export function useChat(game: Game): ChatMessage[] {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const queue = useRef<ChatLine[]>([...ACTS[1].lines])
  const nextId = useRef(0)
  const lastSent = useRef(0)
  const bearVisits = useRef(0)
  const heardProduct = useRef(false)
  const heardCracks = useRef(new Set<number>())

  useEffect(() => {
    const timer = setInterval(() => {
      const now = performance.now()
      if (!queue.current.length || now - lastSent.current < CADENCE_MS) return
      lastSent.current = now
      const line = queue.current.shift()!
      setMessages((all) => [...all.slice(1 - HISTORY), { ...line, id: nextId.current++ }])
      sfx.message()
    }, 120)
    return () => clearInterval(timer)
  }, [])

  const story = (...lines: ChatLine[]) => queue.current.push(...lines)
  const react = (line: ChatLine) => {
    if (queue.current.length < MAX_WAITING) queue.current.push(line)
  }
  const urgent = (...lines: ChatLine[]) => {
    queue.current.unshift(...lines)
    lastSent.current = 0
  }

  useGameEvents(game, (e) => {
    switch (e.type) {
      case 'act':
        return story(...ACTS[e.act].lines)
      case 'goal':
        return story(...GOAL_LINES)
      case 'upgrade':
        return react({ from: UPGRADE_SPEAKER[e.id], text: UPGRADE_TEXT[e.id].quip })
      case 'crack':
        if (CRACK_LINES[e.level] && !heardCracks.current.has(e.level)) {
          heardCracks.current.add(e.level)
          react(CRACK_LINES[e.level])
        }
        return
      case 'productDone': {
        if (!heardProduct.current) {
          heardProduct.current = true
          story(FIRST_PRODUCT_LINE)
        }
        const hint = SECRET_HINTS.find((h) => h.at === e.realValue)
        if (hint) urgent(hint.line)
        return
      }
      case 'threatStart':
        if (e.id === 'urso') urgent({ from: 'sistema', text: URSO_RETURNS[bearVisits.current++ % URSO_RETURNS.length] })
        return
      case 'threatWon':
        return urgent(THREAT_TEXT[e.id].won[e.option])
      case 'threatLost':
        return urgent(THREAT_TEXT[e.id].lost)
      case 'collapse':
        queue.current = []
        return urgent(...COLLAPSE_LINES[e.ending])
    }
  })

  return messages
}
