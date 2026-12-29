import type { CharacterId } from '../data/characters'
import type { StoryEndingId } from '../engine/story/types'
import type { Pose } from './characters'

export interface Shot {
  cast: { id: CharacterId; x: number; z: number; y?: number; yaw: number; pose: Pose }[]
  /** Posição e alvo da câmera. */
  from: [number, number, number]
  to: [number, number, number]
  /** Humor do céu (ver sky.ts). */
  mood: number
  /** Helicóptero da fuga: posição no ar. */
  heli?: [number, number, number]
  oranges?: boolean
}

/** A foto de capa de cada final é uma cena montada na própria cidade. */
export const SHOTS: Record<StoryEndingId, Shot> = {
  helicoptero: {
    cast: [], from: [13, 4, 60], to: [9, 11, 20], mood: 2, heli: [9, 9.5, 38],
  },
  laranja: {
    cast: [{ id: 'voce', x: -1, z: -113, yaw: 0.1, pose: 'parado' }, { id: 'geronimo', x: 1.1, z: -114, yaw: -0.4, pose: 'falando' }],
    from: [0.2, 1.7, -107.2], to: [0, 1.75, -114], mood: 2, oranges: true,
  },
  delator: {
    cast: [{ id: 'voce', x: -1, z: -113.4, yaw: 0.5, pose: 'falando' }, { id: 'geronimo', x: 1, z: -113.4, yaw: -0.5, pose: 'parado' }],
    from: [2.8, 1.8, -107.5], to: [0, 1.9, -114], mood: 1,
  },
  furo: {
    cast: [{ id: 'voce', x: 143.2, z: 72, yaw: 0.2, pose: 'festa' }, { id: 'bia', x: 145.2, z: 72, yaw: -0.2, pose: 'festa' }],
    from: [143.2, 1.6, 79.5], to: [145.5, 3.2, 70], mood: 0,
  },
  praca: {
    cast: [{ id: 'voce', x: -1, z: -21, yaw: 0.6, pose: 'festa' }, { id: 'cida', x: 1, z: -21, yaw: -0.5, pose: 'festa' }],
    from: [-2.4, 1.7, -13.4], to: [0.5, 3, -24], mood: 0,
  },
  grande: {
    cast: [{ id: 'dante', x: -2, z: -30, yaw: 0.2, pose: 'festa' }, { id: 'voce', x: 0, z: -29.5, yaw: 0, pose: 'festa' }, { id: 'favorino', x: 2, z: -30, yaw: -0.2, pose: 'parado' }],
    from: [0, 1.3, -21.5], to: [0, 4, -32], mood: 1,
  },
  limonada: {
    cast: [{ id: 'voce', x: -80, z: 50.6, yaw: 0.2, pose: 'festa' }, { id: 'cida', x: -78, z: 50.6, yaw: -0.2, pose: 'falando' }],
    from: [-81.5, 2, 57.6], to: [-79, 2, 49], mood: 0,
  },
  plateia: {
    cast: [{ id: 'voce', x: 4.8, z: 19, yaw: Math.PI, pose: 'parado' }],
    from: [2, 2.2, 25], to: [3, 6.5, -20], mood: 3,
  },
}
