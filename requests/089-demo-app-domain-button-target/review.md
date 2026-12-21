# Review 089: Demo app, docs on lifecorner.de, button hit area, 087 follow-ups

## Round 1 — 2026-12-21, commit 70fd6f9 (`libs tools apps` equal to the gates commit 366c5eb)

Logs and shots: `tmp/story-shots/089/r1*` (compare runs `r1-{button,pipeline,chat}.log`; measures `r1-{hit,pipe,chat,demo-t,demo-room,contrast,proto,kbd}.js|log`; demo `r1-demo/`, `r1-de/`). 10 shots opened. "Build" = taken from `build.md`, not run again. Baselines for round 2: `tmp/story-shots/089/baseline-r2/` (all 1,460 stories, 360 light `--full`) and `baseline-r2c/` (calendar, choice-prompt, stat-trend: 360/1024/1280, light and dark, `--full`).

| AC | Result | Evidence |
|---|---|---|
| 1, 2 | pass | Min label gap at 360/320: All Statuses 32/24 (was 2.0), Horizontal 32.1/24.1, Compact 35.7/27.7, Long Labels DE 20.2/21.1 (wraps inside its columns). Progress, Progress DE 16/16 identical at 360–1280 L/D; the 32 diffs are the 4 relabelled stories of design §8 |
| 3 | pass | `sh` at 360/1280: Default 597/454 (was 581/438), Streaming 697/535, Message Status 443/382, Stop Active DE 386 at 360, 1280 not overflowing, geometry unchanged |
| 4 | pass | 35 of 116 chat shots identical; 81 differ: the 29 overflowing pairs (58) and 12 non-overflowing pairs, of which 10 keep their geometry with `min-height: 0` restored (timestamps). *Character Count From DE*, *Character Limit DE* at 360 go 205 → 213: their last turn sat 8 px inside the end padding, the case the fix is for (finding 9) |
| 5 | pass | Only `min-height` changed; ring, tab stop and stacking rules untouched |
| 6, 11, 15 | pass | API as §2 (names, type, default, JSDoc word for word, argTypes with description and default); specs and compat: build |
| 7, 9 | pass | 360: `::before` 44 high on xs/sm/md, 44 × 44 icon-only; sm reach 5/4, md 1.75/0.75 (0.25 px probe, bias as §3.1); later sibling wins overlaps |
| 8, 12 | pass | Rects identical with and without the class at 360/1024/1280 (17 buttons); 212/212 button shots identical |
| 10 | pass | 1024/1280: no `::before`, reach ≤ 0.75 |
| 13, 14 | pass | Chat footer: both actions 44 high at 360, none at 1280; axe 0 on all 4 new stories × 3 widths × 2 themes; no new tab stop |
| 16–22, 24 | open | Synth test 12/12 (build); `curl` after the deploy (release step) |
| 23 | pass | Old host left in CHANGELOG, the guard spec, redirect + infra test, release-manager curl lines, `settings.json`, CLAUDE.md line 3 (describes the redirect), `cdk-outputs.json` (deploy output), spec-writer memory |
| 25, 26, 28, 29, 32, 36, 39–43 | pass | Build (guard 121/124, pack 454, size, agent files, templates) |
| 27 | pass | 7 routes: one `h1`, one `main`, own `<title>` (EN and DE) |
| 30 | **fail** | No horizontal scroll at 360/1280 EN and 360 DE. Targets below 44 px at 360 in 16 kit components: findings 2 |
| 31 | **fail** | axe colour contrast: `/overview` (lc-calendar) in both themes at 360 and 1280, project detail light (choice-prompt toggle). Other 5 routes 0: finding 1 |
| 33 | pass | Skip link is the first tab stop, visible on focus (0,0, 147 × 44); skip and every route change focus `main#main`; confirm dialog takes focus and Escape returns it to "Leave workspace"; chat has two polite live regions, composer in the tab order. `main` gets the UA ring after programmatic focus: G-2 |
| 34 | pass | DE at 360: `lang="de"`, German titles and h1s, scroll width 360 on 7 routes |
| 35 | **fail** | 0 foreign requests, 0 failed, 0 console errors (7 routes, EN and DE); but 7 glyphs come from `/demo/tabler-icons/`: G-1 |
| 37, 38 | pass | This round's `--demo` runs; Demo lines in 3 agent files and 2 templates |

### Deviations of build.md

| # | Decision | Reason |
|---|---|---|
| 1 nav below the header | accepted, design §3.4 corrected | `navPlacement="full-height"` needs the header's `showLogo` off, which leaves phones without a brand. Known limit (no header logo that hides from 1024): finding 11 |
| 2 search icon-only | accepted | Name "Search (Ctrl K)" and tooltip; no visible label to mismatch |
| 3 fetched glyphs | not as a workaround | Fixed in the kit by G-1; the demo then drops `LC_ICON_BASE_PATH` and its asset glob |
| 4 caption, budget, scatter | accepted | Caption stays for AT (`lc-table__caption--hidden`); a compact KPI is fine; `lc-scatter-plot` is fixed-size by design ("not fluid"): finding 11 |
| 5 hit area at 200 % text | my design error | §2 used the rem token, §4 promised no extension at 200 %. Use 44 CSS px (F-1), as alert (054) and select (057) do; §2 corrected |
| 6–8 | fix in 3.64 (owner 00:04) | Kit fixes below |

### Kit fixes for 3.64

Rules for every item: **HL** (hit layer) = below 1024 px (`@media (max-width: 1023.98px)`) `position: relative` and `::before { content: ''; position: absolute; inset-block: min(0px, calc((100% - 44px) / 2)); inset-inline: min(0px, calc((100% - 44px) / 2)); }`, paints nothing; never on an element with `overflow: hidden` (it clips its own `::before`). **Pass rule (AC-30):** the hit box (border box or HL, inside clipping ancestors) is ≥ 44 × 44 at 360; neighbours may share `44 − (size + gap)` (AC-9, later wins). Prototypes on the demo: `r1-proto.js`, `r1-proto2.js` (CSS injected, results quoted; T-9 beyond input/select/datepicker, T-11, G-1 and G-2 are not prototyped).

