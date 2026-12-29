import type { EndingId } from './types'

const KEY = 'dotai:recorde'

export interface Records {
  /** Maior valor com que o jogador conseguiu fugir. */
  best: number
  endings: EndingId[]
}

export function loadRecords(): Records {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Records> | null
    return { best: Number(raw?.best) || 0, endings: Array.isArray(raw?.endings) ? raw.endings : [] }
  } catch {
    return { best: 0, endings: [] }
  }
}

/** Registra o fim da partida e diz se houve recorde. */
export function saveResult(ending: EndingId, value: number): { records: Records; isRecord: boolean } {
  const previous = loadRecords()
  const isRecord = ending !== 'ultimo' && value > previous.best
  const records: Records = {
    best: isRecord ? value : previous.best,
    endings: [...new Set([...previous.endings, ending])],
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(records))
  } catch {
    // Navegação privada: o recorde vale só na memória do jogador.
  }
  return { records, isRecord }
}
