import * as THREE from 'three'
import type { CharacterId } from '../data/characters'
import { Builder, type Hex } from './builder'

const INK = '#1d1830'

interface Look {
  skin: Hex
  top: Hex
  arms?: Hex
  legs: Hex
  shoes?: Hex
  /** Cabelo, rosto e acessórios. A cabeça vai de y=0 a 0.6, com a frente em +z. */
  head: (b: Builder) => void
  torso?: (b: Builder) => void
}

const cap = (b: Builder, color: Hex, top = 0.12) => {
  b.box(0.68, top, 0.64, color, 0, 0.56, -0.01)
  b.box(0.68, 0.36, 0.14, color, 0, 0.26, -0.27)
}
const glasses = (b: Builder, color: Hex = INK) => {
  for (const x of [-0.15, 0.15]) {
    b.box(0.22, 0.19, 0.03, color, x, 0.22, 0.29)
    b.box(0.15, 0.12, 0.03, '#eaf6ff', x, 0.255, 0.3)
  }
}
const smile = (b: Builder, w = 0.2) => b.box(w, 0.07, 0.03, '#fff', 0, 0.08, 0.285)

const LOOKS: Record<CharacterId, Look> = {
  voce: {
    skin: '#c98a5b', top: '#ffffff', legs: '#3b5b9a', shoes: '#ffffff',
    head: (b) => { cap(b, '#3a2418', 0.08); b.box(0.7, 0.15, 0.66, '#ffcb2e', 0, 0.55); b.box(0.6, 0.06, 0.28, '#ffcb2e', 0, 0.55, 0.42); b.ball(0.1, '#6fd06b', 0, 0.74) },
    torso: (b) => { b.box(0.5, 0.5, 0.05, '#ffcb2e', 0, 0.02, 0.19); b.box(0.2, 0.16, 0.06, '#fff', 0, 0.1, 0.2) },
  },
  dante: {
    skin: '#e3ad82', top: '#22335e', legs: '#1b294d', shoes: '#5a3320',
    head: (b) => { cap(b, '#2a1c17', 0.16); b.box(0.5, 0.1, 0.18, '#2a1c17', 0.06, 0.6, 0.2, { rx: -0.3 }); smile(b, 0.3) },
    torso: (b) => { b.box(0.18, 0.42, 0.04, '#fff', 0, 0.2, 0.18); b.box(0.12, 0.08, 0.05, '#ff7a59', 0.19, 0.42, 0.18) },
  },
  cida: {
    skin: '#b97a50', top: '#ff8fc4', legs: '#7a4f9c', shoes: '#5a3320',
    head: (b) => { cap(b, '#cfd2da', 0.13); b.ball(0.2, '#cfd2da', 0, 0.8, -0.12); glasses(b, '#8a4a6a') },
    torso: (b) => { b.box(0.52, 0.52, 0.05, '#fff', 0, 0, 0.19); b.ball(0.08, '#ffcb2e', 0, 0.3, 0.22) },
  },
  couro: {
    skin: '#eec39a', top: '#2f2b40', legs: '#22202e', shoes: '#111018',
    head: (b) => { cap(b, '#d5d8e0', 0.14); glasses(b); smile(b, 0.16) },
    torso: (b) => { b.box(0.05, 0.56, 0.04, '#d9dce6', 0, 0.02, 0.19); for (const s of [-1, 1]) b.box(0.16, 0.28, 0.05, '#625d7d', s * 0.12, 0.34, 0.19, { rz: s * 0.45 }) },
  },
  sammy: {
    skin: '#f6d0ae', top: '#36a9a8', legs: '#4a5568', shoes: '#ffffff',
    head: (b) => { cap(b, '#7d5231', 0.16); for (const x of [-0.22, -0.04, 0.16]) b.box(0.18, 0.16, 0.16, '#7d5231', x, 0.6, 0.2, { rz: x }) },
    torso: (b) => { b.box(0.3, 0.14, 0.05, '#2b8786', 0, 0.06, 0.19) },
  },
  leo: {
    skin: '#e0a878', top: '#1f1b2e', legs: '#3d3748', shoes: '#111018',
    head: (b) => { cap(b, '#4d3526', 0.12); b.box(0.42, 0.18, 0.1, '#efe6da', 0, -0.05, 0.26) },
    torso: (b) => { b.box(0.4, 0.12, 0.34, '#1f1b2e', 0, 0.58) },
  },
  masa: {
    skin: '#f3cb9f', top: '#34508c', legs: '#2a4072', shoes: '#22202e',
    head: (b) => { for (const s of [-1, 1]) b.box(0.08, 0.3, 0.4, '#aeb4c0', s * 0.33, 0.2, -0.08); smile(b, 0.28) },
    torso: (b) => { b.box(0.16, 0.4, 0.04, '#fff', 0, 0.2, 0.18); b.box(0.09, 0.42, 0.05, '#ff4242', 0, 0.12, 0.19) },
  },
  urso: {
    skin: '#e6b995', top: '#7a5233', legs: '#5f6b7a', shoes: '#8a5d3a',
    head: (b) => { cap(b, '#8a5d3a', 0.18); for (const s of [-1, 1]) b.ball(0.15, '#8a5d3a', s * 0.28, 0.76); glasses(b) },
    torso: (b) => { b.box(0.34, 0.36, 0.05, '#a87a50', 0, 0.06, 0.19) },
  },
  geronimo: {
    skin: '#d8d2cb', top: '#7d8494', legs: '#6a7080', shoes: '#3a3f4a',
    head: (b) => { cap(b, '#f0f1f4', 0.1); glasses(b, '#4c5261') },
    torso: (b) => { b.box(0.16, 0.4, 0.04, '#e6e8ee', 0, 0.2, 0.18); b.box(0.08, 0.42, 0.05, '#4c5261', 0, 0.12, 0.19) },
  },
  bia: {
    skin: '#8a5636', top: '#6d4bc4', legs: '#2b2a3a', shoes: '#ffcb2e',
    head: (b) => { for (const [x, y, z, r] of [[-0.3, 0.45, -0.08, 0.27], [0.3, 0.45, -0.08, 0.27], [0, 0.66, -0.06, 0.34], [0, 0.35, -0.3, 0.3]]) b.ball(r, '#2b1a22', x, y, z) },
    torso: (b) => { b.box(0.2, 0.14, 0.05, '#fff', 0.14, 0.3, 0.19); b.box(0.24, 0.18, 0.16, '#33303f', -0.1, 0.12, 0.24) },
  },
  favorino: {
    skin: '#f0c7a2', top: '#5a3d2b', legs: '#c9b083', shoes: '#3a2418',
    head: (b) => { cap(b, '#8b6b4a', 0.13); b.box(0.36, 0.08, 0.06, '#8b6b4a', 0, 0.12, 0.29) },
    torso: (b) => { b.box(0.18, 0.42, 0.04, '#fff', 0, 0.2, 0.18); b.box(0.24, 0.1, 0.07, '#ff4242', 0, 0.5, 0.19) },
  },
  nilo: {
    skin: '#c99068', top: '#2f5d73', legs: '#24485a', shoes: '#22202e',
    head: (b) => { cap(b, '#e9ebee', 0.12); b.box(0.44, 0.09, 0.06, '#e9ebee', 0, 0.13, 0.29); smile(b, 0.2) },
    torso: (b) => { b.box(0.18, 0.42, 0.04, '#fff', 0, 0.2, 0.18); b.box(0.66, 0.14, 0.4, '#ffd23f', 0, 0.2, 0, { rz: -0.7 }) },
  },
  dario: {
    skin: '#f4cfb0', top: '#d9764f', legs: '#5a5148', shoes: '#ffffff',
    head: (b) => { cap(b, '#5a3a2a', 0.1); for (const [x, z] of [[-0.2, 0.18], [0, 0.22], [0.2, 0.18], [-0.12, -0.1], [0.14, -0.1]]) b.ball(0.15, '#5a3a2a', x, 0.64, z); glasses(b) },
    torso: (b) => { b.box(0.22, 0.1, 0.05, '#fff', 0, 0.42, 0.18) },
  },
}

