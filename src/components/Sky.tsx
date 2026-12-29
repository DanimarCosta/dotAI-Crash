import { memo } from 'react'

const Cloud = ({ top, scale, seconds, delay }: { top: string; scale: number; seconds: number; delay: number }) => (
  <svg viewBox="0 0 120 50" className="drift absolute left-0" style={{ top, width: 150 * scale, animationDuration: `${seconds}s`, animationDelay: `${delay}s` }}>
    <path d="M18 46a15 15 0 0 1 2 -30a24 24 0 0 1 44 -8a18 18 0 0 1 31 11a14 14 0 0 1 3 27z" fill="#fff" />
  </svg>
)

const Clouds = memo(() => (
  <>
    <Cloud top="9%" scale={1.2} seconds={70} delay={-20} />
    <Cloud top="24%" scale={0.8} seconds={95} delay={-70} />
    <Cloud top="3%" scale={0.7} seconds={82} delay={-50} />
    <Cloud top="46%" scale={1} seconds={110} delay={-95} />
  </>
))

/**
 * O humor do mercado: 0 azul inocente, 1 laranja nervoso, 2 vermelho pânico.
 * Troca em degraus porque azul misturado com laranja vira cinza.
 */
export function Sky({ mood = 0 }: { mood?: 0 | 1 | 2 }) {
  const layer = 'absolute inset-0 transition-opacity duration-500'
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-linear-to-b from-[#41b3f5] to-[#bdeeff]">
      <div className={`${layer} bg-linear-to-b from-[#ff8b4d] to-[#ffe0a3]`} style={{ opacity: mood >= 1 ? 1 : 0 }} />
      <div className={`${layer} bg-linear-to-b from-[#7d1538] to-[#ff6a4d]`} style={{ opacity: mood === 2 ? 1 : 0 }} />
      <Clouds />
    </div>
  )
}
