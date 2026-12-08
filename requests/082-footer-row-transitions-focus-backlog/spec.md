> Change note 2026-12-08: item G (G-OP28, AC-23 to AC-30) added; bundle is now 7 items, semver still minor.

# Spec 082: lc-footer links in one row, no transitions on load, header tab order on two rows, hero band focus rings, backlog

- **Status:** ready
- **Type:** extension of `lc-footer`, `lc-header`, `lc-button`/`lc-hero` (focus rings), global transition behaviour; docs and a test tool for the backlog
- **Affected:** `lib/footer`, `lib/header`, `lib/button`, `lib/hero`, every component with a `transition` (chip, button, input, link button: found by the designer), `tools/agents/` (WebKit check), the stories of modal and confirm-dialog (read only), CHANGELOG, README row
- **Semver impact:** minor (3.59.0): new optional inputs and CSS only, defaults unchanged. Exception to watch: item C may change focus order (see AC-12); if the designer can only fix it by changing the default DOM order at 1024 px and up, that is a behaviour change: record it, keep it minor only if the visual order and the focus order agree at every width (the focus order then gets *more* correct).

Bundle of 6 items. Backlog rows 054-n2 and 080-n1 are folded in here and deleted from `requests/BACKLOG.md`.

## Need

| Item | Requester | Problem |
|---|---|---|
| A footer row | life-os (kit-gap-footer-row), go-live 2026-12-10, needed by 2026-12-09 evening | `compact` drops `sections`; without it each section is a column with heading and stacked 44 px links. One section of four links on 1600 px is a narrow tall column at the left edge. Wanted: the links in one row with the © line, no heading. |
| B transitions on load | life-os one-pager (kit 3.56.0) | After load, transitions run from browser defaults to styled values in `lc-hero` bands: colour on `lc-chip--quiet` (14), about 15 properties on `.input-container.input-lg`, primary button, inline link button. 36 transitions at 360 px DE; e2e cannot read a settled page. |
| C header tab order | life-os (UX review 2026-12-08) | `lc-header` with `navItems` below 1024 px: nav is visually row 2 (`order: 1`, basis 100%), the end slot is beside the logo in row 1, but DOM/tab order is logo, nav, end. Focus jumps row 1, row 2, row 1 (WCAG 2.4.3). |
| D hero rings | owner (080-s1..s3) | On a dark `lc-hero` band the ring is chosen per variant, not per surface: non-primary variants keep 1.05–2.03:1 (s1); primary in `[hero-media]` directly on the band keeps 1.05–2.03:1 (s2); primary on a white card in hero body or footer gets a white ring on white, 1:1 (s3, new in 3.58.1). Details: `080-hero-primary-focus-ring/release.md`. |
| E 080-n1 | owner (backlog) | Contrast values are quoted rounded in 080 design §5 and floored elsewhere. |
| F 054-n2 | owner (backlog) | Focus return (3.34) and initial focus (074) stories of modal and confirm-dialog were never checked in WebKit. |

## What the kit has today

- Footer: `compact`, `sections`, `navAriaLabel`, `variant`, `headingLevel`, `showBorder`, `.footer__links` (column flex), `.footer__bottom` with the © line. Padding follows `--lc-density-padding-lg`. Nothing shows a link list as a row.
- Header: DOM order brand, nav, `[slot=middle]`, spacer, end group (comment in the template: "focus order stays brand → nav → end"). Nav `order: 1` below 1024 px.
- Transitions are declared per component SCSS (`button`, `chip`, footer link, …); no global guard against the first style application.
- Hero: 3.58.1 sets the primary ring per variant on the band (spec/design of 080).
- WebKit 2370 is in `~/Library/Caches/ms-playwright`; `tools/agents/story-shots.mjs` drives Chromium headless shell via `npx -y playwright@1.64.0`; no repo script drives WebKit.

## Scope

- In: A–F above, stories for every new input/variant, changelog, README/component lists where an input is listed.
- Not in: a new footer component; changing the footer's default look; new tokens beyond hooks the designer needs; a runtime dependency; changing hover/focus/state transitions after load (they stay).

## Acceptance criteria

### A. Footer row (life-os kit-gap-footer-row)

| ID | Criterion | Verified by |
|---|---|---|
| AC-1 | A documented, optional way (designer picks: e.g. `layout="row"` or `compact` keeping one section; no break to `compact`) shows one section's links as a row with a gap, wrapping when there is no room; no visible section heading; `<nav>` keeps `navAriaLabel` and is the only landmark added | unit test + story |
| AC-2 | The © line sits in the same row, at the end, from 768 px; below the links on narrower screens | story at 360, 768, 1280, 1600 px, measured `getBoundingClientRect` |
| AC-3 | Four links (DE labels Impressum, Datenschutz, Kontakt, LinkedIn with `external`) at 360 px: at most two rows; at 1280 and 1600 px one row; footer height <= 120 px from 768 px | story measurement |
| AC-4 | Link targets >= 44 px high, visible `:focus-visible` ring >= 3:1 on `default`, `primary`, `dark` variants, `rel`/`external` hint and icon as today, `current` still marked | measurement + contrast values from the story |
| AC-5 | Footer's left edge equals the inline padding `--lc-density-padding-lg`: with the hook set to a value, the first link/© text starts at exactly that offset (life-os aligns with the header logo) | story with the hook changed, measured |
| AC-6 | Without the new input every existing footer story renders pixel-identical (hash compare) and every existing footer spec passes unchanged | `--compare`, jest |
| AC-7 | Row layout is in the prerendered HTML (no JS needed); 200 % text and DE do not scroll sideways at 360 px | compat prerender check (`EXPECT_IN_HTML` gets the row class), story with large text |

