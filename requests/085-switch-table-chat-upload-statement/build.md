# Build 085: switch description, table current row, agent window, chat controls, statement import, backlog 084

- **Branch:** `feat/3.61-switch-table-chat-upload-statement` (from `main` 01111da)
- **Commit:** one amended commit `feat(table): request 085 — …`; gates in *Gates*

## Files changed

| Area | Files | Change |
|---|---|---|
| icons | `scripts/generate-icon-names.mjs`, `icons/*.data.ts`, `internal/icon-set/*`, `icon-names/*` | `ICON_ARROW_UP` (159 constants); kanban registers it (its „high“ priority uses `arrow-up`) |
| switch, table | `switch.component.{ts,html}`, `table.component.{ts,html,scss}`, `switch.described-by.spec.ts`, `table.current-row.spec.ts`, `table.rtl-head.spec.ts`, stories | `describedBy`; `currentRowKey`, `aria-current`, 3 px bar (RTL, forced colours) |
| app shell / page | `app-page.component.{ts,scss}`, `app-shell.component.{ts,html,scss}`, `app-page.aside-fill.spec.ts`, `app-shell.bottom-bar.spec.ts`, `app-shell.print.spec.ts`, stories | `asideFill`, `--lc-app-page-aside-top`; `[shell-bottom-bar]`, bar hooks |
| chat / markdown | `chat.component.{ts,html,scss}`, `markdown.component.scss`, `chat.agent-window.spec.ts`, stories | `stoppable`, `stopLabel`, `stopRequest`, `actionSize`, `characterCountFrom`, `#messageFooter`, locale digits, chat content hooks |
| toolbar, drawer | `toolbar.component.{ts,scss}`, `drawer.component.{html,scss}`, `toolbar.inset.spec.ts`, `drawer.header-end.spec.ts`, stories | `inset`; `[drawer-header-end]` |
| file upload | `file-upload.component.{ts,html,scss}`, `file-upload.statement-import.spec.ts`, `kit-icons.spec.ts`, stories | `fileStates` + labels, `fileRetry`, `showRejections`, `rejectionLabels`, `maxFiles`, `rejectEmptyFiles`, `showRestrictions`, `open()`, `{name}` in `removeFileAriaLabel` |
| month grid (new) | `src/lib/month-grid/*`, `month-grid/ng-package.json`, `src/index.ts`, `entries.spec.ts`, `tools/compat/check-entries.mjs`, both READMEs | `lc-month-grid`, entry `@lifecorner/angular-ui-kit/month-grid` |
| next-step card, list | `next-step-card.component.{ts,html}`, `next-step-card.statement-import.spec.ts`, stories; `list.component.ts`, `tools/components-manifest/extract-props.{mjs,test.mjs}`, `tools/generate-components-manifest.mjs` | `secondaryDisabled(+Reason)`, stacked primary first, slot JSDoc; inherited `ItemRowState` members in the manifest, `busyLabel` names `ListItem.busy` |
| backlog 084 | `tooltip.directive.ts` + `tooltip.clamp.spec.ts`; `empty-state.component.scss` + `empty-state.tone.spec.ts`; `ng-package.json` + `package-assets.spec.ts` | B1 viewport clamp; B2 48 px circle; B3 no specs in the package |
| compat | `tools/compat/template/src/app/probe-361.ts`, `home.{ts,html}`, `check-angular-majors.mjs` | 5 prerender rows (month grid, current row, asideFill, flush toolbar, stacked order) |

**Changed assertions (reason):** icon counts 158 → 159 (`icons.spec`, `icon.trusted-types.spec`, `icon.area-icons.spec`, `bundle-size.mdx`): the new constant. `app-shell.print.spec` pinned print block now also hides `[shell-bottom-bar]` (one print block, as before). `empty-state.tone.spec` AC-7: `3rem` → `48px` (AC-41; identical at 100 %). `entries.spec` 123 → 124 public, `check-entries` 130 → 131: the new entry. `table.rtl-head.spec` 7 → 8 RTL rules: the current-row bar, same LTR + `:where(:dir(rtl))` contract (still asserted per rule).

