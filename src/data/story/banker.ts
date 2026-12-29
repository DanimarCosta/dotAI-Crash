import type { BankerEndingId, Dialogue, Script, TalkId } from '../../engine/story/types'
import type { EndingText } from '../endings'
import type { Epilogues } from './endings'
import type { Tip } from './world'

/**
 * Campanha "Banco Vulcão": ascensão e queda contadas por dentro, com o jogador no lugar de
 * Dante. O arco (banco pequeno, juros altos, papéis difíceis de vender, amigos influentes,
 * venda a um banco público, veto, liquidação) é o de casos noticiados. Pessoas, falas e
 * cenas são inventadas: ver "Personagens" no CLAUDE.md antes de mexer.
 */

/** Um capítulo termina quando a marca `done` é gravada. */
export interface Chapter {
  title: string
  goal: string
  at: TalkId
  done: string
}

export const BANKER_CHAPTERS: Chapter[] = [
  { title: 'O Banco Mínimo', goal: 'Fale com a única cliente do banco', at: 'cida', done: 'aberto' },
  { title: '140% de Amor', goal: 'Vá à porta da sua torre nova e atraia depósitos', at: 'banco', done: 'c2' },
  { title: 'Papel Que Vale Ouro', goal: 'Aplique o dinheiro com o Tio Masa', at: 'masa', done: 'c3' },
  { title: 'Amigos em Todo Lugar', goal: 'Peça ajuda ao Dr. Favorino, no Bistrô', at: 'favorino', done: 'c4' },
  { title: 'O Casamento no Palácio', goal: 'Proponha negócio ao Banco do Palácio', at: 'nilo', done: 'c5' },
  { title: 'Documentos em Três Vias', goal: 'O Banco Central quer falar com você', at: 'geronimo', done: 'c6' },
  { title: 'A Última Oferta', goal: 'Tio Masa achou um comprador', at: 'masa', done: 'c7' },
]

const empty: Dialogue = { entries: [], nodes: {} }

const cida: Dialogue = {
  entries: [
    { when: { phase: 'estouro', none: ['cida_paga'] }, node: 'crash', fresh: true },
    { when: { phase: 'estouro' }, node: 'crashPaga' },
    { when: { none: ['aberto'] }, node: 'oi', fresh: true },
    { when: { all: ['c3'], none: ['cida_sitio'] }, node: 'sitio', fresh: true },
    { node: 'papo' },
  ],
  nodes: {
    oi: {
      who: 'cida',
      text: 'Moço, aqui é o Banco Mínimo? Vim fechar minha conta. Só sobrou eu e um cacto.',
      choices: [
        { text: 'Não feche! Acabei de comprar o banco.', goto: 'comprou' },
        { text: 'O cacto também é cliente?', goto: 'cacto' },
      ],
    },
    cacto: { who: 'cida', text: 'É. E tem mais saldo que eu.', goto: 'comprou' },
    comprou: { who: 'cida', text: 'Comprou? Mas esse banco tá quebrado, meu filho!', goto: 'visao' },
    visao: {
      who: 'narrador',
      text: 'Preço: quase nada, mais as dívidas. Dante Vulcão olha para o balcão torto e enxerga uma torre com lava no telhado.',
      choices: [
        { text: 'Agora ele se chama Banco Vulcão.', goto: 'taxa' },
        { text: 'Mínimo é o que ele tinha. Eu tenho amigos.', goto: 'taxa' },
      ],
    },
    taxa: {
      who: 'cida',
      text: 'Bonito. E por que eu deixaria meu dinheirinho aqui, se o bancão me paga 100% do CDI?',
      effects: { pocket: 2e6, learn: 'cdb' },
      choices: [
        { text: 'Porque eu pago 140%.', effects: { risk: 8, pocket: 12e6, trust: { cida: 1 }, set: ['juros140'], learn: 'risco' }, goto: 'taxa140' },
        { text: 'Pago 105% e atendo pelo nome.', effects: { risk: 1, pocket: 3e6, trust: { cida: 2 }, lastro: 1, set: ['juros105'] }, goto: 'taxa105' },
        { text: 'Porque, se eu quebrar, o fundo garantidor cobre.', effects: { risk: 6, pocket: 9e6, set: ['vendeu_fundo'], learn: 'garantidor' }, goto: 'taxaFundo' },
      ],
    },
    taxa140: { who: 'cida', text: 'Quarenta a mais? Em cima da banana barata eu sempre olho embaixo da caixa. Mas tá, põe meus trocados.', goto: 'sopro' },
    taxa105: { who: 'cida', text: 'Pelo nome? O gerente do bancão me chama de "protocolo". Fechado, seu Dante.', goto: 'sopro' },
    taxaFundo: { who: 'cida', text: 'Então o risco é seu, o juro é meu e a conta é da vaquinha dos outros bancos? Que esperto.', goto: 'sopro' },
    sopro: {
      who: 'narrador',
      text: 'Ploc. Em volta do balcão surge uma película cor-de-rosa. Ela respira. Dentro dela, tudo parece possível.',
      effects: { grow: 1 },
      goto: 'livre',
    },
    livre: {
      who: 'cida',
      text: 'Olha só, até torre brotou! Vai lá, meu filho. E não esquece onde fica o balcão.',
      effects: { set: ['aberto'] },
    },

    sitio: {
      who: 'cida',
      text: 'Seu Dante, vendi o sítio. R$ 400 mil. O fundo só garante R$ 250 mil por pessoa, né? Ponho tudo aqui?',
      effects: { learn: 'garantidor' },
      choices: [
        { text: 'Põe tudo. Eu cuido de você.', effects: { pocket: 400e3, risk: 2, trust: { cida: 1 }, set: ['cida_sitio', 'cida_tudo'] }, goto: 'sitioTudo' },
        { text: 'Só até o limite. O resto, em outro banco.', effects: { pocket: 250e3, trust: { cida: 3 }, set: ['cida_sitio', 'cida_metade'] }, goto: 'sitioMetade' },
      ],
    },
    sitioTudo: { who: 'cida', text: 'Então tá. Se um moço tão ocupado diz que cuida, é porque cuida.' },
    sitioMetade: { who: 'cida', text: 'Um banqueiro me mandando para outro banco? Agora sim eu confio.' },
    papo: { who: 'cida', text: 'Tá sumido, hein? O cacto perguntou de você.' },

    crash: {
      who: 'cida',
      text: 'Tão dizendo que o banco acabou. Eu vim falar com você, não com a televisão. Acabou?',
      choices: [
        { text: 'Pagar a Dona Cida agora, do próprio bolso', need: { pocket: 400e3 }, hint: 'Não há R$ 400 mil no caixa', effects: { pocket: -400e3, trust: { cida: 3 }, set: ['cida_paga'] }, goto: 'crashPaga' },
        { text: 'Acabou. Me desculpa.', goto: 'crashTriste' },
        { text: 'É boato. Volte amanhã.', effects: { trust: { cida: -4 } }, goto: 'crashBoato' },
      ],
    },
    crashPaga: { who: 'cida', text: 'Obrigada, meu filho. Agora olha a fila atrás de mim. Todo mundo ali também tem nome.' },
    crashTriste: { who: 'cida', text: 'Pelo menos você disse na minha cara. Tem gente que só avisa do aeroporto.' },
    crashBoato: { who: 'cida', text: 'Eu vendo fruta há cinquenta anos, seu Dante. Conheço cheiro de coisa passada.' },
  },
}