| # | Where | Fix | Expected (360 unless noted) |
|---|---|---|---|
| F-1 | `button.component.scss` | HL with `44px` instead of `var(--size-min-touch-*, 2.75rem)` | 100 %: as now (212 identical, `r1-hit` values); 200 % text: sm `::before` = button, no extension |
| C-1 | calendar `--other` cells | drop `opacity: 0.4`; cell `background: var(--color-surface-2)`, hover `--color-surface-hover`; its day number `color: var(--color-text-tertiary)` | number 1.93 → 5.58 L, 2.87 → 5.56 D; hover 5.30 L / 5.99 D |
| C-2 | calendar `__event-dot--*`, `__time-event--*` | background `--color-<v>-subtle`, text `--color-on-<v>-subtle` (primary, success, warning, error, info); secondary `--color-secondary-100` + `--color-secondary-700` (both flip in dark); decorative `box-shadow: inset 3px 0 0 <the variant's current fill>` | min over surface, surface-2, today tint 6/12 %: L 8.49 / 6.26 / 4.85 / 5.52 / 10.98 / 9.08, D 6.35 / 8.68 / 5.17 / 4.61 / 7.21 / 7.55 (primary, secondary, success, warning, error, info). Was L 4.37 / 3.12 / 2.72 / 2.26 / 8.39 / 6.17, D 1.89 / 1.77 / 1.50 / 1.44 / 1.99 / 1.62 |
| C-3 | calendar `.active` view button, today's day number | `--color-primary-fill` + `--color-on-primary` | 6.21 L / 6.21 D (was 4.37 / 1.89) |
| C-4 | calendar `__time-col-header--today` | `color: var(--color-on-primary-subtle)` | 8.13 L / 6.69 D (was 3.89 L) |
| C-5 | choice-prompt `__custom-toggle` | `color: var(--color-link)`, hover `--color-link-hover`; ring unchanged | 6.21 L / 10.81 D on surface, 5.94 / 8.97 on surface-2 (was 4.37 L) |
| T-1 | header | `hitArea="touch"` on the theme toggle and the hamburger | 30 → 44 × 44 |
| T-2 | next-step-card | `hitArea="touch"` on its 4 `lc-button`s | 35.5 → 44 high |
| T-3 | split-button | face `hitArea="touch"`; caret class `btn-hit-touch`; below 1024 sm caret `min-inline-size: 44px` | caret 36 → 44 × 44; face 44 high; no overlap face/caret (proto: both pass) |
| T-4 | pagination | md: HL; sm: below 1024 `min-inline-size` and `block-size` 2.25rem plus HL | 36 → 44 × 44 (gap 4 at 360: 4 shared) |
| T-5 | breadcrumbs `__link` | below 1024 `padding-block: max(var(--spacing-1), calc((44px - 1lh) / 2))` and `margin-block` its negative (keeps `overflow: hidden` for the ellipsis; layout unchanged) | 22 → 44 high (proto: pass, row 18 → 18) |
| T-6 | choice-prompt | below 1024 `min-block-size: 44px` on options (`justify-content: center`), custom toggle and secondary (`inline-flex`, centred), custom input; `hitArea="touch"` on the submit | 25.4 / 18 → 44 (proto: 44) |
| T-7 | calendar | `grid-template-columns: repeat(7, minmax(0, 1fr))` (weekdays, week rows, all widths); header `flex-wrap: wrap; gap: var(--spacing-4) var(--spacing-2)`; nav `flex-shrink: 0`; view toggle `overflow: visible` with radii on its first/last button; HL on nav, today, view buttons. The day cell is the day's target; chips `min-block-size: 24px` (E-1) | columns 33…140.5 → 7 × 44.3; header wraps (73 → 94.5 high), so nav no longer shrinks (25.2 → 32) and the toggle's last button is no longer clipped (EN 1.2 px, DE past the viewport); nav, today, view hit 44; cell 44.3 × 88 |
| T-8 | date-range-picker `__trigger` | HL | 38 → 44 high |
| T-9 | md fields | below 1024 in both theme token mixins `--size-interactive-md-height: 2.75rem; --size-interactive-md-padding: 0.625rem 1rem` (input incl. email/password, select, datepicker, table pagination); number-input control and steppers, colour native and hex input on that token; combobox md input `block-size: 2.125rem`; tag-input container `min-block-size` on the token; search-input md frame 44 (padding-block 0.5625rem) and a tap on its frame outside × focuses the field. xs, sm, lg unchanged | 40/42/35 → 44 (proto: input, select, datepicker 44) |
| T-10 | select × (md) | below 1024 md takes the lg rules: right margin `max(-0.125rem, (44px - 1.5rem) / 2 - 0.25rem)`, `::before` 44 × 44, lg padding-right formula | 24 → 44 × 44 (proto: pass); with the padding formula the text ends 4 px before the × box, chevron uncovered |
| T-11 | chat composer | a tap on `.lc-chat__composer` outside actions and attachments focuses the textarea | 268 × 32 → the composer box (≥ 44) |
| T-12 | rating (not readonly or disabled) | below 1024 stars `min-inline-size` and `min-block-size: 44px`, stars gap 0 | 28 → 44 × 44 (proto: none left) |
| T-13 | colour swatches | below 1024 box 44 × 44 (`padding: 10px; background-clip: content-box`, gap 0); colour and selected mark stay on the inner 24 px | 24 → 44 × 44 (proto: pass) |
| T-14 | checkbox, radio | below 1024 the label row `min-block-size: 44px`, centred | 26 → 44 (proto: pass) |
| T-15 | switch | HL on the switch button | 24 → 44 high (proto: pass) |
| T-16 | slider | below 1024 input box 44 high with a negative `margin-block` that keeps the layout; track and thumb unchanged | 26.5 → 44 (proto: pass, `lc-slider` 33 → 33 high) |
| E-1 | calendar month chips | Exception to the 44 px house rule: 7 columns of 44.3 px leave no room; chips meet WCAG 2.5.8 by size (24 high, 35.8 wide); the cell (44.3 × 88) is the day's 44 px target and day/week view list the events. Say so in the calendar JSDoc | chips 18.5 → 24 |
| G-1 | icons | add `point`, `cloud-upload`, `fold-down`, `fold-up`, `folder-open`, `file-type-pdf`, `arrows-maximize`, `folder` to `INLINE_TABLER_NAMES` (`ICON_*` constants), register them in the drawing components' `ɵprovideKitIcons`, update `icons.spec` counts | demo without `LC_ICON_BASE_PATH` and glob: 0 requests to `tabler-icons/` on every route (Files tab open); those component stories hash-identical |
| G-2 | `lc-app-page` | `<main [id]="mainId()" tabindex="-1">`, `.lc-app-page__main:focus { outline: none }`, JSDoc "since 3.64: focusable for focus after a route change"; demo drops its `setAttribute` (its public `main` gets the same rule) | after `main.focus()` outline none; Tab order unchanged |
| G-3 | stat-trend | `:host(.lc-stat-trend--full-width) .lc-stat-trend__row { flex-wrap: wrap; row-gap: 0.25rem; }` | overview 360: tile 1 overflow 15 → none (row 55.8); fitting full-width stories identical |

Pin by specs: F-1 and HL rules (compiled CSS), calendar columns, the md token media rule, `tabindex`, icon counts, stat-trend rule; add the new pairs (secondary-100/700, primary-fill/on-primary, link on surface-2) to `theme-contrast.spec.ts`. Changelog: *Fixed* per item with these values (md fields 44 below 1024, sm/xs unchanged), *Added* the 8 `ICON_*` and the focusable `main`.

