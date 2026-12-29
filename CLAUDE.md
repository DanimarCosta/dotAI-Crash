# DOT.AI: O Esquema do Trilhão

Jogo satírico de navegador sobre bolha, financiamento circular e relações no mercado financeiro.
Vite + React + TypeScript + Tailwind CSS v4 + three.js + lucide-react. Sem backend. Todo texto em pt-BR.

São quatro jogos na mesma tela inicial:

- **Limonada.AI** (`limonada`): cidade 3D de mundo aberto, história não linear, oito finais.
- **Banco Vulcão** (`vulcao`): a mesma cidade, jogando como o banqueiro. Sete capítulos, seis finais.
- **Sopra!** (`blow`): ação em 3D. Encha a bolha da IA por dentro e remende os furos. Quatro finais.
- **Arcade clássico:** o jogo 2D original (gire o dinheiro em círculo).

A ideia que une os três primeiros: **o jogador vive dentro da bolha, e o mapa cresce com ela.**

## Comandos

| Comando | O que faz |
| :-- | :-- |
| `npm install` | Instala as dependências |
| `npm run dev` | Servidor local em http://localhost:5173 |
| `npm run build` | Checa os tipos (`tsc`) e gera `dist/` |
| `npm run preview` | Serve o `dist/` gerado |
| `npm test` | Vitest: regras, roteiro, finais alcançáveis, balanceamento e camadas |

## Separação de camadas

A regra é estrita e conferida por `src/architecture.test.ts`.

| Pasta | Contém | Pode importar |
| :-- | :-- | :-- |
| `src/engine` | Regras, números, formatação, som, saves | Só `src/engine` |
| `src/data` | Falas, nomes, manchetes, finais | Só **tipos** de `src/engine` |
| `src/world` | Cena three.js: cidade, personagens, câmera, física | `engine` e `data` |
| `src/components` | React, SVG, CSS, atalhos | Todas |

- Texto que o jogador lê nunca entra em `engine`. Número de regra nunca entra em `data`, exceto os
  efeitos de cada escolha, que ficam junto dela em `data/story/dialogues.ts`.
- `engine` e `data` se ligam por ids. Os `Record<Id, ...>` fazem o TypeScript acusar o que faltar.

## A bolha e o mapa

- `world/field.ts` guarda um uniform (x, z, raio) lido por todos os materiais: prédio, árvore e carro brotam
  quando a película passa; fora dela o chão é papel quadriculado. `grown(x, z)` faz a mesma conta em JS.
- Peça nova na cidade precisa de dono: `site.pivot(x, z)` antes de construir (ou `Builder(true).at(x, z)`).
- `world/bubble.ts` é a película: parede, medidor de risco e estouro. `contain` segura o jogador do lado de dentro.
- Na cidade são cinco tamanhos: `DOMES` (`world/map.ts`) dá o círculo; `OPENS` (`engine/story/config.ts`), quem abre
  em cada um. `map.test.ts` confere que ninguém fica fora do seu círculo nem ao alcance antes da hora.
- O nível só sobe: por `grow` em um efeito do roteiro ou, com `autoGrow`, por risco, conceitos e provas.

## Cidade: história

- `engine/story/story.ts` (`Story`) é um grafo de conversas com condições e efeitos. O roteiro entra pelo
  construtor; o tempo, por `tick(dt)`; as ações, por `interact`, `choose` e `advance`.
- `data/story/campaigns.ts` junta o que cada campanha tem (roteiro, finais, capítulos, manchetes). A interface lê
  por `useCampaign` e não sabe qual é qual. Campanha nova = um arquivo de dados e uma entrada ali.
- `data/story/dialogues.ts` é o roteiro da Limonada; `data/story/banker.ts`, o do Banco Vulcão. Em cada conversa, a primeira `entry` cuja condição vale abre.
  Opção com `need` + `hint` aparece trancada; com `need` e sem `hint`, fica escondida.
- Fases: `livre` → `estouro` (risco em 100 ou alguma escolha) → `fim`. No estouro o valor "no papel" zera e
  o jogador tem 150 s para escolher onde estar. O lugar e as relações definem o final. `timeout` diz o final de quem não escolhe.
- **No bolso** é dinheiro real. **No papel** é valuation. **Lastro** (0 a 3) mede o quanto a limonada é real.
- `data/story/story.test.ts` confere, nas duas campanhas, caminhos, marcas e limite de palavras, e joga partidas ao
  acaso para provar que todos os finais são alcançáveis e que nunca falta novidade dentro da bolha. Rode depois de mexer no roteiro.
