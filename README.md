# The-Last-Worldguard

Bun + Nx monorepo for a browser game and its Go server. Originally created with [Better Fullstack](https://github.com/Marve10s/Better-Fullstack).

## Layout

- `apps/game`: React + Vite frontend (Tailwind, Base UI, Zustand), with Phaser installed
- `apps/admin`: dashboard for admins (React, Vite, shadcn/ui, TanStack Query, Recharts)
- `apps/web`: website with the story and the heroes (Astro, three.js)
- `apps/server`: Go server (Gin, GORM, gorilla/websocket, JWT)
- `packages/env`: typed environment variables
- `packages/characters`: the heroes, their drawings and effects
- `packages/config`: shared TypeScript config and lint rules
- `packages/db`: placeholder for the Postgres database package

## Setup

You need Bun, Go and `bash`. Docker is optional.

```sh
bun install
(cd apps/server && go mod tidy)
cp apps/server/.env.example apps/server/.env
cp apps/game/.env.example apps/game/.env
```

In `apps/server/.env`, set `JWT_SECRET` to a random value (`openssl rand -hex 32`); the server refuses to start without it. Set `DATABASE_URL` to your Postgres database, or remove it to use a local SQLite file.

## Local development

```sh
bun run dev
```

This starts the game on `http://localhost:5173`, the dashboard on `http://localhost:5174`, the website on `http://localhost:5175` and the server on `http://localhost:8080`. If one stops, the others are stopped too. Use `bun run dev:game`, `bun run dev:admin`, `bun run dev:web` or `bun run dev:server` to run one.

| Command | What it does |
|---|---|
| `bun run check-types` | Type check |
| `bun run lint` | Lint the game, the dashboard and the website |
| `bun run build` | Build the game, the dashboard and the website |
| `bun run test` | Frontend tests |
| `bun run test:server` | `go mod tidy` and `go test ./...` |

## Playing with friends over the internet

```sh
bun run tunnel
```

This needs [cloudflared](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/downloads/) and Node, but no Cloudflare account. It builds the game, starts its own server and prints one public address for both. The address is a new one each time. Anybody who has it can play until you press Ctrl + C. Accounts and progress are the same as in local development. Stop `bun run dev` first, because both need port 8080.

## Dashboard

`apps/admin` is where admins see and manage everything:

- Overview: who is online, fights, traffic and the health of the server, refreshed every 5 seconds, and the growth of the last 7, 30 or 90 days. Traffic and online players are counted in the memory of the server, so they start again with it.
- Players: search, all details, give resources, block and unblock. A blocked player is signed out at once and reads the reason.
- Battles, and an audit log of everything admins did.
- Analytics from PostHog, and its settings.

**The first admin.** When the server starts and there is no admin, it creates `admin@worldguard.com` with the same text as its password. Everybody can read that here, so the dashboard opens only after the password has been changed. Sign in right after the first deployment, or set `ADMIN_EMAIL` and `ADMIN_PASSWORD` on the server before it. When there is an admin, nothing is created.

**PostHog.** In the settings of the dashboard, enter the region, the project API key (`phc_...`), the project ID and a personal API key (`phx_...`) that only has the permission "Query Read". The server tries them before it saves them. The personal key is stored encrypted with a key made from `JWT_SECRET`, so type it again after changing that secret. The game then counts pages and battles. It sends the number of the account, never a name or email, uses no cookies, and respects "Do Not Track". Depending on where your players live, you may need their consent and a privacy notice.

## Website

`apps/web` tells the story of the game while the reader scrolls, and sends players to it. It is made of plain files, so it needs no server and no database. To change a text, look here:

- the story on the start page: `apps/web/src/pages/index.astro`
- names, stories and histories of the heroes: `packages/characters/src/lore` (the game uses them too)
- controls and questions: `apps/web/src/lib/guide.ts`

After changing a hero, a planet or a battleground, make the pictures of the website again (Python with numpy and Pillow):

```sh
python3 apps/web/scripts/make-heroes.py
python3 apps/web/scripts/make-globes.py
python3 apps/web/scripts/make-cards.py
```

**On Cloudflare Pages.** The website can run there instead of in Dokploy. Then leave `DOKPLOY_WEB_ID` empty. Settings of the Pages project:

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Framework preset | None |
| Build command | `bun install && bun run --filter web build` |
| Build output directory | `apps/web/dist` |
| Root directory | empty |
| `SITE_URL` | address of the website, without "/" at the end |
| `GAME_URL` | address of the game, without "/" at the end |
| `SKIP_DEPENDENCY_INSTALL` | `true` (Cloudflare would use npm, which cannot read this workspace) |
| `BUN_VERSION` | `1.4.4` |
| `NODE_VERSION` | `26.10.0` (Astro needs 22.23.4 or newer) |

Here the addresses are written while building, so a new one needs a new deployment. The security headers are in `apps/web/public/_headers`; `nginx.conf` has the same for Docker, so change both.

**Being found.** Every page has a title, a description, a picture for shared links and data for search engines, and there is a `sitemap-index.xml`. After the first deployment, add the domain in [Google Search Console](https://search.google.com/search-console) and [Bing Webmaster Tools](https://www.bing.com/webmasters) and hand in the address of the sitemap there.

## Server

- `GET /health`: health check
- `GET /ws`: connects players for challenges and online fights. The first message must be `{"type":"hello","token":"<access token>"}`. Only origins listed in `CORS_ORIGIN` can connect. Players must be connected to the same running server, so run only one.
- `/api/auth`: `POST register`, `login`, `refresh`, `logout`
- `/api/me`: the account. `GET`, `PATCH` (name), `PUT password`, `POST delete`
- `/api/player`: choices, balance, level, powers and planet. `GET`, `PATCH` (choices), `POST powers/:id/upgrade`, `POST planet/:id/improve`
- `GET /api/opponents`, `GET /api/battles`, `POST /api/battles`, `POST /api/battles/:id/finish`

- `GET /api/config`: what the game needs to know before signing in, such as where PostHog is
- `/api/admin`: the dashboard. It has its own accounts, sessions and tokens; the token of a player never works here.

Everything but `/health`, `/ws`, `/api/config` and `/api/auth` needs `Authorization: Bearer <token>`. `CORS_ORIGIN` is a comma-separated list of the websites that may use the server. All settings are explained in `apps/server/.env.example`.

The game needs the server for everything; there is no demo and no mock data. `VITE_SERVER_URL` says where it is when the game is built. Without it the game looks at its own address. If game and server are on different domains, set `COOKIE_CROSS_SITE=true` on the server; some browsers block such cookies, so one address for both, as in Docker, is better.

### Resources and matches

The numbers are in `apps/server/internal/game` (`progress.go` and `planet.go`).

- A new player has the resources to lose 20 matches. Everything after that has to be won.
- A battle costs a stake of 120 food, 40 medicine and 500 money, or whatever is left of it. The winner takes both stakes and 2 coins. Online fights have no stakes.
- Every match, online too, costs the people 5% food and 5% health. Below 25% of either, the player cannot fight until they send food or heal.
- When a need is low and the player has too little to pay for it, whatever is left is enough. So nobody is stuck for good.

## Docker

```sh
docker compose up --build
```

The game is served on `http://localhost:3001` and the dashboard on `http://localhost:3002`. Compose reads `apps/server/.env`. Its nginx passes `/api/` and `/ws` on to the server, so game and server share one address.

## Deployment

Merging into `main` deploys the game, in two workflows in `.github/workflows`:

1. `ci.yml` runs the checks and tests, builds one image each for the game, the dashboard, the website and the server, and puts them on GitHub's registry (`ghcr.io`). For a pull request it only checks.
2. `cd.yml` starts when CI has succeeded on `main`, and asks Dokploy to deploy the images. When a test fails, nothing is deployed. Run it by hand from the Actions tab to deploy again without building.

Dokploy has five services in one project. The game and the dashboard each get a domain: their nginx passes requests on to the server. `/api/admin/` cannot be reached through the domain of the game. The images hold no settings; everything comes from the Environment tab of each service.

| Service | Kind | Image | Domain |
|---|---|---|---|
| db | Database, PostgreSQL 16 | | none |
| server | Application | `ghcr.io/<owner>/worldguard-server:latest` | none |
| game | Application | `ghcr.io/<owner>/worldguard-game:latest` | `play.example.com`, port 3000, HTTPS |
| admin | Application | `ghcr.io/<owner>/worldguard-admin:latest` | `admin.example.com`, port 3000, HTTPS |
| web | Application | `ghcr.io/<owner>/worldguard-web:latest` | `example.com`, port 3000, HTTPS |

Environment of the server:

```sh
DATABASE_URL=<internal connection URL of the database>?sslmode=disable
JWT_SECRET=<openssl rand -hex 32>
CORS_ORIGIN=https://play.example.com,https://admin.example.com
COOKIE_SECURE=true
LOG_LEVEL=production
# The networks of Docker. Without them all players share one limit for signing in.
TRUSTED_PROXIES=10.0.0.0/8,172.16.0.0/12,192.168.0.0/16
# Optional: the first admin, see Dashboard
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=<a long password>
```

Environment of the game, and the same for the dashboard:

```sh
# The app name that Dokploy shows for the server, without "/" at the end
SERVER_URL=http://<app name of the server>:8080
```

Environment of the website, both without "/" at the end. It does not start without them:

```sh
SITE_URL=https://example.com
GAME_URL=https://play.example.com
```

Secrets of the repository on GitHub (Settings, Secrets and variables, Actions):

- `DOKPLOY_URL`: the address of the panel, such as `https://panel.example.com`
- `DOKPLOY_API_KEY`: from the profile in Dokploy
- `DOKPLOY_SERVER_ID`, `DOKPLOY_GAME_ID`, `DOKPLOY_ADMIN_ID` and `DOKPLOY_WEB_ID`: the ID of each application. Open it in the panel: it is the part of the address after `?service=`. Without one of the last two, the dashboard or the website is not deployed.

Good to know:

- Never run more than one server, because invitations and fights are only in its memory. Set its update order to "Stop first". Each deployment ends the fights that are running.
- Every image also has the commit as its tag. To go back, put that tag instead of `latest` into Dokploy.
- The domain should be "DNS only" in Cloudflare, so that the server sees the real addresses of players.
- Turn on backups for the database.
