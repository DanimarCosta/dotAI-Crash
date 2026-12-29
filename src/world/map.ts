import type { NpcId, PlaceId, TalkId } from '../engine/story/types'

/** Metros. x cresce para leste, z cresce para sul. */
export interface Spot {
  x: number
  z: number
  /** Para onde a pessoa olha. 0 é sul (de frente para a câmera inicial). */
  yaw?: number
}

export const ROADS = {
  vertical: [-110, -40, 40, 110],
  horizontal: [-90, 0, 90],
  halfStreet: 6,
  halfAvenue: 12,
}
export const BLOCK_X: [number, number][] = [[-182, -116], [-104, -46], [-34, 34], [46, 104], [116, 182]]
export const BLOCK_Z: [number, number][] = [[-182, -96], [-84, -12], [12, 84], [96, 150]]

export const BOUNDS = { x0: -180, x1: 180, z0: -180, z1: 149 }
export const PIER = { x0: -4, x1: 4, z1: 168 }

export const BANK = { x: 0, z: -52, w: 30, d: 28 }
export const LANDMARKS = {
  masa: { x: -148, z: -52 },
  couro: { x: -75, z: -52 },
  sammy: { x: 75, z: -52 },
  dario: { x: 148, z: -52 },
  geronimo: { x: 0, z: -142 },
  leo: { x: 75, z: -142 },
  urso: { x: -148, z: 46 },
  bistro: { x: 0, z: 70 },
  bia: { x: 148, z: 52 },
  heliponto: { x: 148, z: 126 },
  iate: { x: 19, z: 164 },
  nilo: { x: 75, z: 42 },
} as const

export const SPAWN: Spot = { x: -74, z: 58, yaw: Math.PI }

export const PLACE_SPOTS: Record<PlaceId, Spot> = {
  barraca: { x: -79, z: 52.5 },
  banco: { x: 0, z: -36 },
  cofre: { x: 17.5, z: -52 },
  galpao: { x: 49, z: -142 },
  iate: { x: 2, z: 162 },
  heliponto: { x: 154, z: 111 },
}

export const NPC_SPOTS: Record<NpcId, Spot> = {
  cida: { x: -72, z: 52, yaw: 0 },
  dante: { x: 8, z: -30, yaw: 0 },
  couro: { x: -70, z: -30, yaw: 0 },
  sammy: { x: 70, z: -30, yaw: 0 },
  leo: { x: 72, z: -118, yaw: 0 },
  masa: { x: -143, z: -30, yaw: 0 },
  urso: { x: -142, z: 57, yaw: 0 },
  geronimo: { x: 6, z: -114, yaw: 0 },
  bia: { x: 143, z: 71, yaw: 0 },
  favorino: { x: 6, z: 58, yaw: Math.PI },
  dario: { x: 143, z: -34, yaw: 0 },
  nilo: { x: 66, z: 24, yaw: Math.PI },
}

export interface Dome {
  x: number
  z: number
  /** Raio no chão e altura. */
  r: number
  h: number
}

/**
 * Os cinco tamanhos da bolha. Cada um precisa conter o anterior e os lugares que o motor
 * abre naquele tamanho (OPENS): map.test.ts confere.
 */
export const DOMES: Dome[] = [
  { x: -74, z: 50, r: 34, h: 26 },
  { x: -35, z: 12, r: 96, h: 124 },
  { x: -35, z: -10, r: 148, h: 140 },
  { x: 0, z: -46, r: 202, h: 165 },
  { x: 0, z: -5, r: 268, h: 190 },
]

/** Quem muda de lugar quando a bolha estoura. */
export const CRASH_SPOTS: Partial<Record<NpcId, Spot>> = {
  dante: { x: 143, z: 111, yaw: Math.PI },
  cida: { x: 12, z: -25, yaw: Math.PI },
  leo: { x: -12, z: -24, yaw: Math.PI },
  masa: { x: -16, z: -28, yaw: 1.8 },
}

export function talkSpot(id: TalkId, crashed: boolean): Spot {
  if (id in PLACE_SPOTS) return PLACE_SPOTS[id as PlaceId]
  return (crashed && CRASH_SPOTS[id as NpcId]) || NPC_SPOTS[id as NpcId]
}

/** Limões de ouro: recompensa por explorar cantos fora do caminho. */
export const LEMONS: [number, number][] = [
  [-172, -20], [-148, -77], [-75, -77], [0, -77], [32, -78], [75, -77], [148, -77], [168, -110],
  [-165, -104], [-75, -100], [-14, -172], [14, -172], [-172, 78], [-120, 78], [-52, 20], [30, 18],
  [-28, 78], [98, 18], [172, 20], [-160, 140], [-75, 142], [75, 142], [3, 166.5], [120, 142],
]
