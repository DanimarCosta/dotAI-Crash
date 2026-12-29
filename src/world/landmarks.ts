import * as THREE from 'three'
import { Builder, materials } from './builder'
import type { Site } from './city'
import { BANK, LANDMARKS } from './map'
import { sign } from './textures'

export type Animated = (time: number, night: number) => void

/** Placa de texto presa à cena, de frente para o sul. */
function plate(site: Site, text: string, x: number, y: number, z: number, w: number, h: number, opts = {}) {
  const s = sign(text, w, h, opts)
  s.position.set(x, y, z)
  site.scene.add(s)
  return s
}

/** Banco Vulcão: torre preta e dourada, com lava (de LED) no telhado. */
function bank(site: Site) {
  const { x, z, w, d } = BANK
  const { toy, glow, facades, solid } = site
  toy.box(w + 2, 0.5, d + 2, '#d8b25a', x, 0.1, z)
  toy.box(w, 7, d, '#231c2b', x, 0.5, z)
  for (let i = -3; i <= 3; i++) if (i) toy.cyl(0.7, 0.8, 6.6, '#e0b451', x + i * 4, 0.5, z + d / 2 + 0.6, 12)
  toy.box(w + 2, 1.2, 3, '#e0b451', x, 7.1, z + d / 2)
  glow.box(4.6, 4.6, 0.2, '#ffcf87', x, 0.6, z + d / 2 + 0.1)
  toy.box(0.3, 4.6, 0.4, '#231c2b', x, 0.6, z + d / 2 + 0.2)
  let y = 7.5
  for (const [s, h] of [[24, 23.8], [20.5, 17], [17, 13.6]]) {
    facades.box('vidro', s, h, s, '#5a4a63', x, y, z)
    for (const k of [-1, 1]) toy.box(0.7, h, 0.7, '#e0b451', x + (k * s) / 2, y, z + s / 2)
    y += h
    toy.box(s + 0.8, 0.6, s + 0.8, '#e0b451', x, y - 0.3, z)
  }
  // Cratera
  toy.add(new THREE.CylinderGeometry(6, 12.5, 13, 9, 1, true), '#3a2430', x, y + 6.5, z)
  glow.cyl(5.7, 5.7, 0.4, '#ff7a2e', x, y + 11.6, z, 9)
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.3
    const len = 5 + ((i * 3) % 5)
    glow.box(1, len, 0.5, i % 2 ? '#ff5a1f' : '#ffb23e', x + Math.sin(a) * (12.7 - (12.6 - len / 2) * 0.5), y + 12.7 - len, z + Math.cos(a) * (12.7 - (12.6 - len / 2) * 0.5), { ry: a, rx: -0.46 })
  }
  plate(site, 'BANCO VULCÃO', x, 9.6, z + 12.2 + 0.1, 17, 2.6, { bg: '#231c2b', fg: '#ffcf4d' })
  plate(site, '150% DO CDI', x, 24, z + 12.15, 13, 3.4, { bg: '#d3322f', fg: '#fff', sub: 'confie' })
  solid(x, z, w, d, 62)
  // Porta lateral do cofre
  toy.box(0.5, 4.4, 4, '#8f95a3', x + w / 2 + 0.1, 0.4, z).cyl(0.9, 0.9, 0.5, '#e0b451', x + w / 2 + 0.5, 2, z, 10, { rz: Math.PI / 2 })

  const smoke = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: '#8a7f8f', transparent: true, opacity: 0.55, depthWrite: false }), 9)
  smoke.frustumCulled = false
  site.scene.add(smoke)
  const m = new THREE.Matrix4()
  site.animated.push((time) => {
    for (let i = 0; i < 9; i++) {
      const t = (time * 0.12 + i / 9) % 1
      const s = (1.5 + t * 5) * Math.sin(Math.PI * Math.min(1, t * 1.15))
      m.makeScale(s, s, s).setPosition(x + 11 + t * 13 + Math.sin(i * 9 + time * 0.3) * 1.5, y + 11 + t * 22, z - 6)
      smoke.setMatrixAt(i, m)
    }
    smoke.instanceMatrix.needsUpdate = true
  })
}

