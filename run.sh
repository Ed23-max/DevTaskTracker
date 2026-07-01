#!/usr/bin/env bash
#
# DevTracker — single entrypoint that runs the whole stack:
#   1. Ensures Docker + SQL Server 2022 (container "devtracker-sql") are up
#   2. Builds the ABP backend and applies DB migrations + seed
#   3. Starts the API host (https://localhost:44305)
#   4. Starts the React SPA dev server (http://localhost:5173)
#
# Ctrl+C stops the API and SPA (the SQL container keeps running).
#
# Usage:
#   ./run.sh                 # full stack
#   ./run.sh --backend-only  # SQL + API only
#   ./run.sh --frontend-only # SPA only (assumes API already running)
#   ./run.sh --no-build      # skip dotnet build (faster restart)
#   ./run.sh --skip-migrate  # skip DbMigrator
#   ./run.sh --fresh         # DROP & recreate a durable (volume-backed) SQL container, then re-seed
#   ./run.sh --help
set -euo pipefail

# ---------------------------------------------------------------------------
# Config
# ---------------------------------------------------------------------------
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ASPNET="$ROOT/aspnet-core"
WEB="$ROOT/web"

SQL_CONTAINER="devtracker-sql"
SQL_VOLUME="devtracker-sql-data"
SQL_IMAGE="mcr.microsoft.com/mssql/server:2022-latest"
SA_PASSWORD="DevTracker!Pass2026"
SQL_PORT="1433"

API_URL="https://localhost:44305"
WEB_PORT="5173"

export DOTNET_ROOT="$HOME/.dotnet"
export PATH="$HOME/.dotnet:$HOME/.dotnet/tools:$PATH"
export ASPNETCORE_ENVIRONMENT="Development"

# Local dev connects to the Docker SQL Server via SQL auth. This env var OVERRIDES
# appsettings.json (which ships set to Windows Authentication for the Windows /
# native-SQL-Server target), so the same repo runs on both machines. The DbMigrator
# and Host inherit this. Override the whole string by exporting DEVTRACKER_DB.
export ConnectionStrings__Default="${DEVTRACKER_DB:-Server=localhost,1433;Database=DevTracker;User Id=sa;Password=${SA_PASSWORD};TrustServerCertificate=True;Encrypt=False}"

# Flags
DO_BACKEND=1; DO_FRONTEND=1; DO_BUILD=1; DO_MIGRATE=1; FRESH=0
for arg in "$@"; do
  case "$arg" in
    --backend-only)  DO_FRONTEND=0 ;;
    --frontend-only) DO_BACKEND=0 ;;
    --no-build)      DO_BUILD=0 ;;
    --skip-migrate)  DO_MIGRATE=0 ;;
    --fresh)         FRESH=1 ;;
    --help|-h)       grep '^#' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "Unknown option: $arg (try --help)"; exit 1 ;;
  esac
done

# ---------------------------------------------------------------------------
# Pretty output
# ---------------------------------------------------------------------------
BLUE=$'\033[34m'; GREEN=$'\033[32m'; YELLOW=$'\033[33m'; RED=$'\033[31m'; DIM=$'\033[2m'; RESET=$'\033[0m'
step() { echo "${BLUE}==>${RESET} $*"; }
ok()   { echo "${GREEN}  ✓${RESET} $*"; }
warn() { echo "${YELLOW}  !${RESET} $*"; }
die()  { echo "${RED}  ✗ $*${RESET}"; exit 1; }

