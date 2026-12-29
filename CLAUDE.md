# DOT.AI: O Esquema do Trilhão

Jogo arcade satírico de navegador sobre a bolha da IA e o financiamento circular.
Vite + React + TypeScript + Tailwind CSS v4 + lucide-react. Sem backend. Todo texto em pt-BR.

## Comandos

| Comando | O que faz |
| :-- | :-- |
| `npm install` | Instala as dependências |
| `npm run dev` | Servidor local em http://localhost:5173 |
| `npm run build` | Checa os tipos (`tsc`) e gera `dist/` |
| `npm run preview` | Serve o `dist/` gerado |
| `npm test` | Vitest: regras, balanceamento simulado, limite de palavras e camadas |

## Separação de camadas

A regra é estrita e conferida por `src/architecture.test.ts`.

| Pasta | Contém | Pode importar |
| :-- | :-- | :-- |
| `src/engine` | Regras, números, formatação, som, recordes | Só `src/engine` |
| `src/data` | Falas, nomes, manchetes, finais | Só **tipos** de `src/engine` |
| `src/components` | React, SVG, CSS, atalhos | `engine` e `data` |

- Texto que o jogador lê nunca entra em `engine`. Número de balanceamento nunca entra em `data`.
- `engine` e `data` se ligam por ids (`UpgradeId`, `ThreatId`, `ActId`...). Os `Record<Id, ...>` fazem o
  TypeScript acusar o que faltar ao criar um id novo.

## Como o motor funciona

- `Game` (`engine/game.ts`) guarda o estado. O tempo entra por `tick(dt)` e as ações por métodos
  (`spin`, `buy`, `startProduct`, `counter`, `cashOut`). A aleatoriedade é injetável no construtor.
- A interface lê de duas formas: `useGameState` (snapshot imutável, publicado a cada 50 ms ou ação) e
  `useGameEvents` (eventos pontuais). Som, confete, textos flutuantes, chat e letreiro reagem a eventos.
- Todos os números ficam em `engine/config.ts`. Depois de mexer neles rode `npm test`: robôs jogam
  partidas inteiras e conferem duração (2 a 5 min) e se os três finais continuam alcançáveis.

### Regras principais

- **Giro:** leva o pacote ao próximo prédio. Volta completa sobe o combo e paga bônus. No Ato 1 só há dois prédios.
- **Pressão:** sobe por giro e cai quando o jogador para. O Ato 5 tem piso crescente e risco de estouro súbito acima de 90%.
- **Finais:** Cash Out → `lobo`. Pressão 100% → `ultimo`, ou `singularidade` se o Valor Real estiver em 100%.

## Interface

- `App.tsx` troca as fases: `start` → `lemonade` → `game` → `ending`.
- `GameScreen` monta a partida e concentra laço de tempo, teclado e a ligação evento → som/confete.
- `board/effects.tsx` move os pacotes fora do React, por desempenho.
- `newspaperPng.ts` desenha a capa em Canvas (1080×1350) reaproveitando o SVG de `art/EndingArt.tsx`.
  Esse SVG não pode depender de classes CSS nem das fontes do site.
- Botões de ação rápida usam `usePress` (reage no toque). Itens dentro de listas roláveis usam `onClick`.
- Variantes de tela: `lg`, `short` (celular deitado) e `squat` (celular em pé e baixo), em `index.css`.

## Regras da casa

- Nada de imagem ou áudio externo: SVG, CSS, ícones Lucide e Web Audio. As fontes vêm do npm (`@fontsource`).
- Balão de chat tem no máximo 15 palavras (`data/narrative.test.ts`).
- O chat nunca pausa o jogo.
- Respeite `prefers-reduced-motion` em animações novas.
- Em `npm run dev`, `window.__game` expõe o motor no console para testes.
