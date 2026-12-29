import * as THREE from 'three'
import { materials } from './builder'

/** O que todo mundo 3D precisa: renderizador, laço de quadros, tamanho, qualidade e foto. */
export class Viewport {
  readonly scene = new THREE.Scene()
  readonly camera: THREE.PerspectiveCamera
  readonly renderer: THREE.WebGLRenderer
  /** Aparelho de toque: começa com menos nitidez, sombra e gente. */
  readonly small = matchMedia('(pointer: coarse)').matches
  paused = false

  private canvas: HTMLCanvasElement
  private quality: number
  private observer: ResizeObserver
  private sun: THREE.Light | null = null
  private update: (dt: number) => void = () => {}
  private frame = 0
  private last = 0
  private slow = 0

  constructor(canvas: HTMLCanvasElement, fov: number) {
    this.canvas = canvas
    this.camera = new THREE.PerspectiveCamera(fov, 1, 0.3, 2400)
    this.quality = Math.min(devicePixelRatio, this.small ? 1.75 : 2)
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: this.quality < 2, powerPreference: 'high-performance' })
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.12
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap
    this.observer = new ResizeObserver(() => this.resize())
    this.observer.observe(canvas)
    this.resize()
  }

  start(sun: THREE.Light, update: (dt: number) => void) {
    this.sun = sun
    this.update = update
    this.last = performance.now()
    this.loop(this.last)
  }

  private loop = (now: number) => {
    this.frame = requestAnimationFrame(this.loop)
    const raw = (now - this.last) / 1000
    this.last = now
    // O primeiro quadro pode chegar com um horário anterior ao da criação.
    const dt = Math.max(0, Math.min(0.05, raw))
    if (raw < 0.25) this.adapt(raw)
    if (this.paused) return
    this.update(dt)
    this.renderer.render(this.scene, this.camera)
  }

  /** Perde nitidez antes de perder fluidez. */
  private adapt(raw: number) {
    this.slow = raw > 0.026 ? this.slow + raw : Math.max(0, this.slow - raw * 0.5)
    if (this.slow < 2.5) return
    this.slow = 0
    if (this.quality > 1) this.quality = Math.max(1, this.quality - 0.5)
    else if (this.sun?.castShadow) this.sun.castShadow = false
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

  /** Foto em tamanho fixo. `frame` posiciona a câmera já na proporção da foto. */
  photo(width: number, height: number, frame: () => void) {
    this.renderer.setPixelRatio(1)
    this.renderer.setSize(width, height, false)
    this.camera.aspect = width / height
    frame()
    this.camera.updateProjectionMatrix()
    this.renderer.render(this.scene, this.camera)
    const url = this.canvas.toDataURL('image/jpeg', 0.9)
    this.resize()
    return url
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    this.observer.disconnect()
    this.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh || o instanceof THREE.Sprite)) return
      if (o instanceof THREE.Mesh) o.geometry.dispose()
      for (const m of [o.material].flat() as THREE.Material[]) {
        // Os materiais de brinquedo são compartilhados entre os mundos.
        if (m === materials.toy || m === materials.glow) continue
        ;(m as THREE.MeshBasicMaterial).map?.dispose()
        m.dispose()
      }
    })
    this.renderer.dispose()
  }
}
