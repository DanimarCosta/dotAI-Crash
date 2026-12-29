import type { CampaignId, ConceptId, Script, StoryEndingId } from '../../engine/story/types'
import type { EndingText } from '../endings'
import {
  BANKER_CHAPTERS, BANKER_CRASH, BANKER_CRASH_HEADLINES, BANKER_ENDINGS, BANKER_EPILOGUES, BANKER_HEADLINES, BANKER_RISK, BANKER_SCRIPT,
  type Chapter,
} from './banker'
import { SCRIPT } from './dialogues'
import { EPILOGUES, STORY_ENDINGS, type Epilogues } from './endings'
import { CRASH_HEADLINES, CRASH_MESSAGES, GOALS, RISK_MESSAGES, STORY_HEADLINES, type Tip } from './world'

/** Uma história completa que se passa na mesma cidade. A interface só conhece este formato. */
export interface Campaign {
  id: CampaignId
  title: string
  pitch: string
  script: Script
  endings: Partial<Record<StoryEndingId, Omit<EndingText, 'briefs'>>>
  epilogues: Epilogues
  headlines: { flag?: string; text: string }[]
  crashHeadlines: string[]
  riskMessages: Record<number, Tip>
  crashMessages: Tip[]
  /** Rótulo do dinheiro de verdade. */
  pocketLabel: string
  goals: { comeco: string; estouro: string; novidade: string; livre: string }
  /** História guiada por capítulos. Sem isso, o jogador escolhe a ordem. */
  chapters: Chapter[]
  /** Provas, limões de ouro e voltas da mala. */
  collects: boolean
}

export const CAMPAIGNS: Record<CampaignId, Campaign> = {
  limonada: {
    id: 'limonada',
    title: 'Limonada.AI',
    pitch: 'Mundo aberto. Um adesivo, uma barraca e uma cidade para enganar ou salvar.',
    script: SCRIPT,
    endings: STORY_ENDINGS,
    epilogues: EPILOGUES,
    headlines: STORY_HEADLINES,
    crashHeadlines: CRASH_HEADLINES,
    riskMessages: RISK_MESSAGES,
    crashMessages: CRASH_MESSAGES,
    pocketLabel: 'No bolso',
    goals: GOALS,
    chapters: [],
    collects: true,
  },
  vulcao: {
    id: 'vulcao',
    title: 'Banco Vulcão',
    pitch: 'Campanha em 7 capítulos. Você é o banqueiro: suba, brinde e tente descer.',
    script: BANKER_SCRIPT,
    endings: BANKER_ENDINGS,
    epilogues: BANKER_EPILOGUES,
    headlines: BANKER_HEADLINES,
    crashHeadlines: BANKER_CRASH_HEADLINES,
    riskMessages: BANKER_RISK,
    crashMessages: BANKER_CRASH,
    pocketLabel: 'No caixa',
    goals: {
      comeco: BANKER_CHAPTERS[0].goal,
      estouro: 'Onde você vai estar? Banco, heliponto, Palácio ou Banco Central',
      novidade: 'Novidade em',
      livre: 'Ouça o que a cidade diz do seu banco',
    },
    chapters: BANKER_CHAPTERS,
    collects: false,
  },
}

/** Conceitos que dá para aprender em um roteiro. */
export function conceptsIn(script: Script): ConceptId[] {
  const nodes = Object.values(script.dialogues).flatMap((d) => Object.values(d.nodes))
  const effects = nodes.flatMap((n) => [n.effects, ...(n.choices ?? []).map((c) => c.effects)])
  return [...new Set(effects.flatMap((e) => e?.learn ?? []))]
}
