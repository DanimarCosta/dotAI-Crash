import {
  Atom, BriefcaseBusiness, Check, FileStack, Handshake, Landmark, Lock, Megaphone, Presentation, RefreshCw, Shirt, Siren, Sprout, UserRoundPlus, type LucideIcon,
} from 'lucide-react'
import { TIPS } from '../data/buildings'
import { UPGRADE_TEXT } from '../data/upgrades'
import { sfx } from '../engine/audio'
import { ACT_START, UPGRADES } from '../engine/config'
import { canBuy, upgradeCost, type Game } from '../engine/game'
import { money } from '../engine/format'
import type { GameState, UpgradeId } from '../engine/types'
import { usePress } from './hooks'

const ICONS: Record<UpgradeId, LucideIcon> = {
  jaqueta: Shirt,
  agi: Megaphone,
  divida: Landmark,
  estagiario: UserRoundPlus,
  ecossistema: Handshake,
  contabilidade: FileStack,
  usina: Atom,
  slides: Presentation,
  lobista: BriefcaseBusiness,
}

const IDS = Object.keys(UPGRADES) as UpgradeId[]

function UpgradeCard({ id, game, state }: { id: UpgradeId; game: Game; state: GameState }) {
  const Icon = ICONS[id]
  const { name, effect } = UPGRADE_TEXT[id]
  const cost = upgradeCost(state, id)
  const affordable = canBuy(state, id)
  const bought = !UPGRADES[id].repeat && !!state.owned[id]

  if (bought) {
    return (
      <li className="grid w-12 shrink-0 place-items-center rounded-2xl border-3 border-ink bg-panel-2 text-cash" title={`${name}: ${effect}`}>
        <Icon size={20} aria-hidden="true" />
        <Check size={16} strokeWidth={4} aria-label={`${name}, comprado`} />
      </li>
    )
  }
  return (
    <li className="shrink-0 animate-rise">
      <button
        type="button"
        aria-disabled={!affordable}
        onClick={() => (affordable ? game.buy(id) : sfx.deny())}
        className={`toy relative flex h-full w-54 items-center gap-2 overflow-hidden px-2.5 pt-1 text-left text-ink ${affordable ? '[--face:#fff]' : '[--face:#b4aecb]'}`}
      >
        {!affordable && (
          <span className="absolute inset-y-0 left-0 bg-white/35" style={{ width: `${Math.min(100, (state.cash / cost) * 100)}%` }} />
        )}
        <span className={`relative grid size-9 shrink-0 place-items-center rounded-lg ${affordable ? 'bg-gold' : 'bg-white/50'}`}>
          <Icon size={21} strokeWidth={2.5} aria-hidden="true" />
        </span>
        <span className="relative min-w-0 flex-1 leading-tight">
          <span className="block truncate font-display text-[0.9375rem]">{name}</span>
          <span className="block truncate text-xs font-medium">{effect}</span>
          <span className={`block font-display text-sm ${affordable ? 'text-[#1b7a2f]' : ''}`}>{money(cost)}</span>
        </span>
      </button>
    </li>
  )
}

function tip(state: GameState) {
  if (state.pressure >= 85 && state.act < 5) return TIPS.danger
  if (state.threat?.id === 'apagao') return TIPS.blackout
  if (state.cashOutUnlocked) return TIPS.final
  if (state.pressure >= 62) return TIPS.warm
  return state.act === 1 ? TIPS.start : TIPS.circuit
}

