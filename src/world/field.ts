import * as THREE from 'three'

/**
 * O campo da bolha: a cidade só existe do lado de dentro. Cada prédio, árvore e carro
 * cresce quando a película passa por ele; o chão de fora é papel em branco.
 * Um único uniform (x, z, raio) alimenta todos os materiais.
 */
export const field = { value: new THREE.Vector4(0, 0, 40, 0) }

/** Distância que a película leva para fazer algo brotar por inteiro, em metros. */
const BAND = 14
const MARGIN = 4

/** Mesma conta do shader, para o que é posicionado pelo JavaScript. */
export function grown(x: number, z: number) {
  const { x: cx, y: cz, z: r } = field.value
  const t = Math.max(0, Math.min(1, (r - MARGIN - Math.hypot(x - cx, z - cz)) / BAND))
  const s = t - 1
  return 1 + 2.7 * s * s * s + 1.7 * s * s
}

const GROW = `
  uniform vec4 bub;
  float grown(vec2 at){ float s = clamp((bub.z - ${MARGIN}. - distance(at, bub.xy)) / ${BAND}., 0., 1.) - 1.; return 1. + 2.7 * s * s * s + 1.7 * s * s; }
`
const RISE = {
  /** Malhas fundidas: cada peça guarda o centro do prédio a que pertence. */
  merged: ['attribute vec2 pivot;', 'float g = grown(pivot); transformed = vec3(pivot.x + (transformed.x - pivot.x) * g, transformed.y * g, pivot.y + (transformed.z - pivot.y) * g);'],
  instanced: ['', 'transformed *= grown(vec2(instanceMatrix[3].x, instanceMatrix[3].z));'],
}

/** Faz o material brotar do chão quando a bolha chega. */
export function growing<T extends THREE.Material>(material: T, kind: keyof typeof RISE): T {
  const [head, body] = RISE[kind]
  material.onBeforeCompile = (shader) => {
    shader.uniforms.bub = field
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${head}${GROW}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${body}`)
  }
  material.customProgramCacheKey = () => `brota-${kind}`
  return material
}

/** A sombra precisa encolher junto. */
export const growingShadow = (kind: keyof typeof RISE) => growing(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), kind)

/** Chão: cidade por dentro, papel quadriculado por fora e uma linha rosa na borda. */
export function groundOf<T extends THREE.Material>(material: T): T {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.bub = field
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 onMap;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nonMap = (modelMatrix * vec4(transformed, 1.)).xz;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 onMap; uniform vec4 bub;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${PAPER_GLSL}
        float edge = distance(onMap, bub.xy) - bub.z;
        diffuseColor.rgb = mix(diffuseColor.rgb, paperAt(onMap), smoothstep(-.6, .6, edge));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .32, .62), (1. - smoothstep(.5, 1.6, abs(edge))) * .85);`)
  }
  material.customProgramCacheKey = () => 'chao'
  return material
}

/** Vale também para o lago. É uma macro porque entra no meio de main(). */
export const PAPER_GLSL = `
  #define paperAt(w) mix(vec3(.80,.78,.90), vec3(.60,.57,.78), max(step(.94, max(fract((w).x / 8.), fract((w).y / 8.))), .8 * step(.985, max(fract((w).x / 40.), fract((w).y / 40.)))))
`
