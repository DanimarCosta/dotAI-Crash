import { useEffect, useRef } from 'react'
import type { Blow } from '../../engine/blow/blow'
import type { BlowWorld } from '../../world/blow/BlowWorld'

const INK = '#1d1830'
const HOLE = '#ff2d55'
const NEEDLE = '#ff9d3c'
const BELL = '#ffcb2e'

/**
 * Camada 2D por cima do 3D: setas na borda, contagem das agulhas, textos que sobem e radar.
 * Desenha a cada quadro sem passar pelo React.
 */
export function Markers({ game, world, touch }: { game: Blow; world: BlowWorld; touch: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const g = canvas.getContext('2d')!
    let frame = 0

    const draw = () => {
      frame = requestAnimationFrame(draw)
      const { clientWidth: w, clientHeight: h } = canvas
      const ratio = Math.min(2, devicePixelRatio)
      if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
        canvas.width = Math.round(w * ratio)
        canvas.height = Math.round(h * ratio)
      }
      g.setTransform(ratio, 0, 0, ratio, 0, 0)
      g.clearRect(0, 0, w, h)
      g.lineJoin = 'round'
      g.textAlign = 'center'
      g.textBaseline = 'middle'

      /** Seta colada na borda quando o alvo está fora da tela. */
      const point = (x: number, z: number, color: string, text: string, urgent = 0) => {
        const at = world.screen(x, z)
        const [px, py] = [at.x * w, at.y * h]
        const inside = !at.behind && px > 30 && px < w - 30 && py > 70 && py < h - 30
        if (inside) return { x: px, y: py }
        const [cx, cy] = [w / 2, h / 2]
        const a = Math.atan2(py - cy, px - cx)
        const [rx, ry] = [w / 2 - 38, h / 2 - (h < 540 ? 44 : 84)]
        const k = Math.min(rx / Math.abs(Math.cos(a) || 1e-6), ry / Math.abs(Math.sin(a) || 1e-6))
        g.save()
        g.translate(cx + Math.cos(a) * k, cy + Math.sin(a) * k)
        g.scale(1 + urgent * 0.15, 1 + urgent * 0.15)
        g.save()
        g.rotate(a)
        g.beginPath()
        g.moveTo(32, 0)
        g.lineTo(14, -13)
        g.lineTo(14, 13)
        g.closePath()
        g.fillStyle = color
        g.strokeStyle = INK
        g.lineWidth = 3
        g.fill()
        g.stroke()
        g.restore()
        g.beginPath()
        g.arc(0, 0, 18, 0, 7)
        g.fill()
        g.strokeStyle = INK
        g.lineWidth = 3
        g.fillStyle = color
        g.fill()
        g.stroke()
        g.fillStyle = INK
        g.font = '20px "Lilita One"'
        g.fillText(text, 0, 1)
        g.restore()
        return null
      }

      if (game.ready) point(0, 0, BELL, '$')
      for (const hole of game.holes) {
        const at = game.rim(hole.angle)
        point(at.x, at.z, HOLE, '!', 1)
      }
      for (const t of game.threats) {
        if (t.kind !== 'agulha') continue
        const to = game.rim(t.angle, 0.5)
        const spot = point(to.x, to.z, NEEDLE, String(Math.ceil(t.left)), t.left < 3 ? 1 : 0)
        if (!spot) continue
        // Relógio no ponto em que a agulha vai bater.
        g.beginPath()
        g.arc(spot.x, spot.y, 22, 0, 7)
        g.fillStyle = '#ffffffd9'
        g.fill()
        g.beginPath()
        g.arc(spot.x, spot.y, 22, -Math.PI / 2, -Math.PI / 2 + (t.left / t.total) * Math.PI * 2)
        g.lineWidth = 7
        g.strokeStyle = NEEDLE
        g.stroke()
        g.fillStyle = INK
        g.font = '20px "Lilita One"'
        g.fillText(String(Math.ceil(t.left)), spot.x, spot.y + 1)
      }

      for (const f of world.floaters) {
        const at = world.screen(f.x, f.z, 2.5 + f.age * 4)
        g.globalAlpha = Math.max(0, 1 - Math.max(0, f.age - 0.6) * 2)
        g.font = '24px "Lilita One"'
        g.lineWidth = 6
        g.strokeStyle = INK
        g.strokeText(f.text, at.x * w, at.y * h)
        g.fillStyle = f.color
        g.fillText(f.text, at.x * w, at.y * h)
      }
      g.globalAlpha = 1
      radar(w, h)
    }

    const radar = (w: number, h: number) => {
      const size = touch ? 44 : 78
      const [cx, cy] = [w - size - 14, touch ? size + 72 : h - size - 16]
      const k = (size - 5) / game.radius
      g.beginPath()
      g.arc(cx, cy, size, 0, 7)
      g.fillStyle = '#ffe3efcc'
      g.fill()
      g.lineWidth = 4
      g.strokeStyle = game.film / game.maxFilm < 0.3 ? '#ff2d2d' : '#ff5fa2'
      g.stroke()
      const dot = (x: number, z: number, r: number, color: string, stroke = true) => {
        g.beginPath()
        g.arc(cx + x * k, cy + z * k, r, 0, 7)
        g.fillStyle = color
        g.fill()
        if (!stroke) return
        g.lineWidth = 1.5
        g.strokeStyle = INK
        g.stroke()
      }
      dot(0, 0, 4, BELL)
      for (const l of game.lots) if (game.isOpen(l)) dot(l.x, l.z, touch ? 2.5 : 4, l.kind === 'ipo' ? '#fff' : l.built ? '#3ddc84' : game.cash >= l.cost - l.paid ? '#ffcf1f' : '#a9a3bf')
      for (const hole of game.holes) dot(...(Object.values(game.rim(hole.angle)) as [number, number]), 6, HOLE)
      for (const t of game.threats) {
        const at = t.kind === 'agulha' ? game.rim(t.angle) : t
        dot(at.x, at.z, 4.5, t.kind === 'agulha' ? NEEDLE : '#4a6cf0')
      }
      g.save()
      g.translate(cx + game.player.x * k, cy + game.player.z * k)
      g.rotate(Math.PI - game.player.yaw)
      g.beginPath()
      g.moveTo(0, -8)
      g.lineTo(5.5, 6)
      g.lineTo(-5.5, 6)
      g.closePath()
      g.fillStyle = INK
      g.fill()
      g.restore()
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [game, world, touch])
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 h-full w-full" />
}

