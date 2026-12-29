import * as THREE from 'three'
import { LOT_TEXT } from '../../data/blow'
import type { Blow, BlowEvent, Hole, LotState, Threat } from '../../engine/blow/blow'
import { BLOW, LOTS, ROUNDS, type BlowEndingId, type LotKind } from '../../engine/blow/config'
import { money } from '../../engine/format'
import { Bubble } from '../bubble'
import { Builder, random } from '../builder'
import { animate, createPuppet } from '../characters'
import { Controls } from '../controls'
import { grown, growing, growingShadow, groundOf } from '../field'
import { Particles } from '../life'
import { Sky } from '../sky'
import { studs } from '../textures'
import { Viewport } from '../viewport'
import { createBell, createBuilding, createThreat, type Building } from './models'

/** Cada rodada abre um anel de chão com cor própria. */
const RINGS = ['#86d67c', '#f3cf92', '#a5d6ef', '#dcb2e8', '#f5aea6', '#ece3b4']
const PADS: Record<LotKind, string> = { gpu: '#76ff8a', produto: '#ffcf1f', assessoria: '#b69cff', circular: '#ff9d3c', ipo: '#ffffff' }
const MAX_COINS = 160
const UP = new THREE.Vector3(0, 1, 0)
const HEIGHT = 0.74

interface LotView {
  lot: LotState
  root: THREE.Group
  fill: THREE.Mesh
  label: THREE.Sprite
  building: Building
  pop: number
}

/** Texto que sobe de um ponto do chão. A interface desenha. */
export interface Floater {
  x: number
  z: number
  text: string
  color: string
  age: number
}

function lotLabel(lot: LotState) {
  const c = document.createElement('canvas')
  c.width = 440
  c.height = 150
  const g = c.getContext('2d')!
  g.fillStyle = 'rgba(29,24,48,.86)'
  g.beginPath()
  g.roundRect(0, 0, 440, 150, 28)
  g.fill()
  g.textAlign = 'center'
  g.fillStyle = PADS[lot.kind]
  g.font = '46px "Lilita One"'
  g.fillText(LOT_TEXT[lot.kind].name, 220, 60)
  g.fillStyle = '#fff'
  g.font = '40px "Lilita One"'
  g.fillText(lot.cost ? money(lot.cost) : 'Pare aqui para sair', 220, 116)
  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthWrite: false, depthTest: false, fog: false }))
  s.scale.set(7, 2.4, 1)
  s.position.y = 4
  s.renderOrder = 4
  return s
}

const flat = (geometry: THREE.BufferGeometry, color: string, opacity = 1) =>
  new THREE.Mesh(geometry.rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }))

/** Desenha o jogo "Sopra!". Quem manda nas regras é o motor (`Blow`). */
export class BlowWorld {
  readonly controls: Controls
  readonly floaters: Floater[] = []
  /** Antes de começar, a bolha só respira. */
  waiting = true
  breath = false

  private game: Blow
  private viewport: Viewport
  private sky: Sky
  private bubble = new Bubble({ x: 0, z: 0, r: ROUNDS[0].radius, h: ROUNDS[0].radius * HEIGHT }, true)
  private player = createPuppet('sammy')
  private particles = new Particles()
  private coins: THREE.InstancedMesh
  private lots: LotView[]
  private bell = createBell()
  private beam: THREE.Mesh
  private puff: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>
  private puffAge = 9
  private threats = new Map<number, { body: THREE.Group; shadow: THREE.Mesh }>()
  private holes = new Map<number, THREE.Group>()
  private patches: { angle: number; body: THREE.Mesh }[] = []
  private shots: { body: THREE.Mesh; age: number }[] = []
  private time = 0
  private shake = 0
  private camera = new THREE.Vector3(0, 26, 34)
  private look = new THREE.Vector3()
  private ending: BlowEndingId | null = null
  private endAge = 0
  private off: () => void
  private pos = new THREE.Vector3()

  static async create(canvas: HTMLCanvasElement, game: Blow) {
    await document.fonts.load('48px "Lilita One"').catch(() => null)
    return new BlowWorld(canvas, game)
  }