**Round 2 checks:** all stories 360 light `--full --compare=tmp/story-shots/089/baseline-r2`: diffs only in stories with md fields, checkbox/radio rows, rating, swatches, choice-prompt, calendar, split-button sm, pagination sm, overflowing full-width stat-trends; `baseline-r2c` at 1024/1280: only calendar and choice-prompt; demo: targets (box rule), axe 0 on 7 routes × 360/1280 × L/D, `--net` without `tabler-icons/`.

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| 1 | must-fix | calendar, choice-prompt (AC-31) | ≥ 4.5:1 both themes: C-1 … C-5 | 1.44–4.37:1 |
| 2 | must-fix | 16 components below 1024 (AC-30) | hit box ≥ 44 × 44: T-1 … T-16, E-1 | 18–42 px |
| 3 | must-fix | icons (AC-35) | no fetched glyph: G-1 | 7 fetched from the demo origin |
| 4 | must-fix | `lc-button` `hitArea` | no extension at 200 % text: F-1 | rem token: 88 px area at 200 % |
| 5 | must-fix | `lc-app-page` | focusable `main` without ring: G-2 | the demo adds `tabindex`; UA ring on `main` |
| 6 | must-fix | stat-trend `fullWidth` | row wraps: G-3 | 15 px past the tile at 360 |
| 7 | should-fix | demo start page, feature cards | six different one-line descriptions (add them to `sample-data.mdx` first) | all six read "Planned, built and looked after by the team, followed in the workspace." |
| 8 | nit | demo project detail, Overview tab, 360 | kit tab spacing only | the demo tab adds 24 px top padding (tab row → list 72 px) |
| 9 | nit | `build.md` AC-4 line | names the 2 chat pairs whose geometry changed | "11 non-overflowing … unchanged geometry" |
| 10 | nit | *Long Labels DE*, 360 | — | "Bestands\|aufnahme", "Pflanz\|planung" break without a hyphen (the hyphen doesn't fit 47.2 px); expected Chromium behaviour, no change |
| 11 | nit (backlog) | known limits | — | header logo can't hide from 1024 for `navPlacement="full-height"`; `lc-scatter-plot` not fluid |

**Verdict:** changes requested (findings 1–6; 7 in the same round).

## Round 2 — 2026-12-21, commit 036b593 (`libs tools apps scripts` equal to the gates commit 90550be)

Logs, measures and shots: `tmp/story-shots/089/r3-*` (axe on the 246 changed stories × L/D `r3-axe-*.log`; demo states `r3-st-*.log`, `r3-tab*`; prototypes `r3-p1.js`, `r3-p2.js`, `r3-zoom2.js`, `r3-gc2.js`; DE texts `r3-text.js`). 5 single shots and 8 contact sheets or crops opened. "Build" = taken from `build.md`.

| AC | Result | Evidence |
|---|---|---|
| 1–29, 32, 33, 36–43 | as round 1 | build; focused `main` without ring on 28 runs (AC-33) |
| 30 | **fail** | All r1 items fixed (F-1, T-1…T-16, E-1 with the exceptions in `build.md`). Open: components behind tabs and dialogs that round 1 didn't open (T-17…T-24), and two regressions of my r1 fixes (R-1 rating, R-2 breadcrumbs) |
| 31 | **fail** | axe 0 on 7 routes L/D × 360/1280 and in 13 of 15 opened states; fails on Files (`lc-document-viewer`, D-1) and Plan (`lc-gantt-chart`, C-6). C-1…C-5 pass: axe 0 on calendar and choice-prompt L/D |
| 34 | **fail** | `lang`, titles, own texts and 360 px width pass; many kit labels stay English in German (L-1). Round 1 passed this by mistake: I checked titles, headings and width only |
| 35 | pass | 0 foreign, 0 failed, 0 `tabler-icons/` requests in all opened states. Same class outside the demo: G-4 |

### Deviations of build.md

| # | Decision |
|---|---|
| 1 tint over `--color-surface` | accepted; my r1 measure misread `color-mix`, the opaque ground is the better rule |
| 2 `a.btn` links of next-step-card | accepted |
| 3 breadcrumb hover fill and ring on the 44 px box | fill accepted; ring back to the text (R-2) |
| 4 swatch colour on `::after`, 5 number-input `align-self: stretch` | accepted |

### Owner findings: `lc-document-viewer` (both in 3.64)

**D-1, keyboard access (WCAG 2.1.1).** Precedent: `lc-chat` history (3.53), always a named stop, no overflow measuring, so it holds in prerendered HTML.

| Type | Tab stop | Element |
|---|---|---|
| markdown, text (loaded, no error) | always | `.doc-viewer__content` |
| image | only while `zoom() > 100` | `.doc-viewer__image-container` |
| code, pdf | none added | `lc-code-block`'s body is a named stop already (arrow keys scroll the parent); the iframe is focusable |
| loading, error, no preview | none | — |

- Attributes on that element, else `null`: `[attr.tabindex]="0"`, `[attr.role]="'region'"`, `[attr.aria-label]="regionName()"`.
- New input, as in `lc-code-block`: `readonly regionLabel = input<string | undefined>(undefined);` JSDoc: "Accessible name of the scrollable document (`role="region"`, since 3.64). Unset or empty: the file name shown in the toolbar. Use a short, localised name that is unique on the page. @default undefined". `regionName = computed(() => this.regionLabel() || this.displayName())`.
- SCSS: `.doc-viewer__content { isolation: isolate; @include mix.focus-ring($offset: -2px); }`; focused: `border-end-start-radius` and `border-end-end-radius: 7px`, as `:first-child` (no toolbar) all four; `.doc-viewer__markdown, .doc-viewer__text { position: relative; z-index: -1; }` (else a code block scrolls over the ring); the image container gets the same inset ring; `Highlight` in the forced-colours block.
- Story *Content Region DE* → `data-display-document-viewer--content-region-de`: German delivery note of the sample company without links or code, `height="280px"`, `regionLabel` „Inhalt des Lieferscheins“, content focused in `play` (story view only). argType with description and `table.defaultValue`.
- **Verify:** spec (attributes per type and state, name fallback, zoom 100 ↔ 125); `--axe` on all viewer stories 360/1280 × L/D and the demo's Files tab: 0; ring complete on all four sides at `scrollTop` 120 (prototype: `r3-p2/`, axe 0).

**G-4, icons.** Add `photo`, `code`, `download`, `arrows-minimize` and `bell` to `INLINE_TABLER_NAMES` (+5 outline, +3 solid: photo, download, bell; 170 → 178), run the generator, update the counts.

- `code-bracket` is **not a Tabler name**: code documents show the placeholder box today (404). `TYPE_ICONS.code` becomes `'code'`.
- Register: document-viewer `ICON_PHOTO`, `ICON_CODE`, `ICON_DOWNLOAD`, `ICON_ARROWS_MINIMIZE`; `lc-gallery` `ICON_DOWNLOAD` (lightbox); `lc-notification-center` `ICON_BELL` (empty state). A scan of every kit template finds no other fetched literal; tree-view's file-type glyphs (`brand-*`, …) depend on data and stay fetched.
- **Verify:** new check in `kit-icons.spec.ts`: every literal in `name="…"` and `[name]="…"` of a kit `<lc-icon>` and every `TYPE_ICONS` value resolves inline (today's scan skips names it doesn't know, which hid these); *Code*, *Image Preview*, *Touch Targets*, *Unsupported File*, gallery lightbox, notification-center *Empty*: 0 `tabler-icons/` requests, no placeholder.

### Findings

All go into this fix round; must-fix first. **HL** and the pass rule are those of round 1 (below 1024 px, 44 CSS px, no paint, never on a clipping element).

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| D-1 | must-fix | document-viewer | above | content (and a zoomed image) not reachable by keyboard |
| G-4 | must-fix | document-viewer, gallery, notification-center | above | 5 glyphs fetched, `code-bracket` missing |
| D-2 | must-fix | document-viewer `.doc-viewer__text` | `background: transparent; border-radius: 0; overflow: visible` (the global `pre` block shines through): text 17.7 L / 15.9 D | 1.02:1 in light: `#111827` on `#0c1722`, the text preview is unreadable |
| D-3 | must-fix | document-viewer `__download-btn` | `color: var(--color-link)` 6.21 L / 10.81 D; hover `--color-primary-fill` + `--color-on-primary` 6.21 / 6.21; below 1024 `min-block-size: 44px` | 4.37 L; hover 4.37 L / 1.89 D; 39 high |
| C-6 | must-fix | gantt bars (AC-31) | ground / ink: primary `--color-primary-600` / `--color-surface`, secondary `--color-secondary-600` / `--color-surface`, success and warning unchanged ground / `--color-on-warning`, error and info unchanged / `--color-surface`. L 6.21, 4.62, 6.52, 7.86, 8.39, 6.17; D 10.81, 11.40, 11.82, 12.35, 8.69, 10.64; under the progress shade min 4.79 L / 6.32 D. Success and warning also `box-shadow: inset 0 0 0 1px var(--color-on-<v>-subtle)` (their ground is 2.72 / 2.26 L on the surface, 1.4.11; the focus ring still replaces it). Pairs into `theme-contrast.spec.ts` | white on all: 2.26–8.39 L, 1.44–1.99 D |
| R-1 | must-fix | rating (my T-12) | `.rating { max-inline-size: 100% }`, stars group `min-inline-size: 0`, star `inline-size: 44px; min-inline-size: 24px; flex: 0 1 auto` (replaces `min-inline-size: 44px`): *Ten Stars* page 360, stars 29 × 44; 5 stars stay 43.8–44. JSDoc: more stars than fit at 44 px share the row, at least 24 px each | *Ten Stars* at 360 is 494 wide: the page scrolls sideways (WCAG 1.4.10) |
| R-2 | must-fix | breadcrumbs (my T-5) | below 1024 `row-gap: 0.75rem` (pitch 22 → 30) on every size (it must win over the size rules); `__link:focus-visible { outline-offset: -7px }` (computed, not prototyped: 1 px beside, 6 px above the text) | wrapped rows: the lower link covers the centre of the one above, a tap opens the wrong page; axe `target-size` on *Deep Hierarchy* and *Density Side By Side* |
| T-17 | must-fix | confirm-dialog | `hitArea="touch"` on both buttons | 42 high |
| T-18 | must-fix | provider-button | HL on `::after` (`::before` is the state layer): 40 → 44 | 40 high |
| T-19 | must-fix | stepper | HL on enabled `__step` | 32–41 high |
| T-20 | must-fix | tree-view | below 1024 row default 44 px (`--lc-tree-view-row-height` still wins); tool buttons `min-block-size: 44px`, toolbar `padding-block: 0` (39 → 45). Chevron stays 16 px: the row toggles too (2.5.8, equivalent) | rows and buttons 26 high |
| T-21 | must-fix | notification-center | HL on `__item-dismiss` and `__item-action`. The row is the title's target | 24 × 24; 17 high |
| T-22 | must-fix | log-viewer `__tool-btn`, dependency-viewer `__btn` | HL (toolbar 28 + 2 × 8 holds it, neighbours share); update the comment "36 F-12" | 28 × 28 |
| T-23 | must-fix | gantt bars | HL; bar `overflow: visible`, the progress shade takes the bar's radius (start corners; all four at 100 %) | 24 high |
| T-24 | must-fix | gallery `__lightbox-btn` | HL (gap 4, neighbours share) | 36 × 36 |
| N-1 | should-fix | notification-center `__item-dismiss` | visible at rest where nothing hovers: `opacity: 1` in `@media (hover: none), (max-width: 1023.98px)`; ink 5.0:1 or more | invisible but tappable on a phone |
| L-1 | should-fix | demo in German (AC-34, design §7) | pass the German label inputs: date-range-picker, pagination (5), select, datepicker, combobox, number-input, password-input, email-input, file-upload, tree-view, log-viewer, document-viewer, dependency-viewer, area-map, copy-field, sparkline, tag-input, rich-text-editor (`actionTitles` too). `r3-text.js` EN ∩ DE: only names, codes, loanwords | "Select date range", "Previous", "Enter password", "0 words", "1 errors", "Expand all" and about 70 accessible names |
| L-2 | should-fix | rating | new input `starAriaLabel = input('{value} of {max} stars')` (pattern: pagination `pageAriaLabel`); demo and *Default* „{value} von {max} Sternen“ | fixed English text |
| D-4 | should-fix | document-viewer image zoom | size by layout instead of `transform`: `zoom: z; max-width` and `max-height: calc(100% * z)`, `margin: auto; flex: none`, container aligned `flex-start` (z = zoom / 100 as an internal custom property; CSS `zoom` needs Firefox 126, older ones stop at the natural size). 100 % looks as now; 200 % and 500 %: 16 px margin on every side, all of it reachable | at 200 %, 360 px, 131 px left and 34 px top can never be scrolled into view |
| D-5 | should-fix | gallery lightbox | same as D-4 (`max-*` 90vw / 80vh scale by themselves); `__lightbox-content` is a named stop (`role="region"`, name `item.alt`, if empty `lightboxAriaLabel()`) while zoom > 100, inset ring | 162 px left, 122 px top cut at 200 %; axe `scrollable-region-focusable` |
| V-1 | should-fix | calendar month chip (my C-2) | `padding: 0.0625rem 0.125rem 0.0625rem 0.375rem` (logical): 3 px between stripe and text, same text width | 1 px |
| V-2 | should-fix | checkbox, radio (my T-14) | below 1024 help and error text `margin-top: -0.25rem`: 5 px under the label (4 from 1024); the label is positioned and stays the 44 px target | 13 px: the help text floats between two options |
| V-3 | should-fix | demo, `/projects` at 360 DE | `.demo-break { display: inline-block; min-inline-size: 9rem }`: at most 2 lines for "Hotel Morgenbucht" | "Hotel Mor-gen-bucht" in 4 lines while the table scrolls anyway |
| V-4 | should-fix | demo, `/overview` at 360 DE | donut `centerLabel` "Tasks" / "Aufgaben" (12 counts all of them, 25 % are done); radar labels inside the card: „Dachbegrünung“ first (top axis), `[size]="220"` | the label runs over the ring; radar labels end 22 px past the card |
| V-5 | nit | colour swatches (my T-13) | below 1024 `max-width: 22rem`: 7 per row at 360, 3 rows | 5 per row, 4 rows, one orphan |
| K-1 | nit (backlog) | known limits | — | document-viewer "No source or content provided" and "Failed to load image" have no input; radar labels neither wrap nor shrink; calendar week titles are clipped at 360 and events under 24 min are lower than 24 px |

**Round 3 checks:** gates; all stories 360 light `--full --compare=tmp/story-shots/089/r2-all`: diffs only in document-viewer, gantt, rating, breadcrumbs that wrap, treeview, notification-center, checkbox and radio with help or error text, colour-picker, calendar month, icon, density and the known noise; `--stories` of `r3c-ids.txt` at 1280 L/D `--full --compare=tmp/story-shots/089/baseline-r3c`: only document-viewer (text, code icon, download button), gantt colours, calendar month. Demo: `r3-state.js` states and the 4 detail tabs at 360 L/D: `small` only with the exceptions above, axe 0; `r3-text.js`.

Changelog: *Added* `regionLabel`, `starAriaLabel`, the 5 icons (+3 solid); *Fixed* per item with these values; *Compatibility*: tree rows 44 below 1024.

**Verdict:** changes requested (D-1…D-3, G-4, C-6, R-1, R-2, T-17…T-24; the should-fix items and V-5 in the same round).

## Round 3 — 2026-12-21, commit 2f78cbd (`libs tools apps scripts` equal to the gates commit 0abc87b)

Logs, measures and shots: `tmp/story-shots/089/r5-*`. "Build" = taken from `build.md`. New in this round: a sweep of all 1,460 stories at 360 L/D with targets, page width and axe (`r5-sweep.txt`), a crawl that clicks through every demo page in EN and DE at 360 and 1280 and collects all texts (`r5-crawl*.js`), and the pickers of the demo opened (`r5-open.js`, `r5-clear.js`). 4 single shots and 7 contact sheets or crops opened.

| AC | Result | Evidence |
|---|---|---|
| 1–29, 32, 33, 35–43 | as round 2 | build; 12 changed stories re-shot at 360 L: byte-identical to `r3-all` |
| 30 | **fail** | All r2 items pass (stars 29 × 44, page 360; breadcrumb rows 25/55; swatches 328 × 132; tree toolbar 45; gantt bars hit; viewer zoom 200 %: 16 px on every side, both ends reachable). Open: three controls that show only with a value or in an open panel, which rounds 1 and 2 didn't open (A-7…A-9) |
| 31 | pass | axe 0 on 114 shots of the new and changed stories (360/1024/1280 × L/D), on the opened date range, datepicker, select, combobox and user menu L/D; build: 42 page runs and 20 opened states 0 |
| 34 | **fail** | EN ∩ DE at 360 and 1280 leaves names, codes, loanwords and: the sparkline names, "Search", "Enter URL:"; by reading the code "Select start/end date" and the editor's sample texts; two English decimal points (A-1…A-6). Nothing else is left: none of the label inputs the demo leaves unbound showed up in the crawl |

### Decisions

| Item | Decision |
|---|---|
| Deviations 1–8 | all accepted. 2: only the inner wrapper stops scrolling, `.lc-gantt__container` still scrolls (`auto`/`auto`). 4: ring 6.21 on white, 3.38 on black |
| Open question 1 | a) `sparklineAriaLabel` (A-1): the consumer knows what the line means; b) would need a template per number format, c) removes information in the default |
| Open question 2 | two inputs for the date range (A-2); the notification search gets its own input with today's name as default, not `searchPlaceholder` (it would change the English name) (A-3) |
| New findings 1–3 | older than 089 → list B (B-2, B-1, B-10) |
| Tag × 24 × 24, calendar week view 39 px columns, chips 24 | accepted exceptions to AC-30: at 44 px they would cover their neighbours (043 D-3, E-1); WCAG 2.5.8 is met by size |

