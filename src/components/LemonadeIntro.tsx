import { useEffect, useRef, useState } from 'react'
import { sfx } from '../engine/audio'
import { START_VALUATION } from '../engine/config'
import { money } from '../engine/format'
import { Avatar, Bust } from './art/Avatar'
import { INK } from './art/iso'
import { confetti } from './Confetti'
import { usePress } from './hooks'
import { MuteButton } from './MuteButton'
import { Sky } from './Sky'

const COUNT_UP_MS = 1300
const EXIT_MS = 3400

function Stand({ rich, sip }: { rich: boolean; sip: number }) {
  const S = { stroke: INK, strokeWidth: 6, strokeLinejoin: 'round' } as const
  return (
    <svg viewBox="0 0 600 470" className="h-full w-full overflow-visible" role="img" aria-label="Barraquinha de limonada">
      <rect x={-1500} y={395} width={3600} height={500} fill="#56c460" {...S} />
      <g transform="translate(235 112) scale(2.05)"><Bust id="voce" dark={rich} /></g>
      <path d="M118 130V400M482 130V400" stroke={INK} strokeWidth={24} />
      <path d="M118 130V400M482 130V400" stroke="#c98a4b" strokeWidth={13} />
      {/* toldo */}
      <g {...S}>
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} d={`M${120 + i * 60} 48h60l${(i - 2) * 9} 74a34 27 0 0 1 ${-78} 0z`} fill={i % 2 ? '#fff' : rich ? '#ffcb2e' : '#ffe14d'} />
        ))}
        <rect x={112} y={34} width={376} height={22} rx={8} fill={rich ? '#ffcb2e' : '#c98a4b'} />
      </g>
      {/* balcão */}
      <rect x={82} y={252} width={436} height={28} rx={8} fill="#e2a765" {...S} />
      <rect x={100} y={280} width={400} height={122} fill="#c98a4b" {...S} />
      <path d="M100 320h400M100 361h400" stroke={INK} strokeWidth={3} opacity={0.35} />
      <rect x={138} y={294} width={324} height={80} rx={8} fill="#fff" {...S} />
      <text x={rich ? 258 : 300} y={350} textAnchor="middle" fontFamily="Lilita One" fontSize={rich ? 40 : 50} fill={INK}>LIMONADA</text>
      {rich && (
        <g className="animate-slam" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
          <g transform="rotate(-8 412 334)">
            <rect x={360} y={292} width={116} height={78} rx={14} fill="#ff66b2" {...S} />
            <text x={418} y={351} textAnchor="middle" fontFamily="Lilita One" fontSize={58} fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" style={{ paintOrder: 'stroke' }}>.AI</text>
          </g>
        </g>
      )}
      {/* jarra e copos */}
      <g {...S}>
        <path d="M424 188q34 2 30 26q-3 18 -30 16" fill="none" strokeWidth={8} />
        <path d="M368 172h60l-7 80h-46z" fill="#eafaff" />
        <path d={`M${370 + sip} ${196 + sip * 4}H${426 - sip}L421 250h-46z`} fill="#ffe14d" stroke="none" />
        <circle cx={392} cy={225} r={10} fill="#fff6a8" strokeWidth={3} />
        <path d="M158 214h30l-4 38h-22z" fill="#ffe14d" />
      </g>
    </svg>
  )
}

/** Prólogo: vender copos rende US$ 1. Um adesivo rende meio bilhão. */
export function LemonadeIntro({ onDone }: { onDone: () => void }) {
  const [cups, setCups] = useState(0)
  const [rich, setRich] = useState(false)
  const [value, setValue] = useState(50)
  const done = useRef(onDone)
  useEffect(() => {
    done.current = onDone
  })

  const sell = usePress(() => {
    if (rich) return
    setCups((c) => c + 1)
    setValue((v) => v + 1)
    sfx.pop()
  })
  const stick = usePress(() => {
    if (rich) return
    setRich(true)
    sfx.slap()
    sfx.bell(3)
    confetti(260, 0.5, 0.5)
  })

  useEffect(() => {
    if (!rich) return
    const from = 50
    const start = performance.now()
    let frame = 0
    const count = (now: number) => {
      const t = Math.min(1, (now - start) / COUNT_UP_MS)
      setValue(t === 1 ? START_VALUATION : from * (START_VALUATION / from) ** t)
      if (t < 1) frame = requestAnimationFrame(count)
    }
    frame = requestAnimationFrame(count)
    const invite = setTimeout(() => sfx.message(), COUNT_UP_MS)
    const exit = setTimeout(() => done.current(), EXIT_MS)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(invite)
      clearTimeout(exit)
    }
  }, [rich])

  const famous = value === START_VALUATION

  return (
    <main className="relative flex h-dvh flex-col overflow-hidden">
      <Sky />
      <div className="absolute top-3 right-3 z-20"><MuteButton /></div>

      <div className="relative z-10 pt-[4dvh] text-center">
        <p className="font-display text-xl outlined lg:text-2xl">Sua empresa vale</p>
        <p aria-live="polite" className={`font-display text-6xl leading-none tabular-nums outlined lg:text-8xl ${rich ? 'text-gold' : ''}`}>{money(value)}</p>
      </div>

      {/* A barraquinha cresce por trás dos botões e o chão continua até o fim da tela. */}
      <div className={`relative min-h-0 flex-1 pt-2 transition-transform duration-500 ${rich ? 'scale-108' : ''}`}><Stand rich={rich} sip={Math.min(cups, 8)} /></div>

      <div className="relative z-10 flex min-h-32 flex-col items-center justify-center gap-2 bg-panel px-4 pt-3 pb-4 border-t-4 border-ink">
        {rich ? (
          famous && (
            <div role="status" className="flex animate-rise items-center gap-3 rounded-2xl border-3 border-ink bg-white p-3 pr-5 text-ink">
              <Avatar id="masa" className="size-12 rounded-full border-2 border-ink" />
              <p className="leading-tight">
                <strong className="block">Tio Masa</strong>
                Visionário! Entra aqui no grupo VIP.
              </p>
            </div>
          )
        ) : (
          <>
            <button type="button" autoFocus {...stick} className="toy animate-idle px-8 py-4 font-display text-2xl leading-none text-white [--face:#ff66b2] lg:text-3xl">
              <span className="outlined">COLAR ADESIVO .AI</span>
            </button>
            <button type="button" {...sell} className="min-h-11 rounded-xl px-4 font-semibold text-white underline decoration-2 underline-offset-4 hover:bg-white/10">
              {cups < 5 ? 'ou vender um copo (+US$ 1)' : 'Você está trabalhando? Que fofo. (+US$ 1)'}
            </button>
          </>
        )}
      </div>
    </main>
  )
}
