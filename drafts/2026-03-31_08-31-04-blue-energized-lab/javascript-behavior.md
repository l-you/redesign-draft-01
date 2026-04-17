# JavaScript Behavior

## Summary

This draft uses small classic-script modules instead of one large application bundle.
The JavaScript is responsible for four things only:

- shared runtime state and motion-aware scroll helpers
- active-section detection and sticky chrome sync
- hero-lens overview/detail behavior and layout
- isolated Swiper carousel bootstrapping

The implementation intentionally avoids canvas, a free-running graph simulation, or framework-specific runtime assumptions. The page uses DOM nodes, inline SVG edges, CSS transitions, `requestAnimationFrame`, and standard events for broad browser support.

## Scope

Relevant files:

- `static/js/00-runtime.js`
- `static/js/10-carousels.js`
- `static/js/20-hero-lens.js`
- `static/js/30-navigation.js`

Load order in `views/layout.templ` matters:

1. `00-runtime.js`
2. `10-carousels.js`
3. `20-hero-lens.js`
4. `30-navigation.js`

`30-navigation.js` is the effective bootstrap module. It initializes the hero lens, synchronizes the current section, and initializes carousels.

## Shared runtime

`static/js/00-runtime.js` creates `window.RevoDraft` and owns the cross-module primitives.

### Constants

- `MOBILE_NAV_SCROLL_DURATION: 140`
- `DESKTOP_RAIL_CONDENSE_SCROLL_Y: 12`
- `RAIL_NAV_SCROLL_DURATION: 160`
- `SECTION_JUMP_SCROLL_DURATION: 260`
- `MOBILE_BAR_CONDENSE_SCROLL_Y: 12`

### Mutable state

- `activeSectionId`
- `heroLensMode`
- `heroLensSelectedBranchId`
- `heroLensSectionBranchId`
- `heroLensPreviewBranchId`
- `heroLensLastTrigger`

### Shared helpers

- `clamp()`
- `lerp()`
- `easeOutCubic()`
- `stopScrollAnimation()`
- `animateAxisScroll()`
- `animateWindowScrollTo()`
- `reduceMotionQuery`

Rules:

- Every animated scroll first cancels any existing animation for the same target.
- Reduced-motion mode disables animated interpolation and jumps directly to the destination.
- Window scrolling and container scrolling are intentionally separate helpers.

## Navigation and scroll behavior

`static/js/30-navigation.js` owns active-section resolution, sticky chrome sync, and anchor scrolling.

### Source elements

The module reads:

- all `[data-link]` items
- all `[data-section]` sections
- desktop rail brand
- desktop rail status text
- mobile section labels
- `.mobile-bar`
- `.mobile-switch`
- `.rail-nav`
- `.brand`

The module also builds a `sectionMeta` map from section attributes:

- `data-section-index`
- `data-section-number`
- `data-section-title`
- `data-section-status`

### Viewport-following active-section rule

The active section does not switch when a section top merely crosses the viewport.
Instead, the algorithm uses a detection line inside the viewport and moves that line as the user progresses through the document.

Functions involved:

- `getDocumentProgress()`
- `getDetectionLineY()`
- `getCurrentSectionId()`

How it works:

1. `getDocumentProgress()` computes normalized page progress from `window.scrollY / maxScroll`.
2. `getDetectionLineY()` derives a vertical probe line inside the viewport.
3. Near the start of the document, the probe line stays higher.
4. Around mid-document, the probe line moves toward the viewport center.
5. Near the bottom of the document, the probe line moves lower.
6. `getCurrentSectionId()` chooses the section that currently contains that probe line.
7. If no section fully contains the line, the fallback is the last section whose top has crossed it.

This is the rule that should continue to follow the viewport. Do not replace it with a naive "section top reached" rule unless you also want less stable section switching.

Current detection-line inputs:

- `topLine`: clamped from sticky offset plus top breathing room
- `middleLine`: `viewportHeight * 0.5`
- `bottomLine`: `viewportHeight * 0.82`

Current interpolation:

- first half of the page: interpolate `topLine -> middleLine`
- second half of the page: interpolate `middleLine -> bottomLine`

### Sticky offsets

`getScrollOffset()` mirrors the sticky UI.

Rules:

- mobile/tablet (`max-width: 1120px`): use the current `.mobile-bar` height plus `28`
- desktop: use `112`

This value must stay aligned with the CSS sticky tokens and section `scroll-margin-top`.
If the sticky chrome changes height, update both CSS and JS.

