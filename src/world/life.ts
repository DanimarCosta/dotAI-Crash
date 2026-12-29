import * as THREE from 'three'
import { Builder, random } from './builder'
import { grown } from './field'
import { BLOCK_X, BLOCK_Z, ROADS } from './map'

const UP = new THREE.Vector3(0, 1, 0)
const m = new THREE.Matrix4()
const q = new THREE.Quaternion()
const lean = new THREE.Quaternion()
const p = new THREE.Vector3()
const s = new THREE.Vector3()
const X_AXIS = new THREE.Vector3(1, 0, 0)

const SKINS = ['#f3cb9f', '#c98a5b', '#8a5636', '#e3ad82', '#6b4028', '#f6d0ae']
const SHIRTS = ['#ff7a59', '#3f6fd8', '#ffffff', '#5fd4d0', '#ffcb2e', '#8a5fd0', '#22335e', '#22335e', '#6fb85a', '#ff8fc4']

interface Walker {
  x: number
  z: number
  yaw: number
  /** Quarteirão que a pessoa contorna. */
  rect: [number, number, number, number]
  /** Posição no contorno, em metros. */
  at: number
  dir: 1 | -1
  speed: number
  queue: { x: number; z: number }
}

/** Pedestres: passeiam em volta dos quarteirões e, no estouro, correm para o banco. */
export class Crowd {
  readonly group = new THREE.Group()
  private walkers: Walker[] = []
  private bodies: THREE.InstancedMesh
  private heads: THREE.InstancedMesh
  private legs: THREE.InstancedMesh
  private panic = false

  constructor(count: number) {
    const rng = random(9)
    const material = new THREE.MeshLambertMaterial({ color: '#fff', vertexColors: true })
    // Colete acolchoado por cima da camisa: uniforme da Faria Limão.
    const body = new Builder().box(0.58, 0.62, 0.36, '#ffffff', 0, 0.52).box(0.17, 0.52, 0.17, '#ffffff', -0.38, 0.56).box(0.17, 0.52, 0.17, '#ffffff', 0.38, 0.56).geometry()
    const head = new Builder().box(0.5, 0.5, 0.48, '#ffffff', 0, 1.17).box(0.56, 0.16, 0.54, '#4a3226', 0, 1.6).box(0.56, 0.36, 0.12, '#4a3226', 0, 1.34, -0.24).geometry()
    const leg = new Builder().box(0.22, 0.52, 0.24, '#3a4260', 0, -0.52).geometry()
    this.bodies = new THREE.InstancedMesh(body, material, count)
    this.heads = new THREE.InstancedMesh(head, material, count)
    this.legs = new THREE.InstancedMesh(leg, material, count * 2)
    for (const mesh of [this.bodies, this.heads, this.legs]) {
      mesh.castShadow = true
      mesh.frustumCulled = false
      this.group.add(mesh)
    }
    for (let i = 0; i < count; i++) {
      const [x0, x1] = BLOCK_X[Math.floor(rng() * 5)]
      const [z0, z1] = BLOCK_Z[[1, 1, 2, 2, 0, 3][Math.floor(rng() * 6)]]
      const k = 0.7 + rng() * 0.5
      const col = i % 24
      this.walkers.push({
        x: 0, z: 0, yaw: 0, at: rng() * 400, dir: rng() < 0.5 ? 1 : -1, speed: 1.3 + rng() * 1.1,
        rect: [x0 + k, x1 - k, z0 + k, z1 - k],
        queue: { x: -29 + col * 2.5 + rng(), z: -33.5 + Math.floor(i / 24) * 2.6 + rng() },
      })
      this.bodies.setColorAt(i, new THREE.Color(SHIRTS[Math.floor(rng() * SHIRTS.length)]))
      this.heads.setColorAt(i, new THREE.Color(SKINS[Math.floor(rng() * SKINS.length)]))
      this.place(this.walkers[i])
    }
  }

