import { Coins } from 'lucide-react'
import { ACTS } from '../data/acts'
import { ACT_START, GOAL_VALUATION } from '../engine/config'
import { money } from '../engine/format'
import type { ActId, GameState } from '../engine/types'
import { MuteButton } from './MuteButton'

/** Cada ato ocupa um quinto da barra; o Ato 1 usa escala logarítmica. */
function campaignProgress({ act, valuation }: GameState) {
  const from = ACT_START[act]
  const to = act === 5 ? GOAL_VALUATION : ACT_START[(act + 1) as ActId]
  const t = act === 1 ? Math.log(valuation / from) / Math.log(to / from) : (valuation - from) / (to - from)
  return (act - 1 + Math.min(1, Math.max(0, t))) / 5
}

const TRACK = 'relative h-6 overflow-hidden rounded-full border-3 border-ink bg-panel'

export function Hud({ state }: { state: GameState }) {
  const { act, pressure, cash } = state
  const level = pressure >= 80 ? 'bg-alert' : pressure >= 50 ? 'bg-[#ff9d3c]' : 'bg-[#ff8fc4]'
  return (
    <header className="relative z-20 grid grid-cols-[1fr_auto_auto] items-center gap-x-3 gap-y-1.5 px-3 pt-2 lg:grid-cols-[auto_1fr_1fr_auto_auto] lg:gap-x-5 lg:px-5 lg:pt-3">
      <div className="min-w-0 leading-none">
        <p className="font-display text-sm text-gold outlined">Ato {act} de 5</p>
        <h1 className="truncate font-display text-xl outlined lg:text-2xl">{ACTS[act].title}</h1>
      </div>

      <div className="order-last col-span-3 grid grid-cols-2 gap-2 lg:order-none lg:col-span-2 lg:gap-5">
        <div>
          <div className={TRACK} role="progressbar" aria-label="Rumo aos US$ 10 trilhões" aria-valuenow={Math.round(campaignProgress(state) * 100)}>
            <div className="h-full bg-cash" style={{ width: `${campaignProgress(state) * 100}%` }} />
            {[1, 2, 3, 4].map((i) => <i key={i} className="absolute inset-y-0 w-0.5 bg-ink/50" style={{ left: `${i * 20}%` }} />)}
            <span className="absolute inset-0 grid place-items-center font-display text-sm outlined">Meta: US$ 10T</span>
          </div>
        </div>
        <div className={pressure >= 80 ? 'animate-alarm' : undefined}>
          <div className={TRACK} role="progressbar" aria-label="Pressão da bolha" aria-valuenow={Math.round(pressure)}>
            <div className={`h-full transition-[width] duration-100 ${level}`} style={{ width: `${pressure}%` }} />
            <span className="absolute inset-0 grid place-items-center font-display text-sm tabular-nums outlined">Pressão {Math.floor(pressure)}%</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 rounded-xl border-3 border-ink bg-panel px-2.5 py-1" title="Sua comissão: 2,5% de cada giro">
        <Coins size={18} className="text-gold" strokeWidth={2.75} aria-hidden="true" />
        <div className="leading-none">
          <p className="text-xs text-white/75">Comissão</p>
          <p className="min-w-16 font-display text-base tabular-nums">{money(cash)}</p>
        </div>
      </div>
      <MuteButton />
    </header>
  )
}
