# Build 092, part b4: charts, gantt, log viewer, pipeline, stat trend, icons, tools and internals

- **Branch:** `feat/4.1-part-charts`, from `main` `70d8b2aa`, in `/private/tmp/claude-501/s/848252033318/scratchpad/wt/charts`
- **Designs:** `design-b4.md` (AC-62 to 75, 82, 93, and *Enlarged text: the rules*), `design-b6.md` §2, §8, §9 (AC-108, 99, 100), row 4 of `design-large-text.md`
- **Joined** in four steps on 2026-12-27: `f3461e53..638fa05c`, `3fd226e6..88819c76`, `88819c76..627ae9a9`, and with round 1 of the review `8134e204..e85b5f34` (04:58). The hashes in this file are the joined ones (*Join*), apart from three states that gates ran on.
- **Storybook for round 2:** `/private/tmp/claude-501/s/848252033318/scratchpad/wt/charts/dist/storybook/angular-ui-kit`, built from `e85b5f34`, the joined state. It stays in place.
- **Not in this part:** the foldable sections of `lc-sidenav-placeholder` (AC-73, story `foldable-sections`). They are built with the sidenav.

All criteria of the part are built and meet their values, now AC-3 as well. No API break, no new dependency. `CHANGELOG.md`, the version, both READMEs and `CLAUDE.md` are unchanged. **One line is left for the owner:** the row for `CLAUDE.md` (AC-71), see *Open*.

"360@32" is a 360 px window with a 32 px root (200 % text). Pairs of ratios are light / dark. "Reduced" means `prefers-reduced-motion: reduce`.

## Round 1 of the review (`review-b4.md`)

| Finding | Built | Measured |
|---|---|---|
| R-B4-1, `f1bfda7b` | the next section | the five checks pass |
| R-B4-2, `e85b5f34` | `.lc-gantt__month-label` is `position: sticky`, 8 px after the start of the window; one sentence in the two stories | "Nov. 2026" 8 px after it at 360@16 and 1280@16, 16 px at 360@32 and 320@32, in three engines; no scroll position without a name; at `scrollLeft` 0 no name moved. On the demo's project plan the same at 360@16, 360@32, 320@32 and 1280@16 |
| R-B4-3, `e85b5f34` | with enlarged text the word over the names breaks as they do | "Aufgaben" on two lines inside its column, 20.5 px free at 320@32, 38.5 at 360@32 |
| R-B4-4, `e85b5f34` | the rim of a bar in `--_tone-mark`, 2 px under the pointer | at least 4.24 / 4.25 : 1 on the card, 4.10 / 4.12 on a weekend, 3.63 / 3.36 on its own ground (before 1.46 to 1.65 / 1.59 to 1.85). Forced colours: the same in 84 bars. No box moves: 1,720 elements at 360 and 1280 px in both themes, only the month name where the timeline is scrolled |
| R-B4-5 | the first developer joined the same line as `61518eff` while I was building it; mine is dropped | 14 log stories at 360 px, reduced: only `streaming` moves |
| R-B4-6, `4dd6fed7` | as designed, **with one addition:** the step upwards counts from the last `scroll` event *or from the log's own last scroll to its end* | 0 px from the end after 16 → 24 → 32 → 16 px, after loading, in another window and with a filter, in three engines (Safari's 8 px in `large-buffer`, *Backlog* 7 of the review); no jump button, no `scrollStateChange`. The first step of the wheel leaves the end, the button leads back |

**Why the addition to R-B4-6:** with several lines a frame the log scrolls itself again before the event of its last scroll arrives. The rule as written compared with the older position and held the reader at the end in Chromium: at 5 lines a frame for three steps of the wheel, at 100 for good. 4.0.0 let go at the first step. With the addition Chromium does so again under six streams (one line every 250 ms to 100 lines a frame), reduced and not. Firefox and Safari's engine behave as in 4.0.0, see *Found outside this part*, queue 1.

## Enlarged text in the charts

The rules of `design-b4.md`, *Enlarged text: the rules (27 December)*, and row 4 of `design-large-text.md`, `f1bfda7b`. The rules for names, values and drawings count only while the text is larger than at 100 %.

