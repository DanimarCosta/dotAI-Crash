import { Citrus, NotebookPen, Search, TrendingDown, TrendingUp } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { CHARACTERS } from '../../data/characters'
import { CONCEPTS } from '../../data/story/concepts'
import { CHECKPOINT_LINES, EVIDENCE, type Tip } from '../../data/story/world'
import { sfx } from '../../engine/audio'
import { reais } from '../../engine/format'
import { RUN, STORY } from '../../engine/story/config'
import type { Story } from '../../engine/story/story'
import type { ConceptId, Effects, NpcId } from '../../engine/story/types'
import { LEMONS } from '../../world/map'
import { Avatar } from '../art/Avatar'
import { useCampaign, useStory, useStoryEvents } from './hooks'

interface Toast {
  id: number
  node: ReactNode
  tone: 'bom' | 'ruim' | 'papel' | 'nota'
}

const TONES = { bom: 'bg-cash text-ink', ruim: 'bg-[#ff8a7a] text-ink', papel: 'bg-[#ffd3e6] text-ink', nota: 'bg-white text-ink' }

/** Traduz o efeito de uma escolha em avisos curtos. */
function describe(e: Effects, pocket: string): Omit<Toast, 'id'>[] {
  const out: Omit<Toast, 'id'>[] = []
  if (e.pocket) out.push({ tone: e.pocket > 0 ? 'bom' : 'ruim', node: `${e.pocket > 0 ? '+' : '−'}${reais(Math.abs(e.pocket))} ${pocket.toLowerCase()}` })
  if (e.paper) out.push({ tone: 'papel', node: `+${reais(e.paper)} no papel` })
  if (e.paperTimes) out.push({ tone: 'papel', node: e.paperTimes > 1 ? `Valor no papel x${String(e.paperTimes).replace('.', ',')}` : `Valor no papel cai ${Math.round((1 - e.paperTimes) * 100)}%` })
  if (e.risk && Math.abs(e.risk) >= 3) {
    const Icon = e.risk > 0 ? TrendingUp : TrendingDown
    out.push({ tone: e.risk > 0 ? 'ruim' : 'bom', node: <><Icon size={18} aria-hidden="true" /> A bolha {e.risk > 0 ? 'cresceu' : 'encolheu'}</> })
  }
  for (const [id, d] of Object.entries(e.trust ?? {})) {
    out.push({ tone: d > 0 ? 'bom' : 'ruim', node: <><Avatar id={id as NpcId} className="size-6 rounded-md" /> {CHARACTERS[id as NpcId].name} {d > 0 ? 'gostou' : 'não gostou'}</> })
  }
  if (e.lastro) out.push({ tone: 'bom', node: <><Citrus size={18} aria-hidden="true" /> Mais lastro: seu negócio ficou mais real</> })
  return out
}

