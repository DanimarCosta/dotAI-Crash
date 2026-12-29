/** Junta teclado, arraste e controle de toque em um só estado de entrada. */
export class Controls {
  /** Direção pedida, de -1 a 1. `y` positivo é para frente. */
  readonly move = { x: 0, y: 0 }
  running = false
  /** Girar a câmera, em radianos acumulados desde a última leitura. */
  private look = { x: 0, y: 0 }
  private jump = false
  private keys = new Set<string>()
  private stick = { x: 0, y: 0 }
  private pointers = new Map<number, { x: number; y: number }>()
  private abort = new AbortController()

  constructor(element: HTMLElement) {
    const on = { signal: this.abort.signal }
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (/^Arrow|^Space$/.test(e.code) && (e.target === document.body || e.target === element)) e.preventDefault()
      if (e.code === 'Space' && !e.repeat) this.jump = true
      this.keys.add(e.code)
    }, on)
    addEventListener('keyup', (e) => this.keys.delete(e.code), on)
    addEventListener('blur', () => this.release(), on)
    element.addEventListener('pointerdown', (e) => {
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      element.setPointerCapture(e.pointerId)
    }, on)
    element.addEventListener('pointermove', (e) => {
      const last = this.pointers.get(e.pointerId)
      if (!last) return
      const k = e.pointerType === 'touch' ? 0.0068 : 0.0048
      this.look.x -= (e.clientX - last.x) * k
      this.look.y += (e.clientY - last.y) * k
      last.x = e.clientX
      last.y = e.clientY
    }, on)
    for (const type of ['pointerup', 'pointercancel'] as const) element.addEventListener(type, (e) => this.pointers.delete(e.pointerId), on)
  }

  setStick(x: number, y: number) {
    this.stick = { x, y }
  }

  requestJump() {
    this.jump = true
  }

  /** Solta tudo: usado ao abrir conversas e menus. */
  release() {
    this.keys.clear()
    this.stick = { x: 0, y: 0 }
    this.jump = false
  }

  read() {
    const k = (...codes: string[]) => (codes.some((c) => this.keys.has(c)) ? 1 : 0)
    let x = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft') + this.stick.x
    let y = k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown') + this.stick.y
    const length = Math.hypot(x, y)
    if (length > 1) {
      x /= length
      y /= length
    }
    this.move.x = x
    this.move.y = y
    this.running = !!k('ShiftLeft', 'ShiftRight') || Math.hypot(this.stick.x, this.stick.y) > 0.8
    const out = { look: { ...this.look }, jump: this.jump, dragging: this.pointers.size > 0 }
    this.look.x = this.look.y = 0
    this.jump = false
    return out
  }

  dispose() {
    this.abort.abort()
  }
}
