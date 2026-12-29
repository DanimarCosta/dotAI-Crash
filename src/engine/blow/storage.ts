import type { BlowEndingId } from './config'

const KEY = 'dotai:sopra'

export interface BlowRecords {
  /** Maior valuation alcançado. */
  best: number
  endings: BlowEndingId[]
}

export function loadBlow(): BlowRecords {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<BlowRecords> | null
    return { best: Number(raw?.best) || 0, endings: Array.isArray(raw?.endings) ? raw.endings : [] }
  } catch {
    return { best: 0, endings: [] }
  }
}

export function saveBlow(ending: BlowEndingId, value: number): BlowRecords {
  const old = loadBlow()
  const records = { best: Math.max(old.best, value), endings: [...new Set([...old.endings, ending])] }
  try {
    localStorage.setItem(KEY, JSON.stringify(records))
  } catch {
    // Navegação privada: sem recorde.
  }
  return records
}
