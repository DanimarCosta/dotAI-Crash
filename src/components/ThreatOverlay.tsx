import { Atom, Presentation, Rocket, Stamp, UserRoundX, Zap, type LucideIcon } from 'lucide-react'
import { THREAT_TEXT } from '../data/threats'
import { sfx } from '../engine/audio'
import { THREATS } from '../engine/config'
import type { Game } from '../engine/game'
import { money } from '../engine/format'
import type { GameState, ThreatId } from '../engine/types'
import { Avatar } from './art/Avatar'
import { INK } from './art/iso'
import { usePress } from './hooks'

const ICONS: Record<ThreatId, [LucideIcon, LucideIcon]> = {
  urso: [UserRoundX, Rocket],
  apagao: [Zap, Atom],
  startup: [Presentation, Rocket],
  geronimo: [Stamp, Stamp],
}

function Portrait({ id }: { id: ThreatId }) {
  const frame = 'size-16 shrink-0 rounded-xl border-3 border-ink lg:size-20 squat:size-13 short:size-11'
  if (id === 'urso' || id === 'geronimo') return <Avatar id={id} className={`${frame} ${id === 'urso' ? 'jumpy' : ''}`} />
  return (
    <svg viewBox="0 0 64 64" className={frame} aria-hidden="true" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round">
      <rect x={-4} y={-4} width={72} height={72} fill={id === 'apagao' ? '#3d3560' : '#ffb27d'} />
      {id === 'apagao' ? (
        <>
          <path className="blink" d="M36 6L14 36h15l-5 22L50 26H34z" fill="#ffcb2e" />
        </>
      ) : (
        <>
          <rect x={9} y={13} width={46} height={32} rx={3} fill="#fff" />
          <path d="M24 58l8 -13l8 13" fill="none" />
          <circle cx={24} cy={26} r={2} fill={INK} />
          <circle cx={40} cy={26} r={2} fill={INK} />
          <path d="M24 34q8 7 16 0" fill="none" />
        </>
      )}
    </svg>
  )
}

export function ThreatOverlay({ game, state }: { game: Game; state: GameState }) {
  const { threat } = state
  if (!threat) return null
  return <ThreatCard key={threat.key} game={game} state={state} id={threat.id} />
}

function ThreatCard({ game, state, id }: { game: Game; state: GameState; id: ThreatId }) {
  const fight = usePress(() => game.counter(0))
  const settle = usePress(() => {
    if (!game.counter(1)) sfx.deny()
  })
  const { taps, tapsNeeded, timeLeft, duration } = state.threat!
  const text = THREAT_TEXT[id]
  const [FightIcon, SettleIcon] = ICONS[id]
  const cost = THREATS[id].options[1].cost ?? 0
  const affordable = state.cash >= cost

  return (
    <div className="absolute inset-x-2 -bottom-29 squat:-bottom-18 z-30 mx-auto max-w-xl animate-slam lg:bottom-2 lg:max-w-3xl short:bottom-2 rounded-2xl border-4 border-ink bg-white text-ink">
      <div className="lg:grid lg:grid-cols-[1fr_1.15fr] lg:items-center">
      <div className="flex items-center gap-3 p-2.5 pb-2 short:py-1.5" role="alert">
        <Portrait id={id} />
        <div className="min-w-0 leading-tight">
          <p className="text-sm font-semibold short:hidden">{text.title}</p>
          <p className="font-display text-[clamp(1rem,5vw,1.25rem)] whitespace-nowrap text-[#d31f2b] lg:text-xl short:text-base">{text.shout}</p>
          <p className="text-sm font-medium">{text.effect}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 px-2.5 pb-2.5 lg:pt-2.5 lg:pl-0">
        <button type="button" {...fight} className="toy relative h-14 short:h-12 overflow-hidden px-1 [--face:#7be076]">
          <span className="absolute inset-y-0 left-0 bg-white/55" style={{ width: `${(taps / tapsNeeded) * 100}%` }} />
          <span className="relative flex items-center justify-center gap-1.5 font-display text-[clamp(0.75rem,3.6vw,0.9375rem)] leading-tight whitespace-nowrap lg:text-base">
            <FightIcon size={18} strokeWidth={2.75} aria-hidden="true" className="shrink-0" />
            {text.options[0]}
          </span>
          <span className="relative block text-xs font-semibold">Aperte {tapsNeeded - taps}x</span>
        </button>
        <button
          type="button"
          {...settle}
          aria-disabled={!affordable}
          className={`toy h-14 px-1 short:h-12 ${affordable ? '[--face:#7fd3ff]' : 'text-ink/70 [--face:#c9c5d8]'}`}
        >
          <span className="flex items-center justify-center gap-1.5 font-display text-[clamp(0.75rem,3.6vw,0.9375rem)] leading-tight whitespace-nowrap lg:text-base">
            <SettleIcon size={18} strokeWidth={2.75} aria-hidden="true" className="shrink-0" />
            {text.options[1]}
          </span>
          <span className="block text-xs font-semibold">
            {cost ? `${money(cost)}, ` : ''}{text.optionNote}
          </span>
        </button>
      </div>
      </div>
      <div className="h-2.5 overflow-hidden rounded-b-xl bg-ink/15">
        <div className="h-full bg-alert" style={{ width: `${(timeLeft / duration) * 100}%` }} />
      </div>
    </div>
  )
}
