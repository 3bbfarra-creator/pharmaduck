# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project shape

Bun/npm workspaces monorepo (`apps/*`) for a React + PocketBase site (Arabic-first pharmacy study site with embedded games). It is scaffolded from Hostinger Horizons, so some tooling (visual-editor Vite plugins, `horizons-promote` hooks, `/hcgi/...` URL prefixes) belongs to that platform.

- `apps/web` — Vite 8 + React 18 frontend. Entry `src/main.jsx`; routes and lazy page loading live in `src/App.jsx`. Build output goes to `dist/apps/web`.
- `apps/api` — Node ESM / Express 5 API on port 3001 (drive + health routes, superuser PocketBase client).
- `apps/pocketbase` — PocketBase server on port 8090 with JS hooks (`pb_hooks`) and timestamped migrations (`pb_migrations`). Requires a `pocketbase` binary on PATH and `PB_ENCRYPTION_KEY` in the env.
- `apps/google-apps-script` — standalone `.gs` files (not part of the build) that index a Google Drive folder tree (year → semester → subject → category → file) into a Sheet.
- `scripts/build-recovery.js` — packages the source tree into `apps/web/public/recovery-checkpoint.html` (`node scripts/build-recovery.js`).

Node 22 (`.nvmrc`). Install from the repo root with Bun; `bunfig.toml` forces a hoisted `node_modules` because tooling resolves packages from the root.

## Commands

From the repo root:

```bash
bun install
bun run dev     # web :3000, api :3001, pocketbase :8090 concurrently
bun run build   # web only
bun run lint    # web + api
```

Per workspace:

```bash
npm run dev|build|lint|lint:warn --prefix apps/web
npm run dev|lint --prefix apps/api
npm run migrations:up|migrations:revert|migrations:snapshot --prefix apps/pocketbase
npm run promote|promote:live --prefix apps/pocketbase
```

Lint a single file: `cd apps/web && npx eslint src/path/to/file.jsx` (or the same in `apps/api`).

The web `lint` and `build` scripts use POSIX shell syntax (`$?`, `|| true`), so on Windows they need a bash-compatible shell for npm scripts; running `npx eslint` / `npx vite build` directly avoids that.

There is **no test framework or test script**. Don't invent one — verify with lint, build, and the running app.

The web lint includes a custom rule (`eslint.unicode-escapes-plugin.mjs`) that flags `\uXXXX` escapes in JSX text/attributes, since they render verbatim. Fix by replacing the escape in place with the literal character.

## Frontend architecture

- `@/` aliases `apps/web/src` (`vite.config.js`, `jsconfig.json`).
- Route composition stays in `App.jsx`; large pages are `React.lazy`-loaded.
- `LanguageProvider` supplies Arabic/English and RTL/LTR. User-facing text goes through `src/i18n/translations.js`; preserve RTL behavior.
- UI is shadcn/Radix components in `src/components/ui` + Tailwind + `src/index.css`.
- `src/context/GameStateContext.jsx` wraps the `/fun` Mega Duck game and owns its synced state.
- `src/services/inventoryService.js` is the single achievement/action tracker. Put new achievement combos and equipment checks there, not in ad-hoc trackers. `GAME_CODES_AND_ACHIEVEMENTS.md` documents current cheat codes and achievements.
- `src/utils/game/GameProgressManager.js` and `useGameSave.js` are **two separate save systems**. Don't merge them or change their `localStorage` keys — existing player saves must keep loading.
- `src/lib/progressTransfer.js` exports only local game progress (never auth/session/cache) as `PD1.`/`PD0.` codes; the short-code server side is `apps/pocketbase/pb_hooks/pd-transfer.pb.js`.
- Link previews (WhatsApp/Telegram): `apps/web/share-pages.json` lists each shareable route with its title, description and picture. At build, `plugins/vite-plugin-share-pages.js` writes a copy of `index.html` per route (`/pathophys` → `pathophys.html`) with those tags, and `public/.htaccess` rule 3 serves it. When adding a public page, add it there, then redraw the pictures with `tools/make-og-images.py` (instructions in its header) and bump `OG_V`. Pages behind a `SHOW_*` flag get no preview on pharmaduck.com until the flag is `true`.
- `public/sw.js` is the service worker. When adding a route or static game asset that must work offline, update its route/static warm lists and bump the cache version deliberately.

### Plain-JS games

`public/challenge` and `public/games` hold standalone scripts sharing a game shell — not React modules. `App.jsx` loads them dynamically and exposes globals like `window.pdGame` and `window.pdMini`. Adding a mini-game means updating together: route + loader entry in `App.jsx`, files in `public/games`, `MINI_DATA`, the game hub entry, and the `sw.js` lists.

**Challenge explanations (owner's rule, 2026-12-04): every challenge's «شرح», existing or new, uses the shared format in `public/challenge/notes-blocks.js` (`window.pdNotes`).** A section is `{ h: Arabic title, en, sl, idea, blocks }`: one «الفكرة» line, then fixed blocks (`steps`, `terms`, `vs`, `key`, `chips`, `flow`, `pts`) instead of paragraphs — read the header of `notes-blocks.js` for each block's shape. Arabic and English never share a line except one or two isolated words; English terms go in `terms` or a chip, not in brackets inside an Arabic sentence; keep Arabic lines short (≈110 characters). Render with `pdNotes.section()`, and match a question to its facts with `pdNotes.items()` (see `pathophys.js` `explainFor`). Keep the section order and count when rewriting, since questions point to sections by number (`sec`), and keep every English term and number of the old text.

## PocketBase and persistence

- Browser calls go through `apps/web/src/lib/pocketbaseClient.js` (base URL `/hcgi/platform`), which clears stale auth and refreshes valid auth.
- Collections used by the frontend: `global_views`, `content_strings`, `game_progress`, `transfers` (types in `apps/pocketbase/database-types.d.ts`).
- State is hybrid: `localStorage` is the immediate/offline source of truth and authenticated records sync later. Keep that fallback when touching save or account flows.
- Accounts «حسابي» (2026-11-29) live on the Cloudflare Worker, not PocketBase: `workers/transfer/src/account.js` (API + D1 tables) and `apps/web/src/lib/account.js` (sync). An account's progress is the «نقل تقدمي» pack (`src/lib/progressTransfer.js` `snapshot()`), saved with a version number so an old device can't overwrite newer progress. Keys with auth/session/token in their name are never packed.
- New migrations go in `pb_migrations` with a timestamped filename continuing the existing sequence. Access rules and custom routes are enforced in `pb_hooks`.

## API conventions

- `src/main.js` handles startup and env (`--env-file=.env`); `src/middleware/index.js` installs CORS, Helmet, rate limiting, logging, and the error handler; routes compose from `src/routes/index.js`.
- Never interpolate request values into PocketBase filter strings. ESLint enforces bound params: `pocketbaseClient.filter('field = {:value}', { value })`.
