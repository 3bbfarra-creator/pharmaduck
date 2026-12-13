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

**Emoji are line icons (owner's rule, 2026-12-12): anything new that needs emoji — a page, a challenge, a game, a ward — uses the line set in `src/lib/lineIcons.js`, never Fluent 3D or plain emoji.** Add an entry (emoji → Lucide name, and its drawing from `lucide-react` if it is new) for every emoji the new code shows, or it is simply left out; emoji inside CSS `content:` or a canvas are not swapped, so draw those as an SVG instead. Only «أن تكون صيدلياً» (/fun), Mega Duck, «الصيدلية المزحومة» (the owner keeps it 3D) and `[data-fe-keep]` (students' avatars, the walking ducks) keep 3D (`FE_KEEP_ROUTE` in `App.jsx`). «دواء اليوم» and «تداخل ولا آمن؟» moved to line icons the same day.

Emoji in «مستشفى البطة» (owner, 2026-12-12): line icons like the rest of the site, not Fluent 3D (`/duck-hospital` left `FE_KEEP_ROUTE`; only the walking duck keeps its picture with `data-fe-keep`). Every emoji the hospital files use needs an entry in `src/lib/lineIcons.js` (patients' faces map to `User`/`Baby`), otherwise it is simply left out; the icons are green (`--ico`) and a room's or bed's icon takes its ward colour.

Fluent 3D emoji (2026-12-12): some image files in `@lobehub/fluent-emoji-3d` keep `fe0f` in their name (🛏️ = `1f6cf-fe0f`, 👨‍⚕️ ends in `-fe0f`). `FE_MAP` in `App.jsx` lists them, and a missing image retries those two spellings before falling back to text, so a new emoji usually needs nothing. Check a new batch with the package's asset list if in doubt.

The web lint includes a custom rule (`eslint.unicode-escapes-plugin.mjs`) that flags `\uXXXX` escapes in JSX text/attributes, since they render verbatim. Fix by replacing the escape in place with the literal character.

## Branches and saving work (owner's rule, 2026-12-11)

- `main` is pharmaduck.com and changes only when the owner says «انشر». `staging` is test.pharmaduck.com, and every push to it updates the test site.
- Every Claude that works on this repo starts its own work branch from `staging` (for example `claude/<topic>`), never working directly on `staging` or `main`.
- Commit and push that branch after each meaningful step (`git push -u origin <branch>`), so another Claude can pick the work up from GitHub if this session stops, for example at a usage limit. Work left only on a local branch is lost to everyone else.
- When the work is finished, merge the branch into `staging` once, on top of what is there, and bump the `sw.js` `VERSION` if the change reaches the site.
- To continue someone else's work, check GitHub for an open `claude/*` branch on that topic and carry on from it.

## «وضع التعديل» (owner, 2026-12-13)

Developers (`workers/transfer/src/devs.js`) and the owner change the site from the site itself, with no build: the dock (`components/DevLayer.jsx`) and `lib/tweaks.js` (server `workers/transfer/src/tweaks.js`, table `tw_items`). Every change is a draft seen only by developers until the owner presses «انشر» in the dock. Targets: `ch:`/`game:` cards, `menu:`/`nav:` (side menu, bottom bar), `home:` chips, `part:` part cards, `txt:<contentKey>` (EditableText and a few page titles via `twText`), `ord:<list>`/`grp:ch` (order, challenge years), `flag:<name>` (sections in `SECTIONS` of DevLayer: hosp, members, grad — a page behind one uses `<FlagGate>` in App.jsx), `banner:main`, and corrections `q:`/`qa:` (`lib/fixes.js`: applied to `window.PD_*` after every `loadScript`, and on screen). When you add a list, card or page text, pass it through `tweakCard`/`orderList`/`editProps`/`twText` so it stays editable; don't hard-delete something a developer may have hidden — the hide is a tweak.

«لوحة المطورين» (owner, 2026-12-13): `pages/DevPage.jsx` at /dev, in the side menu for developers and the owner (`menu:dev`, locked like `admin`): the dock's tools on a page (edit mode, drafts and «انشر», built challenges, banner, sections, log, rules); the floating dock stays. Tap-to-edit leaves the developers' own pages (`.pd-dv`, `.pd-bd`) alone.

«ابني تحدي» (owner, 2026-12-13): developers build a challenge on the site with no AI and no build — `pages/BuilderPage.jsx` (/dev/build, from the dock), the site's rules in `lib/builder/rules.js` (its `RULES` list is the «قوانين الموقع» page: keep every rule there in step with the code that applies it), file readers in `lib/builder/read.js` (pptx/docx/pdf/txt), the shared engine `components/CustomChallenge.jsx` (/c/:slug: notes via `pdNotes`, stages, past exams, games made from the data), stored by `workers/transfer/src/devchal.js` (table `dev_chal`, draft → the owner publishes). Their cards join /challenges (`useLiveChallenges`, keys `cc-<slug>`). «افحص الأجوبة» (`lib/builder/evidence.js`) looks for evidence of each past/developer question's answer in the slides, the site's own banks and RxClass/openFDA; ✗ blocks publishing until `q.sure`. «ابني التحدي كامل» (one press, `lib/builder/full.js`) runs every step from files to draft with no AI: Arabic titles from `public/builder/glossary.json` + what developers corrected (`/dc/dict`, `/dc/learn`, taught on save) or word by word, else in Arabic letters (`lib/builder/arabic.js`); drug and case questions from RxClass/openFDA (`drugqs.js`); a suggested answer for unmarked past questions that the developer confirms, never member voting (`suggestAnswers`); a scene per section from `public/builder/scenes.json` or one of four templates — «الخطوات», «الدورة», «المقارنة», «العضو المتأثر» (`lib/builder/scenes.js` → scene `tpl-<id>` with `s.tpl.kind`, all four played by `public/challenge/scenes/steps.js`); the games of a built challenge are recipes in `lib/builder/games.js` (`GAMES`: each takes what it needs from the slides' blocks and shows only with enough items; `gamesOf()` applies the developer's choice `ch.games = { off, drop }` from the builder's «الألعاب» tab) played by `components/BuiltGames.jsx`, and the «الجزيئات 3D» tab is `ch.mols` from PubChem with key parts found from the bond graph (`lib/builder/mols.js`); then `todoOf()` lists what is left. Rebuild both JSON files with `python3 scripts/pack-builder.py` after adding challenges or scenes. Built challenges (owner, 2026-12-13: «كل شي مخربط»): `buildSections()` in `rules.js` makes one chapter per file named from its cover (never the lecturer, university or the course line that repeats on covers), folds small sections (weight < 3) and keeps at most 10 per chapter; `arabic.js` translates word by word with ~250 common lecture words, joining words (of/in/on/to/affecting…) and «phase II»-style units before falling back to Arabic letters; `pickScenes()` keeps at most 2 scenes per chapter (`MAX_SCENES`), site scenes first. The builder's progress bar is `.pd-bd-pbar` (`.pd-bd-bar` is the fixed action bar), and the dev dock moves above that bar. The «الجزيئات 3D» tab is off until the developer turns it on for that challenge (`ch.games.on.mol3d`, `mol3dOn()` in `games.js`; owner, 2026-12-13: «ال 3D مش لكل المواد»): the full build fetches no molecules, and turning the switch on fetches them.

