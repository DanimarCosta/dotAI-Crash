import { ChevronRight, Lock } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { CHARACTERS } from '../../data/characters'
import { sfx } from '../../engine/audio'
import type { Story } from '../../engine/story/story'
import type { NpcId } from '../../engine/story/types'
import { Avatar } from '../art/Avatar'
import { useStory } from './hooks'

const VOICE: Record<NpcId, number> = {
  cida: 330, dante: 165, couro: 196, sammy: 294, leo: 220, masa: 247, urso: 147, geronimo: 110, bia: 370, favorino: 131, dario: 262, nilo: 185,
}
const CHAR_MS = 17

/** Texto que se escreve sozinho, com a voz sintetizada de quem fala. */
function useTypewriter(text: string, who: NpcId | 'narrador') {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setCount(text.length)
    setCount(0)
    const start = performance.now()
    let spoken = 0
    const timer = setInterval(() => {
      const n = Math.floor((performance.now() - start) / CHAR_MS)
      if (who !== 'narrador' && n - spoken >= 5 && n < text.length) {
        spoken = n
        sfx.babble(VOICE[who])
      }
      setCount((c) => (c >= text.length ? c : n))
      if (n >= text.length) clearInterval(timer)
    }, CHAR_MS)
    return () => clearInterval(timer)
  }, [text, who])
  return { shown: text.slice(0, count), done: count >= text.length, skip: () => setCount(Infinity) }
}

export function Dialogue({ story }: { story: Story }) {
  const { talk } = useStory(story)
  const node = story.node()
  // A chave reinicia a digitação a cada fala, mesmo se o texto se repetir.
  return talk && node ? <Line key={`${talk.id}.${talk.node}`} story={story} /> : null
}

function Line({ story }: { story: Story }) {
  const [node] = useState(() => story.node()!)
  const choices = story.choices()
  const { shown, done, skip } = useTypewriter(node.text, node.who)
  const narrator = node.who === 'narrador'
  const person = narrator ? null : CHARACTERS[node.who as NpcId]

  const next = () => {
    if (!done) return skip()
    if (choices.length) return
    sfx.pop()
    story.advance()
  }
  const pick = (index: number) => {
    sfx.pop()
    story.choose(index)
  }

  const latest = useRef({ next, pick, done, choices })
  latest.current = { next, pick, done, choices }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey) return
      const now = latest.current
      const digit = /^(?:Digit|Numpad)([1-9])$/.exec(e.code)
      if (digit) {
        const choice = now.choices[Number(digit[1]) - 1]
        if (!now.done) now.next()
        else if (choice?.locked) sfx.deny()
        else if (choice) now.pick(choice.index)
      } else if (e.code === 'KeyE' || ((e.code === 'Enter' || e.code === 'Space') && !(e.target instanceof HTMLButtonElement))) {
        e.preventDefault()
        now.next()
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  return (
    <section
      aria-label="Conversa"
      onClick={next}
      className="absolute inset-x-0 bottom-0 z-30 mx-auto max-w-4xl cursor-pointer px-2 pb-2 sm:px-4 sm:pb-5"
    >
      <div className={`relative rounded-2xl border-3 border-ink px-4 pt-4 pb-4 shadow-[0_8px_0_#00000040] sm:px-6 short:pt-3 short:pb-3 ${narrator ? 'bg-ink/92' : 'bg-white text-ink'}`}>
        {person && (
          <header className="mb-1.5 flex items-center gap-3">
            <Avatar id={node.who as NpcId} className="-mt-9 size-18 shrink-0 rounded-2xl border-3 border-ink sm:-mt-12 sm:size-24 short:-mt-6 short:size-14" />
            <div className="min-w-0 leading-tight">
              <h2 className="font-display text-xl sm:text-2xl">{person.name}</h2>
              <p className="text-sm text-ink/70">{person.role}</p>
            </div>
          </header>
        )}
        {/* O texto completo reserva o espaço, para a caixa não crescer enquanto digita. */}
        <p className={`relative text-[1.06rem] leading-snug text-pretty sm:text-xl short:text-base ${narrator ? 'text-white italic' : 'font-medium'}`}>
          <span className="invisible" aria-hidden="true">{node.text}</span>
          <span className="absolute inset-0" aria-hidden="true">{shown}</span>
          <span className="sr-only" aria-live="polite">{node.text}</span>
        </p>
        {choices.length > 0 ? (
          <ol className={`mt-3 grid gap-1.5 sm:gap-2 short:grid-cols-2 ${done ? '' : 'invisible'}`}>
            {choices.map((c, i) => (
              <li key={c.index}>
                <button
                  type="button"
                  disabled={!!c.locked}
                  onClick={(e) => {
                    e.stopPropagation()
                    pick(c.index)
                  }}
                  className={`flex min-h-11 w-full short:min-h-10 short:text-base items-center gap-3 rounded-xl border-2 border-ink px-3 py-1.5 text-left leading-tight font-semibold transition-transform sm:text-lg ${
                    c.locked ? 'border-dashed bg-[#dcd8e6] text-ink/75' : 'bg-gold text-ink hover:translate-x-1 hover:bg-[#ffd95e] active:translate-x-2'
                  }`}
                >
                  <span className="grid size-6 shrink-0 place-items-center rounded-md bg-ink text-sm text-white">{c.locked ? <Lock size={13} aria-label="Trancada" /> : i + 1}</span>
                  <span>
                    {c.text}
                    {c.locked && <span className="block text-sm font-normal">{c.locked}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <ChevronRight aria-hidden="true" strokeWidth={4} className={`bob absolute right-3 bottom-2 ${done ? '' : 'opacity-0'} ${narrator ? 'text-gold' : 'text-ink'}`} />
        )}
      </div>
    </section>
  )
}
