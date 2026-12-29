import { hiss, isMuted, sfx, tone } from './audio'

/** Bossa de elevador de banco: quatro acordes que ficam nervosos junto com a bolha. */
const CHORDS = [
  { bass: 73.42, notes: [349.23, 440, 523.25, 659.25] }, // Dm9
  { bass: 98, notes: [349.23, 440, 493.88, 659.25] }, // G13
  { bass: 65.41, notes: [329.63, 392, 493.88, 587.33] }, // Cmaj9
  { bass: 110, notes: [277.18, 392, 466.16, 659.25] }, // A7(b9)
]
/** Batida de violão em 16 semicolcheias. */
const PLUCK = [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0]

let timer: ReturnType<typeof setInterval> | null = null
let step = 0
let wait = 0
let tension = 0
let panic = false
let ducked = false

const TICK = 50

function play() {
  wait -= TICK
  if (wait > 0) return
  wait += panic ? 105 : 158 - tension * 46
  const s = step++ % 64
  if (isMuted()) return
  const beat = s % 16
  const chord = CHORDS[Math.floor(s / 16)]
  const vol = ducked ? 0.45 : 1
  if (panic) {
    if (beat % 4 === 0) tone({ freq: 58, to: 36, type: 'sine', dur: 0.2, vol: 0.5 * vol })
    if (beat % 2 === 0) tone({ freq: chord.bass * (beat % 8 === 6 ? 1.06 : 1), type: 'sawtooth', dur: 0.1, vol: 0.07 * vol })
    if (beat === 0) for (const n of chord.notes) tone({ freq: n * 0.5 * (1 + Math.random() * 0.02), type: 'triangle', dur: 1.1, vol: 0.05 * vol })
    return
  }
  if (beat % 8 === 0) tone({ freq: beat ? chord.bass * 1.5 : chord.bass, type: 'sine', dur: 0.42, vol: 0.3 * vol })
  if (PLUCK[beat]) for (const n of chord.notes) tone({ freq: n * (1 + (Math.random() - 0.5) * 0.03 * tension), type: 'triangle', dur: 0.2, vol: 0.05 * vol })
  if (beat % 4 === 2) hiss({ from: 9000, to: 6000, dur: 0.03, vol: 0.05 * vol })
  // Uma melodia preguiçosa, diferente a cada volta.
  if (!ducked && beat % 3 === 0 && Math.random() < 0.3) tone({ freq: chord.notes[Math.floor(Math.random() * 4)] * 2, type: 'sine', dur: 0.32, vol: 0.055 })
  if (tension > 0.7 && beat === 0) sfx.heartbeat()
}

export const music = {
  start() {
    timer ??= setInterval(play, TICK)
  },
  stop() {
    if (timer) clearInterval(timer)
    timer = null
    step = 0
    panic = ducked = false
  },
  /** 0 a 1, conforme o tamanho da bolha. */
  setTension(value: number) {
    tension = value
  },
  setPanic(value: boolean) {
    panic = value
  },
  /** Abaixa durante as conversas. */
  duck(value: boolean) {
    ducked = value
  },
}