/** CouroChips: uma jaqueta de couro de catorze andares. */
function couro(site: Site) {
  const { x, z } = LANDMARKS.couro
  const { toy, glow, facades, solid } = site
  facades.box('faixa', 26, 40.8, 24, '#4a4460', x, 0.1, z)
  const front = z + 12
  toy.box(28, 5, 26, '#221e2e', x, 0.1, z)
  toy.box(1.1, 41, 0.6, '#d9dce6', x, 0.1, front + 0.2)
  for (let y = 1; y < 40; y += 1.3) toy.box(2, 0.45, 0.7, '#a7adbb', x, y, front + 0.3)
  toy.box(2.4, 3.4, 1, '#ffcb2e', x, 22, front + 0.7)
  for (const s of [-1, 1]) {
    toy.box(5, 17, 1, '#6a6488', x + s * 5, 25, front + 0.6, { rz: s * 0.42 })
    toy.box(5, 12, 12, '#332e42', x + s * 14.6, 25, z, { rz: s * 0.16 })
    toy.box(6.4, 0.6, 0.8, '#a7adbb', x + s * 7.4, 12, front + 0.3, { rz: s * 0.2 })
  }
  toy.box(17, 2.6, 16, '#3d8a22', x, 41, z).box(12.5, 1.2, 11.5, '#8ee04e', x, 43.6, z).box(7, 0.8, 6.5, '#1f2b1c', x, 44.8, z)
  for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) {
    toy.box(1, 0.9, 3, '#e0b451', x + i * 2.3, 41.4, z + s * 9)
    toy.box(3, 0.9, 1, '#e0b451', x + s * 9.6, 41.4, z + i * 2.1)
  }
  glow.box(4.4, 4, 0.2, '#c6ffa1', x, 0.4, z + 13.1)
  plate(site, 'CouroChips', x, 7.4, front + 1.3, 15, 2.8, { bg: '#1c1927', fg: '#8ee04e' })
  solid(x, z, 28, 26, 41)
}

/** ClosedAI: um templo branco fechado com cadeado. */
function closed(site: Site) {
  const { x, z } = LANDMARKS.sammy
  const { toy, glow, facades, solid } = site
  for (let i = 0; i < 3; i++) toy.box(32 - i * 2, 0.5, 30 - i * 2, '#e8edf0', x, 0.1 + i * 0.5, z)
  facades.box('faixa', 25, 27.2, 22, '#ffffff', x, 1.6, z)
  toy.box(27, 1.6, 24, '#5fd4d0', x, 28.8, z)
  for (let i = -3; i <= 3; i++) if (i) toy.cyl(0.8, 0.95, 9, '#ffffff', x + i * 3.6, 1.6, z + 12.6, 12)
  toy.box(28, 1.6, 4, '#ffffff', x, 10.6, z + 12.4)
  // O cadeado
  const lock = new Builder()
  lock.box(12, 9.5, 5, '#ffcb2e', 0, 0, 0).cyl(1.4, 1.4, 0.6, '#1d1830', 0, 4.4, 2.6, 14, { rx: Math.PI / 2 }).box(1.2, 3, 0.6, '#1d1830', 0, 1.8, 2.6)
  lock.add(new THREE.TorusGeometry(4, 1.05, 10, 20, Math.PI), '#d9dce6', 0, 10.6, 0)
  for (const s of [-1, 1]) lock.cyl(1.05, 1.05, 2, '#d9dce6', s * 4, 9.1, 0, 10)
  const mesh = lock.mesh()
  mesh.position.set(x, 30.4, z)
  site.scene.add(mesh)
  site.animated.push((time) => void (mesh.rotation.y = Math.sin(time * 0.4) * 0.35))
  glow.box(5, 5, 0.2, '#c4fffb', x, 1.6, z + 11.1)
  plate(site, 'ClosedAI', x, 11.5, z + 14.5, 14, 1.9, { bg: '#ffffff', fg: '#1c7a78' })
  plate(site, 'O N G', x - 7.5, 21, z + 11.1, 7, 3, { bg: '#ffffff', fg: '#9aa5ad' })
  toy.box(9, 0.5, 0.3, '#ff4242', x - 7.5, 20.6, z + 11.3, { rz: 0.36 })
  solid(x, z, 30, 28, 29)
}