### List A: what 089 needs (one last round)

New inputs are optional and render as before when unset; each gets JSDoc with `@default` and "since 3.64", an argType with `description` and `table.defaultValue`, a case in `i18n-labels.spec.ts`, and its German text in `kit-labels.ts`.

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| A-1 | must-fix | `lc-stat-trend` | `sparklineAriaLabel = input<string>('')`, passed on as `[ariaLabel]` of the `lc-sparkline`. JSDoc: "Accessible name and tooltip of the sparkline (since 3.64), for example `Last 6 months: min 2, max 4, last 4`. Empty: the generated English summary." Story *Costs*: „Letzte 10 Monate: Minimum 44,1, Maximum 48,2, zuletzt 48,2“. Demo EN `Last 6 months: min {min}, max {max}, last {last}`, DE `Letzte 6 Monate: Minimum {min}, Maximum {max}, zuletzt {last}`, numbers formatted with `lang.locale()` | "Sparkline: 6 points, min 248, max 308.6, last 308.6" in German, 4 × |
| A-2 | must-fix | `lc-date-range-picker` | `selectStartLabel = input('Select start date')`, `selectEndLabel = input('Select end date')`; JSDoc: "Hint under the calendar (announced) while the start / end date is chosen". DE „Startdatum wählen“ / „Enddatum wählen“. Also bind them in a new story *Labels DE* → `form-date-range-picker--labels-de` (every label German, `play` opens the panel in the story view) | fixed English text |
| A-3 | must-fix | `lc-notification-center` | `searchAriaLabel = input('Search')`, passed on as `[ariaLabel]` of the search field; JSDoc "Accessible name of the search field". DE „Benachrichtigungen durchsuchen“ (demo and *Priority On Unread Rows*) | "Search" |
| A-4 | must-fix | `lc-rich-text-editor` | `linkPromptLabel = input('Enter URL:')` (text of the link dialog) and `insertTexts = input<Partial<Record<ToolbarAction, string>>>({})` (sample text the Markdown toolbar inserts without a selection; missing keys keep the English default; pattern `actionTitles`). DE: „Adresse des Links (URL):“; fetter Text, kursiver Text, unterstrichener Text, durchgestrichener Text, Überschrift 1–3, Listeneintrag (ul, ol), Zitat, Code (code, codeblock), Linktext, Bildbeschreibung (demo and *Touch Targets*) | `prompt('Enter URL:')`, `**bold text**`, `- List item` |
| A-5 | should-fix | `lc-rating` | `locale = input<string>('')`: BCP 47 locale of the number in `showValue` and in the star names; empty: as now (`4.5`). Demo binds `lang.locale()`, *Half Stars* `de-DE` | „4.5 von 5 Sternen“, "4.5/5" |
| A-6 | must-fix | demo `/overview` | budget change per language: `+4.2 %` / `+4,2 %` | `+4.2 %` in German |
| A-7 | must-fix | `lc-search-input` × (T-25) | below 1024, md and lg: `.search-input__clear` `margin-inline-start: 0.25rem` + HL. Proto: 24 → 44 × 44, the field ends where the layer starts (283 / 282.5), inside the frame | 24 × 24 as soon as text is typed (`/projects`, `/components`) |
| A-8 | must-fix | `lc-combobox` × (T-26) | below 1024 md takes the lg rule (`margin-inline-start: 0.625rem`, `::before` inset `-0.625rem -0.375rem -0.625rem -0.875rem`). Proto: 44 × 44, equal to lg | 24 × 24 with a selected customer (`/settings`) |
| A-9 | must-fix | `lc-date-range-picker` panel (T-27) | below 1024: `__dropdown` `width: min(calc(100vw - 2rem), 334px); padding: var(--spacing-2)`; `__nav` 44 × 44; `__header` `margin-bottom: 0`; `__day` `aspect-ratio: auto; height: 44px`; `__footer` `padding-inline: var(--spacing-1)`. Proto at 360: panel 24…352, days 44.3 × 44, page 360, axe 0; at 320 days 38.6 × 44; 1024 unchanged | days 36 × 36, arrows 28 × 28 |
| A-10 | should-fix | demo, project detail | copy field without `layout="inline"` (default `stacked`): field 264 wide, 319 → 197 high at 360 DE | the link breaks into 9 lines in a 99 px field |
| A-11 | should-fix | demo, *New project* dialog | `orientation="vertical"` on the stepper (proto: header 176 high, dialog 487 at 360, nothing covered) | at 360 EN circle 2 covers the end of "Customer" (151.6 against 147.9); at 320 by 23 px. The cause is B-1 |