const banco: Dialogue = {
  entries: [
    { when: { phase: 'estouro' }, node: 'crash', fresh: true },
    { when: { none: ['c2'] }, node: 'torre', fresh: true },
    { node: 'olhar' },
  ],
  nodes: {
    torre: {
      who: 'narrador',
      text: 'Sua torre: mármore, dourado e lava de LED. Só falta dinheiro dentro. Como chamar o povo?',
      choices: [
        { text: 'Pagar influenciador para dançar com o CDB', effects: { risk: 8, pocket: 40e6, learn: 'expectativa', set: ['influ', 'c2'] }, goto: 'influ' },
        { text: 'Anúncio gigante, letra miúda minúscula', effects: { risk: 6, pocket: 30e6, learn: 'risco', set: ['miuda', 'c2'] }, goto: 'miuda' },
        { text: 'Explicar o risco, com calma, para cada um', effects: { risk: 1, pocket: 6e6, lastro: 1, trust: { urso: 2 }, learn: 'risco', set: ['sincero', 'c2'] }, goto: 'sincero' },
      ],
    },
    influ: { who: 'narrador', text: 'A coreografia "Vai Que Rende" tem 90 milhões de visualizações. Ninguém lembra a letra. A letra era o risco.', goto: 'cresce' },
    miuda: { who: 'narrador', text: 'O outdoor promete 140%. A letra miúda fica do lado de trás, voltada para o rio.', goto: 'cresce' },
    sincero: { who: 'narrador', text: 'Metade vai embora. A outra metade fica, entende e traz a cunhada. Demora. Funciona.', goto: 'cresceDevagar' },
    cresce: {
      who: 'narrador',
      text: 'Em poucos meses, a fila dobra a esquina. Agora você deve juros altos a milhares de pessoas. Todo mês.',
      effects: { grow: 2, paper: 8e9, risk: 4 },
      goto: 'pressa',
    },
    cresceDevagar: {
      who: 'narrador',
      text: 'A fila é pequena, mas sorri. Agora você deve juros a gente que sabe o seu endereço.',
      effects: { grow: 2, paper: 1e9 },
      goto: 'pressa',
    },
    pressa: { who: 'masa', text: 'Dante, meu garoto! Dinheiro parado estraga. Passa no Fundo Sem Fundo, tenho papel que é um ouro!' },
    olhar: { who: 'narrador', text: 'O porteiro cumprimenta você pelo nome. É o único que sabe quanto a lava gasta de luz.' },
    crash: {
      who: 'narrador',
      text: 'A fila some de vista. Um homem de terno cinza descola as letras da fachada. Só falta o "ÃO".',
      choices: [
        { text: 'Vender iate, torre e lava. Pagar a fila.', need: { pocket: 60e6, none: ['carteira_vazia'] }, hint: 'Exige R$ 60 mi em caixa e contas verdadeiras', effects: { ending: 'fila_paga' } },
        { text: 'Sentar na recepção e esperar o Banco Central', effects: { ending: 'liquidado' } },
        { text: 'Ainda não.', goto: 'crashNao' },
      ],
    },
    crashNao: { who: 'narrador', text: 'Você dá a volta no quarteirão. A fila também dá.' },
  },
}