/** Fundo Sem Fundo: um cofre dourado com um buraco no telhado. */
function fundo(site: Site) {
  const { x, z } = LANDMARKS.masa
  const { toy, glow, solid } = site
  toy.box(28, 26, 26, '#f0b429', x, 0.1, z).box(30, 1.6, 28, '#c98a1b', x, 0.1, z)
  for (const [w, d, dx, dz] of [[30, 6, 0, 11], [30, 6, 0, -11], [6, 28, 12, 0], [6, 28, -12, 0]]) toy.box(w, 3, d, '#ffd968', x + dx, 26, z + dz)
  glow.box(18, 0.2, 16, '#120a1e', x, 26.3, z)
  toy.add(new THREE.CylinderGeometry(9, 9, 1.8, 28).rotateX(Math.PI / 2), '#ffe59a', x, 14, z + 13.6)
  toy.add(new THREE.CylinderGeometry(7.2, 7.2, 1, 28).rotateX(Math.PI / 2), '#d99a1c', x, 14, z + 14.6)
  const wheel = new Builder()
  wheel.add(new THREE.TorusGeometry(3.6, 0.5, 8, 24), '#fff1bd').cyl(0.9, 0.9, 1, '#fff1bd', 0, -0.5, 0, 12, { rx: Math.PI / 2 })
  for (let i = 0; i < 3; i++) wheel.box(0.6, 8.6, 0.5, '#fff1bd', 0, -4.3, 0, { rz: (i * Math.PI) / 3 })
  const mesh = wheel.mesh()
  mesh.position.set(x, 14, z + 15.5)
  site.scene.add(mesh)
  site.animated.push((time) => void (mesh.rotation.z = time * 0.35))
  plate(site, 'FUNDO SEM FUNDO', x, 25, z + 13.2, 22, 2.6, { bg: '#c98a1b', fg: '#fff8dc' })
  solid(x, z, 30, 28, 29)

  // Dinheiro caindo dentro do buraco, sem parar.
  const bills = new THREE.InstancedMesh(new THREE.BoxGeometry(2, 0.12, 1), new THREE.MeshLambertMaterial({ color: '#7be076' }), 16)
  bills.frustumCulled = false
  site.scene.add(bills)
  const m = new THREE.Matrix4()
  site.animated.push((time) => {
    for (let i = 0; i < 16; i++) {
      const t = (time * 0.16 + i / 16) % 1
      m.makeRotationFromEuler(new THREE.Euler(time + i, i, time * 0.7)).setPosition(x + Math.sin(i * 5) * 6, 50 - t * 24, z + Math.cos(i * 7) * 5)
      bills.setMatrixAt(i, m)
    }
    bills.instanceMatrix.needsUpdate = true
  })
}

/** Nuvem Carnê: o maior galpão vazio do hemisfério. */
function nuvem(site: Site) {
  const { x, z } = LANDMARKS.leo
  const { toy, glow, solid } = site
  toy.box(48, 12, 34, '#ef8243', x, 0.1, z).box(49, 1.2, 35, '#c9602b', x, 12, z)
  for (let i = -5; i <= 5; i++) toy.box(0.5, 12, 0.5, '#c9602b', x + i * 4.6, 0.1, z + 17.1)
  for (const dx of [-15, 15]) {
    toy.box(9, 7, 0.4, '#4a3f66', x + dx, 0.1, z + 17.2)
    for (let y = 1; y < 7; y += 1.1) toy.box(9, 0.2, 0.5, '#6b5d92', x + dx, y, z + 17.3)
  }
  glow.box(3.4, 4, 0.2, '#ffe2bd', x, 0.2, z + 17.2)
  for (let i = -2; i <= 2; i++) toy.cyl(1.6, 1.9, 2.6, '#d9dce6', x + i * 8, 13.2, z - 6, 12)
  plate(site, 'NUVEM CARNÊ', x, 9.6, z + 17.6, 18, 3, { bg: '#2c2440', fg: '#ffffff', sub: 'servidores em 480x' })
  toy.box(0.5, 3.6, 2.6, '#8f95a3', x - 24.2, 0.1, z)
  solid(x, z, 48, 34, 13)
  const cloud = new Builder().ball(6, '#fff', 0, 0, 0, 2).ball(4.6, '#fff', 6.4, -1, 0.5, 2).ball(4.4, '#fff', -6.4, -1.2, 0, 2).ball(3.4, '#fff', 11, -2, 0, 2).ball(3.2, '#fff', -10.6, -2.2, 0.4, 2).mesh()
  site.scene.add(cloud)
  const tag = sign('480x', 6, 2.6, { bg: '#ffe14d', fg: '#1d1830' })
  cloud.add(tag)
  tag.position.set(9, -4.6, 3.6)
  tag.rotation.z = -0.12
  site.animated.push((time) => void cloud.position.set(x, 24 + Math.sin(time * 0.7) * 0.9, z))
}