| Chart | At 360@32 before, in 4.0.0 too | Now |
|---|---|---|
| area, line | neighbouring names up to 10.5 and 12.7 px over each other, the first one over the zero of the axis | every second, third … name, 4 px apart and lower; both side bands hold half of their name |
| heatmap | column names up to 30.6 px over each other | names in steps; the column of the row names grows; the values as large as the widest one has room for |
| gauge | the value up to 33.9 px over the ends of the scale, the label 21.9 px | the drawing grows as a whole: `md` 160 → 296 px (256 at 320@32, 320 at 1280@32), `lg` 220 → 296 (440 at 1280@32), `sm` 100 → 200 |
| donut | "4,210" 107 px wide in a hole of 89 px | the same: `md` 140 → 280 px (256 at 320@32), `lg` 200 → 296 (400 at 1280@32), `sm` 96 → 192 |
| stacked bars | names up to 10.3 px and totals up to 30 px over each other, row names up to 36 px outside | steps counted from the `emphasized` column, which always keeps its name and its total; bands for the row names and the totals; a value only in a segment with room for it |
| waterfall | values up to 65.8 px over each other | rows, also with `layout="columns"` |
| legends | entries up to 52.9 px outside, page +21 px (at 320@32 92.9 and +61 px) | a long name wraps inside its entry, a value without room beside it stands below, at its start |

**"What a check has to find"**, in Chromium:

