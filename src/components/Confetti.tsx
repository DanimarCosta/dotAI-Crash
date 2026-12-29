import { useEffect, useRef } from 'react'

const COLORS = ['#ffcb2e', '#ff66b2', '#5fd4d0', '#8ee04e', '#ff7a59', '#fff']

interface Piece {
  x: number; y: number; vx: number; vy: number; rot: number; vr: number; w: number; h: number; color: string; life: number
}

const pieces: Piece[] = []

/** Dispara confete a partir de um ponto da tela (frações de 0 a 1). */
export function confetti(count = 120, x = 0.5, y = 0.45) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) count = Math.min(count, 24)
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2
    const speed = 200 + Math.random() * 800
    pieces.push({
      x: x * innerWidth,
      y: y * innerHeight,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 380,
      rot: Math.random() * 6,
      vr: (Math.random() - 0.5) * 16,
      w: 7 + Math.random() * 9,
      h: 5 + Math.random() * 7,
      color: COLORS[i % COLORS.length],
      life: 1.6 + Math.random() * 1.3,
    })
  }
  if (pieces.length > 500) pieces.splice(0, pieces.length - 500)
}

export function ConfettiCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const g = canvas.getContext('2d')!
    let frame = 0
    let last = performance.now()
    let dirty = false
    const resize = () => {
      canvas.width = innerWidth
      canvas.height = innerHeight
    }
    resize()
    addEventListener('resize', resize)
    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000)
      last = now
      if (dirty) g.clearRect(0, 0, canvas.width, canvas.height)
      dirty = pieces.length > 0
      for (let i = pieces.length - 1; i >= 0; i--) {
        const p = pieces[i]
        p.life -= dt
        if (p.life <= 0 || p.y > canvas.height + 30) {
          pieces.splice(i, 1)
          continue
        }
        p.vy += 1100 * dt
        p.vx *= 1 - 1.4 * dt
        p.vy *= 1 - 0.9 * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.rot += p.vr * dt
        g.save()
        g.translate(p.x, p.y)
        g.rotate(p.rot)
        g.scale(1, Math.cos(p.rot * 2))
        g.globalAlpha = Math.min(1, p.life * 2)
        g.fillStyle = p.color
        g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
        g.restore()
      }
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('resize', resize)
    }
  }, [])
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 h-full w-full" />
}
