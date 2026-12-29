export type CharacterId = 'voce' | 'couro' | 'sammy' | 'leo' | 'masa' | 'urso' | 'geronimo'

export interface Character {
  name: string
  /** Cor do nome no chat e do fundo do avatar. */
  color: string
}

export const CHARACTERS: Record<CharacterId, Character> = {
  voce: { name: 'Você', color: '#ffcb2e' },
  couro: { name: 'Jeferson Couro', color: '#8ee04e' },
  sammy: { name: 'Sammy Promessa', color: '#5fd4d0' },
  leo: { name: 'Léo Fiado', color: '#ff9d5c' },
  masa: { name: 'Tio Masa', color: '#ffd75e' },
  urso: { name: 'Miguel Urso', color: '#ff8a8a' },
  geronimo: { name: 'Gerônimo Impressora', color: '#c3c8d2' },
}
