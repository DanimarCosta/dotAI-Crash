import { useCallback, useEffect, useRef, useState } from 'react'
import { SCRIPT } from '../../data/story/dialogues'
import { STORY_ENDINGS } from '../../data/story/endings'
import { PLACES } from '../../data/story/world'
import { sfx } from '../../engine/audio'
import { music } from '../../engine/music'
import { addEnding, clearStory, loadStory, saveStory } from '../../engine/story/save'
import { Story } from '../../engine/story/story'
import type { PlaceId, StoryEndingId, TalkId } from '../../engine/story/types'
import { World } from '../../world/World'
import { useMediaQuery } from '../hooks'
import { CityMap } from './CityMap'
import { Dialogue } from './Dialogue'
import { Feed } from './Feed'
import { StoryHud } from './Hud'
import { nameOf, useStory, useStoryEvents } from './hooks'
import { Phone } from './Phone'
import { StoryEnding } from './StoryEnding'
import { TitleScreen } from './TitleScreen'
import { TouchControls } from './TouchControls'

/** Cada partida nova remonta a cidade do zero. */
export default function StoryGame({ onArcade }: { onArcade: () => void }) {
  const [session, setSession] = useState({ id: 0, fresh: false })
  return (
    <Session
      key={session.id}
      fresh={session.fresh}
      onArcade={onArcade}
      onNew={() => setSession((s) => ({ id: s.id + 1, fresh: true }))}
      onTitle={() => setSession((s) => ({ id: s.id + 1, fresh: false }))}
    />
  )
}

interface SessionProps {
  /** Pula a tela inicial e começa do zero. */
  fresh: boolean
  onArcade: () => void
  onNew: () => void
  onTitle: () => void
}

function Session({ fresh, onArcade, onNew, onTitle }: SessionProps) {
  const [save] = useState(() => (fresh ? null : loadStory()))
  const [story] = useState(() => new Story(SCRIPT, save?.state))
  const canvas = useRef<HTMLCanvasElement>(null)
  const [world, setWorld] = useState<World | null>(null)
  const [failed, setFailed] = useState(false)
  const [playing, setPlaying] = useState(fresh)

  useEffect(() => {
    let gone = false
    let made: World | null = null
    World.create(canvas.current!, story).then(
      (w) => {
        if (gone) return w.dispose()
        made = w
        w.attract = !fresh
        // Atalho de teste: no `npm run dev`, dá para mexer na cidade pelo console.
        if (import.meta.env.DEV) Object.assign(window, { __world: w, __story: story })
        setWorld(w)
      },
      () => setFailed(true),
    )
    return () => {
      gone = true
      made?.dispose()
      music.stop()
    }
  }, [story, fresh])

  const play = () => {
    if (!world) return
    if (save) world.teleport(save.x, save.z)
    else world.teleport(world.view.x, world.view.z)
    world.attract = false
    setPlaying(true)
  }

  return (
    <div className="relative h-dvh overflow-hidden bg-[#8fc9f2]">
      <canvas ref={canvas} className="absolute inset-0 h-full w-full cursor-grab touch-none outline-none active:cursor-grabbing" />
      {!playing && (
        <TitleScreen ready={!!world} failed={failed} canContinue={!!save} onContinue={play} onNew={save ? onNew : play} onArcade={onArcade} />
      )}
      {playing && world && <Play story={story} world={world} onNew={onNew} onTitle={onTitle} />}
      {playing && !world && <p className="absolute inset-0 grid place-items-center font-display text-3xl outlined">{failed ? 'O 3D não abriu.' : 'Montando a cidade…'}</p>}
    </div>
  )
}