/** Antro Ético: capelinha de tijolo coberta de avisos. */
function antro(site: Site) {
  const { x, z } = LANDMARKS.dario
  const { toy, glow, solid } = site
  toy.box(20, 9, 20, '#d9764f', x, 0.1, z)
  toy.add(new THREE.CylinderGeometry(0.1, 15.4, 8, 4, 1).rotateY(Math.PI / 4), '#a34a2a', x, 13.1, z)
  toy.box(5, 17, 5, '#e58a62', x, 0.1, z + 9).add(new THREE.ConeGeometry(4.2, 6, 4).rotateY(Math.PI / 4), '#a34a2a', x, 20, z + 9)
  glow.cyl(1.3, 1.3, 0.2, '#fff1cf', x, 13, z + 11.6, 16, { rx: Math.PI / 2 })
  toy.box(2.6, 4, 0.3, '#6b3520', x, 0.1, z + 11.6)
  plate(site, 'ANTRO ÉTICO', x, 6.4, z + 11.7, 4.8, 1.3, { bg: '#f8eadb', fg: '#a34a2a' })
  const notes = ['CUIDADO: PISO MORAL', 'AVISO 1 DE 84', 'PODE CONTER ERROS', 'PENSE ANTES', 'BEBA ÁGUA', 'AVISO SOBRE AVISOS']
  notes.forEach((t, i) => {
    const s = plate(site, t, x + (i % 2 ? 1 : -1) * (4.6 + Math.floor(i / 2) * 1.6), 2.2 + (i % 3) * 2, z + 10.1, 3.2, 1.2, { bg: i % 2 ? '#ffe14d' : '#fff', fg: '#1d1830' })
    s.rotation.z = ((i * 37) % 10) / 50 - 0.1
  })
  solid(x, z + 1, 20, 22, 14)
}

/** Banco Central: concreto, silêncio e uma impressora gigante. */
function central(site: Site) {
  const { x, z } = LANDMARKS.geronimo
  const { toy, glow, facades, solid } = site
  toy.box(40, 0.6, 32, '#b8bbc4', x, 0.1, z)
  facades.box('concreto', 14, 40.8, 14, '#b9bdc8', x - 10, 0.7, z - 4)
  facades.box('concreto', 14, 30.6, 14, '#a4a9b6', x + 10, 0.7, z - 4)
  toy.box(36, 9, 16, '#9aa0ae', x, 0.7, z + 6).box(38, 1.4, 18, '#7d8494', x, 9.7, z + 6)
  toy.box(20, 0.9, 0.6, '#33303f', x, 6.8, z + 14.1)
  glow.box(4, 4.4, 0.2, '#e8f0ff', x, 0.7, z + 14.1)
  const paper = new Builder().box(16, 0.12, 9, '#ffffff', 0, 0, 0).box(12, 0.14, 0.5, '#b9bdc8', 0, 0, -2).box(9, 0.14, 0.5, '#b9bdc8', 0, 0, -0.5).mesh()
  paper.rotation.x = 0.5
  site.scene.add(paper)
  site.animated.push((time) => {
    const t = (time * 0.12) % 1
    paper.position.set(x, 7 - t * 2.2, z + 11 + t * 6.5)
    paper.visible = t < 0.96
  })
  plate(site, 'BANCO CENTRAL', x, 10.5, z + 15.2, 16, 1.4, { bg: '#7d8494', fg: '#ffffff' })
  solid(x, z + 1, 38, 28, 20)
}

