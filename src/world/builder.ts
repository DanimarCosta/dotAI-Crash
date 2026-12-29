import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export type Hex = string

const toy = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0 })
const glow = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
export const materials = { toy, glow }

export interface Placement {
  rx?: number
  ry?: number
  rz?: number
}

/**
 * Junta dezenas de peças coloridas em uma única malha (um desenho por objeto na GPU).
 * `y` é sempre a base da peça, para empilhar sem fazer conta.
 */
export class Builder {
  private parts: THREE.BufferGeometry[] = []
  private pivots: boolean
  private pivot: [number, number] | null = null

  /** `pivots` guarda em cada peça o centro de onde ela brota (ver field.ts). */
  constructor(pivots = false) {
    this.pivots = pivots
  }

  /** As próximas peças pertencem a este prédio. Sem argumentos, cada peça volta a ser independente. */
  at(x?: number, z?: number) {
    this.pivot = x === undefined || z === undefined ? null : [x, z]
    return this
  }

  add(geometry: THREE.BufferGeometry, color: Hex, x = 0, y = 0, z = 0, r: Placement = {}) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    g.deleteAttribute('uv')
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(r.rx ?? 0, r.ry ?? 0, r.rz ?? 0, 'YXZ')).setPosition(x, y, z))
    const c = new THREE.Color(color)
    const n = g.getAttribute('position').count
    const colors = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) c.toArray(colors, i * 3)
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    if (this.pivots) g.setAttribute('pivot', pivotAttribute(n, ...(this.pivot ?? [x, z])))
    this.parts.push(g)
    return this
  }

  box(w: number, h: number, d: number, color: Hex, x = 0, y = 0, z = 0, r?: Placement) {
    return this.add(new THREE.BoxGeometry(w, h, d), color, x, y + h / 2, z, r)
  }

  cyl(top: number, bottom: number, h: number, color: Hex, x = 0, y = 0, z = 0, segments = 14, r?: Placement) {
    return this.add(new THREE.CylinderGeometry(top, bottom, h, segments), color, x, y + h / 2, z, r)
  }

  ball(radius: number, color: Hex, x = 0, y = 0, z = 0, detail = 1) {
    return this.add(new THREE.IcosahedronGeometry(radius, detail), color, x, y, z)
  }

  /** Toldo listrado: tiras alternadas e inclinadas. */
  awning(w: number, d: number, a: Hex, b: Hex, x: number, y: number, z: number, stripes = 6) {
    const step = w / stripes
    for (let i = 0; i < stripes; i++) {
      this.box(step, 0.12, d, i % 2 ? a : b, x - w / 2 + step * (i + 0.5), y, z, { rx: 0.32 })
    }
    return this
  }

  geometry() {
    const merged = mergeGeometries(this.parts)
    for (const p of this.parts) p.dispose()
    this.parts = []
    return merged
  }

  mesh(material: THREE.Material = toy, shadow = true) {
    const m = new THREE.Mesh(this.geometry(), material)
    m.castShadow = shadow
    m.receiveShadow = shadow
    return m
  }

  get empty() {
    return this.parts.length === 0
  }
}

export function pivotAttribute(count: number, x: number, z: number) {
  const list = new Float32Array(count * 2)
  for (let i = 0; i < count; i++) list.set([x, z], i * 2)
  return new THREE.BufferAttribute(list, 2)
}

/** Gerador previsível: a cidade nasce igual em todo computador. */
export function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
