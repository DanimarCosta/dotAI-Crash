import type { GameState } from '../../engine/types'
import { GOAL_VALUATION, START_VALUATION } from '../../engine/config'
import { money } from '../../engine/format'
import { INK } from '../art/iso'
import type { BoardLayout } from './layout'

/** Rachaduras em um círculo de raio 100, uma por nível de PRESSURE.crackLevels. */
const CRACKS = [
  'M62 -78L44 -52L58 -38L36 -16',
  'M-94 30L-62 26L-54 46L-28 40M-62 26L-50 8',
  'M22 97L16 66L-6 56L4 34M16 66L40 54M36 -16L52 4',
  'M-48 -87L-34 -60L-50 -44L-22 -28M-34 -60L-10 -64M95 26L66 20L58 40',
]

const CALM: [number, number, number][] = [
  [255, 150, 200],
  [255, 150, 120],
  [255, 66, 54],
]

function heat(t: number, light = 0) {
  const pos = Math.min(0.999, Math.max(0, t)) * (CALM.length - 1)
  const i = Math.floor(pos)
  const mix = CALM[i].map((c, k) => {
    const v = c + (CALM[i + 1][k] - c) * (pos - i)
    return Math.round(v + (light > 0 ? (255 - v) * light : v * light))
  })
  return `rgb(${mix.join(' ')})`
}

export const DIAMOND = {
  outline: 'M-62 -70H62L104 -20L0 104L-104 -20Z',
  facets: 'M-104 -20H104M-62 -70L-38 -20L0 104L38 -20L62 -70M-38 -20L0 -70L38 -20',
}

export function Diamond() {
  return (
    <g strokeLinejoin="round">
      <path d={DIAMOND.outline} fill="#8df1ff" stroke={INK} strokeWidth={7} />
      <path d="M-62 -70L-38 -20H-104Z M0 -70L38 -20H-38Z M38 -20L0 104L104 -20Z" fill="#d9fbff" />
      <path d="M-38 -20L0 104L-104 -20Z" fill="#55cfe6" />
      <path d={DIAMOND.facets} fill="none" stroke={INK} strokeWidth={4} />
      <path d={DIAMOND.outline} fill="none" stroke={INK} strokeWidth={7} />
    </g>
  )
}

export function Bubble({ state, layout }: { state: GameState; layout: BoardLayout }) {
  const { pressure, valuation, realValue, ending, cracks, combo } = state
  const p = pressure / 100
  const growth = Math.min(1, Math.log(valuation / START_VALUATION) / Math.log(GOAL_VALUATION / START_VALUATION))
  const { x, y, min, max } = layout.bubble
  const radius = min + (max - min) * (0.7 * p + 0.3 * growth)
  const tremble = Math.max(0, (p - 0.35) / 0.65) * 5

  if (ending) {
    return (
      <g transform={`translate(${x} ${y}) scale(${radius / 100})`}>
        <circle r={100} className="burst" fill={ending === 'singularidade' ? '#d9fbff' : '#fff'} stroke={INK} strokeWidth={6} />
        {ending === 'singularidade' ? (
          <>
            <g className="rays">
              {Array.from({ length: 12 }, (_, i) => (
                <path key={i} d="M0 0L-26 -300H26Z" fill="#fff" opacity={0.35} transform={`rotate(${i * 30})`} />
              ))}
            </g>
            <g className="diamond-in"><Diamond /></g>
          </>
        ) : (
          Array.from({ length: 16 }, (_, i) => {
            const angle = (i / 16) * Math.PI * 2
            return (
              <path
                key={i}
                className="shard"
                d="M-14 -10L16 -4L-2 16Z"
                fill={i % 3 ? heat(p, 0.3) : '#fff'}
                stroke={INK}
                strokeWidth={4}
                style={{
                  ['--dx' as string]: `${Math.cos(angle) * (180 + (i % 4) * 40)}px`,
                  ['--dy' as string]: `${Math.sin(angle) * (150 + (i % 3) * 40)}px`,
                  ['--rot' as string]: `${i * 90}deg`,
                }}
              />
            )
          })
        )}
      </g>
    )
  }

  const [currency, amount] = money(valuation).split(' ')
  return (
    <g>
      <ellipse cx={x} cy={y + max * 0.98} rx={radius * 0.8} ry={radius * 0.2} fill="#14331d" opacity={0.3} />
      <g transform={`translate(${x} ${y})`}>
        <g style={{ transform: `scale(${radius / 100})`, transition: 'transform .18s cubic-bezier(.2,1.8,.5,1)' }}>
          <g className={tremble > 0 ? 'shaking' : undefined} style={{ ['--amp' as string]: `${tremble}px` }}>
            <defs>
              <radialGradient id="bubble-fill" cx=".36" cy=".3" r=".78">
                <stop offset="0" stopColor={heat(p, 0.72)} stopOpacity={0.92} />
                <stop offset=".55" stopColor={heat(p, 0.15)} stopOpacity={0.9} />
                <stop offset="1" stopColor={heat(p, -0.12)} stopOpacity={0.97} />
              </radialGradient>
            </defs>
            <circle r={100 + 6 + p * 16} fill={heat(p, 0.4)} opacity={0.18 + p * 0.35} />
            <circle r={100} fill="url(#bubble-fill)" stroke={INK} strokeWidth={6} />
            {/* Pista visual do Valor Real: facetas de diamante surgem lá dentro. */}
            {realValue > 0 && (
              <g transform="scale(.8)" opacity={(realValue / 100) * 0.75} fill="none" stroke="#e3fdff" strokeWidth={5} strokeLinejoin="round">
                <path d={DIAMOND.outline} />
                <path d={DIAMOND.facets} />
              </g>
            )}
            {CRACKS.map((d, i) =>
              i < cracks ? (
                <g key={i} fill="none" strokeLinejoin="round" strokeLinecap="round">
                  <path className="crack" pathLength={1} d={d} stroke="#fff" strokeWidth={8} opacity={0.55} transform="translate(2 3)" />
                  <path className="crack" pathLength={1} d={d} stroke={INK} strokeWidth={4.5} />
                </g>
              ) : null,
            )}
            <path d="M-72 -30A78 78 0 0 1 -34 -70" fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" opacity={0.9} />
            <circle cx={-14} cy={-79} r={6} fill="#fff" opacity={0.9} />
            <g textAnchor="middle" fontFamily="Lilita One" fill="#fff" stroke={INK} strokeLinejoin="round" style={{ paintOrder: 'stroke' }}>
              <text y={-20} fontSize={25} strokeWidth={7}>{currency}</text>
              <text y={31} fontSize={amount.length > 5 ? 52 : 58} strokeWidth={10}>{amount}</text>
            </g>
          </g>
        </g>
        {combo > 1 && (
          <g transform={`translate(0 ${radius * 0.82}) scale(${layout.floatSize / 34 * (0.9 + combo * 0.025)})`}>
            <rect x={-74} y={-20} width={148} height={40} rx={20} fill={combo >= 8 ? '#ffcb2e' : '#fff'} stroke={INK} strokeWidth={5} />
            <text y={9} textAnchor="middle" fontFamily="Lilita One" fontSize={26} fill={INK}>COMBO x{combo}</text>
          </g>
        )}
      </g>
    </g>
  )
}