  /** Tira da frente quem taparia a foto do final. */
  makeRoom(from: [number, number, number], to: [number, number, number]) {
    const dx = to[0] - from[0]
    const dz = to[2] - from[2]
    const length = Math.hypot(dx, dz)
    for (const w of this.walkers) {
      const along = ((w.queue.x - from[0]) * dx + (w.queue.z - from[2]) * dz) / length
      const side = Math.abs((w.queue.x - from[0]) * dz - (w.queue.z - from[2]) * dx) / length
      if (along > -4 && along < 12 && side < 6.5) w.z = w.queue.z = -400
    }
  }

  startPanic(instant = false) {
    this.panic = true
    if (instant) for (const w of this.walkers) Object.assign(w, w.queue)
  }

  update(dt: number, time: number, player: THREE.Vector3) {
    this.walkers.forEach((w, i) => {
      let speed = w.speed
      let bounce = 0
      if (this.panic) {
        const dx = w.queue.x - w.x
        const dz = w.queue.z - w.z
        const d = Math.hypot(dx, dz)
        speed = d > 0.6 ? 7 + (i % 5) * 0.6 : 0
        if (speed) {
          w.x += (dx / d) * speed * dt
          w.z += (dz / d) * speed * dt
          w.yaw = Math.atan2(dx, dz)
        } else {
          w.yaw = Math.PI
          bounce = Math.abs(Math.sin(time * 7 + i)) * 0.16
        }
      } else {
        // Abre caminho para o jogador.
        const near = Math.hypot(w.x - player.x, w.z - player.z) < 1.4
        if (near) speed = 0
        w.at += speed * w.dir * dt
        this.place(w)
      }
      const swing = speed ? Math.sin(time * (4 + speed) + i) : 0
      q.setFromAxisAngle(UP, w.yaw)
      s.setScalar((0.95 + (i % 7) * 0.025) * grown(w.x, w.z))
      p.set(w.x, 0.11 + bounce + Math.abs(swing) * 0.04, w.z)
      m.compose(p, q, s)
      this.bodies.setMatrixAt(i, m)
      this.heads.setMatrixAt(i, m)
      for (const side of [0, 1]) {
        lean.setFromAxisAngle(X_AXIS, swing * (side ? -0.6 : 0.6))
        const off = side ? 0.15 : -0.15
        p.set(w.x + Math.cos(w.yaw) * off * s.x, 0.11 + bounce + 0.53 * s.x, w.z - Math.sin(w.yaw) * off)
        m.compose(p, lean.premultiply(q), s)
        this.legs.setMatrixAt(i * 2 + side, m)
      }
    })
    for (const mesh of [this.bodies, this.heads, this.legs]) mesh.instanceMatrix.needsUpdate = true
  }

  private place(w: Walker) {
    const [x0, x1, z0, z1] = w.rect
    const a = x1 - x0
    const b = z1 - z0
    const total = 2 * (a + b)
    const t = ((w.at % total) + total) % total
    const flip = w.dir < 0 ? Math.PI : 0
    if (t < a) [w.x, w.z, w.yaw] = [x0 + t, z0, Math.PI / 2 + flip]
    else if (t < a + b) [w.x, w.z, w.yaw] = [x1, z0 + t - a, flip]
    else if (t < 2 * a + b) [w.x, w.z, w.yaw] = [x1 - (t - a - b), z1, -Math.PI / 2 + flip]
    else [w.x, w.z, w.yaw] = [x0, z1 - (t - 2 * a - b), Math.PI + flip]
  }
}

interface Car {
  axis: 'x' | 'z'
  lane: number
  dir: 1 | -1
  at: number
  speed: number
  top: number
}

const SPAN = 366
const PAINTS = ['#ffffff', '#1d1830', '#d3322f', '#3f6fd8', '#ffcb2e', '#c9ccd6', '#5fb053', '#ff9d3c']

