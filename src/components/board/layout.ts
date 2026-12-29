import type { BuildingId } from '../../engine/types'

export interface Point {
  x: number
  y: number
}

export interface BoardLayout {
  width: number
  height: number
  buildings: Record<BuildingId, Point>
  /** Trechos do circuito, na mesma ordem de CIRCUIT. */
  pipes: [string, string, string, string]
  bubble: Point & { min: number; max: number }
  plate: { x: number; y: number; w: number; h: number; r: number }
  label: number
  floatSize: number
}

export const WIDE: BoardLayout = {
  width: 1180,
  height: 648,
  buildings: {
    couro: { x: 200, y: 292 },
    closed: { x: 980, y: 292 },
    nuvem: { x: 980, y: 578 },
    fundo: { x: 200, y: 578 },
  },
  pipes: [
    'M200 235C370 120 810 120 980 235',
    'M980 255C1145 330 1145 460 980 540',
    'M980 550C810 630 370 630 200 550',
    'M200 540C35 460 35 330 200 255',
  ],
  bubble: { x: 590, y: 345, min: 96, max: 195 },
  plate: { x: 26, y: 165, w: 1128, h: 440, r: 96 },
  label: 22,
  floatSize: 34,
}

export const COMPACT: BoardLayout = {
  width: 620,
  height: 672,
  buildings: {
    couro: { x: 122, y: 262 },
    closed: { x: 498, y: 262 },
    nuvem: { x: 498, y: 606 },
    fundo: { x: 122, y: 606 },
  },
  pipes: [
    'M122 205C210 95 410 95 498 205',
    'M498 225C606 310 606 470 498 560',
    'M498 575C400 652 220 652 122 575',
    'M122 560C14 470 14 310 122 225',
  ],
  bubble: { x: 310, y: 352, min: 84, max: 160 },
  plate: { x: 8, y: 135, w: 604, h: 495, r: 84 },
  label: 25,
  floatSize: 38,
}
