import type { ConceptId } from '../../engine/story/types'

/** O caderninho da Dona Cida: cada conceito cabe em uma barraca de limonada. */
export const CONCEPTS: Record<ConceptId, { term: string; plain: string; lemonade: string }> = {
  valuation: {
    term: 'Valuation',
    plain: 'Quanto alguém diz que sua empresa vale. Não é dinheiro na mão.',
    lemonade: 'A barraca "vale" R$ 500 mi. No caixa tem R$ 50.',
  },
  cdb: {
    term: 'CDB',
    plain: 'Você empresta dinheiro ao banco. Ele devolve depois, com juros.',
    lemonade: 'A vizinha me empresta R$ 10 para comprar limão e recebe R$ 11 no mês que vem.',
  },
  risco: {
    term: 'Risco e retorno',
    plain: 'Se paga muito mais que os outros, é porque a chance de dar errado também é maior.',
    lemonade: 'Quem promete devolver R$ 20 por R$ 10 está com muita sede de dinheiro.',
  },
  garantidor: {
    term: 'Fundo garantidor',
    plain: 'Se o banco quebra, um fundo devolve seu dinheiro até um limite. O que passar do limite, você pode perder.',
    lemonade: 'Os barraqueiros fazem uma vaquinha para cobrir quem falir. Mas a vaquinha tem teto.',
  },
  circular: {
    term: 'Dinheiro circular',
    plain: 'Empresas compram umas das outras com o mesmo dinheiro. Todas anunciam vendas, nada novo entrou.',
    lemonade: 'Te dou R$ 10, você compra minha limonada com eles. Vendi! Fiquei mais rico? Não.',
  },
  alavancagem: {
    term: 'Alavancagem',
    plain: 'Usar dinheiro emprestado para apostar mais alto. Aumenta o ganho e também o tombo.',
    lemonade: 'Comprei cem jarras fiado. Se chover, devo cem jarras.',
  },
  lastro: {
    term: 'Lastro',
    plain: 'O que existe de verdade por trás de um valor prometido.',
    lemonade: 'Vale-limonada só vale se tiver limão.',
  },
  liquidez: {
    term: 'Liquidez',
    plain: 'A facilidade de transformar o que você tem em dinheiro, agora.',
    lemonade: 'Um limoeiro vale muito, mas não paga o ônibus.',
  },
  juros: {
    term: 'Juros',
    plain: 'O preço do dinheiro emprestado. Quando sobe, todo mundo gasta e aposta menos.',
    lemonade: 'Se o empréstimo do limão fica caro, penso duas vezes antes de abrir outra barraca.',
  },
  bolha: {
    term: 'Bolha',
    plain: 'O preço sobe só porque todos acham que vai subir mais. Até alguém parar de achar.',
    lemonade: 'Ninguém mais bebe a limonada. Só revende o copo, cada vez mais caro.',
  },
  corrida: {
    term: 'Corrida bancária',
    plain: 'Todo mundo tenta sacar no mesmo dia. Nenhum banco guarda tudo no cofre.',
    lemonade: 'Emprestei o dinheiro das dez vizinhas. As dez bateram na porta hoje.',
  },
  laranja: {
    term: 'Laranja',
    plain: 'Quem empresta o nome para esconder o verdadeiro dono. Na hora da conta, o nome é o seu.',
    lemonade: 'A fruta errada para quem vende limão.',
  },
  conflito: {
    term: 'Conflito de interesse',
    plain: 'Quando quem deveria fiscalizar ou aconselhar também ganha algo com o resultado.',
    lemonade: 'O juiz do concurso de limonada é o meu primo.',
  },
  expectativa: {
    term: 'Expectativa',
    plain: 'O mercado paga hoje pelo que acha que vai acontecer amanhã. Uma frase muda o preço.',
    lemonade: 'Falei que vinha calor. Vendi tudo. Choveu.',
  },
  terceiros: {
    term: 'Dinheiro dos outros',
    plain: 'Fundos investem o dinheiro de outras pessoas, como aposentados. É fácil ser corajoso assim.',
    lemonade: 'Apostei a mesada do meu irmão. Coragem minha, mesada dele.',
  },
  precatorio: {
    term: 'Precatório',
    plain: 'Dívida que o governo perdeu na Justiça e vai pagar, em uma data incerta. Dá para comprar de quem cansou de esperar.',
    lemonade: 'A prefeitura me deve cem copos. Vendo o recibo por trinta, porque estou com sede hoje.',
  },
  liquidacao: {
    term: 'Liquidação de um banco',
    plain: 'O Banco Central fecha as portas, vende o que existe e paga quem der, em uma ordem definida por lei.',
    lemonade: 'Acabou a barraca. Vende-se o toldo, a jarra e os limões, e paga-se a fila até onde der.',
  },
}
