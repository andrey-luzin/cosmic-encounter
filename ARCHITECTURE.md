# Cosmic Encounter architecture

## Runtime and deployment

Cosmic Encounter is a browser-based implementation of the board game. React 18 and TypeScript implement the UI and game logic. Vite builds a single static entry page at `/` and emits the deployable site into `dist/`. Firebase provides the remote services used by the browser. The repository contains no application server.

[`index.html`](index.html) loads [`src/main.tsx`](src/main.tsx), which loads the main page and mounts it inside `StoreProvider` and then `FirebaseProvider`. The [main page](src/app/page.tsx) renders `Dashboard` inside `Layout`. `Layout` provides the React DnD HTML5 backend used by the board.

## Code map

| Location | Responsibility |
| --- | --- |
| [`src/components/`](src/components/) | Board, player decks and hand, round display, game log, settings, drag-and-drop targets, and reusable UI controls |
| [`src/features/NewGame/`](src/features/NewGame/) | Game creation, joining by ID, resuming a game, waiting for players, and race selection |
| [`src/store/`](src/store/) | React Context and reducer, shared application state, Firebase Auth observation, and Firestore snapshot subscription |
| [`src/hooks/`](src/hooks/) | Game mutations, card draws, log writes, and asset preloading |
| [`src/data/`](src/data/) and [`src/types/`](src/types/) | Bundled card and music catalogs, and domain types for games, players, cards, phases, and log entries |
| [`src/i18n/`](src/i18n/), [`src/styles/`](src/styles/), and [`public/`](public/) | English and Russian dictionaries, shared Sass modules and CSS custom properties, and static assets |

## Shared state and persistence

`StoreProvider` uses React Context and `useReducer`. Components read state and dispatch typed actions through `useStore()`. The store holds the current player, shared game fields, decks and log, along with client-side UI state such as language, volume, log visibility, and the layout reference. Individual components also keep transient state, including form input and modal visibility.

Cloud Firestore stores one document per game in `games/{gameId}`. The document has three top-level fields:

| Field | Contents |
| --- | --- |
| `gameState` | Player count, players keyed by nickname, active player, phase, and lifecycle flags as the game progresses |
| `decks` | Game-specific card collections initialized from bundled data and updated during play |
| `gameLog` | An array of timestamped messages |

The active ID is the Firestore document ID. [`FirebaseProvider`](src/store/firebase.tsx) finds it in the store or the browser's `CE_gameID` local storage entry. It listens to that document with `onSnapshot` and dispatches the incoming game state, decks, and log into the reducer. The browser also keeps the local player's nickname in `CE_nick` for resuming a game.

[`src/firebase.config.ts`](src/firebase.config.ts) initializes Firebase from the existing `NEXT_PUBLIC_*` variables in `.env.local`. [Vite configuration](vite.config.mts) exposes that prefix to the browser build. These are public client configuration values. Firebase Auth state is observed separately from the game's nickname-based player selection. Firestore access depends on the deployed project's rules, which are outside this repository.

## Game lifecycle and synchronization

1. The Settings menu opens `NewGameModal`. Creating a game writes a new document and registers the first player. Joining reads the document by ID and updates its player map. The active-game tab can restore the local player from the saved nickname.
2. The lobby UI reacts to shared state. Once preparation starts, players choose races. [`useGameState`](src/hooks/useGameState.ts) starts the game when the expected number of players have selected a race. It assigns the first active player, sets the starting phase, and initializes the destiny deck for the participating colors.
3. UI handlers and hooks write to Firestore. Snapshots bring those updates back into each connected client's store. [`useGetCards`](src/hooks/useGetCards.ts) draws cards and removes them from the shared deck in the same Firestore transaction. [`useGameLog`](src/hooks/useGameLog.ts) appends entries with `arrayUnion`.
4. The board displays player decks, hands, ships, the warp, and round phases. Drag-and-drop uses React DnD. `RoundProgress` displays the phase sequence from the domain definitions.

The application coordinates gameplay from the browser. Create and join handlers and game hooks call the Firebase SDK directly. In particular, joining reads the current player map and writes the updated map in separate operations, while deck draws use a Firestore transaction. The phase enum and round display describe the available phases. To trace an actual transition, follow the handler that writes `gameState.phase`.

## Development checks

Run `npm run typecheck` for the TypeScript project, `npm run lint` for ESLint and type checking, or `npm run build` to type-check and build the static site. The Husky pre-commit hook runs ESLint and Stylelint on staged files and triggers project-wide type checking when staged source TypeScript files match the lint-staged configuration. See the [root README](README.md) for setup and [`docs/`](docs/) for Russian-language documentation.
