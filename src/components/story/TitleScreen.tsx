import { Citrus, Flame, Gamepad2, Wind, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { BLOW_PITCH, BLOW_TITLE } from '../../data/blow'
import { CAMPAIGNS } from '../../data/story/campaigns'
import { BANKER_NOTICE, FICTION_NOTICE } from '../../data/story/endings'
import { sfx } from '../../engine/audio'
import { loadEndings, loadStory } from '../../engine/story/save'
import type { CampaignId, StoryEndingId } from '../../engine/story/types'
import { MuteButton } from '../MuteButton'

interface Props {
  ready: boolean
  /** Sem WebGL, só o arcade 2D funciona. */
  failed: boolean
  onPlay: (campaign: CampaignId, fresh: boolean) => void
  onBlow: () => void
  onArcade: () => void
}

const ICONS: Record<CampaignId, LucideIcon> = { limonada: Citrus, vulcao: Flame }
const FACES: Record<CampaignId, string> = { limonada: '[--face:var(--color-gold)]', vulcao: '[--face:#ff8a5c]' }

function Card({ icon: Icon, title, pitch, face, note, children }: { icon: LucideIcon; title: string; pitch: string; face: string; note?: string; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3 rounded-2xl border-3 border-ink bg-white/95 p-2.5 text-left text-ink sm:flex-col sm:items-stretch sm:gap-2 sm:p-4 short:gap-1.5 short:p-2.5">
      <div className="min-w-0 flex-1">
        <h2 className="flex items-center gap-2 font-display text-xl leading-none sm:text-3xl short:text-xl"><Icon aria-hidden="true" className="size-5 shrink-0 sm:size-7 short:size-5" />{title}</h2>
        <p className="mt-1 text-sm leading-snug text-pretty sm:text-base short:text-sm">{pitch}</p>
        {note && <p className="mt-0.5 text-xs font-semibold sm:text-sm">{note}</p>}
      </div>
      <div className={`flex shrink-0 flex-col gap-1.5 sm:flex-row ${face}`}>{children}</div>
    </li>
  )
}

export function TitleScreen({ ready, failed, onPlay, onBlow, onArcade }: Props) {
  const [found] = useState(loadEndings)
  const [saved] = useState(() => ({ limonada: !!loadStory('limonada'), vulcao: !!loadStory('vulcao') }))
  const click = (fn: () => void) => () => {
    sfx.pop()
    fn()
  }
  const button = 'toy min-h-11 flex-1 px-4 pt-1.5 font-display text-lg leading-none whitespace-nowrap text-ink disabled:opacity-70 sm:text-xl short:text-base'
  return (
    <main className="absolute inset-0 z-30 flex flex-col overflow-y-auto">
      <div className="absolute top-3 right-3 z-10"><MuteButton /></div>
      <div className="flex flex-1 flex-col items-center px-3 pt-[clamp(0.75rem,5dvh,4rem)] text-center">
        <h1 className="font-display leading-[0.9]">
          <span className="block text-[clamp(3.6rem,min(18vw,20dvh),9.5rem)] text-gold outlined">DOT.AI</span>
          <span className="block text-[clamp(1.4rem,min(6.2vw,7dvh),3.2rem)] outlined">O Esquema do Trilhão</span>
        </h1>
        <div className="mt-auto mb-3 flex w-full max-w-5xl flex-col items-center gap-3 pt-4 short:gap-2">
          {failed ? (
            <p role="alert" className="max-w-md rounded-xl bg-ink px-4 py-3 text-lg">Este navegador não conseguiu abrir o 3D. Ative a aceleração de hardware ou jogue o arcade clássico.</p>
          ) : (
            <ul className="grid w-full gap-2 sm:grid-cols-3 sm:gap-3" aria-label="Escolha um jogo">
              {(Object.keys(CAMPAIGNS) as CampaignId[]).map((id) => {
                const { title, pitch, endings } = CAMPAIGNS[id]
                const all = Object.keys(endings) as StoryEndingId[]
                const n = all.filter((e) => found.includes(e)).length
                return (
                  <Card key={id} icon={ICONS[id]} title={title} pitch={pitch} face={FACES[id]} note={n ? `Finais: ${n} de ${all.length}` : undefined}>
                    {saved[id] && <button type="button" disabled={!ready} aria-label={`Continuar ${title}`} onClick={click(() => onPlay(id, false))} className={button}>Continuar</button>}
                    <button type="button" disabled={!ready} aria-label={`${saved[id] ? 'Recomeçar' : 'Jogar'} ${title}`} onClick={click(() => onPlay(id, true))} className={`${button} ${saved[id] ? '[--face:#fff]' : ''}`}>{!ready ? 'Abrindo…' : saved[id] ? 'Do zero' : 'Jogar'}</button>
                  </Card>
                )
              })}
              <Card icon={Wind} title={BLOW_TITLE} pitch={BLOW_PITCH} face="[--face:#7fe0dc]">
                <button type="button" disabled={!ready} aria-label={`Jogar ${BLOW_TITLE}`} onClick={click(onBlow)} className={button}>{ready ? 'Jogar' : 'Abrindo…'}</button>
              </Card>
            </ul>
          )}
          <button type="button" onClick={click(onArcade)} className="flex min-h-11 items-center gap-2 rounded-xl bg-ink/85 px-4 font-semibold hover:bg-ink short:min-h-9">
            <Gamepad2 size={20} aria-hidden="true" /> Arcade clássico em 2D
          </button>
        </div>
      </div>
      <footer className="bg-ink px-4 py-2 text-center text-xs text-pretty text-white/85 short:text-[0.7rem]">{FICTION_NOTICE} {BANKER_NOTICE}</footer>
    </main>
  )
}
