export type NpcId =
  | 'cida' | 'dante' | 'couro' | 'sammy' | 'leo' | 'masa' | 'urso' | 'geronimo' | 'bia' | 'favorino' | 'dario' | 'nilo'
/** Lugares com que dá para interagir sem ter ninguém por perto. */
export type PlaceId = 'barraca' | 'banco' | 'cofre' | 'galpao' | 'iate' | 'heliponto'
export type TalkId = NpcId | PlaceId
export type EvidenceId = 'cofre' | 'galpao' | 'serie' | 'contrato' | 'guardanapo' | 'lista'
export type ConceptId =
  | 'valuation' | 'cdb' | 'risco' | 'garantidor' | 'circular' | 'alavancagem' | 'lastro' | 'liquidez'
  | 'juros' | 'bolha' | 'corrida' | 'laranja' | 'conflito' | 'expectativa' | 'terceiros' | 'precatorio' | 'liquidacao'
export type CampaignId = 'limonada' | 'vulcao'
export type LemonadeEndingId = 'helicoptero' | 'laranja' | 'delator' | 'furo' | 'praca' | 'grande' | 'limonada' | 'plateia'
export type BankerEndingId = 'portao' | 'liquidado' | 'delacao' | 'fila_paga' | 'conta_povo' | 'minimo'
export type StoryEndingId = LemonadeEndingId | BankerEndingId
export type Phase = 'livre' | 'estouro' | 'fim'

/** Todas as partes precisam valer. */
export interface Condition {
  all?: string[]
  none?: string[]
  any?: string[]
  trust?: Partial<Record<NpcId, number>>
  pocket?: number
  evidence?: number
  /** Provas específicas que o jogador ainda NÃO tem. */
  lacks?: EvidenceId[]
  lastro?: number
  laps?: number
  riskMin?: number
  phase?: Phase
}

export interface Effects {
  /** Dinheiro de verdade. */
  pocket?: number
  /** Valor "no papel": some quando a bolha estoura. */
  paper?: number
  paperTimes?: number
  risk?: number
  trust?: Partial<Record<NpcId, number>>
  set?: string[]
  evidence?: EvidenceId
  dropEvidence?: boolean
  learn?: ConceptId
  lastro?: number
  startRun?: boolean
  /** A bolha cresce até este tamanho (0 a 4), se ainda for menor. */
  grow?: number
  crash?: boolean
  ending?: StoryEndingId
}

export type Goto = string | { when?: Condition; to: string }[]

export interface Choice {
  text: string
  need?: Condition
  /** Com dica, a opção aparece trancada. Sem dica, fica escondida. */
  hint?: string
  effects?: Effects
  goto?: Goto
}

export interface StoryNode {
  who: NpcId | 'narrador'
  text: string
  effects?: Effects
  choices?: Choice[]
  goto?: Goto
}

export interface Entry {
  when?: Condition
  node: string
  /** Novidade: acende o marcador no mapa. */
  fresh?: boolean
}

export interface Dialogue {
  /** A primeira entrada cuja condição vale abre a conversa. */
  entries: Entry[]
  nodes: Record<string, StoryNode>
}

export interface Script {
  /** Quem o jogador controla. */
  hero: 'voce' | NpcId
  /** A bolha também cresce sozinha com risco, conceitos e provas. */
  autoGrow: boolean
  riskPerSecond: number
  /** Final de quem não escolhe nada depois do estouro: vale a primeira condição. */
  timeout: { when?: Condition; ending: StoryEndingId }[]
  dialogues: Record<TalkId, Dialogue>
  /** Conversa aberta ao completar uma volta da mala. */
  lapEnd?: { talk: TalkId; node: string }
}

export interface RunState {
  /** Índice do próximo destino em RUN_CIRCUIT. */
  step: number
  timeLeft: number
}

export interface StoryState {
  phase: Phase
  pocket: number
  paper: number
  risk: number
  /** Tamanho da bolha, de 0 a 4. É também o tamanho do mapa, e só aumenta. */
  level: number
  /** Ar acumulado para o próximo tamanho. */
  air: number
  trust: Record<NpcId, number>
  flags: string[]
  evidence: EvidenceId[]
  concepts: ConceptId[]
  /** 0 a 3: quanto a limonada virou negócio de verdade. */
  lastro: number
  laps: number
  run: RunState | null
  time: number
  crashTimeLeft: number
  talk: { id: TalkId; node: string } | null
  ending: StoryEndingId | null
  /** Limões de ouro já encontrados. */
  lemons: number[]
}

export type StoryEvent =
  | { type: 'line'; who: NpcId | 'narrador' }
  | { type: 'effects'; effects: Effects }
  | { type: 'learn'; concept: ConceptId }
  | { type: 'evidence'; id: EvidenceId }
  | { type: 'runStart' }
  | { type: 'checkpoint'; at: NpcId; step: number }
  | { type: 'lap'; laps: number; onTime: boolean; pay: number }
  | { type: 'riskLevel'; level: number }
  | { type: 'grow'; level: number }
  | { type: 'crash' }
  | { type: 'lemon'; found: number }
  | { type: 'ending'; id: StoryEndingId }
