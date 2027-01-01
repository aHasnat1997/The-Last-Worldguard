# The-Last-Worldguard

Bun + Nx monorepo for a browser game and its Go server. Originally created with [Better Fullstack](https://github.com/Marve10s/Better-Fullstack).

## Layout

- `apps/game`: React + Vite frontend (Tailwind, Base UI, Zustand), with Phaser installed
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

This starts the game app on `http://localhost:5173` and the server on `http://localhost:8080`. If one stops, the other is stopped too. Use `bun run dev:game` or `bun run dev:server` to run one.

| Command | What it does |
|---|---|
| `bun run check-types` | Type check |
| `bun run lint` | Lint the game app |
| `bun run build` | Build the game app |
| `bun run test` | Frontend tests |
| `bun run test:server` | `go mod tidy` and `go test ./...` |

## Playing with friends over the internet

```sh
bun run tunnel
```

This needs [cloudflared](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/downloads/) and Node, but no Cloudflare account. It builds the game, starts its own server and prints one public address for both. The address is a new one each time. Anybody who has it can play until you press Ctrl + C. Accounts and progress are the same as in local development. Stop `bun run dev` first, because both need port 8080.

## Server

- `GET /health`: health check
- `GET /ws`: connects players for challenges and online fights. The first message must be `{"type":"hello","token":"<access token>"}`. Only origins listed in `CORS_ORIGIN` can connect. Players must be connected to the same running server, so run only one.
- `/api/auth`: `POST register`, `login`, `refresh`, `logout`
- `/api/me`: the account. `GET`, `PATCH` (name), `PUT password`, `POST delete`
- `/api/player`: choices, balance, level, powers and planet. `GET`, `PATCH` (choices), `POST powers/:id/upgrade`, `POST planet/:id/improve`
- `GET /api/opponents`, `GET /api/battles`, `POST /api/battles`, `POST /api/battles/:id/finish`

Everything but `/health`, `/ws` and `/api/auth` needs `Authorization: Bearer <token>`. `CORS_ORIGIN` is a comma-separated list of the websites that may use the server. All settings are explained in `apps/server/.env.example`.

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

The game app is served on `http://localhost:3001`. Compose reads `apps/server/.env`. Its nginx passes `/api/` and `/ws` on to the server, so game and server share one address.

## Deployment

Merging into `main` deploys the game, in two workflows in `.github/workflows`:

1. `ci.yml` runs the checks and tests, builds one image each for the game and the server, and puts them on GitHub's registry (`ghcr.io`). For a pull request it only checks.
2. `cd.yml` starts when CI has succeeded on `main`, and asks Dokploy to deploy the images. When a test fails, nothing is deployed. Run it by hand from the Actions tab to deploy again without building.

Dokploy has three services in one project. Only the game gets a domain: its nginx passes `/api/` and `/ws` on to the server. The images hold no settings; everything comes from the Environment tab of each service.

| Service | Kind | Image | Domain |
|---|---|---|---|
| db | Database, PostgreSQL 16 | | none |
| server | Application | `ghcr.io/<owner>/worldguard-server:latest` | none |
| game | Application | `ghcr.io/<owner>/worldguard-game:latest` | `play.example.com`, port 3000, HTTPS |

Environment of the server:

```sh
DATABASE_URL=<internal connection URL of the database>?sslmode=disable
JWT_SECRET=<openssl rand -hex 32>
CORS_ORIGIN=https://play.example.com
COOKIE_SECURE=true
LOG_LEVEL=production
# The networks of Docker. Without them all players share one limit for signing in.
TRUSTED_PROXIES=10.0.0.0/8,172.16.0.0/12,192.168.0.0/16
```

Environment of the game:

```sh
# The app name that Dokploy shows for the server, without "/" at the end
SERVER_URL=http://<app name of the server>:8080
```

Secrets of the repository on GitHub (Settings, Secrets and variables, Actions):

- `DOKPLOY_URL`: the address of the panel, such as `https://panel.example.com`
- `DOKPLOY_API_KEY`: from the profile in Dokploy
- `DOKPLOY_SERVER_ID` and `DOKPLOY_GAME_ID`: the `applicationId` of each, which is the last part of its address in the panel

Good to know:

- Never run more than one server, because invitations and fights are only in its memory. Set its update order to "Stop first". Each deployment ends the fights that are running.
- Every image also has the commit as its tag. To go back, put that tag instead of `latest` into Dokploy.
- The domain should be "DNS only" in Cloudflare, so that the server sees the real addresses of players.
- Turn on backups for the database.