const masa: Dialogue = {
  entries: [
    { when: { phase: 'estouro' }, node: 'crash' },
    { when: { all: ['c2'], none: ['c3'] }, node: 'papel', fresh: true },
    { when: { all: ['c6'], none: ['c7'] }, node: 'oferta', fresh: true },
    { node: 'papo' },
  ],
  nodes: {
    papel: {
      who: 'masa',
      text: 'Olha que beleza: precatório! Dívida que o governo perdeu na Justiça. Ele paga, com certeza. Só não diz o ano.',
      effects: { learn: 'precatorio' },
      choices: [
        { text: 'Compro barato e anoto pelo valor cheio.', effects: { paper: 20e9, risk: 9, learn: 'lastro', set: ['inflou', 'c3'] }, goto: 'inflou' },
        { text: 'Compro pouco e anoto o que paguei.', effects: { paper: 3e9, risk: 2, lastro: 1, set: ['honesto', 'c3'] }, goto: 'honesto' },
        { text: 'E se um fundo meu comprar de outro fundo meu?', effects: { paper: 35e9, risk: 13, learn: 'circular', set: ['inflou', 'circular', 'c3'] }, goto: 'circular' },
      ],
    },
    inflou: { who: 'masa', text: 'Pagou 10, anotou 100. Lucro de 90 sem sair da cadeira! Isso é o que eu chamo de contabilidade criativa.', goto: 'liquidez' },
    honesto: { who: 'masa', text: 'Pagou 10, anotou 10? Que coisa triste. Assim ninguém te convida para nada.', goto: 'liquidez' },
    circular: { who: 'masa', text: 'Você vende para você, cada vez mais caro, e o preço de mercado é você! Eu queria ter pensado nisso. Pensei?', goto: 'liquidez' },
    liquidez: {
      who: 'narrador',
      text: 'Um detalhe: a fila pode sacar em meses. O papel paga em anos. Ninguém comentou o detalhe.',
      effects: { learn: 'liquidez', grow: 3 },
      goto: 'conselho',
    },
    conselho: { who: 'masa', text: 'Agora você é grande! E gente grande precisa de amigos grandes. Fala com o Favorino, no Bistrô.' },

    oferta: {
      who: 'masa',
      text: 'Achei quem compre seu banco! Grupo Miragem, do deserto. Três bilhões, à vista. Só não consegui ver ninguém deles.',
      choices: [
        { text: 'Anuncia já! Viajo hoje à noite para assinar.', effects: { paper: 3e9, risk: 10, set: ['miragem', 'c7'], grow: 4 }, goto: 'anuncio' },
        { text: 'Quem são os donos?', goto: 'donos' },
        { text: 'Não vendo. O banco é pequeno e está pago.', need: { lastro: 3, none: ['carteira_vazia', 'inflou'] }, hint: 'Exige um banco pequeno e honesto desde o começo', effects: { set: ['c7'], ending: 'minimo' } },
      ],
    },
    donos: {
      who: 'masa',
      text: 'Ótima pergunta! O site diz "fundado amanhã". E a foto da diretoria é de um banco de imagens.',
      choices: [
        { text: 'Serve. Anuncia.', effects: { paper: 3e9, risk: 10, set: ['miragem', 'c7'], grow: 4 }, goto: 'anuncio' },
        { text: 'Chega. Vou contar a verdade à fila.', effects: { trust: { cida: 1, bia: 2 }, set: ['verdade', 'c7'], grow: 4 }, goto: 'verdade' },
      ],
    },
    anuncio: {
      who: 'narrador',
      text: 'O anúncio sai às seis da tarde. Às sete, o jatinho está abastecido. Às oito, alguém resolve conferir a miragem.',
      goto: 'estoura',
    },
    verdade: {
      who: 'narrador',
      text: 'Você sobe em um caixote e diz: "Não tem dinheiro para todo mundo hoje". O silêncio dura quatro segundos.',
      goto: 'estoura',
    },
    estoura: {
      who: 'narrador',
      text: 'O Banco Central publica duas linhas. Liquidação. Lá em cima, a película faz um barulhinho.',
      effects: { learn: 'liquidacao', crash: true },
    },
    papo: { who: 'masa', text: 'Eu investi no seu banco? Investi! Quanto? Não faço ideia! Que fase boa.' },
    crash: { who: 'masa', text: 'Eu tinha seis bilhões aí! Ou eram sessenta? Alguém anotou?' },
  },
}

const favorino: Dialogue = {
  entries: [
    { when: { phase: 'estouro' }, node: 'crash' },
    { when: { all: ['c3'], none: ['favorino1'] }, node: 'conversa', fresh: true },
    { node: 'papo' },
  ],
  nodes: {
    conversa: {
      who: 'favorino',
      text: 'Meu caro, dinheiro você tem. Falta sossego. E sossego, nesta cidade, é uma agenda de telefones.',
      effects: { set: ['favorino1'] },
      choices: [
        { text: 'Monte a lista. Eu cuido do iate.', effects: { risk: 3, trust: { favorino: 3 }, set: ['convite'], grow: 4 }, goto: 'lista' },
        { text: 'Quero um conselho, não contatos.', effects: { trust: { favorino: -1 }, lastro: 1, set: ['sem_festa', 'c4'], grow: 4 }, goto: 'conselho' },
      ],
    },
    lista: { who: 'favorino', text: 'Excelente. Convido quem manda, quem fiscaliza e quem casa com eles. O iate fica no píer, ao sul.' },
    conselho: { who: 'favorino', text: 'Conselho? Cresça menos. Pronto. É de graça, por isso ninguém pede. Boa sorte no Palácio.' },
    papo: { who: 'favorino', text: 'Não me agradeça. Me deva.' },
    crash: { who: 'favorino', text: 'Dante? Dante… Não, não conheço. Tenho um tio Dante. Já morreu. Com licença.' },
  },
}

