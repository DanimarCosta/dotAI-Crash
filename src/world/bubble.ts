import * as THREE from 'three'
import { random } from './builder'
import { field } from './field'
import type { Dome } from './map'

const SHARDS = 260
const PAPERS = 420
/** Raio "infinito": depois do estouro a cidade aparece inteira, sem película. */
const EVERYTHING = 2400

/**
 * A bolha. A cidade fica do lado de dentro: a película é o céu, a parede e o medidor de
 * risco ao mesmo tempo. Quando ela cresce, o mapa cresce.
 */
export class Bubble {
  readonly group = new THREE.Group()
  readonly mesh: THREE.Mesh<THREE.IcosahedronGeometry, THREE.ShaderMaterial>
  /** Domo desenhado agora, a caminho de `goal`. */
  readonly now: Dome
  private goal: Dome
  private speed = 0
  private shards: THREE.InstancedMesh
  private papers: THREE.InstancedMesh
  private seeds: { dir: THREE.Vector3; spin: number }[] = []
  private burstAt: number | null = null
  private time = 0
  private jolt = 0
  private poke = new THREE.Vector4(0, 0, 0, 0)

  /** `clear` deixa a película mais transparente para quem olha de fora. */
  constructor(dome: Dome, clear = false) {
    this.now = { ...dome }
    this.goal = dome
    this.mesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1, 40),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: { time: { value: 0 }, heat: { value: 0 }, jolt: { value: 0 }, poke: { value: this.poke }, night: { value: 0 }, clear: { value: clear ? 0.45 : 1 } },
        vertexShader: `
          uniform float time, heat, jolt; uniform vec4 poke; varying vec3 n, p, v;
          void main(){
            p = position; float a = .0035 + heat * .006 + jolt * .03;
            vec3 q = position * (1. + a * (sin(position.y * 7. + time * (1.3 + heat * 6.)) + sin(position.x * 6. - time * (1.1 + heat * 5.)) + sin(position.z * 5. + time)));
            vec4 w = modelMatrix * vec4(q, 1.);
            // A película cede onde alguém encosta.
            vec3 out3 = normalize(vec3(position.x, 0., position.z) + 1e-4);
            w.xyz += out3 * poke.w * exp(-dot(w.xyz - poke.xyz, w.xyz - poke.xyz) / 14.);
            n = normalize(mat3(modelMatrix) * normal); v = normalize(cameraPosition - w.xyz);
            gl_Position = projectionMatrix * viewMatrix * w;
          }`,
        fragmentShader: `
          uniform float time, heat, jolt, night, clear; varying vec3 n, p, v;
          vec3 hash(vec3 q){ return fract(sin(vec3(dot(q,vec3(127.1,311.7,74.7)),dot(q,vec3(269.5,183.3,246.1)),dot(q,vec3(113.5,271.9,124.6))))*43758.5453); }
          float cell(vec3 x){ vec3 i=floor(x), f=fract(x); float a=8., b=8.;
            for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int k=-1;k<=1;k++){ vec3 g=vec3(k,y,z); vec3 r=g+hash(i+g)-f; float d=dot(r,r); if(d<a){b=a;a=d;}else if(d<b)b=d; }
            return sqrt(b)-sqrt(a); }
          void main(){
            float rim = pow(1. - abs(dot(normalize(n), normalize(v))), 2.2);
            float swirl = sin(p.x * 5. + sin(p.y * 7. + time * .22) * 1.7 + time * .1) + sin(p.z * 6. - sin(p.x * 4. - time * .17) * 1.9);
            float thick = p.y * 1.5 + swirl * .16 + time * .03 + rim;
            vec3 film = .56 + .44 * cos(6.283 * (vec3(0., .33, .67) + thick));
            vec3 calm = vec3(1., .48, .76), hot = vec3(1., .16, .1);
            vec3 c = mix(mix(calm, film, .5), hot, smoothstep(.35, 1., heat) * .8);
            // Faixas de sabão: é o que faz a parede ser vista também do lado de dentro.
            float bands = smoothstep(.55, 1., .5 + .5 * sin(thick * 21.)) * .5 + smoothstep(.2, 1.4, swirl) * .5;
            float skirt = smoothstep(.32, 0., p.y);
            float alpha = gl_FrontFacing ? .14 + rim * .6 + bands * .08 : .07 + bands * .13 + skirt * .3 + rim * .2;
            alpha = (alpha + heat * .12 + jolt * .15) * (gl_FrontFacing ? clear : 1.);
            // Reflexos de desenho animado.
            float shine = 0.;
            for (int i = 0; i < 2; i++) {
              vec3 at = i == 0 ? normalize(vec3(-.55, .62, -.56)) : normalize(vec3(.62, .5, .6));
              float d = distance(p, at);
              shine += smoothstep(.36, .33, d) * smoothstep(.27, .30, d) * smoothstep(-.02, .12, (p.y - at.y)) ;
              shine += smoothstep(.05, .035, distance(p, normalize(at + vec3(.3, -.12, .2))));
            }
            c += shine; alpha = max(alpha, shine * .6);
            c += rim * .25;
            float reach = smoothstep(.4, 1., heat);
            if (reach > 0.) {
              float line = 1. - smoothstep(0., .02 + .05 * reach, cell(p * 3.4));
              float where = step(1. - reach, .5 + .5 * sin(p.x * 3. + p.y * 2.3 + 1.));
              c = mix(c, vec3(.2, .02, .1), line * where); alpha = max(alpha, line * where * .85);
            }
            gl_FragColor = vec4(c * (1. - night * .12), clamp(alpha, 0., .92));
            #include <colorspace_fragment>
          }`,
      }),
    )
    this.mesh.renderOrder = -0.5
    this.mesh.frustumCulled = false
    const rng = random(5)
    const shardMaterial = new THREE.MeshStandardMaterial({ color: '#ff5fa2', side: THREE.DoubleSide, roughness: 0.3 })
    this.shards = new THREE.InstancedMesh(new THREE.CircleGeometry(2.4, 3), shardMaterial, SHARDS)
    this.papers = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.42, 0.58), new THREE.MeshLambertMaterial({ color: '#fff', side: THREE.DoubleSide, emissive: '#998', emissiveIntensity: 0.6 }), PAPERS)
    for (let i = 0; i < PAPERS; i++) {
      this.seeds.push({ dir: new THREE.Vector3(rng() * 2 - 1, rng(), rng() * 2 - 1).normalize(), spin: rng() * 9 })
    }
    this.shards.visible = this.papers.visible = false
    this.shards.frustumCulled = this.papers.frustumCulled = false
    this.group.add(this.mesh, this.shards, this.papers)
    this.place()
  }

  get popped() {
    return this.burstAt !== null
  }

  grow(dome: Dome, instant = false) {
    this.goal = dome
    if (instant) Object.assign(this.now, dome)
    else this.jolt = 1
    this.place()
  }

  burst(instant = false) {
    this.burstAt ??= instant ? this.time - 30 : this.time
  }

  /** Vira cúpula de vidro: armação branca e nada de estouro. */
  glaze() {
    const edges = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.004, 5))
    this.mesh.add(new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 })))
  }

  /** Mantém quem joga do lado de dentro. Devolve true se encostou na película. */
  contain(at: THREE.Vector3, dt: number): boolean {
    const { x, z, r } = this.now
    const [dx, dz] = [at.x - x, at.z - z]
    const d = Math.hypot(dx, dz)
    const touching = !this.popped && d > r - 2.2
    if (touching) {
      this.poke.set(at.x, 1.2, at.z, Math.min(1.8, this.poke.w + dt * 7))
      const limit = r - 1.1
      if (d > limit) {
        at.x = x + (dx / d) * limit
        at.z = z + (dz / d) * limit
      }
    } else this.poke.w = Math.max(0, this.poke.w - dt * 8)
    return touching
  }

  private place() {
    const { x, z, r, h } = this.now
    this.mesh.scale.set(r, h, r)
    this.mesh.position.set(x, 0, z)
    if (!this.popped) field.value.set(x, z, r, 0)
  }

  update(dt: number, risk: number, night: number, player: THREE.Vector3) {
    this.time += dt
    const u = this.mesh.material.uniforms
    u.time.value = this.time
    u.heat.value = risk / 100
    u.night.value = night
    this.jolt = Math.max(0, this.jolt - dt * 0.4)
    u.jolt.value = this.jolt * this.jolt
    // Cresce como quem sopra: começa devagar, embala e para macio.
    const left = this.goal.r - this.now.r
    this.speed += (Math.min(1, dt * 1.6)) * (Math.min(1.5, Math.abs(left) * 0.05 + 0.25) - this.speed)
    const k = 1 - Math.exp(-this.speed * 1.5 * dt)
    for (const key of ['x', 'z', 'r', 'h'] as const) this.now[key] += (this.goal[key] - this.now[key]) * k
    this.place()
    if (this.burstAt === null) return
    const t = this.time - this.burstAt
    this.mesh.scale.multiplyScalar(1 + t * 1.4)
    this.mesh.visible = t < 0.16
    field.value.z = Math.min(EVERYTHING, this.now.r + t * t * 260 + t * 60)
    this.flyShards(t)
    this.rainPapers(player)
  }

  private flyShards(t: number) {
    this.shards.visible = t < 9
    if (!this.shards.visible) return
    const { x, z, r, h } = this.now
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    for (let i = 0; i < SHARDS; i++) {
      const { dir, spin } = this.seeds[i]
      const out = 1 + 0.35 * (1 - Math.exp(-t * 1.3))
      q.setFromEuler(new THREE.Euler(t * spin, t * 3, spin))
      const size = 1 + r / 90
      m.compose(new THREE.Vector3(x + dir.x * r * out, Math.max(0.1, dir.y * h * out - t * t * 7), z + dir.z * r * out), q, new THREE.Vector3(size, size, size))
      this.shards.setMatrixAt(i, m)
    }
    this.shards.instanceMatrix.needsUpdate = true
  }

  /** Contratos chovendo em volta do jogador. */
  private rainPapers(player: THREE.Vector3) {
    this.papers.visible = true
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const one = new THREE.Vector3(1, 1, 1)
    const size = 70
    const wrap = (v: number) => ((((v + size / 2) % size) + size) % size) - size / 2
    for (let i = 0; i < PAPERS; i++) {
      const { dir, spin } = this.seeds[i]
      const fall = this.time * (1.8 + (i % 5) * 0.35) + i * 1.7
      const x = player.x + wrap(dir.x * 900 - player.x + Math.sin(this.time + spin) * 1.5)
      const z = player.z + wrap(dir.z * 900 - player.z + Math.cos(this.time * 0.8 + spin) * 1.5)
      q.setFromEuler(new THREE.Euler(this.time * 1.4 + spin, spin, this.time + i))
      m.compose(new THREE.Vector3(x, 26 - (fall % 26), z), q, one)
      this.papers.setMatrixAt(i, m)
    }
    this.papers.instanceMatrix.needsUpdate = true
  }
}
