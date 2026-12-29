import { ArrowBigUp, Zap } from 'lucide-react'
import { useRef, useState, type PointerEvent } from 'react'
import type { World } from '../../world/World'

const RADIUS = 52

/** Direcional virtual e botões para o polegar. */
export function TouchControls({ world }: { world: World }) {
  const base = useRef<HTMLDivElement>(null)
  const [knob, setKnob] = useState({ x: 0, y: 0 })
  const [scooter, setScooter] = useState(world.view.scooter)

  const move = (e: PointerEvent) => {
    const box = base.current!.getBoundingClientRect()
    let x = (e.clientX - box.left - box.width / 2) / RADIUS
    let y = (e.clientY - box.top - box.height / 2) / RADIUS
    const length = Math.hypot(x, y)
    if (length > 1) [x, y] = [x / length, y / length]
    setKnob({ x, y })
    world.controls.setStick(x, -y)
  }
  const stop = () => {
    setKnob({ x: 0, y: 0 })
    world.controls.setStick(0, 0)
  }

  return (
    <>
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
      <div className="absolute right-4 bottom-6 z-20 flex items-end gap-3">
        <button type="button" aria-label="Pular" onPointerDown={() => world.controls.requestJump()} className="toy grid size-14 place-items-center text-ink [--face:#fff]">
          <ArrowBigUp size={28} />
        </button>
        <button
          type="button"
          aria-pressed={scooter}
          onClick={() => {
            world.toggleScooter()
            setScooter(world.view.scooter)
          }}
          className={`toy grid size-18 place-items-center font-display text-xs leading-none text-ink ${scooter ? '[--face:#3ddc84]' : '[--face:#ffcb2e]'}`}
        >
          <span className="grid justify-items-center gap-0.5"><Zap size={26} aria-hidden="true" />Patinete</span>
        </button>
      </div>
    </>
  )
}
