import * as THREE from 'three'
import { Builder, materials, random } from './builder'
import { growing, growingShadow, grown, groundOf, field, PAPER_GLSL } from './field'
import { buildLandmarks, type Animated } from './landmarks'
import { BLOCK_X, BLOCK_Z, BOUNDS, PIER, ROADS } from './map'
import { Facades, pavement, sign, type FacadeStyle } from './textures'

export interface Box {
  x0: number
  x1: number
  z0: number
  z1: number
  h: number
}

/** O que os marcos e a cidade usam para se construir. */
export interface Site {
  /** Peças soltas (placas, partes que se mexem) de quem está sendo construído agora. */
  scene: THREE.Group
  toy: Builder
  glow: Builder
  facades: Facades
  solid: (x: number, z: number, w: number, d: number, h: number) => void
  animated: Animated[]
  /** Tudo o que vier depois brota deste ponto. Sem argumentos, cada peça brota sozinha. */
  pivot: (x?: number, z?: number) => void
}

const TINTS = ['#ffffff', '#f3dcc2', '#cfe0ea', '#e7c9b0', '#d9d2e6', '#c7d8c4', '#f1e6d2']
/** Nada de árvore na frente das fachadas da avenida. */
const FRONTS = [-148, -75, 0, 75, 148]
const HOUSES = ['#ff9d7a', '#ffd36e', '#8fd3c8', '#f7a8c4', '#a9c4f5', '#c8e08a']

export class City {
  readonly group = new THREE.Group()
  readonly solids: Box[] = []
  readonly facades = new Facades()
  readonly animated: Animated[] = []
  /** Grupos de peças soltas, que crescem junto com o prédio. */
  private props: { group: THREE.Group; x: number; z: number }[] = []
  private lamps: THREE.MeshBasicMaterial
  private water: THREE.ShaderMaterial

