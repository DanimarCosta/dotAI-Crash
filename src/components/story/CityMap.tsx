import { useEffect, useRef } from 'react'
import { CHARACTERS } from '../../data/characters'
import type { Story } from '../../engine/story/story'
import type { NpcId, PlaceId, TalkId } from '../../engine/story/types'
import { BLOCK_X, BLOCK_Z, BOUNDS, LANDMARKS, NPC_SPOTS, PIER, PLACE_SPOTS, talkSpot } from '../../world/map'
import type { World } from '../../world/World'

const NPCS = Object.keys(NPC_SPOTS) as NpcId[]
const PLACES = Object.keys(PLACE_SPOTS) as PlaceId[]

const SHAPES: [number, number, number, number, string][] = [
  [LANDMARKS.masa.x, LANDMARKS.masa.z, 30, 28, '#f0b429'],
  [LANDMARKS.couro.x, LANDMARKS.couro.z, 28, 26, '#5b5478'],
  [0, -52, 30, 28, '#ff7a3a'],
  [LANDMARKS.sammy.x, LANDMARKS.sammy.z, 30, 28, '#5fd4d0'],
  [LANDMARKS.dario.x, LANDMARKS.dario.z, 20, 22, '#e08a62'],
  [LANDMARKS.geronimo.x, LANDMARKS.geronimo.z, 38, 28, '#aab0be'],
  [LANDMARKS.leo.x, LANDMARKS.leo.z, 48, 34, '#ef8243'],
  [LANDMARKS.urso.x, LANDMARKS.urso.z, 13, 11, '#a87a50'],
  [LANDMARKS.bistro.x, LANDMARKS.bistro.z, 21, 10, '#b23a48'],
  [LANDMARKS.bia.x, LANDMARKS.bia.z, 25, 23, '#f1e6d2'],
  [LANDMARKS.iate.x, LANDMARKS.iate.z, 30, 8, '#ffffff'],
  [LANDMARKS.nilo.x, LANDMARKS.nilo.z, 32, 22, '#8ec9e0'],
]

interface Props {
  world: World
  story: Story
  /** Metros visíveis na largura. Sem valor, mostra a cidade inteira. */
  span?: number
  className?: string
}

/** Mapa desenhado em canvas a cada quadro, fora do React. */
export function CityMap({ world, story, span, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const g = canvas.getContext('2d')!
    let frame = 0
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw)
      const ratio = Math.min(2, devicePixelRatio)
      const [w, h] = [canvas.clientWidth, canvas.clientHeight]
      if (canvas.width !== w * ratio || canvas.height !== h * ratio) [canvas.width, canvas.height] = [w * ratio, h * ratio]
      const s = story.getSnapshot()
      const v = world.view
      const [cx, cz, scale] = span ? [v.x, v.z, w / span] : [0, -5, Math.min(w / 372, h / 366)]
      const px = (x: number) => w / 2 + (x - cx) * scale
      const pz = (z: number) => h / 2 + (z - cz) * scale
      const rect = (x: number, z: number, rw: number, rh: number, color: string) => {
        g.fillStyle = color
        g.fillRect(px(x - rw / 2), pz(z - rh / 2), rw * scale, rh * scale)
      }
      g.setTransform(ratio, 0, 0, ratio, 0, 0)
      g.fillStyle = '#3a9ab0'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#565266'
      g.fillRect(0, 0, w, Math.max(0, pz(BOUNDS.z1 + 1)))
      for (const [x0, x1] of BLOCK_X) for (const [z0, z1] of BLOCK_Z) rect((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, z0 === 96 ? '#8fcf7b' : '#dcd6ca')
      rect(0, (BOUNDS.z1 + PIER.z1) / 2, 9, PIER.z1 - BOUNDS.z1, '#b07a48')
      for (const shape of SHAPES) rect(...shape)
      g.strokeStyle = '#fff'
      g.lineWidth = 2
      g.beginPath()
      g.arc(px(LANDMARKS.heliponto.x), pz(LANDMARKS.heliponto.z), 12 * scale, 0, 7)
      g.stroke()

      const crashed = s.phase !== 'livre'
      if (!world.bubble.popped) {
        // Fora da bolha, papel em branco.
        const { x, z, r } = world.bubble.now
        g.beginPath()
        // Folga nas bordas: o mapa pequeno é girado.
        g.rect(-w, -h, w * 3, h * 3)
        g.arc(px(x), pz(z), Math.max(1, r * scale), 0, 7, true)
        g.fillStyle = '#d3cee6'
        g.fill('evenodd')
        g.beginPath()
        g.arc(px(x), pz(z), Math.max(1, r * scale), 0, 7)
        g.lineWidth = 3
        g.strokeStyle = '#ff5fa2'
        g.stroke()
      }
      const goal = story.runTarget() ?? world.target
      const pin = (id: TalkId, color: string, radius: number) => {
        const spot = talkSpot(id, crashed)
        let [x, y] = [px(spot.x), pz(spot.z)]
        const inside = x > 8 && y > 8 && x < w - 8 && y < h - 8
        if (!inside && id !== goal) return
        // O destino fica grudado na borda quando está longe.
        x = Math.max(9, Math.min(w - 9, x))
        y = Math.max(9, Math.min(h - 9, y))
        const r = id === goal ? radius + 2 + Math.sin(now / 160) * 1.5 : radius
        g.beginPath()
        g.arc(x, y, r, 0, 7)
        g.fillStyle = id === goal ? '#ffcb2e' : color
        g.fill()
        g.lineWidth = 2.5
        g.strokeStyle = '#1d1830'
        g.stroke()
        if (story.hasNews(id) || id === goal) {
          g.fillStyle = '#1d1830'
          g.font = `${r * 1.7}px "Lilita One"`
          g.textAlign = 'center'
          g.textBaseline = 'middle'
          g.fillText(id === goal && s.run ? String(s.run.step + 1) : '!', x, y + 1)
        }
      }
      for (const id of PLACES) if (story.hasNews(id)) pin(id, '#fff', 5.5)
      for (const id of NPCS) if (story.isOpen(id) && id !== story.script.hero) pin(id, story.hasNews(id) ? '#ffcb2e' : CHARACTERS[id].color, story.hasNews(id) ? 6.5 : 4.5)
      if (goal) pin(goal, '#ffcb2e', 6.5)

      g.save()
      g.translate(px(v.x), pz(v.z))
      g.rotate(Math.PI - v.camYaw)
      g.fillStyle = 'rgba(255,255,255,.35)'
      g.beginPath()
      g.moveTo(0, 0)
      g.arc(0, 0, 26, -Math.PI / 2 - 0.5, -Math.PI / 2 + 0.5)
      g.fill()
      g.rotate(v.camYaw - v.yaw)
      g.beginPath()
      g.moveTo(0, -9)
      g.lineTo(6.5, 7)
      g.lineTo(0, 3.5)
      g.lineTo(-6.5, 7)
      g.closePath()
      g.fillStyle = '#ff2f7d'
      g.fill()
      g.lineWidth = 2
      g.strokeStyle = '#fff'
      g.stroke()
      g.restore()
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [world, story, span])
  return <canvas ref={ref} className={className} role="img" aria-label="Mapa da cidade" />
}
