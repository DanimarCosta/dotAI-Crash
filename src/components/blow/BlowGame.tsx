import { Pause, Wind } from 'lucide-react'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import {
  BLOW_ENDINGS, BLOW_HERO, BLOW_STEPS, BLOW_TITLE, FILM_TEXT, LOT_TEXT, ROBBED_TEXT, ROUND_NAMES, THREAT_TEXT,
} from '../../data/blow'
import { sfx } from '../../engine/audio'
import { Blow, type BlowEvent, type BlowHud } from '../../engine/blow/blow'
import { BLOW, type BlowEndingId } from '../../engine/blow/config'
import { loadBlow, saveBlow, type BlowRecords } from '../../engine/blow/storage'
import { clock, money } from '../../engine/format'
import { music } from '../../engine/music'
import { BlowWorld } from '../../world/blow/BlowWorld'
import { CoverPage } from '../CoverPage'
import { useMediaQuery } from '../hooks'
import { MuteButton } from '../MuteButton'
import { Stick } from '../Stick'
import { BlowMeters } from './BlowMeters'
import { Markers } from './Markers'

export default function BlowGame({ onQuit }: { onQuit: () => void }) {
  const [round, setRound] = useState(0)
  return <Match key={round} first={round === 0} onAgain={() => setRound((n) => n + 1)} onQuit={onQuit} />
}

interface Note {
  id: number
  text: string
  tone: 'ruim' | 'bom'
}

const statsOf = (s: BlowHud, records: BlowRecords): [string, string][] => [
  ['Valuation', money(s.value)],
  ['Caixa', money(s.cash)],
  ['Produtos reais', `${s.products} de ${BLOW.solid}`],
  ['Ameaças evitadas', String(s.dodged)],
  ['Furos remendados', String(s.patched)],
  ['Recorde', money(records.best)],
]

