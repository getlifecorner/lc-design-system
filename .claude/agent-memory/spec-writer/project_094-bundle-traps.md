---
name: project-094-bundle-traps
description: 094 (27 backlog rows of 4.2 + FI-18): n27 selection finding, compatible-solution pattern for "needs a decision" rows, package split, premises fixed by grep
metadata:
  type: project
---

Read 2026-12-28 against 4.2.0 (tag `v4.2.0` = `dd64ea03`); re-check with grep before relying on them.

- **n27 (selected text on dark) looked at in a visible Chrome 159 window** (Playwright `channel: 'chrome'`, `headless: false`, throwaway profile; scripts `tmp/094/n27-selection.mjs`, `n27-system-colours.mjs`): it shows, 1.32:1 in a kit field, 1.43:1 bare page. Cause: Chrome paints the system highlight colour (the owner's Mac has Graphite, `AppleHighlightColor` 0.847 0.847 0.863) under the page's light text. CSS `Highlight`/`HighlightText` are a fixed blue/black in Chrome (do not follow the system) and give 9.8:1 in dark. Trap: an unset `var()` in `::selection` makes it transparent.
- **Pattern for "waits for a major / needs a decision" rows:** an optional input that is off by default (n7 combobox select-like behaviour, n5 pipeline fit-to-place), or a rule keyed to a measured collision instead of a width (n4 stacked bar), or a design row that may close only with a measured reason (n14, n15, n16, n1).
- **Corrected by grep:** the demo's combobox already has `showArrow`; `hitArea="touch"` is already on the list row action (the 33 px is the visual box); the assignment's pool search is its own `<input type="search">`, not `lc-search-input`; field lists of select/datepicker use `cdkConnectedOverlay`, only combobox has `document:click`; none of them is on `OverlayStackService` (cause of n10).
- **Story ids carry a category prefix** (`data-display-list--…`, `components-pipeline--…`, `charts-gauge--…`, `form-combobox--…`, `navigation-stepper--…`, `layout-hero--…`).
- **AC-6 baseline for the next bundle:** `tmp/story-shots/093/final` (7,084 shots, 360/1280, light/dark).
- **Packages used:** WP1 foundation+print (styles, hero, avatar, badge, button, icon-tile, progress-bar, gantt), WP2 lists/charts/records (+ pipeline, calendar print parts), WP3 fields, WP4 frame/overlays. Shared only: `styles/hyphenation.spec.ts`, `touch-targets.spec.ts` (own describe), `badge.component.scss` (WP1 owns).
- 093's `review-wp6.md` *Not for this version* held two nits that never reached `BACKLOG.md` (`/costs` 539.800 € 9 px, row Bau 7 px): not folded, only noted.

Related: [[project-093-bundle-traps]]
