import type { Dialogue, Script, TalkId } from '../../engine/story/types'

/**
 * O roteiro. Cada conversa é um grafo: `entries` escolhe por onde começa,
 * `choices` muda o mundo. Regras conferidas em story.test.ts: até 26 palavras por
 * fala, todo `goto` existe, toda marca lida é gravada em algum lugar.
 */

const cida: Dialogue = {
  entries: [
    { when: { phase: 'estouro', all: ['cida_tudo'] }, node: 'crashTudo', fresh: true },
    { when: { phase: 'estouro', any: ['cida_fora', 'cida_metade'] }, node: 'crashBem', fresh: true },
    { when: { phase: 'estouro' }, node: 'crashNeutro', fresh: true },
    { when: { none: ['aberto'] }, node: 'oi', fresh: true },
    { when: { none: ['cida_decidiu'] }, node: 'sitio', fresh: true },
    { when: { none: ['receita'] }, node: 'receita', fresh: true },
    { when: { all: ['feira_cdb'] }, node: 'papoFeira' },
    { when: { lastro: 3 }, node: 'papoSucesso' },
    { node: 'papo' },
  ],
  nodes: {
    oi: {
      who: 'cida',
      text: 'Bom dia, meu bem! E aí, a limonada? Vendeu quantos copos hoje?',
      choices: [
        { text: 'Dois. Um fui eu que comprei.', goto: 'adesivo' },
        { text: 'O mercado está difícil.', goto: 'adesivo' },
      ],
    },
    adesivo: {
      who: 'cida',
      text: 'Achei isto no lixo da feira de tecnologia: um adesivo escrito ".AI". Cola na barraca, vai que enfeita.',
      choices: [
        { text: 'Colar o adesivo', goto: 'explode' },
        { text: 'Prefiro vender limonada normal.', goto: 'colei' },
      ],
    },
    colei: { who: 'cida', text: 'Tarde demais, já colei. Ficou uma graça.', goto: 'explode' },
    explode: {
      who: 'narrador',
      text: 'Pneus cantam. Surgem dois fotógrafos e um drone. Sua barraca agora vale R$ 500 milhões. No papel.',
      effects: { paper: 500e6, set: ['adesivo'], learn: 'valuation' },
      goto: 'sopro',
    },
    sopro: {
      who: 'narrador',
      text: 'E a bolha respira fundo. A película cor-de-rosa corre pela rua e, onde ela passa, brota cidade.',
      effects: { grow: 1 },
      goto: 'dante1',
    },
    dante1: {
      who: 'dante',
      text: 'Que coisa mais linda! Dante Vulcão, do Banco Vulcão. Não vim comprar limonada. Vim ganhar um amigo.',
      goto: 'dante2',
    },
    dante2: {
      who: 'dante',
      text: 'Seu limão, meu dinheiro, nosso iate. Sócios?',
      choices: [
        { text: 'Sócios!', effects: { pocket: 2e6, risk: 4, trust: { dante: 2 }, set: ['vendeu'] }, goto: 'topou' },
        { text: 'De onde vem esse dinheiro?', effects: { trust: { cida: 1 }, set: ['curioso'] }, goto: 'curioso' },
        { text: 'Obrigado, mas eu só faço limonada.', effects: { trust: { cida: 2 }, set: ['recusou'] }, goto: 'recusou' },
      ],
    },
    topou: { who: 'dante', text: 'Sabia! Toma R$ 2 milhões para o café. Passa na minha torre: é a única com lava no telhado.', goto: 'caderno' },
    curioso: { who: 'dante', text: 'Do banco! E o do banco vem de quem confia no banco. Não é bonito? Passa na torre com lava no telhado.', goto: 'caderno' },
    recusou: { who: 'dante', text: 'Adoro gente difícil. Minha torre é aquela com lava no telhado. Todo mundo acaba passando lá.', goto: 'caderno' },
    caderno: {
      who: 'cida',
      text: 'Cheiroso, esse moço. Leva meu caderninho e anota o que não entender. Rico não pergunta, por isso quebra.',
      goto: 'livre',
    },
    livre: {
      who: 'cida',
      text: 'Agora vai conhecer a cidade! Quanto mais a bolha cresce, mais cidade aparece. Pega o patinete.',
      effects: { set: ['aberto'] },
    },

    sitio: {
      who: 'cida',
      text: 'Meu bem, vendi o sítio: R$ 400 mil. O gerente do Vulcão ofereceu um tal de CDB, 150% do CDI. É bom?',
      effects: { learn: 'cdb' },
      choices: [
        { text: 'Põe tudo! É banco, não tem erro.', effects: { pocket: 40e3, risk: 3, trust: { dante: 1 }, set: ['cida_tudo', 'cida_decidiu'] }, goto: 'sitioTudo' },
        { text: 'Divide: até o limite garantido em cada banco.', effects: { trust: { cida: 1 }, learn: 'garantidor', set: ['cida_metade', 'cida_decidiu'] }, goto: 'sitioMetade' },
        { text: 'Por que ele paga tão mais que os outros?', effects: { trust: { cida: 2 }, learn: 'risco', set: ['cida_fora', 'cida_decidiu'] }, goto: 'sitioFora' },
      ],
    },
    sitioTudo: { who: 'cida', text: 'Então tá, confio em você. O gerente até me deu uma caneta. E mandou R$ 40 mil de "indicação" para você.' },
    sitioMetade: { who: 'cida', text: 'Ah, então tem teto! R$ 250 mil aqui, o resto em outro banco. Ninguém tinha me contado do teto.' },
    sitioFora: { who: 'cida', text: 'Boa pergunta… Quando a banana tá barata demais na feira, eu olho embaixo da caixa. Vou deixar no banco velho.' },

    receita: {
      who: 'cida',
      text: 'E a limonada, hein? Com tanto dinheiro voando, ninguém lembrou de fazer uma que preste.',
      choices: [
        { text: 'Me ensina sua receita?', effects: { lastro: 1, trust: { cida: 1 }, learn: 'lastro', set: ['receita'] }, goto: 'receitaSim' },
        { text: 'Agora não, estou valendo R$ 500 milhões.', goto: 'receitaNao' },
      ],
    },
    receitaSim: { who: 'cida', text: 'Limão, rapadura e hortelã. Falta gelo, muito gelo, e alguém bom de conta para não faltar limão.' },
    receitaNao: { who: 'cida', text: 'Vale tudo isso e não tem troco para vinte.' },
    papoFeira: { who: 'cida', text: 'A feira inteira pôs dinheiro no Vulcão. Foi você que vendeu, né? O seu Zé pôs o da cirurgia.' },
    papoSucesso: { who: 'cida', text: 'Tem fila na barraca! De gente com sede, acredita? Não é investidor, é sede mesmo.' },
    papo: { who: 'cida', text: 'Anda com fé, meu bem. E com o caderninho.' },

    crashTudo: {
      who: 'cida',
      text: 'Meu sítio tá lá dentro. Você disse que não tinha erro. O fundo cobre R$ 250 mil. E os outros 150?',
      choices: [
        { text: 'Eu pago a diferença, agora.', need: { pocket: 150e3 }, hint: 'Precisa de R$ 150 mil no bolso', effects: { pocket: -150e3, trust: { cida: 3 }, set: ['cida_salva'] }, goto: 'crashPago' },
        { text: 'Me desculpa, Dona Cida.', goto: 'crashDesculpa' },
      ],
    },
    crashPago: { who: 'cida', text: 'Você não precisava… Precisava, sim. Obrigada. Agora vai resolver o resto.' },
    crashDesculpa: { who: 'cida', text: 'Desculpa não devolve sítio. Mas ainda dá tempo de você fazer alguma coisa certa hoje.' },
    crashBem: { who: 'cida', text: 'Ainda bem que você me ensinou a perguntar! Mas olha essa fila… eles não tiveram quem avisasse.' },
    crashNeutro: { who: 'cida', text: 'Pus o dinheiro do sítio lá semana passada. Tentei te perguntar, mas você só tinha tempo para gente importante.' },
  },
}