function Match({ first, onAgain, onQuit }: { first: boolean; onAgain: () => void; onQuit: () => void }) {
  const [game] = useState(() => new Blow())
  const s = useSyncExternalStore(game.subscribe, game.getSnapshot)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [world, setWorld] = useState<BlowWorld | null>(null)
  const [failed, setFailed] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [paused, setPaused] = useState(false)
  const [note, setNote] = useState<Note | null>(null)
  const [banner, setBanner] = useState<{ title: string; text: string } | null>(null)
  const [final, setFinal] = useState<{ ending: BlowEndingId; photo: string; records: BlowRecords } | null>(null)
  const touch = useMediaQuery('(pointer: coarse)')

  useEffect(() => {
    let gone = false
    let made: BlowWorld | null = null
    BlowWorld.create(canvas.current!, game).then(
      (w) => {
        if (gone) return w.dispose()
        made = w
        // Atalho de teste: no `npm run dev`, dá para mexer no jogo pelo console.
        if (import.meta.env.DEV) Object.assign(window, { __blow: game, __blowWorld: w })
        setWorld(w)
      },
      () => setFailed(true),
    )
    return () => {
      gone = true
      made?.dispose()
      music.stop()
    }
  }, [game])

  const start = () => {
    if (!world) return
    sfx.bell()
    world.waiting = false
    world.controls.release()
    music.start()
    setPlaying(true)
  }
  const pause = (value: boolean) => {
    if (!world || !playing || s.over) return
    sfx.page()
    world.paused = value
    world.controls.release()
    setPaused(value)
  }

  useEffect(() => music.setTension(1 - s.film / Math.max(1, s.maxFilm)), [s.film, s.maxFilm])

  useEffect(() => {
    const timers = new Set<number>()
    const later = (fn: () => void, ms: number) => timers.add(window.setTimeout(fn, ms))
    let ids = 0
    let paid = 0
    const tell = (text: string, tone: Note['tone']) => {
      const id = ++ids
      setNote({ id, text, tone })
      later(() => setNote((n) => (n?.id === id ? null : n)), 3600)
    }
    const off = game.on((e: BlowEvent) => {
      switch (e.type) {
        case 'coin':
          if (e.combo) sfx.coin(Math.min(12, e.combo), e.combo)
          else sfx.win()
          break
        case 'pay':
          if (e.share - paid > 0.08 || e.share < paid) {
            paid = e.share
            sfx.tap(e.share)
          }
          break
        case 'built':
          if (e.kind === 'produto') sfx.product()
          else sfx.buy()
          tell(`${LOT_TEXT[e.kind].name}: ${LOT_TEXT[e.kind].what.toLowerCase()}`, 'bom')
          break
        case 'ready':
          sfx.bell(2)
          tell('Meta batida! Corra para o sino no centro.', 'bom')
          break
        case 'round': {
          sfx.inflate()
          const { name, news } = ROUND_NAMES[e.round]
          setBanner({ title: name, text: news })
          later(() => setBanner(null), 3400)
          break
        }
        case 'threat': {
          const list = THREAT_TEXT[e.kind]
          tell(list[e.id % list.length], 'ruim')
          if (e.kind === 'juros') sfx.alarm()
          else sfx.message()
          break
        }
        case 'hole':
          sfx.puncture()
          break
        case 'patched':
          sfx.win()
          break
        case 'breath':
          sfx.breath()
          break
        case 'repelled':
          if (e.kind === 'juros') sfx.thud()
          else sfx.pop()
          break
        case 'robbed':
          if (e.kind === 'juros') sfx.thud()
          sfx.lose()
          tell(ROBBED_TEXT[e.kind], 'ruim')
          break
        case 'film':
          sfx.crack(e.level < 50 ? 3 : 1)
          tell(FILM_TEXT[e.level], 'ruim')
          break
        case 'over': {
          music.stop()
          if (e.ending === 'estourou' || e.ending === 'trilhao') sfx.explosion()
          else sfx.diamond()
          const { title, kind } = BLOW_ENDINGS[e.ending]
          setNote(null)
          setBanner({ title, text: kind })
          later(() => {
            const w = worldRef.current
            if (!w) return
            const photo = w.photo()
            w.paused = true
            setBanner(null)
            setFinal({ ending: e.ending, photo, records: saveBlow(e.ending, game.value) })
          }, 4600)
          break
        }
      }
    })
    return () => {
      off()
      timers.forEach(clearTimeout)
    }
  }, [game])
  const worldRef = useRef(world)
  worldRef.current = world

  const latest = useRef({ pause, paused })
  latest.current = { pause, paused }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) latest.current.pause(!latest.current.paused)
    }
    const onHide = () => document.hidden && !latest.current.paused && latest.current.pause(true)
    addEventListener('keydown', onKey)
    document.addEventListener('visibilitychange', onHide)
    return () => {
      removeEventListener('keydown', onKey)
      document.removeEventListener('visibilitychange', onHide)
    }
  }, [])

  if (final) {
    return (
      <CoverPage
        id={`sopra-${final.ending}`}
        text={BLOW_ENDINGS[final.ending]}
        photo={final.photo}
        stats={statsOf(s, final.records)}
        all={(Object.keys(BLOW_ENDINGS) as BlowEndingId[]).map((id) => ({ id, title: BLOW_ENDINGS[id].title }))}
        found={final.records.endings}
        again="Soprar de novo"
        onRestart={onAgain}
        onQuit={onQuit}
      >
        <p className="mt-1 text-center italic">Tempo dentro da bolha: {clock(s.time)}. Acordos circulares: {s.deals}.</p>
      </CoverPage>
    )
  }

  return (
    // Um botão clicado não pode ficar com o foco, senão a barra de espaço clica de novo em vez de soprar.
    <div className="relative h-dvh overflow-hidden bg-[#8fc9f2]" onPointerUp={() => playing && !paused && (document.activeElement as HTMLElement | null)?.blur?.()}>
      <canvas ref={canvas} className="absolute inset-0 h-full w-full touch-none outline-none" />
      {world && playing && !s.over && <Markers game={game} world={world} touch={touch} />}
      {!s.over && playing && <BlowMeters s={s} />}
      <div className="absolute top-3 right-3 z-20 flex gap-2">
        {playing && !s.over && (
          <button type="button" aria-label="Pausar" title="Pausar (P)" onClick={() => pause(true)} className="toy grid size-11 place-items-center text-ink [--face:#fff]"><Pause size={20} strokeWidth={3} /></button>
        )}
        <MuteButton />
      </div>

      {note && !s.over && (
        <p key={note.id} role="status" className={`pointer-events-none absolute top-[calc(50%-11.5rem)] left-1/2 z-20 w-max max-w-[88vw] -translate-x-1/2 animate-rise rounded-xl border-3 border-ink px-4 py-1.5 text-center font-semibold text-balance text-ink sm:text-xl short:top-auto short:bottom-4 short:max-w-[24rem] short:text-base ${note.tone === 'ruim' ? 'bg-[#ffc2c2]' : 'bg-[#c9f7c2]'}`}>{note.text}</p>
      )}
      {banner && (
        <div role="alert" className="pointer-events-none absolute inset-x-0 top-[22%] z-30 animate-slam px-4 text-center short:top-[26%]">
          <p className="font-display text-[clamp(2.2rem,8vw,5rem)] leading-none text-gold outlined">{banner.title}</p>
          <p className="mx-auto mt-3 w-fit max-w-xl rounded-xl bg-ink/85 px-4 py-2 font-semibold text-balance sm:text-xl">{banner.text}</p>
        </div>
      )}

      {world && playing && !paused && !s.over && touch && (
        <>
          <Stick controls={world.controls} />
          <button type="button" onPointerDown={() => (world.breath = true)} className="toy absolute right-5 bottom-7 z-20 grid size-24 place-items-center font-display text-lg text-ink [--face:#7fe0dc]">
            <span className="grid justify-items-center leading-none"><Wind size={36} aria-hidden="true" />Soprar</span>
            <span aria-hidden="true" className="absolute inset-x-3 bottom-2.5 h-1.5 overflow-hidden rounded-full bg-ink/30"><span className="block h-full bg-ink" style={{ width: `${s.breath * 100}%` }} /></span>
          </button>
        </>
      )}
      {playing && !touch && !s.over && s.time < 30 && (
        <ul className="pointer-events-none absolute bottom-4 left-4 z-10 grid gap-1 rounded-xl bg-ink/75 px-4 py-3 text-base font-medium">
          {[['WASD', 'andar'], ['Espaço', 'soprar'], ['P', 'pausar']].map(([key, what]) => <li key={key} className="flex gap-3"><strong className="w-16 text-gold">{key}</strong>{what}</li>)}
        </ul>
      )}

      {!playing && <Intro ready={!!world} failed={failed} short={!first} onStart={start} onQuit={onQuit} />}
      {paused && (
        <div role="dialog" aria-modal="true" aria-label="Jogo pausado" className="absolute inset-0 z-40 grid place-items-center bg-ink/70 p-4">
          <div className="grid w-full max-w-xs gap-3 text-center">
            <p className="font-display text-5xl text-gold outlined">Pausa</p>
            <button type="button" autoFocus onClick={() => pause(false)} className="toy h-14 font-display text-xl text-ink [--face:var(--color-gold)]">Continuar</button>
            <button type="button" onClick={onQuit} className="toy h-14 font-display text-xl text-ink [--face:#fff]">Sair para o início</button>
          </div>
        </div>
      )}
    </div>
  )
}

