# Launch Tracker

Rastreador de **lançamentos espaciais** desenvolvido em **React 19.3.1** e **TypeScript**, consumindo em tempo real a **Launch Library 2** (The Space Devs) — sem necessidade de chave de API ou credenciais.

![Captura de tela do Launch Tracker](docs/screenshot.png)

## Funcionalidades

- **Destaque do próximo lançamento** com imagem, agência, foguete, base e status.
- **Contagem regressiva ao vivo** (dias, horas, minutos e segundos), atualizada a cada segundo.
- **Lista de lançamentos programados** com os próximos primeiro, imagem, status traduzido e contagem regressiva individual.
- **Filtros** por agência, status e foguete, além de busca por missão, foguete, agência ou local (ignorando acentos).
- **Detalhes da missão e da base**: descrição, tipo e órbita da missão, janela de lançamento, probabilidade, plataforma, localização, coordenadas e link para o mapa.
- **Favoritos** salvos no `localStorage`, com filtro "somente favoritos".
- **Estados completos**: carregamento com skeletons, erro com botão de nova tentativa (incluindo limite de requisições da API) e estado vazio.

## API Pública Consumida

- **Launch Library 2 (sem chave)**:
  - `https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=30&mode=detailed`

## Stack

- **React 19.3.1** + **TypeScript (strict)**
- **Vite 8** + **Lucide React**
- **ESLint 10** + **typescript-eslint**
- **Vitest 5** + **Testing Library** + **jsdom** (34 testes unitários e de componente com `fetch` mockado)
- **GitHub Actions CI** em Node.js 22

## Estrutura de Pastas

```text
src/
├── components/      # Countdown, LaunchCard, LaunchFilters, LaunchDetailModal, StatusBadge e estados
├── hooks/           # useUpcomingLaunches, useNow e useFavorites
├── services/        # Cliente HTTP da Launch Library 2
├── types/           # Tipagens de lançamentos
├── utils/           # Contagem regressiva, filtros, traduções e formatação pt-BR
├── test/            # Setup do Vitest e fixtures
├── App.tsx          # Interface principal
└── main.tsx         # Ponto de entrada
```

## Como Executar

```bash
npm install
npm run dev      # ambiente de desenvolvimento
npm run lint     # análise estática com ESLint
npm test         # testes unitários e de componente (Vitest)
npm run build    # build de produção
npm run preview  # serve o build de produção
```

## Licença

Projeto de portfólio. Dados fornecidos pela [Launch Library 2](https://thespacedevs.com/llapi).
