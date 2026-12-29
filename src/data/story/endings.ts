import type { Condition, LemonadeEndingId, StoryEndingId } from '../../engine/story/types'
import type { EndingText } from '../endings'

export const FICTION_NOTICE =
  'Obra de ficção e sátira. Pessoas, bancos e empresas são inventados. Nada aqui descreve fatos sobre pessoas reais.'

/** Aparece antes da campanha do banqueiro. */
export const BANKER_NOTICE =
  'Paródia inspirada em notícias sobre bancos que cresceram pagando juros altos. Dante e todas as cenas são inventados: não é um retrato de ninguém, nem um relato de fatos.'

/** Em cada grupo, vale a primeira linha cuja condição vale. */
export type Epilogues = { when?: Condition & { endings?: StoryEndingId[] }; text: string }[][]

export const STORY_ENDINGS: Record<LemonadeEndingId, Omit<EndingText, 'briefs'>> = {
  helicoptero: {
    title: 'Voo Sem Volta',
    kind: 'Fuga',
    headline: 'SÓCIOS DO VULCÃO DECOLAM E DEIXAM A FILA NO CHÃO',
    subhead: 'Helicóptero some no horizonte com duas pessoas e uma mala.',
    body: [
      'A dupla informou que se tratava de "uma viagem curta". A bagagem incluía pijama, passaporte e R$ 10 bilhões.',
      'No destino, um paraíso sem extradição, só há uma barraca de limonada. O copo custa US$ 90. A dupla já reclamou.',
    ],
    caption: 'O último ativo do banco, ganhando altitude.',
    nextTip: 'Dá para ganhar o jogo sem perder a cidade?',
  },
  laranja: {
    title: 'De Limão a Laranja',
    kind: 'Derrota',
    headline: 'DIRETOR QUE ASSINOU TUDO DIZ QUE NÃO LEU NADA',
    subhead: 'Nome aparece em 4.812 páginas. O do banqueiro, em nenhuma.',
    body: [
      'O antigo gênio do limão foi convidado a prestar esclarecimentos. Perguntado sobre a página 3.107, pediu um copo d\'água.',
      'Especialistas explicam: quem empresta o nome fica com a conta. A fruta, segundo a perícia, é a laranja.',
    ],
    caption: 'De limão a laranja em uma assinatura.',
    nextTip: 'Leia antes de assinar. E guarde uma cópia.',
  },
  delator: {
    title: 'Assinado: Limão',
    kind: 'Justiça em três vias',
    headline: 'DEPOIMENTO CONGELA BENS E DEVOLVE PARTE DO DINHEIRO',
    subhead: 'Banco Central intervém. "Foi emocionante", diz Gerônimo, sem alterar a voz.',
    body: [
      'As provas chegaram a tempo de bloquear mansões, quadros e um vulcão de LED. A fila começa a receber em ordem.',
      'Quem denunciou não ficou com nada, a não ser o sono em dia e um carimbo de "recebido".',
    ],
    caption: 'O momento exato em que o carimbo fez história.',
    nextTip: 'E se a cidade inteira soubesse ao mesmo tempo?',
  },
  furo: {
    title: 'O Furo do Século',
    kind: 'A verdade, impressa',
    headline: 'O COFRE ESTAVA VAZIO, E NÓS TEMOS AS PROVAS',
    subhead: 'Reportagem de Bia Furo e Limonada mostra a volta que o dinheiro dava.',
    body: [
      'Os mesmos R$ 10 bilhões foram anunciados cinco vezes no mesmo dia, em cinco empresas. As notas tinham até o mesmo clipe.',
      'O jornal perdeu seu maior anunciante e ganhou 2 milhões de leitores. O horóscopo voltou a falar de amor.',
    ],
    caption: 'A dupla que leu a página 3.107.',
    nextTip: 'A verdade correu. Quem não foi avisado correu atrás.',
  },
  praca: {
    title: 'O Banco da Praça',
    kind: 'Vitória da fila',
    headline: 'LIMONADA PAGA A FILA E COMPRA UM BANCO DE VERDADE',
    subhead: 'É de madeira, fica na praça e nunca deixou ninguém na mão.',
    body: [
      'Em vez de fugir, a turma da barraca abriu a porta e pagou quem estava esperando, um por um, olhando no olho.',
      'Terminou o dia sem nada no bolso e com a cidade inteira cumprimentando na rua. Economistas ainda não sabem calcular isso.',
    ],
    caption: 'A primeira fila que terminou com abraço.',
    nextTip: 'Final raro. Há outros sete jeitos de contar esta história.',
  },
  grande: {
    title: 'Grande Demais Pra Cair',
    kind: 'Vitória cínica',
    headline: 'BANCO É SALVO COM DINHEIRO PÚBLICO; PÚBLICO NÃO FOI SALVO',
    subhead: 'Três ligações e um pudim resolveram o que a matemática não resolvia.',
    body: [
      'O Dr. Favorino apresentou pessoas a pessoas. Às 18h, o rombo do banco virou problema de quem nunca teve conta nele.',
      'Você agora preside o banco. A torre ganhou lava nova. No térreo, já tem fila: 155% do CDI.',
    ],
    caption: 'Nova diretoria, mesma lava.',
    nextTip: 'O ciclo recomeça. A não ser que alguém devolva a ligação.',
  },
  limonada: {
    title: 'Limonada de Verdade',
    kind: 'Final doce',
    headline: 'CIDADE QUEBRA; BARRACA DE LIMONADA TEM O MELHOR DIA DO ANO',
    subhead: 'Tem limão, tem gelo e tem troco. Analistas pedem para entender.',
    body: [
      'Enquanto o papel virava papel, uma barraca vendeu 31 mil copos a quem só precisava sentar um pouco.',
      'A receita é da Dona Cida, o gelo é do Léo e a conta é do Dário. O lucro cabe em um caderninho, e fecha.',
    ],
    caption: 'O único ativo da cidade que não derreteu.',
    nextTip: 'Você construiu algo real. E se tentasse salvar a fila?',
  },
  plateia: {
    title: 'De Camarote',
    kind: 'Você só olhou',
    headline: 'TESTEMUNHA DIZ QUE "JÁ DESCONFIAVA", MAS NÃO CONTOU A NINGUÉM',
    subhead: 'Bolha estoura. Muita gente sabia um pedacinho.',
    body: [
      'Uma pessoa que circulou por toda a Faria Limão nos últimos dias admitiu ter achado tudo "meio esquisito".',
      'Perguntada sobre por que não fez nada, respondeu que achou que alguém ia fazer. Todos acharam.',
    ],
    caption: 'A vista era ótima.',
    nextTip: 'Depois do estouro, vá ao banco, ao heliponto, ao jornal ou à sua barraca.',
  },
}