function urso(site: Site) {
  const { x, z } = LANDMARKS.urso
  const { toy, glow, solid } = site
  toy.box(13, 5, 11, '#6b7a5a', x, 0.1, z).add(new THREE.CylinderGeometry(0.4, 9.4, 4, 4).rotateY(Math.PI / 4), '#3f4a38', x, 7.1, z)
  for (const [dx, h] of [[-4, 7], [-1, 9.5], [3, 6]]) toy.cyl(0.08, 0.1, h, '#aeb4c0', x + dx, 5, z, 5).ball(0.3, '#ff4242', x + dx, 5 + h, z)
  toy.add(new THREE.SphereGeometry(2, 12, 6, 0, Math.PI * 2, 0, 1.1).rotateX(1.1), '#d9dce6', x + 4.5, 8.6, z + 2)
  for (const s of [-1, 1]) toy.box(2.6, 1.8, 0.2, '#4a3524', x + s * 4, 2, z + 5.6).box(3, 0.3, 0.3, '#c99b63', x + s * 4, 2.7, z + 5.7, { rz: s * 0.3 })
  toy.box(3, 0.5, 4, '#5a5148', x, 0.1, z + 7.4)
  glow.box(2, 2.8, 0.2, '#ffb04a', x, 0.2, z + 5.6)
  plate(site, 'É BOLHA', x, 4.4, z + 5.75, 4.4, 1.1, { bg: '#fff', fg: '#d3322f' })
  solid(x, z, 13, 11, 6)
}

function bistro(site: Site) {
  const { x, z } = LANDMARKS.bistro
  const { toy, glow, solid } = site
  toy.box(20, 6, 9, '#7c2f3b', x, 0.1, z).box(21, 0.8, 10, '#5b1f2a', x, 6, z)
  glow.box(7, 2.8, 0.2, '#ffd9a0', x - 5, 1.4, z - 4.6).box(7, 2.8, 0.2, '#ffd9a0', x + 5, 1.4, z - 4.6)
  for (let i = 0; i < 9; i++) toy.box(2.3, 0.15, 3, i % 2 ? '#fff6e8' : '#b23a48', x - 9.2 + i * 2.3, 4.6, z - 5.8, { rx: -0.3 })
  const s = plate(site, 'BISTRÔ DO FAVOR', x, 5.7, z - 5.1, 9, 1.2, { bg: '#5b1f2a', fg: '#ffd9a0' })
  s.rotation.y = Math.PI
  for (const [dx, dz] of [[-7, -9.5], [-1.5, -10.5], [11, -10]]) {
    toy.cyl(1, 1, 0.12, '#fff', x + dx, 1, z + dz, 14).cyl(0.1, 0.1, 1, '#33303f', x + dx, 0.1, z + dz, 6)
    for (const k of [-1, 1]) toy.box(0.7, 0.6, 0.7, '#b23a48', x + dx + k * 1.5, 0.1, z + dz)
  }
  solid(x, z, 21, 10, 7)
  // O touro-limão: monumento oficial da cidade.
  const [mx, mz] = [0, 33]
  site.pivot(mx, mz)
  toy.cyl(4.6, 5, 1.4, '#cfc6b4', mx, 0.1, mz, 24).cyl(3.4, 3.8, 1, '#e6decd', mx, 1.5, mz, 24)
  const bull = new Builder()
  bull.add(new THREE.SphereGeometry(2, 20, 14).scale(1.45, 1, 1), '#ffc928').ball(0.5, '#ffc928', -2.9, 0, 0, 2)
  for (const sx of [-1.4, 1.3]) for (const sz of [-0.8, 0.8]) bull.cyl(0.36, 0.3, 1.8, '#e0a81c', sx, -3, sz, 8)
  bull.add(new THREE.SphereGeometry(1.1, 16, 12), '#ffd34d', 3, 0.9, 0).box(0.5, 0.7, 1.1, '#e0a81c', 3.9, 0.2, 0)
  for (const s2 of [-1, 1]) {
    bull.add(new THREE.ConeGeometry(0.28, 1.5, 8), '#fff6e0', 3, 2, s2 * 1.05, { rx: s2 * 0.6 }).ball(0.15, '#1d1830', 3.95, 1.2, s2 * 0.45)
  }
  const mesh = bull.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.55, roughness: 0.28 }))
  mesh.position.set(mx, 5.4, mz)
  mesh.rotation.y = 0.7
  site.scene.add(mesh)
  solid(mx, mz, 7, 7, 7)
}

