import type { EvidenceId, NpcId, PlaceId } from '../../engine/story/types'

export const CITY_NAME = 'Faria Limão'

export const PLACES: Record<PlaceId, { name: string; verb: string }> = {
  barraca: { name: 'Sua barraca', verb: 'Olhar' },
  banco: { name: 'Porta do Banco Vulcão', verb: 'Olhar' },
  cofre: { name: 'Porta lateral do cofre', verb: 'Examinar' },
  galpao: { name: 'Galpão da Nuvem Carnê', verb: 'Examinar' },
  iate: { name: 'Iate Taxa Fixa', verb: 'Embarcar' },
  heliponto: { name: 'Heliponto', verb: 'Olhar' },
}

/** Onde cada pessoa fica, para o mapa e para o texto de objetivo. */
export const HANGOUTS: Record<NpcId, string> = {
  cida: 'Feira',
  dante: 'Banco Vulcão',
  couro: 'CouroChips',
  sammy: 'ClosedAI',
  leo: 'Nuvem Carnê',
  masa: 'Fundo Sem Fundo',
  urso: 'Porão do Urso',
  geronimo: 'Banco Central',
  bia: 'Redação do Journal',
  favorino: 'Bistrô da Praça',
  dario: 'Antro Ético',
  nilo: 'Banco do Palácio',
}

export const EVIDENCE: Record<EvidenceId, { name: string; note: string; clue: string }> = {
  cofre: { name: 'Bilhete do cofre', note: '"Vale R$ 40 bi. Assinado: Dante."', clue: 'O cofre do Banco Vulcão tem uma porta lateral.' },
  galpao: { name: 'Foto do galpão', note: 'Quarenta mil metros quadrados e um ventilador.', clue: 'Alguém já entrou no galpão da Nuvem Carnê?' },
  serie: { name: 'Número de série', note: 'As mesmas notas em cinco "vendas" no mesmo dia.', clue: 'Leve a mala do Dante e repare nas notas.' },
  contrato: { name: 'Página 3.107', note: 'Quem assina responde por tudo, inclusive pelo que não sabe.', clue: 'Leia antes de assinar o que o Dante pedir.' },
  guardanapo: { name: 'Plano de negócios', note: 'Um guardanapo escrito "crescer".', clue: 'O Sammy guarda o plano da ClosedAI em cima da mesa.' },
  lista: { name: 'Caderno de convidados', note: 'Ao lado de cada nome, um valor.', clue: 'Na festa do iate há uma cabine fechada.' },
}

/** O que a bolha passa a conter em cada tamanho. O 0 é o começo. */
export const DISTRICTS: { name: string; news: string }[] = [
  { name: 'Feira', news: '' },
  { name: 'Centro', news: 'Brotaram o Banco Vulcão, a CouroChips e o Bistrô.' },
  { name: 'Avenida', news: 'Brotaram a ClosedAI, o Fundo Sem Fundo, o Banco Central e o Palácio.' },
  { name: 'Subúrbio', news: 'Brotaram a Nuvem Carnê, o Antro Ético e o Journal.' },
  { name: 'Orla', news: 'Brotaram o lago, o iate e o heliponto. A bolha cobre a cidade inteira.' },
]
/** Ao encostar na película. */
export const EDGE_NOTE = 'A bolha acaba aqui. Do outro lado, a cidade ainda é papel em branco. Faça a história crescer.'

/** Curtas, para o balão que aparece quando a mala chega. */
export const CHECKPOINT_LINES: Record<NpcId, string> = {
  sammy: 'Recebi R$ 10 bi! Anota aí: investimento recorde.',
  leo: 'Recebi R$ 10 bi! Anota aí: contrato histórico.',
  couro: 'Recebi R$ 10 bi! Anota aí: vendas explodiram.',
  masa: 'Três recordes num dia? Investi! Leva a mala pro Dante.',
  dante: 'Olha ela de volta! Nem amassou.',
  cida: '', urso: '', geronimo: '', bia: '', favorino: '', dario: '', nilo: '',
}

export interface Tip {
  from: NpcId
  text: string
}

export const RISK_MESSAGES: Record<number, Tip> = {
  25: { from: 'masa', text: 'Viram a bolha? Linda. Quero uma maior.' },
  50: { from: 'urso', text: 'Ela dobrou de tamanho. Ninguém olha pra cima nesta cidade.' },
  75: { from: 'leo', text: 'Tá pingando um negócio rosa no meu galpão. Normal?' },
  90: { from: 'dante', text: 'Amigos, tudo sob controle. Alguém tem o telefone do piloto?' },
}

export const CRASH_MESSAGES: Tip[] = [
  { from: 'masa', text: 'Gente, meu fundo achou o fundo.' },
  { from: 'sammy', text: 'A AGI foi adiada para a outra terça.' },
  { from: 'cida', text: 'Meu bem, tá todo mundo correndo pro banco. O que eu faço?' },
]

/** Papéis negociados na bolsa da cidade. */
export const STOCKS = ['VULC3', 'CLOS3', 'COUR4', 'NUVM3', 'FUND0', 'GUGL3', 'METV3', 'ANTR3']

/** Manchetes do letreiro. Reagem ao que o jogador fez. */
export const STORY_HEADLINES: { flag?: string; text: string }[] = [
  { text: 'Banco Vulcão paga 150% do CDI; economistas perguntam "como", clientes perguntam "onde"' },
  { text: 'Patinete é o único ativo da Faria Limão que anda sozinho' },
  { text: 'Colete acolchoado bate recorde de vendas em dia de 38 graus' },
  { text: 'Antro Ético adia lançamento para reler os avisos' },
  { text: 'Reunião que podia ser um e-mail vira fundo de investimento' },
  { text: 'Gúgol lança IA que resume a IA que resumiu seu e-mail' },
  { text: 'MetaVazio anuncia praça virtual; a única pessoa lá é um segurança' },
  { flag: 'adesivo', text: 'Barraca de limonada com adesivo passa o valor de uma montadora' },
  { flag: 'mala', text: 'Quatro empresas batem recorde no mesmo dia; mala é vista cansada' },
  { flag: 'feira_cdb', text: 'Feira inteira vira investidora; tomate ganha gerente de conta' },
  { flag: 'tv_agi', text: 'Barraca promete superinteligência em seis meses; limão não comenta' },
  { flag: 'tv_verdade', text: 'Convidado diz a verdade ao vivo e emissora corta para o comercial' },
  { flag: 'festa', text: 'Festa em iate reúne fiscal, fiscalizado e o mesmo canapé' },
  { flag: 'juros', text: 'Juros sobem e cidade descobre que sabia frear' },
  { flag: 'elogiou', text: 'ARTIGO: "Banco Vulcão, um amigo", por Limonada' },
  { flag: 'gelo', text: 'Data center encontra utilidade: gelo' },
  { flag: 'app', text: 'IA entediante acerta tudo e não recebe investimento' },
]

export const CRASH_HEADLINES = [
  'BOLHA ESTOURA SOBRE A FARIA LIMÃO',
  'Fila do Banco Vulcão já tem CEP próprio',
  'Bilionários negam pânico de dentro de um helicóptero',
  'Especialista que não previu nada explica por que era óbvio',
]

/** Uma frase de orientação por situação. O jogador pode ignorar todas. */
export const GOALS = {
  comeco: 'Fale com a Dona Cida, na feira',
  mala: 'Leve a mala até',
  estouro: 'Você decide onde estar: banco, heliponto, jornal, Banco Central ou a sua barraca',
  novidade: 'Novidade em',
  livre: 'A cidade é sua. Explore, ou espere para ver',
}