export interface Puppet {
  root: THREE.Group
  head: THREE.Mesh
  torso: THREE.Mesh
  arms: [THREE.Mesh, THREE.Mesh]
  legs: [THREE.Mesh, THREE.Mesh]
}

const HIP = 0.5
const SHOULDER = 1.06

export function createPuppet(id: CharacterId): Puppet {
  const look = LOOKS[id]
  const limb = (h: number, w: number, color: Hex, tip: Hex, tipH: number, tipD = w) =>
    new Builder().box(w, h - tipH, w, color, 0, -h + tipH).box(w * 1.04, tipH, tipD, tip, 0, -h, (tipD - w) / 2).mesh()

  const head = new Builder().box(0.62, 0.58, 0.56, look.skin)
  for (const x of [-0.14, 0.14]) head.box(0.08, 0.12, 0.03, INK, x, 0.25, 0.28)
  look.head(head)
  const torso = new Builder().box(0.62, 0.62, 0.36, look.top)
  look.torso?.(torso)

  const p: Puppet = {
    root: new THREE.Group(),
    head: head.mesh(),
    torso: torso.mesh(),
    arms: [limb(0.56, 0.17, look.arms ?? look.top, look.skin, 0.13), limb(0.56, 0.17, look.arms ?? look.top, look.skin, 0.13)],
    legs: [limb(HIP, 0.24, look.legs, look.shoes ?? INK, 0.12, 0.34), limb(HIP, 0.24, look.legs, look.shoes ?? INK, 0.12, 0.34)],
  }
  p.torso.position.y = HIP
  p.head.position.y = HIP + 0.63
  p.arms.forEach((a, i) => a.position.set(i ? 0.4 : -0.4, SHOULDER, 0))
  p.legs.forEach((l, i) => l.position.set(i ? 0.16 : -0.16, HIP, 0))
  p.root.add(p.head, p.torso, ...p.arms, ...p.legs)
  p.root.scale.setScalar(1.12)
  return p
}