function journal(site: Site) {
  const { x, z } = LANDMARKS.bia
  const { toy, glow, facades, solid } = site
  facades.box('concreto', 24, 20.4, 22, '#efe6d6', x, 0.1, z)
  toy.box(25, 1, 23, '#4a4038', x, 20.4, z).box(25, 5, 23, '#4a4038', x, 0.1, z)
  glow.box(4, 3.8, 0.2, '#fff2d0', x, 0.2, z + 11.7)
  for (const s of [-1, 1]) glow.box(6, 2.6, 0.2, '#ffe6b0', x + s * 7.4, 1.2, z + 11.6)
  const roll = new Builder()
  roll.cyl(3, 3, 16, '#f6f1e4', 0, -8, 0, 20, { rz: Math.PI / 2 }).cyl(2.4, 2.4, 16.2, '#cfc6b4', 0, -8.1, 0, 20, { rz: Math.PI / 2 })
  for (const dx of [-5, -2, 1, 4]) roll.add(new THREE.CylinderGeometry(3.05, 3.05, 1, 20).rotateZ(Math.PI / 2), '#8a837a', dx, 0, 0)
  const mesh = roll.mesh()
  mesh.position.set(x, 24.4, z)
  mesh.rotation.y = 0.35
  site.scene.add(mesh)
  plate(site, 'Wall Street Meme Journal', x, 6.4, z + 11.75, 20, 2.6, { bg: '#f6f1e4', fg: '#211d1a', font: 'UnifrakturCook' })
  solid(x, z, 25, 23, 21)
}

/** A feira. A primeira barraca é a do jogador. */
function market(site: Site) {
  const { toy, solid } = site
  const stall = (x: number, z: number, a: string, goods: string[]) => {
    toy.at(x, z)
    toy.box(5, 1.1, 2.2, '#c98a4b', x, 0.1, z).box(5.3, 0.16, 2.5, '#e2a765', x, 1.2, z)
    for (const sx of [-2.5, 2.5]) for (const sz of [-1.1, 1.1]) toy.box(0.14, 3.2, 0.14, '#8a5d3a', x + sx, 0.1, z + sz)
    toy.awning(5.8, 3.4, a, '#fff8ec', x, 3.2, z + 0.1)
    goods.forEach((c, i) => {
      for (let k = 0; k < 7; k++) toy.ball(0.2, c, x - 1.8 + i * 1.8 + ((k % 3) - 1) * 0.36, 1.52 + (k > 5 ? 0.26 : 0), z + (Math.floor(k / 3) - 1) * 0.42)
    })
    solid(x, z, 5.4, 2.6, 2.6)
  }
  stall(-79, 48, '#ffcb2e', ['#ffe14d', '#8ee04e'])
  const rows: [number, number, string, string[]][] = [
    [-91, 48, '#ff7a59', ['#ff4d3d', '#ff9d3c', '#8ee04e']], [-67, 48, '#ff8fc4', ['#c0392b', '#7e57c2', '#ff9d3c']], [-55, 48, '#5fd4d0', ['#8ee04e', '#ffe14d', '#ff4d3d']],
    [-91, 33, '#6fd06b', ['#ff9d3c', '#ffe14d', '#c0392b']], [-79, 33, '#a78bfa', ['#8ee04e', '#4fa32a', '#ff4d3d']], [-67, 33, '#ffb23e', ['#7e57c2', '#ff4d3d', '#ffe14d']], [-55, 33, '#ff7a7a', ['#ffe14d', '#8ee04e', '#ff9d3c']],
  ]
  for (const [x, z, c, goods] of rows) stall(x, z, c, goods)
  toy.at()
  toy.cyl(0.42, 0.3, 0.8, '#eafaff', -77.6, 1.36, 48.3, 12).cyl(0.36, 0.28, 0.55, '#ffe14d', -77.6, 1.38, 48.3, 12)
  // Varal de bandeirinhas
  for (let i = 0; i < 26; i++) {
    const x = -96 + i * 1.8
    toy.add(new THREE.ConeGeometry(0.4, 0.8, 3), ['#ff4d3d', '#ffe14d', '#5fd4d0', '#8ee04e'][i % 4], x, 5.6 - Math.sin((i / 25) * Math.PI) * 0.9, 40.5, { rx: Math.PI })
  }
  for (const x of [-97, -50]) toy.cyl(0.1, 0.14, 6, '#8a5d3a', x, 0.1, 40.5, 6)
}

