import type { ActId } from '../engine/types'
import type { CharacterId } from './characters'

/** Regra da casa: no máximo 15 palavras por balão (conferido em narrative.test.ts). */
export interface ChatLine {
  from: CharacterId | 'sistema'
  text: string
  /** Mensagem privada: aparece destacada, fora do grupo. */
  dm?: boolean
}

export interface ActScript {
  title: string
  /** Subtítulo da faixa de abertura do ato: ensina a novidade. */
  banner: string
  lines: ChatLine[]
}

export const GROUP_NAME = '🚀 VIP - Só Trilhonários'

export const ACTS: Record<ActId, ActScript> = {
  1: {
    title: 'A Palavra Mágica',
    banner: 'Gire o dinheiro. É só isso mesmo.',
    lines: [
      { from: 'sistema', text: 'Tio Masa adicionou você' },
      { from: 'masa', text: 'Gente, esse é o gênio do limão. Investi no elevador.' },
      { from: 'sammy', text: 'Galera, faturei US$ 2 e gastei US$ 200 bi. Faliu?' },
      { from: 'couro', text: "Calma. Fala 'AGI em 6 meses' na TV e olha o gráfico." },
    ],
  },
  2: {
    title: 'O Dinheiro Infinito',
    banner: 'Circuito completo! Cada volta aumenta o combo.',
    lines: [
      { from: 'couro', text: 'Eu empresto pro Sammy, que paga o Léo, que compra de mim.' },
      { from: 'leo', text: 'Isso é legal?' },
      { from: 'couro', text: "Chama de 'ecossistema' que Wall Street aplaude. Gênio do limão, assina aqui." },
    ],
  },
  3: {
    title: 'A Festa dos Bilhões',
    banner: 'Tudo mais rápido. A conta de luz também.',
    lines: [
      { from: 'masa', text: 'Avaliei um papel em branco em US$ 32 bi. Lindo, o papel.' },
      { from: 'sammy', text: 'Anotado. Assinei US$ 900 bi em servidores que nem existem.' },
      { from: 'leo', text: 'Existem sim! Só falta o prédio, a luz e o servidor.' },
    ],
  },
  4: {
    title: 'Títulos Podres',
    banner: 'Os juros chegaram. A bolha não gostou.',
    lines: [
      { from: 'sistema', text: 'Miguel Urso entrou no grupo' },
      { from: 'urso', text: 'Gente, a dívida dos galpões virou título podre. O Banco Central viu.' },
      { from: 'sistema', text: 'Jeferson Couro removeu Miguel Urso' },
      { from: 'sammy', text: 'Quem assinou isso tudo mesmo?' },
      { from: 'couro', text: 'O gênio do limão. Todas as páginas.' },
    ],
  },
  5: {
    title: 'O Botão Vermelho',
    banner: 'Fuja quando quiser. Só não demore.',
    lines: [
      { from: 'masa', text: 'DOBRA TUDO! RUMO AOS US$ 100 TRILHÕES!' },
      { from: 'leo', text: 'Cheiro de fumaça no servidor é normal, né?' },
      { from: 'sammy', text: 'Normal. Aliás, alguém viu meu passaporte?' },
    ],
  },
}

export const GOAL_LINES: ChatLine[] = [
  { from: 'masa', text: 'DEZ TRILHÕES! Eu sabia. Quer dizer, eu não sabia, mas investi.' },
  { from: 'leo', text: 'Isso é mais que o PIB do Japão. Somos um Japão?' },
]

/** Miguel sempre volta, cada vez de um número pior. */
export const URSO_RETURNS = [
  'Miguel Urso entrou pelo link do grupo',
  'Miguel Urso entrou com o número da mãe',
  'Miguel Urso entrou com o número do dentista',
  'Miguel Urso entrou pelo orelhão da esquina',
  'Miguel Urso entrou como "Entrega de Pizza"',
]

export const FIRST_PRODUCT_LINE: ChatLine = {
  from: 'sammy',
  text: 'Tem alguém aqui fazendo um PRODUTO? Que falta de visão.',
}

/** Pistas do final secreto, por Valor Real alcançado. */
export const SECRET_HINTS: { at: number; line: ChatLine }[] = [
  { at: 25, line: { from: 'urso', dm: true, text: 'Vi que você fez algo útil. Não conto pra ninguém.' } },
  { at: 50, line: { from: 'urso', dm: true, text: 'Tem cliente usando. Cliente que PAGA. Estou tremendo.' } },
  { at: 75, line: { from: 'urso', dm: true, text: 'Falta pouco. Continua, mesmo que eles riam.' } },
  { at: 100, line: { from: 'urso', dm: true, text: 'A conta fecha! Não aperta o vermelho. Deixa a bolha estourar.' } },
]

export const CRACK_LINES: Record<number, ChatLine> = {
  2: { from: 'leo', text: 'Ouvi um "crec". Foi alguém comendo biscoito?' },
  4: { from: 'couro', text: 'Rachadura não. É ventilação premium.' },
}

/** Durante o desabamento, antes do jornal. */
export const COLLAPSE_LINES: Record<'lobo' | 'ultimo' | 'singularidade', ChatLine[]> = {
  lobo: [
    { from: 'sistema', text: 'Você saiu do grupo' },
    { from: 'leo', text: 'Gente, e o aluguel? Quem paga o aluguel?' },
  ],
  ultimo: [
    { from: 'couro', text: 'Foi o estagiário. Ele assinou tudo.' },
    { from: 'sistema', text: 'Tio Masa apagou o grupo' },
  ],
  singularidade: [
    { from: 'sammy', text: 'Por que a bolha tá… brilhando?' },
    { from: 'urso', text: 'Ela é DE VERDADE. Preciso sentar.' },
  ],
}
