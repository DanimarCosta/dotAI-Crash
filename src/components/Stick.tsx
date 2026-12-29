import { useRef, useState, type PointerEvent } from 'react'
import type { Controls } from '../world/controls'

const RADIUS = 52

/** Direcional virtual para o polegar. */
export function Stick({ controls }: { controls: Controls }) {
  const base = useRef<HTMLDivElement>(null)
  const [knob, setKnob] = useState({ x: 0, y: 0 })

  const move = (e: PointerEvent) => {
    const box = base.current!.getBoundingClientRect()
    let x = (e.clientX - box.left - box.width / 2) / RADIUS
    let y = (e.clientY - box.top - box.height / 2) / RADIUS
    const length = Math.hypot(x, y)
    if (length > 1) [x, y] = [x / length, y / length]
    setKnob({ x, y })
    controls.setStick(x, -y)
  }
  const stop = () => {
    setKnob({ x: 0, y: 0 })
    controls.setStick(0, 0)
  }

  return (
    <div
      ref={base}
      aria-label="Direcional"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        move(e)
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && move(e)}
      onPointerUp={stop}
      onPointerCancel={stop}
      className="absolute bottom-6 left-5 z-20 size-34 touch-none rounded-full border-3 border-white/80 bg-ink/35"
    >
      <div className="absolute top-1/2 left-1/2 size-15 rounded-full border-3 border-ink bg-white/90" style={{ transform: `translate(calc(-50% + ${knob.x * RADIUS}px), calc(-50% + ${knob.y * RADIUS}px))` }} />
    </div>
  )
}
