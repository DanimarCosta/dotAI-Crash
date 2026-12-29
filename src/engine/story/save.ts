import type { CampaignId, StoryEndingId, StoryState } from './types'

/** A limonada mantém a chave antiga, para não perder partidas já salvas. */
const SAVE: Record<CampaignId, string> = { limonada: 'dotai:historia', vulcao: 'dotai:historia:vulcao' }
const ENDINGS = 'dotai:finais'

export interface SaveGame {
  state: StoryState
  x: number
  z: number
}

function read<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as T | null
  } catch {
    return null
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Navegação privada: a partida vale só enquanto a aba estiver aberta.
  }
}

export function loadStory(id: CampaignId): SaveGame | null {
  const save = read<SaveGame>(SAVE[id])
  return save?.state?.phase === 'livre' && save.state.flags?.includes('aberto') ? save : null
}

export const saveStory = (id: CampaignId, save: SaveGame) => write(SAVE[id], save)

export function clearStory(id: CampaignId) {
  try {
    localStorage.removeItem(SAVE[id])
  } catch {
    // Nada a limpar.
  }
}

export const loadEndings = () => read<StoryEndingId[]>(ENDINGS) ?? []

export function addEnding(id: StoryEndingId) {
  const all = [...new Set([...loadEndings(), id])]
  write(ENDINGS, all)
  return all
}
