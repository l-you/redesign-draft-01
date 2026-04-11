# Session Context

This file captures the current design context for the `2026-03-31_08-31-04-blue-energized-lab` draft so a new session can resume work without rebuilding the same context from scratch.

## Goal

Redesign `https://revotale.com` as a more intentional RevoTale lab interface.

The site should read as a Software Organization, not a generic software company.

## Verified product context

- The real public structure is centered around Browser Games, Blog, Open Source, Self Hosted Services, Utilities, and the footer/navigation map.
- The footer still needs to preserve `For you, sweetheart ❤️`.
- The GitHub organization context reinforces that RevoTale is a small organization of tools, libraries, self-hosted services, and lightweight web apps rather than one monolithic product.

Sources used during the design work:

- `https://revotale.com`
- `https://revotale.com/navigation-map`
- `https://revotale.com/blog`
- `https://github.com/RevoTale`
- `https://github.com/RevoTale/blog`
- `https://github.com/RevoTale/lovely-eye`
- `https://github.com/RevoTale/next-scroll-restorer`
- `https://github.com/lipis/flag-icons`

## Core design direction

- Light theme: clean lab walls, pale paper surfaces, controlled blue instrumentation.
- Dark theme: the same lab with the lights off, macOS-like dark glass influence, restrained backlights, less glow than earlier iterations.
- Prefer fewer hues and systematic tokens.
- Structural and secondary elements stay squarer.
- Primary action surfaces stay rounder.
- Avoid generic startup or dashboard styling.

## Visual system rules

### Color palette

- Keep the palette narrow and systematic. The draft is built around pale neutrals plus one controlled blue family.
- Light theme should stay cleaner than darker grey-heavy interfaces: white, paper, ice, and pale blue surfaces are preferred over dirty grey fills.
- Dark theme should be the same lab with the lights off: deep neutral glass surfaces with restrained blue backlight accents.
- Do not switch the dark theme into an orange-console or amber-HUD direction unless the whole concept changes.
- Accent color should stay limited to signals, active states, and small highlights rather than flooding large surfaces.

### Component hierarchy

- Structural and secondary elements should stay squarer: rails, section tags, chips, list controls, supporting cards.
- Primary action surfaces should stay rounder: main call paths, active navigation emphasis, hero focal surfaces.
- Use hierarchy through surface weight, spacing, and typography before adding new colors.
- Hero note, section tags, card controls, and footer cards were all intentionally retuned toward one lab-system family instead of separate visual languages.

### Typography and labels

- Display typography should feel chosen, not generic.
- Mono labels and indices should communicate structure, not decoration.
- Section language should stay consistent across the site, especially where index, title, and active-state readouts appear.

### Locale icons

- Footer language links use visible flags from `lipis/flag-icons`.
- The flags are not decorative; they are part of the locale scan pattern and should remain clearly visible.
- Language labels should wrap rather than truncate aggressively, because recognition matters more than forced uniformity.

### Flexible layout

- Desktop and mobile should feel like the same system, not separate products.
- Desktop uses the rail as the primary structural anchor.
- Mobile uses the sticky top bar as the primary structural anchor.
- The hero lens should keep the same interaction model on desktop and mobile.
- Prefer flexible layout and content-aware spacing over rigid fixed-width assumptions when the container gets tight.
- Responsive changes should compress and reorder intelligently before removing meaning.

## Consistency rules from earlier discussion

These constraints came up repeatedly and should continue to guide future changes:

- Keep the RevoTale structure real. Do not turn the page into a generic landing page with filler sections.
- Keep the light theme cleaner than the dark theme. Grey-heavy surfaces make the lab feel dirtier than intended.
- Keep the dark theme as the same lab with the lights off, not as a different orange-console product direction.
- Keep structural and secondary elements squarer. Keep the primary action path rounder.
- Keep one active-section language across rail, mobile chrome, status text, and hero lens.
- Keep the hero lens meaningful. It should explain the organization structure, not behave like a decorative orb.
- Prefer broad browser support and deterministic DOM/SVG behavior over canvas-heavy or physics-heavy experiments.
- Prefer the same interaction model on mobile and desktop unless there is a strong product reason to diverge.

## Major decisions made

### Navigation and section state