function Play({ story, world, onNew, onTitle }: { story: Story; world: World; onNew: () => void; onTitle: () => void }) {
  const s = useStory(story)
  const touch = useMediaQuery('(pointer: coarse)')
  const [phone, setPhone] = useState(false)
  const [banner, setBanner] = useState<{ title: string; text: string } | null>(null)
  const [final, setFinal] = useState<{ photo: string; found: StoryEndingId[] } | null>(null)

  useEffect(() => {
    music.start()
    if (!story.getSnapshot().flags.includes('aberto')) world.target = 'cida'
    return () => music.stop()
  }, [story, world])

  useEffect(() => music.setTension(s.risk / 100), [s.risk])
  useEffect(() => music.setPanic(s.phase === 'estouro'), [s.phase])
  useEffect(() => {
    music.duck(!!s.talk)
    if (s.talk) {
      if (world.target === s.talk.id) world.target = null
    } else if (s.phase === 'livre') {
      const { flags } = story.getSnapshot()
      if (flags.includes('aberto') && !flags.includes('dante1')) world.target = 'dante'
      saveStory({ state: story.getSnapshot(), x: world.view.x, z: world.view.z })
    }
    world.controls.release()
  }, [s.talk, s.phase, story, world])

  useEffect(() => {
    const timer = setInterval(() => {
      if (story.getSnapshot().phase === 'livre') saveStory({ state: story.getSnapshot(), x: world.view.x, z: world.view.z })
    }, 5000)
    return () => clearInterval(timer)
  }, [story, world])

  const togglePhone = useCallback((open: boolean) => {
    setPhone(open)
    sfx.page()
    world.paused = open
    world.controls.release()
  }, [world])

  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useStoryEvents(story, (e) => {
    if (e.type === 'crash') {
      sfx.explosion()
      setBanner({ title: 'A BOLHA ESTOUROU', text: 'O papel virou papel. Só vale o que está no bolso e quem confia em você.' })
      timers.current.push(window.setTimeout(() => setBanner(null), 5500))
      clearStory()
    }
    if (e.type === 'ending') {
      music.stop()
      sfx.bell(3)
      clearStory()
      world.stageEnding(e.id)
      setBanner({ title: STORY_ENDINGS[e.id].title, text: STORY_ENDINGS[e.id].kind })
      timers.current.push(
        window.setTimeout(() => {
          const photo = world.photo(1200, 760)
          world.paused = true
          setBanner(null)
          setFinal({ photo, found: addEnding(e.id) })
        }, 4200),
      )
    }
  })

  const free = !s.talk && !phone && s.phase !== 'fim'
  useEffect(() => {
    if (!free) return
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey) return
      if (e.code === 'KeyE') world.interact()
      else if (e.code === 'Enter' && !(e.target instanceof HTMLButtonElement)) world.interact()
      else if (e.code === 'KeyF') world.toggleScooter()
      else if (e.code === 'KeyC') togglePhone(true)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [free, world, togglePhone])

  if (final) return <StoryEnding state={s} photo={final.photo} found={final.found} onRestart={onNew} onQuit={onTitle} />

  return (
    // Um botão clicado não pode ficar com o foco, senão a barra de espaço clica de novo em vez de pular.
    <div className="contents" onPointerUp={() => !phone && (document.activeElement as HTMLElement | null)?.blur?.()}>
      {s.phase !== 'fim' && (
        <>
          <StoryHud story={story} world={world} onPhone={() => togglePhone(true)} />
          <Feed story={story} />
          <Dialogue story={story} />
        </>
      )}
      {free && (
        <>
          <Prompt world={world} touch={touch} />
          {touch ? <TouchControls world={world} /> : <DesktopHints />}
          <CityMap
            world={world}
            story={story}
            span={150}
            className={`pointer-events-none absolute z-10 border-3 border-ink ${touch ? 'top-52 right-2 size-24 rounded-xl short:top-auto short:right-auto short:bottom-6 short:left-44' : 'bottom-4 left-4 size-48 rounded-2xl'}`}
          />
        </>
      )}
      {banner && (
        <div role="alert" className={`pointer-events-none absolute inset-x-0 z-40 animate-slam ${s.phase === 'fim' ? 'top-[8%]' : 'top-[26%]'} px-4 text-center`}>
          <p className="font-display text-[clamp(2.4rem,9vw,6rem)] leading-none text-gold outlined">{banner.title}</p>
          <p className="mx-auto mt-3 w-fit max-w-2xl rounded-xl bg-ink/85 px-4 py-2 text-lg font-semibold text-balance sm:text-2xl">{banner.text}</p>
        </div>
      )}
      {phone && <Phone story={story} world={world} onClose={() => togglePhone(false)} onQuit={onTitle} />}
    </div>
  )
}

/** Aviso de ação quando há alguém ou algo por perto. */
function Prompt({ world, touch }: { world: World; touch: boolean }) {
  const [near, setNear] = useState<TalkId | null>(null)
  useEffect(() => {
    const timer = setInterval(() => setNear(world.view.near), 80)
    return () => clearInterval(timer)
  }, [world])
  if (!near) return null
  const label = near in PLACES ? `${PLACES[near as PlaceId].verb}: ${nameOf(near)}` : `Falar com ${nameOf(near)}`
  return (
    <div className={`absolute left-1/2 z-20 -translate-x-1/2 ${touch ? 'bottom-46 short:right-4 short:bottom-28 short:left-auto short:translate-x-0' : 'bottom-24'}`}>
      <button type="button" onClick={() => world.interact()} className="toy flex animate-idle items-center gap-2.5 px-4 py-2.5 font-display text-lg whitespace-nowrap text-ink [--face:var(--color-gold)] sm:text-2xl">
        {!touch && <kbd className="grid size-8 place-items-center rounded-lg bg-ink font-display text-xl text-white">E</kbd>}
        {label}
      </button>
    </div>
  )
}

/** Lembrete de teclas: some depois de meio minuto. */
function DesktopHints() {
  const [show, setShow] = useState(true)
  useEffect(() => {
    const timer = setTimeout(() => setShow(false), 30_000)
    return () => clearTimeout(timer)
  }, [])
  if (!show) return null
  return (
    <ul className="pointer-events-none absolute right-4 bottom-4 z-10 grid gap-1 rounded-xl bg-ink/75 px-4 py-3 text-base font-medium">
      {[['WASD', 'andar'], ['Shift', 'correr'], ['F', 'patinete'], ['Mouse', 'arraste para olhar'], ['C', 'mapa e pistas']].map(([key, what]) => (
        <li key={key} className="flex gap-3"><strong className="w-14 text-gold">{key}</strong>{what}</li>
      ))}
    </ul>
  )
}
