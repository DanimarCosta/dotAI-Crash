import { memo } from 'react'
import type { BuildingId } from '../../engine/types'
import { INK, IsoBox, Windows } from './iso'

/** CouroChips: a quina do prédio é o zíper de uma jaqueta de couro. */
function Couro() {
  return (
    <>
      <IsoBox
        a={74} b={74} h={112}
        fill={['#4b4760', '#2f2b40', '#3b3750']}
        left={<Windows cols={3} rows={2} x={8} y={48} dx={16} dy={26} w={9} h={15} colors={['#8ee04e', '#8ee04e', '#5a5573']} />}
        right={<Windows cols={3} rows={2} x={26} y={48} dx={16} dy={26} w={9} h={15} colors={['#8ee04e', '#5a5573', '#8ee04e']} />}
      />
      <g stroke={INK} strokeWidth={4} strokeLinejoin="round">
        <path d="M0 -112L-40 -132L-30 -88L0 -62Z" fill="#625d7d" />
        <path d="M0 -112L40 -132L30 -88L0 -62Z" fill="#716c8e" />
      </g>
      <path d="M0 -62V-4" stroke="#d9dce6" strokeWidth={5} strokeDasharray="4 3" />
      <rect x={-5} y={-64} width={10} height={15} rx={3} fill="#ffcb2e" stroke={INK} strokeWidth={3} />
      <g transform="translate(0 -40)">
        <IsoBox a={36} b={36} h={12} lift={92} fill={['#8ee04e', '#4fa32a', '#69c233']} stroke={4} />
        <path d="M0 -112l18 -9l-18 -9l-18 9z" fill="#2f2b40" />
      </g>
    </>
  )
}

/** ClosedAI: templo branco, "ONG" riscado e um cadeado do tamanho da missão. */
function Closed() {
  return (
    <>
      <IsoBox a={78} b={78} h={18} fill={['#dfe9ec', '#a9bcc4', '#c4d3d9']} />
      <IsoBox
        a={66} b={66} h={92} lift={24}
        fill={['#ffffff', '#cfe3e4', '#eef7f7']}
        left={<Windows cols={3} rows={4} x={9} y={14} dx={18} dy={20} w={12} h={11} colors={['#5fd4d0', '#a5ece9', '#5fd4d0', '#36a9a8']} />}
        right={
          <>
            <rect x={10} y={10} width={46} height={24} rx={3} fill="#fff" stroke={INK} strokeWidth={3} />
            <text x={33} y={28} textAnchor="middle" fontSize={18} fill="#7d8a94" fontFamily="Lilita One">ONG</text>
            <path d="M12 30L54 13" stroke="#ff4242" strokeWidth={5} strokeLinecap="round" />
          </>
        }
      />
      <g transform="translate(34 -66)" stroke={INK} strokeWidth={4}>
        <path d="M-10 0v-9a10 10 0 0 1 20 0v9" fill="none" strokeWidth={11} />
        <path d="M-10 0v-9a10 10 0 0 1 20 0v9" fill="none" stroke="#d9dce6" strokeWidth={5} />
        <rect x={-17} y={-2} width={34} height={28} rx={5} fill="#ffcb2e" />
        <circle cx={0} cy={10} r={4} fill={INK} stroke="none" />
      </g>
      <g transform="translate(0 -182)" stroke={INK} strokeWidth={4} strokeLinejoin="round">
        <path d="M0 8v26" strokeWidth={5} />
        <path d="M-6 -6l30 -13v32l-30 -11z" fill="#ff7a59" />
        <rect x={-18} y={-7} width={14} height={13} rx={3} fill="#fff" />
        <path className="blink" d="M33 -14l9 -5M35 -3h11M33 8l9 5" stroke="#fff" strokeLinecap="round" />
      </g>
    </>
  )
}

