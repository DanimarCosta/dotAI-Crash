import type { NpcId } from '../engine/story/types'

export type CharacterId = 'voce' | NpcId

export interface Character {
  name: string
  /** Cor do nome no chat e do fundo do avatar. */
  color: string
  role: string
  /** O que move a pessoa. Aparece em Relações depois da primeira conversa. */
  wants: string
}

export const CHARACTERS: Record<CharacterId, Character> = {
  voce: { name: 'Você', color: '#ffcb2e', role: 'Barraca de limonada', wants: '' },
  dante: { name: 'Dante Vulcão', color: '#ff7a59', role: 'Dono do Banco Vulcão', wants: 'Que ninguém peça o dinheiro de volta ao mesmo tempo.' },
  cida: { name: 'Dona Cida', color: '#ffa3c7', role: 'Feirante', wants: 'Guardar o dinheiro do sítio sem perder o sono.' },
  couro: { name: 'Jeferson Couro', color: '#8ee04e', role: 'CouroChips', wants: 'Vender chips. Se faltar cliente, ele fabrica um.' },
  sammy: { name: 'Sammy Promessa', color: '#5fd4d0', role: 'ClosedAI', wants: 'Só mais uma rodada de investimento. A última. Desta semana.' },
  leo: { name: 'Léo Fiado', color: '#ff9d5c', role: 'Nuvem Carnê', wants: 'Chegar vivo na próxima parcela.' },
  masa: { name: 'Tio Masa', color: '#ffd75e', role: 'Fundo Sem Fundo', wants: 'Achar o próximo gênio antes do almoço.' },
  urso: { name: 'Miguel Urso', color: '#ff8a8a', role: 'Investidor do porão', wants: 'Que alguém, uma vez na vida, leia a planilha.' },
  geronimo: { name: 'Gerônimo Impressora', color: '#c3c8d2', role: 'Banco Central', wants: 'Documentos. Em três vias.' },
  bia: { name: 'Bia Furo', color: '#c9a3ff', role: 'Wall Street Meme Journal', wants: 'Três provas e um café.' },
  favorino: { name: 'Dr. Favorino', color: '#e5c07b', role: 'Consultor de relações', wants: 'Que você deva uma a ele.' },
  nilo: { name: 'Nilo Palácio', color: '#8ec9e0', role: 'Banco do Palácio', wants: 'Crescer. Com o dinheiro de todo mundo.' },
  dario: { name: 'Dário Cautela', color: '#e0a48a', role: 'Antro Ético', wants: 'Fazer IA útil. Com 84 avisos.' },
}
