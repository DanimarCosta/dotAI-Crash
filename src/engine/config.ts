import type { ActId, BuildingId, ThreatId, UpgradeId } from './types'

/** Todos os números de balanceamento moram aqui. Textos moram em src/data. */

export const START_VALUATION = 500e6
export const GOAL_VALUATION = 10e12

export const ACT_START: Record<ActId, number> = {
  1: START_VALUATION,
  2: 500e9,
  3: 2e12,
  4: 5e12,
  5: 8.5e12,
}

/** Ordem do circuito: cada prédio paga o próximo e o último devolve ao primeiro. */
export const CIRCUIT: BuildingId[] = ['couro', 'closed', 'nuvem', 'fundo']

export const SPIN_COOLDOWN = 0.07
export const COMMISSION = 0.025
export const LAP_BONUS = 4

/** Ganho base por giro. O Ato 1 é exponencial, ver `baseGain` em game.ts. */
export const BASE_GAIN: Record<ActId, number> = { 1: 2.6e9, 2: 0.55e9, 3: 0.6e9, 4: 0.6e9, 5: 0.9e9 }

export const COMBO = {
  max: { 1: 3, 2: 8, 3: 10, 4: 12, 5: 12 } as Record<ActId, number>,
  window: 1.1,
  /** Depois da janela, perde um nível a cada tanto. */
  decayEvery: 0.45,
  bonusPerLevel: 0.22,
}

export const PRESSURE = {
  perSpin: { 1: 0.5, 2: 0.6, 3: 0.9, 4: 0.95, 5: 1 } as Record<ActId, number>,
  perComboLevel: 0.02,
  /** Pressão mínima do ato: a bolha nunca volta a ser inocente. */
  floor: { 1: 0, 2: 10, 3: 20, 4: 32, 5: 45 } as Record<ActId, number>,
  coolSpinning: 2,
  coolIdle: 11,
  idleAfter: 0.6,
  /** No Ato 5 o piso sobe sozinho: segurar tem prazo. */
  finalFloorPerSecond: 1.1,
  /** Acima disto, no Ato 5, a bolha pode estourar a qualquer momento. */
  suddenDeathFrom: 90,
  suddenDeathMaxPerSecond: 0.3,
  crackLevels: [55, 70, 82, 92],
  /** Quanto precisa esfriar para uma rachadura fechar. Evita piscar no limiar. */
  crackHysteresis: 10,
}

export const PRODUCT = { duration: 2.6, valuePerUnit: 6.25, pressureRelief: 4, valuationLoss: 0.02 }

export interface UpgradeRule {
  act: ActId
  cost: number
  /** Repetível: o custo multiplica por este fator a cada compra. */
  repeat?: number
}

export const UPGRADES: Record<UpgradeId, UpgradeRule> = {
  jaqueta: { act: 1, cost: 1.5e9 },
  agi: { act: 1, cost: 5e9 },
  divida: { act: 2, cost: 8e9, repeat: 1.5 },
  estagiario: { act: 2, cost: 11e9 },
  ecossistema: { act: 2, cost: 16e9 },
  contabilidade: { act: 2, cost: 20e9 },
  usina: { act: 3, cost: 22e9 },
  slides: { act: 3, cost: 28e9 },
  lobista: { act: 4, cost: 32e9 },
}

export const EFFECTS = {
  jaquetaGain: 1.4,
  agiGain: 1.5,
  agiPressure: 1.12,
  dividaRelief: 30,
  autoSpinsPerSecond: 2,
  ecossistemaLap: 2,
  contabilidadePressure: 0.72,
  slidesCombo: 4,
  slidesWindow: 1.5,
  lobistaRate: 0.4,
}

export interface ThreatOption {
  /** Quantos toques até resolver. */
  taps: number
  /** Custo em comissão. */
  cost?: number
  /** Fração do valuation ganha ao resolver. */
  gain?: number
  /** Variação de pressão ao resolver. */
  pressure?: number
  /** Upgrade concedido ao resolver. */
  grants?: UpgradeId
}

export interface ThreatRule {
  act: ActId
  duration: number
  /** Multiplica o ganho por giro enquanto ativa. */
  gainMultiplier: number
  pressurePerSecond: number
  /** Punição por ignorar. */
  loss: number
  lossPressure: number
  options: [ThreatOption, ThreatOption]
}

export const THREATS: Record<ThreatId, ThreatRule> = {
  urso: {
    act: 2,
    duration: 8,
    gainMultiplier: 0.5,
    pressurePerSecond: 0,
    loss: 0.05,
    lossPressure: 5,
    options: [{ taps: 3 }, { taps: 1, gain: 0.03, pressure: 8 }],
  },
  apagao: {
    act: 3,
    duration: 10,
    gainMultiplier: 0.1,
    pressurePerSecond: 0,
    loss: 0.07,
    lossPressure: 0,
    options: [{ taps: 7 }, { taps: 1, cost: UPGRADES.usina.cost, grants: 'usina' }],
  },
  startup: {
    act: 3,
    duration: 8,
    gainMultiplier: 1,
    pressurePerSecond: 0,
    loss: 0.03,
    lossPressure: 0,
    options: [{ taps: 2, pressure: -4 }, { taps: 1, cost: 5e9, gain: 0.06, pressure: 7 }],
  },
  geronimo: {
    act: 4,
    duration: 10,
    gainMultiplier: 0.85,
    pressurePerSecond: 2.4,
    loss: 0.03,
    lossPressure: 8,
    options: [{ taps: 6 }, { taps: 1, cost: 12e9, pressure: -6 }],
  },
}

export const THREAT_TIMING = {
  /** Atraso da primeira ameaça de cada ato (roteirizada). */
  firstDelay: 5,
  gap: { 1: 99, 2: 15, 3: 11, 4: 9, 5: 8 } as Record<ActId, number>,
  jitter: 4,
}

/** Estreias garantidas por ato, em ordem. Depois disso, sorteio. */
export const THREAT_SCRIPT: Record<ActId, ThreatId[]> = {
  1: [],
  2: ['urso'],
  3: ['apagao', 'startup'],
  4: ['geronimo'],
  5: ['urso'],
}

export const COLLAPSE_DURATION = 3.4