export function ActionBar({ game, state }: { game: Game; state: GameState }) {
  const spin = usePress(() => game.spin())
  const product = usePress(() => game.startProduct())
  const cashOut = usePress(() => (state.cashOutUnlocked ? game.cashOut() : sfx.deny()))
  const working = state.productProgress !== null
  const finished = state.realValue >= 100
  const available = IDS.filter((id) => state.act >= UPGRADES[id].act)
  const open = available.filter((id) => UPGRADES[id].repeat || !state.owned[id])
  const bought = available.filter((id) => !open.includes(id))

  return (
    <section
      aria-label="Ações"
      className="relative z-20 flex flex-col gap-2 squat:gap-1.5 border-t-4 border-ink bg-panel px-3 pt-2 pb-2.5 lg:px-5 short:w-80 short:justify-center short:border-t-0 short:border-l-4"
    >
      <ul className="no-scrollbar -mx-3 flex h-18 gap-2 overflow-x-auto px-3 lg:mx-0 lg:px-0" aria-label="Upgrades">
        {[...open, ...bought].map((id) => <UpgradeCard key={id} id={id} game={game} state={state} />)}
      </ul>

      <div className="grid grid-cols-2 gap-2 lg:grid-cols-[1fr_2fr_1fr] lg:gap-3 short:grid-cols-2">
        <button
          type="button"
          {...spin}
          className={`toy order-first col-span-2 h-17 squat:h-15 [--face:var(--color-gold)] text-ink lg:order-none lg:col-span-1 lg:col-start-2 lg:row-start-1 short:order-first short:col-span-2 short:col-start-1 ${state.spins < 3 ? 'animate-idle' : ''} ${state.pressure >= 85 && !state.cashOutUnlocked ? '[--face:#ff9d3c]' : ''}`}
        >
          <span className="flex items-center justify-center gap-2 font-display text-[1.4rem] leading-none lg:text-3xl">
            <RefreshCw size={24} strokeWidth={3.25} style={{ transform: `rotate(${state.spins * 90}deg)`, transition: 'transform .15s' }} aria-hidden="true" />
            GIRAR DINHEIRO
            <kbd className="hidden rounded-md bg-ink px-2 py-0.5 font-display text-base text-gold lg:inline">ESPAÇO</kbd>
          </span>
          <span className="block text-sm font-semibold">{tip(state)}</span>
        </button>

        <button
          type="button"
          {...product}
          aria-disabled={working || finished}
          title="Atalho: P"
          className="toy relative h-14 squat:h-13 overflow-hidden px-1 text-ink [--face:#9fdcc4] lg:col-start-1 lg:row-start-1 lg:h-17 short:col-start-1 short:row-start-2 short:h-14"
        >
          {working && <span className="absolute inset-y-0 left-0 bg-white/60" style={{ width: `${state.productProgress! * 100}%` }} />}
          <span className="relative flex items-center justify-center gap-1.5 font-display text-[clamp(0.8rem,3.8vw,1rem)] leading-none whitespace-nowrap lg:text-xl short:text-sm">
            <Sprout size={18} strokeWidth={2.75} aria-hidden="true" />
            {finished ? 'Produto pronto' : 'Criar Produto Útil'}
          </span>
          <span className="relative block truncate text-xs font-medium lg:text-sm">
            {finished ? 'Agora, paciência…' : working ? 'Conversando com clientes…' : 'Lento. O mercado odeia.'}
          </span>
        </button>

        <button
          type="button"
          {...cashOut}
          aria-disabled={!state.cashOutUnlocked}
          className={`toy h-14 squat:h-13 px-1 lg:col-start-3 lg:row-start-1 lg:h-17 short:col-start-2 short:row-start-2 short:h-14 ${state.cashOutUnlocked ? 'animate-alarm text-white [--face:var(--color-alert)]' : 'text-white/80 [--face:#5b5280]'}`}
        >
          <span className="flex items-center justify-center gap-1.5 font-display text-[clamp(0.8rem,3.8vw,1rem)] leading-none whitespace-nowrap lg:text-xl short:text-sm">
            {state.cashOutUnlocked ? <Siren size={20} strokeWidth={2.75} aria-hidden="true" /> : <Lock size={18} strokeWidth={2.75} aria-hidden="true" />}
            {state.cashOutUnlocked ? 'VENDER TUDO' : 'Botão vermelho'}
          </span>
          <span className="block font-display text-sm whitespace-nowrap lg:text-base short:text-xs">
            {state.cashOutUnlocked ? 'E FUGIR (CASH OUT)' : `Abre em ${money(ACT_START[5])}`}
          </span>
        </button>
      </div>
    </section>
  )
}

