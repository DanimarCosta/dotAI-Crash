import * as THREE from 'three'
import type { LotKind, ThreatKind } from '../../engine/blow/config'
import { Builder } from '../builder'
import { createHelicopter } from '../landmarks'
import { labelSprite, sign } from '../textures'

export interface Building {
  root: THREE.Group
  /** Peça que gira sem parar. */
  spin?: THREE.Object3D
}

export function createBuilding(kind: LotKind): Building {
  const root = new THREE.Group()
  if (kind === 'gpu') {
    const b = new Builder().box(5.4, 0.3, 4.4, '#4b4760')
    const lights = new Builder()
    for (const x of [-1.7, 0, 1.7]) {
      b.box(1.4, 3.1, 1.5, '#23202f', x, 0.3, -0.7)
      for (let i = 0; i < 5; i++) lights.box(1, 0.14, 0.05, i % 2 ? '#76ff8a' : '#4de0ff', x, 0.75 + i * 0.5, 0.08)
    }
    b.cyl(0.9, 1.1, 1.5, '#e9ebee', 1.5, 0.3, 1.3, 12).cyl(0.5, 0.5, 1.1, '#c9ccd6', -1.6, 0.3, 1.4, 10)
    const fan = new Builder().box(1.5, 0.06, 0.3, '#8f95a3').box(0.3, 0.06, 1.5, '#8f95a3').mesh()
    fan.position.set(1.5, 1.9, 1.3)
    root.add(b.mesh(), lights.mesh(undefined, false), fan)
    return { root, spin: fan }
  }
  if (kind === 'produto') {
    const b = new Builder()
      .box(5, 0.25, 4, '#e6dfd0').box(4, 1.2, 1.2, '#fff', 0, 0.25, 0.4).box(4.3, 0.16, 1.5, '#ffcf1f', 0, 1.45, 0.4)
      .awning(4.6, 2.2, '#3ddc84', '#ffffff', 0, 2.9, 0.4, 7)
    for (const x of [-2, 2]) for (const z of [-0.5, 1.2]) b.cyl(0.08, 0.08, 2.8, '#8a5d3a', x, 0.25, z, 6)
    b.cyl(0.34, 0.28, 0.7, '#ffe98a', -1, 1.6, 0.4, 10).cyl(0.16, 0.13, 0.35, '#fff', 0.1, 1.6, 0.5, 8).cyl(0.16, 0.13, 0.35, '#fff', 0.6, 1.6, 0.3, 8)
    b.ball(0.5, '#ffcf1f', 0, 4, 0.2, 2)
    const plate = sign('FUNCIONA', 3.4, 0.8, { bg: '#1d9e5b' })
    plate.position.set(0, 0.85, 1.02)
    root.add(b.mesh(), plate)
    return { root }
  }
  if (kind === 'assessoria') {
    const b = new Builder().box(3, 0.3, 3, '#6d4bc4')
    for (const s of [-1, 1]) for (const z of [-1, 1]) b.box(0.22, 4, 0.22, '#c9b8f2', s * 0.9, 0.3, z * 0.9)
    b.box(2.6, 0.25, 2.6, '#6d4bc4', 0, 4.2)
    const horn = new Builder().cyl(1, 0.25, 1.7, '#ff66b2', 0, -0.4, 0.8, 14, { rx: Math.PI / 2 }).box(0.6, 0.6, 0.8, '#fff', 0, -0.1, -0.5).mesh()
    horn.position.y = 5
    root.add(b.mesh(), horn)
    return { root, spin: horn }
  }
  if (kind === 'circular') {
    const ring = new Builder()
      .add(new THREE.TorusGeometry(1.7, 0.32, 8, 20, Math.PI * 0.8), '#7be076').add(new THREE.TorusGeometry(1.7, 0.32, 8, 20, Math.PI * 0.8), '#ffcb2e', 0, 0, 0, { rz: Math.PI })
      .add(new THREE.ConeGeometry(0.75, 1.1, 10), '#7be076', -1.62, 0.55, 0, { rz: Math.PI * 0.95 }).add(new THREE.ConeGeometry(0.75, 1.1, 10), '#ffcb2e', 1.62, -0.55, 0, { rz: -0.05 }).mesh()
    ring.position.y = 3.2
    root.add(new Builder().cyl(1.6, 1.9, 0.8, '#4b4760', 0, 0, 0, 16).cyl(0.2, 0.3, 0.8, '#c9ccd6', 0, 0.8).mesh(), ring)
    return { root, spin: ring }
  }
  const b = new Builder()
  for (const x of [-3, 3]) b.box(0.7, 4.6, 0.7, '#e0b451', x)
  b.box(7.4, 0.5, 0.9, '#e0b451', 0, 4.6)
  const plate = sign('IPO', 5, 1.5, { bg: '#1d1830', fg: '#ffcb2e' })
  plate.position.set(0, 5.9, 0)
  const heli = createHelicopter('#36a9a8', '#ffffff')
  heli.root.position.set(6.4, 0.2, -1)
  heli.root.rotation.y = 0.7
  root.add(b.mesh(), plate, heli.root)
  return { root, spin: heli.rotor }
}