## Acceptance criteria

| AC | Covered by |
|---|---|
| 1 | `icon.arrow-up.spec` (7), `icons.spec`, `kit-icons.spec`; story *Icon Constants* |
| 2–7 | `switch.described-by.spec` (5), `table.current-row.spec` (15, incl. unchanged DOM without the input); *Described By Reason DE*, *Current Row DE*, *Current Row RTL Tree*; compat row |
| 8–11 | `app-page.aside-fill.spec` (5), `app-shell.bottom-bar.spec` (11); *Aside Fill With Chat DE*, *Bottom Bar DE*, *Bottom Bar Without Nav DE*; compat row |
| 12–16, 21–23 | `chat.agent-window.spec` (30); *Stop Streaming DE*, *Message Footer DE*, *Action Size Touch DE*, *Character Count From DE* |
| 17–20 | `toolbar.inset.spec` (10), `drawer.header-end.spec` (4); *Flush With Page Title*, *Flush On Paint*, *Header End DE*; compat row |
| 24–27, 31–33, 35–36 | `file-upload.statement-import.spec` (18, axe); *File States DE*, *File States*, *Rejections DE*, *Own Open Button DE* |
| 28–30 | `month-grid.component.spec` (19: DOM, names, legend, locale, keyboard, RTL, click, styles, axe); 4 stories; measured 360: 3 cols × 104 px, cells ≥ 46 px high, 200 %: 3 × 88, no overflow (Chromium, WebKit); 1024: 12 × 75; compat row (12 buttons, one Tab stop) |
| 34 | `extract-props.test.mjs` (3 new); manifest: `ListItem` prints `// from ItemRowState` busy, disabledReason, tooltip; only `ListItem` changes |
| 37–39 | `next-step-card.statement-import.spec` (11); *Secondary Disabled DE*, *Stacked Built-in Actions DE*; compat row |
| 40 | `tooltip.clamp.spec` (5); `on-icons` 360: 100 % all fit, no `translate`; 200 % first panel right 359.6 (translate −3.5 px), others fit; tooltip stories hash-identical at 100 % |
| 41 | `empty-state.tone.spec`; *Primary Tone* hash-identical; *State Page Large Text* circle 96 → 48 px (expected) |
| 42 | `package-assets.spec`; `npm pack --dry-run` 454 files = 462 − 11 specs + 3 month-grid files, 0 `.spec.ts`; `./styles`, `./styles/*` exported |
| 43 | 828 baseline shots: see *Gates* |
| 44–45 | JSDoc + argTypes on every new member; axe 0 on 96 new shots; forced-colors rules pinned in the specs |

## Round 2 (review r1: F-1…F-3, S-1, N-1…N-4)

| # | Change | Proof |
|---|---|---|
| F-1 | `markdown.component.scss` `__table-wrap`: `word-break: normal` | *Message Footer DE* 360: wrap 276, table 367, scrolls, doc 360, words whole; 200 %: 194 / 705; 1280 fits (1196). `markdown.styles.spec` pins it |
| F-1 a11y | the scrolling wrapper failed axe `scrollable-region-focusable` (new, 4 shots): `lc-markdown` sets `tabindex="0"` only while a wrapper overflows (ResizeObserver, browser only), inset 2 px ring | `markdown.table-scroll.spec` (4); 360: `tabindex=0` (chat stories), 1280 and *GFM Features*: none; axe 0 on 32 shots |
| F-2 | `app-shell.component.ts`: inset = `navTop + 8 + bar` / `calc(16 + bar px + inset)`, no `getComputedStyle` read | `app-shell.bottom-bar.spec` (nav grows after the bar: 238, 298); toast frame = bar top from the bottom in 8/8 cases (360/768 × 100/200 % × nav/no nav), e.g. 360: 299.5 / 581 / 205.5 / 391; toast ends 16 px (32 at 200 %) above the bar |
| F-3 | both bottom-bar stories: `size="lg"` | „Anzeigen“, „Abbrechen“ 48.5 px (95 at 200 %); the bar is 189.5 px at 360 (actions wrap) |
| S-1 | *Secondary Disabled DE* text: reason = the button's tooltip, natively disabled, no focus | — |
| N-1 | file-upload comment = rule (24 px icon + 0.5rem) | — |
| N-2 | `chat-plain-text.ts` (not exported): announcer drops Markdown syntax for messages rendered as Markdown; verbatim otherwise | `chat.agent-window.spec` +3 (heading, emphasis, table, link, list, quote, rule, code; `2 * 3`, `cost_center_7`) |
| N-3 | month names: stand-alone (`{ month: 'short' }`) for every locale but German (format form „März“, „Sept.“) | 44 locales checked: the format form was genitive (ru „мар.“, pl, uk) or a bare number (cs, sk, fi, ja, zh „3“), ca „de març“; `month-grid.component.spec` +1 |
| N-4 | *Header End DE* default `size: 'lg'`: one line at 768/1280 (end top 16 = header row), wraps at 360 | measured; × 44 × 44 |

