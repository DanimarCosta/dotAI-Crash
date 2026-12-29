import type { ThreatId } from '../engine/types'
import type { ChatLine } from './acts'

export interface ThreatText {
  title: string
  shout: string
  /** O que a ameaça está fazendo com você agora. */
  effect: string
  /** Opção 0 (toques repetidos) e opção 1 (resolve na hora). */
  options: [string, string]
  /** O custo/benefício da opção 1. */
  optionNote: string
  won: [ChatLine, ChatLine]
  lost: ChatLine
  headline: string
}

export const THREAT_TEXT: Record<ThreatId, ThreatText> = {
  urso: {
    title: 'Miguel Urso',
    shout: 'É BOLHA! É BOLHA!',
    effect: 'Ganho pela metade',
    options: ['Remover do grupo', 'Mandar foguete'],
    optionNote: '+valor, +pressão',
    won: [
      { from: 'sistema', text: 'Jeferson Couro removeu Miguel Urso' },
      { from: 'masa', text: 'Foguete respondido com foguete. Argumento impecável.' },
    ],
    lost: { from: 'sistema', text: 'Miguel Urso apagou a própria conta' },
    headline: 'Homem com planilha estraga festa; mercado pede que ele sorria mais',
  },
  apagao: {
    title: 'Apagão nos Data Centers',
    shout: 'CABUM! ACABOU A LUZ',
    effect: 'Giro rende só 10%',
    options: ['Pedalar gerador', 'Comprar usina'],
    optionNote: 'para sempre',
    won: [
      { from: 'leo', text: 'Voltou! Só três estados ficaram sem geladeira.' },
      { from: 'leo', text: 'Usina ligada. O manual está em russo, mas ligou.' },
    ],
    lost: { from: 'leo', text: 'Voltou sozinha. Perdemos só a parte importante.' },
    headline: 'Cidade fica no escuro para que robô escreva e-mail com "espero que esteja bem"',
  },
  startup: {
    title: 'Startup de PowerPoint',
    shout: '2 SLIDES. ZERO PRODUTO.',
    effect: 'Quer US$ 5B para "disruptar o sono"',
    options: ['Pedir o slide 3', 'Dar US$ 5B'],
    optionNote: '+valor, +pressão',
    won: [
      { from: 'masa', text: 'Não tinha slide 3. Mesmo assim, que olhar!' },
      { from: 'masa', text: 'Investiu sem ler! Você é dos nossos.' },
    ],
    lost: { from: 'masa', text: 'Foi embora e já vale mais que você.' },
    headline: 'Startup sem produto, clientes ou nome vale US$ 40 bilhões',
  },
  geronimo: {
    title: 'Gerônimo Impressora',
    shout: 'ZERO VÍRGULA VINTE E CINCO.',
    effect: 'Juros sobem a pressão sem parar',
    options: ['Dizer "é transitório"', 'Pagar lobista'],
    optionNote: '−pressão',
    won: [
      { from: 'geronimo', text: 'Transitório. Anotado. Retornarei.' },
      { from: 'geronimo', text: 'O almoço estava adequado. Juros mantidos.' },
    ],
    lost: { from: 'geronimo', text: 'Juros elevados. Tenham um dia. Só um dia.' },
    headline: 'Banco Central sobe juros em 0,25% e prédio inteiro desmaia',
  },
}