| | Result |
|---|---|
| 1, 2 | `over.mjs`, 59 stories of the seven charts at the five sizes, 295 views: no text over another, none outside its chart, page overflow 0. What stays is what the design names: the ends of the gauge's scale by the same share of its width as at 100 % (`md` 6.3 of 160 px, 12.6 of 320), and at 360@16 `horizontal` 4.2 px, `negative-values` 5.4 px and five pairs of values in `german-cause-names`. Run again on the joined build: the same |
| 3 | 236 comparisons (59 stories, 360 and 1280 px, 24 and 32 px): the same DOM after a change on the open page as after loading with that size, and the way back too |
| 4 | 101 older stories of the 12 components, 360, 1024 and 1280 px, light and dark, 606 shots: every story of the seven charts is identical to 4.0.0. The others are identical too, apart from the gantt chart (R-B4-2, R-B4-4) |
| 5 | `chart-large-text.spec` (87 tests: `emphasized` at every step, three-digit values in cells of 31 px, bands, steps, the waterfall's change to rows), `chart-prerendered.spec` (8: the prerendered HTML is the one at 100 %), `chart-axis-names.spec`, `chart-columns.spec`. With the rules taken out, 13 and 33 tests fail |
| Row 4 | the demo's `/costs`, German, touch: page +0 at 360@32 and 320@32 (before 10 and 50 px), legend 34…326, 372 px high, and 34…286, 411 px; "Dachbegrünung" 60…241 on one line, its value 60…173 below, the mark on the first line. All as in the design's row. At 360@16 every entry on one line |
| Also | legends with a word of 29 letters at 320@32 and 360@32: 56 views, no entry outside its chart · the six new chart stories, axe: 36 shots, 0 violations · 59 stories in Safari's engine: no page error |

**What adds to the rules or reads them more closely:**

1. **Legends of the donut and the stacked bars, entries with a value.** `min-inline-size: 0; overflow-wrap: anywhere` alone left names of one or two letters a line beside a long value (624 synthetic entries, 200 % text: 224 names over six lines, 148 entries outside). The mixin `legend-with-values` puts the value below the name where both don't fit on one line (9 and 120); `design-large-text.md` confirms it. What still stands outside are values wider than the whole line.
2. **This legend rule holds at 100 % too.** An entry that fits doesn't change. In a column narrower than an entry (185.5 px in `legend-at-the-start-de`) the donut no longer forces its column wider; its least width is 145.2 px now.
3. **Legends of radar, scatter, bar chart and term band** break a long word in the same way. They were built the same.
4. **Waterfall:** with enlarged text names wrap also with `wrapLabels="false"`, since rows give them the width. Columns that stay have a top band of 15 + 1.26 × p and names 0.79 × p lower.
5. **Stacked bars, the kept total** rises over the columns it crosses. Horizontal rows lower than a line draw every n-th name and total, counted from the emphasized one; a value there needs the bar's height as well; the ticks stand 0.79 × p lower.
6. **Heatmap:** a name of an edge row moves inside, and the steps count that. A grid whose cells are too narrow for its values already at 100 % keeps that size.
7. **A tick of the axis at the height of a total or a value** gives way where the two meet (`valueOnTick`, shared by bar chart, stacked bars and waterfall).
8. **Widths are estimated on the safe side:** "Dezember 2025" counts as 159 px at 20 px, so at 312 px it ends in "Dezember 20…" by the limit of 25 %, and from 328 px it is whole.
9. **Gauge and donut** are larger, too, in an app that sets a root size above 16 px, because their drawing follows `rem`.

## Files changed

188 files, +6,473/−788 over 17 commits. Paths are below `libs/angular-ui-kit/src/lib/`, each with its specs and stories.

| Files | Change |
|---|---|
| `internal/chart` | `observeTextSize` (AC-62); `chart-columns.ts` (bands, names and values of vertical columns, AC-63, 64, 3); `chart-axis-names.ts` (names under points, a grid and rows, AC-3); `chart-name.ts` (start of every name, AC-65); the legend mixin in `_chart-anatomy.scss` |
| the eleven charts, `lc-bar-chart` | AC-3, 62 to 65 |
| `gantt-chart`, `log-viewer` | AC-66 · AC-3 at 200 % text · AC-73 · `--lc-log-viewer-line-height` · R-B4-2 to 4, R-B4-6 |
| `radar-chart`, `scatter-plot`, `term-band` | a long word in the legend |
| `internal/zoom`, `internal/date` (new, internal entries) | AC-69 for `dependency-viewer`, `document-viewer`, `gallery` · AC-70 for `calendar`, `datepicker`, `date-range-picker`, `gantt-chart`, `internal/chart` |
| `icon`, `icons`, `internal/icon-set`, `menu`, `scripts/generate-icon-names.mjs` | AC-72, 75, 82 |
| `table` | AC-67: `barScales`, one block after `.lc-table__bar-text` |
| `.storybook/{main,preview}.ts`, `tools/components-manifest`, `tools/generate-components-manifest.mjs` | AC-68 |
| `project.json`, `tsconfig.types.json`, `.github/workflows/ci.yml`, 28 spec files | AC-71 |
| `jest.config.cts`, `jest.global-setup.mjs` | AC-70: specs run in `Europe/Berlin` unless `TZ` is set |
| `tools/compat` (one probe, one expectation, the number of entries) | AC-82, AC-69, 70 |
| `docs/internationalization.mdx`, `docs/typography.mdx` | AC-65, 72 · AC-93, 108 |
| `pipeline`, `stat-trend`, the legends of five charts | AC-108, 99, 100 |
| `apps/demo` | reports, costs, overview and project pages pass the new words; `initialView="unfinished"` on the project plan; plain icons on the reports page; square marks for the cost centres |

## Acceptance criteria

Measured on the Storybook build in Chromium; forced colours are emulated, no screen reader was used.

| AC | Covered by | Measured |
|---|---|---|
| 62 | `chart-fit.spec`, `chart-text-size.spec` (seven charts) | root 16 → 24 on the open page at 360 px: gaps between names 13.8, 6.4, 7.8 px, as designed; 13.8 in `wide`, 20.6 and 13 in the new story. The same DOM as a page loaded at 24 px, and as before after going back to 16. No page error in three engines (*Deviations*, 9) |
| 63 | `chart-columns.spec`, `bar-chart.large-text.spec`; `long-names-at-the-edges-de` | every name, value and tick inside the box at 320 and 360 px, 100 to 200 %, LTR and RTL (tightest 1.7 px, a tick). `'thin'` 360@16 Januar April Juli Oktober, 360@32 Januar Juni November, 320@32 Januar Juli · `'axis'` 360@24 Planung, "Gewäch…", "Dachbe…" |
| 64 | the same | no value overlaps another or is covered by a bar. Drawn at 360@32: `wide` 20 42 62 75 · `actuals-and-plan` 48 53 61 · `actuals-forecast-and-plan` 53 63 · `actuals-and-plan-de` 47 · new story 148 159 and 148 162 1.204 · `default` and `actuals-and-plan-negative` all. At 100 % and at 1280 px every older story draws all its values, as in 4.0.0 |
| 65 | `chart-names.spec` (50 tests, written on the code of 4.0.0), `chart-name.spec`, `i18n-labels.spec` | English names byte-identical. 23 German stories: no English word of the kit in any name |
| 66 | `gantt-chart.first-view.spec`; two stories | 360 px: `scrollLeft` 288 (unfinished) and 576 (today), the bar or day 36 px after the edge at every text size, the month's name in view. 1280 px: the timeline stops at its end, the whole bar shows |
| 3 | the specs of *Enlarged text*; `gantt-chart.first-view.spec`, `log-viewer.line-height.spec` | charts: *Enlarged text*. Gantt `german`: rows 63, 138, 84 px at 360@24, 360@32, 1280@32; the two new stories 81, 171, 106 px; every name whole, none over another (*Deviations*, 10). Log: lines 22, 33, 44 px apart, overlap 0 (4.0.0: 5 and 14 px), toolbar and page overflow 0 |
| 67 | `table.bar-column.spec` (4 new) | `bar-footer`: track and zero line of the total 0 px off the rows at 320, 360, 1280 px, 150 % and RTL, 0.2 px at 360@32 (4.0.0: 3.8 and 1.7 px, up to 6.9). The other points of the item are confirmed in `design-b4.md` |
| 68 | `input-rows.test.mjs` (8), `extract-story-data.test.mjs`; manifest step | 0 inputs without a row, a description or a default (4.0.0: 296, 201 and 164). Build: 105.7 s CPU before, 103.0 and 114.8 after, within the noise |
| 69 | `zoom-control.spec`; the specs of the viewers unchanged | entries raw / gzip bytes: dependency-viewer 92,354 / 18,000 (92,674 / 18,075) · document-viewer 47,674 / 7,457 (48,075 / 7,552) · gallery 39,727 / 6,523 (40,189 / 6,608) |
| 70 | `calendar-day.spec` (10, both DST days, a leap day); specs of the five components unchanged | one day pattern and one day length in the kit, both in `internal/date/calendar-day.ts` |
| 71 | `npx nx run angular-ui-kit:typecheck`; `lint` depends on it; one CI step after "Run tests" | 0 errors (4.0.0: 63 errors in 27 specs, and 6 more in a spec of Part A). 26 s of processor time; "below 30 s" by the clock stands open for an idle machine |
| 72 | `icon.mirror-in-rtl.spec` (4); `mirror-in-rtl`, `mirrored-icon-rtl` | `matrix(-1, 0, 0, 1, 0, 0)` only with the flag in RTL, else `none` |
| 73 | `touch-targets.spec`; `log-viewer.line-height.spec` | tools of the log: 38 / 32 / 32 / 39 × 45 px to touch, every drawn face takes its own taps. The other pairs stay, with their reasons in `design-b4.md` |
| 74, 75 | stories; axe | drawer and modal opened: 76 pages, 0 violations, every dialog has a name; `beside-page` is `complementary`. `checklist` and `stack-2` drawn at 20 and 24 px, by name and from their constants |
| 82 | `icon.navigation-icons.spec`, `icons.spec`, `icon.arrow-up.spec`, `icon.trusted-types.spec`; compat probe | five constants, 201 glyphs, paths equal to the Tabler files; no request, no warning, a registered glyph wins. Entry `icons` 102,883 / 19,860 → 105,638 / 20,358 bytes raw / gzip |
| 93 | `typography.mdx` | at 600, 650, 700: title of a card 129.1, 130.6, 132.1 px, total of a table 68.2, 69.0, 69.9; the value of `lc-stat-trend` stays 700. No story changes |
| 108 | `pipeline.wrap.spec` (5 new); `narrow-de`, `long-labels-de` | `narrow-de` at 360 and 1280 px: "Freigege-ben", "Pflan-zung"; "Angebot", "Genehmigt", "September" whole; no line of one letter. 2,460 texts, steps of 33 to 120 px, lines of one letter with `lang` / without: Chromium 0 / 0 (4.0.0: 128 / 341), Firefox 2 / 0 (132 / 343), Safari's engine 0 / 341 (128 / 341, the known limit) |
| 99 | `stat-trend.icon-variant.spec` (8); `plain-icons` | glyph as large as the label: 13 px, 14 roomy, 26 and 28 at 200 %; no ground, no padding; 7.72 / 6.89 : 1 · header 26 → 19.5 px (21 roomy), 22 with a badge · page overflow 0 |
| 100 | `chart-legend-radius.spec` (7); `square-legend-marks` of `lc-stacked-bar-chart` | every mark 2 px (1.998), sizes and colours unchanged; the ten dots of the states stay round. Not set, every chart has its corner of 4.0.0. The same in three engines, light, dark and forced colours |

**How AC-108, 99 and 100 are built:** `hyphens: auto` in the rule of every horizontal label and caption; without a `lang` a text of one word (class `lc-pipeline__word`) breaks into even halves · `iconVariant` (`'tile'` default, `'plain'`), type `StatTrendIconVariant`, class `lc-stat-trend--icon-plain` on the host · the hook `--lc-chart-legend-radius`, one declaration per sheet with today's corner as its fallback. A mark's corner equals the value of the hook; the story sets half of `--lc-radius-mark`.

## Gates

On `f91bfa63`, the same tree as the joined `e85b5f34` (2026-12-27, 04:51 to 04:57):

| Gate | Result |
|---|---|
| Lint, with the type check first | 0 errors, 162 warnings, as in 4.0.0; type check 0 errors |
| Specs of every chart folder, gantt chart, log viewer, `internal`, `src/styles`, `src/testing` and the kit-wide ones | 120 suites, 2,966 tests, all pass. Charts and `internal/chart` 37 / 592, log viewer 4 / 79, gantt chart 2 / 36 |
| Library, production · demo with its prerendered pages | exit 0 · exit 0 |
| Storybook · manifest step | exit 0, 1,709 stories · exit 0, 125 components, 1,875 inputs, none without a row |
| `changelog-draft.md` in place of `CHANGELOG.md`, `neutral-content.spec` | 39 of 39 |
| Demo: `/costs`, project plan, `/reports` at 320@32 and 360@32, German and English | page overflow 0, no text cut. The one hit of the scan on `/costs` is the caption of a table for screen readers, clipped on purpose |
| Demo: the project's log, reduced, six widths, two languages | 0 movements, 0 px from the end |

`tools/` hasn't changed since the first join, so `test:tools` was not repeated.

Earlier states of this part:

| | `aa9b8e6c`, before the first join | `638fa05c`, `88819c76`, `627ae9a9`, joined |
|---|---|---|
| Lint with the type check | 0 errors, 162 warnings | the same, three times |
| Specs | 321 suites, 6,202 tests of every changed folder, `src/styles`, `src/testing`, kit-wide | 161 / 3,535, 84 / 2,377 and 60 / 2,007: the folders both sides change, `src/styles`, kit-wide |
| Library · types of the demo | exit 0 · exit 0 | exit 0 · exit 0 |
| `npm run test:tools` | 133 pass, 0 fail | – |
| The 14 new stories, axe | 84 shots at 360, 1024, 1280 px, light and dark, 56 in forced colours: 0 violations, page overflow 0 | the two of the gantt chart again: 12 shots, 0 |
| Against 4.0.0, at 100 % | 378 older stories, 1,512 shots: 1,490 identical, 12 changed on purpose, 10 noise (four of `all-icons`, which `unstable.txt` lists, the others at most 23 pixels by at most 5 of 255). The log viewer with a fixed clock, 52 shots: 38 identical, 8 with the wrapped toolbar, 6 noise | 151 stories of the charts, 604 shots, all identical |
| Page errors, at load and when the text grows on the open page | – | none: 182 stories in Safari's engine, 18 each in Firefox and Chromium |

The log viewer again on `be4ef11e` (same files as joined), fixed clock, 13 stories, 52 shots: 35 identical, 8 with the wrapped toolbar, 4 of `keyboard-focus` (stable now), 5 noise (at most 36 pixels by at most 6 of 255).

**Open until the joined state of the version:** the full Jest run, the demo guard, the consumer check, all stories against the baseline.

## Stories that change against 4.0.0 (AC-6)

| Story | Differs | What changes |
|---|---|---|
| `charts-gantt-chart--default`, `--german`, `--grouped`, `--no-dependencies`, `--simple`, `--wide-timeline` | all shots | R-B4-4: the rim of the bars. `--german` and `--grouped` also by a few edge pixels where a line crosses the name of the month, which has a layer of its own now |
| `data-display-log-viewer--keyboard-focus` | all shots | R-B4-5: it rests at its end now; in 4.0.0 each shot caught another moment of the loop |
| `data-display-log-viewer--flex-parent`, `--large-buffer`, `--text-hierarchy`, `--app-registers-no-icons` | at 360 px only | AC-3: the toolbar takes a second row, 90 instead of 45 px |
| `data-display-table--bar-footer` | all shots | AC-67: track and zero line of the total |
| `components-icon--inline-set`, `components-icon--icon-constants` | all shots | AC-82: three and five more tiles |
| `components-pipeline--months-de-compact` | at 320 px only | AC-108 |
| `feedback-drawer--beside-page`; `feedback-modal--default`, `--small`, `--large`, `--destructive-confirmation` | attributes only, same picture | AC-74 |

With enlarged text every story of the seven charts can differ; the baseline has no such shots.

**New, 14:** `charts-bar-chart--long-names-at-the-edges-de` · `charts-gantt-chart--initial-view-unfinished`, `--initial-view-today` · `charts-gauge--german`, `charts-heatmap--german`, `charts-sparkline--german` · `charts-stacked-bar-chart--square-legend-marks` · `charts-stat-trend--plain-icons` · `components-icon--mirror-in-rtl`, `--navigation-icons` · `navigation-menu--mirrored-icon-rtl` · `components-button--outline-sizes` · `components-pipeline--narrow-de` · `data-display-log-viewer--line-height-hook`.

## Deviations and additions

Accepted in round 1: 1, 2, 4, 6 (the search field) and 10. New for round 2: the addition to R-B4-6 and the nine points under *Enlarged text*.

1. **Bar chart, a value beside a higher bar (AC-3, 64), `bf1d29f5`:** a bar that comes later is painted over the value before it. With enlarged text, or where values are left out already, a value moves aside until it is 1 px clear, as long as its middle stays over its own bar; otherwise it is left out, and the accessible name keeps it.
2. **Bar chart, values below the axis (AC-3), `bf6e2f5e`:** with enlarged text a value under a negative bar starts below the bar, the room for it grows, and a tick label that the first column's value would meet gives way.
3. **Bar chart, bands:** the right band is also limited to half of the room beside the ticks, and a name in the middle that would leave the box ends in an ellipsis too.
4. **Gantt chart, header (AC-3):** with enlarged text the cell of today spans as many days as its word needs.
5. **Gantt chart, how it knows enlarged text:** a class from the measured text size, not the style mixin, so rows and styles switch together and the prerendered HTML stays as it was.
6. **Log viewer at 200 % text:** the search field shrinks with its row (it moved the viewer 52 px to the left at 360@32), and the log stays at its end when the toolbar takes a second row.
7. **`destructive-confirmation` of `lc-modal`** gets `ariaLabelledBy` as well; it had no name either.
8. **Demo:** an explicit `ariaLabel` replaces the whole generated name. Nine charts on the reports page passed only their card's title there, so it became `chartLabel` and the generated name now has the data. The bar chart on the projects page keeps its own `ariaLabel`.
9. **The report of a changed text size comes in the next frame (AC-62), `88819c76`.** `observeTextSize` reported inside the callback of its `ResizeObserver`; Safari's engine then raised the window error "ResizeObserver loop completed with undelivered notifications", once per page, in seven charts (none in 4.0.0). Now none of 182 stories does.
10. **Gantt chart, names with enlarged text take up to six lines, not four (AC-3, 66), `627ae9a9`.** Of 60 German and English task names at 360 px, 49 are whole in two lines at 100 %; at 200 % 23 of them need five or six, none more.

**Interpretations:** AC-68 compares in the manifest step with the rows of each title's first story, the table the docs page shows; two stories hid described inputs through `controls.include` and are fixed. · AC-69 shares the logic of the zoom, not a component. · AC-70 includes `lc-date-range-picker`; the free typing and the arrow keys of the datepicker and the day columns of the gantt chart keep their own reading. · AC-71 hangs on `lint`. · AC-82 includes the two filled glyphs.

## Changed assertions

| Spec | Reason |
|---|---|
| `log-viewer.component.spec` (2 tests: a reader who scrolled up, the event when the reader leaves) | R-B4-6: they put the log at its end first, because only a way up from there counts as the reader's. The assertions are the same |
| `log-viewer.component.spec`, last test | the hook is read, never declared, so that it works from the host |
| `chart-columns.spec`, the helper of the boxes | it counts the steps from the column that is kept (`keep`, 0 by default); every older test is unchanged |
| `styles/calculated-sizes.spec` | the ratio of names to ticks is read from its new place, `internal/chart/chart-columns`; stacked bars and heatmap are covered too |
| `styles/only-roles.spec` | gauge and donut are two more sheets with a text size from the size of their drawing |
| `styles/density.large-text.spec` | log viewer, donut and stacked bars have rules for enlarged text, too; 22 entries with those of the other parts |
| `pipeline.wrap.spec` (2) | AC-108: `hyphens: auto` stands in the rule of every horizontal label and caption and no longer in the phone rule for five steps. Still once in the sheet |
| `stat-trend.header.spec` (2) | AC-99: the sheet ends with eleven rules added after 3.51, before nine |
| `bar-chart.label-layout.spec` (3), `bar-chart.target.spec` (1) | they count what the chart draws; the hidden measuring span of AC-62 is left out of the count |
| `entries.spec`, `tools/compat/check-entries.mjs` | 11 internal entries (before 9), 133 in all |
| `icons.spec`, `icon.trusted-types.spec`, `icon.arrow-up.spec` | 201 glyphs (AC-82) at that time |
| the 28 specs of AC-71 | types only: bracket access and complete test data, no assertion changed |

## Shared files

| File | Changed here | With |
|---|---|---|
| `datepicker.component.ts`, `date-range-picker.component.ts` | the date helpers come from `internal/date` | fields |
| `docs/internationalization.mdx` | the rows of the eleven charts, the paragraph on charts, one bullet in *Right to left* | fields, sidenav |
| `docs/typography.mdx` | the row of the semibold weight, one paragraph with a code block; one paragraph in *Hyphenation* | Part A, actions |
| `table.component.{ts,scss}`, `table.bar-column.spec.ts` | `TOTAL_WIDTH`, `barScales`, one block after `.lc-table__bar-text`, 4 tests | Part A, rows, frame |
| `styles/density.large-text.spec.ts` | three entries in the list and the count in the title (22, true) | frame, large text, lists |
| `log-viewer.component.ts`, its spec | `onScroll`, `scrollToBottom`; `61518eff` changed the sheet and the spec beside it | first developer |
| `styles/touch-targets.spec.ts`, `i18n-labels.spec.ts`, `entries.spec.ts` | one test, the charts' words, the counts | several |
| `sidenav.{accent,rail-slots,rail-states,section-items}.spec.ts` | types only: complete test data (`icon`, `displayOrder`) and `['gap']` for `.gap`. No source file of the sidenav changes here | sidenav |
| `button.stories.ts`, `drawer.stories.ts`, `modal.stories.ts`; `button.tone.spec.ts`, `card.link.spec.ts` | `OutlineSizes`; `panelRole`; `ariaLabelledBy`; types only | actions |
| `tools/compat/check-angular-majors.mjs`, `check-entries.mjs`, `probe-36.ts` | one expectation, the count, one icon | frame, actions |
| demo: `i18n/{en,de}.ts`, `pages/overview/overview-page.{html,ts}` | the word `total`, `chartLabel` of the band | density |

`lint` runs the type check first now, so new specs must pass `npx nx run angular-ui-kit:typecheck` too, and an input with JSDoc but without a row in the Docs table stops the manifest step with a list.

## Join

By `tmp/092/join.md`, not pushed. First: on `688d0119`, `a265d463` and `f3461e53`; three conflicts, resolved as `build-b3.md` describes, and one in the list of `styles/density.large-text.spec.ts`. Second and third: no conflict. **Fourth, `8134e204..e85b5f34`:** rebased on `61518eff`, `b68885d4` and at last `8134e204`; one conflict, the list in `styles/density.large-text.spec.ts`, where both entries stay and the title counts 22.

| As joined | |
|---|---|
| `a2d1426e`, `59f72ace` | the names of 4.0.0 as snapshots; charts, AC-62 to 65 |
| `bf6e2f5e`, `bf1d29f5` | bar chart: values below the axis, covered values, AC-3, 64 |
| `0ed593bc` | gantt chart, log viewer, AC-3, 62, 66, 67, 73 |
| `ff6b7e47`, `7e7ce951` | mirrored icons, zoom, dates, Docs tables, AC-68, 69, 70, 72; icons, table, docs, demo, AC-67, 74, 75, 82, 93 |
| `2288cd9f`, `c19415d5` | type check of the specs, AC-71 |
| `09385736`, `34d82880`, `638fa05c` | pipeline, stat trend, legend marks, AC-108, 99, 100 |
| `88819c76`, `627ae9a9` | the changed text size in the next frame, AC-62; gantt chart, names with six lines, AC-3, 66 |
| `f1bfda7b` | charts with enlarged text and legends, AC-3, R-B4-1, row 4 |
| `4dd6fed7` | log viewer, R-B4-6 |
| `e85b5f34` | gantt chart, R-B4-2 to 4 |

## Open

**The row for `CLAUDE.md` (AC-71).** The spec asks for it. That file holds the owner's instructions, and no message from the owner asks for the change, so it is not in the branch. For the table *Commands*, after *Lint*:

```
| Types of the spec files | `npx nx run angular-ui-kit:typecheck` (Jest doesn't check them; `lint` runs it first) |
```

## Found outside this part

All of it is in 4.0.0 too. **For the queue** (measured losses):

1. **`lc-log-viewer` with a new line in every frame** (every 16 ms): with the wheel the reader can't leave the end in Safari's engine, and in Firefox only sometimes; from 5 lines a frame in neither. Chromium leaves at the first step, and up to 20 lines per 250 ms all three do. The log's own scroll in the same frame overwrites the wheel's position before an event shows it. A look at the position right before that scroll doesn't help in Safari's engine (tried); the input itself (`wheel`, touch, keys) would be the sign. So the sentence in `review-b4.md` that R-B4-6 lets the reader get away at 60 lines a second in these two engines doesn't hold on a quieter machine.
2. **`lc-progress-ring`, smallest ring at 200 % text:** the text is wider than the ring, "72%" in `all-sizes` by 1.8 px and "25%" in `on-every-ground` by 2.3 px on each side.
3. **Legends of `lc-state-strip`, `lc-month-grid` and `lc-dependency-viewer`:** a word of 29 letters stands 107, 99 and 65 px outside at 320@32; the page gets 57 and 67 px wider with the first two.
4. **`lc-bar-chart orientation="horizontal"` at 200 % text:** the tick labels cross the line of the axis, and rows lower than a line keep every name.

**For the backlog:** the value label of `actuals-and-plan-horizontal` ends 1.9 px (360 px) to 4.1 px (320@32) outside the chart · `lc-bar-chart labelLayout="wrap"` with negative values at 200 % text: a value runs about 7 px into its bar · `lc-stat-trend` names its sparkline only through `sparklineAriaLabel`; the generated summary stays English · a long label of `lc-stat-trend` beside the tile keeps only 20 px free for its 26 px · the jump button of the log viewer wraps into three lines at 200 % text · a graph of `lc-dependency-viewer` fitted to less than 25 % jumps to 25 % on "zoom out".

## For the developers' memory

- No change of the DOM inside the callback of a `ResizeObserver`, not even for a moment: Safari's engine raises the loop error. Do the work in the next frame. Jest, axe and the shots don't show it; listen for `pageerror` in WebKit.
- With reduced motion the foundation sets `transition-duration: 0.01ms` on everything: a size changed by script is read one frame late, so an element whose size is read needs `transition-property: none`.
- A component that scrolls itself in every frame overwrites the reader's step before a `scroll` event shows it. Compare with the position it set last, not only with the last event, and measure with a real wheel in three engines.
- A `position: sticky` element gets a layer of its own in Chromium: a line painted over it differs by edge pixels in a comparison by hash.
- In an SVG chart a later column is painted over the text of an earlier one: measure covered ink, not only text against text. A scan for cut text has to compare heights too (`scrollHeight`), because a line clamp cuts at the bottom.
- Storybook's Angular wrapper writes story `props` that are no inputs over fields of the same name (`this.now is not a function`, only in the browser's console).
- An argTypes row with a `type` gets no inferred control; `controls.include` in the first story hides rows of the docs table.
- A Jest `globalSetup` file must be `.mjs`. As `.cjs` the preset compiles it and in-band runs lose the signal inputs of components declared in specs (`NG0303`).
- Angular writes the classes of a `[class]` string in alphabetical order in nested components: compare with `classList.contains`. A decorative `lc-icon` has no `aria-hidden` on its host; ask the instance (`decorative()`).
- A story that prints the clock compares by hash with a fixed clock. A worker that dies with SIGSEGV under load passes alone.
- `story-shots.mjs` checks the build's age against every file in `src`, spec files too: don't edit specs while a comparison runs. New commit messages without new file times: `git reset --soft`, then commit again.
- `npm run test:tools` needs `npm ci` in `tools/infra` in a new working copy. On Node 24 `node --test` takes a glob, not a folder.