- Conceitos financeiros ficam em `data/story/concepts.ts`: no máximo duas frases e um exemplo com limonada.

### Personagens

Todos são fictícios. Dante Vulcão é um arquétipo de banqueiro sedutor. A campanha dele segue, em linhas gerais, o
arco de casos noticiados (juros altos, papéis ilíquidos, amigos influentes, banco público, veto, liquidação), mas
pessoas, falas e cenas são inventadas, e quem decide o que ele faz é o jogador. Não use nome, rosto, vida privada nem
acusações sobre pessoas reais, nem cite autoridades reais. Os avisos da tela inicial (`FICTION_NOTICE` e
`BANKER_NOTICE`) devem ficar.

## Cidade: mundo 3D

- `World.ts` junta tudo: laço de quadros, jogador, câmera, marcadores e cenas de final. Não conhece React;
  a interface lê `world.view` e o estado da história.
- `map.ts` tem todas as posições (metros; x = leste, z = sul). O minimapa usa o mesmo arquivo.
- `builder.ts` funde peças coloridas em uma malha só. Prefira isso ou `InstancedMesh` a malhas soltas.
- `textures.ts` gera fachadas, calçada e placas em canvas. `sky.ts` muda o céu conforme o risco.
- `stage.ts` descreve a cena montada para a foto de capa de cada final.
- `viewport.ts` é o que os dois mundos 3D dividem: renderizador, laço, foto e qualidade, que cai sozinha em aparelhos
  lentos (nitidez primeiro, depois sombras).
- O 3D é carregado sob demanda (`lazy` em `App.tsx`). Sem WebGL, sobra o arcade.
- Em `npm run dev`, `window.__world` e `window.__story` ficam no console
  (ex.: `__world.teleport(0, -30)`, `__story.interact('dante')`).

## Sopra!

- `engine/blow/blow.ts` (`Blow`) tem todas as regras e posições; `config.ts`, os números. `tick(dt, entrada)` avança,
  `getSnapshot` serve o HUD (dez vezes por segundo) e `on` avisa os eventos.
- `world/blow/BlowWorld.ts` só desenha. `components/blow/Markers.tsx` pinta setas, contagens e radar em um canvas 2D.
- Seis rodadas: junte moedas até a meta, toque o sino, a bolha cresce. Produto real dá lastro; 4 deles mudam o final.
- `blow.test.ts` tem robôs com estratégias diferentes: rode depois de mexer nos números.
- Em dev: `window.__blow` e `window.__blowWorld`.

## Arcade clássico

- `Game` (`engine/game.ts`) guarda o estado; `useGameState` lê o snapshot e `useGameEvents`, os eventos.
- Números em `engine/config.ts`. Robôs em `sim.test.ts` conferem duração (2 a 5 min) e os três finais.
- `board/effects.tsx` move os pacotes fora do React, por desempenho. Em dev, `window.__game` expõe o motor.

## Interface

- `App.tsx` troca as fases: `cidade`, `sopra`, ou `start` → `lemonade` → `game` → `ending` no arcade.
- `components/story/StoryGame.tsx` monta uma sessão; partida nova remonta a cidade pela `key`. Cada campanha tem seu save.
- `CoverPage.tsx` é a capa de jornal dos jogos 3D.
- `newspaperPng.ts` desenha a capa em Canvas (1080×1350) a partir de um SVG (arcade) ou foto do 3D (cidade).
  O SVG de `art/EndingArt.tsx` não pode depender de classes CSS nem das fontes do site.
- `saveFile.ts` baixa a capa: link comum no site próprio, API da plataforma quando publicado no claude.ai.
- Botões de ação rápida do arcade usam `usePress` (reage no toque). Itens em listas roláveis usam `onClick`.
- Variantes de tela: `lg`, `short` (celular deitado) e `squat` (celular em pé e baixo), em `index.css`.

## Regras da casa

- Nada de imagem, modelo 3D ou áudio externo: tudo sai de código. As fontes vêm do npm (`@fontsource`).
- Balão de chat do arcade: até 15 palavras. Fala da história: até 26. Escolha: até 10.
- Protagonista não tem gênero definido nas falas.
- O chat do arcade nunca pausa o jogo; as conversas da cidade pausam o relógio.
- Respeite `prefers-reduced-motion` em animações novas.
