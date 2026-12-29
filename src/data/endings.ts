import type { EndingId } from '../engine/types'

export interface EndingText {
  title: string
  kind: string
  headline: string
  subhead: string
  body: string[]
  caption: string
  /** Chamadas secundárias da capa. */
  briefs: string[]
  /** Dica para a próxima partida. */
  nextTip: string
}

export const NEWSPAPER = {
  name: 'Wall Street Meme Journal',
  motto: 'Todas as notícias que o gráfico permite imprimir',
  edition: 'Edição de encerramento',
  price: 'Preço: US$ 3 (ontem: US$ 3 bilhões)',
}

export const ENDINGS: Record<EndingId, EndingText> = {
  lobo: {
    title: 'O Lobo do Silício',
    kind: 'Vitória cínica',
    headline: 'GÊNIO DO LIMÃO VENDE TUDO E SOME NO HORIZONTE',
    subhead: 'Dominó de bilionários desaba minutos depois. Ninguém achou o contrato do aluguel.',
    body: [
      'O misterioso magnata saiu do grupo às pressas, dizendo que "ia ali comprar gelo". O gelo flutua, tem três andares e heliponto.',
      'Jeferson Couro, Sammy Promessa e Léo Fiado discutem quem deve a quem. A resposta, segundo peritos, é "sim".',
    ],
    caption: 'O ex-estagiário, hoje, sem sinal de celular por opção.',
    briefs: ['Tio Masa investe em bote salva-vidas', 'Miguel Urso: "eu avisei". Ninguém: "quem?"'],
    nextTip: 'E se a limonada fosse boa de verdade?',
  },
  ultimo: {
    title: 'O Último a Sair',
    kind: 'Derrota cômica',
    headline: 'BOLHA ESTOURA; CULPA É DO ESTAGIÁRIO, DIZEM TODOS',
    subhead: 'Bilionários apagam o grupo e juram nunca ter visto um limão.',
    body: [
      '"Ele aprovou tudo sem autorização", declarou Jeferson Couro, de jaqueta, saindo por uma janela. A assinatura aparece em 4.812 contratos.',
      'O acusado foi visto num bazar de garagem vendendo placas de vídeo por peso. Aceita Pix, vale-refeição e abraço.',
    ],
    caption: 'Promoção: leve três GPUs, pague o frete.',
    briefs: ['Galpões viram a maior pista de patins do mundo', 'Sammy promete AGI para a outra terça-feira'],
    nextTip: 'Pare de girar para esfriar a bolha. Fuja no Ato 5.',
  },
  singularidade: {
    title: 'A Singularidade Real',
    kind: 'Final secreto',
    headline: 'BOLHA ESTOURA E TINHA UM PRODUTO DENTRO',
    subhead: 'Conta fecha pela primeira vez na história. Economistas pedem para ver de novo.',
    body: [
      'Contrariando o próprio grupo, o estagiário passou a partida fazendo algo que as pessoas usam. E pagam. Voluntariamente.',
      'Miguel Urso desmaiou ao vivo na TV. Ao acordar, abriu a planilha, sorriu e pediu uma limonada.',
    ],
    caption: 'O diamante, pouco depois de deixar de ser bolha.',
    briefs: ['Jeferson Couro tira a jaqueta: "ufa"', 'Palavra "lucro" volta ao dicionário'],
    nextTip: 'Final secreto desbloqueado. Agora tente bater o recorde como Lobo.',
  },
}

export const LEGAL_NOTICE =
  'Qualquer semelhança com empresas que emprestam bilhões para seus clientes comprarem delas mesmas é pura coincidência matemática.'
