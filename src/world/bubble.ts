import * as THREE from 'three'
import { random } from './builder'

const SHARDS = 220
const PAPERS = 420

/** A bolha: enorme, cor-de-rosa e sempre visível. É o medidor de risco da cidade. */
export class SkyBubble {
  readonly group = new THREE.Group()
  readonly mesh: THREE.Mesh<THREE.IcosahedronGeometry, THREE.ShaderMaterial>
  private shards: THREE.InstancedMesh
  private papers: THREE.InstancedMesh
  private seeds: { dir: THREE.Vector3; spin: number }[] = []
  private burstAt: number | null = null
  private time = 0
  private radius = 14
  private base: THREE.Vector3

  constructor(base: THREE.Vector3) {
    this.base = base
    this.mesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1, 24),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { time: { value: 0 }, heat: { value: 0 }, sun: { value: new THREE.Vector3(-0.55, 0.62, 0.56).normalize() } },
        vertexShader: `
          uniform float time, heat; varying vec3 n, p, v;
          void main(){
            p = position; float a = .012 + heat * .03;
            vec3 q = position * (1. + a * (sin(position.y * 5. + time * (1.5 + heat * 9.)) + sin(position.x * 4. - time * (1.1 + heat * 7.))));
            vec4 w = modelMatrix * vec4(q, 1.);
            n = normalize(mat3(modelMatrix) * normal); v = normalize(cameraPosition - w.xyz);
            gl_Position = projectionMatrix * viewMatrix * w;
          }`,
        fragmentShader: `
          uniform float time, heat; uniform vec3 sun; varying vec3 n, p, v;
          vec3 hash(vec3 q){ return fract(sin(vec3(dot(q,vec3(127.1,311.7,74.7)),dot(q,vec3(269.5,183.3,246.1)),dot(q,vec3(113.5,271.9,124.6))))*43758.5453); }
          float cell(vec3 x){ vec3 i=floor(x), f=fract(x); float a=8., b=8.;
            for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int k=-1;k<=1;k++){ vec3 g=vec3(k,y,z); vec3 r=g+hash(i+g)-f; float d=dot(r,r); if(d<a){b=a;a=d;}else if(d<b)b=d; }
            return sqrt(b)-sqrt(a); }
          void main(){
            float f = pow(1. - abs(dot(n, v)), 2.2);
            vec3 calm = vec3(1., .42, .72), hot = vec3(1., .13, .08);
            vec3 c = mix(calm, hot, smoothstep(.35, 1., heat));
            vec3 film = .5 + .5 * cos(6.28 * (vec3(0., .33, .67) + f * 1.4 + p.y * .5 + time * .04));
            c = mix(c, film, .28 * (1. - heat * .7)) + f * .5;
            float spec = pow(max(dot(reflect(-sun, n), v), 0.), 60.);
            c += spec * 1.4;
            float alpha = .42 + f * .5 + heat * .16;
            float reach = smoothstep(.4, 1., heat);
            float line = 1. - smoothstep(0., .035 + .05 * reach, cell(p * 2.6));
            float where = step(1. - reach, .5 + .5 * sin(p.x * 3. + p.y * 2.3 + 1.));
            c = mix(c, vec3(.16, .02, .08), line * where); alpha = max(alpha, line * where);
            gl_FragColor = vec4(c, clamp(alpha + spec, 0., .97));
            #include <colorspace_fragment>
          }`,
      }),
    )
    const rng = random(5)
    const shardMaterial = new THREE.MeshStandardMaterial({ color: '#ff5fa2', side: THREE.DoubleSide, roughness: 0.3 })
    this.shards = new THREE.InstancedMesh(new THREE.CircleGeometry(1.5, 3), shardMaterial, SHARDS)
    this.papers = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.42, 0.58), new THREE.MeshLambertMaterial({ color: '#fff', side: THREE.DoubleSide, emissive: '#998', emissiveIntensity: 0.6 }), PAPERS)
    for (let i = 0; i < PAPERS; i++) {
      this.seeds.push({ dir: new THREE.Vector3(rng() * 2 - 1, rng() * 2 - 0.6, rng() * 2 - 1).normalize().multiplyScalar(0.4 + rng() * 0.6), spin: rng() * 9 })
    }
    this.shards.visible = this.papers.visible = false
    this.shards.frustumCulled = this.papers.frustumCulled = false
    this.group.add(this.mesh, this.shards, this.papers)
  }

  burst(instant = false) {
    this.burstAt ??= instant ? this.time - 30 : this.time
  }

  update(dt: number, risk: number, player: THREE.Vector3) {
    this.time += dt
    const heat = risk / 100
    const u = this.mesh.material.uniforms
    u.time.value = this.time
    u.heat.value = heat
    this.radius += (13 + risk * 0.27 - this.radius) * Math.min(1, dt * 2)
    let r = this.radius
    if (this.burstAt !== null) {
      const t = this.time - this.burstAt
      r *= 1 + t * 2.2
      this.mesh.visible = t < 0.22
      this.flyShards(t)
      this.rainPapers(player)
    }
    const shiver = heat > 0.7 ? Math.sin(this.time * 40) * (heat - 0.7) * 1.2 : 0
    this.mesh.scale.setScalar(r)
    this.mesh.position.set(this.base.x + shiver, this.base.y + this.radius * 0.93 + Math.sin(this.time * 0.8) * 0.8, this.base.z)
  }

  private flyShards(t: number) {
    this.shards.visible = t < 9
    if (!this.shards.visible) return
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    for (let i = 0; i < SHARDS; i++) {
      const { dir, spin } = this.seeds[i]
      const out = this.radius + 95 * (1 - Math.exp(-t * 1.3))
      q.setFromEuler(new THREE.Euler(t * spin, t * 3, spin))
      m.compose(
        new THREE.Vector3(this.base.x + dir.x * out, Math.max(0.1, this.base.y + this.radius + dir.y * out - t * t * 5), this.base.z + dir.z * out), q, new THREE.Vector3(1, 1, 1),
      )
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
