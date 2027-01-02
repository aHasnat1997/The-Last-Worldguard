# The-Last-Worldguard

This file provides context about the project for AI assistants.

## Project Overview

- **Ecosystem**: TypeScript (frontend) and Go (server)

## Tech Stack

- **Runtime**: bun
- **Package Manager**: bun

### Frontend

- Framework: react-vite
- Game engine: Phaser, loaded only for `/fight`. In `src/features/fight`, `engine/` has the rules (no Phaser, 60 fixed steps per second, unit-tested), `stage/` draws the place, the camera and what code draws (dust, stones, sparks, the beam of the storm style in `beam.ts`), `frames/` shows the heroes and their effects, and `components/` is the React HUD, menus and touch controls. The rules never change for a picture: `stage/impact-feel.ts` (trembling and shaking per kind of hit) is only visual, the rules have their own `FREEZE`. `stage/sharpness.ts` draws fewer pixels when a device does not reach 60 pictures a second (no Phaser, unit-tested)
- Heroes: ten, each drawn by hand: Orun, Gorath, Chhaya, Kankal, Raktima, Himani, Timir, Aurelia, Kallista and Sister Vesper. Every movement is a whole drawing, so there are no joints. Their data is in `packages/characters/src/heroes` (`DRAWN_HEROES`), made from `resources/THE-LAST-WORLDGUARD-MASTER` (keep it in git) by `packages/characters/scripts/import-hero.py`, `import-effects.py` and `make-life.py` (Python with numpy and Pillow); never edit the sheets or their `.json` by hand. Each hero has a second sheet at 70 % of the size (`frames-small.webp`), which `frame-loader.ts` picks on phones
- How heroes are shown (`src/features/fight/frames`): `pose-table.ts` lists the drawings of each attack, `pick-pose.ts` picks one from the state of the rules (no Phaser, unit-tested), `frame-actor.ts` adds fading, leaning, stretching and copies, and `frame-effects.ts` plays the drawn effects. `stage/recolor.ts` paints the shared effects in the `colors` of a hero when a fight loads
- Hero data: ids in `src/types/hero.ts`; names, titles, quotes, planets and powers in `packages/characters/src/lore`, which `src/lib/data/heroes.ts` passes on; fighting style and strength in `engine/hero-kits.ts`; colors for the menus in `src/lib/hero-colors.ts` and for sparks and beams in `stage/themes.ts`; stories and close-ups in `profiles.ts` of the same folder. The main page shows only the player's hero, on their ground, in `features/menu/components/hero-poster.tsx`; `hero-places.ts` centers each figure. `living-figure.tsx` moves the one large picture with a small WebGL shader in `features/menu/living` (no Phaser): once per page load the hero gathers power in the shadow and bursts into light (`power-up.ts`, `power-burst.tsx`), then they breathe. Never use the drawings of the fight here: they are less than half as large and look blurry next to the figure. Everything follows one breath and the feet stay still, because swaying and waving looked like floating. Which parts hang loose, float and glow is in `packages/characters/scripts/life.json`; `make-life.py` makes `life.webp` from it. With reduced motion or without WebGL the still figure stays (`src/lib/motion.ts`). The lettering behind them fits the battleground: one stencil per planet in `src/assets/titles` (`getGroundTitle`), painted by `apps/game/scripts/make-titles.py` from open-licensed fonts and the materials in `scripts/titles`. The game never loads these fonts. A new battleground needs a title too. The logo (`src/assets/brand/logo.webp`, not on any page now) and the icon (`public/game-icon.png`, from which the build makes all app icons) are smaller copies of `resources/logo.png` and `resources/icon.png`
- Game modes: Play on the main page opens `/play` (`features/menu/components/mode-screen.tsx`) with Battle and Multiplayer. Multiplayer opens `/multiplayer`. Battle is `features/battle`: `/battle` shows all planets (the player's own cannot be fought), `/battle/:heroId` shows both sides and the stakes, then the fight starts at `/fight`. Opponents and stakes come from the server (`battle-api.ts`)
- Server: `src/lib/api/client.ts` talks to it (`send`, `ApiError`, one new token when the old one runs out). The game cannot do anything without it: there is no demo and no mock data, so never add invented numbers. Features only have the words (names, descriptions) and take every number from `ServerPlayer` in `src/lib/api/player.ts`. Every answer about the player goes through `src/stores/server-player.ts`, which shows the new balance and what the people need. Tests have no server until they call `fakeServer` of `src/test/fake-server.ts`
- Loading: everything large comes through `src/lib/download.ts`, which tries again when a download fails or stands still and counts the progress for `loading-screen.tsx` (both heroes as shadows that come into the light, and tips from `instructions.ts`); never load a fight's files past it. `src/app/early-loader.tsx` loads the next fight while the player is in the menus (`features/fight/warm-up.ts`, not when the device saves data). A fight does not wait for music and sounds. `src/app/new-version.ts` loads the page once more when a deployment has replaced its files, but never during a fight
- Accounts: `src/stores/session-store.ts` knows who is signed in, `src/app/session-gate.tsx` leads everybody else to `/login`, and `features/account` has `/login`, `/register` and `/account` (profile, name, password, sign out, delete). The access token is only in memory. The choices of the settings count at once and `src/stores/choices-sync.ts` saves them in the background; signing in replaces them with those of the account, registering keeps them
- Multiplayer: `features/multiplayer` asks for a friend's email, `src/app/online-host.tsx` shows a challenge on every screen and opens the fight, `src/stores/online-store.ts` has the state, and `src/lib/online` the WebSocket. Both browsers run the same rules and only send which buttons are held. `engine/rollback.ts` never waits for the other side: it guesses that the opponent goes on holding the same, and when the truth arrives it goes back to an earlier moment (`engine/snapshot.ts`) and calculates the steps since then again. So the rules must stay exactly repeatable: no `Math.random`, clock, or `Math.sin` and the like in `engine/`. Both devices show the same picture, so the challenged player stands on the right (`sides.ts`). A new field of `Match` or `Fighter` that holds an object or a list must be copied in `snapshot.ts`. A press counts 2 to 4 steps later. `connection-note.tsx` shows how good the connection is. Checksums (`engine/messages.ts`) find fights that differ, for example between two versions of the game. Online fights have no stakes, no experience, and no pause
- Colors of the interface: the action color (`accent`, `accent-light`, `accent-dark`, `accent-glow`) belongs to the player's hero. `Layout` sets `data-hero` on the page and `src/styles/tokens.css` has the values. Light text needs a contrast of 4.5 on `accent` and `accent-light`
- Battlegrounds: one painted picture per planet in `src/assets/grounds` (Verdara, Agnis, Noctis, Kharun, Raktis, Himara, Umbra, Celestia, Vajra, Sanctum), made by `apps/game/scripts/import-grounds.py`. It crops each picture so its floor is under the fighters (`FLOOR_ENDS`), makes the small ones in `previews`, and darkens Umbra for the menus (`backgrounds/space.webp`). A tie is decided on Umbra (`LAST_GROUND`), which also stands in for unknown planets. What floats in the air (embers, snow, feathers, rain) is `air` in `src/lib/data/grounds.ts`; `stage/air.ts` says how it looks and moves (no Phaser, unit-tested) and `stage/weather.ts` draws it. With reduced motion the air is empty. `GroundImage` shows a battleground behind anything, and `GameScreen` has the backdrops `space` and `home` (the player's own ground)
- Settings (`/settings`): the player's hero, ground, planet name, planet look and sound. All but the sound live in `src/stores/player-store.ts`, are saved in the browser and checked by `player-choices.ts`. Heroes, grounds and looks of earlier versions become those that took their place there (`HEIRS`, `NEW_GROUNDS`, `NEW_LOOKS`), so never remove an id without adding it. Read the name and ground with `selectPlanetName` and `selectGround`, not from the hero. Read the look with `selectPlanetLook`; until the player picks one it follows the hero's planet. Looks are in `src/lib/data/planet-looks.ts`, one per planet, and their pictures are made from the pack's battlegrounds by `apps/game/scripts/make-planets.py`
- Sound: `src/lib/audio` has the mixer (made with the player's first click or key, because browsers forbid sound before), `music.ts` (one piece at a time, fading) and `effects.ts` (another recording and pitch each time). Volumes are in `src/stores/sound-store.ts`, changed in Settings under Sound; the main page has a button each to switch music and effects off (`sound-switches.tsx`); the loudness of each sound next to the others is `EFFECT_LEVELS` in `sound-files.ts`. `src/app/game-sound.tsx` picks the music of a page and gives every button its sound; put `data-silent` around buttons that should have none. In a fight, `stage/sound-cues.ts` says which sounds belong to an event (no Phaser, unit-tested) and `stage/fight-sounds.ts` plays them, with the song of the round's planet. Never edit the files in `src/assets/music` and `src/assets/effects`: `apps/game/scripts/make-music.py` makes the songs written in `scripts/sounds/songs.py`, and `make-effects.py` makes the sounds in `scripts/sounds/recipes.py` (Python with numpy, FluidSynth, ffmpeg and the GeneralUser GS sound set). A new battleground needs a song too
- Dashboard: `apps/admin` (React, Vite, Tailwind, TanStack Query, Recharts, React Router; no zustand). shadcn/ui with Base UI in `src/components/ui`, added with `bunx shadcn@latest add`; ESLint skips that folder, so do not edit it by hand. `src/lib/api.ts` talks to `/api/admin` and keeps the token in memory; who is signed in is the query `SESSION_KEY`. Pages are in `src/features`, shared parts such as `StatStrip`, `TrendCard` and `RankCard` in `src/components`. Chart colors are `--chart-1` to `--chart-3`, always in this order. In development Vite passes `/api` on to port 8080 without the `Origin` header
- Website: `apps/web` (Astro, static files, three.js, Lenis; no React). It tells the story and brings players to the game. Every page is real text with pictures; `public/boot.js` sets `cinema` on the page when the device has WebGL 2 and nobody asked for less motion, and only then `src/cinema` draws the scenes behind it. A page writes what a chapter shows into `data-scene` (`src/lib/scene-data.ts`), `stage.ts` builds the scenes near the reader one at a time, `acts/` has one class per kind of scene, `parts/` what is in them, and `compositor.ts` burns one scene into the next. A scene gets its progress from 0 to 1 from the scrolling, so it must look right at any moment and also backwards. Texts come and go with `<Cue from to>`. The first scene is a galaxy with the logo as its sun: `parts/emblem.ts` draws the logo on the stage exactly over the one of the page (`data-emblem`), so that planets can pass in front of it. The start page has no top bar in its first chapter (`barAfter` of the layout): `late-bar.ts` burns it in when the reader leaves, with the fire of `flames.ts`, which has its own small canvas in front of the page. Lenis (`src/lib/smooth-scroll.ts`) softens the mouse wheel and moves the real page, so read `window.scrollY` as usual; it is not loaded with reduced motion. The heroes are paintings and drawings and must never bend, sway or turn: that looked like water. On the start page scrolling plays their winning action (`acts/hero.ts`), and each has another layout in `src/lib/hero-layouts.ts` (where they stand, the camera, the name, the texts). `acts/portrait.ts` shows the large painting on their own page. There are no 3D models: `scripts/make-heroes.py` makes the sheets of the winning action, the fight and the powers, `make-globes.py` maps of the planets, `make-cards.py` the pictures for shared links; run them again when a hero, planet or ground changes
- Words about the heroes (names, stories, histories, planets) are in `packages/characters/src/lore`, for the game and the website. Import them from `@The-Last-Worldguard/characters/lore`, which has no pictures
- Search engines: titles, descriptions, canonical address, Open Graph and JSON-LD are in `layouts/page.astro` and `lib/schema.ts`. Only write what is true and visible there, never invented ratings. The addresses come from `SITE_URL` and `GAME_URL` of the container: the build has placeholders, which `docker-entry.sh` replaces. On Cloudflare Pages both are variables of the build, and `public/_headers` repeats the headers of `nginx.conf`, so change both. `lib/guide.ts` repeats the controls of `apps/game/src/features/fight/data/instructions.ts`, so change both
- Blocking and gifts: every request of a blocked account gets the error `blocked`; `client.ts` hands it to `session-store.ts`, and `src/app/blocked-dialog.tsx` shows the reason. The WebSocket sends `blocked` and `playerChanged`, so open games react at once
- Analytics: `src/lib/analytics.ts` loads posthog-js only when `GET /api/config` says that an admin has connected PostHog. Report events with `track`, and never send names, emails or anything typed
- Lint: ESLint with typescript-eslint and eslint-plugin-jsdoc (needs TypeScript 6 in `apps/game`)
- CSS: tailwind
- UI Library: Base UI components in `src/components/ui`, styled with the tokens in `src/styles/tokens.css`
- State: zustand

### Server

- Go with Gin and GORM
- WebSocket: gorilla/websocket (`GET /ws`, `internal/ws`). The first message brings the access token. `hub.go` has the invitations, `fight.go` relays the fights and ends them when somebody leaves or stands still. Everything is in memory, so only one server may run. The messages must match `apps/game/src/lib/online/messages.ts`
- `internal/api` has the routes, `internal/game` the rules (prices, stakes, levels, no database or HTTP), `internal/auth` passwords, tokens and limits, `internal/models` the tables, `internal/config` the settings (see `.env.example`). The ids of heroes and planets in `internal/game/catalog.go` must match `apps/game/src/lib/data`
- Auth: passwords with bcrypt; a JWT for 15 minutes (golang-jwt, requires `JWT_SECRET` with 32 characters or more), and a session of 30 days in an HttpOnly cookie, of which the database only has the hash. Private routes use `auth.Middleware`
- The game never sends prices or balances, only what the player wants. The server cannot see a fight, so it believes who won: once per battle, and never within 8 seconds. A battle left open counts as lost when the next one starts
- Resources: a new player can lose 20 matches (`firstMatches`). Every match, online too, costs the people 5% food and health (`game.Tire`); below 25% nobody can fight (`game.CanFight`, in the game `selectFightBlock`). Helping them is never too expensive when a need is low (`game.NeedCost`), or an account could be stuck for good. The avatar has no health of its own outside of a fight. Changes of tables that AutoMigrate cannot do are in `internal/database/upgrade.go`
- Admins (`internal/api/admin_*.go`): own tables (`models/admin.go`), cookie and token key, so a player can never become one by a mistake. `database/seed.go` creates the first admin when there is none; its public password must be changed before any other route works (`requireOwnPassword`). Every change goes through `changeAccount` or `note`, which write the audit log in the same transaction. New routes belong in `routeAdmin`; a test checks that none of them is open to players. nginx of the game and `scripts/tunnel.mjs` refuse `/api/admin`
- Numbers of the dashboard: `internal/metrics` counts the last hour in memory; `visits` has one row per account and day, written when a token is given, and active players are counted from it. Days are in UTC
- PostHog (`internal/posthog`): only the server has the personal key, encrypted with `auth.Seal`. Answers are kept for 1 to 5 minutes, because PostHog limits queries. Only the US and EU addresses are allowed
- Errors are `{"error":{"code","message"}}`; the game shows the message to the player. Always pass `c.Request.Context()` to the database, never the Gin context, which Gin uses again for the next request

### Hosting

- Merging into `main` deploys: `.github/workflows/ci.yml` tests, builds the images of the game and the server and pushes them to `ghcr.io`; when it succeeds, `cd.yml` calls the API of Dokploy. CD finds CI by its name, so keep `name: CI`. There the game, the dashboard, the website, the server and PostgreSQL are five services (steps and settings in the README). Only the server and the database are not public; the others have their own domains, and the `nginx.conf` of the game and the dashboard passes `/api/` and `/ws` to `SERVER_URL`
- The images hold no settings: all read them when they start. The game is built with `VITE_SERVER_URL=/`, which means "the address of the page", so never put a domain into a build. `docker-compose.yml` runs the same images locally
- The game's domain can be behind Cloudflare, which caches `/assets/`. `apps/game/nginx.conf` passes the player's address on to the server and believes `CF-Connecting-IP` only from Cloudflare's networks, because the limits for signing in count by address
- The Content-Security-Policy is in `apps/game/nginx.conf` and only counts in Docker, not in `bun run dev`. Anything loaded from a new place needs an entry there

### Database

- Database: postgres, or an SQLite file without `DATABASE_URL`. The server creates its tables when it starts. Its tests use SQLite, or the PostgreSQL database in `TEST_DATABASE_URL`, whose accounts they delete

### Additional Features

- Testing: vitest, `go test`

## Project Structure

```
The-Last-Worldguard/
├── apps/
│   ├── admin/       # Dashboard for admins
│   ├── game/        # Frontend application
│   ├── server/      # Go server
│   └── web/         # Website with the story (Astro)
├── packages/
│   ├── characters/  # Heroes: pictures, drawings, effects (data only)
│   ├── config/      # Shared TypeScript config and lint rules
│   ├── db/          # Database package (placeholder)
│   └── env/         # Typed environment variables
├── resources/
│   └── media/       # GIFs of real fights and hero pictures, only for the README
```

## Common Commands

- `bun install` - Install dependencies
- `bun run dev` - Start the game, the dashboard, the website and the server
- `bun run tunnel` - Put the built game online through a free Cloudflare tunnel until Ctrl + C (`scripts/tunnel.mjs`, needs `cloudflared` and Node). It is really public and uses the database of `apps/server/.env`, so never run it only to test something
- `bun run build` - Build for production
- `bun run check-types` - Type check
- `bun run lint` - Lint everything in TypeScript
- `bun run test` - Run frontend tests
- `bun run test:server` - Run Go tests

## Better Fullstack project context

`bts.jsonc` and `bts.lock.json` are out of date: they still list the removed mobile app, gRPC, Casbin, PostHog, React Hook Form and shadcn/ui, and `bts.lock.json` still uses `apps/web` for what is now `apps/game`. The website in `apps/web` is something else. The list below reflects the code.

`bts.jsonc` is the authority for the Better Fullstack Stack Graph. Its `stackParts` array owns role selection and `ownerPartId` bindings. Top-level option fields are a compatibility projection and must not become a second mutation path.

### Stack Parts, ownership, and evidence

- `backend.logging:go:zap`. It belongs to `backend:go:gin`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `backend.orm:go:gorm`. It belongs to `backend:go:gin`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `backend.validation:go:validator`. It belongs to `backend:go:gin`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `backend:go:gin`. Its generated target is `apps/server`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `containerOrchestration:universal:docker-compose`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `continuousIntegration:universal:github-actions`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `database:universal:postgres`. Its generated target is `packages/db`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `developerEnvironment:universal:devcontainer`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `frontend.appPlatform:typescript:pwa`. It belongs to `frontend:typescript:react-vite`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `frontend.css:typescript:tailwind`. It belongs to `frontend:typescript:react-vite`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `frontend.stateManagement:typescript:zustand`. It belongs to `frontend:typescript:react-vite`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `frontend:typescript:react-vite`. Its generated target is `apps/game`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.
- `workspaceRunner:universal:nx`. Evidence is `listed` with `unverified` freshness. Verification maintainer: @Marve10s.

### Installed-version authority

Use `bts.jsonc` for the generator and schema version. Use local package manifests and lockfiles for installed dependency versions. Do not assume that documentation for a newer Better Fullstack release matches this project.

### Compatibility and lifecycle safety

Run `create-better-fullstack context --json` for bounded roles, capabilities, evidence, compatibility issues, and safe next actions. Run `create-better-fullstack doctor --json` before repairing graph drift. Existing-project writes must start with a plan and use the exact review token. Use `create-better-fullstack recipes check --json` before editing recipe-owned paths or managed regions, and use recipe history plus project recovery commands to undo a reviewed operation.

User code outside an explicit Better Fullstack managed region is not generator-owned. Missing or changed managed-region hashes stop recipe planning for manual review.

<!-- <better-fullstack:recipes sha256=e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855> -->

<!-- </better-fullstack:recipes> -->

## Maintenance

Keep AGENTS.md updated when:

- Adding/removing dependencies
- Changing project structure
- Adding new features or services
- Modifying build/dev workflows

AI assistants should suggest updates to this file when they notice relevant changes.