const iate: Dialogue = {
  entries: [
    { when: { phase: 'estouro' }, node: 'crash' },
    { when: { all: ['convite'], none: ['festa'] }, node: 'festa', fresh: true },
    { node: 'vazio' },
  ],
  nodes: {
    festa: {
      who: 'narrador',
      text: 'Noite no iate Taxa Fixa. Quem fiscaliza, quem é fiscalizado e o mesmo canapé. Você brinda com todos.',
      effects: { set: ['festa'], learn: 'conflito' },
      choices: [
        { text: 'Contratar o parente de cada convidado', effects: { pocket: -8e6, risk: 7, trust: { favorino: 1 }, set: ['padrinhos', 'c4'] }, goto: 'parentes' },
        { text: 'Patrocinar um congresso de ética em Lisboa', effects: { pocket: -5e6, risk: 5, set: ['forum', 'padrinhos', 'c4'] }, goto: 'forum' },
        { text: 'Servir o canapé e não pedir nada', effects: { pocket: -1e6, trust: { geronimo: 1 }, set: ['discreto', 'c4'] }, goto: 'discreto' },
      ],
    },
    parentes: { who: 'narrador', text: 'O banco ganha 43 consultores. Dois sabem onde fica o prédio. Um é um golden retriever chamado Compliance.', goto: 'fim' },
    forum: { who: 'narrador', text: 'O painel "Ética e Transparência" foi a portas fechadas. O pastel de nata estava excelente.', goto: 'fim' },
    discreto: { who: 'geronimo', text: 'O senhor não pediu nada. Isso é tão incomum que vou anotar.', goto: 'fim' },
    fim: { who: 'favorino', text: 'Todos adoraram você. Agora aproveite: o Nilo, do Banco do Palácio, está louco para crescer.' },
    vazio: { who: 'narrador', text: 'O iate balança sozinho. O capitão polia uma taça. Continua polindo.' },
    crash: { who: 'narrador', text: 'O convés está vazio. Ninguém que veio à festa se lembra de um barco.' },
  },
}

const nilo: Dialogue = {
  entries: [
    { when: { phase: 'estouro' }, node: 'crash', fresh: true },
    { when: { all: ['c4'], none: ['c5'] }, node: 'casamento', fresh: true },
    { node: 'papo' },
  ],
  nodes: {
    casamento: {
      who: 'nilo',
      text: 'Nilo Palácio, presidente do Banco do Palácio. O dono é o povo, mas quem escolhe o cafezinho sou eu. Casamos?',
      effects: { set: ['nilo1'] },
      choices: [
        { text: 'Compre minha carteira de empréstimos. Nem precisa abrir.', effects: { pocket: 120e6, risk: 13, learn: 'terceiros', set: ['carteira_vazia', 'c5'] }, goto: 'vazia' },
        { text: 'Compre metade do banco. Abro todos os livros.', effects: { pocket: 20e6, risk: 3, trust: { geronimo: 2 }, set: ['livros', 'c5'] }, goto: 'livros' },
        { text: 'Melhor não. Esse dinheiro é do povo.', effects: { trust: { cida: 1, geronimo: 1 }, lastro: 1, learn: 'terceiros', set: ['poupou', 'c5'] }, goto: 'poupou' },
      ],
    },
    vazia: { who: 'nilo', text: 'Que carteira leve! Deve ser moderna. Assinei. Se der errado, somos milhões para dividir a conta.', goto: 'chamado' },
    livros: { who: 'nilo', text: 'Abrir os livros? Que inusitado. Vou mandar para o Banco Central aprovar. É só uma formalidade… espero.', goto: 'chamado' },
    poupou: { who: 'nilo', text: 'O senhor está recusando dinheiro público? Deixe eu tirar uma foto. Ninguém vai acreditar.', goto: 'chamado' },
    chamado: { who: 'narrador', text: 'O celular toca. Número antigo, sem foto. "Aqui é do Banco Central. Traga os documentos. Em três vias."' },
    papo: { who: 'nilo', text: 'Banco público também sonha, viu? Sonha com banco privado.' },
    crash: {
      who: 'nilo',
      text: 'Dante, a carteira que você me vendeu está fazendo eco! O que eu digo ao povo?',
      choices: [
        { text: 'Diga que é estratégico. E cubra o buraco.', need: { all: ['carteira_vazia', 'padrinhos'] }, hint: 'Exige um negócio fechado e padrinhos fortes', effects: { ending: 'conta_povo' } },
        { text: 'Diga a verdade.', goto: 'crashVerdade' },
      ],
    },
    crashVerdade: { who: 'nilo', text: 'A verdade? Vou precisar de um memorando, dois pareceres e férias.' },
  },
}