const dante: Dialogue = {
  entries: [
    { when: { phase: 'estouro' }, node: 'heli', fresh: true },
    { when: { none: ['dante1'] }, node: 'oi', fresh: true },
    { when: { laps: 1, none: ['assinou', 'nao_assinou'] }, node: 'diretor', fresh: true },
    { when: { trust: { dante: 3 }, none: ['convite', 'festa'] }, node: 'convite', fresh: true },
    { node: 'menu' },
  ],
  nodes: {
    oi: {
      who: 'dante',
      text: 'Olha quem veio! Café? Água? Um apartamento? Aqui ninguém é cliente. É amigo.',
      effects: { set: ['dante1'] },
      choices: [
        { text: 'Como funciona o seu banco?', goto: 'banco' },
        { text: 'Bonita a lava no telhado.', effects: { trust: { dante: 1 } }, goto: 'lava' },
      ],
    },
    lava: { who: 'dante', text: 'É LED! Mas ninguém pergunta. Quando o lugar é bonito, as pessoas param de perguntar.', goto: 'banco' },
    banco: {
      who: 'dante',
      text: 'Simples: quem deixa dinheiro comigo ganha 150% do CDI. Os outros pagam 100. Adivinha onde está a fila?',
      choices: [
        { text: 'E como você paga tanto?', effects: { learn: 'risco' }, goto: 'amigos' },
        { text: 'Genial.', effects: { trust: { dante: 1 } }, goto: 'amigos' },
      ],
    },
    amigos: {
      who: 'dante',
      text: 'Empresto para os amigos: chip, nuvem, inteligência artificial. Eles crescem, me pagam, eu pago a fila. Enquanto houver fila.',
      goto: 'menu',
    },
    menu: {
      who: 'dante',
      text: 'Então, em que posso te deixar feliz hoje?',
      choices: [
        { text: 'Levar a mala de R$ 10 bi', effects: { startRun: true, set: ['mala'] }, goto: 'mala' },
        { text: 'Vender CDB para a feira', need: { none: ['feira_cdb', 'feira_avisada'] }, effects: { pocket: 3e6, risk: 9, trust: { dante: 2, cida: -2 }, set: ['feira_cdb'] }, goto: 'feira' },
        { text: 'Vender um pedaço da barraca', need: { none: ['realizou'] }, effects: { pocket: 30e6, paperTimes: 0.8, risk: 6, trust: { dante: -1 }, learn: 'liquidez', set: ['realizou'] }, goto: 'realizou' },
        { text: 'Posso conhecer o cofre?', need: { none: ['acesso_cofre'], trust: { dante: 3 } }, hint: 'Dante ainda não confia tanto em você', effects: { set: ['acesso_cofre'] }, goto: 'cofre' },
        { text: 'Tenho provas. Quanto vale meu silêncio?', need: { evidence: 3, none: ['vendeu_provas'] }, effects: { pocket: 150e6, dropEvidence: true, risk: 8, trust: { dante: 2, urso: -4, bia: -3 }, set: ['vendeu_provas'] }, goto: 'silencio' },
        { text: 'Só passei para dar um oi.', goto: 'tchau' },
      ],
    },
    mala: { who: 'dante', text: 'Entrega para o Sammy e segue o caminho. Ela sempre volta. Vai rápido, antes que alguém pergunte de quem é.' },
    feira: {
      who: 'narrador',
      text: 'Em uma tarde, 214 feirantes assinaram. O moço do pastel assinou. O papagaio do moço do pastel tem conta.',
    },
    realizou: { who: 'dante', text: 'Trinta milhões de verdade por um pedacinho de papel. Olha você aprendendo! Só não conta para os outros que dá para fazer isso.' },
    cofre: { who: 'dante', text: 'Claro! Porta lateral, sem segredo entre amigos. Só não acende a luz. Nem comenta. Nem olha muito.' },
    silencio: { who: 'dante', text: 'Cento e cinquenta milhões. Viu? Nunca foi chantagem, foi consultoria. Me dá um abraço.' },
    tchau: { who: 'dante', text: 'Volta sempre. E lembra: nunca saia de um lugar sem deixar um presente.' },

    volta: {
      who: 'narrador',
      text: 'A mala voltou. São as mesmas notas, com o mesmo clipe. Cinco empresas anunciaram recorde. Nenhum centavo novo entrou.',
      effects: { learn: 'circular' },
      choices: [
        { text: 'Anotar os números de série', need: { lacks: ['serie'] }, effects: { evidence: 'serie' }, goto: 'voltaFim' },
        { text: 'Fingir que não reparei', effects: { trust: { dante: 1 } }, goto: 'voltaFim' },
      ],
    },
    voltaFim: { who: 'dante', text: 'Você nasceu para isso! Metade do mercado leva a vida inteira para dar uma volta dessas.' },

    diretor: {
      who: 'dante',
      text: 'Parabéns, agora você é diretoria! É só assinar aqui, aqui e nestas outras 4.812 páginas.',
      choices: [
        { text: 'Assinar tudo', effects: { pocket: 20e6, risk: 4, trust: { dante: 2 }, set: ['assinou'] }, goto: 'assinou' },
        { text: 'Ler antes de assinar', effects: { evidence: 'contrato', learn: 'laranja' }, goto: 'leu' },
        { text: 'Não assino nada.', effects: { trust: { dante: -1 }, set: ['nao_assinou'] }, goto: 'naoAssinou' },
      ],
    },
    leu: {
      who: 'narrador',
      text: 'Página 3.107: "quem assina responde por tudo, inclusive pelo que não sabe". Você guarda uma cópia.',
      choices: [
        { text: 'Assinar mesmo assim', effects: { pocket: 20e6, risk: 4, trust: { dante: 2 }, set: ['assinou'] }, goto: 'assinou' },
        { text: 'Devolver a caneta', effects: { trust: { dante: -1 }, set: ['nao_assinou'] }, goto: 'naoAssinou' },
      ],
    },
    assinou: { who: 'dante', text: 'Seu nome ficou lindo aí. Repara: o meu nem aparece. Sou muito humilde. Bônus de R$ 20 milhões na conta!' },
    naoAssinou: { who: 'dante', text: 'Sem mágoa. Eu acho outro nome. Nome é o que não falta nesta cidade.' },

    convite: {
      who: 'dante',
      text: 'Hoje tem festa no meu iate. Só gente que decide as coisas. Convite não se vende: se lembra. Vai no píer.',
      effects: { set: ['convite'], grow: 4 },
    },

    heli: {
      who: 'dante',
      text: 'Você! Sobrou um lugar no helicóptero. É só uma viagem curta. De uns quinze anos.',
      choices: [
        { text: 'Embarcar', need: { pocket: 20e6 }, hint: 'Precisa de R$ 20 mi no bolso: "combustível"', effects: { ending: 'helicoptero' } },
        { text: 'Tirar a chave do painel', need: { none: ['dante_ficou'], evidence: 2 }, hint: 'Precisa de 2 provas para o piloto acreditar', effects: { set: ['dante_ficou'], trust: { bia: 1, dante: -6 } }, goto: 'chave' },
        { text: 'E as pessoas na fila?', goto: 'fila' },
      ],
    },
    chave: { who: 'narrador', text: 'O piloto lê suas provas, desliga o motor e pede um café. Dante sorri. Pela primeira vez, só com a boca.' },
    fila: { who: 'dante', text: 'Eram amigos, não clientes. Amigo entende. O lugar ainda está vago, se você quiser.' },
  },
}