function Intro({ ready, failed, short, onStart, onQuit }: { ready: boolean; failed: boolean; short: boolean; onStart: () => void; onQuit: () => void }) {
  const [best] = useState(() => loadBlow().best)
  return (
    <main className="absolute inset-0 z-30 flex flex-col items-center overflow-y-auto px-4 pt-[clamp(1rem,7dvh,5rem)] pb-5 text-center">
      <h1 className="font-display text-[clamp(4rem,min(20vw,24dvh),10rem)] leading-[0.85] text-gold outlined">{BLOW_TITLE}</h1>
      <p className="mt-3 rounded-xl bg-ink/80 px-4 py-1.5 font-semibold sm:text-xl">{BLOW_HERO}{best > 0 && ` Recorde: ${money(best)}.`}</p>
      <div className="mt-auto flex w-full max-w-4xl flex-col items-center gap-3 pt-4">
        {!short && (
          <ol className="grid w-full gap-2 sm:grid-cols-3 short:grid-cols-3">
            {BLOW_STEPS.map(({ title, text }, i) => (
              <li key={title} className="flex items-start gap-3 rounded-2xl border-3 border-ink bg-white/95 p-3 text-left text-ink">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink font-display text-xl text-white" aria-hidden="true">{i + 1}</span>
                <div><h2 className="font-display text-xl leading-tight">{title}</h2><p className="leading-snug">{text}</p></div>
              </li>
            ))}
          </ol>
        )}
        {failed ? <p role="alert" className="rounded-xl bg-ink px-4 py-3">Este navegador não conseguiu abrir o 3D.</p> : (
          <button type="button" disabled={!ready} onClick={onStart} className="toy h-16 w-full max-w-sm font-display text-3xl text-ink [--face:#7fe0dc]">{ready ? 'Encher a bolha' : 'Enchendo…'}</button>
        )}
        <button type="button" onClick={onQuit} className="min-h-11 rounded-xl bg-ink/85 px-4 font-semibold hover:bg-ink">Voltar ao início</button>
      </div>
    </main>
  )
}
