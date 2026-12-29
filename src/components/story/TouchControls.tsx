import { ArrowBigUp, Zap } from 'lucide-react'
import { useState } from 'react'
import type { World } from '../../world/World'
import { Stick } from '../Stick'

/** Direcional e botões para o polegar. */
export function TouchControls({ world }: { world: World }) {
  const [scooter, setScooter] = useState(world.view.scooter)
  return (
    <>
      <Stick controls={world.controls} />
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
