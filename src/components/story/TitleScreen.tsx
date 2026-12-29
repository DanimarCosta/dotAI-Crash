import { Gamepad2 } from 'lucide-react'
import { FICTION_NOTICE, STORY_ENDINGS } from '../../data/story/endings'
import { CITY_NAME } from '../../data/story/world'
import { sfx } from '../../engine/audio'
import { loadEndings } from '../../engine/story/save'
import { MuteButton } from '../MuteButton'

interface Props {
  ready: boolean
  /** Sem WebGL, só o arcade 2D funciona. */
  failed: boolean
  canContinue: boolean
  onNew: () => void
  onContinue: () => void
  onArcade: () => void
}

export function TitleScreen({ ready, failed, canContinue, onNew, onContinue, onArcade }: Props) {
  const found = loadEndings().length
  const click = (fn: () => void) => () => {
    sfx.pop()
    fn()
  }
  const big = 'toy px-6 py-4 font-display text-[clamp(1.3rem,5.6vw,2.1rem)] leading-none text-ink disabled:opacity-80 lg:px-10 lg:py-5'
  return (
    <main className="absolute inset-0 z-30 flex flex-col">
      <div className="absolute top-3 right-3 z-10"><MuteButton /></div>
      <div className="flex flex-1 flex-col items-center px-4 pt-[clamp(1rem,8dvh,5rem)] text-center">
        <h1 className="font-display leading-[0.9]">
          <span className="block text-[clamp(4.5rem,min(20vw,24dvh),11rem)] text-gold outlined">DOT.AI</span>
          <span className="block text-[clamp(1.6rem,min(6.5vw,8dvh),3.6rem)] outlined">O Esquema do Trilhão</span>
        </h1>
        <p className="mt-3 max-w-xl rounded-xl bg-ink/80 px-3 py-1.5 text-base leading-snug font-medium text-balance sm:text-xl">
          Uma barraca de limonada, um banqueiro cheio de amigos e uma bolha no céu da {CITY_NAME}.
        </p>
        <div className="mt-auto mb-4 flex flex-col items-center gap-3 short:flex-row">
          {failed ? (
            <p role="alert" className="max-w-md rounded-xl bg-ink px-4 py-3 text-lg">Este navegador não conseguiu abrir o 3D. Ative a aceleração de hardware ou jogue o arcade clássico.</p>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-3">
              {canContinue && <button type="button" disabled={!ready} onClick={click(onContinue)} className={`${big} [--face:#7be076]`}>Continuar</button>}
              <button type="button" disabled={!ready} onClick={click(onNew)} className={`${big} ${canContinue ? '[--face:var(--color-gold)]' : 'animate-idle [--face:#7be076]'}`}>
                {!ready ? 'Montando a cidade…' : canContinue ? 'Nova história' : 'Entrar na cidade'}
              </button>
            </div>
          )}
          <button type="button" onClick={click(onArcade)} className="toy flex items-center gap-2 px-4 py-2 font-display text-lg text-ink [--face:#fff]">
            <Gamepad2 size={20} aria-hidden="true" /> Arcade clássico
          </button>
          {found > 0 && <p className="rounded-xl bg-ink/80 px-3 py-1 font-semibold">Finais descobertos: {found} de {Object.keys(STORY_ENDINGS).length}</p>}
        </div>
      </div>
      <footer className="bg-ink px-4 py-2.5 text-center text-xs text-balance text-white/85 lg:text-sm">{FICTION_NOTICE}</footer>
    </main>
  )
}