const geronimo: Dialogue = {
  entries: [
    { when: { phase: 'estouro' }, node: 'crash', fresh: true },
    { when: { all: ['c5'], none: ['c6'] }, node: 'audiencia', fresh: true },
    { node: 'papo' },
  ],
  nodes: {
    audiencia: {
      who: 'geronimo',
      text: 'Senhor Vulcão. Li tudo. Somei tudo. Somei de novo, porque achei que o erro era meu.',
      goto: [{ when: { all: ['carteira_vazia'] }, to: 'veto' }, { when: { all: ['livros'] }, to: 'negado' }, { to: 'visita' }],
    },
    veto: {
      who: 'geronimo',
      text: 'A venda ao Palácio está negada. O senhor deve a muita gente, em breve, e tem papéis que pagam um dia, talvez.',
      effects: { risk: 5 },
      goto: 'escolha',
    },
    negado: {
      who: 'geronimo',
      text: 'O senhor abriu os livros, e agradeço. Por isso mesmo vi: a conta não fecha. Venda negada, com respeito.',
      effects: { risk: 3 },
      goto: 'escolha',
    },
    visita: { who: 'geronimo', text: 'O senhor não pediu nada ao Palácio. Vim só contar o caixa. Falta um pouco. Costuma faltar muito.', goto: 'escolha' },
    escolha: {
      who: 'geronimo',
      text: 'O que o senhor tem a dizer? Pode falar devagar. Eu anoto devagar.',
      choices: [
        { text: 'O senhor sabe quem são meus amigos?', need: { all: ['padrinhos'] }, hint: 'Você não fez os amigos certos', effects: { risk: 9, trust: { geronimo: -3 }, set: ['pressao', 'c6'] }, goto: 'pressao' },
        { text: 'Preciso de uma semana para arrumar a casa.', effects: { risk: 2, set: ['prazo', 'c6'] }, goto: 'prazo' },
        { text: 'Me ajude a pagar todo mundo.', effects: { trust: { geronimo: 3 }, set: ['colaborou', 'c6'] }, goto: 'colaborou' },
      ],
    },
    pressao: { who: 'geronimo', text: 'Sei. Três deles ligaram hoje. Anotei o horário de cada ligação, também em três vias.', goto: 'fim' },
    prazo: { who: 'geronimo', text: 'Uma semana. Quem pede uma semana costuma precisar de um milagre ou de uma mala.', goto: 'fim' },
    colaborou: { who: 'geronimo', text: 'Em trinta anos, o senhor é o segundo que me diz isso. O primeiro estava perguntando do ar-condicionado.', goto: 'fim' },
    fim: { who: 'narrador', text: 'Na calçada, o celular vibra. É o Tio Masa, em letras maiúsculas: "ACHEI UM COMPRADOR".' },
    papo: { who: 'geronimo', text: 'Bom dia. Protocolo?' },
    crash: {
      who: 'geronimo',
      text: 'O banco está em liquidação, senhor Vulcão. Significa que eu vendo o que existe e pago quem der.',
      choices: [
        { text: 'Contar tudo. Trouxe a lista de convidados.', need: { all: ['padrinhos'] }, hint: 'Exige ter o que contar', effects: { ending: 'delacao' } },
        { text: 'E os clientes?', goto: 'crashClientes' },
        { text: 'Só passei para dar um oi.', goto: 'crashOi' },
      ],
    },
    crashClientes: { who: 'geronimo', text: 'O fundo garantidor paga até o limite de cada um. É a vaquinha dos bancos. Nunca ordenharam tanto essa vaca.', effects: { learn: 'garantidor' } },
    crashOi: { who: 'geronimo', text: 'Oi. Anotado.' },
  },
}

const heliponto: Dialogue = {
  entries: [
    { when: { phase: 'estouro' }, node: 'embarque', fresh: true },
    { node: 'olhar' },
  ],
  nodes: {
    embarque: {
      who: 'narrador',
      text: 'A pista está vazia e o motor, ligado. O piloto pergunta: "Viagem de negócios ou de lazer?"',
      choices: [
        { text: 'Negócios. Volto na segunda.', effects: { ending: 'portao' } },
        { text: 'Desligue. Eu fico.', effects: { trust: { cida: 1 }, set: ['ficou'] }, goto: 'fico' },
      ],
    },
    fico: { who: 'narrador', text: 'O silêncio do motor é a coisa mais cara que você já comprou.' },
    olhar: { who: 'narrador', text: 'Seu helicóptero. O piloto já deixou um travesseiro no banco de trás, "por via das dúvidas".' },
  },
}

const couro: Dialogue = {
  entries: [
    { when: { phase: 'estouro' }, node: 'crash' },
    { when: { all: ['c2'], none: ['couro1'] }, node: 'oi', fresh: true },
    { node: 'papo' },
  ],
  nodes: {
    oi: {
      who: 'couro',
      text: 'Dante! Tenho uma fila de clientes sem dinheiro e você tem dinheiro sem clientes. Financia quem compra meus chips?',
      effects: { set: ['couro1'] },
      choices: [
        { text: 'Financio. Chip nunca desvaloriza, né?', effects: { paper: 6e9, risk: 6, trust: { couro: 2 }, learn: 'alavancagem', set: ['chips'] }, goto: 'sim' },
        { text: 'E se eles não pagarem?', effects: { trust: { urso: 1 } }, goto: 'nao' },
      ],
    },
    sim: { who: 'couro', text: 'Nunca! Só todo ano, quando eu lanço o novo. Assina aqui, aqui e na jaqueta.' },
    nao: { who: 'couro', text: 'Aí você fica com os chips! Aquecem que é uma beleza no inverno.' },
    papo: { who: 'couro', text: 'Quanto mais você empresta, mais eu vendo. Quanto mais eu vendo, mais você empresta. Lindo, né?' },
    crash: { who: 'couro', text: 'Meus clientes sumiram! Eram os seus? Eram os mesmos?' },
  },
}

const sammy: Dialogue = {
  entries: [
    { when: { phase: 'estouro' }, node: 'crash' },
    { when: { none: ['sammy1'] }, node: 'oi', fresh: true },
    { node: 'papo' },
  ],
  nodes: {
    oi: {
      who: 'sammy',
      text: 'Sua inteligência artificial pode aprovar empréstimo em um segundo. Ela aprova todos. É muito gentil.',
      effects: { set: ['sammy1'] },
      choices: [
        { text: 'Instala. Quanto mais empréstimo, melhor.', effects: { paper: 4e9, risk: 5, trust: { sammy: 2 }, set: ['ia_gentil'] }, goto: 'sim' },
        { text: 'Ela sabe dizer não?', effects: { trust: { dario: 1 } }, goto: 'nao' },
      ],
    },
    sim: { who: 'sammy', text: 'Pronto! Em cinco minutos ela emprestou para 900 pessoas. Uma delas é uma geladeira conectada.' },
    nao: { who: 'sammy', text: 'Está no plano. Sai junto com a superinteligência. Terça-feira.' },
    papo: { who: 'sammy', text: 'A geladeira está em dia, aliás. É a melhor cliente do seu banco.' },
    crash: { who: 'sammy', text: 'Se o seu banco acabou, quem paga a minha conta de luz de hoje?' },
  },
}

