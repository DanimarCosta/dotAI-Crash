import * as THREE from 'three'
import { Builder } from './builder'

/** Quatro humores do mercado: manhã, hora dourada, crepúsculo e a noite do estouro. */
const MOODS = [
  { top: '#2f86dd', low: '#c4ebff', sun: '#fff1d2', power: 2.7, ambient: 1.05, ground: '#9a8a66', night: 0 },
  { top: '#4a7fd0', low: '#ffdba6', sun: '#ffc987', power: 2.6, ambient: 0.95, ground: '#a07a55', night: 0.15 },
  { top: '#3a3378', low: '#ff9068', sun: '#ff9a6b', power: 1.5, ambient: 0.8, ground: '#6b4a5a', night: 0.9 },
  { top: '#150a28', low: '#9c2440', sun: '#ff7f86', power: 1.0, ambient: 0.75, ground: '#4a2238', night: 1.5 },
].map((m) => ({ ...m, top: new THREE.Color(m.top), low: new THREE.Color(m.low), sun: new THREE.Color(m.sun), ground: new THREE.Color(m.ground) }))

const SUN_DIR = new THREE.Vector3(-0.55, 0.62, 0.56).normalize()

export class Sky {
  readonly group = new THREE.Group()
  readonly sun = new THREE.DirectionalLight('#fff', 2.5)
  readonly fog = new THREE.Fog('#c4ebff', 130, 520)
  night = 0
  private hemi = new THREE.HemisphereLight('#fff', '#888', 1)
  private clouds: THREE.InstancedMesh
  private dome: THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>
  private mood = 0
  private envMood = -1
  private pmrem: THREE.PMREMGenerator
  private scene: THREE.Scene

  constructor(scene: THREE.Scene, renderer: THREE.WebGLRenderer, shadows: number) {
    this.scene = scene
    this.pmrem = new THREE.PMREMGenerator(renderer)
    this.dome = new THREE.Mesh(
      new THREE.SphereGeometry(900, 24, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sunColor: { value: new THREE.Color() }, sunDir: { value: SUN_DIR }, night: { value: 0 } },
        vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: `
          varying vec3 d; uniform vec3 top, low, sunColor, sunDir; uniform float night;
          float hash(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.5); }
          void main(){
            vec3 n = normalize(d);
            vec3 c = mix(low, top, pow(clamp(n.y * 1.25 + .02, 0., 1.), .62));
            float s = max(dot(n, sunDir), 0.);
            c += sunColor * (pow(s, 900.) * 1.6 + pow(s, 12.) * .22) * (1. - night * .45);
            float star = step(.9972, hash(floor(n * 190.))) * smoothstep(.12, .5, n.y);
            c += star * clamp(night - .4, 0., 1.);
            gl_FragColor = vec4(c, 1.);
            #include <colorspace_fragment>
          }`,
      }),
    )
    this.dome.renderOrder = -1
    this.sun.castShadow = shadows > 0
    if (shadows) this.sun.shadow.mapSize.set(shadows, shadows)
    const cam = this.sun.shadow.camera
    cam.left = cam.bottom = -62
    cam.right = cam.top = 62
    cam.near = 20
    cam.far = 330
    this.sun.shadow.bias = -0.0006
    this.sun.shadow.normalBias = 0.12

    const puff = new Builder().ball(9, '#fff', 0, 0, 0, 2).ball(7, '#fff', 9, -1, 2, 2).ball(6, '#fff', -9, -1.5, 0, 2).ball(5, '#fff', 15, -2.5, 0, 2).ball(6, '#fff', 3, 1, -6, 2).geometry()
    this.clouds = new THREE.InstancedMesh(puff, new THREE.MeshLambertMaterial({ color: '#fff', emissive: '#fff', emissiveIntensity: 0.25, transparent: true, opacity: 0.92 }), 18)
    const m = new THREE.Matrix4()
    for (let i = 0; i < 18; i++) {
      const a = i * 2.4
      const r = 170 + ((i * 53) % 260)
      const s = 1 + ((i * 37) % 10) / 8
      m.compose(new THREE.Vector3(Math.cos(a) * r, 130 + ((i * 29) % 60), Math.sin(a) * r), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), i), new THREE.Vector3(s * 1.5, s * 0.75, s))
      this.clouds.setMatrixAt(i, m)
    }
    // Nuvens ficam atrás da película.
    this.clouds.renderOrder = -0.8
    this.group.add(this.dome, this.clouds, this.sun, this.sun.target, this.hemi)
    scene.add(this.group)
    scene.fog = this.fog
    this.apply(0)
  }

  /** `target` vai de 0 (manhã) a 3 (noite do estouro). */
  update(dt: number, target: number, focus: THREE.Vector3, eye = focus) {
    this.mood += Math.sign(target - this.mood) * Math.min(Math.abs(target - this.mood), dt * 0.4)
    this.apply(this.mood)
    this.clouds.rotation.y += dt * 0.004
    this.dome.position.copy(eye)
    // Arredondar evita que as sombras "nadem" enquanto o jogador anda.
    const x = Math.round(focus.x / 2) * 2
    const z = Math.round(focus.z / 2) * 2
    this.sun.target.position.set(x, 0, z)
    this.sun.position.set(x, 0, z).addScaledVector(SUN_DIR, 170)
    if (Math.abs(this.mood - this.envMood) > 0.3) this.bakeEnvironment()
  }

  jump(target: number) {
    this.mood = target
    this.apply(target)
    this.bakeEnvironment()
  }

  private apply(mood: number) {
    const i = Math.min(MOODS.length - 2, Math.floor(mood))
    const [a, b, t] = [MOODS[i], MOODS[i + 1], mood - i]
    const mix = (k: 'power' | 'ambient' | 'night') => a[k] + (b[k] - a[k]) * t
    const u = this.dome.material.uniforms
    u.top.value.lerpColors(a.top, b.top, t)
    u.low.value.lerpColors(a.low, b.low, t)
    u.sunColor.value.lerpColors(a.sun, b.sun, t)
    this.night = u.night.value = mix('night')
    this.fog.color.copy(u.low.value)
    this.sun.color.copy(u.sunColor.value)
    this.sun.intensity = mix('power')
    this.hemi.color.lerpColors(a.top, b.top, t).lerp(new THREE.Color('#fff'), 0.6)
    this.hemi.groundColor.lerpColors(a.ground, b.ground, t)
    this.hemi.intensity = mix('ambient')
    ;(this.clouds.material as THREE.MeshLambertMaterial).emissive.copy(u.low.value)
  }

  /** Reflexos dos vidros vêm do próprio céu. */
  private bakeEnvironment() {
    this.envMood = this.mood
    const temp = new THREE.Scene()
    const parent = this.dome.parent
    const position = this.dome.position.clone()
    this.dome.position.set(0, 0, 0)
    temp.add(this.dome)
    const old = this.scene.environment
    this.scene.environment = this.pmrem.fromScene(temp, 0, 1, 1000).texture
    this.scene.environmentIntensity = 0.45
    old?.dispose()
    parent?.add(this.dome)
    this.dome.position.copy(position)
  }
}
