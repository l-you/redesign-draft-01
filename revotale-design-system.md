# RevoTale Design System

## Core Direction

RevoTale should feel like an active research facility for software:

- precise rather than corporate
- atmospheric rather than cinematic-chaotic
- modular rather than ornamental
- operational rather than promotional

The strongest synthesis from the current drafts is:

- the structural clarity of `cc.html`, `dsf.html`, and `nn.html`
- the darker field-site atmosphere from `ff.html`
- the CMS-backed board logic from `cms-context.html`

The visual inspiration can borrow from:

- clean chamber logic
- optic and instrument forms
- test-facility navigation
- institutional research-lab signage
- exposed but disciplined technology

The result should not imitate any single game asset or environment. It should translate those qualities into a web-native system.

## Information Architecture

The CMS already settles the homepage spine. The public homepage should present a stack of boards:

1. Games
2. Notes
3. Open Source
4. Self-Hosting
5. Tools

Naming rule:

- use `Section` for top-level navigation and overview language
- use `Board` for homepage modules and grouped content surfaces

## Brand Traits

RevoTale should read as:

- an independent software lab
- a place that makes games and tools without pretending to be a startup platform
- a site with public systems, public notes, and public code
- a workspace with a live operational surface

Avoid:

- startup gradients and generic SaaS polish
- abstract “innovation” copy
- loud neon sci-fi
- overly playful game UI language across the whole site
- flat monochrome minimalism that erases the lab identity

## Color System

Default mode should be dark.

### Dark Palette

- `bg-0`: `#070d12`
- `bg-1`: `#0c141b`
- `bg-2`: `#101b24`
- `panel-0`: `rgba(14, 22, 29, 0.86)`
- `panel-1`: `rgba(18, 28, 37, 0.94)`
- `panel-soft`: `rgba(28, 40, 51, 0.7)`
- `text-0`: `#edf4f6`
- `text-1`: `#a9bac2`
- `line`: `rgba(255, 255, 255, 0.08)`
- `line-strong`: `rgba(122, 214, 255, 0.32)`
- `accent-cyan`: `#7ad6ff`
- `accent-cyan-soft`: `rgba(122, 214, 255, 0.14)`
- `accent-amber`: `#f2a65a`
- `accent-amber-soft`: `rgba(242, 166, 90, 0.16)`
- `accent-moss`: `#9bbd74`
- `accent-moss-soft`: `rgba(155, 189, 116, 0.14)`

### Light Palette

Light mode should preserve the same hierarchy:

- pale chamber background
- cool panel surfaces
- amber as hazard/signal accent
- cyan as operational accent

Light mode is not “white website mode.” It should still feel engineered.

## Typography

Use three roles only:

- Display: condensed or narrow sans with strong vertical rhythm
- Body: readable humanist sans
- Labels: mono

Suggested direction:

- display: `Avenir Next Condensed`, `Arial Narrow`, sans-serif
- body: `Avenir Next`, `Trebuchet MS`, sans-serif
- mono: `IBM Plex Mono`, `SFMono-Regular`, `Courier New`, monospace

Typography rules:

- display text is tight, direct, and slightly compressed
- body text stays calm and readable with generous line-height
- labels use mono and uppercase sparingly
- avoid decorative serif headlines for the main system

## Surface System

The site should look assembled from repeatable chamber parts.

Primary surface types:

- `Rail`: sticky navigation spine with a vertical signal line
- `Chamber Panel`: main hero and footer surfaces
- `Board Card`: repeated modular cards inside each section
- `Instrument Tile`: smaller cards with stronger optic or meter detail
- `Utility Plate`: compact dense cards for tools and notes

Surface rules:

- surfaces should feel layered, not flat
- highlights belong at the edges, not across the whole panel
- borders are soft and technical
- blur and gloss should be subtle
- round forms are used as optics, not everywhere

## Shape Language

The shape language should mix:

- rounded chamber panels
- circular optic nodes
- narrow data lines
- slot-like separators
- softly industrial corners

Use circles for:

- navigation nodes
- diagnostics
- counters
- instrument motifs

Use rectangular panels for:

- reading
- routing
- board grouping
- footer information

## Navigation

The left rail is the strongest recurring pattern and should remain.

Navigation rules:

- one vertical line with numbered optic nodes
- each item feels like a stop on a facility transit spine
- hover and active states should brighten the optic core, not redraw the whole control
- the rail footer should be a status readout, not generic metadata

Top-level nav labels should stay simple:

- Dock
- Games
- Notes
- Open Source
- Systems
- Tools
- Exit

## Board System

Each homepage board should follow the same anatomy:

1. mono section label
2. direct title
3. short operational description
4. 2-4 cards with real items
5. route, type, or status chips

The cards can vary in emphasis, but the board grammar should stay stable.

## Motion

Motion should feel infrastructural.

Use:

- slow pulsing optic cores
- drifting signal lines
- section reveal on load
- slight card lift on hover
- restrained glow around active states

Avoid:

- bouncy motion
- floating unrelated particles
- heavy parallax
- motion that competes with reading

## Content Rules

Copy should be:

- short
- factual
- slightly atmospheric
- grounded in real public work

Preferred wording:

- field board
- chamber
- readout
- systems layer
- notes
- utility shelf
- public signal
- live surface

Avoid:

- ecosystem
- solutions
- empowerment
- seamless
- next-generation
- innovation

## Footer / Exit Chamber

The footer should work like an exit chamber, not an afterthought.

Structure:

- left: positioning summary and primary outbound actions
- right: supporting operational note or route index
- bottom strip: small legal/status/project note if needed

Footer adjustments compared to earlier drafts:

- more padding than the rail footer
- clearer text hierarchy
- slightly brighter muted text for readability
- smaller but not tiny mono labels
- wider spacing between action row, summary, and support panel

## Implementation Guidance

If this becomes the live design direction:

- keep the homepage as a board stack
- move design tokens into CSS variables first
- preserve the rail and panel grammar across pages
- let individual boards vary through content and instrumentation, not through entirely different layout systems
- let the notes and systems sections carry the “alive” feeling of the brand
