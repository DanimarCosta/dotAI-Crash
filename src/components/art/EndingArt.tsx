import type { Ref } from 'react'
import type { EndingId } from '../../engine/types'
import { Diamond } from '../board/Bubble'
import { Bust } from './Avatar'
import { INK, IsoBox } from './iso'

const S = { stroke: INK, strokeWidth: 6, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
/** Fontes de sistema: este SVG também vira imagem no PNG, onde as fontes do site não chegam. */
const SIGN_FONT = 'Arial Black, Impact, sans-serif'

function Yacht() {
  return (
    <>
      <rect width={800} height={420} fill="#ffd9a0" />
      <circle cx={610} cy={150} r={78} fill="#ff7a59" />
      {/* o dominó desabando ao longe */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${72 + i * 62} 296) rotate(${68 - i * 19}) scale(.62)`}>
          <IsoBox a={34} b={34} h={120 - i * 8} fill={[['#4b4760', '#2f2b40', '#3b3750'], ['#fff', '#cfe3e4', '#eef7f7'], ['#ffb27d', '#c9602b', '#ef8243'], ['#ffe27a', '#d99a1c', '#f6bf32']][i] as [string, string, string]} />
        </g>
      ))}
      <path d="M96 190q-28 -34 4 -62q-22 -32 14 -52M196 160q-24 -30 6 -54q-14 -24 10 -44" fill="none" stroke="#6f6478" strokeWidth={17} strokeLinecap="round" opacity={0.6} />
      <rect y={290} width={800} height={140} fill="#2d8fb8" {...S} />
      <g transform="translate(20 0)">
        <g transform="translate(470 74) scale(1.85)"><Bust id="voce" dark /></g>
        <path d="M356 200h330l-22 62H338z" fill="#fff" {...S} />
        <path d="M376 220h50v24h-55zM446 220h50v24h-50zM516 220h50v24h-50zM586 220h50l-6 24h-44z" fill="#36a9a8" {...S} strokeWidth={4} />
        <path d="M250 258h516q-24 92 -96 100H352q-70 -8 -102 -100z" fill="#fff" {...S} />
        <path d="M268 290h480" stroke="#ffcb2e" strokeWidth={13} />
        <text x={505} y={338} textAnchor="middle" fontFamily={SIGN_FONT} fontWeight={900} fontSize={29} fill={INK}>LIMÃO I</text>
        <path d="M690 256V150h46l-12 17l12 17h-46" fill="#ffe14d" {...S} strokeWidth={5} />
      </g>
      <path d="M-10 366q50 -26 100 0t100 0t100 0t100 0t100 0t100 0t100 0t120 0V430H-10z" fill="#1f6f95" {...S} />
    </>
  )
}

function GarageSale() {
  const Gpu = ({ x, y }: { x: number; y: number }) => (
    <g transform={`translate(${x} ${y})`} {...S} strokeWidth={5}>
      <rect width={124} height={56} rx={6} fill="#3b3750" />
      <circle cx={34} cy={28} r={19} fill="#8ee04e" />
      <circle cx={88} cy={28} r={19} fill="#8ee04e" />
      <path d="M34 14v28M20 28h28M88 14v28M74 28h28" strokeWidth={4} />
      <path d="M14 58v9M30 58v9M46 58v9" stroke="#ffcb2e" strokeWidth={7} />
    </g>
  )
  return (
    <>
      <rect width={800} height={420} fill="#b9c4d6" />
      <rect x={60} y={36} width={680} height={330} fill="#dfe5ee" {...S} />
      {[92, 148, 204, 260].map((y) => <path key={y} d={`M60 ${y}h680`} stroke={INK} strokeWidth={3} opacity={0.3} />)}
      <rect y={350} width={800} height={80} fill="#8d8798" {...S} />
      <g transform="translate(326 96) scale(2.3)">
        <Bust id="voce" />
        <path d="M23 37q0 7 -3 9q-3 -4 3 -9z" fill="#5fc3ff" stroke={INK} strokeWidth={1.5} />
        <rect x={25} y={39} width={14} height={7} fill="#c98a5b" />
        <path d="M26 45q6 -5 12 0" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
      </g>
      <path d="M130 270L104 400M670 270l26 130" stroke={INK} strokeWidth={18} strokeLinecap="round" />
      <rect x={92} y={252} width={616} height={34} rx={7} fill="#e2a765" {...S} />
      <Gpu x={122} y={188} />
      <Gpu x={150} y={122} />
      <Gpu x={556} y={188} />
      <g transform="rotate(-3 400 340)">
        <rect x={236} y={296} width={330} height={82} rx={8} fill="#ffe14d" {...S} />
        <text x={401} y={332} textAnchor="middle" fontFamily={SIGN_FONT} fontWeight={900} fontSize={30} fill={INK}>GPU SEMINOVA</text>
        <text x={401} y={364} textAnchor="middle" fontFamily={SIGN_FONT} fontWeight={900} fontSize={25} fill="#c21f2d">3 por R$ 10</text>
      </g>
    </>
  )
}

function RealDiamond() {
  return (
    <>
      <rect width={800} height={420} fill="#1f6f95" />
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d="M0 0L-34 -640H34Z" fill="#8df1ff" opacity={0.3} transform={`translate(300 200) rotate(${i * 22.5})`} />
      ))}
      <rect y={352} width={800} height={80} fill="#56c460" {...S} />
      <g transform="translate(300 206) scale(1.5)"><Diamond /></g>
      <path d="M130 90v36M112 108h36M478 58v28M464 72h28M452 312v26M439 325h26" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
      {/* Miguel Urso, ao vivo */}
      <g transform="translate(548 128)">
        <path d="M70 -4L44 -52M112 -4l30 -48" {...S} />
        <rect width={206} height={190} rx={18} fill="#c98a4b" {...S} />
        <rect x={18} y={18} width={170} height={132} rx={10} fill="#ffe7c2" {...S} strokeWidth={5} />
        <svg x={18} y={18} width={170} height={132} viewBox="0 0 170 132">
          <g transform="translate(152 22) rotate(82) scale(1.65)"><Bust id="urso" /></g>
        </svg>
        <rect x={30} y={30} width={74} height={25} rx={4} fill="#ff4242" stroke={INK} strokeWidth={3} />
        <text x={67} y={49} textAnchor="middle" fontFamily={SIGN_FONT} fontWeight={900} fontSize={16} fill="#fff">AO VIVO</text>
        <circle cx={40} cy={170} r={7} fill={INK} /><circle cx={64} cy={170} r={7} fill={INK} />
        <path d="M30 192v38M176 192v38" {...S} strokeWidth={11} />
      </g>
    </>
  )
}

const ART = { lobo: Yacht, ultimo: GarageSale, singularidade: RealDiamond } satisfies Record<EndingId, unknown>

export const ART_SIZE = { width: 800, height: 420 }

export function EndingArt({ id, label, ref, className }: { id: EndingId; label: string; ref?: Ref<SVGSVGElement>; className?: string }) {
  const Art = ART[id]
  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${ART_SIZE.width} ${ART_SIZE.height}`}
      width={ART_SIZE.width}
      height={ART_SIZE.height}
      className={className}
      role="img"
      aria-label={label}
    >
      <Art />
    </svg>
  )
}
