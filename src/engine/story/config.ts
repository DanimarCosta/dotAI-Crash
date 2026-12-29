import type { NpcId, TalkId } from './types'

export const STORY = {
  startPocket: 50,
  riskLevels: [25, 50, 75, 90],
  crashSeconds: 150,
  trustMax: 6,
  lemonValue: 500e3,
  /** Ar necessário para a bolha chegar a cada tamanho. Do 0 ao 1, só pela história. */
  airFor: [0, Infinity, 14, 34, 58],
  airPerConcept: 5,
  airPerEvidence: 6,
  /** Dez bilhões em uma mala inflam qualquer coisa. */
  runLevel: 3,
}

/** Em que tamanho da bolha cada conversa passa a existir. Conferido com o mapa em map.test.ts. */
export const OPENS: Record<TalkId, number> = {
  cida: 0, barraca: 0,
  dante: 1, banco: 1, cofre: 1, couro: 1, favorino: 1,
  sammy: 2, masa: 2, geronimo: 2, urso: 2, nilo: 2,
  leo: 3, galpao: 3, dario: 3, bia: 3,
  iate: 4, heliponto: 4,
}
export const MAX_LEVEL = 4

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