const couro: Dialogue = {
  entries: [
    { when: { phase: 'estouro' }, node: 'crash' },
    { when: { none: ['couro1'] }, node: 'oi', fresh: true },
    { when: { all: ['deve_couro'], riskMin: 55, none: ['couro_cobrou'] }, node: 'cobra', fresh: true },
    { node: 'papo' },
  ],
  nodes: {
    oi: {
      who: 'couro',
      text: 'Quarenta graus e a jaqueta fica. Quer chip? Não tem dinheiro? Eu te empresto. Para comprar de mim.',
      effects: { set: ['couro1'] },
      choices: [
        { text: 'Isso não é dar volta?', effects: { learn: 'circular' }, goto: 'volta' },
        { text: 'Me empresta, então!', effects: { pocket: 10e6, risk: 7, trust: { couro: 2 }, learn: 'alavancagem', set: ['deve_couro'] }, goto: 'empresta' },
        { text: 'E se ninguém te pagar?', effects: { trust: { couro: 1 } }, goto: 'calote' },
      ],
    },
    volta: { who: 'couro', text: 'Volta é coisa de carrossel. Isto é um ecossistema. Carrossel não aparece em capa de revista.' },
    empresta: { who: 'couro', text: 'R$ 10 milhões! Contabilizei como venda, como lucro e como amizade. Você comprou um chip e uma jaqueta.' },
    calote: { who: 'couro', text: 'Aí eu empresto mais, para eles me pagarem. Dívida é só amizade com calculadora.' },
    cobra: {
      who: 'couro',
      text: 'Lembra dos R$ 10 milhões? A bolha tá meio… rosa demais. Queria de volta. Sem pressa. Agora.',
      effects: { set: ['couro_cobrou'] },
      choices: [
        { text: 'Pagar', need: { pocket: 10e6 }, hint: 'Precisa de R$ 10 mi no bolso', effects: { pocket: -10e6, risk: -8, trust: { couro: 2 } }, goto: 'pagou' },
        { text: 'Me empresta mais para eu te pagar?', effects: { pocket: 10e6, risk: 9 }, goto: 'rolou' },
      ],
    },
    pagou: { who: 'couro', text: 'Você… pagou? Com dinheiro? Preciso sentar. Ninguém sabe em que linha da planilha isso entra.' },
    rolou: { who: 'couro', text: 'Agora você deve vinte e eu lucrei duas vezes. Você entende este negócio melhor que meu contador.' },
    papo: { who: 'couro', text: 'Não é pirâmide. É um triângulo de alta eficiência.' },
    crash: { who: 'couro', text: 'Estou vendendo a jaqueta. Tamanho M. Nunca foi lavada, por questão de princípio.' },
  },
}

const sammy: Dialogue = {
  entries: [
    { when: { phase: 'estouro' }, node: 'crash' },
    { when: { none: ['sammy1'] }, node: 'oi', fresh: true },
    { when: { none: ['tv_agi', 'tv_verdade', 'tv_limonada'] }, node: 'tv', fresh: true },
    { when: { lacks: ['guardanapo'] }, node: 'mesa', fresh: true },
    { node: 'papo' },
  ],
  nodes: {
    oi: {
      who: 'sammy',
      text: 'Oi! A gente salva o mundo terça-feira. Você teria R$ 7 trilhões aí? Pode ser em duas vezes.',
      effects: { set: ['sammy1'] },
      choices: [
        { text: 'O que a ClosedAI vende?', goto: 'vende' },
        { text: 'Closed não quer dizer fechado?', effects: { trust: { sammy: 1 } }, goto: 'fechado' },
      ],
    },
    vende: { who: 'sammy', text: 'Futuro! No presente a gente perde R$ 3 a cada R$ 1 que entra. Mas perde com muita escala.', goto: 'tv' },
    fechado: { who: 'sammy', text: 'A gente nasceu aberto, sem fins lucrativos. Aí fechou para poder abrir melhor. Faz sentido se você não pensar.', goto: 'tv' },
    tv: {
      who: 'sammy',
      text: 'Aliás, vem comigo na TV? Todo mundo quer ouvir o gênio do limão. Três, dois, um… AO VIVO!',
      choices: [
        { text: '"Superinteligência em seis meses!"', effects: { paperTimes: 2.5, risk: 12, trust: { sammy: 2 }, learn: 'expectativa', set: ['tv_agi'] }, goto: 'tvAgi' },
        { text: '"A gente ainda está testando."', effects: { paperTimes: 0.6, risk: -8, trust: { sammy: -2, dario: 2, bia: 1 }, learn: 'expectativa', set: ['tv_verdade'] }, goto: 'tvVerdade' },
        { text: '"Comprem limonada!"', effects: { pocket: 1e6, trust: { cida: 1 }, set: ['tv_limonada'] }, goto: 'tvLimonada' },
        { text: 'Hoje não.', goto: 'tvNao' },
      ],
    },
    tvAgi: { who: 'narrador', text: 'O gráfico fica na vertical. Sua barraca vale mais que uma companhia aérea. Você disse nove segundos de palavras.' },
    tvVerdade: { who: 'narrador', text: 'Silêncio no estúdio. O apresentador chora. As ações caem, e a bolha encolhe um pouco.' },
    tvLimonada: { who: 'narrador', text: 'Você vende 40 mil copos em uma hora. É a primeira receita real do programa em onze temporadas.' },
    tvNao: { who: 'sammy', text: 'Sem problema. Eu volto a perguntar em trinta segundos.' },
    mesa: {
      who: 'narrador',
      text: 'Sammy atende o telefone. Na mesa, o plano de negócios da ClosedAI: um guardanapo escrito "crescer" e uma mancha de molho.',
      choices: [
        { text: 'Guardar o guardanapo', effects: { evidence: 'guardanapo', trust: { sammy: -1 } }, goto: 'mesaPegou' },
        { text: 'Completar com "e lucrar?"', effects: { trust: { sammy: 2 } }, goto: 'mesaAjudou' },
      ],
    },
    mesaPegou: { who: 'sammy', text: 'Você viu um guardanapo por aqui? Ele vale R$ 900 bilhões. E é o único.' },
    mesaAjudou: { who: 'sammy', text: '"E lucrar"? Que ideia… disruptiva. Vou levar para o conselho. Eles vão me demitir de novo.' },
    papo: { who: 'sammy', text: 'Prejuízo hoje, mas a AGI sai terça. Não disse qual terça.' },
    crash: { who: 'sammy', text: 'Tecnicamente não quebramos: atingimos o lucro negativo máximo. Você sabe se helicóptero aceita promessa?' },
  },
}

