import type { BlowEndingId, LotKind, ThreatKind } from '../engine/blow/config'
import type { EndingText } from './endings'

export const BLOW_TITLE = 'Sopra!'
export const BLOW_PITCH = 'Ação rápida. Encha a bolha da IA por dentro e remende antes que a realidade fure.'

export const BLOW_HERO = 'Você é Sammy Promessa, dono da ClosedAI.'
export const BLOW_STEPS: { title: string; text: string }[] = [
  { title: 'Junte promessas', text: 'Moedas viram caixa. Pare em um terreno para construir.' },
  { title: 'Toque o sino', text: 'Com a meta cheia, vá ao centro. A bolha cresce e o mapa também.' },
  { title: 'Proteja a película', text: 'Sopre as agulhas para longe. Se furar, encoste no furo para remendar.' },
]

export const ROUND_NAMES: { name: string; news: string }[] = [
  { name: 'Rodada Semente', news: 'Uma ideia, uma apresentação e um fone de ouvido.' },
  { name: 'Série A', news: 'Agora existe um sofá. Contas de luz já sabem seu endereço.' },
  { name: 'Série B', news: 'A saída do IPO abriu ao sul. Baleias grátis chegaram ao mercado.' },
  { name: 'Série C', news: 'Os juros subiram. Olhe para a sombra no chão.' },
  { name: 'Unicórnio', news: 'Ninguém entende o negócio. O preço dobrou.' },
  { name: 'Rumo ao trilhão', news: 'Última volta. Com 4 produtos reais, a bolha vira vidro.' },
]

export const LOT_TEXT: Record<LotKind, { name: string; what: string }> = {
  gpu: { name: 'Fazenda de GPUs', what: 'Solta moedas sem parar' },
  produto: { name: 'Produto real', what: 'Dá lastro e engrossa a película' },
  assessoria: { name: 'Assessoria', what: 'Derruba más notícias por perto' },
  circular: { name: 'Acordo circular', what: 'Dinheiro já, película fina para sempre' },
  ipo: { name: 'Saída: IPO', what: 'Vende tudo ao público e some' },
}

/** Faixas que aparecem quando a realidade chega. */
export const THREAT_TEXT: Record<ThreatKind, string[]> = {
  agulha: [
    'Estudo: 95% dos pilotos de IA não deram retorno',
    'Jornalista pergunta qual é o lucro',
    'Cliente cancela: "era um chatbot"',
    'Auditor pede para ver o produto',
    'Relatório aponta que o cliente é também o fornecedor',
  ],
  baleia: ['DeepBaleia lança modelo grátis e come suas moedas', 'DeepBaleia: igual ao seu, só que de graça'],
  conta: ['A conta de luz da GPU veio cobrar pessoalmente', 'Conta de luz vencida está correndo atrás de você'],
  juros: ['Os juros subiram. Saia da sombra!', 'Banco Central solta o peso dos juros'],
}

export const ROBBED_TEXT: Record<ThreatKind, string> = {
  agulha: '',
  baleia: '',
  conta: 'Conta de luz paga',
  juros: 'Os juros caíram em você',
}

export const FILM_TEXT: Record<number, string> = {
  50: 'Metade da película já era. Feche os furos!',
  25: 'A bolha está por um fio!',
}

export const BLOW_ENDINGS: Record<BlowEndingId, Omit<EndingText, 'briefs'>> = {
  estourou: {
    title: 'Ploc',
    kind: 'Derrota',
    headline: 'BOLHA DA IA ESTOURA; DONO DIZ QUE ERA SÓ UM TESTE',
    subhead: 'Realidade entra pelo furo, pede licença e apaga a luz.',
    body: [
      'O barulho foi menor do que se esperava. Testemunhas descrevem um "ploc", seguido por 40 mil currículos caindo do céu.',
      'As GPUs foram encontradas ainda quentes. Vizinhos usam uma delas para tostar pão, com resposta média de dois segundos.',
    ],
    caption: 'Por dentro parecia o mundo inteiro.',
    nextTip: 'Furo aberto vaza sem parar. Remende primeiro e junte moedas depois.',
  },
  ipo: {
    title: 'Saída Pela Porta da Frente',
    kind: 'Vitória cínica',
    headline: 'SAMMY VENDE TUDO AO PÚBLICO E ESQUECE O FONE LÁ DENTRO',
    subhead: 'Fundador diz acreditar no longo prazo. Era até as quinze horas.',
    body: [
      'A venda durou onze minutos. No décimo segundo, o fundador já respondia mensagens com a foto de uma praia.',
      'Quem comprou recebeu uma ação, um adesivo e a tarefa de cuidar da bolha. O manual tem uma página: "Sopre".',
    ],
    caption: 'O sino tocou. O dono já não estava.',
    nextTip: 'Você saiu inteiro. E se a bolha pudesse virar algo sólido?',
  },
  trilhao: {
    title: 'Um Trilhão de Nada',
    kind: 'Topo e fim',
    headline: 'IA VALE UM TRILHÃO POR QUATRO SEGUNDOS',
    subhead: 'Último sopro foi histórico. Também foi o último.',
    body: [
      'Às 15h02 a bolha era a maior do mundo. Às 15h02 e quatro segundos, continuava sendo, mas em pedaços.',
      'Peritos procuraram o produto nos escombros. Acharam 300 apresentações, todas com o mesmo gráfico subindo.',
    ],
    caption: 'Foto oficial do recorde, tirada em cima da hora.',
    nextTip: 'Construa ao menos 4 produtos reais antes do último sino.',
  },
  pousou: {
    title: 'Casa de Vidro',
    kind: 'O melhor final',
    headline: 'BOLHA VIRA VIDRO E NINGUÉM SE MACHUCA; MERCADO ACHA CHATO',
    subhead: 'Empresa de IA descobre que vender coisas úteis também funciona.',
    body: [
      'A película endureceu no último sopro. Era o peso dos produtos reais, que ninguém tinha posto na apresentação.',
      'As agulhas agora batem e caem no jardim. Sammy as recolhe toda manhã. Diz que uma delas, no fundo, tinha razão.',
    ],
    caption: 'Cúpula aberta à visitação, das nove às cinco.',
    nextTip: 'Final perfeito. Tente de novo sem levar nenhum furo.',
  },
}
