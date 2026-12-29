import type { ReactNode } from 'react'

export const INK = '#1d1830'

interface IsoBoxProps {
  /** Largura da face esquerda, da face direita e altura. */
  a: number
  b: number
  h: number
  /** [topo, esquerda, direita] */
  fill: [string, string, string]
  /** Altura da base em relação ao chão (para empilhar). */
  lift?: number
  left?: ReactNode
  right?: ReactNode
  stroke?: number
}

/**
 * Bloco em projeção oblíqua 2:1. A origem (0,0) é a quina frontal no chão.
 * `left` e `right` são desenhados já inclinados, com (0,0) no canto superior esquerdo da face.
 */
export function IsoBox({ a, b, h, fill, lift = 0, left, right, stroke = 5 }: IsoBoxProps) {
  const [top, l, r] = fill
  return (
    <g transform={`translate(0 ${-lift})`} stroke={INK} strokeWidth={stroke} strokeLinejoin="round">
      <path d={`M0 0L${-a} ${-a / 2}V${-a / 2 - h}L0 ${-h}Z`} fill={l} />
      <path d={`M0 0L${b} ${-b / 2}V${-b / 2 - h}L0 ${-h}Z`} fill={r} />
      <path d={`M0 ${-h}L${-a} ${-a / 2 - h}L${b - a} ${-(a + b) / 2 - h}L${b} ${-b / 2 - h}Z`} fill={top} />
      <g stroke="none">
        {left && <g transform={`matrix(1 .5 0 1 ${-a} ${-a / 2 - h})`}>{left}</g>}
        {right && <g transform={`matrix(1 -.5 0 1 0 ${-h})`}>{right}</g>}
      </g>
    </g>
  )
}

/** Grade de janelas dentro de uma face. */
export function Windows({ cols, rows, x, y, dx, dy, w, h, colors }: {
  cols: number; rows: number; x: number; y: number; dx: number; dy: number; w: number; h: number; colors: string[]
}) {
  return Array.from({ length: cols * rows }, (_, i) => (
    <rect
      key={i}
      x={x + (i % cols) * dx}
      y={y + Math.floor(i / cols) * dy}
      width={w}
      height={h}
      rx={2}
      fill={colors[(i * 7 + Math.floor(i / cols)) % colors.length]}
    />
  ))
}