### B. No transitions on load (life-os, one-pager)

| ID | Criterion | Verified by |
|---|---|---|
| AC-8 | On a page with `lc-hero`, 14 `lc-chip--quiet`, `lc-input size="lg"`, a primary button and an inline link button (the repro of the request), no CSS transition starts during load and the first paint: `document.getAnimations()` filtered to `CSSTransition` is empty once `load` and Angular stability are reached, at 360 px DE and 1280 px, light and dark | story or tool script with the measured count (before: 36 at 360 DE, from life-os) |
| AC-9 | Hover, focus, press and state transitions after the first paint are unchanged (same durations, properties); a unit/story check shows a hover still transitions | story measurement |
| AC-10 | Solution works in prerendered + hydrated pages and without JavaScript (no transition can start then either); `prefers-reduced-motion` and `forced-colors` unchanged | prerender check, existing reduced-motion specs |
| AC-11 | No consumer change is needed (no class to add, no API); if the designer adds a hook or global class it is documented in the docs mdx and the changelog | review |

### C. Header tab order (life-os, UX review)

| ID | Criterion | Verified by |
|---|---|---|
| AC-12 | With `navItems` and an `[slot=end]` link and CTA, at 360, 640, 768, 1023 and 1280 px, the tab order follows the visual order (row by row, left to right): at the two-row widths logo, end slot, nav links; at one row the visual order | Playwright/story test comparing `getBoundingClientRect` top/left of each tabbable in tab order, or a documented consumer recipe if the designer shows the kit cannot do it (then a story and mdx section, and AC-12 is met by the recipe being measured the same way) |
| AC-13 | Screen-reader order (DOM) matches focus order; `[slot=middle]` stays after the nav in focus order as in 3.45; `aria-label`s unchanged | header specs (middle-slot, phone-end-slot) pass; changing an existing assertion needs a stated reason in design.md |
| AC-14 | Headers without `navItems` and the app-shell variants render and tab exactly as before | existing header specs + hash compare of their stories |

### D. Hero band focus rings (080-s1, s2, s3)

| ID | Criterion | Verified by |
|---|---|---|
| AC-15 | On a dark `lc-hero` band (every `color`), every button variant (primary, secondary, outline, ghost, danger, warning, info, link, inverse) shows a focus ring >= 3:1 against the band and, where it has a fill, against the fill | computed contrast per variant in a story, measured values quoted floored |
| AC-16 | A button directly on the band inside `[hero-media]` meets AC-15 | story + measurement |
| AC-17 | A button on a light surface (white card) in hero body or footer has a ring >= 3:1 against that surface (no white on white); the ring follows the surface the button sits on | story + measurement, light and dark |
| AC-18 | Buttons outside `lc-hero` and the 3.58.1 primary-on-band result keep their rings (same hash/values); the 080 stories still pass | existing 080 specs unchanged |
| AC-19 | Works at 360 px and 1280 px, in `forced-colors` (system focus colour), and in prerendered HTML | story + compat check |

### E and F. Backlog

| ID | Criterion | Verified by |
|---|---|---|
| AC-20 (080-n1) | The floored contrast values (5.20, 13.17, 14.67, 7.55, 8.86) are the only form in `requests/080-hero-primary-focus-ring/design.md`, the button/hero stories and the changelog; minimums unchanged | grep of the five rounded values (5.21, 13.18, 14.68, 7.56, 8.87) returns nothing |
| AC-21 (054-n2) | The Focus return (3.34) stories and the initial-focus stories (074) of `lc-modal` and `lc-confirm-dialog` run in **WebKit**: after close `document.activeElement` is the trigger's `<button>`; initial focus lands where the story says. The result (pass/fail per story, WebKit version) is written to `build.md`. A failure is a bug to fix in this version or, if it is large, a queued `must-fix` | script run, output in build.md |
| AC-22 | The check is repeatable: a script in `tools/agents/` (like `story-shots.mjs`, Playwright through `npx -y playwright@1.64.0`, `webkit` browser from the Playwright cache; no change to `package.json` dependencies) is documented in CLAUDE.md-independent comments in the script header and in `build.md` | script exists, `npm run test:tools` still green |

### G. Disclosure without JavaScript (life-os G-OP28, website FAQ, go-live 2026-12-10)

