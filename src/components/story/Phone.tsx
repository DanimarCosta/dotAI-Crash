import { BookOpen, Check, Citrus, Heart, HelpCircle, Map, NotebookPen, Search, Users, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { CHARACTERS } from '../../data/characters'
import { conceptsIn } from '../../data/story/campaigns'
import { CONCEPTS } from '../../data/story/concepts'
import { EVIDENCE, HANGOUTS } from '../../data/story/world'
import { STORY } from '../../engine/story/config'
import type { Story } from '../../engine/story/story'
import type { ConceptId, EvidenceId, NpcId, StoryState, TalkId } from '../../engine/story/types'
import { LEMONS, NPC_SPOTS } from '../../world/map'
import type { World } from '../../world/World'
import { Avatar } from '../art/Avatar'
import { CityMap } from './CityMap'
import { hasMet, useCampaign, useStory } from './hooks'

const TABS = [
  { id: 'mapa', label: 'Mapa', icon: Map },
  { id: 'pistas', label: 'Pistas', icon: Search },
  { id: 'capitulos', label: 'Capítulos', icon: BookOpen },
  { id: 'relacoes', label: 'Relações', icon: Users },
  { id: 'caderno', label: 'Caderninho', icon: NotebookPen },
  { id: 'ajuda', label: 'Ajuda', icon: HelpCircle },
] as const
type Tab = (typeof TABS)[number]['id']

const NPCS = Object.keys(NPC_SPOTS) as NpcId[]

function MapTab({ story, world, onGo }: { story: Story; world: World; onGo: () => void }) {
  const go = (id: TalkId) => {
    world.target = id
    onGo()
  }
  return (
    <div className="grid gap-3 sm:grid-cols-[1.25fr_1fr]">
      <CityMap world={world} story={story} className="aspect-square w-full rounded-xl border-3 border-ink" />
      <div>
        <p className="mb-2 font-semibold">Para onde? Um feixe de luz marca o lugar.</p>
        <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-1">
          {NPCS.filter((id) => id !== story.script.hero && story.isOpen(id)).map((id) => (
            <li key={id}>
              <button type="button" onClick={() => go(id)} className="flex min-h-10 w-full items-center gap-2 rounded-lg bg-ink/8 px-2 py-1 text-left leading-tight font-medium hover:bg-gold">
                <span className="grid size-5 shrink-0 place-items-center rounded-full border-2 border-ink font-display text-xs" style={{ background: story.hasNews(id) ? '#ffcb2e' : CHARACTERS[id].color }}>
                  {story.hasNews(id) ? '!' : ''}
                </span>
                {HANGOUTS[id]}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function CluesTab({ s }: { s: StoryState }) {
  return (
    <>
      <p className="mb-3">
        Você tem <strong>{s.evidence.length} de 6</strong> provas. Com três, dá para falar sério com o jornal, com o Banco Central ou com o Dante.
      </p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {(Object.keys(EVIDENCE) as EvidenceId[]).map((id) => {
          const e = EVIDENCE[id]
          return s.evidence.includes(id) ? (
            <li key={id} className="-rotate-1 border-2 border-ink bg-[#fff3b8] p-3 shadow-[3px_3px_0_#1d183040]">
              <h3 className="font-display text-lg">{e.name}</h3>
              <p>{e.note}</p>
            </li>
          ) : (
            <li key={id} className="border-2 border-dashed border-ink/50 p-3">
              <h3 className="font-display text-lg">Prova que falta</h3>
              <p>{e.clue}</p>
            </li>
          )
        })}
      </ul>
    </>
  )
}

function ChaptersTab({ s }: { s: StoryState }) {
  const { chapters } = useCampaign()
  const now = chapters.findIndex((c) => !s.flags.includes(c.done))
  return (
    <ol className="grid gap-2">
      {chapters.map((c, i) => {
        const done = now < 0 || i < now
        return (
          <li key={c.title} aria-current={i === now ? 'step' : undefined} className={`flex items-center gap-3 rounded-xl border-2 border-ink p-3 ${i === now ? 'bg-gold' : done ? 'bg-white' : 'border-dashed bg-transparent'}`}>
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink font-display text-xl text-white">{done ? <Check size={20} strokeWidth={4} aria-label="Concluído" /> : i + 1}</span>
            <div>
              <h3 className="font-display text-lg leading-tight">{done || i === now ? c.title : 'Ainda por vir'}</h3>
              {i === now && <p>{c.goal}</p>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function PeopleTab({ s, story }: { s: StoryState; story: Story }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {NPCS.filter((id) => id !== story.script.hero).map((id) => {
        const met = hasMet(s.flags, id)
        const c = CHARACTERS[id]
        const trust = s.trust[id]
        return (
          <li key={id} className="flex items-center gap-3 rounded-xl bg-ink/6 p-2">
            {met ? <Avatar id={id} className="size-14 shrink-0 rounded-xl border-2 border-ink" /> : <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-xl border-2 border-dashed border-ink/60 font-display text-2xl text-ink/60">?</span>}
            <div className="min-w-0 leading-tight">
              <h3 className="font-display text-lg leading-tight">{met ? c.name : 'Alguém que você não conhece'}</h3>
              <p className="text-sm">{met ? c.wants : `${story.isOpen(id) ? 'Costuma ficar em' : 'Ainda fora da bolha'}: ${HANGOUTS[id]}`}</p>
              {met && (
                <p className="mt-1 flex items-center gap-1" aria-label={`Confiança ${trust} de ${STORY.trustMax}`}>
                  {Array.from({ length: STORY.trustMax }, (_, i) => (
                    <Heart key={i} size={15} aria-hidden="true" className={i < Math.abs(trust) ? (trust > 0 ? 'fill-[#ff4d8d] text-ink' : 'fill-ink text-ink') : 'text-ink/35'} />
                  ))}
                  <span className="ml-1 text-sm font-semibold">{trust > 3 ? 'amizade' : trust > 0 ? 'simpatia' : trust === 0 ? 'neutro' : trust > -3 ? 'pé atrás' : 'não quer te ver'}</span>
                </p>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

function NotebookTab({ s }: { s: StoryState }) {
  const total = conceptsIn(useCampaign().script).length
  return (
    <>
      <p className="mb-3">
        O mercado explicado pela Dona Cida: <strong>{s.concepts.length} de {total}</strong> anotações.
        {s.concepts.length === 0 && ' Converse com as pessoas e ela se preenche sozinha.'}
      </p>
      <dl className="grid gap-2 sm:grid-cols-2">
        {[...s.concepts].reverse().map((id: ConceptId) => (
          <div key={id} className="border-2 border-ink bg-[#fffbe6] p-3">
            <dt className="font-display text-xl">{CONCEPTS[id].term}</dt>
            <dd>{CONCEPTS[id].plain}</dd>
            <dd className="mt-1.5 flex gap-2 text-[#4d5b10] italic"><Citrus size={18} aria-hidden="true" className="mt-0.5 shrink-0" />{CONCEPTS[id].lemonade}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}

function Key({ children }: { children: ReactNode }) {
  return <kbd className="inline-block min-w-7 rounded-md border-2 border-ink bg-white px-1.5 text-center font-body font-bold">{children}</kbd>
}

function HelpTab({ s, onQuit }: { s: StoryState; onQuit: () => void }) {
  const { pocketLabel, collects, endings } = useCampaign()
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <section>
        <h3 className="mb-2 font-display text-xl">Controles</h3>
        <ul className="grid gap-2">
          <li><Key>W</Key> <Key>A</Key> <Key>S</Key> <Key>D</Key> ou setas: andar</li>
          <li><Key>Shift</Key> correr, <Key>F</Key> patinete, <Key>Espaço</Key> pular</li>
          <li>Arrastar a tela: olhar em volta</li>
          <li><Key>E</Key> falar ou examinar, <Key>1</Key> a <Key>5</Key> escolher</li>
          <li><Key>C</Key> celular, <Key>M</Key> som</li>
        </ul>
      </section>
      <section>
        <h3 className="mb-2 font-display text-xl">Como funciona</h3>
        <ul className="grid gap-2">
          <li>Você vive <strong>dentro da bolha</strong>. Quando ela cresce, brotam ruas e pessoas novas.</li>
          <li><strong>{pocketLabel}</strong> é dinheiro de verdade. <strong>No papel</strong> é o que dizem que você vale, e some se a bolha estourar.</li>
          <li>Cada escolha muda quem confia em você e qual dos {Object.keys(endings).length} finais acontece.</li>
          {collects && <li>Limões de ouro: <strong>{s.lemons.length} de {LEMONS.length}</strong>. Cada um vale R$ 500 mil.</li>}
          <li>O jogo salva sozinho.</li>
        </ul>
        <button type="button" onClick={onQuit} className="toy mt-4 px-4 py-2 font-display text-lg text-ink [--face:#fff]">Voltar à tela inicial</button>
      </section>
    </div>
  )
}

export function Phone({ story, world, onClose, onQuit }: { story: Story; world: World; onClose: () => void; onQuit: () => void }) {
  const s = useStory(story)
  const { chapters, collects } = useCampaign()
  const tabs = TABS.filter((t) => (t.id !== 'pistas' || collects) && (t.id !== 'capitulos' || chapters.length > 0))
  const [tab, setTab] = useState<Tab>('mapa')
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape' || e.code === 'KeyC') onClose()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="absolute inset-0 z-40 grid place-items-center bg-ink/60 p-2 sm:p-6" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Celular" onClick={(e) => e.stopPropagation()} className="flex max-h-full w-full max-w-4xl animate-rise flex-col overflow-hidden rounded-3xl border-4 border-ink bg-[#f4f1fa] text-ink">
        <div className="flex shrink-0 items-center gap-1 bg-ink p-2">
          <div role="tablist" className="no-scrollbar flex flex-1 gap-1 overflow-x-auto">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl px-2.5 font-display text-base sm:px-4 sm:text-lg ${tab === id ? 'bg-gold text-ink' : 'text-white hover:bg-panel-2'}`}
              >
                <Icon size={19} aria-hidden="true" />
                <span className={tab === id ? '' : 'max-sm:sr-only'}>{label}</span>
              </button>
            ))}
          </div>
          <button type="button" autoFocus onClick={onClose} aria-label="Fechar" className="grid size-11 shrink-0 place-items-center rounded-xl text-white hover:bg-panel-2"><X size={24} strokeWidth={3} /></button>
        </div>
        <div role="tabpanel" className="min-h-0 flex-1 overflow-y-auto p-3 leading-snug sm:p-5">
          {tab === 'mapa' && <MapTab story={story} world={world} onGo={onClose} />}
          {tab === 'pistas' && <CluesTab s={s} />}
          {tab === 'capitulos' && <ChaptersTab s={s} />}
          {tab === 'relacoes' && <PeopleTab s={s} story={story} />}
          {tab === 'caderno' && <NotebookTab s={s} />}
          {tab === 'ajuda' && <HelpTab s={s} onQuit={onQuit} />}
        </div>
      </div>
    </div>
  )
}