const urso: Dialogue = {
  entries: [
    { when: { phase: 'estouro' }, node: 'crash' },
    { when: { none: ['urso1'] }, node: 'oi', fresh: true },
    { node: 'papo' },
  ],
  nodes: {
    oi: {
      who: 'urso',
      text: 'Banqueiro no meu porão? Fiz sua conta em um guardanapo. Você paga 140 e ganha 100. Quem cobre os 40?',
      effects: { set: ['urso1'] },
      choices: [
        { text: 'O próximo da fila.', effects: { trust: { urso: 1 }, learn: 'bolha' }, goto: 'fila' },
        { text: 'O crescimento!', goto: 'cresce' },
        { text: 'Me mostra essa conta com calma.', effects: { lastro: 1, trust: { urso: 3 }, learn: 'bolha', set: ['ouviu_urso'] }, goto: 'conta' },
      ],
    },
    fila: { who: 'urso', text: 'Obrigado pela sinceridade. A maioria leva três slides para dizer isso.' },
    cresce: { who: 'urso', text: 'Crescer para pagar quem chegou antes. Tem nome, isso. Está escrito naquela parede, com barbante.' },
    conta: { who: 'urso', text: 'Encolhe. Cobra direito. Empresta para quem vende coisa. É feio, lento e dá para dormir.' },
    papo: { who: 'urso', text: 'Apostei contra você. Nada pessoal. Trouxe bolo.' },
    crash: { who: 'urso', text: 'Ganhei a aposta. Vim ver a fila e perdi a vontade de comemorar.' },
  },
}

const leo: Dialogue = {
  entries: [
    { when: { phase: 'estouro' }, node: 'crash' },
    { when: { none: ['leo1'] }, node: 'oi', fresh: true },
    { node: 'papo' },
  ],
  nodes: {
    oi: {
      who: 'leo',
      text: 'Seu Dante, preciso de uma parcela para pagar a parcela da parcela. O senhor me entende, né?',
      effects: { set: ['leo1'] },
      choices: [
        { text: 'Entendo como ninguém. Toma mais 480 vezes.', effects: { paper: 5e9, risk: 5, trust: { leo: 2 }, learn: 'alavancagem', set: ['rolou'] }, goto: 'sim' },
        { text: 'Vende o galpão e quita, Léo.', effects: { pocket: 4e6, trust: { leo: 1 }, set: ['quitou'] }, goto: 'nao' },
      ],
    },
    sim: { who: 'leo', text: 'Que alívio! Agora só devo o dobro. Devagarzinho.' },
    nao: { who: 'leo', text: 'Vender? Mas ele está cheio de… nada. Olha, até que é uma boa ideia.' },
    papo: { who: 'leo', text: 'Sabe o que nos une, Dante? O dia dez.' },
    crash: { who: 'leo', text: 'Se o credor sumiu, a dívida some junto? Pergunto para um amigo. Eu.' },
  },
}

const dario: Dialogue = {
  entries: [
    { when: { phase: 'estouro' }, node: 'crash' },
    { when: { none: ['dario1'] }, node: 'oi', fresh: true },
    { node: 'papo' },
  ],
  nodes: {
    oi: {
      who: 'dario',
      text: 'Nossa IA leu seu balanço e pediu para sair mais cedo. Quer ouvir o resumo? São 84 avisos.',
      effects: { set: ['dario1'] },
      choices: [
        { text: 'Quero. Todos.', effects: { risk: -4, trust: { dario: 3 }, learn: 'liquidez', set: ['ouviu_dario'] }, goto: 'sim' },
        { text: 'Resume em uma palavra.', goto: 'nao' },
      ],
    },
    sim: { who: 'dario', text: 'O aviso 1 é "a fila saca antes de o papel pagar". Os outros 83 são o mesmo, com mais educação.' },
    nao: { who: 'dario', text: '"Ui."' },
    papo: { who: 'dario', text: 'A IA perguntou se você está bem. Ela pergunta de todo mundo, mas de você foi duas vezes.' },
    crash: { who: 'dario', text: 'Aviso 85: aconteceu.' },
  },
}

const bia: Dialogue = {
  entries: [
    { when: { phase: 'estouro' }, node: 'crash' },
    { when: { none: ['bia1'] }, node: 'oi', fresh: true },
    { node: 'papo' },
  ],
  nodes: {
    oi: {
      who: 'bia',
      text: 'Bia Furo, do Journal. Pergunta simples: quem pagou o iate?',
      effects: { set: ['bia1'] },
      choices: [
        { text: 'Que tal um anúncio de página dupla?', effects: { pocket: -3e6, risk: 4, trust: { bia: -3 }, learn: 'conflito', set: ['anuncio'] }, goto: 'anuncio' },
        { text: 'Os clientes. Sem saber.', effects: { risk: 6, trust: { bia: 4 }, set: ['confessou'] }, goto: 'verdade' },
        { text: 'Ele é alugado da minha própria empresa.', effects: { risk: 2, trust: { bia: 1 } }, goto: 'alugado' },
      ],
    },
    anuncio: { who: 'bia', text: 'Meu chefe adorou. Eu guardei a nota fiscal. Um dia ela vira manchete.' },
    verdade: { who: 'bia', text: 'Espera, vou ligar o gravador… O senhor pode repetir isso sem sorrir?' },
    alugado: { who: 'bia', text: 'Aluga de você, para você, com o dinheiro dos outros. Vou precisar de um infográfico.' },
    papo: { who: 'bia', text: 'Ainda estou no iate. Em sentido figurado. No literal, me barraram.' },
    crash: { who: 'bia', text: 'Uma frase para a edição de amanhã, senhor Vulcão? Prometo não cortar. Desta vez não tem anúncio.' },
  },
}