### Mobile bar condensed state

`syncMobileBarState()` toggles `.mobile-bar.is-condensed` when both are true:

- viewport width is `<= 1120px`
- `window.scrollY > MOBILE_BAR_CONDENSE_SCROLL_Y`

Current threshold:

- `MOBILE_BAR_CONDENSE_SCROLL_Y = 12`

This is intentionally shallow so the roomy top state is visible on load but the condensed state activates almost immediately once the page starts moving.

### Rail and mobile nav follow behavior

Active-section updates do not just recolor nav items. The containers also follow the active item.

#### Mobile

`scrollMobileNavToActive()`:

- finds the active `.nav-item-mobile`
- computes a centered `scrollLeft` target inside `.mobile-switch`
- animates with `animateAxisScroll()`

This uses direct horizontal `scrollTo()` behavior instead of `scrollIntoView()` to avoid accidental page movement.

#### Desktop rail

`scrollRailToActive()`:

- bails out if `.rail-nav` does not overflow
- scrolls to top when the first item is active
- scrolls to bottom when the last item is active
- otherwise checks if the active link is already fully visible inside `.rail-nav`
- if not, scrolls only enough to reveal the nearest hidden edge

This is not a full recentering algorithm. It is a visibility-preserving follower.

### Rail chrome sync

Desktop rail chrome is now synchronized from page state, not from rail scroll.

`syncDesktopRailState()`:

- checks whether the viewport is in desktop layout
- condenses the brand when `window.scrollY` passes the desktop threshold
- also condenses the brand whenever the active section is no longer the first section
- expands the brand only when both are true:
  - the page is back near the top
  - the first section is active

The current desktop condense threshold lives in `00-runtime.js`:

- `DESKTOP_RAIL_CONDENSE_SCROLL_Y: 12`

This matches the mobile-bar philosophy:

- the roomy state is visible on load
- the condensed state activates almost immediately once the page moves
- the desktop brand uses a simple class toggle instead of a scroll-progress morph

### Section update flow

`updateActiveSection(id)` is the main synchronization point.

It updates:

- `Draft.state.activeSectionId`
- `.active` classes on all nav links
- desktop status section title
- desktop status text
- mobile section index/title
- condensed mobile inline index/title
- hero-lens branch sync via `Draft.heroLens.syncHeroLensBranchFromSection()`
- desktop rail brand condense state
- rail and mobile nav scroll position unless explicitly disabled

### Scroll scheduling

The module avoids doing full section work directly in the scroll event.

Flow:

- scroll/resize/hash-affecting events call `requestSyncSectionState()`
- a `ticking` guard ensures only one pending frame
- `window.requestAnimationFrame(syncSectionState)` performs the actual read/update pass

This keeps layout work batched to animation frames.

### Anchor scrolling

`scrollSectionIntoView(id)`:

- reads the section element
- resolves `scroll-margin-top` from computed style, with `getScrollOffset()` as fallback
- computes the absolute target position
- uses `animateWindowScrollTo()`

The behavior is consistent with reduced-motion mode because the runtime helper switches to an immediate scroll when motion reduction is enabled.

## Hero lens behavior

`static/js/20-hero-lens.js` owns the hero route web.

### Interaction model

The hero lens has two modes:

- `overview`
- `detail`

State fields involved:

- `heroLensMode`
- `heroLensSelectedBranchId`
- `heroLensSectionBranchId`
- `heroLensPreviewBranchId`
- `heroLensLastTrigger`

### Branch selection rules

`getHeroLensCurrentBranchId()` resolves the branch priority:

1. selected branch in detail mode
2. preview branch from hover/focus in overview mode
3. branch associated with the currently active page section

This means the lens can follow page scroll without fighting explicit detail mode.

### Overview mode

In overview mode:

- all primary branches are laid out in the right column
- child nodes are collapsed back to the hub position
- hover/focus previews a branch
- scroll-based section changes also highlight the matching branch

### Detail mode

Clicking a branch does not open a link.
It moves the lens into detail mode.

Effects:

- the selected branch becomes the active branch
- other branches become dimmed/hidden
- child nodes for the selected branch move into the right column
- the hub copy changes to the selected branch context
- the back control becomes focusable
- the detail CTA points to the matching page section anchor

Closing detail mode restores overview state and returns focus to the trigger branch when possible.

### Copy synchronization

`restoreHeroLensOverviewCopy()` resets the hub content to the original hero state.

