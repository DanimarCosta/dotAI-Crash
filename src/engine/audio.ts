/** Todo som do jogo é sintetizado aqui, via Web Audio API. Nenhum arquivo externo. */

const MUTE_KEY = 'dotai:mudo'
const VOLUME = 0.32

/** Pentatônica maior: qualquer sequência de moedas soa afinada. */
const PENTATONIC = [0, 2, 4, 7, 9]
const note = (step: number, base = 523.25) =>
  base * 2 ** ((PENTATONIC[step % 5] + 12 * Math.floor(step / 5)) / 12)

function readMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === '1'
  } catch {
    return false
  }
}

let ctx: AudioContext | null = null
let master: GainNode | null = null
let noise: AudioBuffer | null = null
let muted = readMuted()

/** Navegadores só liberam áudio após um gesto, então o contexto nasce no primeiro uso. */
function audio(): { ctx: AudioContext; out: GainNode } | null {
  if (muted || typeof AudioContext === 'undefined') return null
  if (!ctx || !master) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = VOLUME
    const limiter = ctx.createDynamicsCompressor()
    master.connect(limiter).connect(ctx.destination)
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return { ctx, out: master }
}

interface Tone {
  freq: number
  to?: number
  type?: OscillatorType
  at?: number
  dur?: number
  vol?: number
}

export function tone({ freq, to, type = 'square', at = 0, dur = 0.12, vol = 0.25 }: Tone) {
  const a = audio()
  if (!a) return
  const t = a.ctx.currentTime + at
  const osc = a.ctx.createOscillator()
  const gain = a.ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur)
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.006)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  osc.connect(gain).connect(a.out)
  osc.start(t)
  osc.stop(t + dur + 0.02)
}

export function hiss({ from, to, at = 0, dur, vol }: { from: number; to: number; at?: number; dur: number; vol: number }) {
  const a = audio()
  if (!a || !noise) return
  const t = a.ctx.currentTime + at
  const src = a.ctx.createBufferSource()
  const filter = a.ctx.createBiquadFilter()
  const gain = a.ctx.createGain()
  src.buffer = noise
  src.loop = true
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(from, t)
  filter.frequency.exponentialRampToValueAtTime(to, t + dur)
  gain.gain.setValueAtTime(vol, t)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(filter).connect(gain).connect(a.out)
  src.start(t)
  src.stop(t + dur + 0.02)
}

export const isMuted = () => muted

export function setMuted(value: boolean) {
  muted = value
  try {
    localStorage.setItem(MUTE_KEY, value ? '1' : '0')
  } catch {
    // Sem armazenamento, o mudo vale só para esta sessão.
  }
  if (ctx && master) master.gain.setTargetAtTime(value ? 0 : VOLUME, ctx.currentTime, 0.01)
}

