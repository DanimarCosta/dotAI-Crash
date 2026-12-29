import { memo, useCallback, useRef } from 'react'
import { BUILDINGS } from '../data/buildings'
import { CIRCUIT } from '../engine/config'
import type { Game } from '../engine/game'
import type { BuildingId, GameState } from '../engine/types'
import { Building } from './art/Building'
import { INK } from './art/iso'
import { Bubble } from './board/Bubble'
import { Floaters, Packets } from './board/effects'
import { COMPACT, WIDE, type BoardLayout } from './board/layout'

const Plate = memo(function Plate({ layout }: { layout: BoardLayout }) {
  const { x, y, w, h, r } = layout.plate
  return (
    <>
      <defs>
        <pattern id="studs" width={44} height={32} patternUnits="userSpaceOnUse">
          <ellipse cx={22} cy={18} rx={12} ry={6.5} fill="#3d9b48" />
          <ellipse cx={22} cy={14.5} rx={12} ry={6.5} fill="#72d977" />
        </pattern>
      </defs>
      <rect x={x} y={y + 28} width={w} height={h} rx={r} fill="#7a4d2a" stroke={INK} strokeWidth={6} />
      <rect x={x} y={y} width={w} height={h} rx={r} fill="#56c460" stroke={INK} strokeWidth={6} />
      <rect x={x + 14} y={y + 12} width={w - 28} height={h - 26} rx={r - 14} fill="url(#studs)" />
    </>
  )
})

function Pipe({ d, active, open }: { d: string; active: boolean; open: boolean }) {
  if (!open) return <path d={d} fill="none" stroke={INK} strokeWidth={8} strokeDasharray="4 20" strokeLinecap="round" opacity={0.35} />
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={INK} strokeWidth={34} />
      <path d={d} stroke={active ? '#fff3b0' : '#b9c4d6'} strokeWidth={24} />
      <path d={d} stroke={active ? '#ffcb2e' : '#8f9bb3'} strokeWidth={14} />
      <path className="flow" d={d} stroke="#fff" strokeWidth={5} strokeDasharray="12 32" opacity={active ? 1 : 0.55} />
    </g>
  )
}

const ROW: Record<'back' | 'front', BuildingId[]> = { back: ['couro', 'closed'], front: ['fundo', 'nuvem'] }

export function BubbleBoard({ game, state, compact }: { game: Game; state: GameState; compact: boolean }) {
  const layout = compact ? COMPACT : WIDE
  const sprites = useRef<Partial<Record<BuildingId, SVGGElement | null>>>({})
  const circular = state.act >= 2
  const { ending } = state
  const falling = ending === 'lobo' || ending === 'ultimo'

  /** O prédio "engole" o pacote. */
  const bump = useCallback((id: BuildingId) => {
    sprites.current[id]?.animate(
      [{ transform: 'scale(1,1)' }, { transform: 'scale(1.1,.88)' }, { transform: 'scale(.95,1.08)' }, { transform: 'scale(1,1)' }],
      { duration: 240, easing: 'ease-out' },
    )
  }, [])

  const renderRow = (row: 'back' | 'front') =>
    ROW[row].map((id) => {
      const { x, y } = layout.buildings[id]
      const index = CIRCUIT.indexOf(id)
      const locked = !circular && index > 1
      const dark = state.threat?.id === 'apagao'
      return (
        <g key={id} transform={`translate(${x} ${y})`}>
          <g
            className={falling ? 'topple' : undefined}
            style={falling ? { animationDelay: `${0.5 + index * 0.42}s`, ['--fall' as string]: `${x < layout.width / 2 ? -74 : 74}deg` } : undefined}
          >
            <g ref={(el) => { sprites.current[id] = el }} style={{ filter: dark ? 'brightness(.35) saturate(.4)' : undefined, transition: 'filter .3s' }}>
              <Building id={id} locked={locked} />
            </g>
          </g>
        </g>
      )
    })

  const labels = CIRCUIT.map((id, index) => {
    if (!circular && index > 1) return null
    const { x, y } = layout.buildings[id]
    const width = layout.label * 8.4
    return (
      <g key={id} transform={`translate(${x} ${y + 16})`}>
        <rect x={-width / 2} y={-18} width={width} height={38} rx={9} fill={INK} />
        <text y={layout.label * 0.4} textAnchor="middle" fontFamily="Lilita One" fontSize={layout.label} fill="#fff">{BUILDINGS[id].name}</text>
      </g>
    )
  })

  const activePipe = circular ? state.hop : 0
  const pipe = (i: number) => (
    <Pipe key={i} d={layout.pipes[i]} active={!ending && i === activePipe} open={circular || i === 0} />
  )

  return (
    <svg
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      className="h-full w-full touch-manipulation overflow-visible select-none"
      role="img"
      aria-label="Quatro empresas ligadas por canos passam os mesmos 10 bilhões em círculo, com uma bolha no centro"
      onPointerDown={(e) => e.button === 0 && game.spin()}
    >
      <Plate layout={layout} />
      {[0, 1, 3].map(pipe)}
      {renderRow('back')}
      <Bubble state={state} layout={layout} />
      {pipe(2)}
      {renderRow('front')}
      {labels}
      <Packets game={game} layout={layout} onArrive={bump} />
      <Floaters game={game} layout={layout} />
    </svg>
  )
}
