import type { UpgradeId } from '../engine/types'

export interface UpgradeText {
  name: string
  /** O que faz, em linguagem de jogador. */
  effect: string
  /** Comentário no chat ao comprar. */
  quip: string
}

export const UPGRADE_TEXT: Record<UpgradeId, UpgradeText> = {
  jaqueta: { name: 'Jaqueta de Couro', effect: '+40% por giro', quip: 'Quarenta graus e a jaqueta fica. Isso é liderança.' },
  agi: { name: '"AGI em 6 meses"', effect: '+50% e mais pressão', quip: 'Falei seis meses? Eu quis dizer terça-feira.' },
  divida: { name: 'Rolar a Dívida', effect: '−30% de pressão, já', quip: 'Isso é problema do meu eu de 2030.' },
  estagiario: { name: 'Sub-Estagiário', effect: 'Gira sozinho, 2x/s', quip: 'Você contratou alguém? Que CEO!' },
  ecossistema: { name: 'Dizer "Ecossistema"', effect: 'Bônus de volta em dobro', quip: 'Não é pirâmide, é um triângulo de alta eficiência.' },
  contabilidade: { name: 'Contabilidade Criativa', effect: '−28% de pressão por giro', quip: 'O prejuízo agora se chama "lucro tímido".' },
  usina: { name: 'Usina no Quintal', effect: 'Fim dos apagões', quip: 'O condomínio aprovou. O condomínio sou eu.' },
  slides: { name: 'PowerPoint de 3 Slides', effect: 'Combo +4 e dura mais', quip: 'TRÊS slides? Toma mais US$ 5 bi.' },
  lobista: { name: 'Lobista de Plantão', effect: 'Juros pesam bem menos', quip: 'Almocei com o regulador. Ele pagou.' },
}

/** Quem comenta cada compra. */
export const UPGRADE_SPEAKER = {
  jaqueta: 'couro',
  agi: 'sammy',
  divida: 'leo',
  estagiario: 'masa',
  ecossistema: 'couro',
  contabilidade: 'leo',
  usina: 'leo',
  slides: 'masa',
  lobista: 'sammy',
} as const satisfies Record<UpgradeId, string>