/** Nuvem Carnê: galpão de servidores com etiqueta de crediário. */
function Nuvem() {
  return (
    <>
      <IsoBox
        a={82} b={82} h={74}
        fill={['#ffb27d', '#c9602b', '#ef8243']}
        left={
          <>
            {[8, 33, 58].map((x) => (
              <g key={x}>
                <rect x={x} y={14} width={19} height={52} rx={2} fill="#2c2440" />
                {[20, 29, 38, 47, 56].map((y, i) => (
                  <rect key={y} className={i % 2 ? 'blink' : undefined} x={x + 3} y={y} width={13} height={4} fill={i % 2 ? '#8ee04e' : '#5fd4d0'} />
                ))}
              </g>
            ))}
          </>
        }
        right={
          <>
            <rect x={14} y={26} width={36} height={48} fill="#2c2440" />
            {[32, 41, 50, 59, 68].map((y) => <path key={y} d={`M14 ${y}h36`} stroke="#5a4d78" strokeWidth={3} />)}
          </>
        }
      />
      <g transform="translate(-4 -138)">
        <path
          d="M-46 22a19 19 0 0 1 3 -37a28 28 0 0 1 52 -10a22 22 0 0 1 36 17a16 16 0 0 1 -2 30z"
          fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round"
        />
        <path d="M-34 14h66" stroke="#d6e4f5" strokeWidth={6} strokeLinecap="round" />
      </g>
      <g transform="translate(58 -58) rotate(9)" stroke={INK} strokeWidth={4} strokeLinejoin="round">
        <path d="M-36 -14h56l12 14l-12 14h-56z" fill="#ffe14d" />
        <text x={-7} y={7} textAnchor="middle" fontSize={20} fill={INK} stroke="none" fontFamily="Lilita One">480x</text>
      </g>
    </>
  )
}

/** Fundo Sem Fundo: cofre dourado cujo telhado é um buraco. */
function Fundo() {
  return (
    <>
      <IsoBox
        a={74} b={74} h={98}
        fill={['#ffe27a', '#d99a1c', '#f6bf32']}
        left={
          <>
            <circle cx={36} cy={52} r={24} fill="#f3d06a" stroke={INK} strokeWidth={4} />
            <circle cx={36} cy={52} r={8} fill={INK} />
            <path d="M36 33v38M17 52h38" stroke={INK} strokeWidth={4} />
          </>
        }
        right={
          <>
            {[8, 28, 48].map((x) => <rect key={x} x={x} y={20} width={12} height={78} fill="#fff1bd" stroke={INK} strokeWidth={3} />)}
            <rect x={3} y={9} width={64} height={12} fill="#fff1bd" stroke={INK} strokeWidth={3} />
          </>
        }
      />
      <path d="M0 -110L-52 -135L0 -161L52 -135Z" fill="#160f26" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M0 -161L-52 -135L-46 -132L0 -152L46 -132L52 -135Z" fill="#8a5a0c" />
      {[[-14, 0], [12, 0.6], [-2, 1.2]].map(([x, delay]) => (
        <g key={x} className="fall-in" style={{ animationDelay: `${delay}s` }}>
          <rect x={x - 11} y={-206} width={22} height={13} rx={2} fill="#6fd06b" stroke={INK} strokeWidth={3} transform={`rotate(${x} ${x} -200)`} />
        </g>
      ))}
    </>
  )
}

/** Terreno ainda bloqueado (Ato 1). */
function Site() {
  return (
    <>
      <IsoBox a={74} b={74} h={12} fill={['#c9a877', '#8e6f45', '#a98656']} />
      <g stroke={INK} strokeWidth={4} strokeLinejoin="round">
        <path d="M-44 -34v-40M44 -34v-40" strokeWidth={6} />
        <rect x={-56} y={-88} width={112} height={26} rx={4} fill="#ffcb2e" />
        <text y={-69} textAnchor="middle" fontSize={20} fill={INK} stroke="none" fontFamily="Lilita One">EM OBRAS</text>
      </g>
    </>
  )
}

const ART: Record<BuildingId, () => React.JSX.Element> = { couro: Couro, closed: Closed, nuvem: Nuvem, fundo: Fundo }

export const Building = memo(function Building({ id, locked }: { id: BuildingId; locked?: boolean }) {
  const Art = locked ? Site : ART[id]
  return (
    <>
      <ellipse cx={8} cy={-34} rx={104} ry={48} fill="#14331d" opacity={0.28} />
      <Art />
    </>
  )
})
