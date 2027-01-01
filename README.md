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

This needs [cloudflared](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/downloads/) and Node, but no Cloudflare account. It builds the game, starts its own server and prints one public address for both. The address is a new one each time. Anybody who has it can play until you press Ctrl + C. Accounts and progress are the same as in local development.

## Server

- `GET /health`: health check
- `GET /ws`: connects players for challenges and online fights. The first message must be `{"type":"hello","token":"<access token>"}`. Only origins listed in `CORS_ORIGIN` can connect. Players must be connected to the same running server, so run only one.
- `/api/auth`: `POST register`, `login`, `refresh`, `logout`
- `/api/me`: the account. `GET`, `PATCH` (name), `PUT password`, `POST delete`
- `/api/player`: choices, balance, level, powers and planet. `GET`, `PATCH` (choices), `POST heal`, `POST powers/:id/upgrade`, `POST planet/:id/improve`
- `GET /api/opponents`, `GET /api/battles`, `POST /api/battles`, `POST /api/battles/:id/finish`

Everything but `/health`, `/ws` and `/api/auth` needs `Authorization: Bearer <token>`. `CORS_ORIGIN` is a comma-separated list of the websites that may use the server. All settings are explained in `apps/server/.env.example`.

Without `VITE_SERVER_URL` the game runs alone as a demo, with mock data and without accounts. To host it with accounts, host the server over HTTPS with PostgreSQL, build the game with `VITE_SERVER_URL`, and set `CORS_ORIGIN` and `COOKIE_SECURE=true` on the server. If the two are on different domains, set `COOKIE_CROSS_SITE=true` too; some browsers block such cookies, so two subdomains of one domain are better.

## Docker

```sh
docker compose up --build
```

The game app is served on `http://localhost:3001`. Compose reads `apps/game/.env` and `apps/server/.env`.
