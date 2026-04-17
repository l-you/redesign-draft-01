# Navigation Behavior

This draft uses one shared active-section system for:

- the desktop rail
- the mobile sticky section switcher
- the status text in the rail
- the current section label in the mobile bar

The goal is to keep section state readable while scrolling, without using a naive "top of section reached" rule.

## Active Section Detection

The active section is resolved in `static/js/30-navigation.js`.

Key functions:

- `getDocumentProgress()`
- `getDetectionLineY()`
- `getCurrentSectionId()`
- `updateActiveSection()`

The detection rule uses a moving line inside the viewport:

- near the top of the document, the line sits higher on the screen
- around the middle of the document, the line moves toward the center
- near the bottom of the document, the line moves lower in the viewport

This avoids two common problems:

- sections switching too early when the user is near the top
- the last sections feeling "late" to activate near the end of the page

The active section is the section whose bounds currently contain that line. If no section fully contains it, the fallback is the last section whose top has crossed the line.

## Desktop Rail Behavior

Desktop navigation lives in the left rail:

- wrapper: `.rail`
- layout shell: `.rail-sticky`
- scrollable section list: `.rail-nav`
- top brand card: `.brand`
- bottom status panel: `.rail-status`
- active items: `.rail-link.active`

The rail itself stays sticky while the page scrolls, but the desktop rail chrome does not scroll internally anymore.

- the brand card stays in the top row of the rail
- the section list owns the only internal desktop rail scroll
- the status block stays in the bottom row of the rail
- the rail shell itself does not become a scroll container
- the brand card and status block keep their intrinsic content height and do not yield that space to the nav list

On taller desktop viewports, the nav card does not stretch just to fill empty vertical space.
It keeps its content height, `STATUS READOUT` sits directly below it, and any remaining space below that reads as the page background instead of a stretched card surface.

On cramped desktop heights, the nav list is still the only compressible rail zone.
It can shrink only until its own panel would fall below `66px`; after that, the nav card hides completely instead of crushing the brand card, status block, or the nav rows themselves.

That keeps the structure deterministic:

- top: brand
- middle: nav list
- bottom: status readout

The desktop status readout now shows the current section status sentence.

The brand collapse is now driven by page state, not rail scroll:

- if the main page is scrolled down past the shallow desktop threshold, the brand condenses
- if the active section is no longer the first section, the brand condenses
- it expands again only when the page is back near the top and the first section is active

That means the brand reacts correctly to both:

- ordinary page scrolling
- section changes triggered by clicking rail links

When the active section changes, `scrollRailToActive()` keeps the matching `.rail-link` visible inside the independently scrolling `.rail-nav` list.

On low-height desktop screens, the rail switches into a compact mode in CSS:

- the brand block shrinks first
- link rows tighten slightly
- the status block compresses
- on very short heights, type and spacing tighten before the section list is sacrificed

The rule is intentionally simple:

- if the first section is active, the rail scrolls to the top
- if the last section is active, the rail scrolls to the bottom
- if the active link is already fully visible, the rail does not move
- otherwise, the nav list uses a nearest-edge scroll to reveal the active link

That behavior is intentionally separate from page scroll. The page scroll chooses the active section and the brand collapse state; the nav list only follows to keep the active item visible.

## Mobile Behavior

Mobile navigation uses the sticky top bar:

- wrapper: `.mobile-bar`
- nav scroller: `.mobile-switch`
- active items: `.mobile-link.active`

When the active section changes, `scrollMobileNavToActive()` scrolls the horizontal mobile nav so the active chip stays visible.

This uses horizontal `scrollTo()` on the nav container rather than `scrollIntoView()`, because `scrollIntoView()` can accidentally move the page vertically.

## Sticky Offsets

Sections use `scroll-margin-top` so anchor navigation lands below the sticky UI.

CSS tokens in `static/css/00-base.css`:

- `--desktop-sticky-offset`
- `--mobile-sticky-offset`
- `--sticky-gap`

JS also uses `getScrollOffset()` to align the detection line with the current sticky chrome.

If the sticky UI height changes, update both:

- the CSS sticky offset tokens
- the JS offset logic in `getScrollOffset()`

## Carousel Isolation

Board carousels use Swiper, but the active-section system is intentionally independent from carousel state.

`initCardCarousels()` lives in `static/js/10-carousels.js` and runs separately from section detection, so a Swiper error does not prevent the section-tracking logic from running.

That separation is important because the rail, mobile bar, and status text should still work even if a carousel breaks.

## Tuning Notes

If the active section feels too eager or too late, adjust these values in `getDetectionLineY()`:

- `topLine`
- `middleLine`
- `bottomLine`

If the rail recenters too aggressively or not enough, adjust `scrollRailToActive()`:

- the target centering calculation
- the smooth-scroll behavior

If anchor jumps land under sticky chrome, adjust:

- `scroll-margin-top` on `[data-section]`
- `getScrollOffset()`

## Intent

This system is designed so the active section feels stable, visible, and consistent across:

- manual scroll
- anchor navigation
- desktop sticky rail
- mobile sticky section bar
