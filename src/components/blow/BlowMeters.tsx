import { Bell, Citrus, DollarSign } from 'lucide-react'
import { ROUND_NAMES } from '../../data/blow'
import type { BlowHud } from '../../engine/blow/blow'
import { BLOW, ROUNDS } from '../../engine/blow/config'
import { money } from '../../engine/format'

function Bar({ label, value, max, color, children, alarm }: { label: string; value: number; max: number; color: string; children?: React.ReactNode; alarm?: boolean }) {
  return (
    <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((value / max) * 100)} className={`relative h-6 overflow-hidden rounded-full border-3 border-ink bg-white/85 short:h-5 ${alarm ? 'animate-alarm' : ''}`}>
      <div className="h-full transition-[width] duration-150" style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: color }} />
      <span className="absolute inset-0 grid place-items-center text-xs leading-none font-bold text-ink sm:text-sm">{children}</span>
    </div>
  )
}

/** Caixa, meta da rodada, película e lastro. */
export function BlowMeters({ s }: { s: BlowHud }) {
  const film = s.film / s.maxFilm
  return (
    <div className="pointer-events-none absolute top-2 left-2 z-20 grid w-[min(64vw,21rem)] gap-1.5 rounded-2xl bg-ink/40 p-2 text-ink short:w-60">
      <div className="flex items-center gap-2">
        <p className="flex items-center gap-1 rounded-xl border-3 border-ink bg-cash py-0.5 pr-3 pl-1.5 font-display text-xl tabular-nums sm:text-2xl"><DollarSign size={22} aria-hidden="true" /><span className="sr-only">Caixa: </span>{money(s.cash)}</p>
        {s.combo > 2 && <p className="font-display text-xl text-gold outlined">x{(1 + Math.min(20, s.combo) * BLOW.comboStep).toFixed(1).replace('.', ',')}</p>}
      </div>
      <p className="truncate font-display text-base leading-none text-white outlined sm:text-lg">{ROUND_NAMES[s.round].name}, {s.round + 1} de {ROUNDS.length}</p>
      <Bar label="Meta da rodada" value={s.progress} max={1} color="#ffcb2e" alarm={s.ready}>
        {s.ready ? <span className="flex items-center gap-1"><Bell size={14} aria-hidden="true" /> Toque o sino!</span> : `Vale ${money(s.value)}`}
      </Bar>
      <Bar label="Película da bolha" value={s.film} max={Math.max(BLOW.film, s.maxFilm)} color={film < 0.3 ? '#ff4242' : film < 0.55 ? '#ff9d3c' : '#ff7fb8'} alarm={film < 0.3}>
        {s.holes ? `${s.holes} ${s.holes === 1 ? 'furo aberto' : 'furos abertos'}` : 'Película'}
      </Bar>
      <p className="flex items-center gap-1" aria-label={`Produtos reais: ${s.products} de ${BLOW.solid}`}>
        {Array.from({ length: BLOW.solid }, (_, i) => (
          <span key={i} className={`grid size-7 place-items-center rounded-lg border-2 border-ink ${i < s.products ? 'bg-[#ffcf1f]' : 'bg-white/60'}`}><Citrus size={16} aria-hidden="true" className={i < s.products ? '' : 'opacity-35'} /></span>
        ))}
        <span className="ml-1 text-sm font-bold text-white [text-shadow:0_1px_3px_#1d1830,0_0_2px_#1d1830]">Lastro</span>
      </p>
    </div>
  )
}
