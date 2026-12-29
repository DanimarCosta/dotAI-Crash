import type { NpcId } from './types'

export const STORY = {
  startPocket: 50,
  /** A cidade gira sozinha: a bolha cresce mesmo se o jogador só passear. */
  riskPerSecond: 0.04,
  riskLevels: [25, 50, 75, 90],
  crashSeconds: 150,
  trustMax: 6,
  lemonValue: 500e3,
}

/** O mesmo dinheiro passa por aqui, nesta ordem, e volta ao banco. */
export const RUN_CIRCUIT: NpcId[] = ['sammy', 'leo', 'couro', 'masa', 'dante']
export const RUN = {
  seconds: 75,
  /** O dinheiro que existe de verdade na mala. */
  cash: 10e9,
  pay: 6e6,
  onTimeBonus: 6e6,
  paper: 2e9,
  risk: 11,
}