`updateHeroLensDetailCopy(branchId)` rewrites:

- hub kicker
- hub title
- hub meta
- readout text
- detail CTA href/text

### Layout algorithm

The layout is deterministic. It is not physics-based.

Functions involved:

- `getHeroLensColumnLayout()`
- `updateHeroLensGraphHeight()`
- `getHeroLensRowPositions()`
- `setHeroLensNodePosition()`
- `getHeroLensAnchorPoint()`
- `layoutHeroLensChildren()`
- `layoutHeroLens()`

Current model:

- one hub column on the left
- one branch/child column on the right
- rows distributed vertically between top and bottom insets
- graph height computed from node count, estimated node height, and row gap

Important current positions:

- hub center near `23.5%`
- overview branches near `76.5%` desktop and `75.5%` mobile
- detail children near `80.5%` desktop and `79.5%` mobile

Height handling:

- `updateHeroLensGraphHeight()` estimates node heights from rendered DOM height
- if DOM height is not available yet, it falls back to fixed estimates
- graph height is then raised to fit either the hub or the current stack

Why this approach exists:

- it fits small containers better than the earlier radial graph
- it is easier to tune with CSS
- it is easier to keep stable across mobile and desktop
- it avoids collision-repair complexity and canvas-specific accessibility problems

### Edge synchronization

The edges are SVG lines and circles, but node positions are driven by DOM layout state.

Flow:

1. compute node positions in percentages
2. store them in CSS variables and data attributes
3. measure node width against the current graph width
4. derive left/right anchor points from node center plus half width
5. update SVG line endpoints and node circles

This is why CSS and JS are both involved:

- CSS renders the actual node surfaces and transitions
- JS computes node coordinates and SVG anchor points

### Event flow

`initHeroLens()` sets up:

- branch hover preview on `mouseenter`
- branch selection on `click`
- preview clearing on `mouseleave`
- keyboard preview sync on `focusin` and `focusout`
- escape-to-close in detail mode
- back-button closing
- detail CTA anchor navigation through `Draft.navigation`
- relayout on `resize`

The module exposes:

- `initHeroLens()`
- `syncHeroLensBranchFromSection()`

## Carousel isolation

`static/js/10-carousels.js` initializes Swiper independently from navigation and hero-lens state.

Rules:

- if `Swiper` is missing, the module returns quietly
- each `[data-cards-carousel]` is initialized independently
- errors are caught per carousel
- navigation and scrollbar wiring are optional per section
- reduced motion changes the transition speed to `0`

This isolation is deliberate. A carousel failure should not break section tracking or hero-lens behavior.

## Bootstrap order

The current startup path is:

1. `00-runtime.js` defines state, constants, and helpers
2. `10-carousels.js` registers `Draft.initCardCarousels`
3. `20-hero-lens.js` registers `Draft.heroLens`
4. `30-navigation.js` registers `Draft.navigation`
5. `30-navigation.js` then:
   - initializes the hero lens
   - synchronizes the active section once
   - initializes carousels

This order matters because navigation calls into hero-lens sync, and the hero-lens detail CTA calls back into navigation.

## Design consistency rules carried into JS

The JavaScript behavior is not independent from the design decisions made earlier in the draft.

The implementation intentionally preserves these constraints:

- one shared section state across rail, mobile bar, status text, and hero lens
- the mobile bar should read as the same component in roomy and condensed form, not as two separate widgets
- the hero lens should explain RevoTale structure, not act as decoration
- desktop and mobile should use the same hero-lens interaction model instead of a legacy mobile fallback
- broad browser support is preferred over newer APIs or visual tricks that complicate accessibility
- CSS should own presentation; JavaScript should own state, measurement, and deterministic placement

## Change checklist

When changing sticky layout or section detection:

- update CSS sticky tokens
- update `getScrollOffset()`
- verify `scroll-margin-top`
- retune `topLine`, `middleLine`, and `bottomLine` only if the viewport-following rule still feels stable

When changing hero-lens geometry:

- update `getHeroLensColumnLayout()` first
- then verify `updateHeroLensGraphHeight()` fallback values
- then verify CSS widths and paddings in `static/css/20-hero.css`
- do not reintroduce a separate mobile-only hero interaction unless the product direction changes

When changing boot order:

- keep `00-runtime.js` first
- ensure `Draft.heroLens` exists before navigation tries to sync it
- keep carousels isolated from the active-section system