const leo: Dialogue = {
  entries: [
    { when: { phase: 'estouro' }, node: 'crash' },
    { when: { none: ['leo1'] }, node: 'oi', fresh: true },
    { when: { all: ['receita'], none: ['gelo'] }, node: 'gelo', fresh: true },
    { node: 'papo' },
  ],
  nodes: {
    oi: {
      who: 'leo',
      text: 'Bem-vindo ao maior data center do hemisfério! Aluguei em 480 vezes. Não repara na bagunça. Nem na falta dela.',
      effects: { set: ['leo1'] },
      choices: [
        { text: 'E os servidores?', effects: { learn: 'alavancagem' }, goto: 'servidores' },
        { text: 'Posso dar uma volta lá dentro?', effects: { trust: { leo: 1 }, set: ['acesso_galpao'] }, goto: 'volta' },
        { text: 'E se atrasar uma parcela?', effects: { trust: { leo: 1 } }, goto: 'parcela' },
      ],
    },
    servidores: { who: 'leo', text: 'Chegam quando o Sammy me pagar. O Sammy paga quando o Dante pagar. O Dante paga quando eu pagar. Tá tudo encaminhado!' },
    volta: { who: 'leo', text: 'Pode! A porta lateral fica aberta. Se achar um servidor, me chama, que eu quero ver também.' },
    parcela: { who: 'leo', text: 'Aí cai tudo. Mas em ordem alfabética, então os bancos vêm antes de mim. É o meu plano de contingência.' },
    gelo: {
      who: 'leo',
      text: 'O ar-condicionado daqui esfria um galpão vazio a menos vinte graus. Uma fortuna de luz. E para quê?',
      choices: [
        { text: 'Dá para fazer gelo para limonada?', effects: { lastro: 1, trust: { leo: 3 }, set: ['gelo'] }, goto: 'geloSim' },
        { text: 'Para nada, pelo visto.', goto: 'geloNao' },
      ],
    },
    geloSim: { who: 'leo', text: 'Gelo… GELO! Um cliente que paga à vista! É a primeira coisa útil que sai deste prédio. Vou chorar.' },
    geloNao: { who: 'leo', text: 'Também acho. Mas se eu desligar, o Sammy não pode dizer que está ligado.' },
    papo: { who: 'leo', text: 'Dívida de R$ 100 bi é problema do meu eu de 2030. Coitado. Gosto dele.' },
    crash: { who: 'leo', text: 'Ligaram cobrando as 480 parcelas de uma vez. Falei que ia transferir a ligação e fugi para cá.' },
  },
}

const masa: Dialogue = {
  entries: [
    { when: { phase: 'estouro' }, node: 'crash' },
    { when: { none: ['masa1'] }, node: 'oi', fresh: true },
    { node: 'papo' },
  ],
  nodes: {
    oi: {
      who: 'masa',
      text: 'Você tem trinta segundos para me convencer. Já gostei! Mas continua. O que a sua empresa faz?',
      effects: { set: ['masa1'] },
      choices: [
        { text: 'Limonada.', goto: 'limonada' },
        { text: 'Limonada com inteligência artificial.', effects: { paper: 300e6 }, goto: 'comIa' },
        { text: '(Olhar para o horizonte em silêncio)', effects: { paper: 2e9, trust: { masa: 2 } }, goto: 'silencio' },
      ],
    },
    limonada: { who: 'masa', text: 'Só isso? Uma coisa que as pessoas bebem? Humm. Arriscado. E quanto você precisa?', goto: 'quanto' },
    comIa: { who: 'masa', text: 'Não entendi a parte da limonada. Perfeito. Quanto você precisa?', goto: 'quanto' },
    silencio: { who: 'masa', text: 'Que visão! Nem precisou de palavras. Estou arrepiado. Quanto você precisa?', goto: 'quanto' },
    quanto: {
      who: 'masa',
      text: 'Fala um número. Qualquer um. Meu fundo não tem fundo.',
      choices: [
        { text: 'R$ 20 mil, para um freezer.', effects: { pocket: 20e3, trust: { masa: -1, cida: 1 } }, goto: 'freezer' },
        { text: 'R$ 40 milhões.', effects: { pocket: 40e6, risk: 8, trust: { masa: 1 }, set: ['investido'] }, goto: 'milhoes' },
        { text: 'De quem é esse dinheiro?', effects: { trust: { masa: 2 }, risk: -5, learn: 'terceiros', set: ['masa_pensou'] }, goto: 'dequem' },
      ],
    },
    freezer: { who: 'masa', text: 'Vinte mil? Isso eu gasto em guardanapo. Toma. Que pedido estranho e específico.' },
    milhoes: { who: 'masa', text: 'Feito! Li seu contrato inteiro. As duas letras. "OK."' },
    dequem: { who: 'masa', text: 'De quem…? São aposentados. Professoras, acho. Nunca me perguntaram. Preciso ligar para alguém.' },
    papo: { who: 'masa', text: 'Uma vez investi em uma cadeira achando que era o fundador. Rendeu mais que os fundadores.' },
    crash: { who: 'masa', text: 'Achei o fundo do fundo. Tem um eco. As professoras estão ligando. São 60 mil. Educadíssimas, o que piora tudo.' },
  },
}