/** Placa da barraca do jogador. Ganha o adesivo na história. */
export function lemonadeSign(scene: THREE.Group) {
  const s = sign('LIMONADA', 4.2, 0.9, { bg: '#ffffff', fg: '#1d1830' })
  s.position.set(-79, 0.75, 49.12)
  const sticker = sign('.AI', 1.5, 1, { bg: '#ff66b2', fg: '#ffffff' })
  sticker.position.set(-77.2, 0.95, 49.16)
  sticker.rotation.z = -0.14
  sticker.visible = false
  scene.add(s, sticker)
  return sticker
}

export interface Helicopter {
  root: THREE.Group
  rotor: THREE.Mesh
}

export function createHelicopter(color = '#231c2b', trim = '#e0b451'): Helicopter {
  const root = new THREE.Group()
  const b = new Builder()
  b.add(new THREE.SphereGeometry(1.7, 16, 12).scale(1, 0.95, 1.45), color, 0, 2.1, 0)
  b.add(new THREE.SphereGeometry(1.5, 16, 10, 0, Math.PI).scale(0.98, 0.85, 1.3), '#9fdcf5', 0, 2.3, 0.4)
  b.box(0.55, 0.6, 4.6, color, 0, 2.2, -3.8).box(0.2, 1.7, 0.9, trim, 0, 2.4, -5.9).box(2, 0.14, 0.7, trim, 0, 2.4, -5.4)
  for (const s of [-1, 1]) b.box(0.16, 0.16, 4, '#8f95a3', s * 1.1, 0.1, 0.1).box(0.12, 0.9, 0.12, '#8f95a3', s * 1, 0.2, 0.9).box(0.12, 0.9, 0.12, '#8f95a3', s * 1, 0.2, -0.8)
  b.cyl(0.2, 0.2, 0.6, '#8f95a3', 0, 3.7, 0, 8)
  const rotor = new Builder().box(9.6, 0.07, 0.42, '#4b4760').box(0.42, 0.07, 9.6, '#4b4760').mesh()
  rotor.position.y = 4.3
  root.add(b.mesh(), rotor)
  return { root, rotor }
}

function helipad(site: Site) {
  const { x, z } = LANDMARKS.heliponto
  const { toy, glow } = site
  toy.cyl(13.5, 13.5, 0.14, '#5a5a66', x, 0.12, z, 40).cyl(12.4, 12.4, 0.04, '#ffcb2e', x, 0.25, z, 40).cyl(11.6, 11.6, 0.05, '#5a5a66', x, 0.27, z, 40)
  toy.box(1.3, 0.06, 8, '#fff', x - 2.6, 0.3, z).box(1.3, 0.06, 8, '#fff', x + 2.6, 0.3, z).box(4, 0.06, 1.3, '#fff', x, 0.3, z)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    glow.cyl(0.2, 0.2, 0.3, '#ff5a4d', x + Math.sin(a) * 13, 0.25, z + Math.cos(a) * 13, 8)
  }
}

