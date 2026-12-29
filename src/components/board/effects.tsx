import { useEffect, useRef, useState } from 'react'
import { LAP_SHOUTS } from '../../data/buildings'
import type { Game } from '../../engine/game'
import { delta } from '../../engine/format'
import type { BuildingId } from '../../engine/types'
import { INK } from '../art/iso'
import { useGameEvents } from '../hooks'
import type { BoardLayout } from './layout'

const HOP_MS = 300
const SVG_NS = 'http://www.w3.org/2000/svg'

/**
 * Pacotes de US$ 10B correndo pelos canos. Fora do React de propósito:
 * a cada clique nasce um e cada um se move a 60 quadros por segundo.
 */
export function Packets({ game, layout, onArrive }: { game: Game; layout: BoardLayout; onArrive: (id: BuildingId) => void }) {
  const layer = useRef<SVGGElement>(null)
  const template = useRef<SVGGElement>(null)
  const flying = useRef<{ el: SVGGElement; path: SVGPathElement; length: number; start: number; reverse: boolean; to: BuildingId }[]>([])

  useGameEvents(game, (e) => {
    if (e.type !== 'spin' || !layer.current || !template.current) return
    const path = document.createElementNS(SVG_NS, 'path')
    path.setAttribute('d', layout.pipes[e.pipe])
    const el = template.current.cloneNode(true) as SVGGElement
    el.removeAttribute('display')
    layer.current.appendChild(el)
    flying.current.push({ el, path, length: path.getTotalLength(), start: performance.now(), reverse: e.reverse, to: e.to })
  })

  useEffect(() => {
    const packets = flying.current
    let frame = 0
    const move = (now: number) => {
      for (let i = packets.length - 1; i >= 0; i--) {
        const p = packets[i]
        const t = Math.max(0, (now - p.start) / HOP_MS)
        if (t >= 1) {
          p.el.remove()
          packets.splice(i, 1)
          onArrive(p.to)
          continue
        }
        const { x, y } = p.path.getPointAtLength(p.length * (p.reverse ? 1 - t : t))
        const scale = Math.min(1, 0.35 + Math.sin(t * Math.PI) * 1.1)
        p.el.setAttribute('transform', `translate(${x} ${y}) scale(${scale})`)
      }
      frame = requestAnimationFrame(move)
    }
    frame = requestAnimationFrame(move)
    return () => {
      cancelAnimationFrame(frame)
      for (const p of packets.splice(0)) p.el.remove()
    }
  }, [onArrive, layout])

  return (
    <>
      <g ref={template} display="none">
        <g stroke={INK} strokeWidth={4} strokeLinejoin="round">
          <rect x={-31} y={-14} width={62} height={34} rx={5} fill="#3f9b45" />
          <rect x={-31} y={-20} width={62} height={34} rx={5} fill="#7be076" />
          <rect x={-31} y={-9} width={62} height={12} fill="#fff6c9" strokeWidth={0} />
          <text y={5} textAnchor="middle" fontFamily="Lilita One" fontSize={22} fill="#fff" strokeWidth={6} style={{ paintOrder: 'stroke' }}>10B</text>
        </g>
      </g>
      <g ref={layer} />
    </>
  )
}

interface FloatText {
  id: number
  text: string
  x: number
  y: number
  size: number
  color: string
}

const MAX_FLOATS = 16

export function Floaters({ game, layout }: { game: Game; layout: BoardLayout }) {
  const [floats, setFloats] = useState<FloatText[]>([])
  const nextId = useRef(0)

  useGameEvents(game, (e) => {
    const { bubble, buildings, floatSize } = layout
    const add = (text: string, x: number, y: number, scale: number, color: string) => {
      const jitter = () => (Math.random() - 0.5) * 36
      // Mantém o texto inteiro dentro do quadro.
      const half = text.length * floatSize * scale * 0.27
      const px = Math.min(layout.width - half, Math.max(half, x + jitter()))
      const item = { id: nextId.current++, text, x: px, y: y + jitter() / 2, size: floatSize * scale, color }
      setFloats((all) => [...all.slice(1 - MAX_FLOATS), item])
    }
    const top = bubble.y - bubble.min - 30

    switch (e.type) {
      case 'spin': {
        const at = buildings[e.to]
        add(`${delta(e.gain)}!`, at.x, at.y - 150, e.auto ? 0.65 : 0.9, '#8cf287')
        break
      }
      case 'lap': {
        const { act, laps } = game.getSnapshot()
        // No Ato 1 a volta tem só dois trechos: gritar em todas vira borrão.
        if (act > 1 || laps % 2 === 0) add(`${LAP_SHOUTS[laps % LAP_SHOUTS.length]} ${delta(e.gain)}`, bubble.x, top + 6, 1.15, '#ffe14d')
        if (e.comboUp) add(`COMBO x${e.combo}!`, bubble.x, bubble.y + bubble.max * 1.22, 1.1 + e.combo * 0.04, '#ff9df0')
        break
      }
      case 'upgrade':
        add('UPGRADE!', bubble.x, top, 1.3, '#7fe9ff')
        break
      case 'productDone':
        add('ÚTIL! ECA!', bubble.x, top, 1.1, '#d9fbff')
        add(`MERCADO ODIOU ${delta(-e.loss)}`, bubble.x, bubble.y + bubble.min, 0.8, '#ff9a9a')
        break
      case 'threatWon':
        add(e.gain ? `${delta(e.gain)}!` : 'RESOLVIDO!', bubble.x, top, 1.4, '#8cf287')
        break
      case 'threatLost':
        add(`${delta(-e.loss)}`, bubble.x, top, 1.4, '#ff7b7b')
        break
      case 'crack':
        add('CREC!', bubble.x + bubble.max * 0.95, bubble.y - bubble.min * 0.4, 1.2, '#fff')
        break
      case 'goal':
        add('10 TRILHÕES!!!', bubble.x, bubble.y, 2, '#ffe14d')
        break
    }
  })

  return (
    <g pointerEvents="none" fontFamily="Lilita One" textAnchor="middle" stroke={INK} strokeLinejoin="round">
      {floats.map((f) => (
        <g key={f.id} transform={`translate(${f.x} ${f.y})`}>
          <text
            className="float-up"
            fontSize={f.size}
            fill={f.color}
            strokeWidth={f.size * 0.2}
            style={{ paintOrder: 'stroke' }}
            onAnimationEnd={() => setFloats((all) => all.filter((o) => o.id !== f.id))}
          >
            {f.text}
          </text>
        </g>
      ))}
    </g>
  )
}
