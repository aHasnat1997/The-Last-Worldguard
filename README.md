# The-Last-Worldguard

Created with [Better Fullstack](https://github.com/Marve10s/Better-Fullstack).

## Applications and resources

- **react-vite** (typescript, frontend): `apps/game`; part `frontend:typescript:react-vite`
- **gin** (go, backend): `apps/server`; part `backend:go:gin`
- **postgres** (universal, database): `packages/db`; part `database:universal:postgres`
- **native-uniwind** (react-native, mobile): `apps/native`; part `mobile:react-native:native-uniwind`
- **nx** (universal, workspaceRunner): `.`; part `workspacerunner:universal:nx`
- **devcontainer** (universal, developerEnvironment): `.`; part `developerenvironment:universal:devcontainer`
- **docker-compose** (universal, containerOrchestration): `.`; part `containerorchestration:universal:docker-compose`
- **github-actions** (universal, continuousIntegration): `.`; part `continuousintegration:universal:github-actions`

## Setup

Install the SDKs for the selected languages before preparing dependencies. SwiftUI needs macOS, Xcode, and XcodeGen; Kotlin Android apps need a JDK and Android SDK; Flutter needs the Flutter SDK. Rust web apps also need the WebAssembly target and Trunk or Dioxus CLI.

JavaScript dependencies are installed at the workspace root. Each native application keeps its own toolchain. Native package scripts require `bash` on PATH; install Git Bash on Windows. Run the shell commands below in Bash.

If dependencies were not prepared during creation, run:

```sh
bun install
(cd apps/server && go mod tidy)
```

Copy each application's `.env.example` to `.env` when present and configure database credentials before starting database-backed services.

## Local development

Start the selected web applications and backend services together:

```sh
bun run dev
```

The supervisor stops the other services when one exits. Native mobile applications run separately so you can choose a simulator or device. Open Kotlin applications in Android Studio.

### Go Gin

Run independently from the project root:

```sh
cd apps/server && export GRPC_PORT=50051 && go run cmd/server/main.go
```

## Connections

- **Go Gin** (default client connection): `http://localhost:8080`, health endpoint `http://localhost:8080/health`.

Cross-language clients communicate over HTTP. Framework-specific clients such as tRPC are used only with compatible backends. Generated connection files identify the default backend; additional services retain their own paths and endpoints.