Changelog: *Added* the seven inputs; *Fixed* search × and combobox × 24 → 44, date-range days 36 and arrows 28 → 44 (panel 280 → up to 334 px wide below 1024).

**Round 4 checks:** gates; all stories 360 L `--full --compare=tmp/story-shots/089/r3-all`: only *Labels DE* is new (search input, combobox: no visible change expected, except a value longer than the field), known noise aside; `baseline-r3c` ids at 1280 identical to `r3-c`. Demo: `r5-crawl.js` + `r5-crawl-read.py` in EN and DE, `r5-clear.js`, `r5-open.js` at 360 L/D.

### List B: older kit faults outside 089's AC (for the owner)

Not caused by 089: the faulty rule is the same on `main` (`git diff main`, B-1 also byte-identical shots from before the kit fixes). **D** = visible in the demo.

| # | Severity | Component | Fault | Fix (one line) |
|---|---|---|---|---|
| B-1 | must-fix | `lc-stepper` horizontal, **D** | at 360 px circles cover titles and descriptions overlap: *Default*, *At First Step*, *Checkout Flow*, *With Optional Step* are unreadable | container query: below about 640 px equal columns, label centred under the circle, description only on the active step. Needs a short design; then A-11 can go back to horizontal |
| B-2 | should-fix | `lc-gallery` category filters | 35 px high below 1024 | hit layer as T-24 |
| B-3 | should-fix | `lc-choice-prompt` badge, **D** | in a narrow option the badge breaks inside the word ("Recommende/d", 1280 EN) | `flex: none` on `__badge` (proto: 82.7 × 30 → 86.1 × 16, option height unchanged) |
| B-4 | should-fix | `lc-chip` split, sm | the × fails axe `target-size` (WCAG 2.5.8) in *Wrap* | a real 24 × 24 px box for the × above the action button (not prototyped) |
| B-5 | should-fix | `lc-page-layout` `scroll-body` | the scrolling body can't be reached by keyboard (WCAG 2.1.1, axe) | named tab stop as D-1, with a label input |
| B-6 | should-fix | `lc-markdown` heading anchors | focusable links with `aria-hidden="true"` (WCAG 4.1.2, axe) | `tabindex="-1"` on `.lc-markdown__anchor` |
| B-7 | should-fix | `lc-rating` empty stars, **D** | outline 1.60 L / 1.87 D, 3:1 needed (WCAG 1.4.11) | `--color-field-border` instead of `--color-border-strong` |
| B-8 | should-fix | `lc-scatter-plot`, `lc-heatmap` | fixed width: the page scrolls sideways at 360 (516 and 377 px); **D** at 320 (329) | `max-inline-size: 100%; height: auto` on the SVG (it has a `viewBox`) |
| B-9 | should-fix | tabs 39, menu items 34, filter-bar 37, options without the touch size 37, list rows 37, accordion sm 40, sidenav × 40, stage-list 20, clickable chips 24–32 | under the house rule of 44 px below 1024; no axe failure | hit layer or 44 px rows, as the T items |
| B-10 | nit | gauge ("of"), diff-viewer ("Diff too large…"), markdown ("Failed to load"), document-viewer (K-1), error-display | built-in texts without an input; none shows in the demo | label inputs |
| B-11 | nit | `lc-rich-text-editor` | a custom toolbar's image button does nothing in the rich mode | add the `image` case (URL dialog as for links) |
| B-12 | nit | stories | icons without a name in 10 button and icon stories, 6 selects and 1 slider without a label (axe); radio *Sizes*, money *Sign Display*, header *App Shell Phone* wider than 360 | sample markup |

