import { conceptsIn, type Campaign } from '../../data/story/campaigns'
import { EVIDENCE } from '../../data/story/world'
import { clock, reais } from '../../engine/format'
import { holds } from '../../engine/story/story'
import type { StoryEndingId, StoryState } from '../../engine/story/types'
import { CoverPage } from '../CoverPage'
import { useCampaign } from './hooks'

const statsOf = (s: StoryState, c: Campaign): [string, string][] => [
  [c.pocketLabel, reais(s.pocket)],
  ['No papel', s.paper > 0 ? reais(s.paper) : 'R$ 0, claro'],
  ...(c.collects
    ? ([['Voltas da mala', String(s.laps)], ['Provas', `${s.evidence.length} de ${Object.keys(EVIDENCE).length}`]] as [string, string][])
    : ([['Lastro', `${s.lastro} de 3`], ['Amigos que restaram', String(Object.values(s.trust).filter((t) => t >= 3).length)]] as [string, string][])),
  ['Caderninho', `${s.concepts.length} de ${conceptsIn(c.script).length}`],
  ['Tempo na cidade', clock(s.time)],
]

function epiloguesOf(s: StoryState, c: Campaign) {
  return c.epilogues.flatMap((group) => group.find((e) => (!e.when?.endings || e.when.endings.includes(s.ending!)) && holds(s, e.when))?.text ?? [])
}

export function StoryEnding({ state, photo, found, onRestart, onQuit }: { state: StoryState; photo: string; found: StoryEndingId[]; onRestart: () => void; onQuit: () => void }) {
  const campaign = useCampaign()
  const all = Object.keys(campaign.endings) as StoryEndingId[]
  return (
    <CoverPage
      id={state.ending!}
      text={campaign.endings[state.ending!]!}
      photo={photo}
      stats={statsOf(state, campaign)}
      all={all.map((id) => ({ id, title: campaign.endings[id]!.title }))}
      found={found}
      again="Outra história"
      onRestart={onRestart}
      onQuit={onQuit}
    >
      <section className="mt-2 border-t-4 border-print pt-3">
        <h2 className="text-2xl font-bold">E os outros?</h2>
        <ul className="mt-2 gap-8 text-[1.0625rem] leading-snug sm:columns-2">
          {epiloguesOf(state, campaign).map((line) => <li key={line} className="mb-3 break-inside-avoid">{line}</li>)}
        </ul>
      </section>
    </CoverPage>
  )
}
