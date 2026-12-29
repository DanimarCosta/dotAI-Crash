import { Download, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { ENDINGS, NEWSPAPER } from '../data/endings'
import { sfx } from '../engine/audio'
import { clock, money } from '../engine/format'
import type { GameState } from '../engine/types'
import { EndingArt } from './art/EndingArt'
import { MuteButton } from './MuteButton'
import { renderCover } from './newspaperPng'

const DATE = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })

function statsOf(s: GameState): [string, string][] {
  return [
    ['No seu bolso', s.ending === 'ultimo' ? 'US$ 37,50' : money(s.valuation)],
    ['Pico da bolha', money(s.peakValuation)],
    ['Pressão no fim', `${Math.floor(s.pressure)}%`],
    ['Voltas do dinheiro', s.laps.toLocaleString('pt-BR')],
    ['Maior combo', `x${s.maxCombo}`],
    ['Duração do esquema', clock(s.time)],
  ]
}

export function NewspaperEnding({ state, isRecord, onRestart }: { state: GameState; isRecord: boolean; onRestart: () => void }) {
  const id = state.ending!
  const text = ENDINGS[id]
  const stats = statsOf(state)
  const [date] = useState(() => DATE.format(new Date()))
  const art = useRef<SVGSVGElement>(null)
  const [download, setDownload] = useState<'idle' | 'busy' | 'error'>('idle')

  useEffect(() => sfx.slap(), [])

  const save = async () => {
    if (!art.current || download === 'busy') return
    setDownload('busy')
    try {
      const blob = await renderCover({ text, stats, date, art: art.current })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `dotai-${id}.png`
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 10_000)
      sfx.buy()
      setDownload('idle')
    } catch {
      setDownload('error')
    }
  }

  return (
    <main className="h-dvh overflow-y-auto bg-ink px-3 pt-4 pb-32">
      <article className="mx-auto max-w-3xl animate-slam bg-paper px-4 py-5 font-print text-print sm:px-10 sm:py-7">
        <p className="text-center font-masthead text-[clamp(1.4rem,calc((100vw-4rem)/10.8),3.9rem)] leading-tight whitespace-nowrap">{NEWSPAPER.name}</p>
        <div className="mt-3 flex flex-wrap justify-between gap-x-4 border-y-2 border-t-4 border-print py-1 text-sm">
          <span>{date}</span>
          <span className="hidden italic md:inline">{NEWSPAPER.motto}</span>
          <span>{NEWSPAPER.price}</span>
        </div>

        <h1 className="mt-4 text-center text-[clamp(1.8rem,7vw,3rem)] leading-[1.02] font-bold text-balance">{text.headline}</h1>
        <p className="mt-2 text-center text-lg text-balance italic sm:text-xl">{text.subhead}</p>

        <figure className="mt-4">
          <EndingArt ref={art} id={id} label={text.caption} className="h-auto w-full border-2 border-print" />
          <figcaption className="mt-1 text-center text-sm italic">{text.caption}</figcaption>
        </figure>

        <section aria-label="Resultado" className="mt-4 border-y-4 border-print py-3 text-center">
          <p className="text-xl">
            Final <strong>{text.title}</strong> ({text.kind.toLowerCase()})
            {isRecord && <strong className="ml-2 inline-block bg-print px-2 text-paper">Novo recorde!</strong>}
          </p>
          <dl className="mt-2 grid grid-cols-2 gap-x-2 gap-y-2 sm:grid-cols-3">
            {stats.map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm">{label}</dt>
                <dd className="text-2xl leading-tight font-bold">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="mt-4 gap-8 text-[1.0625rem] leading-snug sm:columns-2">
          {text.body.map((p) => <p key={p} className="mb-3 break-inside-avoid">{p}</p>)}
        </div>
        <ul className="grid gap-x-8 border-t-2 border-print pt-3 font-bold sm:grid-cols-2">
          {text.briefs.map((b) => <li key={b}>{b}</li>)}
        </ul>
      </article>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t-4 border-ink bg-panel px-3 pt-2.5 pb-3 text-center">
        <p className="mb-2 text-sm font-medium text-balance">{download === 'error' ? 'Não deu para gerar o PNG. Tente de novo.' : text.nextTip}</p>
        <div className="mx-auto flex max-w-3xl items-stretch gap-2">
          <button type="button" autoFocus onClick={onRestart} className="toy flex h-14 flex-1 items-center justify-center gap-1.5 font-display text-[clamp(0.8rem,3.9vw,1rem)] whitespace-nowrap text-ink [--face:var(--color-gold)] sm:text-2xl">
            <RotateCcw size={21} strokeWidth={3} aria-hidden="true" /> Jogar de novo
          </button>
          <button type="button" onClick={save} className="toy flex h-14 flex-[1.35] items-center justify-center gap-1.5 font-display text-[clamp(0.8rem,3.9vw,1rem)] whitespace-nowrap text-ink [--face:#fff] sm:flex-1 sm:text-2xl">
            <Download size={21} strokeWidth={3} aria-hidden="true" /> {download === 'busy' ? 'Imprimindo…' : 'Baixar Capa (PNG)'}
          </button>
          <MuteButton />
        </div>
      </div>
    </main>
  )
}