export type Pose = 'parado' | 'andando' | 'patinete' | 'falando' | 'panico' | 'festa'

/** Anima por fórmula: nenhum arquivo de animação. */
export function animate(p: Puppet, pose: Pose, time: number, speed = 0) {
  const swing = Math.sin(time * (6 + speed * 0.9))
  const [la, ra] = p.arms
  const [ll, rl] = p.legs
  p.torso.rotation.set(0, 0, 0)
  p.head.rotation.set(0, 0, 0)
  la.rotation.set(0, 0, -0.08)
  ra.rotation.set(0, 0, 0.08)
  ll.rotation.x = rl.rotation.x = 0
  const breathe = Math.sin(time * 2.2) * 0.012
  p.torso.scale.y = 1 + breathe
  switch (pose) {
    case 'andando': {
      const a = Math.min(1, speed / 5) * 0.85
      ll.rotation.x = swing * a
      rl.rotation.x = -swing * a
      la.rotation.x = -swing * a
      ra.rotation.x = swing * a
      p.torso.rotation.x = Math.min(0.2, speed * 0.02)
      p.head.position.y = HIP + 0.63 + Math.abs(swing) * 0.03
      break
    }
    case 'patinete':
      la.rotation.x = ra.rotation.x = -1.15
      rl.rotation.x = 0.25
      p.torso.rotation.x = 0.1
      break
    case 'falando':
      ra.rotation.x = -0.7 + Math.sin(time * 5) * 0.35
      la.rotation.x = -0.25 + Math.sin(time * 3.4) * 0.2
      p.head.rotation.z = Math.sin(time * 4) * 0.05
      p.head.rotation.x = Math.sin(time * 6) * 0.05
      break
    case 'panico':
      la.rotation.x = ra.rotation.x = -2.8 + Math.sin(time * 14) * 0.25
      p.head.rotation.y = Math.sin(time * 7) * 0.5
      break
    case 'festa':
      la.rotation.x = ra.rotation.x = -2.6
      la.rotation.z = -0.4 + swing * 0.2
      ra.rotation.z = 0.4 + swing * 0.2
      break
    default:
      p.head.rotation.y = Math.sin(time * 0.6) * 0.25
      la.rotation.x = Math.sin(time * 1.3) * 0.05
  }
}