  constructor() {
    const toy = new Builder(true)
    const glow = new Builder(true)
    const land = new Builder()
    const solid = (x: number, z: number, w: number, d: number, h: number) =>
      void this.solids.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h })
    const site: Site = { scene: this.group, toy, glow, facades: this.facades, solid, animated: this.animated, pivot: () => {} }
    site.pivot = (x, z) => {
      toy.at(x, z)
      glow.at(x, z)
      this.facades.at(x, z)
      if (x === undefined || z === undefined) return void (site.scene = this.group)
      site.scene = new THREE.Group()
      this.group.add(site.scene)
      this.props.push({ group: site.scene, x, z })
    }

    this.ground(land, toy)
    this.fillers(site)
    buildLandmarks(site)
    site.pivot()
    this.lamps = this.streetlights(toy)
    this.trees()
    this.billboards(site)
    this.water = this.lake()

    const body = toy.mesh(growing(materials.toy.clone(), 'merged'))
    body.customDepthMaterial = growingShadow('merged')
    const ground = land.mesh(groundOf(materials.toy.clone()))
    ground.castShadow = false
    this.group.add(ground, body, glow.mesh(growing(materials.glow.clone(), 'merged'), false), ...this.facades.build())
  }

  update(time: number, night: number) {
    this.facades.setNight(night)
    this.lamps.color.setHex(0xffe2a8).multiplyScalar(0.5 + night * 0.9)
    this.water.uniforms.time.value = time
    for (const a of this.animated) a(time, night)
    for (const { group, x, z } of this.props) {
      const g = grown(x, z)
      group.visible = g > 0.01
      group.scale.setScalar(Math.max(0.001, g))
      group.position.set(x * (1 - g), 0, z * (1 - g))
    }
  }

  setWater(sky: THREE.Color, night: number) {
    this.water.uniforms.sky.value.copy(sky)
    this.water.uniforms.night.value = night
  }

  private ground(b: Builder, toy: Builder) {
    b.box(420, 1, 340, '#4a4a55', 0, -1, -20)
    b.box(2000, 1, 900, '#7fae6a', 0, -1.15, -300)
    // Quarteirões de pedra portuguesa.
    const tile = pavement()
    const material = groundOf(new THREE.MeshStandardMaterial({ map: tile, roughness: 0.9 }))
    BLOCK_X.forEach(([x0, x1], i) =>
      BLOCK_Z.forEach(([z0, z1], j) => {
        const g = new THREE.BoxGeometry(x1 - x0, 0.22, z1 - z0)
        const uv = g.getAttribute('uv')
        const p = g.getAttribute('position')
        for (let k = 0; k < uv.count; k++) uv.setXY(k, p.getX(k) / 5, p.getZ(k) / 5)
        const m = new THREE.Mesh(g, material)
        m.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2)
        m.receiveShadow = true
        this.group.add(m)
        // Miolo gramado, menos na avenida, na praça e na feira.
        const paved = j === 1 || (j === 2 && (i === 1 || i === 2)) || (j === 0 && i === 2)
        if (!paved) b.box(x1 - x0 - 12, 0.14, z1 - z0 - 12, j === 3 ? '#79c267' : '#86c572', (x0 + x1) / 2, 0.04, (z0 + z1) / 2)
      }),
    )
    // Faixas e travessias.
    const paint = '#e9e6dc'
    for (const z of [-90, 90]) for (let x = -178; x < 180; x += 8) if (ROADS.vertical.every((v) => Math.abs(v - x) > 10)) toy.box(3.4, 0.03, 0.22, paint, x, 0, z)
    for (const x of ROADS.vertical) for (let z = -178; z < 148; z += 8) if ([-90, 0, 90].every((v) => Math.abs(v - z) > 14)) toy.box(0.22, 0.03, 3.4, paint, x, 0, z)
    for (let x = -178; x < 180; x += 9) {
      if (ROADS.vertical.some((v) => Math.abs(v - x) < 12)) continue
      for (const z of [-6.4, 6.4]) toy.box(4, 0.03, 0.2, paint, x, 0, z)
    }
    for (const x of ROADS.vertical) for (const s of [-1, 1]) for (let k = -10; k <= 10; k += 2) toy.box(2.6, 0.03, 1, paint, x + s * 8, 0, k)
    // Canteiro central com ciclovia vermelha.
    for (const [x0, x1] of BLOCK_X) {
      b.box(x1 - x0, 0.05, 2.6, '#b8483e', (x0 + x1) / 2, 0, 0)
      for (const z of [-1.7, 1.7]) b.box(x1 - x0, 0.3, 0.7, '#6aa858', (x0 + x1) / 2, 0, z)
    }
    // Orla e píer.
    b.box(400, 1.4, 1.2, '#cfc6b4', 0, -0.9, BLOCK_Z[3][1] + 0.4)
    for (let z = BLOCK_Z[3][1]; z < PIER.z1 + 1; z += 1.1) toy.box(PIER.x1 - PIER.x0 + 1.4, 0.22, 0.95, Math.round(z) % 2 ? '#b07a48' : '#a06c3e', 0, 0, z)
    for (let z = 153; z < PIER.z1; z += 5) for (const x of [-4.5, 4.5]) toy.cyl(0.22, 0.22, 2.4, '#7a4d2a', x, -1.2, z, 8)
  }

  private fillers({ facades, toy, solid, pivot }: Site) {
    const rng = random(42)
    const pick = <T,>(l: T[]) => l[Math.floor(rng() * l.length)]
    const styles: FacadeStyle[] = ['vidro', 'concreto', 'faixa']
    const tower = (x: number, z: number, w: number, d: number, h: number) => {
      const style = pick(styles)
      const tint = pick(TINTS)
      h = Math.max(1, Math.round(h / 3.4)) * 3.4 + 0.2
      toy.at(x, z)
      facades.box(style, w, h, d, tint, x, 0.1, z)
      if (h > 34 && rng() < 0.6) {
        facades.box(style, w * 0.7, 6.8, d * 0.7, tint, x, h, z)
        toy.cyl(0.12, 0.2, 9, '#d6455a', x, h + 6.8, z, 6)
      } else {
        toy.box(w * 0.94, 0.5, d * 0.94, '#8f8a94', x, h, z)
        toy.box(2.4, 1.6, 2, '#c9c6cf', x - w * 0.2, h + 0.4, z + d * 0.15).cyl(1.3, 1.3, 2, '#6f86a8', x + w * 0.22, h + 0.4, z - d * 0.2, 10)
      }
      solid(x, z, w, d, h)
    }
    const house = (x: number, z: number, h = 4.6) => {
      const c = pick(HOUSES)
      toy.at(x, z)
      toy.box(9, h, 9, c, x, 0.1, z)
      toy.add(new THREE.CylinderGeometry(0.4, 7.2, 3, 4, 1).rotateY(Math.PI / 4), '#b5583c', x, h + 1.6, z)
      toy.box(1.6, 2.6, 0.2, '#6b3f27', x, 0.1, z + 4.55)
      for (const s of [-1, 1]) toy.box(1.7, 1.5, 0.2, '#dff3ff', x + s * 2.8, 1.5, z + 4.55)
      solid(x, z, 9, 9, h)
    }

    // Avenida: dois prédios finos atrás de cada marco.
    for (const cx of [-148, -75, 0, 75, 148]) for (const s of [-1, 1]) tower(cx + s * 21.5, -74, 13, 14, 26 + rng() * 34)
    // Norte: torres altas ao redor do Banco Central e do galpão.
    for (const cx of [-148, -75, 148]) {
      for (const dx of [-17, 13]) for (const dz of [-24, 8]) tower(cx + dx, -140 + dz, 17 + rng() * 6, 17 + rng() * 5, 24 + rng() * 48)
    }
    for (const x of [-25, 25]) tower(x, -168, 13, 15, 30 + rng() * 20)
    // Sul da avenida.
    for (const [x, z, w, d, h] of [[64, 68, 22, 18, 22], [90, 68, 16, 18, 34], [172, 36, 12, 22, 26], [124, 62, 11, 20, 24]]) tower(x, z, w, d, h)
    // Bairro da feira e casas da orla.
    for (const x of [-98, -86, -52]) house(x, 74)
    for (const [x, z] of [[-172, 26], [-157, 26], [-128, 26], [-172, 66], [-128, 66], [-172, 112], [-150, 112], [-128, 112], [-92, 112], [-60, 112], [62, 112], [88, 112]]) house(x, z, 4 + Math.round(rng() * 2) * 1.4)

    pivot()
    // Horizonte: ninguém entra, mas a cidade não acaba.
    for (let i = 0; i < 110; i++) {
      const side = i % 3
      const x = side === 0 ? (rng() - 0.5) * 620 : (side === 1 ? -1 : 1) * (204 + rng() * 150)
      const z = side === 0 ? -206 - rng() * 190 : -240 + rng() * 370
      const h = Math.round((14 + rng() * rng() * 90) / 3.4) * 3.4
      facades.box(pick(styles), 15 + rng() * 14, h, 15 + rng() * 14, pick(TINTS), x, -0.2, z)
    }
    for (let i = 0; i < 15; i++) toy.ball(60 + rng() * 60, '#6b9a6a', -420 + i * 60, -40, 470 + rng() * 60, 2)
  }

  private streetlights(b: Builder) {
    const material = growing(new THREE.MeshBasicMaterial({ color: '#ffe2a8', toneMapped: false }), 'instanced')
    const points: [number, number, number][] = []
    for (let x = -170; x <= 170; x += 20) if (ROADS.vertical.every((v) => Math.abs(v - x) > 8)) for (const s of [-1, 1]) points.push([x, s * 13.2, s])
    for (let x = -170; x <= 170; x += 28) if (ROADS.vertical.every((v) => Math.abs(v - x) > 8)) for (const z of [-97, 97]) points.push([x, z, Math.sign(z)])
    const bulbs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.16, 0.5), material, points.length)
    points.forEach(([x, z, s], i) => {
      b.at(x, z).cyl(0.09, 0.14, 6.4, '#4b4760', x, 0, z, 6).box(0.12, 0.12, 2, '#4b4760', x, 6.3, z - s)
      bulbs.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, 6.24, z - s * 1.9))
    })
    b.at()
    this.group.add(bulbs)
    return material
  }

  private trees() {
    const rng = random(77)
    const spots: [number, number, 'ipe' | 'palma'][] = []
    const free = (x: number, z: number) => this.solids.every((s) => x < s.x0 - 2.2 || x > s.x1 + 2.2 || z < s.z0 - 2.2 || z > s.z1 + 2.2)
    for (const [x0, x1] of BLOCK_X) for (let x = x0 + 5; x < x1 - 3; x += 13) for (const z of [-16.5, 16.5]) if (free(x, z) && (z > 0 ? Math.abs(x - 75) > 16 : FRONTS.every((f) => Math.abs(x - f) > 15))) spots.push([x, z, 'ipe'])
    for (const [x0, x1] of BLOCK_X) for (let x = x0 + 4; x < x1; x += 11) if (Math.abs(x) > 8) spots.push([x, 146, 'palma'])
    for (let i = 0; i < 130; i++) {
      const [x0, x1] = BLOCK_X[Math.floor(rng() * 5)]
      const [z0, z1] = BLOCK_Z[[0, 2, 3, 3][Math.floor(rng() * 4)]]
      const x = x0 + 5 + rng() * (x1 - x0 - 10)
      const z = z0 + 5 + rng() * (z1 - z0 - 10)
      const open = Math.abs(x) < 34 && z < 84 && z > 12
      const market = x > -104 && x < -46 && z > 12 && z < 84
      const helipad = Math.hypot(x - 148, z - 122) < 20
      if (!open && !market && !helipad && !(Math.abs(x) < 20 && z < -96) && free(x, z)) spots.push([x, z, 'ipe'])
    }
    const ipes = spots.filter((s) => s[2] === 'ipe')
    const palms = spots.filter((s) => s[2] === 'palma')
    const trunk = growing(new THREE.MeshLambertMaterial({ color: '#7a5233' }), 'instanced')
    const leaf = growing(new THREE.MeshLambertMaterial({ color: '#fff', flatShading: true }), 'instanced')
    const shadow = growingShadow('instanced')
    const crown = new Builder().ball(1.7, '#fff', 0, 4.1, 0).ball(1.2, '#fff', 1.2, 3.5, 0.4).ball(1.15, '#fff', -1.1, 3.6, -0.3).ball(1, '#fff', 0.1, 3.4, 1.1).geometry()
    const fronds = new Builder()
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2
      fronds.box(0.7, 0.1, 2.7, '#fff', Math.sin(a) * 1.2, 6.5, Math.cos(a) * 1.2, { ry: a, rx: 0.38 })
    }
    const instanced = (g: THREE.BufferGeometry, m: THREE.Material, list: typeof spots, tint?: (i: number) => string) => {
      const mesh = new THREE.InstancedMesh(g, m, list.length)
      const q = new THREE.Quaternion()
      list.forEach(([x, z], i) => {
        const s = 0.85 + ((i * 31) % 10) / 20
        q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), i * 1.7)
        mesh.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x, 0.1, z), q, new THREE.Vector3(s, s, s)))
        if (tint) mesh.setColorAt(i, new THREE.Color(tint(i)))
      })
      mesh.castShadow = true
      mesh.customDepthMaterial = shadow
      this.group.add(mesh)
    }
    // Ipês: verdes, amarelos e roxos.
    const colors = ['#4f9e4a', '#5fb053', '#ffcf3a', '#4f9e4a', '#c98be0', '#6bbb5a']
    instanced(new THREE.CylinderGeometry(0.2, 0.28, 3.2, 7).translate(0, 1.6, 0), trunk, ipes)
    instanced(crown, leaf, ipes, (i) => colors[(i * 5) % colors.length])
    instanced(new THREE.CylinderGeometry(0.16, 0.26, 6.6, 7).translate(0, 3.3, 0), trunk, palms)
    instanced(fronds.geometry(), leaf, palms, (i) => (i % 2 ? '#4f9e4a' : '#64ad4e'))
  }

  private billboards(site: Site) {
    const { toy, solid } = site
    const ads: [number, number, number, string, string, string, string][] = [
      [-26, 15.5, 0, 'BANCO VULCÃO', '150% do CDI. Pergunte depois.', '#1b1622', '#ff8a4d'],
      [54, 15.5, 0, 'AGI: TERÇA-FEIRA', 'ClosedAI. Não disse qual terça.', '#e9f7f6', '#1c7a78'],
      [-54, 15.5, 0, 'GÚGOL', 'Já sabemos o que você ia procurar.', '#ffffff', '#3b5bdb'],
      [124, 15.5, 0, 'METAVAZIO', 'Venha ficar só, com todo mundo.', '#1f4fd1', '#ffffff'],
      [-126, 15.5, 0, 'COLETE ACOLCHOADO', 'Para o calor de 38 graus da sua carreira.', '#22335e', '#ffd36e'],
      [168, -15.5, Math.PI, 'LEIA ESTE AVISO', 'Antes de ler o próximo. Antro Ético.', '#f1e0cf', '#a34a2a'],
      [-102, -15.5, Math.PI, 'CHIP NO FIADO', 'CouroChips. Compre de mim com o meu.', '#17241a', '#8ee04e'],
    ]
    for (const [x, z, ry, text, sub, bg, fg] of ads) {
      site.pivot(x, z)
      for (const s of [-3.2, 3.2]) toy.box(0.3, 5.4, 0.3, '#4b4760', x + s, 0, z)
      toy.box(10.4, 4.6, 0.35, '#33303f', x, 4.4, z)
      // A placa olha para a avenida.
      const face = sign(text, 10, 4.2, { sub, bg, fg })
      face.position.set(x, 6.7, z + (ry ? 0.22 : -0.22))
      face.rotation.y = ry ? 0 : Math.PI
      const back = face.clone()
      back.position.z = z + (ry ? -0.22 : 0.22)
      back.rotation.set(0, ry ? Math.PI : 0, 0)
      site.scene.add(face, back)
      solid(x, z, 7, 0.5, 5)
    }
    site.pivot()
  }

  private lake() {
    const material = new THREE.ShaderMaterial({
      uniforms: { time: { value: 0 }, sky: { value: new THREE.Color() }, night: { value: 0 }, bub: field },
      vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
      fragmentShader: `
        varying vec3 w; uniform float time, night; uniform vec3 sky; uniform vec4 bub;
        ${PAPER_GLSL}
        void main(){
          float a = sin(w.x * .32 + time * .8 + sin(w.z * .21 + time * .5) * 1.8);
          float b = sin(w.z * .55 - time * .9 + sin(w.x * .17) * 2.2);
          float foam = smoothstep(1.55, 1.8, a + b);
          float far = smoothstep(60., 420., distance(w.xz, cameraPosition.xz));
          vec3 c = mix(vec3(.05, .42, .55), vec3(.09, .55, .65), .5 + .25 * (a + b));
          c = mix(c * (1. - night * .55), sky, .22 + far * .7) + foam * .16;
          float edge = distance(w.xz, bub.xy) - bub.z;
          c = mix(c, mix(paperAt(w.xz) * (1. - night * .4), sky, far * .8), smoothstep(-.6, .6, edge));
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }`,
    })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1600, 420).rotateX(-Math.PI / 2), material)
    mesh.position.set(0, -0.95, BOUNDS.z1 + 211)
    this.group.add(mesh)
    return material
  }
}