const urso: Dialogue = {
  entries: [
    { when: { phase: 'estouro' }, node: 'crash' },
    { when: { all: ['vendeu_provas'] }, node: 'traido' },
    { when: { none: ['urso1'] }, node: 'oi', fresh: true },
    { when: { all: ['traiu_urso'] }, node: 'traido' },
    { when: { evidence: 3 }, node: 'temTres' },
    { node: 'dica' },
  ],
  nodes: {
    oi: {
      who: 'urso',
      text: 'Te seguiram? Não? Claro, nem a mim me seguem. Olha essa parede. São dois anos de barbante.',
      effects: { set: ['urso1'] },
      goto: 'circulo',
    },
    circulo: {
      who: 'urso',
      text: 'Dante empresta ao Sammy, que paga o Léo, que compra do Couro, que atrai o Masa, que deposita no Dante. É UM CÍRCULO!',
      effects: { learn: 'bolha' },
      choices: [
        { text: 'O que eu posso fazer?', effects: { trust: { urso: 2 } }, goto: 'missao' },
        { text: 'Você ganha algo se tudo cair?', effects: { trust: { urso: 1, bia: 1 }, learn: 'conflito' }, goto: 'short' },
        { text: 'Fotografar a parede e vender ao Dante', effects: { pocket: 5e6, trust: { urso: -4, dante: 2 }, set: ['traiu_urso'] }, goto: 'traiu' },
      ],
    },
    short: { who: 'urso', text: '…Apostei R$ 300 na queda. É pouco, mas é conflito de interesse, sim. Boa pergunta. Finalmente alguém faz uma boa pergunta.', goto: 'missao' },
    missao: { who: 'urso', text: 'Junta três provas. Leva para a Bia, no jornal, ou para o Gerônimo, no Banco Central. Eu não posso: ninguém atende.' },
    traiu: { who: 'narrador', text: 'O Dante paga R$ 5 milhões pela foto e manda emoldurar. No dia seguinte, a luz do porão é cortada.' },
    dica: {
      who: 'urso',
      text: 'Procura onde ninguém olha: atrás do cofre, dentro do galpão, embaixo do guardanapo, na cabine do iate, na letra miúda e nas notas.',
    },
    temTres: { who: 'urso', text: 'Três provas! Entrega para a Bia, e a cidade toda fica sabendo. Ou para o Gerônimo, e cai mais devagar. Você escolhe.' },
    traido: { who: 'urso', text: 'Some daqui. O barbante eu perdoo. O resto, não.' },
    crash: { who: 'urso', text: 'Eu tinha razão. Passei dois anos esperando este dia e… não é nada divertido. Vai ajudar aquela gente.' },
  },
}

const bia: Dialogue = {
  entries: [
    { when: { phase: 'estouro', evidence: 3 }, node: 'crashProvas', fresh: true },
    { when: { phase: 'estouro' }, node: 'crash' },
    { when: { all: ['vendeu_provas'] }, node: 'soube' },
    { when: { none: ['bia1'] }, node: 'oi', fresh: true },
    { when: { evidence: 3 }, node: 'tres', fresh: true },
    { node: 'papo' },
  ],
  nodes: {
    oi: {
      who: 'bia',
      text: 'Bia Furo, do Journal. Trabalho com fatos, café e processo judicial. Tem história aí?',
      effects: { set: ['bia1'] },
      choices: [
        { text: 'Acho que o Banco Vulcão está vazio.', effects: { trust: { bia: 1 } }, goto: 'achar' },
        { text: 'Por que o jornal não publica nada?', effects: { trust: { bia: 1 }, learn: 'conflito' }, goto: 'anuncio' },
      ],
    },
    achar: { who: 'bia', text: '"Acho" é fofoca. Um documento é indício. Três é manchete. Me traz três.' },
    anuncio: { who: 'bia', text: 'Abre o jornal. Página 3: anúncio do Banco Vulcão. Página 5: Banco Vulcão. O horóscopo diz "invista no Vulcão". Me traz três provas.' },
    papo: { who: 'bia', text: 'Ainda preciso de três provas. Suspeita eu já tenho uma gaveta cheia.' },
    tres: {
      who: 'bia',
      text: 'Meu Deus. Isso é… tudo. Se eu publicar, a cidade corre para o banco na mesma hora. Quem chegar primeiro saca.',
      choices: [
        { text: 'Publica agora.', effects: { set: ['publicou'], trust: { bia: 2, dante: -6 }, crash: true }, goto: 'publicou' },
        { text: 'Me dá um tempo de avisar a feira antes.', need: { none: ['feira_avisada'] }, effects: { set: ['feira_avisada'], trust: { cida: 2 }, risk: 4 }, goto: 'avisou' },
        { text: 'Ainda não.', goto: 'espera' },
      ],
    },
    avisou: { who: 'narrador', text: 'De banca em banca, você explica o que é o limite garantido. Muita gente muda o dinheiro de lugar, sem correria.' },
    espera: { who: 'bia', text: 'Tudo bem. Mas notícia é igual peixe. Na segunda-feira já está cheirando.' },
    publicou: { who: 'bia', text: 'Rodando a prensa. Avisa quem você ama para não entrar em pânico. Eles vão entrar mesmo assim.' },
    soube: { who: 'bia', text: 'Soube que você tinha uma história. Soube também quanto ela custou. Pode ir.' },
    crash: { who: 'bia', text: 'A cidade está desabando e eu não tenho um documento para explicar por quê. Você tem?' },
    crashProvas: {
      who: 'bia',
      text: 'Fecho a edição em dois minutos. Quem assina a reportagem comigo?',
      choices: [
        { text: 'Eu assino. Com meu nome verdadeiro.', effects: { ending: 'furo' } },
        { text: 'Ainda preciso resolver uma coisa.', goto: 'crashEspera' },
      ],
    },
    crashEspera: { who: 'bia', text: 'Corre. Eu seguro a prensa enquanto der.' },
  },
}

