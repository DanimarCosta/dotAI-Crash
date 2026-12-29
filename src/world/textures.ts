import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { pivotAttribute, random } from './builder'
import { growing, growingShadow } from './field'

function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')!] as const
}

function texture(c: HTMLCanvasElement, repeat = false) {
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

export type FacadeStyle = 'vidro' | 'concreto' | 'faixa'
const CELLS = 8
const CELL_PX = 32
/** Tamanho em metros coberto por uma repetição da textura. */
const TILE = { w: 25.6, h: 27.2 }

/** Fachada com janelas e um segundo mapa só com as luzes acesas. */
function facadeMaterial(style: FacadeStyle, seed: number) {
  const size = CELLS * CELL_PX
  const [day, d] = canvas(size, size)
  const [night, n] = canvas(size, size)
  const rng = random(seed)
  d.fillStyle = '#fff'
  d.fillRect(0, 0, size, size)
  n.fillStyle = '#000'
  n.fillRect(0, 0, size, size)
  const inset = style === 'vidro' ? [2, 3] : style === 'concreto' ? [8, 7] : [0, 9]
  for (let i = 0; i < CELLS * CELLS; i++) {
    const x = (i % CELLS) * CELL_PX + inset[0]
    const y = Math.floor(i / CELLS) * CELL_PX + inset[1]
    const w = CELL_PX - inset[0] * 2
    const h = CELL_PX - inset[1] * 2
    const tone = 0.75 + rng() * 0.25
    d.fillStyle = `rgb(${78 * tone},${112 * tone},${148 * tone})`
    d.fillRect(x, y, w, h)
    d.fillStyle = 'rgba(255,255,255,.16)'
    d.fillRect(x, y, w, h * 0.35)
    if (rng() < 0.52) {
      n.fillStyle = rng() < 0.8 ? '#ffd08a' : '#a9d8ff'
      n.globalAlpha = 0.45 + rng() * 0.55
      n.fillRect(x, y, w, h)
      n.globalAlpha = 1
    }
  }
  return growing(new THREE.MeshStandardMaterial({
    map: texture(day, true),
    emissiveMap: texture(night, true),
    emissive: '#ffffff',
    emissiveIntensity: 0,
    vertexColors: true,
    roughness: style === 'vidro' ? 0.22 : 0.7,
    metalness: style === 'vidro' ? 0.35 : 0,
  }), 'merged')
}

/** Todos os prédios comuns, agrupados por estilo de fachada. */
export class Facades {
  readonly materials: Record<FacadeStyle, THREE.MeshStandardMaterial> = {
    vidro: facadeMaterial('vidro', 11),
    concreto: facadeMaterial('concreto', 23),
    faixa: facadeMaterial('faixa', 37),
  }
  private parts: Record<FacadeStyle, THREE.BufferGeometry[]> = { vidro: [], concreto: [], faixa: [] }

  private pivot: [number, number] | null = null

  /** Mesma ideia de `Builder.at`. */
  at(x?: number, z?: number) {
    this.pivot = x === undefined || z === undefined ? null : [x, z]
  }

  box(style: FacadeStyle, w: number, h: number, d: number, tint: string, x: number, y: number, z: number) {
    const g = new THREE.BoxGeometry(w, h, d)
    const uv = g.getAttribute('uv')
    const normal = g.getAttribute('normal')
    const shift = Math.round(Math.abs(x * 7 + z * 3)) % CELLS
    for (let i = 0; i < uv.count; i++) {
      if (Math.abs(normal.getY(i)) > 0.5) uv.setXY(i, 0.002, 0.002)
      else {
        const along = Math.abs(normal.getX(i)) > 0.5 ? d : w
        uv.setXY(i, (uv.getX(i) * Math.max(1, Math.round((along / TILE.w) * CELLS)) + shift) / CELLS, (uv.getY(i) * Math.round((h / TILE.h) * CELLS) + shift) / CELLS)
      }
    }
    g.translate(x, y + h / 2, z)
    const c = new THREE.Color(tint)
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(Array.from({ length: uv.count }, () => c.toArray()).flat()), 3))
    g.setAttribute('pivot', pivotAttribute(uv.count, ...(this.pivot ?? [x, z])))
    this.parts[style].push(g)
  }

  build(): THREE.Mesh[] {
    const shadow = growingShadow('merged')
    return (Object.keys(this.parts) as FacadeStyle[]).filter((s) => this.parts[s].length).map((s) => {
      const m = new THREE.Mesh(mergeGeometries(this.parts[s]), this.materials[s])
      m.castShadow = m.receiveShadow = true
      m.customDepthMaterial = shadow
      return m
    })
  }

  setNight(level: number) {
    for (const m of Object.values(this.materials)) m.emissiveIntensity = level
  }
}

/** Calçada de pedra portuguesa, com a onda preta e branca. */
export function pavement() {
  const [c, g] = canvas(128, 128)
  g.fillStyle = '#d9d4c8'
  g.fillRect(0, 0, 128, 128)
  g.strokeStyle = '#8e8a86'
  g.lineWidth = 17
  for (const y of [32, 96]) {
    g.beginPath()
    for (let x = -8; x <= 136; x += 4) g.lineTo(x, y + Math.sin((x / 128) * Math.PI * 2) * 15)
    g.stroke()
  }
  return texture(c, true)
}

/** Placa de blocos de montar: clara, para receber a cor do material. */
export function studs() {
  const [c, g] = canvas(128, 128)
  g.fillStyle = '#ffffff'
  g.fillRect(0, 0, 128, 128)
  g.fillStyle = '#dcdce4'
  g.beginPath()
  g.arc(64, 68, 34, 0, 7)
  g.fill()
  g.fillStyle = '#f7f7fb'
  g.beginPath()
  g.arc(64, 62, 32, 0, 7)
  g.fill()
  return texture(c, true)
}

export interface SignOptions {
  bg?: string
  fg?: string
  /** Segunda linha, menor. */
  sub?: string
  font?: string
}

/** Placa de texto. A fonte precisa estar carregada antes (ver World.create). */
export function sign(text: string, w: number, h: number, { bg = '#1d1830', fg = '#fff', sub, font = 'Lilita One' }: SignOptions = {}) {
  const px = Math.min(1024, Math.round(96 * w))
  const [c, g] = canvas(px, Math.round((px * h) / w))
  g.fillStyle = bg
  g.fillRect(0, 0, c.width, c.height)
  g.fillStyle = fg
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const fit = (value: string, max: number, y: number) => {
    let size = max
    g.font = `${size}px "${font}"`
    size = Math.min(size, (size * c.width * 0.9) / g.measureText(value).width)
    g.font = `${size}px "${font}"`
    g.fillText(value, c.width / 2, y)
  }
  fit(text, c.height * (sub ? 0.5 : 0.72), c.height * (sub ? 0.36 : 0.53))
  if (sub) fit(sub, c.height * 0.26, c.height * 0.76)
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texture(c), side: THREE.DoubleSide }))
}

/** Etiqueta de nome que sempre olha para a câmera. */
export function labelSprite(text: string, color: string, height: number) {
  const c = document.createElement('canvas')
  const g = c.getContext('2d')!
  g.font = '44px "Lilita One"'
  c.width = Math.ceil(g.measureText(text).width) + 48
  c.height = 72
  g.font = '44px "Lilita One"'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = 'rgba(29,24,48,.82)'
  g.beginPath()
  g.roundRect(0, 4, c.width, 64, 20)
  g.fill()
  g.fillStyle = color
  g.fillText(text, c.width / 2, 38)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false, fog: false }))
  s.scale.set((c.width / c.height) * height, height, 1)
  return s
}
