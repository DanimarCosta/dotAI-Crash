import { Volume2, VolumeX } from 'lucide-react'
import { useEffect, useState } from 'react'
import { isMuted, setMuted, sfx } from '../engine/audio'

export function MuteButton() {
  const [muted, update] = useState(isMuted)
  const toggle = () => {
    setMuted(!isMuted())
    update(isMuted())
    sfx.pop()
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyM' && !e.repeat && !e.ctrlKey && !e.metaKey) toggle()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  const Icon = muted ? VolumeX : Volume2
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={muted}
      aria-label={muted ? 'Ligar o som' : 'Desligar o som'}
      title="Som (M)"
      className="toy grid size-11 shrink-0 place-items-center text-ink [--face:#fff]"
    >
      <Icon size={20} strokeWidth={2.75} />
    </button>
  )
}