const dialogues: Record<TalkId, Dialogue> = {
  cida, dante: empty, couro, sammy, leo, masa, urso, bia, geronimo, favorino, dario, nilo,
  barraca: empty, banco, cofre: empty, galpao: empty, iate, heliponto,
}

export const BANKER_SCRIPT: Script = {
  hero: 'dante',
  autoGrow: false,
  riskPerSecond: 0.005,
  timeout: [{ ending: 'liquidado' }],
  dialogues,
}

export const BANKER_ENDINGS: Record<BankerEndingId, Omit<EndingText, 'briefs'>> = {
  portao: {
    title: 'Portão de Embarque',
    kind: 'Queda',
    headline: 'BANQUEIRO É PARADO NA PISTA; MALA SEGUE VIAGEM SOZINHA',
    subhead: '"Era uma viagem de negócios", disse. O negócio era a viagem.',
    body: [
      'Dante Vulcão foi convidado a descer a escada do helicóptero que tinha acabado de subir. Cumprimentou os agentes pelo nome.',
      'O comprador do deserto não apareceu. Segundo a perícia, o Grupo Miragem era um telefone, uma planta e um eco.',
    ],
    caption: 'O voo mais curto da aviação executiva.',
    nextTip: 'A pista não era a única saída. Quem estava na fila sabia disso.',
  },
  liquidado: {
    title: 'Liquidação Total',
    kind: 'Fim de expediente',
    headline: 'BANCO CENTRAL DESLIGA A LAVA',
    subhead: 'Vaquinha dos bancos paga até o limite. O maior resgate da história vira a maior fila da história.',
    body: [
      'O dono esperou na recepção, com o crachá de visitante do próprio banco. Pediram que ele preenchesse uma ficha.',
      'A torre foi avaliada em R$ 2 bilhões. Sem a lava, em R$ 11 milhões. O cacto foi listado como único ativo de primeira linha.',
    ],
    caption: 'Última luz apagada às 18h, em três vias.',
    nextTip: 'Esperar também é uma escolha. Tente chegar ao fim com o caixa cheio.',
  },
  delacao: {
    title: 'Amnésia Coletiva',
    kind: 'Todo mundo na lista',
    headline: 'EX-BANQUEIRO CONTA TUDO; CONVIDADOS ESQUECEM ATÉ O NOME DO BARCO',
    subhead: 'Lista da festa tem 214 pessoas. Nenhuma sabe nadar, navegar ou lembrar.',
    body: [
      'O depoimento durou nove dias. Gerônimo pediu uma pausa para trocar a caneta. Foi a primeira vez que alguém o viu surpreso.',
      'Os amigos de todas as horas informaram que aquela não era uma delas. O golden retriever foi o único a confirmar presença.',
    ],
    caption: 'Três vias de cada nome. Acabou o papel.',
    nextTip: 'Amigo comprado vem sem garantia. E se você nunca tivesse feito a festa?',
  },
  fila_paga: {
    title: 'O Banqueiro da Fila',
    kind: 'Redenção',
    headline: 'DANTE VENDE IATE, TORRE E LAVA E PAGA A FILA NO BRAÇO',
    subhead: 'Terminou com um terno, um banquinho e o respeito de quem recebeu.',
    body: [
      'Foram onze horas chamando cada pessoa pelo nome. Desta vez não era técnica de vendas: ele estava lendo a lista de quem devia.',
      'O dinheiro acabou exatamente no último da fila. O último da fila era ele. Ficou devendo a si mesmo e disse que perdoa.',
    ],
    caption: 'Enfim, amigo de todo mundo.',
    nextTip: 'Final raro. Há um jeito ainda melhor, e muito mais sem graça.',
  },
  conta_povo: {
    title: 'A Conta É de Todos',
    kind: 'Vitória cínica',
    headline: 'BANCO DO PALÁCIO COBRE O BURACO; POVO DESCOBRE QUE ERA SÓCIO',
    subhead: 'Foram precisos um aperto de mão e sete milhões de contribuintes.',
    body: [
      'A carteira comprada pelo Palácio foi enfim aberta. Dentro havia outra carteira, menor. Dentro dela, um bilhete: "Obrigado, amigo".',
      'Dante segue em liberdade, com dor nas costas de tanto tapinha. A creche do bairro funciona agora em dias alternados.',
    ],
    caption: 'Os noivos dispensaram os convidados de pagar. Os outros, não.',
    nextTip: 'Você ganhou. Olhe quem perdeu e tente de novo.',
  },
  minimo: {
    title: 'O Banco Que Não Virou Notícia',
    kind: 'O melhor final',
    headline: 'NADA ACONTECE EM BANCO PEQUENO; JORNAL PUBLICA POR FALTA DE ASSUNTO',
    subhead: 'Emprestou para quem vende coisa, recebeu de volta e fechou às cinco.',
    body: [
      'Sem festa, sem lava e sem comprador misterioso, o Banco Vulcão tem 612 clientes. Dante sabe o nome de todos, porque são 612.',
      'A bolha continua lá, do tamanho de uma praça, sem estourar. Turistas acham bonito. Economistas acham entediante. É um elogio.',
    ],
    caption: 'O cacto foi promovido a gerente.',
    nextTip: 'Este é o final que nenhum banqueiro famoso escolheu. Parabéns.',
  },
}