Need: the prerendered website ships no `<script>`; `lc-accordion` / `lc-accordion-group` toggle through Angular handlers (`<button [attr.aria-expanded]>`), so six FAQ answers could never open. Kit check: no `<details>` anywhere in `libs/angular-ui-kit/src/lib`; `lc-accordion` has `title`, `headingLevel` (default 3), `variant`, `size`, `chevronPosition`, but its toggle needs JS. Nothing to reuse as is: new component (new folder = entry point stub, `index.ts`, line in `src/index.ts`) or a no-JS mode of `lc-accordion` (designer decides; recommendation: new `lc-disclosure`, because `lc-accordion` renders a button and must stay unchanged). Items to deliver: a disclosure (item) and an optional group style (dividers like `lc-accordion-group`).

| ID | Criterion | Verified by |
|---|---|---|
| AC-23 | Renders native `<details>` / `<summary>`; no Angular event handler, no `aria-expanded`, no `aria-controls` is needed to open and close. In the prerendered HTML, `javaScriptEnabled: false`: click, Enter and Space on the summary open and close it | story/Playwright with JS off + string check in prerendered HTML |
| AC-24 | Question text is the summary's content; a heading level (default 3, 1-6) is set by an input and the heading sits inside the summary (or equivalent that gives the question as accessible name); no invalid nesting, no duplicated name | unit test + axe clean |
| AC-25 | Optional `open` input sets the initial state (`<details open>` in prerendered HTML); default closed. Answer is projected content (text, links, line breaks) | unit test + prerender string |
| AC-26 | Chevron turns with `[open]` through CSS only; transition disabled with `prefers-reduced-motion`; no transition runs on load (AC-8 applies) | story + computed style |
| AC-27 | Summary target at least 44 px high and full width; `:focus-visible` kit focus ring (3:1 on its surface); marker of the browser hidden consistently; works in `forced-colors` | `--measure` at 360 px and 1280 px, forced-colors story |
| AC-28 | Group style: several items with dividers, same look as `lc-accordion-group` (tokens for border, spacing, type); a group of six renders without JS; items stay independent (no JS exclusivity) | story at 360, 1024, 1280 px |
| AC-29 | 360 px: no horizontal scroll; long German words wrap (story with a long DE question and answer); EN and DE verified; light and dark contrast of summary, answer text and chevron computed (4.5:1 text, 3:1 chevron) | story shots, contrast values in build.md |
| AC-30 | `lc-accordion`, `lc-accordion-group` and all their specs unchanged; the new API is optional; MCP manifest lists the new inputs with JSDoc `@default`; README rows and CHANGELOG entry name G-OP28 | accordion specs green, `npm run test:tools`, grep |

Assumption: no `name` attribute (exclusive group) in this version; it needs no JS in modern browsers but is not asked for, so left out (designer may add it as optional).
Assumption: built-in text is only the chevron (decorative, `aria-hidden`), so no `locale` input is needed.
Assumption: semver stays minor (3.59.0): new optional API. Strict CSP: no inline style or script. Timing: life-os switches after the release; if 3.59.0 is not out by 2026-12-09 evening, it ships the FAQ with all answers open (their fallback). Order: A and D first, then G.

Always covered unless not applicable: 360 px and desktop widths · light and dark · keyboard and screen reader · EN and DE lengths · prerendered HTML · unchanged defaults. All six items are visual or behavioural; AC-6, AC-14, AC-18 guard the defaults.

## Constraints

- Peer range `^21.0.0 || ^22.0.0` unchanged, no new runtime dependency, no API break. Tokens, not raw colours; BEM; any new public hook is `--lc-<component>-<property>` with a documented default.
- Compat matrix on Angular 21 and 22 must stay green.
- Timing: item A (and D, already needed by life-os 2026-12-09 evening) is the critical path; if the bundle is late, life-os ships the column footer. Designer and developer should do A first.

## Assumptions

- Assumption: F is closed by running the real WebKit now, not by a manual check. WebKit 2370 is in the Playwright cache, and `npx -y playwright@1.64.0` is already how `story-shots.mjs` gets Playwright. A script is not a dependency, so the owner is not needed. If `webkit` is missing at run time, the interactive session approves `npx -y playwright@1.64.0 install webkit`.
- Assumption: the API for A is the designer's choice (an input like `layout`, or a `compact` that keeps a single section); the AC fixes only behaviour, so both are valid. Recommendation: a new optional input, so `compact` keeps its meaning.
- Assumption: the root of B (why transitions run on load) is found by the designer/developer with a trace; AC-8 is outcome-based. Candidates: styles that apply after first paint (hydration, late class, lazy chunk). `@starting-style` alone does not stop a transition that starts after styles change.
- Assumption: for C the minimal result is a tab order equal to the visual order at every width; a CSS-only `order` change cannot change tab order, so the DOM order or a documented consumer recipe is needed. Existing 3.45 middle-slot behaviour is kept.
- Assumption: D has one root (ring chosen per surface); a surface-aware ring (the ring colour follows the nearest surface) is the likely fix, left to design.
- Assumption: life-os runs on the 3.56 kit and takes 3.59.0 as a normal upgrade; none of A–D breaks a known consumer configuration (strict CSP: no inline styles or scripts may be added for B).

## Open questions

None. Nothing needs the owner (no major, no runtime dependency).
