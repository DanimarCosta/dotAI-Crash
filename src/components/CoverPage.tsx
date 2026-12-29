import { Download, RotateCcw } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { NEWSPAPER, type EndingText } from '../data/endings'
import { CITY_NAME } from '../data/story/world'
import { sfx } from '../engine/audio'
import { MuteButton } from './MuteButton'
import { renderCover } from './newspaperPng'
import { saveFile } from './saveFile'

const DATE = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })

interface Props {
  id: string
  text: Omit<EndingText, 'briefs'>
  photo: string
  stats: [string, string][]
  /** Finais que este jogo tem. */
  all: { id: string; title: string }[]
  found: string[]
  /** Matérias extras entre o texto e o resultado. */
  children?: ReactNode
  /** Rótulo do botão de jogar de novo. */
  again: string
  onRestart: () => void
  onQuit: () => void
}

/** Capa de jornal com a foto da cena final, para os jogos em 3D. */
export function CoverPage({ id, text, photo, stats, all, found, children, again, onRestart, onQuit }: Props) {
  const [date] = useState(() => DATE.format(new Date()))
  const [download, setDownload] = useState<'idle' | 'busy' | 'error'>('idle')

  useEffect(() => sfx.slap(), [])

  const save = async () => {
    if (download === 'busy') return
    setDownload('busy')
    try {
      if (await saveFile(`dotai-${id}.png`, await renderCover({ text, stats, date, art: photo }))) sfx.buy()
      setDownload('idle')
    } catch {
      setDownload('error')
    }
  }

  return (
    <main className="absolute inset-0 z-50 overflow-y-auto bg-ink px-3 pt-4 pb-32">
      <article className="mx-auto max-w-3xl animate-slam bg-paper px-4 py-5 font-print text-print sm:px-10 sm:py-7">
        <p className="text-center font-masthead text-[clamp(1.4rem,calc((100vw-4rem)/10.8),3.9rem)] leading-tight whitespace-nowrap">{NEWSPAPER.name}</p>
        <div className="mt-3 flex flex-wrap justify-between gap-x-4 border-y-2 border-t-4 border-print py-1 text-sm">
          <span>{CITY_NAME}, {date}</span>
          <span>{NEWSPAPER.price}</span>
        </div>
        <h1 className="mt-4 text-center text-[clamp(1.7rem,6.6vw,2.9rem)] leading-[1.04] font-bold text-balance">{text.headline}</h1>
        <p className="mt-2 text-center text-lg text-balance italic sm:text-xl">{text.subhead}</p>
        <figure className="mt-4">
          <img src={photo} alt={text.caption} className="w-full border-2 border-print" />
          <figcaption className="mt-1 text-center text-sm italic">{text.caption}</figcaption>
        </figure>

        <div className="mt-4 gap-8 text-[1.0625rem] leading-snug sm:columns-2">
          {text.body.map((p) => <p key={p} className="mb-3 break-inside-avoid">{p}</p>)}
        </div>

        {children}

        <section aria-label="Resultado" className="mt-2 border-y-4 border-print py-3 text-center">
          <p className="text-xl">Final <strong>{text.title}</strong> ({text.kind.toLowerCase()})</p>
          <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {stats.map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm">{label}</dt>
                <dd className="text-2xl leading-tight font-bold">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-3 text-center">
          <h2 className="text-lg font-bold">Finais descobertos: {all.filter((e) => found.includes(e.id)).length} de {all.length}</h2>
          <ul className="mt-1 flex flex-wrap justify-center gap-x-2 gap-y-1">
            {all.map((e) => (
              <li key={e.id} className={`border px-2 py-0.5 text-sm ${found.includes(e.id) ? 'border-print bg-print text-paper' : 'border-dashed border-print/60'}`}>
                {found.includes(e.id) ? e.title : '? ? ?'}
              </li>
            ))}
          </ul>
        </section>
      </article>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t-4 border-ink bg-panel px-3 pt-2.5 pb-3 text-center">
        <p className="mb-2 text-sm font-medium text-balance">{download === 'error' ? 'Não deu para gerar o PNG. Tente de novo.' : text.nextTip}</p>
        <div className="mx-auto flex max-w-3xl items-stretch gap-2">
          <button type="button" autoFocus onClick={onRestart} className="toy flex h-14 flex-1 items-center justify-center gap-1.5 font-display text-[clamp(0.8rem,3.9vw,1rem)] whitespace-nowrap text-ink [--face:var(--color-gold)] sm:text-xl">
            <RotateCcw size={21} strokeWidth={3} aria-hidden="true" /> {again}
          </button>
          <button type="button" onClick={save} className="toy flex h-14 flex-1 items-center justify-center gap-1.5 font-display text-[clamp(0.8rem,3.9vw,1rem)] whitespace-nowrap text-ink [--face:#fff] sm:text-xl">
            <Download size={21} strokeWidth={3} aria-hidden="true" /> {download === 'busy' ? 'Imprimindo…' : 'Baixar capa'}
          </button>
          <button type="button" onClick={onQuit} className="toy hidden h-14 px-4 font-display text-xl text-ink [--face:#5fd4d0] sm:block">Início</button>
          <MuteButton />
        </div>
      </div>
    </main>
  )
}
