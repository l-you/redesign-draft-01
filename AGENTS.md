# AGENTS.md

## Scope
- This root file governs the draft workspace at the repository root.
- `cms/` is separate; inside that subtree, follow `cms/AGENTS.md`.

## Draft workflow
- Create new drafts with `bin/new-draft.sh <slug>`.
- Keep active work in `drafts/YYYY-MM-DD_HH-MM-SS-slug/`.
- Each draft must stay self-contained: `go.mod`, `main.go`, `views/page.templ`, `static/`, `features.txt`, and `created-at.txt`.
- Treat `old-drafts/` as archive-only storage for prior loose concepts.
- Preview a draft with `bin/dev-draft.sh <draft-path>`.

## Design rules
- Avoid generic landing-page layouts and stock visual language.
- Make typography, color, spacing, and motion feel chosen, not default.
- Preserve strong desktop and mobile behavior from the first pass.
- Keep copy tied to the real RevoTale structure instead of filler text.
- Write a short plain-text `features.txt` for every new draft so the concept is easy to identify later.
