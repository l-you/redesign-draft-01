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
- Prefer the flexbox layout over hardcoded `max-width` if its reasonable
- Prefer squarer shapes for structural and secondary elements, and rounder shapes along the user's primary action path, so affordance stays visually clear.
- Keep copy tied to the real RevoTale structure instead of filler text.
- Write a short plain-text `features.txt` for every new draft so the concept is easy to identify later.

## Requirements for the designs.
- It is the redesign of the `https://revotale.com`. Analyze it to have more context about the target website
- For more additonal context analyze the GitHub of the organization https://github.com/RevoTale
- It is not "Software Company", it is "Software Organization"
- Keep the `For you, sweetheart` with the hearth emoji. 
- Prefer making a single reusable component via `templ` compponent + `css` classname to keep the design consistent. 
- Follow the sectioning idea like "01 / SECTION <SectionName>". 
- Active section name should reflect the page scrolling.
- Create the root css color schema and reuse them via variables in the components. 
- Try to use fewer different colors if possible. design should be systematic
- Support both dark and light theme. The original color should be "light", like walls of the lab, and dark theme should reflect the idea as if the light was turned off in the lab, and there are small backlight in the lab

