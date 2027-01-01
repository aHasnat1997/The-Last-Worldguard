FROM golang:1.26-alpine AS builder

WORKDIR /app

RUN apk add --no-cache build-base ca-certificates git

COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=1 GOOS=linux go build -o /out/server ./cmd/server

FROM alpine:3.20 AS app

WORKDIR /app

RUN apk add --no-cache ca-certificates

COPY --from=builder /out/server /app/server

ENV HOST=0.0.0.0 \
    PORT=8080

EXPOSE 8080

# Also fails without the database, so a wrong DATABASE_URL is noticed.
HEALTHCHECK --interval=10s --timeout=5s --start-period=20s \
  CMD wget -q -O /dev/null "http://127.0.0.1:${PORT}/health" || exit 1

CMD ["/app/server"]
