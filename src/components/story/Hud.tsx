import { Banknote, Briefcase, FileText, MapPin, Smartphone, Timer } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { DISTRICTS, EDGE_NOTE, GOALS, HANGOUTS, PLACES, STOCKS } from '../../data/story/world'
import { clock, reais } from '../../engine/format'
import { RUN_CIRCUIT } from '../../engine/story/config'
import type { Story } from '../../engine/story/story'
import type { NpcId, PlaceId, StoryState, TalkId } from '../../engine/story/types'
import type { World } from '../../world/World'
import { MuteButton } from '../MuteButton'
import { useCampaign, useStory } from './hooks'

export const placeOf = (id: TalkId) => (id in PLACES ? PLACES[id as PlaceId].name : HANGOUTS[id as NpcId])

/** Letreiro da bolsa: uma manchete ou uma rodada de cotações por vez. */
export function StockTicker({ story }: { story: Story }) {
  const { headlines, crashHeadlines } = useCampaign()
  const [turn, setTurn] = useState(0)
  const deck = useRef<string[]>([])
  const [text, setText] = useState('')
  useEffect(() => {
    const s = story.getSnapshot()
    const crashed = s.phase !== 'livre'
    if (turn % 3 === 1) {
      const quotes = STOCKS.map((code) => {
        const value = crashed ? -(88 + Math.random() * 11.9) : (Math.random() - 0.25) * (6 + s.risk * 0.5)
        return `${code} ${value < 0 ? '▼' : '▲'} ${Math.abs(value).toFixed(1).replace('.', ',')}%`
      })
      return setText(quotes.join('      '))
    }
    if (crashed) return setText(crashHeadlines[Math.floor(turn / 2) % crashHeadlines.length])
    if (!deck.current.length) {
      deck.current = headlines.filter((h) => !h.flag || s.flags.includes(h.flag)).map((h) => h.text).sort(() => Math.random() - 0.5)
    }
    setText(deck.current.pop()!)
  }, [turn, story, headlines, crashHeadlines])
  return (
    <div className="relative h-7 shrink-0 overflow-hidden border-b-3 border-ink bg-black font-led text-xl leading-[1.55rem] whitespace-nowrap text-led" aria-hidden="true">
      <span key={turn} onAnimationEnd={() => setTurn((t) => t + 1)} className="ticker inline-block whitespace-pre" style={{ animationDuration: `${9 + text.length * 0.075}s` }}>
        {text}
      </span>
    </div>
  )
}

/** Número que corre até o valor novo, para dar gosto de ganhar (ou susto de perder). */
function Rolling({ value }: { value: number }) {
  const [shown, setShown] = useState(value)
  const from = useRef(value)
  useEffect(() => {
    const [a, start] = [from.current, performance.now()]
    let frame = 0
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 700)
      from.current = a + (value - a) * (1 - (1 - t) ** 3)
      setShown(from.current)
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [value])
  return <>{reais(shown)}</>
}

function Money({ s }: { s: StoryState }) {
  const { pocketLabel } = useCampaign()
  return (
    <dl className="flex flex-col items-start gap-1.5 short:flex-row">
      <div className="flex items-center gap-2 rounded-xl border-3 border-ink bg-cash py-1 pr-3 pl-2 text-ink">
        <Banknote size={24} aria-hidden="true" className="shrink-0" />
        <div className="leading-none">
          <dt className="text-xs font-semibold">{pocketLabel}</dt>
          <dd className="font-display text-xl tabular-nums sm:text-2xl"><Rolling value={s.pocket} /></dd>
        </div>
      </div>
      <div className={`flex items-center gap-2 rounded-xl border-3 border-dashed border-ink py-1 pr-3 pl-2 text-ink ${s.phase === 'livre' ? 'bg-[#ffd3e6]' : 'bg-[#c9c4d6] line-through'}`}>
        <FileText size={24} aria-hidden="true" className="shrink-0" />
        <div className="leading-none">
          <dt className="text-xs font-semibold">No papel</dt>
          <dd className="font-display text-xl tabular-nums sm:text-2xl"><Rolling value={s.paper} /></dd>
        </div>
      </div>
    </dl>
  )
}

function BubbleMeter({ risk, level }: { risk: number; level: number }) {
  const mood = risk < 25 ? 'calma' : risk < 50 ? 'crescendo' : risk < 75 ? 'enorme' : risk < 90 ? 'rachando' : 'por um fio'
  const hot = risk >= 75
  return (
    <div className="flex items-center gap-2" role="meter" aria-label="Tamanho da bolha" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor(risk)}>
      <div className={`grid size-11 shrink-0 place-items-center ${hot ? 'animate-alarm' : ''}`} aria-hidden="true">
        <div className="rounded-full border-3 border-ink bg-[radial-gradient(circle_at_35%_30%,#fff_0_12%,#ff9ccb_14%,#ff5fa2)]" style={{ width: 18 + risk * 0.26, height: 18 + risk * 0.26 }} />
      </div>
      <div className="w-28 sm:w-44">
        <p className="font-display text-sm leading-none outlined sm:text-base">Bolha: {mood}</p>
        <div className="mt-1 h-3.5 overflow-hidden rounded-full border-2 border-ink bg-white/80">
          <div className="h-full transition-[width] duration-500" style={{ width: `${risk}%`, background: hot ? '#ff4242' : risk > 50 ? '#ff8a3d' : '#ff66b2' }} />
        </div>
        <p className="mt-1 text-xs leading-tight font-semibold [text-shadow:0_1px_3px_#1d1830,0_0_2px_#1d1830] sm:text-sm">Mapa {level + 1} de {DISTRICTS.length}: {DISTRICTS[level].name}</p>
      </div>
    </div>
  )
}