My recommendation: B-2, B-3, B-6 and B-7 are one rule each and fit into the round for list A; B-1, B-4, B-5, B-8 and B-9 need a design or a wider sweep and go to the next bundle; the nits go to the backlog.

**Verdict:** changes requested (list A). Rounds 1 and 2 overlooked A-6…A-11 because I checked first views and named states, not controls that need a value.

### Decision on A-9 (2026-12-21, question in build.md, built state 0ad3b6f)

**Option a): on opening, the panel moves left by what it overruns.** My A-9 width ignored where the field stands, so it caused a sideways scroll the 280 px panel didn't have (WCAG 1.4.10): a design error, not a build error. b) leaves 42 px days in the demo; c) keeps the scroll. The width, the other A-9 styles and the API stay as built.

**Fix** (`date-range-picker.component.ts`, in the `untracked` block of the existing `afterRenderEffect`, after `panel` is known to exist, before the `contains(document.activeElement)` return and before `focus()`, which could otherwise scroll the page sideways):

```ts
// Below 1024 px the panel is wider than the field may leave room for: keep its right edge 8 px inside the page.
if (window.innerWidth < 1024) {
  const over = panel.getBoundingClientRect().right - (document.documentElement.clientWidth - 8);
  if (over > 0) panel.style.left = `${-over}px`;
}
```

8 px is the datepicker panel's gutter; a field up to 24 px from the edge doesn't move. `@if` creates the panel anew on each opening, so nothing needs a reset. Known limit: computed on opening, not on a rotation or resize while open.