# ---------------------------------------------------------------------------
# Cleanup: stop API + SPA on exit (leave SQL running)
# ---------------------------------------------------------------------------
HOST_PID=""; WEB_PID=""
cleanup() {
  echo
  step "Shutting down…"
  # `dotnet run` / `npm run dev` are wrappers; the real Host/Vite are their children,
  # so kill the wrappers AND their descendants AND match the real processes by name.
  for pid in "$WEB_PID" "$HOST_PID"; do
    [ -n "$pid" ] || continue
    pkill -P "$pid" 2>/dev/null || true
    kill "$pid" 2>/dev/null || true
  done
  pkill -f "DevTracker.HttpApi.Host" 2>/dev/null || true
  pkill -f "vite.*--port $WEB_PORT"  2>/dev/null || true
  ok "API + SPA stopped"
  ok "SQL container '$SQL_CONTAINER' left running (stop with: docker stop $SQL_CONTAINER)"
  exit 0
}
trap cleanup INT TERM

# ---------------------------------------------------------------------------
# Docker + SQL Server
# ---------------------------------------------------------------------------
ensure_docker() {
  step "Checking Docker…"
  if docker info >/dev/null 2>&1; then ok "Docker daemon is running"; return; fi
  warn "Docker daemon not reachable — attempting to start Docker Desktop"
  open -a Docker 2>/dev/null || die "Could not launch Docker Desktop. Start Docker and retry."
  for _ in $(seq 1 60); do
    docker info >/dev/null 2>&1 && { ok "Docker daemon is running"; return; }
    sleep 2
  done
  die "Docker did not become ready in time."
}

sql_ready() {
  # Return 0 when SQL Server accepts a login.
  local sqlcmd
  sqlcmd=$(docker exec "$SQL_CONTAINER" bash -c 'ls /opt/mssql-tools*/bin/sqlcmd 2>/dev/null | head -1' 2>/dev/null) || return 1
  [ -n "$sqlcmd" ] || return 1
  docker exec "$SQL_CONTAINER" "$sqlcmd" -S localhost -U sa -P "$SA_PASSWORD" -C -Q "SELECT 1" >/dev/null 2>&1
}

wait_for_sql() {
  step "Waiting for SQL Server to accept connections…"
  for _ in $(seq 1 60); do
    if sql_ready; then ok "SQL Server is ready on localhost:$SQL_PORT"; return; fi
    sleep 2
  done
  die "SQL Server did not become ready. Check: docker logs $SQL_CONTAINER"
}

create_sql_container() {
  step "Creating durable SQL container '$SQL_CONTAINER' (volume '$SQL_VOLUME', auto-restart)…"
  docker volume create "$SQL_VOLUME" >/dev/null
  docker run -d --name "$SQL_CONTAINER" \
    -e ACCEPT_EULA=Y -e "MSSQL_SA_PASSWORD=$SA_PASSWORD" -e MSSQL_PID=Developer \
    -p "$SQL_PORT:1433" \
    -v "$SQL_VOLUME:/var/opt/mssql" \
    --restart unless-stopped \
    --platform linux/amd64 \
    "$SQL_IMAGE" >/dev/null
  ok "Container created"
}

ensure_sql() {
  ensure_docker
  if [ "$FRESH" = "1" ]; then
    warn "--fresh: removing existing container '$SQL_CONTAINER' (data will be re-seeded)"
    docker rm -f "$SQL_CONTAINER" 2>/dev/null || true
  fi

  local state
  state=$(docker inspect -f '{{.State.Status}}' "$SQL_CONTAINER" 2>/dev/null || echo "missing")
  case "$state" in
    running) ok "SQL container already running" ;;
    exited|created|paused)
      step "Starting existing SQL container…"; docker start "$SQL_CONTAINER" >/dev/null; ok "Started" ;;
    *) create_sql_container ;;
  esac
  wait_for_sql
}

# ---------------------------------------------------------------------------
# Backend
# ---------------------------------------------------------------------------
ensure_dotnet() {
  command -v dotnet >/dev/null 2>&1 || die ".NET SDK not found at ~/.dotnet. Re-run setup."
  ok "dotnet $(dotnet --version)"
}

