# PharmaDuck Repository Instructions

## Project shape

This is a Bun/npm workspaces monorepo for a React and PocketBase application:

- `apps/web`: Vite 8 + React 18 frontend. The source entry is `apps/web/src/main.jsx`; routes and lazy page loading are assembled in `apps/web/src/App.jsx`.
- `apps/api`: Node ESM/Express API on port `3001`. It provides drive/health routes and initializes a superuser PocketBase client.
- `apps/pocketbase`: PocketBase server on port `8090`, with JavaScript hooks and timestamped migrations.
- `apps/google-apps-script`: Google Apps Script synchronization code.
- `dist/apps/web`: Vite production output.

The root `.nvmrc` requires Node 22. Dependencies use the hoisted layout configured in `bunfig.toml`; install from the repository root with Bun.

## Setup and commands

Run these from the repository root:

```bash
bun install
bun run dev
bun run build
bun run lint
```

The root `dev` command starts the web app, Express API, and PocketBase concurrently. The expected local ports are:

- Web: `http://localhost:3000`
- API: `http://localhost:3001`
- PocketBase: `http://localhost:8090`

Workspace-specific commands:

```bash
npm run dev --prefix apps/web
npm run build --prefix apps/web
npm run lint --prefix apps/web
npm run lint:warn --prefix apps/web

npm run dev --prefix apps/api
npm run lint --prefix apps/api

npm run migrations:up --prefix apps/pocketbase
npm run migrations:revert --prefix apps/pocketbase
npm run migrations:snapshot --prefix apps/pocketbase
npm run promote --prefix apps/pocketbase
npm run promote:live --prefix apps/pocketbase
```

To lint one source file or a narrow file set, run ESLint directly from the relevant workspace:

```bash
cd apps/web && npx eslint src/path/to/file.jsx
cd apps/api && npx eslint src/path/to/file.js
```

There is currently no test framework, test directory, or test script. Do not invent a test command; verify behavior with the available lint/build commands and the web app.

## Frontend architecture and conventions

- Use the `@/` alias for imports into `apps/web/src` (configured in `vite.config.js` and `jsconfig.json`).
- Keep route composition in `App.jsx`. Most large pages are lazy-loaded with `React.lazy`; the challenge and mini-game layers are plain JavaScript loaded from `public/challenge` or `public/games`.
- `LanguageProvider` supplies Arabic/English UI and RTL/LTR direction. Preserve RTL behavior and translations in `src/i18n/translations.js`; translate user-facing changes instead of introducing hard-coded interface text.
- The UI uses Radix/shadcn-style components under `src/components/ui`, Tailwind, and `src/index.css`.
- `src/context/GameStateContext.jsx` wraps the `/fun` Mega Duck game and owns synced game state.
- `src/services/inventoryService.js` is the centralized achievement/action tracker. Achievement combinations and equipment checks belong in this service or its existing tracking flow rather than separate ad hoc trackers.
- `src/utils/game/GameProgressManager.js` and `useGameSave.js` implement separate save systems. Do not merge or silently change their storage keys; preserve compatibility with existing `localStorage` saves.
- Progress transfer in `src/lib/progressTransfer.js` packages only local game progress. It explicitly excludes auth/session/cache data and uses `PD1.`/`PD0.` codes. The matching short-code PocketBase routes are implemented in `pb_hooks/pd-transfer.pb.js`.
- The site service worker is `apps/web/public/sw.js`. When adding a route or static game asset that must be available offline, update the relevant route/static warm lists and cache version deliberately.

## Browser persistence and PocketBase

PocketBase browser calls go through `apps/web/src/lib/pocketbaseClient.js`, whose base URL is `/hcgi/platform`. That client clears stale authentication and refreshes valid auth state.

Existing collections used by the frontend include:

- `global_views`
- `content_strings`
- `game_progress`
- `transfers`

PocketBase state is hybrid in places: local `localStorage` is the immediate/offline source of truth, and authenticated records may be synchronized later. Preserve that fallback behavior when changing save or account flows.

PocketBase migrations belong in `apps/pocketbase/pb_migrations` and should use timestamped filenames following the existing sequence. Hooks belong in `apps/pocketbase/pb_hooks`; collection API restrictions and custom routes are enforced there.

For API-side PocketBase filters, never interpolate request values into filter strings. The API ESLint configuration requires bound values through `pocketbaseClient.filter('field = {:value}', { value })`.

## Public plain-JavaScript games

Files in `apps/web/public/challenge` and `apps/web/public/games` are intentionally standalone scripts with a shared game shell, not React modules. `App.jsx` owns dynamic script loading and exposes global APIs such as `window.pdGame` and `window.pdMini`.

When adding a mini-game:

- Add its route and loader entry in `App.jsx`.
- Add its script/data files to `public/games`.
- Update `MINI_DATA`, the game hub entry, and `public/sw.js` static warm/route lists together.

## API conventions

Express route composition starts in `apps/api/src/routes/index.js`. Middleware is in `src/middleware`, data/utilities in `src/data` and `src/utils`, and process startup/environment loading is in `src/main.js`.

The API loads local environment values from `apps/api/.env` with Node's `--env-file`; keep credentials out of source and migrations. CORS, Helmet, rate limiting, request logging, and centralized error middleware are already installed by `main.js` and `middleware/index.js`.