  private constructor(canvas: HTMLCanvasElement, game: Blow) {
    this.game = game
    this.viewport = new Viewport(canvas, 46)
    const { scene, renderer, small } = this.viewport
    this.controls = new Controls(canvas)
    this.sky = new Sky(scene, renderer, small ? 1024 : 2048)
    this.sky.fog.near = 90
    this.sky.fog.far = 420

    const map = studs()
    const flatGround = (geometry: THREE.BufferGeometry, color: string, y: number) => {
      const g = geometry.rotateX(-Math.PI / 2)
      const p = g.getAttribute('position')
      const uv = g.getAttribute('uv')
      for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 4, p.getZ(i) / 4)
      const mesh = new THREE.Mesh(g, groundOf(new THREE.MeshLambertMaterial({ color, map })))
      mesh.position.y = y
      mesh.receiveShadow = true
      scene.add(mesh)
    }
    let from = 0
    ROUNDS.forEach((r, i) => {
      const to = i === ROUNDS.length - 1 ? 700 : r.radius
      flatGround(i ? new THREE.RingGeometry(from, to, 96) : new THREE.CircleGeometry(to, 96), RINGS[i], 0)
      from = to
    })
    this.plantProps(small ? 150 : 260)

    const coin = new Builder().cyl(0.62, 0.62, 0.18, '#ffcf1f', 0, -0.09, 0, 16, { rx: Math.PI / 2 }).box(0.16, 0.6, 0.24, '#fff3b0', 0, -0.3).geometry()
    this.coins = new THREE.InstancedMesh(coin, new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.5, roughness: 0.3, emissive: '#8a6200', emissiveIntensity: 0.8 }), MAX_COINS)
    this.coins.frustumCulled = false
    this.coins.castShadow = true

    this.lots = game.lots.map((lot) => {
      const root = new THREE.Group()
      root.position.set(lot.x, 0.06, lot.z)
      const pad = flat(new THREE.RingGeometry(BLOW.lotReach - 0.35, BLOW.lotReach, 40), '#1d1830', 0.85)
      const base = flat(new THREE.CircleGeometry(BLOW.lotReach - 0.35, 40), '#ffffff', 0.55)
      const fill = flat(new THREE.CircleGeometry(BLOW.lotReach - 0.35, 40), PADS[lot.kind], 0.95)
      fill.position.y = 0.03
      fill.scale.setScalar(0.001)
      const label = lotLabel(lot)
      const building = createBuilding(lot.kind)
      building.root.visible = lot.kind === 'ipo'
      if (lot.kind === 'ipo') building.root.position.z = 4.5
      root.add(base, pad, fill, label, building.root)
      scene.add(root)
      return { lot, root, fill, label, building, pop: lot.kind === 'ipo' ? 1 : 0 }
    })

    this.beam = new THREE.Mesh(
      new THREE.CylinderGeometry(3, 3, 60, 28, 1, true).translate(0, 30, 0),
      new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
        vertexShader: 'varying float h; void main(){ h = position.y / 60.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: 'varying float h; void main(){ gl_FragColor = vec4(vec3(1., .78, .18) * pow(1. - h, 2.) * .6, 1.); }',
      }),
    )
    this.puff = flat(new THREE.RingGeometry(0.82, 1, 48), '#ffffff', 0) as typeof this.puff
    this.puff.position.y = 0.5
    scene.add(this.bubble.group, this.player.root, this.particles.mesh, this.coins, this.bell.root, this.beam, this.puff)
    this.off = game.on((e) => this.onGame(e))
    this.sky.jump(0)
    this.viewport.start(this.sky.sun, (dt) => this.update(dt))
  }

  get paused() {
    return this.viewport.paused
  }
  set paused(value: boolean) {
    this.viewport.paused = value
  }

  dispose() {
    this.off()
    this.controls.dispose()
    this.viewport.dispose()
  }

  /** Posição na tela, de 0 a 1, para setas e textos. */
  screen(x: number, z: number, y = 1) {
    const v = new THREE.Vector3(x, y, z)
    const behind = v.clone().applyMatrix4(this.viewport.camera.matrixWorldInverse).z > 0
    v.project(this.viewport.camera)
    return { x: (behind ? -v.x : v.x) / 2 + 0.5, y: 0.5 - (behind ? -v.y : v.y) / 2, behind }
  }

  photo() {
    return this.viewport.photo(1200, 760, () => this.frameEnding(6))
  }

  /** Enfeites baixos, para nunca esconder quem joga. */
  private plantProps(count: number) {
    const rng = random(31)
    const spots: [number, number][] = []
    while (spots.length < count) {
      const a = rng() * Math.PI * 2
      const r = Math.sqrt(rng()) * (ROUNDS.at(-1)!.radius - 5)
      const [x, z] = [Math.cos(a) * r, Math.sin(a) * r]
      if (r > 8 && LOTS.every((l) => Math.hypot(l.x - x, l.z - z) > (l.kind === 'ipo' ? 13 : 8))) spots.push([x, z])
    }
    const tree = new Builder().cyl(0.16, 0.22, 1.2, '#7a5233', 0, 0, 0, 6).ball(1, '#fff', 0, 1.9).ball(0.7, '#fff', 0.6, 1.5, 0.2).geometry()
    const house = new Builder().box(2, 2.2, 2, '#fff').box(2.3, 0.3, 2.3, '#4b4760', 0, 2.2).box(0.5, 0.5, 0.1, '#8fd0f5', -0.5, 1.1, 1).box(0.5, 0.5, 0.1, '#8fd0f5', 0.5, 1.1, 1).box(0.5, 0.9, 0.1, '#7a5233', 0, 0, 1).geometry()
    const router = new Builder().box(1.2, 1.5, 0.8, '#2b2740').box(0.8, 0.1, 0.05, '#fff', 0, 1.1, 0.41).box(0.8, 0.1, 0.05, '#fff', 0, 0.8, 0.41).box(0.06, 0.9, 0.06, '#2b2740', 0.4, 1.5).geometry()
    const tints = [['#ff8fc0', '#ffd23f', '#6fce74', '#b48cf0'], ['#ffd9a0', '#ffb0a0', '#bfe3ff', '#fff3c4'], ['#ffffff']]
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    ;[tree, house, router].forEach((geometry, k) => {
      const list = spots.filter((_, i) => (i % 5 < 3 ? 0 : i % 5 === 3 ? 1 : 2) === k)
      const mesh = new THREE.InstancedMesh(geometry, growing(new THREE.MeshLambertMaterial({ vertexColors: true }), 'instanced'), list.length)
      list.forEach(([x, z], i) => {
        q.setFromAxisAngle(UP, k === 1 ? 0 : i * 1.9)
        mesh.setMatrixAt(i, m.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3().setScalar(0.9 + (i % 4) * 0.14)))
        mesh.setColorAt(i, new THREE.Color(tints[k][i % tints[k].length]))
      })
      mesh.castShadow = true
      mesh.customDepthMaterial = growingShadow('instanced')
      mesh.frustumCulled = false
      this.viewport.scene.add(mesh)
    })
  }

  // --- quadro a quadro ---

  private update(dt: number) {
    const g = this.game
    this.time += dt
    const input = this.controls.read()
    const { move } = this.controls
    if (!this.waiting) g.tick(dt, { x: move.x, z: -move.y, breath: input.jump || this.breath })
    this.breath = false

    const p = g.player
    this.pos.set(p.x, 0.05, p.z)
    const { root } = this.player
    root.position.copy(this.pos)
    root.rotation.y = p.yaw
    root.scale.setScalar(1.75)
    if (!this.ending) animate(this.player, p.stun ? 'panico' : p.speed > 1 ? 'andando' : 'parado', this.time, p.speed)

    this.bubble.grow({ x: 0, z: 0, r: g.radius, h: g.radius * HEIGHT }, true)
    if (!this.bubble.popped) this.bubble.contain(this.pos.clone(), dt)
    this.bubble.update(dt, this.ending === 'pousou' ? 0 : 100 - (g.film / Math.max(1, g.maxFilm)) * 100, this.sky.night, this.pos)
    this.sky.update(dt, this.ending ? (this.ending === 'estourou' || this.ending === 'trilhao' ? 2.4 : 0.6) : Math.min(1.6, g.round * 0.28), this.pos, this.viewport.camera.position)
    this.particles.update(dt)
    this.drawCoins()
    this.drawLots(dt)
    this.drawThreats()
    this.drawHoles()
    this.drawExtras(dt)
    if (this.ending) this.frameEnding((this.endAge += dt))
    else this.follow(dt)
  }

  private drawCoins() {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion().setFromAxisAngle(UP, this.time * 2.6)
    const { coins } = this.game
    this.coins.count = Math.min(MAX_COINS, coins.length)
    for (let i = 0; i < this.coins.count; i++) {
      const c = coins[i]
      const s = Math.min(1, c.age * 5) * grown(c.x, c.z)
      this.coins.setMatrixAt(i, m.compose(new THREE.Vector3(c.x, 1 + Math.sin(this.time * 3 + c.id) * 0.14 + Math.max(0, 0.35 - c.age) * 7, c.z), q, new THREE.Vector3(s, s, s)))
    }
    this.coins.instanceMatrix.needsUpdate = true
  }

  private drawLots(dt: number) {
    const p = this.game.player
    for (const v of this.lots) {
      const scale = grown(v.lot.x, v.lot.z)
      v.root.visible = scale > 0.02
      if (!v.root.visible) continue
      v.root.scale.setScalar(scale)
      const share = v.lot.kind === 'ipo' ? this.game.exit : v.lot.built ? 0 : v.lot.paid / v.lot.cost
      v.fill.scale.setScalar(Math.max(0.001, Math.sqrt(share)))
      v.label.visible = !this.ending && !v.lot.built && Math.hypot(p.x - v.lot.x, p.z - v.lot.z) < 26
      const { root, spin } = v.building
      root.visible = v.lot.built || v.lot.kind === 'ipo'
      if (v.lot.built) v.pop = Math.min(1, v.pop + dt * 1.8)
      // Mola: passa do tamanho e volta.
      if (v.lot.kind !== 'ipo') root.scale.setScalar(Math.max(0.001, 1 + Math.sin(v.pop * 11) * Math.exp(-v.pop * 5) - Math.exp(-v.pop * 9)))
      if (spin) spin.rotation.y = this.time * (v.lot.kind === 'gpu' ? 12 : v.lot.kind === 'ipo' ? 20 : 1.4)
    }
    const { ready } = this.game
    this.beam.visible = ready && !this.ending
    this.bell.bell.rotation.x = ready ? Math.sin(this.time * 9) * 0.35 : 0
    this.bell.root.scale.setScalar(1 + this.game.bell * 0.12)
  }

  private drawThreats() {
    const seen = new Set<number>()
    for (const t of this.game.threats) {
      seen.add(t.id)
      let v = this.threats.get(t.id)
      if (!v) {
        const shadow = flat(new THREE.CircleGeometry(t.kind === 'juros' ? BLOW.anvilReach : 1.5, 28), t.kind === 'juros' ? '#d3122f' : '#1d1830', 0.35)
        v = { body: createThreat(t.kind), shadow }
        this.threats.set(t.id, v)
        this.viewport.scene.add(v.body, shadow)
      }
      this.placeThreat(t, v)
    }
    for (const [id, v] of this.threats) {
      if (seen.has(id)) continue
      this.remove(v.body, v.shadow)
      this.threats.delete(id)
    }
  }

  private placeThreat(t: Threat, { body, shadow }: { body: THREE.Group; shadow: THREE.Mesh }) {
    shadow.position.set(t.x, 0.09, t.z)
    if (t.kind === 'agulha') {
      const k = t.left / t.total
      body.position.set(t.x, 2.2 + k * k * 22, t.z)
      const aim = this.game.rim(t.angle, 4)
      body.lookAt(aim.x, 1.4, aim.z)
      body.rotateZ(this.time * 8)
      body.scale.setScalar(1.3)
    } else if (t.kind === 'baleia') {
      body.position.set(t.x, 2.6 + Math.sin(this.time * 3) * 0.4, t.z)
      body.rotation.set(Math.sin(this.time * 4) * 0.08, t.angle, 0)
    } else if (t.kind === 'conta') {
      body.position.set(t.x, Math.abs(Math.sin(this.time * 11)) * 0.5, t.z)
      body.rotation.set(0, t.angle, Math.sin(this.time * 11) * 0.14)
    } else {
      const k = t.left / t.total
      body.position.set(t.x, 0.1 + k * k * 34, t.z)
      ;(shadow.material as THREE.MeshBasicMaterial).opacity = 0.75 - k * 0.45
    }
  }

  private drawHoles() {
    const seen = new Set<number>()
    for (const h of this.game.holes) {
      seen.add(h.id)
      let body = this.holes.get(h.id)
      if (!body) {
        body = this.createHole()
        this.holes.set(h.id, body)
      }
      this.placeHole(h, body)
    }
    for (const [id, body] of this.holes) {
      if (seen.has(id)) continue
      this.remove(body)
      this.holes.delete(id)
    }
    for (const { angle, body } of this.patches) this.onRim(body, angle, 2)
  }

  private createHole() {
    const root = new THREE.Group()
    const dark = new THREE.Mesh(new THREE.CircleGeometry(1.5, 9), new THREE.MeshBasicMaterial({ color: '#2a0716', side: THREE.DoubleSide }))
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.5, 2, 9), new THREE.MeshBasicMaterial({ color: '#ff2d55', side: THREE.DoubleSide }))
    const progress = flat(new THREE.CircleGeometry(BLOW.patchReach, 40), '#ff2d55', 0.28)
    progress.name = 'area'
    root.add(dark, ring, progress)
    this.viewport.scene.add(root)
    return root
  }

  /** Encosta na película, virado para o centro. */
  private onRim(body: THREE.Object3D, angle: number, y: number) {
    const { x, z } = this.game.rim(angle, 0.4)
    body.position.set(x, y, z)
    body.rotation.set(0, Math.atan2(-x, -z), 0)
  }

  private placeHole(h: Hole, body: THREE.Group) {
    this.onRim(body, h.angle, 2.4)
    const [dark, ring, area] = body.children as THREE.Mesh[]
    const s = 1 - h.patch * 0.75 + Math.sin(this.time * 10) * 0.06
    dark.scale.setScalar(s)
    ring.scale.setScalar(s)
    area.position.y = -2.3
    ;(area.material as THREE.MeshBasicMaterial).opacity = 0.2 + h.patch * 0.4
    if (Math.random() < 0.35) this.particles.emit(body.position, 1, ['#ffffff', '#ffc4de'], { up: 1, spread: 9, size: 0.6, life: 0.6, gravity: 0 })
  }

  private drawExtras(dt: number) {
    this.puffAge += dt
    const t = Math.min(1, this.puffAge / 0.35)
    this.puff.visible = t < 1
    this.puff.scale.setScalar(1 + t * BLOW.breath)
    this.puff.material.opacity = (1 - t) * 0.85
    for (const f of this.floaters) f.age += dt
    while (this.floaters.length && (this.floaters[0].age > 1.1 || this.floaters.length > 24)) this.floaters.shift()
    this.shots = this.shots.filter((s) => {
      s.age += dt
      ;(s.body.material as THREE.MeshBasicMaterial).opacity = 1 - s.age / 0.25
      if (s.age < 0.25) return true
      this.remove(s.body)
      return false
    })
  }

  private remove(...objects: THREE.Object3D[]) {
    for (const o of objects) {
      this.viewport.scene.remove(o)
      o.traverse((c) => c instanceof THREE.Mesh && c.geometry.dispose())
    }
  }

  private follow(dt: number) {
    const { camera } = this.viewport
    const g = this.game
    const tall = Math.max(1, Math.min(1.7, 1.2 / camera.aspect))
    const zoom = (this.waiting ? 1.35 : 1 + g.round * 0.07) * tall
    const goal = new THREE.Vector3(g.player.x, 25 * zoom, g.player.z + 21 * zoom)
    if (this.waiting) goal.x += Math.sin(this.time * 0.4) * 8
    this.camera.lerp(goal, 1 - Math.exp(-6 * dt))
    this.look.lerp(new THREE.Vector3(g.player.x, 0, g.player.z - 2.5 * zoom), 1 - Math.exp(-8 * dt))
    camera.position.copy(this.camera)
    if (this.shake > 0) {
      this.shake = Math.max(0, this.shake - dt * 1.4)
      camera.position.x += (Math.random() - 0.5) * this.shake * this.shake * 3
      camera.position.y += (Math.random() - 0.5) * this.shake * this.shake * 3
    }
    camera.lookAt(this.look)
    camera.updateMatrixWorld()
  }

  /** Cena final: afasta até caber a bolha, ou o que sobrou dela. */
  private frameEnding(age: number) {
    const { camera } = this.viewport
    const { root } = this.player
    const calm = this.ending === 'pousou' || this.ending === 'ipo'
    const k = 1 - Math.exp(-age * 0.9)
    // Na saída, quem joga já passou pelo portal.
    if (this.ending === 'ipo') root.position.z = this.pos.z + 9
    const { x, z } = root.position
    const far = (calm ? 17 : 13) * Math.max(1, 1 / camera.aspect)
    const goal = new THREE.Vector3(x + 4, calm ? 4 : 5.4, z + far)
    camera.position.lerpVectors(this.camera, goal, k)
    camera.lookAt(new THREE.Vector3(x, calm ? 5 : 3.4, z))
    root.rotation.y = 0.2
    animate(this.player, this.ending === 'estourou' || this.ending === 'trilhao' ? 'panico' : 'festa', this.time)
  }

  private onGame(e: BlowEvent) {
    const at = (x: number, z: number, y = 1.2) => new THREE.Vector3(x, y, z)
    const say = (x: number, z: number, text: string, color: string) => this.floaters.push({ x, z, text, color, age: 0 })
    switch (e.type) {
      case 'coin':
        this.particles.emit(at(e.x, e.z), 3, ['#ffcf1f', '#fff3b0'], { up: 5, spread: 4, size: 0.7, life: 0.5 })
        if (!e.combo || e.combo % 5 === 0) say(e.x, e.z, e.combo ? `${e.combo} seguidas!` : `+${money(e.value)}`, '#ffe27a')
        break
      case 'built': {
        const lot = this.game.lots.find((l) => l.id === e.lot)!
        this.particles.emit(at(lot.x, lot.z, 2), 40, [PADS[e.kind], '#ffffff', '#ffcb2e'], { up: 11, spread: 12, size: 1.6 })
        this.shake = 0.4
        break
      }
      case 'round':
        this.bubble.grow({ x: 0, z: 0, r: this.game.radius, h: this.game.radius * HEIGHT })
        this.particles.emit(at(0, 0, 4), 60, ['#ff5fa2', '#ffcb2e', '#ffffff', '#7fe0dc'], { up: 15, spread: 20, size: 2 })
        this.shake = 0.8
        break
      case 'hole':
        this.shake = 0.8
        this.particles.emit(at(e.x, e.z, 2.4), 20, ['#ff5fa2', '#ffc4de'], { up: 6, spread: 10, size: 1.6 })
        break
      case 'patched': {
        const body = new Builder().box(3, 1, 0.14, '#ffd9b8', 0, -0.5, 0, { rz: 0.5 }).box(3, 1, 0.14, '#ffd9b8', 0, -0.5, 0.05, { rz: -0.5 }).box(0.9, 0.9, 0.1, '#ffffff', 0, -0.45, 0.12).mesh()
        this.viewport.scene.add(body)
        this.patches.push({ angle: Math.atan2(e.z, e.x), body })
        if (this.patches.length > 16) this.remove(this.patches.shift()!.body)
        this.particles.emit(at(e.x, e.z, 2.4), 16, ['#ffffff', '#ffd9b8', '#7be076'], { up: 6, spread: 6, size: 1.2 })
        say(e.x, e.z, 'Remendado!', '#9dffb0')
        break
      }
      case 'breath':
        this.puffAge = 0
        this.puff.position.set(e.x, 0.5, e.z)
        this.particles.emit(at(e.x, e.z, 1.4), 14, ['#ffffff', '#d9f4ff'], { up: 2, spread: 26, size: 0.9, life: 0.4, gravity: 0 })
        break
      case 'repelled': {
        this.particles.emit(at(e.x, e.z, 2.4), 22, ['#ffffff', '#ffcb2e', '#c9ccd6'], { up: 9, spread: 11, size: 1.3 })
        if (e.by === 'torre') this.shoot(e.x, e.z)
        break
      }
      case 'robbed':
        this.shake = 0.9
        this.particles.emit(at(this.game.player.x, this.game.player.z), 26, ['#7be076', '#4fa84a'], { up: 9, spread: 12, size: 1.6 })
        if (e.amount > 0) say(this.game.player.x, this.game.player.z, `-${money(e.amount)}`, '#ff9d9d')
        break
      case 'over':
        this.ending = e.ending
        this.controls.release()
        if (e.ending === 'pousou') this.bubble.glaze()
        if (e.ending === 'estourou' || e.ending === 'trilhao') {
          this.shake = 1
          this.bubble.burst()
        }
        break
    }
  }

  /** Risco de luz da torre de assessoria até o alvo. */
  private shoot(x: number, z: number) {
    const tower = this.lots.filter((v) => v.lot.built && v.lot.kind === 'assessoria').sort((a, b) => Math.hypot(a.lot.x - x, a.lot.z - z) - Math.hypot(b.lot.x - x, b.lot.z - z))[0]
    if (!tower) return
    const from = new THREE.Vector3(tower.lot.x, 5, tower.lot.z)
    const to = new THREE.Vector3(x, 3, z)
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, from.distanceTo(to), 6).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff9ad0', transparent: true }))
    body.position.lerpVectors(from, to, 0.5)
    body.lookAt(to)
    this.viewport.scene.add(body)
    this.shots.push({ body, age: 0 })
  }
}