const geronimo: Dialogue = {
  entries: [
    { when: { phase: 'estouro', evidence: 3 }, node: 'crashProvas', fresh: true },
    { when: { phase: 'estouro' }, node: 'crash' },
    { when: { none: ['geronimo1'] }, node: 'oi', fresh: true },
    { when: { evidence: 3, none: ['entregou_bc'] }, node: 'tres', fresh: true },
    { node: 'papo' },
  ],
  nodes: {
    oi: {
      who: 'geronimo',
      text: 'Bom dia. Esta é a minha voz animada. O Banco Central cuida do preço do dinheiro. E deste vaso de planta.',
      effects: { set: ['geronimo1'], learn: 'juros' },
      goto: 'papo',
    },
    papo: {
      who: 'geronimo',
      text: 'Observamos o Banco Vulcão. Observar é o que se faz enquanto o formulário circula.',
      choices: [
        { text: 'Sobe os juros, então!', need: { none: ['juros'], trust: { geronimo: 2 } }, hint: 'Gerônimo só ouve quem conhece', effects: { risk: -22, paperTimes: 0.7, trust: { couro: -1, leo: -1, dante: -1 }, set: ['juros'] }, goto: 'juros' },
        { text: 'Por que ninguém fez nada até agora?', effects: { trust: { geronimo: 1 } }, goto: 'porque' },
        { text: 'Tchau.', goto: 'tchau' },
      ],
    },
    juros: { who: 'geronimo', text: 'Mais 0,25%. O dinheiro ficou caro e a festa, mais baixa. Serei odiado no jantar. Obrigado pela companhia.' },
    porque: { who: 'geronimo', text: 'Houve reuniões. Depois, almoços. Os almoços são marcados pelo Dr. Favorino, na praça. O pudim é excelente. Infelizmente.' },
    tchau: { who: 'geronimo', text: 'Tenha um dia.' },
    tres: {
      who: 'geronimo',
      text: 'Três provas, em três vias. Com isto posso intervir no banco. Não será bonito. Será organizado.',
      choices: [
        { text: 'Entregar tudo.', effects: { set: ['entregou_bc'], trust: { geronimo: 3, dante: -6 }, crash: true }, goto: 'intervem' },
        { text: 'Preciso pensar.', goto: 'tchau' },
      ],
    },
    intervem: { who: 'geronimo', text: 'Carimbado. A bolha vai estourar de qualquer jeito, mas agora com crachá. Volte aqui para depor quando quiser.' },
    crash: {
      who: 'geronimo',
      text: 'Sem documentos, só posso lamentar em ata.',
      choices: [
        { text: 'Eu assinei como diretor. Quero contar tudo.', need: { all: ['assinou'] }, effects: { set: ['confessou'], ending: 'laranja' } },
        { text: 'Vou buscar alguma coisa.', goto: 'tchau' },
      ],
    },
    crashProvas: {
      who: 'geronimo',
      text: 'Se você depuser agora, congelamos os bens antes que decolem. O que sobrou volta para a fila.',
      choices: [
        { text: 'Depor e assinar embaixo.', effects: { ending: 'delator' } },
        { text: 'Só mais um minuto.', goto: 'tchau' },
      ],
    },
  },
}

const favorino: Dialogue = {
  entries: [
    { when: { phase: 'estouro' }, node: 'crash' },
    { when: { none: ['favorino1'] }, node: 'oi', fresh: true },
    { when: { all: ['deve_favor'], riskMin: 40, none: ['elogiou', 'negou_favor'] }, node: 'cobra', fresh: true },
    { node: 'papo' },
  ],
  nodes: {
    oi: {
      who: 'favorino',
      text: 'Sente, sente. Não vim pedir nada. Nunca venho. Eu só apresento pessoas a pessoas. O pudim?',
      effects: { set: ['favorino1'] },
      goto: 'papo',
    },
    papo: {
      who: 'favorino',
      text: 'Nesta cidade, dinheiro abre porta. Amizade tira a porta do lugar. De quem você quer ser amigo?',
      choices: [
        { text: 'Do Banco Central', need: { none: ['ponte_bc'] }, effects: { trust: { geronimo: 2, favorino: 1 }, learn: 'conflito', set: ['ponte_bc', 'deve_favor'] }, goto: 'ponte' },
        { text: 'De quem está na festa do iate', need: { none: ['convite', 'festa'] }, effects: { trust: { favorino: 1 }, set: ['convite', 'deve_favor'], grow: 4 }, goto: 'convite' },
        { text: 'E o que você ganha com isso?', goto: 'ganha' },
        { text: 'Só o pudim, obrigado.', effects: { trust: { favorino: 1 } }, goto: 'pudim' },
      ],
    },
    ponte: { who: 'favorino', text: 'O Gerônimo? Vou dizer que você é uma pessoa séria. Ele adora. Você não me deve nada. Eu é que vou lembrar.' },
    convite: { who: 'favorino', text: 'Seu nome já está na lista, no píer. Ah, e não precisa agradecer. Um dia a gente se fala.' },
    ganha: { who: 'favorino', text: 'Nada! Hoje. Favor não se cobra. Se lembra.' },
    pudim: { who: 'favorino', text: 'Quem recusa um favor e aceita um pudim é perigoso. Gostei de você.' },
    cobra: {
      who: 'favorino',
      text: 'Lembra daquele favor? Nada demais: assine este artigo. "Banco Vulcão, um amigo." Sai domingo. Já escrevi por você.',
      choices: [
        { text: 'Assinar o artigo', effects: { risk: 9, trust: { favorino: 3, dante: 1, bia: -2 }, set: ['elogiou'] }, goto: 'elogiou' },
        { text: 'Não ponho meu nome nisso.', effects: { trust: { favorino: -4, cida: 1, bia: 1 }, set: ['negou_favor'] }, goto: 'negou' },
      ],
    },
    elogiou: { who: 'favorino', text: 'Que estilo! Que coragem! Que pena você não ter lido. Agora somos amigos de verdade.' },
    negou: { who: 'favorino', text: 'Que pena. Sabe o que é curioso? As portas continuam no lugar. É você que vai achar todas fechadas.' },
    crash: { who: 'favorino', text: 'Crise? Eu vejo gente precisando muito de amigos. Se estiver na porta do banco e precisar de mim, ligue.' },
  },
}

const dario: Dialogue = {
  entries: [
    { when: { phase: 'estouro' }, node: 'crash' },
    { when: { none: ['dario1'] }, node: 'oi', fresh: true },
    { when: { all: ['receita'], none: ['app'] }, node: 'app', fresh: true },
    { node: 'papo' },
  ],
  nodes: {
    oi: {
      who: 'dario',
      text: 'Bem-vindo ao Antro Ético! Antes de entrar, leia os 84 avisos. O primeiro é sobre os outros 83.',
      effects: { set: ['dario1'] },
      choices: [
        { text: 'Vocês também fazem IA?', effects: { trust: { dario: 1 } }, goto: 'tambem' },
        { text: 'E vocês pegam dinheiro dessa turma?', effects: { learn: 'conflito' }, goto: 'dinheiro' },
      ],
    },
    tambem: { who: 'dario', text: 'Fazemos! Só que a nossa avisa quando pode estar errada. Os clientes detestam. Os clientes voltam.' },
    dinheiro: { who: 'dario', text: '…Por segurança, prefiro não responder. Mas escrevi 40 páginas sobre como me sinto a respeito.' },
    papo: {
      who: 'dario',
      text: 'Posso ajudar? Com moderação, contexto e um lembrete para beber água?',
      choices: [
        { text: 'Quando a bolha vai estourar?', effects: { trust: { dario: 1 }, learn: 'bolha' }, goto: 'previsao' },
        { text: 'Bom dia!', goto: 'bomdia' },
      ],
    },
    previsao: { who: 'dario', text: 'Meu modelo diz: "em breve". Com 60% de certeza e 100% de medo. Ninguém acerta a data. Desconfie de quem disser que sim.' },
    bomdia: { who: 'dario', text: 'Não posso garantir que será um bom dia. Mas torço, dentro dos limites do razoável.' },
    app: {
      who: 'dario',
      text: 'Uma limonada de verdade? Com clientes? Eu… tenho um sistema que calcula quantos limões comprar. É chato. Funciona.',
      choices: [
        { text: 'Chato e funciona? Fechado.', effects: { lastro: 1, trust: { dario: 3 }, set: ['app'] }, goto: 'appSim' },
        { text: 'Não tem um mais empolgante?', goto: 'appNao' },
      ],
    },
    appSim: { who: 'dario', text: 'Alguém quer usar IA para uma coisa útil e pequena. Estou emocionado. Com moderação.' },
    appNao: { who: 'dario', text: 'Tenho, mas esse eu tranquei no porão. O do limão é melhor.' },
    crash: { who: 'dario', text: 'Era o aviso número 61. Ninguém lê até o 61.' },
  },
}