«أضف شي جديد» (owner, 2026-12-13): developers make a page that does not exist yet at `/dev/new` (`pages/NewPage.jsx`, a tool on /dev), from a ready template or empty, out of blocks — the model is `lib/builder/pages.js` (`TEMPLATES`, `BLOCKS`: `sec` notes in the shared format with an optional moving scene built from its own blocks by `sceneOf()`, `quiz`, `game` with rounds written by hand through `GAME_FORMS` into the same item shapes as the recipes, `mol` from PubChem by name, `img`, `link`; `problemsOf()` blocks publishing). A page is stored like a built challenge (`ch.kind = 'page'`, same `dev_chal` table, draft → the owner publishes) and drawn at /c/:slug by `components/CustomPage.jsx`. Its `grp` says where it shows: `pgy12` / `pgy34` / `pgy5` a card in that year on /challenges, `pgg` a card on /games, `pgl` only its link. The page's notes also run the challenge game recipes (`asChallenge()` → `gamesOf()`), with the developer's choice in the «الألعاب» tab through the shared `components/GamesPicker.jsx` (also the builder's games step). The builder's list leaves pages out (`grp` starting `pg`).

«الأكواد والنصوص» (owner, 2026-12-13: «أزرار للمطوّرين يصنعوا فيها أكواد ويحددوا شو بتعمل بلعبة MegaDuck أو بـ«أن تكون صيدلياً»، وإمكانية إضافة نص جديد»): `pages/DevCodesPage.jsx` at /dev/codes (a tool on /dev and in the dock), logic in `lib/devCodes.js`. A code is the tweak `code:<sha-256 of the word, 40 hex>` (title = the word, data `{game: 'fun'|'mega', acts, msg, max}`); `code:` targets are never sent to visitors, the games ask `/tw/code` (worker `tweaks.js`, uses counted per device in `code_uses`, `max` > 0 = first N devices; developers try codes, drafts included, without using them up). The games' own codes run first (`RESERVED`); FunPage falls through shared one-time codes → developer codes (`applyFunActs`), Mega Duck's options → `applyDevActs` in `useGameSave.js`. A new text is the tweak `ftx:<textId>` (data `{text, rarity}`, hidden = out of the game); `startDevTexts()` (App.jsx) adds them to `TEXT_DATABASE`, so drawing and the collection count include them. Adding an action: a line in `ACTS` plus its case in `applyFunActs`/`applyDevActs`.

«عدّل أي إشي» (owner, 2026-12-13): in «وضع التعديل» a tap on any text of any page (without its own editor) opens `DomEditor` in DevLayer: new text, a line icon (before it or in place of its icon), hidden, or something added after it (icon/text/link), for this page or every page. Stored as `dom:<id>` tweaks (`lib/domtweaks.js`), found again by page + tag + original text and applied by `DomPatcher` (App.jsx) for every visitor.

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
- «تسمية IUPAC» (2026-12-07) is a tab under the two organic parts (`/organic/iupac`), not a third part. It runs on the chemistry engine (`medchem.js`, subject `org3`) with its own sections; data from `scripts/pack-iupac.py` (every name checked with OPSIN, the six naming steps from `scripts/iupac_steps.py`), games in `chem-names.js`, extra sections in `iupac-extra.js`.
- Themes (2026-12-09): `pdx_theme` is `light`, `dusk` («غروب», published 2026-12-09; `SHOW_DUSK` in `HomePage.jsx`) or `dark`. `html.pd-light` is light; `html.pd-dusk` is the dark theme with its own variables in `index.css` plus `src/lib/duskTheme.js`, which turns hard-coded greens in stylesheets, inline styles and SVG fill/stroke into sunset colours at runtime (right-answer `.ok/.right/.good` stay green). New dark-mode CSS needs nothing extra for dusk. The switch is `ThemeToggle` (three stops).
- `public/sw.js` is the service worker. When adding a route or static game asset that must work offline, update its route/static warm lists and bump the cache version deliberately.

### Plain-JS games

`public/challenge` and `public/games` hold standalone scripts sharing a game shell — not React modules. `App.jsx` loads them dynamically and exposes globals like `window.pdGame` and `window.pdMini`. Adding a mini-game means updating together: route + loader entry in `App.jsx`, files in `public/games`, `MINI_DATA`, the game hub entry, and the `sw.js` lists. The loader fetches `/games/<id>.js`, so the file name is the game's id.

«مستشفى البطة» (2026-12-08) is the mini-game `hospital` on `/duck-hospital` (behind its own `SHOW_HOSP`, test site only; the challenge itself is published): `games/hospital.js` (map, wards, live monitor, drug cart, daily shift, ER), `games/hospital-data.js` (ward patients, facts from the pharmacotherapy slides) and `games/hospital-er-data.js` («الطوارئ مزحومة», moved out of the challenge's lab). Save key `pd_hosp`. Roles (owner, 2026-12-11): the player is the ward's clinical pharmacist, so ward patients get «اقترحه على الفريق» (the doctor agrees and the nurse gives it), asks read «شو بتوصي إله؟», never «أعطيه/اكتبله»; the ER is «صيدلية الطوارئ», the doctor on the phone changes the prescription and the pharmacist records it, and the diagnosis ward is «اجتماع الفريق الطبي». In the ER each patient's hidden facts come out by asking (`a`, `must`), some patients come for someone else, prescriptions with a fixable problem need «📞 اتصل بالطبيب» (`kind: 'call'`, a two-step talk with the doctor), and the shift ends with a report. More ward patients in `games/hospital-data-2.js`: each ward's pool is bigger than its beds, and a round picks the patients not seen yet. «قسم التشخيص» (House-style, opens last) uses `games/hospital-dx-data.js`; alone it runs in the page, as a team of up to 3 signed-in students it syncs through the worker's `/hx/*` rooms (`workers/transfer/src/hxteam.js`, tables `hx_room`/`hx_member` in `schema.sql`) via `gameNet` from `src/lib/account.js`, which `MiniGamePage` passes in `open({ net })`.

«☠️ قسم السموم» in «مستشفى البطة» (owner, 2026-12-12: «بدي قسم جديد بيختلف عن تحدي السموم بس نفس المعلومات»): «الساعة بتمشي». Each patient has a timeline from the moment of ingestion (`slots`, arrival `arr`); the player, as the team's pharmacist, puts every card on the hour he suggests or in «🚫 مش لهالمريض», then «▶ قدّم الوقت» walks the timeline (each slot's `stage` line, ✅/❌ on its cards, the monitor tweening to the outcome). All right = ✅ (counts for the ward's stars), the `key` cards right but others wrong = ⚠️, a `key` card wrong = ❌ with its `miss` text. Engine `games/hospital-tox.js` (`window.PD_HOSP_TOXW(api)`, created in `hospital.js` as `TX` with the tools it needs), patients `games/hospital-tox-data.js` (26 so far, facts only from the toxicology slides and the challenge's «من المراجع» room; `sec` is part of the challenge section title that «📖 اقرأ الشرح» opens). Save `st.tx` inside `pd_hosp`; the room sits next to the kidney ward. Opening (owner, 2026-12-12): the first tap asks «هل انت سنة خامسة أو أكبر؟» — «أه» opens it for good (`st.tx.y5 = 1`), «لا لسا» keeps the 6 ⭐ lock (`y5 = 0`) and the locked room then offers «🎓 صرت سنة خامسة». «🚨 تسمّم جماعي» (`mass` in the data, 3 events: methanol at a wedding, a pesticide greenhouse, a house fire): several patients at once, a limited stock of antidote tokens that covers exactly who needs them (plus `trap` tokens that are wrong for that event), a 120 s countdown, then each patient's outcome; all right = `st.tx.mass[id] = 1`. Wording follows the hospital's roles: «＋ اقترح إله», never «أعطيه». Keep it different from the challenge's games: no toxidrome-to-antidote quiz here, the question is always «إيمتى؟».
«مركز السموم» in the toxicology challenge (`public/challenge/tox-lab.js`, cases in `tox-games.js`). Roles (owner, 2026-12-12, same rule as the hospital game): the player is the clinical pharmacist on the poison-centre team, so the case header and the three steps read as advice to the team — «شو بتوصي فيه؟» and «شو أهم فحص بتوصي فيه؟», never «شو بتعطيه؟» or «أعطيه». Keep the steps' numbers in western digits (1، 2، 3) like the rest of the site.

Games in «المركز» (owner, 2026-12-12): the tab holds seven games — centre، hotline، ban، essay، clinic، lab، why. «📞 خط مركز السموم» (`hotline`, data `PD_TOXG_HOTLINE`) was added on the owner's request the same day: a family calls the poison centre, the player asks questions (`HQ` in `tox-lab.js`, answers in each call's `a`, the important ones in `must`), then gives the caller advice and tells the ER team what to get ready; both right = 1 point, right without the `must` questions = half. Three were removed on the owner's call because each had only 7 items, repeated within a round or two, and their content already lives in the notes and the question bank: chain («رتّب الآلية والخطوات»)، twin («توأم») and arrow («↑ = ↓»). `drawChain`، `chainTap` and `chainBin` stay in `tox-lab.js` because «مُركّب المقالي» (essay) uses the same ordering UI. Don't re-add a game to this tab without asking the owner.

