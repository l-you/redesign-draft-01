#!/usr/bin/env bash
set -euo pipefail

if [ $# -ne 1 ]; then
  echo "Usage: bin/dev-draft.sh <draft-path>" >&2
  exit 1
fi

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
INPUT_PATH="$1"

if [ "${INPUT_PATH#/}" = "$INPUT_PATH" ]; then
  DRAFT_DIR="${ROOT_DIR}/${INPUT_PATH}"
else
  DRAFT_DIR="$INPUT_PATH"
fi

DRAFT_DIR="$(cd "$DRAFT_DIR" && pwd)"

if [ ! -f "${DRAFT_DIR}/go.mod" ]; then
  echo "No go.mod found in ${DRAFT_DIR}" >&2
  exit 1
fi

if ! command -v go >/dev/null 2>&1; then
  echo "go is required. Open the repo in the devcontainer or install Go locally." >&2
  exit 1
fi

if ! command -v templ >/dev/null 2>&1; then
  echo "templ is required. Open the repo in the devcontainer or install templ locally." >&2
  exit 1
fi

cd "$DRAFT_DIR"

templ generate
go mod tidy

templ generate --watch &
WATCH_PID=$!

cleanup() {
  kill "$WATCH_PID" 2>/dev/null || true
}

trap cleanup EXIT INT TERM

PORT="${PORT:-3000}" go run .