export const BANKER_EPILOGUES: Epilogues = [
  [
    { when: { endings: ['minimo'] }, text: 'Dona Cida é a cliente número 1. O cacto, a número 2, com ciúme.' },
    { when: { endings: ['fila_paga'] }, text: 'Dona Cida recebeu tudo e levou um bolo. Dante chorou no bolo. Ela cobrou o bolo.' },
    { when: { all: ['cida_paga'] }, text: 'Dona Cida recebeu antes de todos e passou o resto do dia ajudando a fila.' },
    { when: { all: ['cida_metade'] }, text: 'Dona Cida só tinha até o limite garantido. Recebeu em quinze dias e recomenda perguntar.' },
    { when: { all: ['cida_tudo'] }, text: 'Dona Cida recebeu R$ 250 mil. Os outros R$ 150 mil eram metade do sítio.' },
    { text: 'Dona Cida tirou os trocados a tempo. Levou o cacto.' },
  ],
  [
    { when: { all: ['carteira_vazia'], endings: ['conta_povo'] }, text: 'Nilo Palácio foi promovido. A carteira está em um museu, na ala de arte conceitual.' },
    { when: { all: ['carteira_vazia'] }, text: 'Nilo Palácio explicou a carteira vazia por seis horas. Tinha levado slides. Vazios.' },
    { when: { all: ['livros'] }, text: 'Nilo Palácio leu os livros, enfim. Agora pede para ler os dos outros. Virou uma ameaça.' },
    { text: 'Nilo Palácio ainda procura um banco para casar. A creche do bairro ganhou telhado novo.' },
  ],
  [
    { when: { endings: ['delacao'] }, text: 'O Dr. Favorino mudou de número, de bistrô e de bigode.' },
    { when: { all: ['padrinhos'] }, text: 'O Dr. Favorino já almoça com o próximo banqueiro. O pudim é o mesmo.' },
    { text: 'O Dr. Favorino cita Dante como exemplo de fracasso: "Um homem sem dívidas de gratidão".' },
  ],
  [
    { when: { all: ['anuncio'] }, text: 'Bia Furo publicou a nota fiscal do anúncio no lugar do anúncio.' },
    { when: { all: ['confessou'] }, text: 'Bia Furo ganhou um prêmio pela entrevista em que o banqueiro parou de sorrir.' },
    { text: 'Bia Furo ainda quer saber quem pagou o iate. A pergunta virou nome de coluna.' },
  ],
  [
    { when: { all: ['chips'] }, text: 'O banco era dono de 40 mil chips do ano passado. Aquecem três escolas.' },
    { when: { all: ['ia_gentil'] }, text: 'A geladeira conectada quitou o empréstimo antes do prazo. É a única.' },
    { text: 'Miguel Urso guardou o guardanapo. Usa como marcador de página.' },
  ],
]

export const BANKER_HEADLINES: { flag?: string; text: string }[] = [
  { text: 'Banco com nome de desastre natural diz que é "só o nome"' },
  { text: 'Cacto é o correntista mais antigo da Faria Limão' },
  { text: 'Fundo garantidor lembra: "garantidor" não é sobrenome de mágico' },
  { flag: 'juros140', text: 'Vulcão paga 140% do CDI; matemática pede demissão' },
  { flag: 'influ', text: 'Dança do CDB vira febre; ninguém lê a legenda' },
  { flag: 'miuda', text: 'Letra miúda de outdoor é vista por um pato' },
  { flag: 'inflou', text: 'Papel comprado por 10 vale 100, afirma quem comprou' },
  { flag: 'circular', text: 'Fundo vende para fundo que vende para fundo; preço sobe, dizem os fundos' },
  { flag: 'festa', text: 'Congestionamento de lanchas oficiais em frente a iate particular' },
  { flag: 'padrinhos', text: 'Banco contrata 43 consultores e um golden retriever' },
  { flag: 'carteira_vazia', text: 'Banco do Palácio compra carteira e estranha a leveza' },
  { flag: 'livros', text: 'Banqueiro abre os livros; plateia pede bis' },
  { flag: 'pressao', text: 'Telefone do Banco Central toca sem parar; Gerônimo anota o toque' },
]

export const BANKER_CRASH_HEADLINES = [
  'BANCO VULCÃO ENTRA EM LIQUIDAÇÃO',
  'Grupo Miragem some do mapa; nunca esteve nele',
  'Convidados de festa em iate declaram ter medo de água',
  'Fundo garantidor abre a carteira e fecha os olhos',
]

export const BANKER_RISK: Record<number, Tip> = {
  25: { from: 'masa', text: 'Que bolha simpática! Dá para pôr uma maior por cima?' },
  50: { from: 'urso', text: 'Fiz a conta de novo. O guardanapo começou a chorar.' },
  75: { from: 'favorino', text: 'Meu caro, dois amigos seus pararam de atender. Um era eu.' },
  90: { from: 'cida', text: 'Seu Dante, a parede tá rachando. Chamo alguém?' },
}

export const BANKER_CRASH: Tip[] = [
  { from: 'favorino', text: 'Apague meu número. Aliás, que número?' },
  { from: 'nilo', text: 'Abri a carteira. Dante, me liga. Dante?' },
  { from: 'cida', text: 'Tô na fila. Trouxe banquinho. Você vem?' },
]
