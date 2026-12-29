import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ACT_HEADLINES, EVERGREEN_HEADLINES } from '../data/headlines'
import { THREAT_TEXT } from '../data/threats'
import type { Game } from '../engine/game'
import { useGameEvents } from './hooks'

interface Item {
  id: number
  text: string
  urgent?: boolean
}

const SPEED = 85
const VISIBLE = 5

function shuffled<T>(list: T[]): T[] {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/** Fila infinita: a manchete que sai pela esquerda dá lugar a uma nova, sem repetir antes de esgotar o baralho. */
export function NewsTicker({ game }: { game: Game }) {
  const deck = useRef<string[]>([])
  const breaking = useRef<string[]>([])
  const nextId = useRef(0)
  const track = useRef<HTMLDivElement>(null)
  const offset = useRef(0)
  const removedWidth = useRef(0)

  const draw = (): Item => {
    const urgent = breaking.current.shift()
    if (urgent) return { id: nextId.current++, text: urgent, urgent: true }
    if (!deck.current.length) deck.current = shuffled(EVERGREEN_HEADLINES)
    return { id: nextId.current++, text: deck.current.pop()! }
  }

  const [items, setItems] = useState<Item[]>(() => {
    deck.current = [...shuffled(EVERGREEN_HEADLINES), ...shuffled(ACT_HEADLINES[1])]
    return Array.from({ length: VISIBLE }, draw)
  })

  useGameEvents(game, (e) => {
    if (e.type === 'act') deck.current.push(...shuffled(ACT_HEADLINES[e.act]))
    if (e.type === 'threatStart' && breaking.current.length < 2) breaking.current.push(THREAT_TEXT[e.id].headline)
  })

  // Compensa a largura da manchete removida antes de a tela ser pintada.
  useLayoutEffect(() => {
    offset.current += removedWidth.current
    removedWidth.current = 0
    if (track.current) track.current.style.transform = `translateX(${offset.current}px)`
  }, [items])

  useEffect(() => {
    const speed = matchMedia('(prefers-reduced-motion: reduce)').matches ? 30 : SPEED
    let frame = 0
    let last = performance.now()
    const loop = (now: number) => {
      const el = track.current
      const first = el?.firstElementChild as HTMLElement | null
      offset.current -= speed * Math.min(0.05, (now - last) / 1000)
      last = now
      if (el && first && !removedWidth.current && -offset.current > first.offsetWidth) {
        removedWidth.current = first.offsetWidth
        const next = draw()
        // Urgentes furam a fila e entram logo após o que já está na tela.
        setItems(([, ...rest]) => (next.urgent ? [...rest.slice(0, 2), next, ...rest.slice(2)] : [...rest, next]))
      }
      if (el && !removedWidth.current) el.style.transform = `translateX(${offset.current}px)`
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <footer aria-label="Manchetes" className="relative z-20 flex h-9 shrink-0 items-center overflow-hidden border-t-4 border-ink bg-black font-led text-2xl leading-none text-led">
      <div ref={track} className="flex whitespace-nowrap will-change-transform">
        {items.map((item) => (
          <span key={item.id} className={`px-5 ${item.urgent ? 'bg-alert text-white' : ''}`}>
            {item.urgent && 'URGENTE: '}{item.text}
          </span>
        ))}
      </div>
    </footer>
  )
}
