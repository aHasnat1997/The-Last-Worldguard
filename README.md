# The-Last-Worldguard

Bun + Nx monorepo for a browser game and its Go server. Originally created with [Better Fullstack](https://github.com/Marve10s/Better-Fullstack).

## Layout

- `apps/game`: React + Vite frontend (Tailwind, Base UI, Zustand), with Phaser installed
- `apps/server`: Go server (Gin, GORM, gorilla/websocket, JWT)
- `packages/env`: typed environment variables
- `packages/characters`: heroes, their animations and hit effects
- `packages/config`: shared TypeScript config and lint rules
- `packages/db`: placeholder for the Postgres database package

## Setup

You need Bun, Go and `bash`. Docker is optional.

```sh
bun install
(cd apps/server && go mod tidy)
cp apps/server/.env.example apps/server/.env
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

## Server

- `GET /health`: health check
- `GET /ws`: WebSocket. `{"type":"ping"}` is answered with `{"type":"pong"}`. Only origins listed in `CORS_ORIGIN` can connect.
- `/api/users` and `/api/posts`: example CRUD routes, not protected

`CORS_ORIGIN` is a comma-separated list of origins.

JWT helpers and the Gin middleware are in `apps/server/internal/auth`. No route uses the middleware yet, and there is no login or registration.

## Docker

```sh
docker compose up --build
```

The game app is served on `http://localhost:3001`. Compose reads `apps/game/.env` and `apps/server/.env`.
