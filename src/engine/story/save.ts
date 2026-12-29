import type { StoryEndingId, StoryState } from './types'

const SAVE = 'dotai:historia'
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

export function loadStory(): SaveGame | null {
  const save = read<SaveGame>(SAVE)
  return save?.state?.phase === 'livre' && save.state.flags?.includes('aberto') ? save : null
}

export const saveStory = (save: SaveGame) => write(SAVE, save)

export function clearStory() {
  try {
    localStorage.removeItem(SAVE)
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