function yacht(site: Site) {
  const { x, z } = LANDMARKS.iate
  const boat = new THREE.Group()
  const b = new Builder()
  const hull = new THREE.Shape([[-14, 0], [11, 0], [17, 3.4], [-15, 3.4]].map(([px, py]) => new THREE.Vector2(px, py)))
  b.add(new THREE.ExtrudeGeometry(hull, { depth: 8, bevelEnabled: false }).translate(0, -1.6, -4), '#ffffff')
  b.box(30.6, 0.5, 8.2, '#231c2b', 0, 0.5, 0).box(29, 0.2, 7.6, '#c99b63', 0, 1.75, 0)
  b.box(17, 2.6, 6, '#ffffff', -2, 1.9, 0).box(17.2, 1, 6.1, '#2b3a55', -2, 2.7, 0).box(18.5, 0.35, 7, '#ffffff', -2, 4.5, 0)
  b.box(9, 2.3, 4.6, '#ffffff', -3, 4.8, 0).box(9.1, 0.9, 4.7, '#2b3a55', -3, 5.6, 0).box(10.5, 0.3, 5.4, '#e0b451', -3, 7.1, 0)
  b.cyl(0.08, 0.1, 4, '#d9dce6', -3, 7.3, 0, 6)
  const g = new Builder()
  for (let i = 0; i < 30; i++) {
    const t = i / 29
    g.ball(0.16, ['#ffd36e', '#ff8fc4', '#7fe9ff'][i % 3], -14 + t * 28, 5.4 + Math.abs(t - 0.4) * 5 - 1.4 * Math.sin(t * Math.PI), 3.6, 0)
  }
  boat.add(b.mesh(), g.mesh(materials.glow, false))
  const name = sign('TAXA FIXA', 6, 1, { bg: '#ffffff', fg: '#231c2b' })
  name.position.set(8, 1.2, 4.06)
  boat.add(name)
  boat.position.set(x, 0, z)
  site.scene.add(boat)
  site.animated.push((time) => {
    boat.position.y = Math.sin(time * 0.9) * 0.18
    boat.rotation.z = Math.sin(time * 0.6) * 0.012
  })
}

/** Banco do Palácio: colunas brancas de curva modernista e um espelho d'água. */
function palace(site: Site) {
  const { x, z } = LANDMARKS.nilo
  const { toy, glow, solid } = site
  toy.box(34, 0.5, 26, '#e9ebee', x, 0.1, z).box(27, 9, 17, '#2f5d73', x, 0.6, z + 1).box(33, 1.3, 24, '#ffffff', x, 9.6, z)
  for (let i = -4; i <= 4; i++) {
    for (const [k, w] of [[0, 1.5], [1, 0.9], [2, 0.5], [3, 0.5], [4, 0.9], [5, 1.5]]) toy.box(w, 1.55, w, '#ffffff', x + i * 3.7, 0.5 + k * 1.52, z - 11 + Math.abs(k - 2.5) * 0.3)
  }
  glow.box(5, 5, 0.2, '#fff0c9', x, 0.6, z - 7.6)
  // Duas cúpulas: uma para guardar, outra para receber.
  toy.add(new THREE.SphereGeometry(4.6, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#ffffff', x - 8, 10.8, z)
  toy.add(new THREE.CylinderGeometry(5, 2.6, 3, 20), '#ffffff', x + 8, 12.3, z)
  toy.box(14, 0.12, 5, '#6ec3d8', x, 0.62, z - 14.6)
  const s = plate(site, 'BANCO DO PALÁCIO', x, 8.6, z - 12.15, 18, 1.7, { bg: '#ffffff', fg: '#2f5d73' })
  s.rotation.y = Math.PI
  solid(x, z + 0.5, 30, 21, 12)
}

export function buildLandmarks(site: Site) {
  const each: [(site: Site) => void, { x: number; z: number }][] = [
    [bank, BANK], [couro, LANDMARKS.couro], [closed, LANDMARKS.sammy], [fundo, LANDMARKS.masa], [nuvem, LANDMARKS.leo], [antro, LANDMARKS.dario],
    [central, LANDMARKS.geronimo], [urso, LANDMARKS.urso], [bistro, LANDMARKS.bistro], [journal, LANDMARKS.bia], [helipad, LANDMARKS.heliponto],
    [yacht, LANDMARKS.iate], [palace, LANDMARKS.nilo],
  ]
  for (const [build, { x, z }] of each) {
    site.pivot(x, z)
    build(site)
  }
  // Cada barraca da feira brota sozinha.
  site.pivot()
  market(site)
}