export const sfx = {
  /** Moeda clássica em duas notas; o tom sobe junto com o combo. */
  coin(combo: number, hop: number) {
    const step = combo - 1 + (hop % 4 === 3 ? 1 : 0)
    tone({ freq: note(step), dur: 0.06, vol: 0.13 })
    tone({ freq: note(step + 2), at: 0.05, dur: 0.15, vol: 0.13 })
  },
  lap(combo: number) {
    for (let i = 0; i < 4; i++) tone({ freq: note(combo + i), type: 'triangle', at: 0.05 + i * 0.045, dur: 0.16, vol: 0.26 })
  },
  /** Sino de abertura do pregão. */
  bell(times = 1) {
    for (let n = 0; n < times; n++) {
      const partials: [number, number][] = [[1, 0.3], [2.76, 0.16], [5.4, 0.1], [8.93, 0.05]]
      for (const [ratio, vol] of partials) tone({ freq: 784 * ratio, type: 'sine', at: n * 0.17, dur: 1.3 / Math.sqrt(ratio), vol })
    }
  },
  pop() {
    tone({ freq: 320, to: 760, type: 'sine', dur: 0.09, vol: 0.3 })
  },
  slap() {
    hiss({ from: 5000, to: 400, dur: 0.09, vol: 0.6 })
    tone({ freq: 190, to: 70, type: 'sine', dur: 0.15, vol: 0.6 })
  },
  message() {
    tone({ freq: 880, type: 'sine', dur: 0.05, vol: 0.09 })
    tone({ freq: 1175, type: 'sine', at: 0.06, dur: 0.08, vol: 0.09 })
  },
  buy() {
    ;[0, 2, 4, 5].forEach((s, i) => tone({ freq: note(s, 392), at: i * 0.055, dur: 0.12, vol: 0.13 }))
    hiss({ from: 9000, to: 3000, at: 0.2, dur: 0.12, vol: 0.14 })
  },
  product() {
    ;[0, 2, 4].forEach((s, i) => tone({ freq: note(s, 261.6), type: 'sine', at: i * 0.12, dur: 0.4, vol: 0.2 }))
  },
  alarm() {
    for (let i = 0; i < 3; i++) {
      tone({ freq: 440, type: 'sawtooth', at: i * 0.22, dur: 0.1, vol: 0.11 })
      tone({ freq: 622, type: 'sawtooth', at: i * 0.22 + 0.1, dur: 0.1, vol: 0.11 })
    }
  },
  powerDown() {
    tone({ freq: 420, to: 38, type: 'sawtooth', dur: 0.9, vol: 0.2 })
  },
  tap(progress: number) {
    tone({ freq: 260 + progress * 420, type: 'square', dur: 0.06, vol: 0.13 })
  },
  win() {
    ;[0, 2, 4, 7].forEach((s, i) => tone({ freq: note(s, 440), type: 'triangle', at: i * 0.05, dur: 0.18, vol: 0.24 }))
  },
  lose() {
    tone({ freq: 233, type: 'sawtooth', dur: 0.18, vol: 0.14 })
    tone({ freq: 175, to: 140, type: 'sawtooth', at: 0.18, dur: 0.4, vol: 0.14 })
  },
  deny() {
    tone({ freq: 140, dur: 0.09, vol: 0.13 })
  },
  crack(level: number) {
    for (let i = 0; i < level + 1; i++) hiss({ from: 7000, to: 1500, at: i * 0.05, dur: 0.05, vol: 0.5 })
  },
  /** Batida de tensão: acelera com a pressão (ver useTension). */
  heartbeat() {
    tone({ freq: 74, to: 42, type: 'sine', dur: 0.16, vol: 0.6 })
    tone({ freq: 66, to: 38, type: 'sine', at: 0.15, dur: 0.18, vol: 0.45 })
  },
  explosion() {
    tone({ freq: 900, to: 60, type: 'square', dur: 0.12, vol: 0.4 })
    hiss({ from: 6000, to: 60, at: 0.05, dur: 1.8, vol: 1 })
    tone({ freq: 110, to: 24, type: 'sine', at: 0.05, dur: 1.4, vol: 0.9 })
  },
  thud(at = 0) {
    tone({ freq: 120, to: 34, type: 'sine', at, dur: 0.3, vol: 0.7 })
    hiss({ from: 900, to: 100, at, dur: 0.3, vol: 0.5 })
  },
  /** Sílaba sintetizada: cada personagem fala em um tom. */
  babble(pitch: number) {
    const f = pitch * (0.88 + Math.random() * 0.3)
    tone({ freq: f, to: f * (0.85 + Math.random() * 0.25), type: 'triangle', dur: 0.06, vol: 0.2 })
  },
  /** Encostar na película por dentro. */
  boing() {
    tone({ freq: 180, to: 420, type: 'sine', dur: 0.16, vol: 0.28 })
    tone({ freq: 420, to: 210, type: 'sine', at: 0.14, dur: 0.2, vol: 0.18 })
  },
  /** Sopro longo: a bolha ganhou espaço. */
  inflate() {
    hiss({ from: 260, to: 1900, dur: 1.5, vol: 0.4 })
    tone({ freq: 90, to: 330, type: 'sine', dur: 1.5, vol: 0.32 })
    ;[0, 2, 4, 6].forEach((s, i) => tone({ freq: note(s, 392), type: 'triangle', at: 1.15 + i * 0.07, dur: 0.3, vol: 0.2 }))
  },
  /** Sopro curto que empurra tudo. */
  breath() {
    hiss({ from: 900, to: 3200, dur: 0.22, vol: 0.45 })
    tone({ freq: 240, to: 520, type: 'sine', dur: 0.16, vol: 0.16 })
  },
  /** Furo na película. */
  puncture() {
    tone({ freq: 1400, to: 300, type: 'square', dur: 0.1, vol: 0.2 })
    hiss({ from: 6000, to: 2500, at: 0.05, dur: 0.7, vol: 0.4 })
  },
  step() {
    hiss({ from: 700, to: 200, dur: 0.05, vol: 0.09 })
  },
  whoosh() {
    hiss({ from: 300, to: 2600, dur: 0.25, vol: 0.2 })
  },
  page() {
    hiss({ from: 5200, to: 1800, dur: 0.12, vol: 0.16 })
  },
  diamond() {
    for (let i = 0; i < 14; i++) tone({ freq: note(i, 523.25), type: 'sine', at: i * 0.07, dur: 0.6, vol: 0.16 })
  },
}
