import type { ActId } from '../engine/types'

/** Rodam em qualquer ato. */
export const EVERGREEN_HEADLINES = [
  'Padaria troca "pão quente" por "pão generativo" e abre capital',
  'Empresa empresta a cliente, que compra da empresa, que comemora vendas',
  'Analista recomenda comprar: "não entendi nada, logo é o futuro"',
  'Geladeira com IA avisa que o leite acabou; investidores choram de emoção',
  'CEO vende todas as ações para "passar mais tempo com o iate"',
  'Pesquisa: 9 em cada 10 projetos de IA são uma planilha chamada Cláudia',
  'Dentista vira especialista em semicondutores depois de um podcast',
  'Lucro é "métrica do passado", diz empresa que nunca teve um',
  'Vira-lata chamado Token recebe aporte de US$ 200 milhões',
  'Consultoria cobra US$ 4 milhões para sugerir "usar IA"',
]

export const ACT_HEADLINES: Record<ActId, string[]> = {
  1: [
    'Barraca de limonada com ".AI" no nome passa o valor de uma montadora',
    'Limão segue sem comentar o assunto',
    'Estagiário é confundido com visionário; os dois ganham o mesmo crachá',
  ],
  2: [
    'Mesmos US$ 10 bilhões são vistos em quatro empresas no mesmo dia',
    'Wall Street aplaude círculo: "é como uma linha, só que melhor"',
    'Nuvem Carnê parcela data center em 480 vezes sem susto',
  ],
  3: [
    'Papel em branco recebe avaliação de US$ 32 bilhões e contrata CFO',
    'ClosedAI compra servidores que serão inventados em 2031',
    'Bairro doa ventilador para esfriar placa de vídeo',
  ],
  4: [
    'Agência rebaixa dívida de "AAA" para "aaaaah!"',
    'Fundo Sem Fundo procura fundo',
    'Galpão vazio vence prêmio de galpão mais valioso do mundo',
  ],
  5: [
    'Bilionários negam pânico de dentro de um helicóptero',
    'Aluguel de iate sobe 900% "sem motivo aparente"',
    'Bombeiros perguntam se a fumaça também é generativa',
  ],
}
