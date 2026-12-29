import * as THREE from 'three'
import type { CharacterId } from '../data/characters'
import { CHARACTERS } from '../data/characters'
import { PLACES } from '../data/story/world'
import { sfx } from '../engine/audio'
import type { Story } from '../engine/story/story'
import type { NpcId, PlaceId, StoryEndingId, StoryEvent, TalkId } from '../engine/story/types'
import { SkyBubble } from './bubble'
import { Builder, materials } from './builder'
import { animate, createPuppet, type Pose, type Puppet } from './characters'
import { City } from './city'
import { Controls } from './controls'
import { createHelicopter, lemonadeSign, type Helicopter } from './landmarks'
import { Crowd, Particles, Traffic } from './life'
import { BOUNDS, LANDMARKS, LEMONS, NPC_SPOTS, PIER, PLACE_SPOTS, SPAWN, talkSpot, type Spot } from './map'
import { Sky } from './sky'
import { SHOTS } from './stage'

const NPC_IDS = Object.keys(NPC_SPOTS) as NpcId[]
const PLACE_IDS = Object.keys(PLACE_SPOTS) as PlaceId[]
const REACH = 4
const SPEED = { walk: 6, run: 10.5, scooter: 18 }
const MONEY = ['#7be076', '#4fa84a', '#c9f0b8']

/** Lugares de quem só aparece durante uma conversa. */
const GUESTS: Partial<Record<TalkId, { who: NpcId; x: number; y: number; z: number; yaw: number }[]>> = {
  cida: [{ who: 'dante', x: -76.4, y: 0.11, z: 54.4, yaw: 0.9 }],
  iate: [
    { who: 'geronimo', x: 28.2, y: 1.85, z: 161.8, yaw: -0.6 },
    { who: 'favorino', x: 31, y: 1.85, z: 163.2, yaw: -0.9 },
    { who: 'masa', x: 30.2, y: 1.85, z: 166, yaw: -1.8 },
    { who: 'dante', x: 28, y: 1.85, z: 166.6, yaw: -2.4 },
  ],
}

interface Npc {
  id: NpcId
  puppet: Puppet
  spot: Spot
  marker: THREE.Sprite
  label: THREE.Sprite
}

/** O que a interface precisa saber a cada quadro (minimapa, bússola, aviso de ação). */
export interface View {
  x: number
  z: number
  yaw: number
  camYaw: number
  speed: number
  near: TalkId | null
  scooter: boolean
}