/** Trânsito com semáforo. Os carros param para o jogador e travam no estouro. */
export class Traffic {
  readonly group = new THREE.Group()
  private cars: Car[] = []
  private bodies: THREE.InstancedMesh
  private trims: THREE.InstancedMesh
  private lights: THREE.InstancedMesh
  private jammed = false

  constructor() {
    const lane = (axis: Car['axis'], at: number, dir: Car['dir'], count: number, top: number) => {
      for (let i = 0; i < count; i++) this.cars.push({ axis, lane: at, dir, at: (i * SPAN) / count - SPAN / 2 + at * 1.7, speed: top, top })
    }
    // Mão direita, como no Brasil.
    for (const [l, d] of [[4.4, 1], [8.8, 1], [-4.4, -1], [-8.8, -1]] as [number, 1 | -1][]) lane('x', l, d, 6, l % 2 ? 12 : 10)
    for (const z of [-90, 90]) for (const d of [1, -1] as const) lane('x', z + d * 3, d, 3, 9)
    for (const x of ROADS.vertical) for (const d of [1, -1] as const) lane('z', x - d * 3, d, 2, 9)
    const n = this.cars.length
    const body = new Builder().box(1.9, 0.62, 4.1, '#ffffff', 0, 0.36).box(1.6, 0.16, 2.1, '#ffffff', 0, 1.46, -0.15).geometry()
    const trim = new Builder().box(1.64, 0.5, 2.2, '#2a3346', 0, 0.97, -0.15).box(1.96, 0.2, 4.2, '#33303f', 0, 0.26)
    for (const x of [-0.85, 0.85]) for (const z of [-1.25, 1.25]) trim.cyl(0.36, 0.36, 0.3, '#15121d', x + 0.15, 0.21, z, 10, { rz: Math.PI / 2 })
    const lamp = new Builder()
    for (const x of [-0.62, 0.62]) lamp.box(0.42, 0.2, 0.08, '#fff4c9', x, 0.62, 2.06).box(0.42, 0.2, 0.08, '#ff3b30', x, 0.62, -2.06)
    this.bodies = new THREE.InstancedMesh(body, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.15 }), n)
    this.trims = new THREE.InstancedMesh(trim.geometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4 }), n)
    this.lights = new THREE.InstancedMesh(lamp.geometry(), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), n)
    this.cars.forEach((_, i) => this.bodies.setColorAt(i, new THREE.Color(PAINTS[(i * 5) % PAINTS.length])))
    this.bodies.castShadow = true
    for (const mesh of [this.bodies, this.trims, this.lights]) {
      mesh.frustumCulled = false
      this.group.add(mesh)
    }
  }

  jam() {
    this.jammed = true
  }

  /** Devolve o carro que encostou no jogador, para dar um empurrãozinho. */
  update(dt: number, time: number, player: THREE.Vector3): { dx: number; dz: number } | null {
    let bump: { dx: number; dz: number } | null = null
    const phase = time % 20
    const green = { x: phase < 9, z: phase > 10.5 && phase < 18.5 }
    const crossings = { x: ROADS.vertical, z: ROADS.horizontal }
    this.cars.forEach((c, i) => {
      let want = this.jammed ? 0 : c.top
      const along = c.axis === 'x' ? player.x : player.z
      const across = c.axis === 'x' ? player.z : player.x
      const ahead = (along - c.at) * c.dir
      if (Math.abs(across - c.lane) < 1.9 && ahead > 0 && ahead < 11 && player.y < 1.5) want = Math.min(want, Math.max(0, (ahead - 4.2) * 1.6))
      if (!green[c.axis]) {
        for (const cross of crossings[c.axis]) {
          const half = c.axis === 'z' && cross === 0 ? 13 : 7.5
          const line = (cross - c.at) * c.dir - half - 2.4
          if (line > -0.5 && line < 13) want = Math.min(want, Math.max(0, line * 1.3))
        }
      }
      for (const o of this.cars) {
        if (o === c || o.axis !== c.axis || o.lane !== c.lane) continue
        const gap = (o.at - c.at) * c.dir
        if (gap > 0 && gap < 12) want = Math.min(want, Math.max(0, (gap - 6) * 1.6))
      }
      c.speed += Math.max(-26 * dt, Math.min(7 * dt, want - c.speed))
      c.at += c.speed * c.dir * dt
      if (Math.abs(c.at) > SPAN / 2) c.at = -Math.sign(c.at) * (SPAN / 2)
      const x = c.axis === 'x' ? c.at : c.lane
      const z = c.axis === 'x' ? c.lane : c.at - 16
      const size = grown(x, z)
      if (player.y < 1.4 && size > 0.6) {
        const dx = player.x - x
        const dz = player.z - z
        const [hx, hz] = c.axis === 'x' ? [2.5, 1.4] : [1.4, 2.5]
        if (Math.abs(dx) < hx && Math.abs(dz) < hz) {
          const [ox, oz] = [hx - Math.abs(dx), hz - Math.abs(dz)]
          bump = ox < oz ? { dx: Math.sign(dx) * ox, dz: 0 } : { dx: 0, dz: Math.sign(dz) * oz }
        }
      }
      q.setFromAxisAngle(UP, c.axis === 'x' ? (c.dir * Math.PI) / 2 : c.dir > 0 ? 0 : Math.PI)
      m.compose(p.set(x, 0, z), q, s.setScalar(size))
      this.bodies.setMatrixAt(i, m)
      this.trims.setMatrixAt(i, m)
      this.lights.setMatrixAt(i, m)
    })
    for (const mesh of [this.bodies, this.trims, this.lights]) mesh.instanceMatrix.needsUpdate = true
    return bump
  }
}