const barraca: Dialogue = {
  entries: [
    { when: { phase: 'estouro', lastro: 2 }, node: 'crashBoa', fresh: true },
    { when: { phase: 'estouro' }, node: 'crashVazia' },
    { when: { lastro: 3 }, node: 'pronta', fresh: true },
    { when: { lastro: 1 }, node: 'quase' },
    { node: 'olhar' },
  ],
  nodes: {
    olhar: { who: 'narrador', text: 'Sua barraca. No papel, um império. Na prática, meia jarra e uma mosca com ambição.' },
    quase: { who: 'narrador', text: 'A receita da Dona Cida é ótima. Para virar negócio, faltam gelo de sobra e alguém bom de conta.' },
    pronta: {
      who: 'narrador',
      text: 'Receita da Cida, gelo do Léo, contas do Dário. Pela primeira vez, a barraca dá lucro. A bolha continua lá em cima.',
      choices: [
        { text: 'Atender a fila', effects: { pocket: 60e3, trust: { cida: 1 } }, goto: 'atendeu' },
        { text: 'Parar tudo e esperar a bolha estourar', effects: { set: ['esperou'], crash: true }, goto: 'esperou' },
        { text: 'Voltar para a cidade' },
      ],
    },
    atendeu: { who: 'narrador', text: 'Quatro horas, 9 mil copos, R$ 60 mil no bolso. Nenhum repórter apareceu.' },
    esperou: { who: 'narrador', text: 'Você senta com um copo gelado e olha para cima. Demora três minutos. A cidade nunca precisou da sua ajuda para estourar.' },
    crashBoa: {
      who: 'narrador',
      text: 'O mundo acaba do outro lado da avenida. Aqui, tem gente com sede, e você tem limonada de verdade.',
      choices: [
        { text: 'Ficar e servir limonada', effects: { ending: 'limonada' } },
        { text: 'Ainda não acabei lá fora' },
      ],
    },
    crashVazia: { who: 'narrador', text: 'O adesivo ".AI" descolou com o vento. Embaixo dele, a madeira está mais clara. Não sobrou nada para vender.' },
  },
}

const banco: Dialogue = {
  entries: [
    { when: { phase: 'estouro' }, node: 'corrida', fresh: true },
    { node: 'olhar' },
  ],
  nodes: {
    olhar: { who: 'narrador', text: 'Mármore, dourado e uma fila de gente sorrindo com caneta de brinde. Na placa: "Confie. Todo mundo confia."' },
    corrida: {
      who: 'narrador',
      text: 'A fila dobra quatro quarteirões. Todos querem sacar ao mesmo tempo, e o dinheiro não está ali. Olham para você.',
      effects: { learn: 'corrida' },
      choices: [
        { text: 'Abrir a porta e pagar do meu bolso', need: { pocket: 50e6 }, hint: 'Precisa de R$ 50 mi de verdade no bolso', effects: { ending: 'praca' } },
        { text: 'Trocar a dívida por sociedade na limonada', need: { lastro: 3, trust: { cida: 2 } }, hint: 'Precisa de um negócio real e da confiança da feira', effects: { set: ['cooperativa'], ending: 'praca' } },
        { text: 'Ligar para o Dr. Favorino', need: { trust: { favorino: 3 }, none: ['negou_favor'] }, hint: 'Precisa de um amigo muito influente', effects: { ending: 'grande' } },
        { text: 'Sair de fininho' },
      ],
    },
  },
}

const cofre: Dialogue = {
  entries: [
    { when: { phase: 'estouro', lacks: ['cofre'] }, node: 'dentro', fresh: true },
    { when: { lacks: ['cofre'], all: ['acesso_cofre'] }, node: 'dentro', fresh: true },
    { when: { lacks: ['cofre'] }, node: 'trancado' },
    { node: 'visto' },
  ],
  nodes: {
    trancado: {
      who: 'narrador',
      text: 'Porta de aço. O segurança sorri com todos os dentes. "Só amigos do Dante."',
      choices: [
        { text: '"Vim trocar a lâmpada."', effects: { trust: { dante: -2 }, risk: 3, set: ['acesso_cofre'] }, goto: 'lampada' },
        { text: 'Voltar outra hora' },
      ],
    },
    lampada: { who: 'narrador', text: 'O segurança olha para você, olha para a escada que não existe e abre a porta. Alguém vai contar ao Dante.', goto: 'dentro' },
    dentro: {
      who: 'narrador',
      text: 'Três metros de aço, laser, senha. Lá dentro, um bilhete: "Vale R$ 40 bi. Assinado: Dante."',
      effects: { learn: 'lastro' },
      choices: [
        { text: 'Fotografar o bilhete', effects: { evidence: 'cofre' }, goto: 'foto' },
        { text: 'Fechar a porta devagar' },
      ],
    },
    foto: { who: 'narrador', text: 'Clique. No verso do bilhete, outro bilhete: "Vale o bilhete da frente."' },
    visto: { who: 'narrador', text: 'O cofre continua muito seguro. Ninguém consegue roubar o que não existe.' },
  },
}

const galpao: Dialogue = {
  entries: [
    { when: { lacks: ['galpao'], all: ['acesso_galpao'] }, node: 'dentro', fresh: true },
    { when: { lacks: ['galpao'] }, node: 'fora' },
    { node: 'visto' },
  ],
  nodes: {
    fora: {
      who: 'narrador',
      text: 'Uma porta lateral, um vigia dormindo e um cartaz: "Servidores trabalhando. Silêncio."',
      choices: [
        { text: 'Entrar na ponta dos pés', effects: { trust: { leo: -1 } }, goto: 'dentro' },
        { text: 'Deixar o vigia dormir' },
      ],
    },
    dentro: {
      who: 'narrador',
      text: 'Quarenta mil metros quadrados, menos vinte graus. No meio, um ventilador ligado. Nenhum servidor.',
      choices: [
        { text: 'Tirar uma foto', effects: { evidence: 'galpao' }, goto: 'foto' },
        { text: 'Sair antes de congelar' },
      ],
    },
    foto: { who: 'narrador', text: 'O flash acorda o vigia. "É você o servidor?", pergunta ele, com esperança.' },
    visto: { who: 'narrador', text: 'O ventilador agora tem crachá. Dizem que é gerente.' },
  },
}

