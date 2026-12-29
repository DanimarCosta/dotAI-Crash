import type { BuildingId } from '../engine/types'

export const BUILDINGS: Record<BuildingId, { name: string }> = {
  couro: { name: 'CouroChips' },
  closed: { name: 'ClosedAI' },
  nuvem: { name: 'Nuvem Carnê' },
  fundo: { name: 'Fundo Sem Fundo' },
}

/** Gritos que sobem a cada volta completa do dinheiro. */
export const LAP_SHOUTS = ['SINERGIA!', 'ECOSSISTEMA!', 'ALAVANCAGEM!', 'DISRUPÇÃO!', 'É TUDO NOSSO!', 'ESCALÁVEL!', 'CAPEX!']

/** Dicas no botão principal, conforme a situação. */
export const TIPS = {
  start: 'O mesmo dinheiro, de novo e de novo',
  circuit: 'Volta completa = combo maior',
  warm: 'Pare um instante e a bolha esfria',
  danger: 'PARE! VAI ESTOURAR!',
  blackout: 'Sem luz! Resolva o apagão',
  final: 'Fugir agora ou só mais uma voltinha?',
}