**Challenge explanations (owner's rule, 2026-12-04): every challenge's «شرح», existing or new, uses the shared format in `public/challenge/notes-blocks.js` (`window.pdNotes`).** A section is `{ h: Arabic title, en, sl, idea, blocks }`: one «الفكرة» line, then fixed blocks (`steps`, `terms`, `vs`, `key`, `chips`, `flow`, `pts`) instead of paragraphs — read the header of `notes-blocks.js` for each block's shape. Arabic and English never share a line except one or two isolated words; English terms go in `terms` or a chip, not in brackets inside an Arabic sentence; keep Arabic lines short (≈110 characters). Render with `pdNotes.section()`, and match a question to its facts with `pdNotes.items()` (see `pathophys.js` `explainFor`). Keep the section order and count when rewriting, since questions point to sections by number (`sec`), and keep every English term and number of the old text.

**Animated scenes in the «شرح» (owner's rule, 2026-12-06): every new challenge, and every new chapter added to an existing one, ships with scenes like the existing ones. This is part of adding the challenge, not a later extra.** Give each chapter at least one or two scenes, wherever a process, a mechanism or a sequence is easier to watch than to read (how a drug works, how a disease develops, how a technique runs). Do not add scenes to pure lists or definitions.
- **Engine:** `public/challenge/scenes.js` (`window.pdScenes`). One file per scene in `public/challenge/scenes/<name>.js`, registered with `S.def(name, D)`. Read the header of `scenes.js` and copy the shape of a recent scene, e.g. `scenes/nephron.js`, `scenes/stomach.js` or `scenes/vitd.js`.
- **Linking to the شرح:** add `scene: '<name>'` or `'<name>:<tab>'` to the section object. `notes-blocks.js` draws the «▶ شوف كيف بيصير» button. If the challenge's own renderer rebuilds section objects, make sure it passes `scene` through, as `medchem.js` does.
- **Style (keep it consistent):**
  - Use the sprite kit: `P.cell`, `P.blob`, `P.body`, `P.tissue`, `P.vessel`, `P.rbc`, `P.membrane`, `P.bacterium`, `P.wbc`, `P.mol`, `P.glow`, `P.rays`. Avoid flat `P.rect` or `P.disc` for cells and objects.
  - Give each scene `dive: 'body:<organ>' | 'dish' | 'flask' | 'pill' | 'bottle' | 'inhaler' | 'plant:<part>' | 'people'`, so it opens from a real-world shot. Organs are listed in `ORG` in `scenes.js`; the body picture is `scenes/body.png`.
  - **Human figure for new scenes (owner's rule, 2026-12-11):** a new scene with `dive: 'body:<organ>'` uses the owner's own picture from `apps/web/tools/scene-figure/` (read its `README.md`), not `scenes/body.png`. Keep it at the same size and look, with the whole body in view. Draw only the organs that explanation talks about (the heart scene shows the heart and its vessels, and nothing else inside the body): `layers/body-base.png` plus that explanation's organ layer. Put every organ in its real anatomical place (liver under the right ribs, kidneys high at the back with the right one lower, bladder in the pelvis). An organ with no layer yet is drawn in the same pixel style and added as `layers/body-<organ>.png`. The 56 existing scenes stay on `scenes/body.png`. The engine doesn't support this yet, so the first new scene that needs it adds an opt-in in `scenes.js` that leaves the old scenes unchanged, and puts the files it ships in `public/challenge/scenes/` and the `sw.js` static list.
  - The camera push-in and the finishing light are automatic.
  - Every tab gets Arabic and English captions (`cap`) and labels (`tags`) in the same register as the شرح.
- **Accuracy:** the drawing has to be scientifically correct, not only pretty: anatomy, the order of steps, what moves where. Take every fact in the captions from the challenge's own slides and notes.
- **Reserved state keys:** never use `t`, `cap`, `tags`, `fired`, `later` or `key` for scene data.
- **Before pushing:**
  - Screenshot every tab at a few times. Copy `apps/web/tools/scenetest.html` into a `VITE_TEST_SITE=1` build output, serve it with `vite preview`, and open `/scenetest.html?s=<name>`. Check the labels don't overlap and that nothing is cut off at the edges.
  - Add the new scene files to the `sw.js` static list so they work offline.
  - Bump `NB_V` in `App.jsx`, the challenge's data `?v=`, and the `sw.js` `VERSION`.

## PocketBase and persistence

- Browser calls go through `apps/web/src/lib/pocketbaseClient.js` (base URL `/hcgi/platform`), which clears stale auth and refreshes valid auth.
- Collections used by the frontend: `global_views`, `content_strings`, `game_progress`, `transfers` (types in `apps/pocketbase/database-types.d.ts`).
- State is hybrid: `localStorage` is the immediate/offline source of truth and authenticated records sync later. Keep that fallback when touching save or account flows.
- Accounts «حسابي» (2026-11-29) live on the Cloudflare Worker, not PocketBase: `workers/transfer/src/account.js` (API + D1 tables) and `apps/web/src/lib/account.js` (sync). An account's progress is the «نقل تقدمي» pack (`src/lib/progressTransfer.js` `snapshot()`), saved with a version number so an old device can't overwrite newer progress. Keys with auth/session/token in their name are never packed.
- New migrations go in `pb_migrations` with a timestamped filename continuing the existing sequence. Access rules and custom routes are enforced in `pb_hooks`.

## API conventions

- `src/main.js` handles startup and env (`--env-file=.env`); `src/middleware/index.js` installs CORS, Helmet, rate limiting, logging, and the error handler; routes compose from `src/routes/index.js`.
- Never interpolate request values into PocketBase filter strings. ESLint enforces bound params: `pocketbaseClient.filter('field = {:value}', { value })`.

**القائمة وأضف مطوّر (2026-12-13، صاحب الموقع):** القائمة الجانبية (Header.jsx) ما فيها الإشعارات ولا دليل الأدوية ولا حساب الجرعات ولا مشروع التخرج (MENU_HIDE؛ صفحاتهم وتبويبات الرئيسية ضلّت). «حسابي» ثم «لوحة المطورين» ثم «لوحة الأدمن» دايماً فوق (MENU_PIN، ترتيب المطورين ما بيحرّكهم). بصفحة أعضاء الموقع صاحب الموقع بيشوف «أضف مطوّر» تحت المطورين: بيكتب اسم مستخدم بـ«حسابي» → /admin/devs/add (admin.js) → جدول dev_extra (devs.js: allDevs). المضافين بيبينوا بالمطورين وبيفتح إلهم وضع التعديل (devOf بـ tweaks.js)، وعليهم ✕ (/admin/devs/del). أسماء DEVS الثابتة ما بتنشال من الصفحة.

**قارئ الـ PDF (2026-12-13):** كل قراءة PDF تمر بـ lib/pdfjs.js (loadPdfjs/openPdf): النسخة legacy من pdfjs-dist، والـ worker بييجي بـ `?worker` (Vite بيطلعه ملف .js كلاسيكي) مش رابط .mjs، لأن Hostinger كان بيرفض الـ .mjs (nosniff بدون MIME) فكل ملف كان يطلع «PDF خربان». openPdf بيرجّع pdfpass/pdfbad/pdfread حسب السبب الحقيقي. .htaccess فيه AddType text/javascript .mjs احتياط.
