# DOT.AI: O Esquema do Trilhão

Jogo satírico de navegador sobre bolha, financiamento circular e relações no mercado financeiro.
Vite + React + TypeScript + Tailwind CSS v4 + three.js + lucide-react. Sem backend. Todo texto em pt-BR.

São dois modos:

- **Cidade (principal):** mundo aberto em 3D, com história não linear e oito finais.
- **Arcade clássico:** o jogo 2D original (gire o dinheiro em círculo), aberto pela tela inicial.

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

## Cidade: história

- `engine/story/story.ts` (`Story`) é um grafo de conversas com condições e efeitos. O roteiro entra pelo
  construtor; o tempo, por `tick(dt)`; as ações, por `interact`, `choose` e `advance`.
- `data/story/dialogues.ts` é o roteiro. Em cada conversa, a primeira `entry` cuja condição vale abre.
  Opção com `need` + `hint` aparece trancada; com `need` e sem `hint`, fica escondida.
- Fases: `livre` → `estouro` (risco em 100 ou alguma escolha) → `fim`. No estouro o valor "no papel" zera e
  o jogador tem 150 s para escolher onde estar. O lugar e as relações definem o final.
- **No bolso** é dinheiro real. **No papel** é valuation. **Lastro** (0 a 3) mede o quanto a limonada é real.
- `data/story/story.test.ts` confere caminhos, marcas, limite de palavras e joga 1.500 partidas ao acaso
  para provar que os oito finais são alcançáveis. Rode depois de mexer no roteiro.
- Conceitos financeiros ficam em `data/story/concepts.ts`: no máximo duas frases e um exemplo com limonada.

### Personagens

Todos são fictícios. Dante Vulcão é um arquétipo de banqueiro sedutor: não use nome, rosto, vida privada nem
fatos ou acusações sobre pessoas reais. O aviso de ficção da tela inicial (`FICTION_NOTICE`) deve ficar.

## Cidade: mundo 3D

- `World.ts` junta tudo: laço de quadros, jogador, câmera, marcadores e cenas de final. Não conhece React;
  a interface lê `world.view` e o estado da história.
- `map.ts` tem todas as posições (metros; x = leste, z = sul). O minimapa usa o mesmo arquivo.
- `builder.ts` funde peças coloridas em uma malha só. Prefira isso ou `InstancedMesh` a malhas soltas.
- `textures.ts` gera fachadas, calçada e placas em canvas. `sky.ts` muda o céu conforme o risco.
- `stage.ts` descreve a cena montada para a foto de capa de cada final.
- A qualidade cai sozinha em aparelhos lentos (`World.adapt`): nitidez primeiro, depois sombras.
- O 3D é carregado sob demanda (`lazy` em `App.tsx`). Sem WebGL, sobra o arcade.
- Em `npm run dev`, `window.__world` e `window.__story` ficam no console
  (ex.: `__world.teleport(0, -30)`, `__story.interact('dante')`).

## Arcade clássico

- `Game` (`engine/game.ts`) guarda o estado; `useGameState` lê o snapshot e `useGameEvents`, os eventos.
- Números em `engine/config.ts`. Robôs em `sim.test.ts` conferem duração (2 a 5 min) e os três finais.
- `board/effects.tsx` move os pacotes fora do React, por desempenho. Em dev, `window.__game` expõe o motor.

## Interface

- `App.tsx` troca as fases: `cidade`, ou `start` → `lemonade` → `game` → `ending` no arcade.
- `components/story/StoryGame.tsx` monta uma sessão; partida nova remonta a cidade pela `key`.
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