/** Avisos, mensagens de celular e anotações do caderninho. */
export function Feed({ story }: { story: Story }) {
  const { talk } = useStory(story)
  const { pocketLabel, riskMessages, crashMessages } = useCampaign()
  const [toasts, setToasts] = useState<Toast[]>([])
  const [message, setMessage] = useState<Tip | null>(null)
  const [concept, setConcept] = useState<ConceptId | null>(null)
  const ids = useRef(0)
  const timers = useRef<{ message?: number; concept?: number }>({})

  const push = (...list: Omit<Toast, 'id'>[]) => {
    const added = list.map((t) => ({ ...t, id: ids.current++ }))
    setToasts((all) => [...all, ...added].slice(-5))
    setTimeout(() => setToasts((all) => all.filter((t) => !added.includes(t))), 3800)
  }
  const say = (tip: Tip, ms = 6500) => {
    clearTimeout(timers.current.message)
    setMessage(tip)
    sfx.message()
    timers.current.message = window.setTimeout(() => setMessage(null), ms)
  }

  useStoryEvents(story, (e) => {
    switch (e.type) {
      case 'effects': {
        // Na volta da mala, o aviso de bônus já conta a história.
        const { trust, ...rest } = e.effects
        push(...describe({ ...rest, trust: e.effects.paper === RUN.paper ? undefined : trust }, pocketLabel))
        if ((e.effects.pocket ?? 0) > 0) sfx.coin(4, 0)
        else if (e.effects.pocket) sfx.lose()
        if (e.effects.lastro) sfx.product()
        break
      }
      case 'learn':
        clearTimeout(timers.current.concept)
        setConcept(e.concept)
        sfx.page()
        timers.current.concept = window.setTimeout(() => setConcept(null), 14_000)
        break
      case 'evidence':
        sfx.win()
        push({ tone: 'nota', node: <><Search size={18} aria-hidden="true" /> Prova: {EVIDENCE[e.id].name} ({story.evidenceCount()} de 6)</> })
        break
      case 'runStart':
        sfx.bell(2)
        push({ tone: 'nota', node: `Dinheiro real na mala: ${reais(RUN.cash)}` })
        break
      case 'checkpoint':
        sfx.lap(e.step + 1)
        say({ from: e.at, text: CHECKPOINT_LINES[e.at] })
        push({ tone: 'papel', node: `Receita anunciada: ${reais(RUN.cash * (e.step + 1))}` }, { tone: 'nota', node: `Dinheiro real: ${reais(RUN.cash)}` })
        break
      case 'lap':
        push({ tone: e.onTime ? 'bom' : 'nota', node: e.onTime ? 'Entrega no prazo: bônus dobrado!' : 'Entrega atrasada: sem bônus' })
        break
      case 'riskLevel':
        sfx.crack(STORY.riskLevels.indexOf(e.level) + 1)
        say(riskMessages[e.level], 8000)
        break
      case 'lemon':
        sfx.diamond()
        push({ tone: 'bom', node: <><Citrus size={18} aria-hidden="true" /> Limão de ouro {e.found} de {LEMONS.length}: +{reais(STORY.lemonValue)}</> })
        break
      case 'crash':
        setConcept(null)
        setToasts([])
        crashMessages.forEach((tip, i) => setTimeout(() => story.getSnapshot().phase === 'estouro' && say(tip), 4500 + i * 7500))
    }
  })

  return (
    <>
      <ul aria-live="polite" className="pointer-events-none absolute top-60 left-2 z-30 flex flex-col items-start gap-1.5 sm:top-44 sm:left-3 short:top-28">
        {toasts.map((t) => (
          <li key={t.id} className={`flex animate-rise items-center gap-1.5 rounded-lg border-2 border-ink px-2.5 py-1 text-sm font-semibold sm:text-base ${TONES[t.tone]}`}>{t.node}</li>
        ))}
      </ul>
      <div className={`pointer-events-none absolute right-2 z-20 flex w-[min(56vw,21rem)] flex-col items-end gap-2 sm:top-58 sm:right-3 lg:top-40 short:top-28 ${talk ? 'top-36' : 'top-60'}`}>
        {concept && (
          <button type="button" onClick={() => setConcept(null)} className={`pointer-events-auto rotate-1 animate-rise border-2 border-ink bg-[#fffbe6] p-3 text-left text-sm leading-snug text-ink shadow-[4px_4px_0_#1d183055] sm:text-base ${talk ? 'short:hidden' : ''}`}>
            <span className="flex items-center gap-1.5 font-display text-lg leading-tight sm:text-xl"><NotebookPen size={18} aria-hidden="true" className="shrink-0" />{CONCEPTS[concept].term}</span>
            <span className="mt-1 block">{CONCEPTS[concept].plain}</span>
            <span className="mt-1.5 hidden text-[#4d5b10] italic sm:block short:hidden">{CONCEPTS[concept].lemonade}</span>
          </button>
        )}
        {message && !(talk && concept) && (
          <div className="flex animate-rise items-start gap-2 rounded-2xl border-3 border-ink bg-panel p-2 text-sm leading-snug sm:text-base">
            <Avatar id={message.from} className="size-10 shrink-0 rounded-xl" />
            <p><strong className="block" style={{ color: CHARACTERS[message.from].color }}>{CHARACTERS[message.from].name}</strong>{message.text}</p>
          </div>
        )}
      </div>
    </>
  )
}