/** "E os outros?": a primeira linha que vale em cada grupo entra no jornal. */
export const EPILOGUES: Epilogues = [
  [
    { when: { endings: ['praca'] }, text: 'Dona Cida recebeu cada centavo. Comprou o sítio de volta e batizou a cabra de Liquidez.' },
    { when: { all: ['cida_salva'] }, text: 'Dona Cida recuperou o sítio com a sua ajuda e conta essa história para todo freguês.' },
    { when: { any: ['cida_fora', 'cida_metade'] }, text: 'Dona Cida não perdeu nada: perguntou antes. Agora dá aula de finanças na feira.' },
    { when: { all: ['cida_tudo'] }, text: 'Dona Cida recebeu só até o limite garantido. Aos 71, voltou a acordar às 4h.' },
    { text: 'Dona Cida ainda espera na fila. Ela tentou te perguntar.' },
  ],
  [
    { when: { all: ['feira_avisada'] }, text: 'Os feirantes, avisados a tempo, tiraram o dinheiro com calma. Ninguém pisou em ninguém.' },
    { when: { all: ['feira_cdb'], endings: ['praca', 'delator'] }, text: 'Os 214 feirantes receberam de volta. O papagaio encerrou a conta.' },
    { when: { all: ['feira_cdb'] }, text: '214 feirantes perderam o que passava do limite. Seu Zé adiou a cirurgia.' },
  ],
  [
    { when: { endings: ['helicoptero'] }, text: 'Dante Vulcão já é amigo do dono da ilha. Ele tem uma ideia para um banco.' },
    { when: { all: ['dante_ficou'] }, text: 'Dante Vulcão perdeu o voo e agora organiza festas no pátio, das 14h às 15h.' },
    { when: { endings: ['delator'] }, text: 'Dante Vulcão foi parado na pista e abraçou os fiscais pelo nome.' },
    { when: { endings: ['grande'] }, text: 'Dante Vulcão virou "consultor sênior". Do banco. Salvo por você.' },
    { text: 'Dante Vulcão mandou um cartão-postal: "Saudades, amigos". Sem remetente.' },
  ],
  [
    { when: { all: ['gelo'] }, text: 'Léo Fiado hoje é o maior fabricante de gelo do país. Recebe à vista e ainda se assusta.' },
    { when: { all: ['masa_pensou'] }, text: 'Tio Masa ligou para as professoras. Elas agora escolhem os investimentos. Rendeu.' },
    { text: 'O galpão da Nuvem Carnê virou a maior pista de patins do hemisfério.' },
  ],
  [
    { when: { any: ['vendeu_provas', 'traiu_urso'] }, text: 'Miguel Urso se mudou. Deixou o barbante e um bilhete: "Era só ter lido."' },
    { when: { all: ['urso1'] }, text: 'Miguel Urso ganhou R$ 4.100 na queda. Doou para a fila e voltou para o porão, sorrindo.' },
    { text: 'Um homem em um porão tinha previsto tudo. Ninguém tocou a campainha.' },
  ],
]