/** Sino do pregão: gira de leve quando está pronto. */
export function createBell() {
  const root = new THREE.Group()
  const frame = new Builder().cyl(2.6, 3, 0.4, '#4b4760', 0, 0, 0, 24)
  for (const x of [-1.7, 1.7]) frame.box(0.32, 4, 0.32, '#8a5d3a', x, 0.4)
  frame.box(4.2, 0.36, 0.5, '#8a5d3a', 0, 4.3)
  const profile = [[0.1, 1.5], [0.55, 1.4], [0.72, 0.9], [0.85, 0.4], [1.2, 0], [1.05, -0.02]].map(([x, y]) => new THREE.Vector2(x, y))
  const bell = new Builder().add(new THREE.LatheGeometry(profile, 20), '#ffcb2e', 0, -1.7, 0).ball(0.24, '#8a5d3a', 0, -1.75, 0).mesh()
  ;(bell.material as THREE.Material) = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.55, roughness: 0.3, side: THREE.DoubleSide, emissive: '#7a5600', emissiveIntensity: 0.4 })
  bell.position.y = 4.2
  root.add(frame.mesh(), bell)
  return { root, bell }
}

/** Todas olham para +z. */
export function createThreat(kind: ThreatKind): THREE.Group {
  const root = new THREE.Group()
  if (kind === 'agulha') {
    root.add(new Builder()
      .add(new THREE.ConeGeometry(0.28, 7, 10), '#e4e8f2', 0, 0, 1, { rx: Math.PI / 2 })
      .add(new THREE.SphereGeometry(1, 14, 10), '#ff4242', 0, 0, -2.7).mesh())
  } else if (kind === 'baleia') {
    const b = new Builder().add(new THREE.SphereGeometry(1.7, 16, 12).scale(1, 0.85, 1.6), '#4a6cf0').add(new THREE.SphereGeometry(1.55, 16, 10).scale(0.95, 0.6, 1.5), '#e8eeff', 0, -0.45, 0.25)
    b.box(2.6, 0.24, 0.9, '#4a6cf0', 0, 0.3, -3.2).box(0.6, 0.6, 1.4, '#4a6cf0', 0, 0, -2.5)
    for (const s of [-1, 1]) b.box(1.3, 0.2, 0.7, '#3b59cc', s * 1.8, -0.5, 0.3, { rz: s * -0.4 }).ball(0.18, '#1d1830', s * 1.05, 0.25, 1.95)
    root.add(b.mesh())
    const tag = labelSprite('GRÁTIS', '#ffcb2e', 1.1)
    tag.position.y = 2.6
    root.add(tag)
  } else if (kind === 'conta') {
    const b = new Builder().box(1.8, 2.3, 0.18, '#fff', 0, 0.7).box(1.4, 0.3, 0.05, '#ff4242', 0, 2.45, 0.1)
    for (let i = 0; i < 4; i++) b.box(1.2, 0.1, 0.05, '#8f8aa8', 0, 1 + i * 0.32, 0.1)
    for (const s of [-1, 1]) b.box(0.2, 0.75, 0.2, '#1d1830', s * 0.45).ball(0.13, '#1d1830', s * 0.35, 2.2, 0.14)
    root.add(b.mesh())
  } else {
    root.add(new Builder().box(3, 0.5, 1.8, '#3a3f4a').box(1.4, 1, 1.1, '#4c5261', 0, 0.5).box(3.6, 0.9, 1.6, '#565d6e', 0, 1.5).mesh())
  }
  return root
}