**Prototype** (`tmp/story-shots/089/r7-shift.js`, *Labels DE*, light; position = the field's left edge, shift applied by script after the focus call; "page" = `scrollWidth`):

| Width | Field at | Panel before → after | Page before → after | Day |
|---|---|---|---|---|
| 320 | 23 / 39 / 79 | 23…311 (same) / 39…327 → 24…312 / 79…367 → 24…312 | 320 / 327 → 320 / 367 → 320 | 38.6 × 44 |
| 360 | 23 / 39 / 47 / 79 | 23…351 (same) / 39…367, 47…375, 79…407 → 24…352 | 360 / 367, 375, 407 → 360 | 44.3 × 44 |
| 390 | 47 / 79 | 47…381 (same) / 79…413 → 48…382 | 390 / 413 → 390 | 45.1 × 44 |
| 1024 | 23…79 | 280 px wide at the field, no shift | 1024 | 36.3 × 36 |

**Check:**
1. Jest, with `innerWidth`, `clientWidth` and `getBoundingClientRect` mocked: 360 and right 368 → `left: -16px`; right 352 → no inline `left`; `innerWidth` 1024 with an overrun → no inline `left`; `left` is set before `focus()` is called.
2. Browser: the same story and positions with the built component, without the script's own shift: the "after" values above ± 1 px, focus on the start day, `window.scrollX` 0. The story's `play` opens the panel, so close it before the first position.
3. Demo `/overview` at 360: panel still 24…352.

**List B rows in 3.64 (owner, log.md):** B-2, B-3, B-6 and B-7, as specified in the list B table. They add these expected differences to the Round 4 checks:

| Row | Expected difference | Check |
|---|---|---|
| B-2 | none in pixels | filter target ≥ 44 × 44 at 360, no overlap with its neighbours; axe 0 |
| B-3 | only choice-prompt shots in which the badge was squeezed | badge on one line at the width where it broke (demo, 1280 EN), option height unchanged |
| B-6 | none | anchors have `tabindex="-1"`; axe `aria-hidden-focus` 0 on the markdown stories |
| B-7 | outline of empty stars, wherever `lc-rating` is drawn, all widths, both themes | computed contrast ≥ 3:1 against its background in light and dark |

Any other differing shot is a finding. The r3 gates don't cover 0ad3b6f, so run the full gates once after these five changes.

## Round 4 — 2026-12-21, commit dc04d6c (`libs tools apps scripts` equal to the gates commit a846de8)

Logs, measures and shots: `tmp/story-shots/089/r8-*`. New in this round: 107 stories of the changed components at 360/1024/1280 L/D with axe and targets (642 shots, `r8-new`), all 11 demo routes at 320/360/768/1024/1280/1920, L/D, EN/DE with axe and network (264 runs, `r8-demo`), a crawl that measures the targets again after every click, typed value and tab (`r8-hit.js`, 121 control classes; `r8-cls.js`, value states and files), and the date-range panel in dialog- and drawer-sized boxes (`r8-box.js`). The full sweep was not repeated; its comparison was recounted: 38 of 1,460 (360) and 30 of 340 (1280) differ, all as listed in `build.md`. 2 contact sheets opened.

| AC | Result | Evidence |
|---|---|---|
| 1–29, 32, 33, 35–43 | as round 3 | build; demo: 0 foreign or failed requests, 0 console errors |
| 30 | **fail** | A-7…A-11 pass (× of search and combobox 44 × 44, panel 24…352, days 44.3 × 44, copy field 264 × 197, stepper vertical, nothing covered). No sideways scroll from 360 to 1920 (320: `/overview` 329, B-8). Open: two controls that rounds 1 to 3 missed, A-12 and A-13 |
| 31 | pass | axe 0 on 264 demo runs and on 636 of the 642 story shots; the other 6 are the disabled editor, older (B-13) |
| 34 | pass | crawl EN and DE: left are names, codes, loanwords and the component names; "+4,2 %", „4,5/5“, „Letzte 6 Monate: Minimum 248, Maximum 308,6, zuletzt 308,6“, „Enddatum wählen“ |
| API (A-1…A-5) | pass | names, types, defaults, JSDoc, argTypes and `internationalization.mdx` as specified |
| B-2, B-3, B-6, B-7 | pass | filters below; badge 86.1 × 16 (EN) and 71.4 × 16 (DE) at all widths; axe 0 on the 12 markdown stories; empty stars 4.83 L / 7.31 D |

**Decision on the gallery's "All" filter: 42.5 px is accepted, no 9 px row gap.** It is AC-9's rule (neighbours share the overlap, the later one wins), as for pagination and the lightbox. The painted 35 px box is fully its own, WCAG 2.5.8 asks for 24 px, and a wider gap would change the pixels of every wrapped filter row for 1.5 px.

### Findings (one small round)

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| A-12 | must-fix | `lc-date-range-picker` × (T-28), demo `/overview` with a range chosen (AC-30) | below 1024: `.lc-drp__clear` `position: relative` + HL (`::before` as on the trigger). Proto at 320 and 360: 44 × 44, field and text don't move, the layer starts 2.9 px after the text; 1024 unchanged | 25.8 × 38 |
| A-13 | must-fix | `lc-tag-input` suggestions (T-29), demo `/settings` while typing (AC-30) | below 1024: `.lc-tag-input__suggestion` `display: flex; align-items: center; box-sizing: border-box; min-height: 44px`. Proto: 310 × 44, list of three 109 → 142 high; 1024 unchanged (33) | 310 × 33 |
| A-14 | must-fix | `lc-date-range-picker` panel inside a dialog or drawer | code below | caused by A-9 (design error, mine): the shift knows only the page. `lc-modal` in its default placement at 360 (body 18…342): panel 24…352, the body scrolls 10 px sideways (WCAG 1.4.10; the 280 px panel fitted). Drawer `sm` (320 px) from 641 to 1023: on the right the panel's first 22 px are cut and out of reach, on the left the drawer scrolls 34 px |
| A-15 | nit | story *Half Stars* | show `[ngModel]="4.5"`, so that „4,5/5“ and the half star's new outline can be seen | `0/5`, no half star; no story shows one |

**A-14, instead of the `if (window.innerWidth < 1024)` block of A-9** (same place, before the focus):

```ts
// Below 1024 px the panel can be wider than the room beside the field: keep it 8 px inside
// the box that clips or scrolls it (a dialog's body, a drawer), else inside the page.
if (window.innerWidth < 1024) {
  const page = document.documentElement.clientWidth;
  let from = 0;
  let to = page;
  for (let el = panel.parentElement; el && el !== document.body; el = el.parentElement) {
    if (getComputedStyle(el).overflowX === 'visible') continue;
    const x = el.getBoundingClientRect().left + el.clientLeft;
    from = Math.max(0, x);
    to = Math.min(page, x + el.clientWidth);
    break;
  }
  const { left, width } = panel.getBoundingClientRect();
  const max = Math.max(280, to - from - 16);
  panel.style.maxWidth = `${max}px`;
  const shift = Math.min(left + Math.min(width, max) - (to - 8), left - from);
  if (shift > 0) panel.style.left = `${-shift}px`;
}
```

Computed from the width read once, so a transition on the panel can't falsify it. 280 px is the panel's width before 3.64. Prototype (`r8-proto.js`; boxes with the modal's and drawer's widths from the scss, body padding 24 px in the modal and 20 px, as its header, in the drawer):

| Box | Panel now → proto | Box scroll now → proto | Day |
|---|---|---|---|
| page, field at 16/48/80, 320…1024 | same | 0 | same |
| modal `center`/`top`, 320 (16…304) | 24…312 → 16…296 | 8 → 0 | 37.4 × 44 |
| modal `center`/`top`, 360 (18…342) | 24…352 → 26…334 | 10 → 0 | 41.4 × 44 |
| modal `center`/`top`, 390 (20…371) | 44…378 → 29…363 | 7 → 0 | 45.1 × 44 |
| drawer `sm` right, 768 (448…768) | 426…760 (22 cut) → 456…760 | 0 | 40.8 × 44 |
| drawer `sm` left, 768 (0…320) | 20…354 → 8…312 | 34 → 0 | 40.8 × 44 |
| sheet, `md` drawer; everything at 1024 | same | 0 | same |

Days of 37 to 41 px width in a narrow dialog are accepted: seven columns don't fit at 44, and they are 44 high.

**Round 5 checks:**
1. Jest: `touch-targets-364` T-28, T-29; `date-range-picker.component`: in a parent with `overflow-x: auto` (18…342, field at 42) `max-width: 308px`, `left: -16px`; the three page cases as now (the mocks need `left` and `width`). Then the gates once.
2. Stories 360 L `--compare=tmp/story-shots/089/r4-all`, only date-range-picker, tag-input and rating: *Half Stars* differs, nothing else (*Labels DE* has no baseline). No full sweep.
3. Browser: `r8-box.js` on *Labels DE* at 320/360/390/768/1024: every `boxScrollW` equal to its second number, `cutL` 0; `r8-rng.js` on `/overview` 360 EN/DE: hit 44 × 44; `r8-cls.js` on `/settings` and `/overview` 360: nothing small except `.lc-calendar__nav` (a container).
4. `build.md` and changelog draft: *Fixed* gets the date-range × 26 × 38 and the tag suggestions 33 → 44; the panel "opens further left, and in a narrow dialog or drawer narrower".

### Older faults, not caused by 089 (for release.md → Open items)

| # | Severity | Component | Fault | Fix |
|---|---|---|---|---|
| B-13 | should-fix | `lc-rich-text-editor` `disabled` | the three mode buttons stay tab stops and switch the mode by keyboard, faded to 0.6 (axe color-contrast: 5 texts L, 1 D). It was already in the round 3 sweep, I left it out of list B | `[disabled]="isDisabled()"` on the mode buttons |
| B-14 | nit | `lc-log-viewer` `terminal` | ANSI black fails axe color-contrast on one line of *ANSI gray on every line* | a lighter ANSI black in the terminal variant |

B-1, B-4, B-5, B-8, B-9 (inbox) and B-10…B-12 (backlog) are unchanged.

**Verdict:** changes requested (A-12…A-14; A-15 in the same round). A-12 and A-13 are older gaps against AC-30 that I should have found in round 1. The crawl now measures after every step, and nothing else in the demo is under 44 px except the accepted exceptions.

## Round 5 — 2026-12-21, commit 056ae77 (`libs tools apps scripts` without `tools/infra` equal to the gates commit d2ea21f)

Logs, measures and shots: `tmp/story-shots/089/r10-*`. The gates were not repeated. 1 contact sheet opened.

| Item | Result | Evidence |
|---|---|---|
| A-12 | pass | `/overview` with a range chosen, 360 EN and DE: × 25.8 × 38, hit 44 × 44, field 40 high, text not cut (162/162, 159/159); 1024: 26 × 38 as before |
| A-13 | pass | `/settings` 360 EN/DE, L/D: every suggestion 310 × 44; *With Suggestions*: 4 rows of 44, last row not cut |
| A-14 | pass | code as specified; boxes as in the round 4 prototype table; real components below |
| A-15 | pass | *Half Stars*: „4,5/5“, 4 stars and a half one whose outline shows in both themes |
| AC-30 | **pass** | `r8-cls.js` on `/overview` and `/settings`: nothing under 44 px except `.lc-calendar__nav` (a container) and the accepted exceptions of rounds 3 and 4 |
| AC-31 | pass | axe 0 on the 3 stories × 360/1024/1280 × L/D, on 12 demo runs and on the opened panel in the dialog at 5 widths |
| All other AC | as round 4 | unchanged stories: 21 recounted against `r4-all`, only *Half Stars* differs |

**A-14 in the real components** (`r10-real.js`, demo `/overview`, DE, light). No story or demo page puts the picker into a dialog, so the script moved the running picker into the shell's own open `lc-drawer` and `lc-modal`. The drawer is the notifications' (`md` right; `sm` and left set by width and class). The modal is the command palette's, with size and placement set by class and the default body padding (24 px) and scrolling restored, because the palette removes them.

| Width | `lc-modal` `md`/`sm` `center`: body, panel, day | `lc-drawer` `sm` right, left |
|---|---|---|
| 320 | 17…303, 17…297, 37.4 × 44 | full width, 21…309 and 20…308 |
| 360 | 19…341, 27…333, 41.1 × 44 | full width, 21…349 and 20…348 |
| 390 | 21…370, 29…362, 45 × 44 | full width, 21…355 and 20…354 |
| 768 | no shift, 45.1 × 44 | 457…760 in 449…768, 8…311 in 0…319; 40.7 × 44 |
| 1024 | no shift, 280 wide as before 3.64 | the same |

Everywhere: no sideways scroll in the box or the page (`/overview` at 320 is 329, B-8), all seven columns can be hit once the row is in view, focus in the panel. `top`, `auto` and the `md` drawer pass too. The 1 px differences from round 4 are the modal's and drawer's borders, which my boxes left out. Not tested: a consumer's dialog with the picker built in from the start.

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| A-16 | nit, for the release-manager | changelog draft, *Fixed*, date-range panel | "… at least 280 px, so it doesn't scroll sideways" | "so nothing scrolls sideways or is cut off": in a short dialog the panel is still cut at the bottom (B-15) |

### Older fault, not caused by 089 (for release.md → Open items, with B-13 and B-14)

| # | Severity | Component | Fault | Fix |
|---|---|---|---|---|
| B-15 | should-fix | `lc-date-range-picker` in a short dialog | the panel is part of the scrolling body: with only the field in it the body is 113 px high and shows 113 of the panel's 396 px (349 before 3.64 and from 1024 px), the rest by scrolling inside the body | open the panel in an overlay, as `lc-datepicker` does; that would replace the A-14 code |

The zone lookup (`tools/infra`, `deploy-docs.yml`) is not part of this review; `build.md` says that its first real run is the *Deploy Docs* run on `main`.

**Verdict:** approved. No open `must-fix`. Open: A-16 (nit, wording), B-13 and B-15 (should-fix, older), B-14 (nit, older).
