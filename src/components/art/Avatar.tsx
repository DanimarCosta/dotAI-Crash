import type { ReactNode } from 'react'
import { CHARACTERS, type CharacterId } from '../../data/characters'
import { INK } from './iso'

const S = { stroke: INK, strokeWidth: 3.5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const

interface Look {
  skin: string
  body: string
  /** Desenhado atrás da cabeça. */
  back?: ReactNode
  hair: ReactNode
  face: ReactNode
  outfit?: ReactNode
}

const Eyes = ({ y = 33, r = 2.6 }: { y?: number; r?: number }) => (
  <g fill={INK}>
    <circle cx={25} cy={y} r={r} />
    <circle cx={39} cy={y} r={r} />
  </g>
)
const Glasses = ({ dark }: { dark?: boolean }) => (
  <g {...S} strokeWidth={3} fill={dark ? INK : '#ffffffb0'}>
    <rect x={18.5} y={28} width={11.5} height={9.5} rx={2} />
    <rect x={34} y={28} width={11.5} height={9.5} rx={2} />
    <path d="M30 32h4" />
  </g>
)
const Mouth = ({ d }: { d: string }) => <path d={d} fill="none" {...S} strokeWidth={3} />

const LOOKS: Record<CharacterId, Look> = {
  voce: {
    skin: '#c98a5b',
    body: '#fff',
    hair: <path d="M15 27v-9q0 -7 7 -7h20q7 0 7 7v9l-5 -6H22z" fill="#3a2418" {...S} />,
    face: <><Eyes /><Mouth d="M26 41q6 5 12 0" /></>,
    outfit: <><path d="M24 50l8 9l8 -9" fill="none" stroke="#3b82f6" strokeWidth={3} /><rect x={27} y={56} width={10} height={8} fill="#ffcb2e" {...S} strokeWidth={2.5} /></>,
  },
  couro: {
    skin: '#eec39a',
    body: '#2f2b40',
    hair: <path d="M15 25v-7q0 -8 8 -8h18q8 0 8 8v7l-4 -7H19z" fill="#d5d8e0" {...S} />,
    face: <><Glasses /><Mouth d="M25 42q8 4 13 -1" /></>,
    outfit: <><path d="M20 50l12 12l12 -12l7 4l-10 12H23L13 54z" fill="#625d7d" {...S} strokeWidth={3} /><path d="M32 60v6" stroke="#d9dce6" strokeWidth={3} /></>,
  },
  sammy: {
    skin: '#f6d0ae',
    body: '#36a9a8',
    hair: <path d="M14 27q-1 -17 12 -17q3 -4 9 -1q15 -1 15 18l-5 -7l-6 3l-5 -5l-7 5l-6 -3z" fill="#7d5231" {...S} />,
    face: <><circle cx={25} cy={33} r={5} fill="#fff" /><circle cx={39} cy={33} r={5} fill="#fff" /><Eyes r={2.8} /><Mouth d="M28 42h8" /></>,
  },
  leo: {
    skin: '#e0a878',
    body: '#1f1b2e',
    hair: <path d="M16 23v-5q0 -7 7 -7h18q7 0 7 7v5l-4 -5H20z" fill="#4d3526" {...S} />,
    face: <><Eyes y={31} /><path d="M22 38h20v6q-10 7 -20 0z" fill="#efe6da" {...S} strokeWidth={2.5} /><Mouth d="M28 41h8" /></>,
  },
  masa: {
    skin: '#f3cb9f',
    body: '#34508c',
    hair: <path d="M15 31v-9q1 -5 5 -7M49 31v-9q-1 -5 -5 -7" fill="none" stroke="#aeb4c0" strokeWidth={6} strokeLinecap="round" />,
    face: <><path d="M21 33q4 -5 8 0M35 33q4 -5 8 0" fill="none" {...S} strokeWidth={3} /><path d="M24 39h16q-1 8 -8 8t-8 -8z" fill="#fff" {...S} strokeWidth={2.5} /></>,
    outfit: <path d="M29 50h6l3 14H26z" fill="#ff4242" {...S} strokeWidth={2.5} />,
  },
  urso: {
    skin: '#e6b995',
    body: '#7a5233',
    back: <g fill="#8a5d3a" {...S}><circle cx={17} cy={13} r={7} /><circle cx={47} cy={13} r={7} /></g>,
    hair: <path d="M14 28q-2 -20 18 -20t18 20l-6 -9H20z" fill="#8a5d3a" {...S} />,
    face: <><path d="M19 25l9 3M45 25l-9 3" {...S} /><circle cx={25} cy={33} r={5} fill="#fff" {...S} strokeWidth={2.5} /><circle cx={39} cy={33} r={5} fill="#fff" {...S} strokeWidth={2.5} /><Eyes r={1.8} /><ellipse cx={32} cy={43} rx={6} ry={4} fill="#7c1f2b" {...S} strokeWidth={2.5} /></>,
  },
  geronimo: {
    skin: '#d8d2cb',
    body: '#7d8494',
    hair: <path d="M15 25v-6q0 -8 8 -8h18q8 0 8 8v6l-3 -6H18z" fill="#f0f1f4" {...S} />,
    face: <><Glasses /><g fill={INK}><circle cx={24.5} cy={33} r={1.6} /><circle cx={40} cy={33} r={1.6} /></g><Mouth d="M26 43h12" /></>,
    outfit: <path d="M29 50h6l2 14H27z" fill="#4c5261" {...S} strokeWidth={2.5} />,
  },
  dante: {
    skin: '#e3ad82',
    body: '#22335e',
    hair: <path d="M14 26q-2 -17 13 -18q20 -3 23 11l-1 7l-4 -8q-14 2 -22 -2q-4 3 -5 10z" fill="#2a1c17" {...S} />,
    face: <><path d="M20 28q5 -3 9 0M35 28q5 -3 9 0" fill="none" {...S} strokeWidth={2.5} /><Eyes y={33} /><path d="M23 40q9 2 18 -1q-1 8 -9 8t-9 -7z" fill="#fff" {...S} strokeWidth={2.5} /></>,
    outfit: <><path d="M22 50l10 13l10 -13z" fill="#fff" {...S} strokeWidth={2.5} /><path d="M46 56l5 -3l2 5l-5 2z" fill="#ff7a59" {...S} strokeWidth={2} /></>,
  },
  cida: {
    skin: '#b97a50',
    body: '#ff8fc4',
    back: <circle cx={32} cy={9} r={8} fill="#cfd2da" {...S} />,
    hair: <path d="M14 29q-1 -19 18 -19t18 19q-5 -10 -18 -10t-18 10z" fill="#cfd2da" {...S} />,
    face: <><g {...S} strokeWidth={2.5} fill="#ffffff90"><circle cx={25} cy={33} r={6} /><circle cx={39} cy={33} r={6} /><path d="M31 33h2" /></g><Eyes r={2} /><Mouth d="M25 42q7 6 14 0" /></>,
    outfit: <><path d="M21 51h22v14H21z" fill="#fff" {...S} strokeWidth={2.5} /><circle cx={32} cy={58} r={3.5} fill="#ffcb2e" /></>,
  },
  bia: {
    skin: '#8a5636',
    body: '#6d4bc4',
    back: <g fill="#2b1a22" {...S}><circle cx={17} cy={20} r={11} /><circle cx={47} cy={20} r={11} /><circle cx={32} cy={13} r={13} /></g>,
    hair: <path d="M15 28q1 -14 17 -14t17 14q-8 -7 -17 -7t-17 7z" fill="#2b1a22" {...S} />,
    face: <><Eyes /><path d="M20 27l8 1M44 27l-8 1" {...S} strokeWidth={2.5} /><Mouth d="M26 42q7 3 12 -2" /></>,
    outfit: <><rect x={36} y={53} width={13} height={9} rx={2} fill="#fff" {...S} strokeWidth={2.5} /><path d="M39 57h7" stroke="#ff4242" strokeWidth={2.5} /></>,
  },
  favorino: {
    skin: '#f0c7a2',
    body: '#5a3d2b',
    hair: <path d="M15 27v-6q0 -11 12 -11h12q10 0 10 11v6l-5 -8q-13 -5 -24 0z" fill="#8b6b4a" {...S} />,
    face: <><path d="M21 33h8M35 33h8" {...S} strokeWidth={3} /><path d="M22 40q5 -5 10 -1q5 -4 10 1q-5 4 -10 1q-5 3 -10 -1z" fill="#8b6b4a" {...S} strokeWidth={2} /><Mouth d="M28 45q4 2 8 0" /></>,
    outfit: <><path d="M25 52l7 4l7 -4v9l-7 -4l-7 4z" fill="#ff4242" {...S} strokeWidth={2.5} /></>,
  },
  nilo: {
    skin: '#c99068',
    body: '#2f5d73',
    hair: <path d="M15 24v-6q0 -7 7 -7h20q7 0 7 7v6l-5 -6H20z" fill="#e9ebee" {...S} />,
    face: <><Eyes /><path d="M25 39h14" stroke="#e9ebee" strokeWidth={4} strokeLinecap="round" /><Mouth d="M27 44q5 3 10 0" /></>,
    outfit: <path d="M14 53l34 13h-12L12 58z" fill="#ffd23f" {...S} strokeWidth={2.5} />,
  },
  dario: {
    skin: '#f4cfb0',
    body: '#d9764f',
    hair: <path d="M14 28q-2 -9 3 -12q-1 -6 7 -5q5 -5 11 -1q8 -2 9 5q7 3 5 13l-5 -7q-13 -6 -25 0z" fill="#5a3a2a" {...S} />,
    face: <><Glasses /><g fill={INK}><circle cx={24.5} cy={33} r={1.9} /><circle cx={40} cy={33} r={1.9} /></g><path d="M20 25l8 -2M44 25l-8 -2" {...S} strokeWidth={2.5} /><Mouth d="M27 43q5 -2 10 0" /></>,
  },
}

/** Bonequinho de bloco, do peito para cima, em um quadro 64×64. */
export function Bust({ id, dark }: { id: CharacterId; dark?: boolean }) {
  const look = LOOKS[id]
  return (
    <g>
      <path d="M8 68v-8q0 -9 9 -9h30q9 0 9 9v8z" fill={look.body} {...S} />
      {look.outfit}
      {look.back}
      <rect x={16} y={14} width={32} height={35} rx={7} fill={look.skin} {...S} />
      {look.face}
      {dark && <Glasses dark />}
      {look.hair}
    </g>
  )
}

export function Avatar({ id, className }: { id: CharacterId; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width={64} height={64} fill={CHARACTERS[id].color} />
      <Bust id={id} />
    </svg>
  )
}