const MAX = 260

/** Cédulas, confete e poeira. */
export class Particles {
  readonly mesh: THREE.InstancedMesh
  private pool = Array.from({ length: MAX }, () => ({ life: 0, max: 1, size: 1, gravity: 9, pos: new THREE.Vector3(), vel: new THREE.Vector3() }))
  private next = 0
  private busy = true

  constructor() {
    this.mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.05, 0.22), new THREE.MeshLambertMaterial({ color: '#fff' }), MAX)
    this.mesh.frustumCulled = false
    for (let i = 0; i < MAX; i++) this.mesh.setColorAt(i, new THREE.Color('#fff'))
  }

  emit(at: THREE.Vector3, count: number, colors: string[], { up = 6, spread = 4, size = 1, life = 1.4, gravity = 9 } = {}) {
    for (let i = 0; i < count; i++) {
      const index = this.next
      const one = this.pool[index]
      this.next = (this.next + 1) % MAX
      one.life = one.max = life * (0.7 + Math.random() * 0.6)
      one.size = size
      one.gravity = gravity
      one.pos.copy(at)
      one.vel.set((Math.random() - 0.5) * spread, up * (0.5 + Math.random() * 0.7), (Math.random() - 0.5) * spread)
      this.mesh.setColorAt(index, new THREE.Color(colors[Math.floor(Math.random() * colors.length)]))
    }
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true
    this.busy = true
  }

  update(dt: number) {
    if (!this.busy) return
    this.busy = false
    this.pool.forEach((o, i) => {
      if (o.life > 0) {
        this.busy = true
        o.life -= dt
        o.vel.y -= o.gravity * dt
        o.pos.addScaledVector(o.vel, dt)
        if (o.pos.y < 0.15) {
          o.pos.y = 0.15
          o.vel.multiplyScalar(0.5)
        }
      }
      q.setFromEuler(new THREE.Euler(o.life * 7 + i, i, o.life * 5))
      m.compose(o.pos, q, s.setScalar(Math.max(0, Math.min(1, (o.life / o.max) * 3)) * o.size))
      this.mesh.setMatrixAt(i, m)
    })
    this.mesh.instanceMatrix.needsUpdate = true
  }
}
