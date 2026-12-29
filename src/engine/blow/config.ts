/** Números do jogo "Sopra!". Distâncias em metros, tempos em segundos. */

export type LotKind = 'gpu' | 'produto' | 'assessoria' | 'circular' | 'ipo'
export type ThreatKind = 'agulha' | 'baleia' | 'conta' | 'juros'
export type BlowEndingId = 'estourou' | 'ipo' | 'trilhao' | 'pousou'

export interface Lot {
  id: string
  kind: LotKind
  x: number
  z: number
  /** Rodada em que a bolha alcança o terreno. */
  round: number
  /** Preço em moedas da rodada do terreno. */
  price: number
}

export interface Round {
  /** Raio da bolha: é o tamanho do mapa. */
  radius: number
  /** Valor de uma moeda. */
  coin: number
  /** Moedas para liberar o sino. */
  goal: number
  /** Valuation no começo da rodada. */
  value: number
  /** Intervalo entre ameaças. */
  every: number
  threats: Partial<Record<ThreatKind, number>>
}

export const ROUNDS: Round[] = [
  { radius: 22, coin: 2e5, goal: 26, value: 5e6, every: 13, threats: { agulha: 1 } },
  { radius: 32, coin: 1e6, goal: 44, value: 5e7, every: 10, threats: { agulha: 3, conta: 2 } },
  { radius: 44, coin: 6e6, goal: 64, value: 5e8, every: 8.5, threats: { agulha: 3, conta: 2, baleia: 2 } },
  { radius: 58, coin: 3e7, goal: 84, value: 5e9, every: 7.2, threats: { agulha: 4, conta: 2, baleia: 2, juros: 2 } },
  { radius: 74, coin: 1.6e8, goal: 108, value: 5e10, every: 6.2, threats: { agulha: 5, conta: 2, baleia: 2, juros: 3 } },
  { radius: 92, coin: 9e8, goal: 130, value: 3e11, every: 5.2, threats: { agulha: 6, conta: 2, baleia: 3, juros: 3 } },
]
/** Valuation ao completar a última rodada. */
export const TOP_VALUE = 1e12
export const LAST = ROUNDS.length - 1

export const LOTS: Lot[] = [
  { id: 'g1', kind: 'gpu', x: -10, z: -8, round: 0, price: 9 },
  { id: 'p1', kind: 'produto', x: 11, z: -8, round: 0, price: 14 },
  { id: 'c1', kind: 'circular', x: 0, z: -22, round: 1, price: 8 },
  { id: 'g2', kind: 'gpu', x: 21, z: 9, round: 1, price: 14 },
  { id: 't1', kind: 'assessoria', x: -20, z: 13, round: 1, price: 12 },
  { id: 'p2', kind: 'produto', x: -32, z: -14, round: 2, price: 22 },
  { id: 'g3', kind: 'gpu', x: 30, z: -18, round: 2, price: 18 },
  { id: 'ipo', kind: 'ipo', x: 0, z: 34, round: 2, price: 0 },
  { id: 'g4', kind: 'gpu', x: -28, z: 38, round: 3, price: 22 },
  { id: 't2', kind: 'assessoria', x: 44, z: 22, round: 3, price: 18 },
  { id: 'c2', kind: 'circular', x: -48, z: 10, round: 3, price: 12 },
  { id: 'p3', kind: 'produto', x: 8, z: -46, round: 3, price: 28 },
  { id: 'g5', kind: 'gpu', x: 58, z: -22, round: 4, price: 26 },
  { id: 'p4', kind: 'produto', x: -48, z: -42, round: 4, price: 34 },
  { id: 't3', kind: 'assessoria', x: 22, z: 60, round: 4, price: 22 },
  { id: 'g6', kind: 'gpu', x: -70, z: 34, round: 5, price: 30 },
  { id: 'p5', kind: 'produto', x: 62, z: 46, round: 5, price: 40 },
  { id: 'c3', kind: 'circular', x: 24, z: -76, round: 5, price: 16 },
]
export const PRODUCTS = LOTS.filter((l) => l.kind === 'produto').length

export const BLOW = {
  speed: 11,
  speedPerRound: 1.5,
  /** Alcance do sopro e tempo de recarga. */
  breath: 11,
  breathEvery: 0.9,
  magnet: 4.2,
  comboWindow: 1.3,
  /** Cada moeda em sequência vale mais, até dobrar. */
  comboStep: 0.05,
  lotReach: 3.4,
  /** Um terreno se paga neste tempo, com dinheiro à vontade. */
  payTime: 0.9,
  bellReach: 4,
  bellTime: 0.7,
  ipoTime: 2.4,
  /** Moedas soltas por segundo: jogador sozinho e cada fazenda de GPUs. */
  promisesPerSecond: 0.75,
  gpuPerSecond: 0.62,
  maxLoose: 26,
  maxPerGpu: 9,
  film: 100,
  hit: 7,
  leak: 1,
  leakPerRound: 0.14,
  /** Cada produto real segura parte do vazamento e engrossa a película. */
  productLeak: 0.13,
  productFilm: 8,
  /** Acordo circular: dinheiro na hora, película mais fina para sempre. */
  circularGoal: 0.5,
  circularFilm: 14,
  roundHeal: 35,
  patchReach: 6,
  patchTime: 0.7,
  needleTime: 6.5,
  needleTimePerRound: 0.9,
  towerReach: 34,
  towerEvery: 3.4,
  whaleSpeed: 6.5,
  whaleHits: 2,
  whaleStay: 22,
  billSpeed: 0.74,
  billTax: 0.16,
  anvilTime: 1.5,
  anvilReach: 3.2,
  anvilTax: 0.2,
  stun: 0.7,
  /** Produtos necessários para a bolha virar vidro. */
  solid: 4,
}