- Desktop rail and main content top borders were aligned so the paper edge reads as one line.
- The rail, mobile bar, status text, and section readout all share the same active-section system.
- The mobile top bar has two states:
  - initial roomy state on page load
  - condensed sticky state after scrolling
- In the condensed sticky state the bar:
  - docks flush to the viewport top
  - removes the top border/radius feel
  - hides extra captions
  - keeps the section switch visible
  - compresses the current section into an inline `00 / Dock` style readout

### Hero note

- The earlier louder gradient note treatment was replaced.
- The current hero note is a quieter structure note with:
  - a small mono label
  - a left accent rail
  - a softer lab-paper fill
  - an inset ring instead of a harsher border

### Cards and controls

- The old special flagship card variant was removed.
- Battleship now uses the same image-card layout system as the other cards.
- Card footer chips and links were retuned away from generic pills and toward tighter lab-control surfaces.
- Section tags were retuned away from grey/dusty fills and toward cleaner blue-white index plates.

### Footer

- Footer locale links now show visible flags from `lipis/flag-icons`.
- Russian was intentionally moved to the last language position.
- Long language labels wrap instead of colliding.
- The navigation map footer card was refactored to reuse the same heading structure as the other footer cards.
- Footer link colors and focused link states were corrected for dark theme.

### Dark theme

- The dark theme was fully reworked away from muddy graphite.
- The current direction is darker, colder, and closer to macOS dark glass:
  - deeper neutral base
  - restrained blue system tint
  - dimmer body text than earlier bright versions
  - slightly brighter dedicated heading color
  - flatter mobile-bar gloss
  - dimmer rail/mobile nav nodes with blue kept as a smaller active signal
- The user explicitly preferred darker, more real macOS-like dark colors over the earlier bright blue-dark variant.

### Hero lens

- The decorative hero orb was replaced with a meaningful RevoTale topology lens.
- It first became a route map, then an interactive drill-down graph.
- The user liked the current graph direction and asked to keep it.
- Important current behavior:
  - left-to-right route web instead of radial placement
  - overview mode shows primary lanes
  - clicking a primary lane does not open a link; it opens a subservice web
  - only leaf nodes are outgoing links
  - desktop and mobile use the same interactive tree
  - layout uses DOM nodes plus inline SVG edges
  - layout avoids canvas and avoids full physics simulation
  - browser support was intentionally kept broad by using classic scripts, SVG, DOM, CSS transitions, and standard events
- The user asked for more padding on `hero-lens-child`; this was applied in `static/css/20-hero.css`.

## Modular asset refactor

The draft used to load monolithic `static/style.css` and `static/app.js`.

It now loads independently linked modules from:

- `static/css/00-base.css`
- `static/css/10-layout-nav.css`
- `static/css/20-hero.css`
- `static/css/30-boards.css`
- `static/css/40-footer.css`
- `static/css/50-effects.css`
- `static/css/60-responsive.css`
- `static/css/70-theme-dark.css`
- `static/css/80-motion.css`
- `static/js/00-runtime.js`
- `static/js/10-carousels.js`
- `static/js/20-hero-lens.js`
- `static/js/30-navigation.js`

Each module set has a short README:

- `static/css/README.md`
- `static/js/README.md`

`views/layout.templ` links the new modules independently.

`views/page_test.go` was updated to assert those asset links.

`navigation-behavior.md` now points to the split assets, especially `static/js/30-navigation.js` and `static/js/10-carousels.js`.

## Running the draft

Use:

```bash
bin/dev-draft.sh drafts/2026-03-31_08-31-04-blue-energized-lab
```

## Current implementation notes

- `templ generate` passes.
- `go test ./...` passes for the draft.
- The split assets are wired and tested.
- The old monolith files `static/style.css` and `static/app.js` still exist on disk as legacy files, but they are no longer linked from the page.

## Known caveats or follow-ups

- The original requirement wanted sectioning in the style `01 / SECTION <SectionName>`.
- The current implementation still carries the older split metadata shape in some places, for example `data-section-index="03 / Section"` plus a separate `data-section-title`.
- If section labeling is revisited, that is still one of the cleaner remaining design-system gaps.

- The current hero-lens layout is deliberate and browser-friendly, but the next pass should be visual tuning, not architectural churn:
  - branch spacing
  - child spacing
  - label density
  - small-screen balance

- The user currently likes the overall version and asked to preserve the direction while documenting it more completely.
