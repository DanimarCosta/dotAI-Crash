export type ActId = 1 | 2 | 3 | 4 | 5
export type BuildingId = 'couro' | 'closed' | 'nuvem' | 'fundo'
export type UpgradeId =
  | 'jaqueta'
  | 'agi'
  | 'divida'
  | 'estagiario'
  | 'ecossistema'
  | 'contabilidade'
  | 'usina'
  | 'slides'
  | 'lobista'
export type ThreatId = 'urso' | 'apagao' | 'startup' | 'geronimo'
export type EndingId = 'lobo' | 'ultimo' | 'singularidade'
export type GameStatus = 'playing' | 'collapsing' | 'over'

export interface ActiveThreat {
  id: ThreatId
  /** Muda a cada aparição, para a interface reiniciar animações. */
  key: number
  timeLeft: number
  duration: number
  /** Toques já dados na opção 0 (a opção "no braço"). */
  taps: number
  tapsNeeded: number
}

export interface GameState {
  status: GameStatus
  ending: EndingId | null
  time: number
  act: ActId
  valuation: number
  peakValuation: number
  /** Comissão do jogador: compra upgrades. */
  cash: number
  /** 0 a 100. Em 100 a bolha estoura. */
  pressure: number
  /** Quantas rachaduras estão abertas (0 a 4). */
  cracks: number
  /** 0 a 100. Secreto: em 100 o estouro vira diamante. */
  realValue: number
  /** 0 a 1 enquanto o produto útil está sendo feito; null quando parado. */
  productProgress: number | null
  /** Multiplicador exibido: x1, x2, ... */
  combo: number
  maxCombo: number
  /** Próximo trecho do circuito que o pacote vai percorrer. */
  hop: number
  spins: number
  laps: number
  threatsBeaten: number
  threat: ActiveThreat | null
  owned: Partial<Record<UpgradeId, number>>
  cashOutUnlocked: boolean
  reachedGoal: boolean
}

export type GameEvent =
  | { type: 'spin'; gain: number; combo: number; from: BuildingId; to: BuildingId; pipe: number; reverse: boolean; auto: boolean }
  | { type: 'lap'; gain: number; combo: number; comboUp: boolean }
  | { type: 'comboLost' }
  | { type: 'act'; act: ActId }
  | { type: 'goal' }
  | { type: 'upgrade'; id: UpgradeId }
  | { type: 'productStart' }
  | { type: 'productDone'; realValue: number; loss: number }
  | { type: 'threatStart'; id: ThreatId }
  | { type: 'threatTap'; id: ThreatId }
  | { type: 'threatWon'; id: ThreatId; option: number; gain: number }
  | { type: 'threatLost'; id: ThreatId; loss: number }
  | { type: 'crack'; level: number }
  | { type: 'collapse'; ending: EndingId }
  | { type: 'over'; ending: EndingId }