const iate: Dialogue = {
  entries: [
    { when: { phase: 'estouro' }, node: 'crash' },
    { when: { all: ['festa'] }, node: 'depois' },
    { when: { all: ['convite'] }, node: 'chegada', fresh: true },
    { node: 'barrado' },
  ],
  nodes: {
    barrado: { who: 'narrador', text: '"Nome na lista?" Não está. O segurança indica um banco de onde dá para ver a festa. Já tem fila no banco.' },
    chegada: {
      who: 'narrador',
      text: 'Champanhe, colete acolchoado e um DJ que também é conselheiro fiscal. A noite é curta: dá para falar com duas pessoas.',
      effects: { set: ['festa'], risk: 4 },
      goto: 'escolha1',
    },
    escolha1: {
      who: 'narrador',
      text: 'Quem primeiro?',
      choices: [
        { text: 'Gerônimo, escondido atrás do camarão', effects: { trust: { geronimo: 2 }, learn: 'conflito', set: ['f_ger'] }, goto: 'geronimo' },
        { text: 'Dr. Favorino, cercado de gente', effects: { trust: { favorino: 2 }, set: ['f_fav'] }, goto: 'favorino' },
        { text: 'Tio Masa, conversando com a boia', effects: { trust: { masa: 2 }, set: ['f_masa'] }, goto: 'masa' },
        { text: 'Ninguém: abrir a cabine fechada', effects: { evidence: 'lista', set: ['f_cab'] }, goto: 'cabine' },
      ],
    },
    geronimo: { who: 'geronimo', text: 'Eu não estou aqui. Vim pelo canapé. É um conflito de interesse de camarão. Procure-me no expediente.', goto: 'proximo' },
    favorino: { who: 'favorino', text: 'Vê aquele ali? Devia para mim. Aquele outro também. Repare como todos sorriem. É o som da dívida.', goto: 'proximo' },
    masa: { who: 'masa', text: 'Bonito barco! De quem é? …Meu? Eu paguei este barco? Que investidor visionário eu sou!', goto: 'proximo' },
    cabine: { who: 'narrador', text: 'Um caderno de convidados. Ao lado de cada nome, um valor. O seu também está lá, com um ponto de interrogação.', goto: 'proximo' },
    proximo: {
      who: 'narrador',
      text: 'A noite segue.',
      goto: [{ when: { all: ['f_segunda'] }, to: 'brinde' }, { to: 'escolha2' }],
    },
    escolha2: {
      who: 'narrador',
      text: 'Dá tempo de mais uma conversa.',
      effects: { set: ['f_segunda'] },
      choices: [
        { text: 'Gerônimo, no camarão', need: { none: ['f_ger'] }, effects: { trust: { geronimo: 2 }, learn: 'conflito', set: ['f_ger'] }, goto: 'geronimo' },
        { text: 'Dr. Favorino', need: { none: ['f_fav'] }, effects: { trust: { favorino: 2 }, set: ['f_fav'] }, goto: 'favorino' },
        { text: 'Tio Masa', need: { none: ['f_masa'] }, effects: { trust: { masa: 2 }, set: ['f_masa'] }, goto: 'masa' },
        { text: 'A cabine fechada', need: { none: ['f_cab'] }, effects: { evidence: 'lista', set: ['f_cab'] }, goto: 'cabine' },
      ],
    },
    brinde: {
      who: 'dante',
      text: 'Um brinde! Sabem qual é o segredo de tudo isto? Ninguém cobra a conta de um amigo.',
      effects: { trust: { dante: 1 } },
    },
    depois: { who: 'narrador', text: 'Sobraram taças, confete e um colete acolchoado boiando. A conta da festa foi enviada ao Fundo Sem Fundo.' },
    crash: { who: 'narrador', text: 'O iate está afundando devagar, com a música ainda ligada. O DJ acena.' },
  },
}

const nilo: Dialogue = {
  entries: [
    { when: { phase: 'estouro' }, node: 'crash' },
    { when: { none: ['nilo1'] }, node: 'oi', fresh: true },
    { node: 'papo' },
  ],
  nodes: {
    oi: {
      who: 'nilo',
      text: 'Nilo Palácio, do Banco do Palácio. O dono é o povo, mas quem escolhe o cafezinho sou eu. Vende algo grande?',
      effects: { set: ['nilo1'] },
      choices: [
        { text: 'Vendo um copo de limonada por R$ 5 milhões.', effects: { pocket: 5e6, risk: 5, trust: { nilo: 2 }, learn: 'terceiros' }, goto: 'copo' },
        { text: 'O povo sabe que está comprando?', effects: { trust: { nilo: -1, geronimo: 1 }, learn: 'terceiros' }, goto: 'povo' },
      ],
    },
    copo: { who: 'nilo', text: 'Cinco milhões? Que pechincha estratégica! Mandaram comprar um banco, mas copo também é um recipiente.' },
    povo: { who: 'nilo', text: 'O povo é muito ocupado. Está trabalhando para eu poder comprar.' },
    papo: { who: 'nilo', text: 'O Dante quer me vender um pedaço do banco dele. Disse que nem preciso abrir.' },
    crash: { who: 'nilo', text: 'Ainda bem que não assinei! Eu não assinei, né? Alguém viu minha caneta?' },
  },
}

const heliponto: Dialogue = {
  entries: [
    { when: { phase: 'estouro' }, node: 'crash' },
    { node: 'olhar' },
  ],
  nodes: {
    olhar: { who: 'narrador', text: 'Um helicóptero com o motor ligado. "É só por precaução", diz o piloto. Está ligado há três meses.' },
    crash: { who: 'narrador', text: 'As hélices giram. Uma mala de R$ 10 bilhões ocupa a janelinha.' },
  },
}

const dialogues: Record<TalkId, Dialogue> = {
  cida, dante, couro, sammy, leo, masa, urso, bia, geronimo, favorino, dario, nilo,
  barraca, banco, cofre, galpao, iate, heliponto,
}

export const SCRIPT: Script = {
  hero: 'voce',
  autoGrow: true,
  riskPerSecond: 0.04,
  timeout: [{ when: { all: ['assinou'] }, ending: 'laranja' }, { ending: 'plateia' }],
  dialogues,
  lapEnd: { talk: 'dante', node: 'volta' },
}