function labelSprite(text: string, color: string, height: number) {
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

function markerTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 96
  const g = c.getContext('2d')!
  g.fillStyle = '#1d1830'
  g.beginPath()
  g.arc(48, 48, 46, 0, 7)
  g.fill()
  g.fillStyle = '#ffcb2e'
  g.beginPath()
  g.arc(48, 48, 38, 0, 7)
  g.fill()
  g.fillStyle = '#1d1830'
  g.font = '64px "Lilita One"'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText('!', 48, 52)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

const damp = (from: number, to: number, rate: number, dt: number) => from + (to - from) * (1 - Math.exp(-rate * dt))
const turn = (from: number, to: number, rate: number, dt: number) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * (1 - Math.exp(-rate * dt))

/**
 * A cidade em 3D. Lê o estado da história e desenha; quando o jogador chega perto de
 * alguém, quem decide o que acontece é o motor (`Story`). Não conhece React.
 */
export class World {
  readonly view: View = { x: SPAWN.x, z: SPAWN.z, yaw: SPAWN.yaw!, camYaw: SPAWN.yaw!, speed: 0, near: null, scooter: false }
  readonly controls: Controls
  /** Alvo com feixe de luz: destino da mala ou lugar marcado no mapa. */
  target: TalkId | null = null
  /** Tela inicial: a câmera passeia sozinha. */
  attract = false
  paused = false

  private canvas: HTMLCanvasElement
  private story: Story
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(58, 1, 0.3, 1200)
  private city = new City()
  private sky: Sky
  private bubble = new SkyBubble(new THREE.Vector3(0, 46, -4))
  private crowd: Crowd
  private traffic = new Traffic()
  private particles = new Particles()
  private npcs = new Map<NpcId, Npc>()
  private placeMarkers = new Map<PlaceId, { marker: THREE.Sprite; label: THREE.Sprite }>()
  private player = createPuppet('voce')
  private scooter: THREE.Mesh
  private briefcase: THREE.Mesh
  private beam: THREE.Mesh
  private sticker: THREE.Mesh
  private lemons: THREE.InstancedMesh
  private heli: Helicopter
  private flyers: { heli: Helicopter; r: number; y: number; speed: number }[] = []

  private pos = new THREE.Vector3(SPAWN.x, 0.11, SPAWN.z)
  private speed = 0
  private fall = 0
  private camYaw = SPAWN.yaw!
  private camPitch = 0.1
  private camDist = 8
  private camPos = new THREE.Vector3()
  private camLook = new THREE.Vector3()
  private cutToCamera = true
  private freeLook = 0
  private shake = 0
  private time = 0
  private stepTimer = 0
  private frame = 0
  private last = 0
  private slow = 0
  private ending: StoryEndingId | null = null
  private oranges: THREE.Mesh | null = null
  private quality: number
  private cleanup: (() => void)[] = []

  /** Espera as fontes, porque as placas são desenhadas com elas. */
  static async create(canvas: HTMLCanvasElement, story: Story) {
    await Promise.all(['48px "Lilita One"', '48px "UnifrakturCook"'].map((f) => document.fonts.load(f).catch(() => null)))
    return new World(canvas, story)
  }

  private constructor(canvas: HTMLCanvasElement, story: Story) {
    this.canvas = canvas
    this.story = story
    const small = matchMedia('(pointer: coarse)').matches
    this.quality = Math.min(devicePixelRatio, small ? 1.75 : 2)
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: this.quality < 2, powerPreference: 'high-performance' })
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.12
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap
    this.controls = new Controls(canvas)
    this.sky = new Sky(this.scene, this.renderer, small ? 1024 : 2048)
    this.crowd = new Crowd(small ? 80 : 140)

    this.scooter = new Builder().box(0.34, 0.1, 1.3, '#3ddc84', 0, 0.12).box(0.08, 1.05, 0.08, '#d9dce6', 0, 0.2, 0.58, { rx: -0.1 }).box(0.7, 0.08, 0.08, '#1d1830', 0, 1.2, 0.5)
      .cyl(0.13, 0.13, 0.08, '#1d1830', 0.04, 0.09, 0.6, 12, { rz: Math.PI / 2 }).cyl(0.13, 0.13, 0.08, '#1d1830', 0.04, 0.09, -0.6, 12, { rz: Math.PI / 2 }).mesh()
    this.briefcase = new Builder().box(0.24, 0.62, 0.9, '#8a5a30', 0, -0.62).box(0.26, 0.08, 0.92, '#e0b451', 0, -0.36).box(0.08, 0.1, 0.26, '#3a2418', 0, 0).mesh()
    this.briefcase.position.y = -0.55
    this.player.arms[1].add(this.briefcase)
    this.player.root.add(this.scooter)
    this.beam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.7, 1.7, 90, 24, 1, true).translate(0, 45, 0),
      new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
        uniforms: { time: { value: 0 } },
        vertexShader: 'varying float h; void main(){ h = position.y / 90.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: 'varying float h; uniform float time; void main(){ float a = pow(1. - h, 2.) * (.42 + .12 * sin(h * 60. - time * 6.)); gl_FragColor = vec4(vec3(1., .78, .18) * a, a); }',
      }),
    )
    this.sticker = lemonadeSign(this.city.group)

    const lemon = new Builder().add(new THREE.SphereGeometry(0.42, 14, 10).scale(1.3, 1, 1), '#ffcf1f').ball(0.12, '#ffcf1f', 0.54, 0, 0).box(0.3, 0.05, 0.18, '#4fa32a', -0.55, 0.14, 0).geometry()
    this.lemons = new THREE.InstancedMesh(lemon, new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.6, roughness: 0.25, emissive: '#7a5600', emissiveIntensity: 0.7 }), LEMONS.length)
    this.lemons.frustumCulled = false

    this.heli = createHelicopter('#e8b83e', '#231c2b')
    this.heli.root.position.set(LANDMARKS.heliponto.x, 0.3, LANDMARKS.heliponto.z)
    this.heli.root.rotation.y = Math.PI * 0.8
    for (const [r, y, speed, c] of [[95, 74, 0.11, '#d3322f'], [150, 92, -0.08, '#ffffff'], [60, 110, 0.13, '#22335e']] as [number, number, number, string][]) {
      const heli = createHelicopter(c, '#c9ccd6')
      this.flyers.push({ heli, r, y, speed })
      this.scene.add(heli.root)
    }

    const bang = markerTexture()
    const addMarker = () => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bang, depthWrite: false, fog: false }))
      this.scene.add(s)
      return s
    }
    for (const id of NPC_IDS) {
      const puppet = createPuppet(id)
      const label = labelSprite(CHARACTERS[id].name, CHARACTERS[id].color, 0.42)
      this.scene.add(puppet.root, label)
      this.npcs.set(id, { id, puppet, spot: NPC_SPOTS[id], marker: addMarker(), label })
    }
    for (const id of PLACE_IDS) {
      const label = labelSprite(PLACES[id].name, '#ffffff', 0.42)
      this.scene.add(label)
      this.placeMarkers.set(id, { marker: addMarker(), label })
    }
    this.scene.add(this.city.group, this.bubble.group, this.crowd.group, this.traffic.group, this.particles.mesh, this.player.root, this.beam, this.lemons, this.heli.root)

    this.cleanup.push(story.on((e) => this.onStory(e)))
    const observer = new ResizeObserver(() => this.resize())
    observer.observe(canvas)
    this.cleanup.push(() => observer.disconnect())
    this.resize()
    this.player.root.rotation.y = SPAWN.yaw!
    this.sky.jump(0)
    if (story.getSnapshot().phase === 'estouro') this.startCrash(true)
    this.last = performance.now()
    this.loop(this.last)
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    for (const fn of this.cleanup) fn()
    this.controls.dispose()
    this.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh || o instanceof THREE.Sprite)) return
      if (o instanceof THREE.Mesh) o.geometry.dispose()
      for (const m of [o.material].flat() as THREE.Material[]) {
        if (m === materials.toy || m === materials.glow) continue
        ;(m as THREE.MeshBasicMaterial).map?.dispose()
        m.dispose()
      }
    })
    this.renderer.dispose()
  }

  teleport(x: number, z: number) {
    this.pos.set(x, 0.11, z)
    this.cutToCamera = true
  }

  toggleScooter() {
    this.view.scooter = !this.view.scooter
    sfx.whoosh()
    this.particles.emit(this.pos, 8, ['#fff', '#e6e0d2'], { up: 2, size: 0.7, life: 0.6 })
  }

  interact() {
    if (this.view.near) this.story.interact(this.view.near)
  }

  /** Novidade mais perto do jogador, para a interface sugerir. */
  nearestNews(): TalkId | null {
    const crashed = this.story.getSnapshot().phase !== 'livre'
    const distance = (id: TalkId) => {
      const spot = talkSpot(id, crashed)
      return Math.hypot(spot.x - this.pos.x, spot.z - this.pos.z)
    }
    return [...NPC_IDS, ...PLACE_IDS].filter((id) => this.story.hasNews(id)).sort((a, b) => distance(a) - distance(b))[0] ?? null
  }

  burst(colors: string[] = MONEY, count = 40) {
    this.particles.emit(this.pos.clone().setY(1.6), count, colors, { up: 8, spread: 7 })
  }

  /** Monta a cena do final. Depois disso a câmera gira devagar em volta dela. */
  stageEnding(id: StoryEndingId) {
    this.ending = id
    const shot = SHOTS[id]
    this.sky.jump(shot.mood)
    if (id !== 'plateia' && id !== 'helicoptero') this.bubble.group.visible = false
    this.beam.visible = false
    this.scooter.visible = this.briefcase.visible = false
    this.player.root.visible = false
    for (const n of this.npcs.values()) n.puppet.root.visible = n.marker.visible = n.label.visible = false
    for (const p of this.placeMarkers.values()) p.marker.visible = p.label.visible = false
    if (shot.heli) {
      this.heli.root.position.set(...shot.heli)
      this.heli.root.rotation.set(0.12, 2.2, 0.16)
    }
    if (shot.oranges) {
      const b = new Builder()
      // Pilhas de laranja dos dois lados, em pirâmide.
      for (const x of [-3.3, 2.6]) {
        for (const [row, n] of [[0, 4], [1, 3], [2, 2], [3, 1]]) for (let i = 0; i < n; i++) b.ball(0.2, '#ff8a1f', x + (i - n / 2) * 0.4, 0.32 + row * 0.33, -113, 2)
      }
      this.oranges = b.mesh()
      this.scene.add(this.oranges)
    }
    this.crowd.makeRoom(shot.from, shot.to)
    this.poseEnding()
  }

  /** Foto da cena final para a capa do jornal. */
  photo(width: number, height: number) {
    const size = this.renderer.getSize(new THREE.Vector2())
    const ratio = this.renderer.getPixelRatio()
    this.renderer.setPixelRatio(1)
    this.renderer.setSize(width, height, false)
    this.camera.aspect = width / height
    this.frameEnding(0)
    this.camera.updateProjectionMatrix()
    this.renderer.render(this.scene, this.camera)
    const url = this.canvas.toDataURL('image/jpeg', 0.9)
    this.renderer.setPixelRatio(ratio)
    this.renderer.setSize(size.x, size.y, false)
    this.resize()
    return url
  }

  // --- quadro a quadro ---

  private loop = (now: number) => {
    this.frame = requestAnimationFrame(this.loop)
    const raw = (now - this.last) / 1000
    this.last = now
    // O primeiro quadro pode chegar com um horário anterior ao da criação.
    const dt = Math.max(0, Math.min(0.05, raw))
    if (raw < 0.25) this.adapt(raw)
    if (this.paused) return
    this.time += dt
    this.update(dt)
    this.renderer.render(this.scene, this.camera)
  }

  /** Perde nitidez antes de perder fluidez. */
  private adapt(raw: number) {
    this.slow = raw > 0.026 ? this.slow + raw : Math.max(0, this.slow - raw * 0.5)
    if (this.slow < 2.5) return
    this.slow = 0
    if (this.quality > 1) this.quality = Math.max(1, this.quality - 0.5)
    else if (this.sky.sun.castShadow) this.sky.sun.castShadow = false
    else if (this.quality > 0.6) this.quality -= 0.2
    else return
    this.resize()
  }

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas
    if (!w || !h) return
    this.renderer.setPixelRatio(this.quality)
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
  }

  private update(dt: number) {
    const s = this.story.getSnapshot()
    if (!this.ending) this.story.tick(this.attract ? 0 : dt)
    const crashed = s.phase !== 'livre'
    if (!this.ending) {
      const mood = crashed ? 3 : s.risk < 25 ? 0 : s.risk < 60 ? (s.risk - 25) / 35 : 1 + (s.risk - 60) / 40
      this.sky.update(dt, this.attract ? 0.35 : mood, this.pos)
    }
    this.movePlayer(dt, !!s.talk || this.attract || !!this.ending)
    const bump = this.traffic.update(dt, this.time, this.pos)
    if (bump && !s.talk) {
      this.pos.x += bump.dx
      this.pos.z += bump.dz
    }
    this.crowd.update(dt, this.time, this.pos)
    this.particles.update(dt)
    this.bubble.update(dt, this.attract ? 45 : s.risk, this.pos)
    this.city.update(this.time, this.sky.night)
    this.city.setWater(this.sky.fog.color, Math.min(1, this.sky.night))
    this.spinThings(dt)
    if (this.ending) {
      this.poseEnding()
      this.frameEnding(this.time)
    } else {
      this.placePeople(dt)
      this.placeLemons(s.lemons)
      this.moveCamera(dt)
    }
    Object.assign(this.view, { x: this.pos.x, z: this.pos.z, yaw: this.player.root.rotation.y, camYaw: this.camYaw, speed: this.speed })
  }

  private movePlayer(dt: number, frozen: boolean) {
    const input = this.controls.read()
    const { move, running } = this.controls
    if (!frozen) {
      this.camYaw += input.look.x
      this.camPitch = Math.max(-0.28, Math.min(1.15, this.camPitch + input.look.y))
      if (input.dragging || input.look.x) this.freeLook = 1.2
    }
    this.freeLook = Math.max(0, this.freeLook - dt)
    const strength = frozen ? 0 : Math.hypot(move.x, move.y)
    const top = this.view.scooter ? SPEED.scooter : running ? SPEED.run : SPEED.walk
    this.speed = damp(this.speed, strength * top, this.view.scooter ? 3.5 : 10, dt)
    const root = this.player.root
    if (strength > 0.05) {
      const heading = this.camYaw - Math.atan2(move.x, move.y)
      root.rotation.y = turn(root.rotation.y, heading, this.view.scooter ? 7 : 13, dt)
      // A câmera volta para trás do jogador quando ele não está olhando em volta.
      if (!this.freeLook && move.y > -0.3) this.camYaw = turn(this.camYaw, heading, Math.abs(move.x) * 1.5, dt)
    }
    if (this.speed > 0.05) {
      this.pos.x += Math.sin(root.rotation.y) * this.speed * dt
      this.pos.z += Math.cos(root.rotation.y) * this.speed * dt
      this.collide()
    }
    const grounded = this.pos.y <= 0.111
    if (input.jump && grounded && !frozen) {
      this.fall = 7.2
      sfx.pop()
    }
    this.fall -= 20 * dt
    this.pos.y = Math.max(0.11, this.pos.y + this.fall * dt)
    if (this.pos.y <= 0.11) this.fall = 0

    root.position.copy(this.pos)
    const scooting = this.view.scooter && !this.story.getSnapshot().talk
    this.scooter.visible = scooting
    if (scooting) root.position.y += 0.16
    this.briefcase.visible = !!this.story.getSnapshot().run
    animate(this.player, scooting ? 'patinete' : this.speed > 0.3 ? 'andando' : 'parado', this.time, this.speed)
    root.rotation.z = scooting ? damp(root.rotation.z, -move.x * strength * 0.16, 6, dt) : 0

    this.stepTimer -= dt * this.speed
    if (this.stepTimer < 0 && grounded && this.speed > 1) {
      this.stepTimer = scooting ? 5 : 2.6
      if (!scooting) sfx.step()
      this.particles.emit(this.pos, scooting ? 2 : 1, ['#e6dfd0', '#cfc7b6'], { up: 1.2, spread: 1.2, size: 0.5, life: 0.5, gravity: 2 })
      if (this.story.getSnapshot().run) this.particles.emit(this.pos.clone().setY(1), 1, MONEY, { up: 2.5, spread: 2, life: 1.2, gravity: 4 })
    }
  }

  private collide() {
    const r = 0.55
    const p = this.pos
    const push = (x0: number, x1: number, z0: number, z1: number) => {
      const cx = Math.max(x0, Math.min(x1, p.x))
      const cz = Math.max(z0, Math.min(z1, p.z))
      const dx = p.x - cx
      const dz = p.z - cz
      const d = Math.hypot(dx, dz)
      if (d >= r) return
      if (d > 0.0001) {
        p.x = cx + (dx / d) * r
        p.z = cz + (dz / d) * r
        return
      }
      const sides = [p.x - x0, x1 - p.x, p.z - z0, z1 - p.z]
      const i = sides.indexOf(Math.min(...sides))
      if (i === 0) p.x = x0 - r
      else if (i === 1) p.x = x1 + r
      else if (i === 2) p.z = z0 - r
      else p.z = z1 + r
    }
    for (const s of this.city.solids) if (p.x > s.x0 - 1 && p.x < s.x1 + 1 && p.z > s.z0 - 1 && p.z < s.z1 + 1) push(s.x0, s.x1, s.z0, s.z1)
    for (const n of this.npcs.values()) if (n.puppet.root.visible) push(n.spot.x - 0.25, n.spot.x + 0.25, n.spot.z - 0.25, n.spot.z + 0.25)
    p.x = Math.max(BOUNDS.x0, Math.min(BOUNDS.x1, p.x))
    p.z = Math.max(BOUNDS.z0, p.z)
    if (p.z > BOUNDS.z1) {
      if (p.x > PIER.x0 - 0.6 && p.x < PIER.x1 + 0.6) {
        p.x = Math.max(PIER.x0, Math.min(PIER.x1, p.x))
        p.z = Math.min(PIER.z1, p.z)
      } else p.z = BOUNDS.z1
    }
  }

  private placePeople(dt: number) {
    const s = this.story.getSnapshot()
    const node = this.story.node()
    const speaker = node?.who
    const guests = s.talk && (s.talk.id !== 'cida' || !s.flags.includes('aberto')) && (s.talk.id !== 'iate' || s.flags.includes('convite')) ? GUESTS[s.talk.id] : undefined
    const showGuests = s.talk?.id === 'iate' ? s.phase === 'livre' && s.flags.includes('festa') : s.flags.includes('adesivo')
    this.sticker.visible = s.flags.includes('adesivo')

    let near: TalkId | null = null
    let best = REACH
    const consider = (id: TalkId, x: number, z: number) => {
      const d = Math.hypot(this.pos.x - x, this.pos.z - z)
      if (d < best) [best, near] = [d, id]
      return d
    }
    for (const n of this.npcs.values()) {
      const guest = showGuests ? guests?.find((g) => g.who === n.id) : undefined
      n.spot = talkSpot(n.id, s.phase === 'estouro')
      const { root } = n.puppet
      if (guest) root.position.set(guest.x, guest.y, guest.z)
      else root.position.set(n.spot.x, 0.11, n.spot.z)
      const d = guest ? 0 : consider(n.id, n.spot.x, n.spot.z)
      root.visible = d < 130
      if (!root.visible) {
        n.marker.visible = n.label.visible = false
        continue
      }
      const talking = speaker === n.id
      const face = d < 7 ? Math.atan2(this.player.root.position.x - root.position.x, this.player.root.position.z - root.position.z) : (guest?.yaw ?? n.spot.yaw ?? 0)
      root.rotation.y = turn(root.rotation.y, face, 6, dt)
      const pose: Pose = talking ? 'falando' : guest && s.talk?.id === 'iate' ? 'festa' : s.phase === 'estouro' && n.id !== 'dante' && d > 5 ? 'panico' : 'parado'
      animate(n.puppet, pose, this.time + root.position.x)
      const fresh = !s.talk && this.story.hasNews(n.id)
      n.marker.visible = fresh
      const far = Math.max(1, d / 16)
      n.marker.position.set(root.position.x, 3 + far * 0.35 + Math.sin(this.time * 3 + n.spot.x) * 0.12, root.position.z)
      n.marker.scale.setScalar(0.75 * far)
      n.label.visible = !s.talk && d < 24
      n.label.position.set(root.position.x, 2.42, root.position.z)
    }
    for (const id of PLACE_IDS) {
      const spot = PLACE_SPOTS[id]
      const d = consider(id, spot.x, spot.z)
      const { marker, label } = this.placeMarkers.get(id)!
      const fresh = !s.talk && this.story.hasNews(id)
      marker.visible = fresh && d < 110
      const far = Math.max(1, d / 16)
      marker.position.set(spot.x, 2.6 + far * 0.35 + Math.sin(this.time * 3 + spot.x) * 0.12, spot.z)
      marker.scale.setScalar(0.62 * far)
      label.visible = !s.talk && d < 12
      label.position.set(spot.x, 2, spot.z)
    }
    this.view.near = s.talk || s.phase === 'fim' ? null : near

    // A mala é entregue só de chegar: a corrida não perde o embalo.
    if (near && near === this.story.runTarget() && !this.attract) this.story.interact(near)

    // No iate, quem joga sobe a bordo durante a conversa.
    if (s.talk?.id === 'iate' && showGuests) {
      this.player.root.position.set(26.8, 1.85, 164)
      this.player.root.rotation.y = 1.4
      animate(this.player, 'festa', this.time + 1)
    } else if (s.talk) {
      const at = this.speakerPosition()
      this.player.root.rotation.y = turn(this.player.root.rotation.y, Math.atan2(at.x - this.pos.x, at.z - this.pos.z), 8, dt)
    }

    const id = this.story.runTarget() ?? this.target
    const spot = id && !this.attract ? (this.npcs.get(id as NpcId)?.spot ?? PLACE_SPOTS[id as PlaceId]) : null
    this.beam.visible = !!spot && !s.talk && Math.hypot(this.pos.x - spot.x, this.pos.z - spot.z) > 5
    if (spot) this.beam.position.set(spot.x, 0, spot.z)
    ;(this.beam.material as THREE.ShaderMaterial).uniforms.time.value = this.time
  }

  private speakerPosition() {
    const s = this.story.getSnapshot()
    const who = this.story.node()?.who
    const npc = this.npcs.get(who as NpcId) ?? this.npcs.get(s.talk?.id as NpcId)
    if (npc) return npc.puppet.root.position
    const spot = PLACE_SPOTS[s.talk!.id as PlaceId]
    return new THREE.Vector3(spot.x, 0.11, spot.z)
  }

  private placeLemons(found: number[]) {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.3, this.time * 1.8, 0))
    LEMONS.forEach(([x, z], i) => {
      const gone = found.includes(i)
      m.compose(new THREE.Vector3(x, 1.25 + Math.sin(this.time * 2 + i) * 0.16, z), q, new THREE.Vector3().setScalar(gone || this.attract ? 0 : 1.1))
      this.lemons.setMatrixAt(i, m)
      if (!gone && !this.attract && Math.hypot(this.pos.x - x, this.pos.z - z) < 1.7) this.story.collect(i)
    })
    this.lemons.instanceMatrix.needsUpdate = true
  }

  private spinThings(dt: number) {
    this.heli.rotor.rotation.y += dt * 26
    for (const f of this.flyers) {
      const a = this.time * f.speed
      f.heli.rotor.rotation.y += dt * 28
      f.heli.root.position.set(Math.cos(a) * f.r, f.y + Math.sin(this.time * 0.5 + f.r) * 2, -30 + Math.sin(a) * f.r)
      f.heli.root.rotation.set(0.12, -a + (f.speed > 0 ? Math.PI : 0), 0)
    }
  }

  private moveCamera(dt: number) {
    const s = this.story.getSnapshot()
    const goal = new THREE.Vector3()
    const look = new THREE.Vector3()
    let rate = 9
    let fov = 58
    // Em telas em pé a câmera se afasta, para caber a cena.
    const tall = Math.max(1, 1.25 / this.camera.aspect)
    if (this.attract) {
      const a = this.time * 0.045 + 0.5
      goal.set(Math.sin(a) * 118, 30 + Math.sin(this.time * 0.07) * 9, -35 + Math.cos(a) * 118)
      look.set(0, 46, -50)
      rate = 3
    } else if (s.talk) {
      const yacht = s.talk.id === 'iate' && s.flags.includes('festa') && s.phase === 'livre'
      const who = this.player.root.position
      const at = this.speakerPosition()
      const mid = who.clone().lerp(at, 0.55)
      const dir = at.clone().sub(who).setY(0)
      if (dir.lengthSq() < 0.1) dir.set(0, 0, -1)
      dir.normalize()
      const side = new THREE.Vector3(-dir.z, 0, dir.x)
      const isPlace = !this.npcs.has(this.story.node()?.who as NpcId) && !this.npcs.has(s.talk.id as NpcId)
      if (yacht) {
        goal.set(33, 5.6, 164 + 12.5 * tall)
        look.set(27.6, 1.9, 163.6)
      } else if (isPlace) {
        goal.copy(who).addScaledVector(dir, -7 * tall).addScaledVector(side, 3).setY(3)
        look.copy(at).addScaledVector(dir, 3).setY(2.2)
      } else {
        // Meio perfil: quem fala de frente, quem joga de ombro.
        goal.copy(mid).addScaledVector(side, 3.4 * tall).addScaledVector(dir, -3.5 * tall).setY(2.3)
        look.copy(mid).setY(1.5)
      }
      // Sobe a cena para a caixa de diálogo não cobrir os rostos.
      look.y -= 0.62 * tall
      fov = 44
      rate = 5
      this.avoidWalls(look, goal)
    } else {
      const dist = (this.view.scooter ? 9.5 : 7.6) * Math.min(1.35, tall)
      this.camDist = damp(this.camDist, dist, 4, dt)
      look.copy(this.pos).setY(this.pos.y + 1.9)
      const flat = Math.cos(this.camPitch) * this.camDist
      goal.set(look.x - Math.sin(this.camYaw) * flat, look.y + Math.sin(this.camPitch) * this.camDist, look.z - Math.cos(this.camYaw) * flat)
      goal.y = Math.max(0.5, goal.y)
      this.avoidWalls(look, goal)
      // Olha um pouco acima do jogador para mostrar a cidade e a bolha.
      look.y += 1.9
      fov = 58 + Math.max(0, this.speed - 6) * 1.1
      rate = 14
    }
    if (this.cutToCamera) {
      this.camPos.copy(goal)
      this.camLook.copy(look)
      this.cutToCamera = false
    }
    const k = 1 - Math.exp(-rate * dt)
    this.camPos.lerp(goal, k)
    this.camLook.lerp(look, s.talk || this.attract ? k : 1 - Math.exp(-24 * dt))
    this.camera.position.copy(this.camPos)
    if (this.shake > 0) {
      this.shake = Math.max(0, this.shake - dt * 1.1)
      const a = this.shake * this.shake * 0.9
      this.camera.position.x += (Math.random() - 0.5) * a
      this.camera.position.y += (Math.random() - 0.5) * a
    }
    this.camera.lookAt(this.camLook)
    const f = damp(this.camera.fov, fov, 5, dt)
    if (Math.abs(f - this.camera.fov) > 0.01) {
      this.camera.fov = f
      this.camera.updateProjectionMatrix()
    }
  }

  /** Aproxima a câmera quando há um prédio entre ela e o jogador. */
  private avoidWalls(from: THREE.Vector3, to: THREE.Vector3) {
    const d = to.clone().sub(from)
    let limit = 1
    for (const s of this.city.solids) {
      let t0 = 0
      let t1 = 1
      let hit = true
      for (const [o, v, lo, hi] of [[from.x, d.x, s.x0 - 0.4, s.x1 + 0.4], [from.y, d.y, -1, s.h + 0.4], [from.z, d.z, s.z0 - 0.4, s.z1 + 0.4]]) {
        if (Math.abs(v) < 1e-6) {
          if (o < lo || o > hi) hit = false
          continue
        }
        const a = (lo - o) / v
        const b = (hi - o) / v
        t0 = Math.max(t0, Math.min(a, b))
        t1 = Math.min(t1, Math.max(a, b))
      }
      if (hit && t0 <= t1 && t0 > 0) limit = Math.min(limit, t0)
    }
    if (limit < 1) to.copy(from).addScaledVector(d, Math.max(0.12, limit))
  }

  private poseEnding() {
    const cast = SHOTS[this.ending!].cast
    for (const c of cast) {
      const puppet = c.id === 'voce' ? this.player : this.npcs.get(c.id as Exclude<CharacterId, 'voce'>)!.puppet
      puppet.root.visible = true
      puppet.root.position.set(c.x, c.y ?? 0.11, c.z)
      puppet.root.rotation.set(0, c.yaw, 0)
      animate(puppet, c.pose, this.time + c.x)
    }
  }

  private frameEnding(time: number) {
    const { from, to } = SHOTS[this.ending!]
    const drift = Math.sin(time * 0.25) * 0.09
    const v = new THREE.Vector3(...from).sub(new THREE.Vector3(...to)).applyAxisAngle(new THREE.Vector3(0, 1, 0), drift)
    if (this.camera.aspect < 1) v.multiplyScalar(1.35)
    this.camera.position.set(...to).add(v)
    this.camera.position.y = Math.max(0.6, this.camera.position.y)
    this.camera.fov = 50
    this.camera.lookAt(...to)
    this.camera.updateProjectionMatrix()
  }

  private onStory(e: StoryEvent) {
    if (e.type === 'checkpoint') this.burst(MONEY, 46)
    else if (e.type === 'lemon') this.burst(['#ffcf1f', '#fff0a0'], 18)
    else if (e.type === 'crash') this.startCrash()
    else if (e.type === 'riskLevel') this.shake = Math.max(this.shake, 0.4)
  }

  private startCrash(instant = false) {
    this.bubble.burst(instant)
    this.crowd.startPanic(instant)
    this.traffic.jam()
    this.shake = 1.6
  }
}