build_backend() {
  [ "$DO_BUILD" = "1" ] || { warn "Skipping backend build (--no-build)"; return; }
  step "Building backend (this can take a minute)…"
  dotnet build "$ASPNET/DevTracker.sln" -v quiet --nologo >/tmp/devtracker-build.log 2>&1 \
    || { tail -30 /tmp/devtracker-build.log; die "Backend build failed (see /tmp/devtracker-build.log)"; }
  ok "Backend built (0 errors)"
}

migrate_db() {
  [ "$DO_MIGRATE" = "1" ] || { warn "Skipping migrations (--skip-migrate)"; return; }
  step "Applying migrations + seeding (roles, permissions, demo data)…"
  ( cd "$ASPNET/src/DevTracker.DbMigrator" && dotnet run --no-build ) >/tmp/devtracker-migrate.log 2>&1 \
    || { tail -30 /tmp/devtracker-migrate.log; die "DbMigrator failed (see /tmp/devtracker-migrate.log)"; }
  ok "Database migrated & seeded"
}

start_api() {
  step "Starting API host → $API_URL"
  ( cd "$ASPNET/src/DevTracker.HttpApi.Host" && exec dotnet run --no-build --urls "$API_URL" ) \
    >/tmp/devtracker-api.log 2>&1 &
  HOST_PID=$!
  for _ in $(seq 1 60); do
    curl -sk "$API_URL/swagger/v1/swagger.json" -o /dev/null 2>/dev/null && \
      { ok "API up (Swagger: $API_URL/swagger)"; return; }
    kill -0 "$HOST_PID" 2>/dev/null || { tail -30 /tmp/devtracker-api.log; die "API process exited (see /tmp/devtracker-api.log)"; }
    sleep 2
  done
  die "API did not become ready (see /tmp/devtracker-api.log)"
}

# ---------------------------------------------------------------------------
# Frontend
# ---------------------------------------------------------------------------
start_web() {
  step "Preparing frontend…"
  command -v npm >/dev/null 2>&1 || die "npm not found."
  [ -d "$WEB/node_modules" ] || { step "Installing frontend deps…"; ( cd "$WEB" && npm install >/tmp/devtracker-npm.log 2>&1 ) || die "npm install failed (see /tmp/devtracker-npm.log)"; }
  step "Starting SPA dev server → http://localhost:$WEB_PORT"
  ( cd "$WEB" && exec npm run dev -- --port "$WEB_PORT" ) >/tmp/devtracker-web.log 2>&1 &
  WEB_PID=$!
  for _ in $(seq 1 30); do
    curl -s "http://localhost:$WEB_PORT/" -o /dev/null 2>/dev/null && { ok "SPA up"; return; }
    kill -0 "$WEB_PID" 2>/dev/null || { tail -30 /tmp/devtracker-web.log; die "SPA exited (see /tmp/devtracker-web.log)"; }
    sleep 2
  done
  warn "SPA slow to start — check /tmp/devtracker-web.log"
}

# ---------------------------------------------------------------------------
# Run
# ---------------------------------------------------------------------------
echo "${BLUE}DevTracker${RESET} ${DIM}— starting stack${RESET}"

if [ "$DO_BACKEND" = "1" ]; then
  ensure_dotnet
  ensure_sql
  build_backend
  migrate_db
  start_api
fi

if [ "$DO_FRONTEND" = "1" ]; then
  start_web
fi

echo
echo "${GREEN}────────────────────────────────────────────────${RESET}"
echo "${GREEN} DevTracker is running${RESET}"
[ "$DO_BACKEND" = "1" ]  && echo "   API      : $API_URL/swagger"
[ "$DO_FRONTEND" = "1" ] && echo "   Web app  : http://localhost:$WEB_PORT"
echo "   Login    : admin / 1q2w3E*"
echo "   Logs     : /tmp/devtracker-*.log"
echo "${DIM}   Press Ctrl+C to stop (SQL container stays up).${RESET}"
echo "${GREEN}────────────────────────────────────────────────${RESET}"

# Wait on whatever we started.
wait