## Changelog

The entries of the first three joins stand in `changelog-draft.md`. New there with the fourth, all finished text:

**Fixed**

- **Charts with text at 200 %**: in `lc-area-chart`, `lc-line-chart`, `lc-heatmap`, `lc-stacked-bar-chart`, `lc-waterfall-chart`, `lc-gauge` and `lc-donut-chart` no text lies over another one any more, and names and values stay inside the chart. Where names have no room, every second (third, …) one is drawn; an `emphasized` column of the stacked bars keeps its name and its total, and the accessible name keeps everything. Gauge and donut grow as a whole, as far as their cell is wide (also in an app whose root size is above 16 px). The values in a heatmap take the size that the widest one has room for, and a waterfall chart with `layout="columns"` changes to rows, as with `'auto'`, when a name would be cut or two values would touch. Before, at 360 px names overlapped by up to 31 px and values by up to 66 px. At normal text size these charts look as before.
- **Legends of the charts**: a long name wraps inside its entry, and in the donut and stacked bar chart a value without room beside its name stands below it. Before, a legend could stand outside its chart: at 360 px with text at 200 % by up to 53 px, which made the page scroll sideways.
- **`lc-log-viewer` with reduced motion**, added to the entry of `61518eff`: While the log follows (`autoScroll`), only the reader leaves its end, with a step upwards, and only then `scrollStateChange` reports `atBottom: false`; so the view also stays at the end when the text size changes on the open page.

**Changed**

- **`lc-gantt-chart`, the rim of the bars** has at least 3:1 on the card, on a weekend and on the bar's own ground, in both themes (before 1.5 to 1.9:1 on the card). It alone shows where an unfinished task ends. It is 1 px as before, and 2 px under the pointer. No bar changes its size.

**Added**, one sentence more in the entry of `lc-gantt-chart initialView`: The name of the month stays in view at every position.

**Compatibility:** among the baselines that move, *Charts and logs* names every `lc-gantt-chart` and chart legends with a name longer than their column, *At large text* the charts. The note on the hidden measuring `<span>` names its nine charts now, with `lc-heatmap` new among them, and says that the `<svg>` of `lc-gauge` has no `width` attribute any more.