/** Sugere a novidade mais próxima. Tocar marca o lugar com um feixe de luz. */
function Goal({ story, world, s }: { story: Story; world: World; s: StoryState }) {
  const { goals, chapters } = useCampaign()
  const [near, setNear] = useState<TalkId | null>(null)
  useEffect(() => {
    const update = () => setNear(world.nearestNews())
    update()
    const timer = setInterval(update, 1500)
    return () => clearInterval(timer)
  }, [world])

  const box = 'flex max-w-full items-center gap-2 rounded-xl border-3 border-ink px-3 py-1.5 text-left text-sm leading-tight font-semibold sm:text-base'
  if (s.phase === 'estouro') {
    return (
      <div className={`${box} bg-alert text-white`}>
        <Timer size={20} aria-hidden="true" className="shrink-0" />
        <span><strong className="mr-1.5 font-display text-xl">{clock(Math.max(0, s.crashTimeLeft))}</strong>{goals.estouro}</span>
      </div>
    )
  }
  const run = story.runTarget()
  if (run && s.run) {
    return (
      <div className={`${box} bg-gold text-ink`}>
        <Briefcase size={20} aria-hidden="true" className="shrink-0" />
        <span>{GOALS.mala} <strong>{HANGOUTS[run]}</strong> ({s.run.step + 1} de {RUN_CIRCUIT.length})</span>
        <strong className={`font-display text-xl tabular-nums ${s.run.timeLeft < 15 ? 'text-[#c01818]' : ''}`}>{s.run.timeLeft > 0 ? clock(s.run.timeLeft) : 'sem bônus'}</strong>
      </div>
    )
  }
  const goal = world.target ?? near
  const index = chapters.findIndex((c) => !s.flags.includes(c.done))
  const chapter = chapters[index]
  const text = !s.flags.includes('aberto') ? goals.comeco : chapter ? chapter.goal : goal ? `${goals.novidade}: ${placeOf(goal)}` : goals.livre
  return (
    <button
      type="button"
      onClick={(e) => {
        e.currentTarget.blur()
        world.target = world.target ? null : (chapter?.at ?? near)
        setNear(world.nearestNews())
      }}
      className={`${box} bg-white/95 text-ink`}
    >
      <MapPin size={20} aria-hidden="true" className={`shrink-0 ${world.target ? 'fill-gold' : ''}`} />
      <span>
        {chapter && <strong className="block text-xs sm:text-sm">Capítulo {index + 1} de {chapters.length}: {chapter.title}</strong>}
        {text}
      </span>
    </button>
  )
}

/** Explica a parede: do outro lado ainda não há cidade. */
export function EdgeNote({ world }: { world: World }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    let until = 0
    const timer = setInterval(() => {
      if (world.view.edge) until = performance.now() + 2200
      setShow(performance.now() < until)
    }, 120)
    return () => clearInterval(timer)
  }, [world])
  if (!show) return null
  return <p role="status" className="pointer-events-none absolute top-[42%] left-1/2 z-20 w-[min(88vw,26rem)] -translate-x-1/2 animate-rise rounded-xl border-3 border-ink bg-[#ffd3e6] px-4 py-2 text-center leading-snug font-semibold text-balance text-ink sm:text-lg">{EDGE_NOTE}</p>
}

export function StoryHud({ story, world, onPhone }: { story: Story; world: World; onPhone: () => void }) {
  const s = useStory(story)
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20">
      <StockTicker story={story} />
      <div className="flex items-start justify-between gap-2 p-2 sm:p-3">
        <Money s={s} />
        <div className="flex flex-col items-end gap-2">
          <div className="pointer-events-auto flex gap-2">
            <MuteButton />
            <button type="button" onClick={onPhone} title="Celular (C)" aria-label="Abrir o celular: mapa, pistas e relações" className="toy grid size-11 place-items-center text-ink [--face:#5fd4d0]">
              <Smartphone size={21} strokeWidth={2.75} />
            </button>
          </div>
          {s.phase === 'livre' && <BubbleMeter risk={s.risk} level={s.level} />}
        </div>
      </div>
      {!s.talk && (
        <div className="pointer-events-auto mx-auto flex w-fit max-w-[min(94vw,36rem)] justify-center short:absolute short:top-9 short:right-32 short:left-[21rem] short:w-auto lg:absolute lg:top-10 lg:left-1/2 lg:-translate-x-1/2">
          <Goal story={story} world={world} s={s} />
        </div>
      )}
    </div>
  )
}
