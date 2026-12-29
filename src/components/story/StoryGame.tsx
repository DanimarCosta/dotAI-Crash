import { useCallback, useEffect, useRef, useState } from 'react'
import { CAMPAIGNS } from '../../data/story/campaigns'
import { DISTRICTS, PLACES } from '../../data/story/world'
import { sfx } from '../../engine/audio'
import { music } from '../../engine/music'
import { addEnding, clearStory, loadStory, saveStory } from '../../engine/story/save'
import { Story } from '../../engine/story/story'
import type { CampaignId, PlaceId, StoryEndingId, TalkId } from '../../engine/story/types'
import { World } from '../../world/World'
import { useMediaQuery } from '../hooks'
import { CityMap } from './CityMap'
import { Dialogue } from './Dialogue'
import { Feed } from './Feed'
import { EdgeNote, StoryHud } from './Hud'
import { CampaignContext, nameOf, useCampaign, useStory, useStoryEvents } from './hooks'
import { Phone } from './Phone'
import { StoryEnding } from './StoryEnding'
import { TitleScreen } from './TitleScreen'
import { TouchControls } from './TouchControls'

/** Cada partida nova remonta a cidade do zero. */
export default function StoryGame({ onArcade, onBlow }: Exits) {
  const [session, setSession] = useState<{ id: number; campaign: CampaignId; playing: boolean; fresh: boolean }>({ id: 0, campaign: 'limonada', playing: false, fresh: false })
  const go = (campaign: CampaignId, playing: boolean, fresh: boolean) => setSession((s) => ({ id: s.id + 1, campaign, playing, fresh }))
  return (
    <Session
      key={session.id}
      {...session}
      onArcade={onArcade}
      onBlow={onBlow}
      onPlay={(campaign, fresh) => go(campaign, true, fresh)}
      onNew={() => go(session.campaign, true, true)}
      onTitle={() => go('limonada', false, false)}
    />
  )
}

interface Exits {
  onArcade: () => void
  /** Abre o jogo "Sopra!". */
  onBlow: () => void
}

interface SessionProps extends Exits {
  campaign: CampaignId
  /** Falso na tela inicial, em que a cidade só enfeita. */
  playing: boolean
  /** Ignora a partida salva. */
  fresh: boolean
  onPlay: (campaign: CampaignId, fresh: boolean) => void
  onNew: () => void
  onTitle: () => void
}

function Session({ campaign, playing, fresh, onArcade, onBlow, onPlay, onNew, onTitle }: SessionProps) {
  const [save] = useState(() => (fresh || !playing ? null : loadStory(campaign)))
  const [story] = useState(() => new Story(CAMPAIGNS[campaign].script, save?.state))
  const canvas = useRef<HTMLCanvasElement>(null)
  const [world, setWorld] = useState<World | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let gone = false
    let made: World | null = null
    World.create(canvas.current!, story).then(
      (w) => {
        if (gone) return w.dispose()
        made = w
        w.attract = !playing
        if (playing && save) w.teleport(save.x, save.z)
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
  }, [story, playing, save])

  return (
    <CampaignContext value={CAMPAIGNS[campaign]}>
    <div className="relative h-dvh overflow-hidden bg-[#8fc9f2]">
      <canvas ref={canvas} className="absolute inset-0 h-full w-full cursor-grab touch-none outline-none active:cursor-grabbing" />
      {!playing && (
        <TitleScreen ready={!!world} failed={failed} onPlay={onPlay} onBlow={onBlow} onArcade={onArcade} />
      )}
      {playing && world && <Play story={story} world={world} onNew={onNew} onTitle={onTitle} />}
      {playing && !world && <p className="absolute inset-0 grid place-items-center font-display text-3xl outlined">{failed ? 'O 3D não abriu.' : 'Montando a cidade…'}</p>}
    </div>
    </CampaignContext>
  )
}

function Play({ story, world, onNew, onTitle }: { story: Story; world: World; onNew: () => void; onTitle: () => void }) {
  const s = useStory(story)
  const campaign = useCampaign()
  const { chapters } = campaign
  const touch = useMediaQuery('(pointer: coarse)')
  const [phone, setPhone] = useState(false)
  const [banner, setBanner] = useState<{ title: string; text: string; small?: boolean } | null>(null)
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
      const chapter = chapters.find((c) => !flags.includes(c.done))
      if (chapter) world.target = chapter.done === 'c4' && flags.includes('convite') ? 'iate' : chapter.at
      else if (campaign.id === 'limonada' && flags.includes('aberto') && !flags.includes('dante1')) world.target = 'dante'
      saveStory(campaign.id, { state: story.getSnapshot(), x: world.view.x, z: world.view.z })
    }
    world.controls.release()
  }, [s.talk, s.phase, story, world, campaign, chapters])

  useEffect(() => {
    const timer = setInterval(() => {
      if (story.getSnapshot().phase === 'livre') saveStory(campaign.id, { state: story.getSnapshot(), x: world.view.x, z: world.view.z })
    }, 5000)
    return () => clearInterval(timer)
  }, [story, world, campaign])

  const togglePhone = useCallback((open: boolean) => {
    setPhone(open)
    sfx.page()
    world.paused = open
    world.controls.release()
  }, [world])

  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useStoryEvents(story, (e) => {
    if (e.type === 'grow') {
      sfx.inflate()
      const { name, news } = DISTRICTS[e.level]
      setBanner({ title: `Mapa novo: ${name}`, text: news, small: true })
      timers.current.push(window.setTimeout(() => setBanner((b) => (b?.small ? null : b)), 4600))
    }
    if (e.type === 'crash') {
      sfx.explosion()
      setBanner({ title: 'A BOLHA ESTOUROU', text: 'O papel virou papel. Só vale o que está no bolso e quem confia em você.' })
      timers.current.push(window.setTimeout(() => setBanner(null), 5500))
      clearStory(campaign.id)
    }
    if (e.type === 'ending') {
      music.stop()
      sfx.bell(3)
      clearStory(campaign.id)
      world.stageEnding(e.id)
      setBanner({ title: campaign.endings[e.id]!.title, text: campaign.endings[e.id]!.kind })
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
          <EdgeNote world={world} />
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
        <div role="alert" className={`pointer-events-none absolute inset-x-0 z-40 animate-slam ${s.phase === 'fim' ? 'top-[8%]' : banner.small ? 'top-[45%] sm:top-[24%] short:top-[30%]' : 'top-[26%]'} px-4 text-center`}>
          <p className={`font-display leading-none outlined ${banner.small ? 'text-[clamp(1.7rem,5vw,3.4rem)] text-[#ffb3d6]' : 'text-[clamp(2.4rem,9vw,6rem)] text-gold'}`}>{banner.title}</p>
          <p className={`mx-auto mt-3 w-fit max-w-2xl rounded-xl bg-ink/85 px-4 py-2 font-semibold text-balance ${banner.small ? 'sm:text-lg' : 'text-lg sm:text-2xl'}`}>{banner.text}</p>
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
