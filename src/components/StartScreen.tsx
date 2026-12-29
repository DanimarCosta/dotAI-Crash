import { Building2, Trophy } from 'lucide-react'
import { LEGAL_NOTICE } from '../data/endings'
import { sfx } from '../engine/audio'
import { money } from '../engine/format'
import type { Records } from '../engine/storage'
import type { BuildingId } from '../engine/types'
import { Building } from './art/Building'
import { INK } from './art/iso'
import { useMediaQuery } from './hooks'
import { MuteButton } from './MuteButton'
import { Sky } from './Sky'

const SCENES = {
  wide: { box: '0 0 1000 400', ground: 318, bubble: [500, 190], spots: { couro: [135, 370], closed: [335, 370], nuvem: [665, 370], fundo: [865, 370] } },
  tall: { box: '0 0 560 560', ground: 230, bubble: [280, 290], spots: { couro: [115, 270], closed: [445, 270], fundo: [115, 510], nuvem: [445, 510] } },
} as const

/** Os quatro prédios sobre a placa, com a bolha pronta para dar problema. */
function Skyline() {
  const { box, ground, bubble, spots } = SCENES[useMediaQuery('(max-aspect-ratio: 1/1)') ? 'tall' : 'wide']
  return (
    <svg viewBox={box} preserveAspectRatio="xMidYMax meet" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <pattern id="start-studs" width={44} height={32} patternUnits="userSpaceOnUse">
          <ellipse cx={22} cy={18} rx={12} ry={6.5} fill="#3d9b48" />
          <ellipse cx={22} cy={14.5} rx={12} ry={6.5} fill="#72d977" />
        </pattern>
        <radialGradient id="start-bubble" cx=".36" cy=".3" r=".78">
          <stop offset="0" stopColor="#ffe3f0" />
          <stop offset=".6" stopColor="#ff96c8" />
          <stop offset="1" stopColor="#f0679f" />
        </radialGradient>
      </defs>
      <rect x={-1500} y={ground} width={4000} height={1500} fill="#56c460" stroke={INK} strokeWidth={6} />
      <rect x={-1500} y={ground + 6} width={4000} height={1500} fill="url(#start-studs)" />
      {(Object.keys(spots) as BuildingId[]).map((id) => (
        <g key={id} transform={`translate(${spots[id].join(' ')})`}><Building id={id} /></g>
      ))}
      <g transform={`translate(${bubble.join(' ')})`}>
        <g className="bob">
          <circle r={88} fill="url(#start-bubble)" stroke={INK} strokeWidth={6} />
          <path d="M-66 -20A68 68 0 0 1 -34 -60" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
          <text y={21} textAnchor="middle" fontFamily="Lilita One" fontSize={60} fill="#fff" stroke={INK} strokeWidth={11} strokeLinejoin="round" style={{ paintOrder: 'stroke' }}>.AI</text>
        </g>
      </g>
    </svg>
  )
}

export function StartScreen({ records, onStart, onBack }: { records: Records; onStart: () => void; onBack: () => void }) {
  return (
    <main className="relative flex h-dvh flex-col overflow-hidden">
      <Sky />
      <div className="absolute top-3 right-3 z-20"><MuteButton /></div>
      <button type="button" onClick={onBack} className="toy absolute top-3 left-3 z-20 flex h-11 items-center gap-2 px-3 font-display text-ink [--face:#fff]">
        <Building2 size={20} aria-hidden="true" /> Voltar à cidade
      </button>

      <div className="relative z-10 flex flex-col items-center px-4 pt-[clamp(1rem,7dvh,5rem)] text-center">
        <h1 className="font-display leading-[0.9]">
          <span className="block text-[clamp(4.5rem,min(20vw,24dvh),11rem)] text-gold outlined">DOT.AI</span>
          <span className="block text-[clamp(1.6rem,min(6.5vw,8dvh),3.6rem)] outlined">O Esquema do Trilhão</span>
        </h1>
        <button
          type="button"
          autoFocus
          onClick={() => {
            sfx.pop()
            onStart()
          }}
          className="toy mt-[3dvh] animate-idle px-6 py-4 font-display text-[clamp(1.4rem,6vw,2.4rem)] leading-none text-ink [--face:#7be076] lg:px-12 lg:py-6"
        >
          ENTRAR NO GRUPO VIP
        </button>
        {records.best > 0 && (
          <p className="mt-3 flex items-center gap-2 rounded-xl bg-ink px-3 py-1.5 font-semibold">
            <Trophy size={18} className="text-gold" aria-hidden="true" />
            Recorde: fugiu com {money(records.best)}. Finais: {records.endings.length} de 3
          </p>
        )}
      </div>

      <div className="relative min-h-0 flex-1"><Skyline /></div>

      <footer className="relative z-10 bg-ink px-4 py-2.5 text-center text-xs text-white/85 lg:text-sm">
        <p className="mx-auto max-w-3xl text-balance">{LEGAL_NOTICE}</p>
      </footer>
    </main>
  )
}
