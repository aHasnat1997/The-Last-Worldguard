# The-Last-Worldguard

This file provides context about the project for AI assistants.

## Project Overview

- **Ecosystem**: TypeScript (frontend) and Go (server)

## Tech Stack

- **Runtime**: bun
- **Package Manager**: bun

### Frontend

- Framework: react-vite
- Game engine: Phaser, loaded only for `/fight`. In `src/features/fight`, `engine/` has the rules (no Phaser, 60 fixed steps per second, unit-tested), `stage/` draws them, and `components/` is the React HUD, menus and touch controls
- Heroes: names in `src/lib/data/heroes.ts`, fighting style and strength in `engine/hero-kits.ts`, effect colors in `stage/themes.ts`. Each hero is a sheet of cut-out pieces with its joints; the original pictures are in `resources/characters`. Heroes are moving one by one into `packages/characters` (see its README). Ronjoy, Surjo, Bijoya, Dipti, Jyoti and Himani are there; the others are still in `src/assets/rigs` and `stage/rigs`
- Animation: poses (`stage/poses.ts`, `attack-poses.ts`) are only goals. `springs.ts` moves the body towards them with weight, `gaits.ts` has standing and walking, `shapes.ts` and `bends.ts` bend the pictures at the joints, and `soft.ts` lets capes, hair, chains and wings swing. A loose part is declared with `soft` on its picture in `stage/rigs`
- Drawn animations: heroes in `packages/characters` also have animations made from `resources/animation-reference`. `stage/clip-table.ts` says which state plays which one, `clip-player.ts` and `clip-timing.ts` line them up with the rules (the impact picture is shown in the step that hits, a fall follows the speed upwards), and `drawn-effects.ts` shows the effects each character lists in `cues`, with `sheet-effects.ts` playing the sheets. `STYLE_CLIPS` in the same table gives a fighting style its own powers. The super of the ice style is a wave along the ground, which `power-effects.ts` draws (`isWave`). `recolor.ts` paints the orange sheets in the `colors` of a character when a fight loads. A hero without legs (`straightLeg` in the rig, like Jyoti and Himani) hovers: `shared/motion/hover.ts` in that package hangs the gown and `glide-clips.ts` replaces steps and kicks. For these heroes every state is drawn and springs only lead from one to the next; the others still use the springs for everything. `puppet.ts` turns a weapon in the hand before it would enter the ground. Hit-stop here only holds the picture; the rules have their own `FREEZE`
- Battlegrounds: one per planet in `src/assets/grounds`, each four pictures (`sky`, `far`, `near`, `front`) that `stage/backdrop.ts` moves at different speeds. Hero pages show the same pictures. `src/lib/data/grounds.ts` says which planet uses which files. They are inked like the heroes: dark outlines, flat shadows, muted colors. The concept pictures are in `resources/background`
- Settings (`/settings`): the player's hero, ground, planet name and planet look. They live in `src/stores/player-store.ts`, are saved in the browser and checked by `player-choices.ts`. Read the name and ground with `selectPlanetName` and `selectGround`, not from the hero. Planet looks are in `src/lib/data/planet-looks.ts`; a new ground also needs a small picture in `src/assets/grounds/previews`
- Lint: ESLint with typescript-eslint and eslint-plugin-jsdoc (needs TypeScript 6 in `apps/game`)
- CSS: tailwind
- UI Library: Base UI components in `src/components/ui`, styled with the tokens in `src/styles/tokens.css`
- State: zustand

### Server

- Go with Gin and GORM
- WebSocket: gorilla/websocket (`GET /ws`)
- Auth: JWT (golang-jwt), requires `JWT_SECRET`

### Database

- Database: postgres

### Additional Features

- Testing: vitest, `go test`

## Project Structure

```
The-Last-Worldguard/
├── apps/
│   ├── game/        # Frontend application
│   └── server/      # Go server
├── packages/
│   ├── characters/  # Heroes: pictures, joints, animations, hit effects (data only)
│   ├── config/      # Shared TypeScript config and lint rules
│   ├── db/          # Database package (placeholder)
│   └── env/         # Typed environment variables
```

## Common Commands

- `bun install` - Install dependencies
- `bun run dev` - Start the game app and server
- `bun run build` - Build for production
- `bun run check-types` - Type check
- `bun run lint` - Lint the frontend
- `bun run test` - Run frontend tests
- `bun run test:server` - Run Go tests

## Better Fullstack project context

`bts.jsonc` and `bts.lock.json` are out of date: they still list the removed mobile app, gRPC, Casbin, PostHog, React Hook Form and shadcn/ui, and `bts.lock.json` still uses `apps/web`. The list below reflects the code.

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

Keep CLAUDE.md updated when:

- Adding/removing dependencies
- Changing project structure
- Adding new features or services
- Modifying build/dev workflows

AI assistants should suggest updates to this file when they notice relevant changes.
