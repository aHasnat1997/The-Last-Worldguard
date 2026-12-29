#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/../.."
cd apps/server && export GRPC_PORT=50051 && go run cmd/server/main.go
