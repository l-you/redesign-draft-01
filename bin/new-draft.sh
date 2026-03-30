#!/usr/bin/env bash
set -euo pipefail

if [ $# -ne 1 ]; then
  echo "Usage: bin/new-draft.sh <slug>" >&2
  exit 1
fi

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
RAW_SLUG="$1"
SLUG="$(printf '%s' "$RAW_SLUG" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g; s/^-+//; s/-+$//')"

if [ -z "$SLUG" ]; then
  echo "Slug must contain at least one letter or number." >&2
  exit 1
fi

TIMESTAMP="$(date '+%Y-%m-%d_%H-%M-%S')"
ISO_TIMESTAMP="$(date '+%Y-%m-%dT%H:%M:%S%z')"
PROJECT_NAME="${TIMESTAMP}-${SLUG}"
PROJECT_DIR="${ROOT_DIR}/drafts/${PROJECT_NAME}"
MODULE_PATH="draft.local/${PROJECT_NAME}"

if [ -e "$PROJECT_DIR" ]; then
  echo "Draft already exists: ${PROJECT_DIR}" >&2
  exit 1
fi

mkdir -p "${PROJECT_DIR}/views" "${PROJECT_DIR}/static"

cat <<EOF > "${PROJECT_DIR}/go.mod"
module ${MODULE_PATH}

go 1.24.0
EOF

cat <<EOF > "${PROJECT_DIR}/main.go"
package main

import (
	"log"
	"net/http"
	"os"

	"${MODULE_PATH}/views"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "3000"
	}

	mux := http.NewServeMux()
	mux.Handle("/static/", http.StripPrefix("/static/", http.FileServer(http.Dir("static"))))
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/html; charset=utf-8")

		if err := views.Page().Render(r.Context(), w); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
		}
	})

	log.Printf("draft preview listening on http://localhost:%s", port)

	if err := http.ListenAndServe(":"+port, mux); err != nil {
		log.Fatal(err)
	}
}
EOF

cat <<'EOF' > "${PROJECT_DIR}/views/page.templ"
package views

templ Page() {
  <!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      <title>Draft Workspace</title>
      <meta
        name="description"
        content="Fresh RevoTale draft scaffold for a new homepage concept."
      />
      <link rel="stylesheet" href="/static/style.css" />
      <script src="/static/app.js" defer></script>
    </head>
    <body>
      <main class="page-shell">
        <section class="hero-card">
          <p class="eyebrow">New Draft</p>
          <h1>Start a new RevoTale concept here.</h1>
          <p class="lede">
            Replace this starter with a specific visual direction, then update
            features.txt so the concept stays easy to recognize later.
          </p>
        </section>

        <section class="notes-grid">
          <article class="note-card">
            <p class="eyebrow">Layout</p>
            <h2>Choose a clear visual system</h2>
            <p>
              Define the page rhythm early: hero scale, section transitions,
              card grammar, and mobile behavior.
            </p>
          </article>

          <article class="note-card">
            <p class="eyebrow">Voice</p>
            <h2>Use real product structure</h2>
            <p>
              Draft against actual RevoTale categories, services, and content
              instead of placeholder startup copy.
            </p>
          </article>
        </section>
      </main>
    </body>
  </html>
}
EOF

cat <<'EOF' > "${PROJECT_DIR}/static/style.css"
:root {
  --bg: #f1eee8;
  --paper: rgba(255, 252, 246, 0.92);
  --ink: #1d211d;
  --muted: #5e655d;
  --line: rgba(29, 33, 29, 0.11);
  --accent: #0a6c62;
  --font-body: "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif;
  --font-display: "Aptos Display", "Segoe UI", sans-serif;
  --font-mono: "IBM Plex Mono", "SFMono-Regular", monospace;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  color: var(--ink);
  background:
    radial-gradient(circle at top left, rgba(10, 108, 98, 0.14), transparent 30rem),
    linear-gradient(180deg, #faf7f0 0%, var(--bg) 100%);
  font-family: var(--font-body);
}

.page-shell {
  width: min(72rem, calc(100vw - 2rem));
  margin: 0 auto;
  padding: 3rem 0 4rem;
}

.hero-card,
.note-card {
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 1.5rem;
  box-shadow: 0 1.5rem 4rem rgba(31, 36, 31, 0.08);
}

.hero-card {
  padding: clamp(2rem, 5vw, 4rem);
}

.notes-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  margin-top: 1rem;
}

.note-card {
  padding: 1.5rem;
}

.eyebrow {
  margin: 0 0 0.75rem;
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: 0.8rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

h1,
h2 {
  margin: 0;
  font-family: var(--font-display);
  line-height: 1.05;
}

h1 {
  font-size: clamp(2.8rem, 6vw, 5.8rem);
  max-width: 10ch;
}

h2 {
  font-size: 1.6rem;
}

.lede,
.note-card p:last-child {
  color: var(--muted);
  font-size: 1.05rem;
  line-height: 1.7;
}

@media (max-width: 720px) {
  .notes-grid {
    grid-template-columns: 1fr;
  }
}
EOF

cat <<'EOF' > "${PROJECT_DIR}/static/app.js"
document.documentElement.dataset.draft = "ready";
EOF

cat <<'EOF' > "${PROJECT_DIR}/features.txt"
Short summary of the design direction goes here.
EOF

printf '%s\n' "$ISO_TIMESTAMP" > "${PROJECT_DIR}/created-at.txt"

echo "${PROJECT_DIR}"