**Changed assertion:** `app-shell.bottom-bar.spec` without nav expected `160px` (the test's inline `bottom: 98px` + 62, read via `getComputedStyle`); now `calc(78px + env(safe-area-inset-bottom, 0px))`: F-2 computes the inset, the inline style is gone.

## Round 3 (review r2: F-4, N-5, N-6)

| # | Change | Proof |
|---|---|---|
| F-4 | `markdown.component.ts` step 7: each task checkbox gets `aria-labelledby` → its `.lc-markdown__task-label` span, id `lc-md-<instance>-task-<n>` (per parse); `sanitizeHtml` re-adds the id after the sanitizer from the checkbox's `aria-labelledby` right before it (source escaped in step 2, so only the parser makes that pair); `sanitize=false` keeps the parser's id | `markdown.task-name.spec` (9): names „Write documentation“ / „Completed item“ (both `sanitize` values), link label „Read the guide first“ with the link kept, two equal texts and two instances distinct, ids across code-block parts and with change highlights, no forged id, axe 0. Browser axe on *Default*, *GFM Features*, *Compact* 360/1280 L/D: 12 shots, 0 violations (`r3-axe/`) |
| N-5 | `.lc-markdown--chat .lc-markdown__cell--right { white-space: nowrap }` | *Message Footer DE* 360: table 367 → 454 in the 276 wrap (`tabindex=0`, doc 360), height 265 → 147, 0 multi-line right cells; 1280: 1196, no `tabindex`. `markdown.styles.spec` pins it chat-only |
| N-6 | `watchTableScroll` also observes each wrapper's `<table>`; an entry re-marks its wrapper | `markdown.table-scroll.spec` +1 (table widens, wrapper same size → `tabindex=0`) |

**Changed assertions (N-6):** `markdown.table-scroll.spec` observed targets `[wrap]` → `[wrap, table]`, and 2 → 4 for two tables: the table is now observed too.

## Round 4 (review r3: F-5)

| # | Change | Proof |
|---|---|---|
| F-5 | `markdown.component.ts` step 6b: a run of list lines starting at column 0 that holds an indented list line is built as nested lists (≥ 2 deeper = inside the previous item after its text, tab = 4; same = sibling; less = back to the level it fits; type per marker, a type switch starts a new list on its level) and parked behind a NUL placeholder until step 9; task ids are now numbered in one pass after step 9 (document order, same ids as before). Runs without an indented line go through steps 7–9 untouched. SCSS (appended): `li > ul/ol` margin `0.25em 0 0` (chat `0`), `ul ul` circle, `ul ul ul` square, and a task item with a nested list wraps (`:has(> ul, > ol)`, label `flex: 1 1 0`, list `flex: 0 0 100%`) | `markdown.nested-lists.spec` (18): AC-16 sample exact HTML, 2/4-space and tab indent, 3 levels + back-out, between-level indent, ol in ul / ul in ol / type switch, inline formatting, nested task names + ids in order (both `sanitize`), ol never a task, 6 no-indent samples pinned to the pre-F-5 HTML (also proven byte-identical on 10 samples × 2 before/after the change); `markdown.styles.spec` +1. Browser: *Message Footer DE* 360/1280: „davon …“ an `li` in the „Externe Beratung“ `li`, text x 90 = 72.5 + 17.5, no „- davon“ text, doc 360; *Nested Lists* 360/1280 L/D: every nested text x = parent + 24, markers circle/square (`ol > ul` disc), doc width = viewport, axe 0; *Message Footer DE* 360 L/D axe 0 |

**Implementation detail for the designer (not in §3.4):** a task `li` is a flex row, so a nested list under a task would sit beside the label; the `:has()` rules give it its own row (task items without a nested list keep their rule, pinned). **Seen, not caused here (follow-up, cut-off rule):** flat `- a` followed directly by `1. b` leaves „1. b“ as text; a list right after a paragraph line gets `<br>`s inside `<ul>`; neither is pinned (the spec pins well-formed samples only). Both predate 085: for the inbox.

## Gates

Round 4: all gates ran on the libs tree of commit `fc459ba` (`git diff --quiet fc459ba -- libs tools`); only the request documents changed after.

| Gate (r4) | Result |
|---|---|
| test | 465 suites, 8,598 passed, 8 skipped, 0 failed (+1 suite, +19 tests) |
| lint | 0 errors, 159 warnings (= baseline) |
| build | green |
| test:tools | not rerun: `tools/` unchanged |
| build-storybook | green |
| Story screenshots | `--compare`: markdown 9 stories × 4 vs `r3-md/` → `r4-md/` 36 / 36 identical; chat 26 × 4 vs `r3-chat/` → `r4-chat/` 42 identical, 62 differ: *Message Footer DE* 4 (F-5, expected) + 58 clock column / caret, the same shots and bboxes as r3 vs r2 (± 2 px time width). New: `tmp/story-shots/085/r4-new/` *Nested Lists* 360/1280 L/D |
| compat `--only=22` | PASS (Angular 22.3.3), 0 failures; markdown link row ok |

Round 3: all gates ran on the libs tree of commit `e095d54` (`git diff --quiet e095d54 -- libs tools`); only the request documents changed after.

| Gate (r3) | Result |
|---|---|
| test | 464 suites, 8,579 passed, 8 skipped, 0 failed |
| lint | 0 errors, 159 warnings (= baseline) |
| build | green |
| test:tools | not rerun: `tools/` unchanged |
| build-storybook | green |
| Story screenshots | `--compare` vs `r2-after/`: markdown 9 stories × 4 → `r3-md/` 36 / 36 identical; chat 22 × 4 → `r3-chat/` 30 identical, 58 differ = clock column, caret and the *Typing Indicator* 360 L theme race (same bboxes as r2-after vs baseline); new chat stories vs `new/`/`r2-new/`: only *Message Footer DE* 360 L/D differ (N-5, expected), *Action Size Touch DE* 1280 D 12 px caret row. axe `r3-axe/` 12 / 0 |
| compat `--only=22` | PASS (Angular 22), 0 failures; markdown link row ok |

Round 2: all gates ran on commit `ce46f69c8c2c8e3ba5018a8d640f1b91d32d33f4` (the amend after it only adds the request documents; later agents skip a gate while `git diff --quiet ce46f69 -- libs tools` holds). Round 1 ran on `79d5e19`.

| Gate | Result |
|---|---|
| `npx nx run angular-ui-kit:test` | 463 suites, 8,568 passed, 8 skipped, 0 failed (`--maxWorkers=4`: `app-page.padding` lost to a worker SIGSEGV, rerun alone 10 / 10) |
| `npx nx run angular-ui-kit:lint` | 0 errors, 159 warnings (= baseline) |
| `npx nx run angular-ui-kit:build` | green; `npm pack --dry-run` 454 files, 0 `.spec.ts` |
| `npm run test:tools` | not rerun: `tools/` unchanged since r1 (26 / 26) |
| `npx nx run angular-ui-kit:build-storybook` | green |
| Story screenshots | compare vs `baseline/` → `tmp/story-shots/085/r2-after/` (chat 22, markdown 9, app-shell 25 stories × 4 = 224): markdown 36 / 36 identical; app-shell 4 differ (*Full Height Nav*, *Signed In Large Text English* 360 D, *Wide Page* 1 px: known noise); chat 58 differ: clock column and caret only (as r1), except *With Markdown* 360 (expected F-1: the table keeps its words and scrolls). New stories vs r1 `new/` → `r2-new/`: 27 / 36 identical; differ as expected: bottom bar 360 (F-3), *Message Footer DE* 360 (F-1), *Header End DE* 1280 (N-4), month-grid *Keyboard* 1280 D (2 px). axe: `r2-axe/`, 32 shots, 0 violations |
| `node tools/compat/check-angular-majors.mjs --only=22` | PASS (Angular 22.3.3), 0 failures |

## Deviations from the design

| Item | Design | Built | Why |
|---|---|---|---|
| retry icon | `refresh` | `arrow-path` | `refresh` is not kit-inline; `arrow-path` is (same meaning, no lazy load) |
| state line indent | `16 + 12 px` | `calc(24px + 0.5rem)` = 32 px | the row's file icon is 24 px with an 8 px gap: 32 px puts the line under the name, as the sketch shows |
| month names | `Intl.DateTimeFormat(locale, { month: 'short' })` | German: format form via `formatToParts({ day, month: 'short' })`; other locales: as designed (r2, N-3) | the German stand-alone form gives „Mär“, „Sep“; the format form gives the design's „März“, „Sept.“ |
| table tab stop (r2) | — | overflowing `lc-markdown` table wrappers get `tabindex="0"` + inset ring | F-1 made them scroll: axe `scrollable-region-focusable`, WCAG 2.1.1; **needs the designer's agreement** |
| chat focus | — | Send by button moves focus to the field also without `stoppable` | design §3.4 (changelog *Fixed*) |
| file upload | — | remove button disabled while `disabled` | design §4 |

## Changelog draft

**3.61.0** — Kit pieces for finance-intelligence's agent window and supplier costs and life-os's statement import: a stop button and a footer per message in `lc-chat`, a filled right column and a bottom bar in the shell, a current row in `lc-table`, per-file states in `lc-file-upload`, the new `lc-month-grid`, and three backlog fixes. Gap IDs: datenlandkarte-prove-2026-12-12 rows 1–2, kosten-prove-2026-12-14 row 1, fragen-2026-12-15 rows 2–9, ST-1…ST-9, 084-B1…B3. No API breaks; see *Migration* for three deliberate default changes.

### Added
- **`lc-month-grid`** (ST-2, entry `@lifecorner/angular-ui-kit/month-grid`): twelve month buttons with a state as shape and word (covered dot, missing ring with a dashed cell, before dash, neutral), names like „März 2026, fehlt“ (short stand-alone month names per `locale`, German „März“, „Sept.“), 3 / 6 / 12 columns by container width (360 px: 3 × 104 px, 200 % text still 3), one Tab stop with arrows, `monthClick`, `stateLabels`, `locale`; all 12 cells prerendered.
- **`lc-chat`** (fragen rows 4–5, 8–9): `stoppable` + `stopLabel` + `stopRequest` (the send button becomes a 12 px-square stop button in place), `#messageFooter` under finished messages, `actionSize` (`'touch'`: 44 px below 1024 px), `characterCountFrom`, `--lc-chat-content-*` hooks for headings, lists and tables.
- **`lc-app-page asideFill`** + `--lc-app-page-aside-top` (fragen): from 1280 px the named right column sticks below the header and fills the viewport, its last child (a chat) takes the free height. **`lc-app-shell [shell-bottom-bar]`** + `--lc-app-shell-bottom-bar-bg/-radius` (ST-6, fragen): a bar 8 px above the bottom nav, added to the clearance; bottom toasts end 16 px above it (360 px, 200 % text: the bar's top 581 px from the bottom, the toasts' inset 581 px).
- **`lc-table currentRowKey`** (kosten-prove row 1): `aria-current="true"` and a 3 px `--color-primary-600` bar at the row's start (RTL right, `Highlight` in forced colours).
- **`lc-file-upload`** (ST-1, ST-3, ST-5, ST-6, ST-7): `fileStates` with words, bars, a count line and a retry button (`fileRetry`), `showRejections` + `rejectionLabels`, `maxFiles`, `rejectEmptyFiles`, `showRestrictions`, public `open()`, `{name}` in `removeFileAriaLabel`.
- `lc-switch describedBy` (datenlandkarte row 2), `lc-toolbar inset` (fragen, ADR-0047), `lc-drawer [drawer-header-end]` (fragen), `lc-next-step-card secondaryDisabled` + `secondaryDisabledReason` (ST-9), `ICON_ARROW_UP` (datenlandkarte row 1; 159 constants).

### Changed
- `lc-chat` counter numbers follow `locale` (default `de-DE`): „3.612 von 4.000 Zeichen“ (was „3612 von 4000“).
- `lc-next-step-card actionsLayout="stacked"` with built-in actions: primary (or link) first, secondary below (ST-8), as `actionsStyle="equal"` already did.
- `FileUploadRejectionCode` gains `'empty'` and `'count'` (only emitted with the new inputs).
- Docs: the MCP shows `ListItem`'s inherited `busy`, `disabledReason`, `tooltip` (ST-4).

### Fixed
- `lcTooltip` stays inside the viewport: at 360 px and 200 % text the first *On Icon Buttons* tooltip ended 3.1 px past the edge, now 0.4 px inside; fitting tooltips are unchanged (084-B1).
- `lc-empty-state iconTone="primary"`: the circle is 48 px at every text size (was 96 px at 200 % around a 24 px icon), identical at 100 % (084-B2).
- The package no longer ships the 11 style specs (462 → 451 files before the new entry) (084-B3).
- `lc-chat`: sending by the button no longer leaves the focus on `<body>`; it moves to the field.
- `lc-chat`: a Markdown table in a message keeps its columns and scrolls inside the bubble (fragen row 6); the bubble's `word-break` had squeezed it to 276 px with words cut („Beratun-g“); now 367 px in a 276 px column at 360 px. `lc-markdown`: a table wrapper that scrolls is a tab stop (WCAG 2.1.1), one that fits is unchanged.
- `lc-markdown` task lists (WCAG 4.1.2): each checkbox is named by its item's text through `aria-labelledby` (was nameless: axe `aria-toggle-field-name` on 4 + 3 + 4 checkboxes in *Default*, *GFM Features*, *Compact*); state and disabled as before, links in the label stay links, ids are unique per instance, also with `sanitize=false`.
- `lc-chat`: figures in right-aligned Markdown table columns stay on one line („1,20 Mio. €“, was three lines at 360 px; the table scrolls). `lc-markdown`: a table that widens on its own (font swap, image) now also turns its wrapper into a tab stop.
- `lc-markdown` nested lists (fragen-2026-12-15 AC-16, the agent window's model output): a list line indented two or more spaces under an item (a tab counts four) is now a list inside that item, `ul` or `ol` by its own marker, task items included; markers disc › circle › square, indent 24 px (chat 17.5 px). It rendered as literal „- davon …“ text after the list. Markdown without indented list lines renders byte-identical.
- `lc-chat`: the live region reads a Markdown message without its syntax („IT-Kosten“, not „## IT-Kosten“; no `**`, `|`, link URLs); plain messages as before.

### Migration
- An exhaustive `switch` over `FileUploadRejectionCode` needs cases for `'empty'` and `'count'`. A test that pins the old stacked order of `lc-next-step-card` or the ungrouped counter text must change.
