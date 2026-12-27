# Design 092 b4: charts, gantt, housekeeping, three icons, the semibold weight

- **Status:** ready and frozen for the build since the handoff in log.md
- **Spec:** [spec.md](spec.md) — AC-62 … 75, 82 (K4-9) and 93 (K4-21), each with AC-1 … 9. Follows Part A of [design.md](design.md) and contradicts none of it.
- **Change notes:** 2026-12-27: new last section, *Enlarged text: the rules (27 December)*, for the seven charts that AC-3 still found over each other at 200 % text (build-b4.md, *AC-3, open*). Later on 2026-12-27, from the review ([review-b4.md](review-b4.md)): the lines marked "review" in §3 (gantt chart: month name, header, rim of the bars, six lines, today's cell; bar chart: two rules of the build taken over; log viewer: reduced motion and the end of the log) and their checks in §6.
- **Measured on:** the static Storybook of 4.0.0 in Chromium, with the rules below injected ("before" is 4.0.0, "after" the expected result). Scripts in `tmp/092/b4/`, shots in `tmp/story-shots/092/b4/`. Paths without a folder are below `libs/angular-ui-kit/src/lib/`; line numbers are those of 4.0.0. "360@32" is a 360 px window with a 32 px root (200 % text).

## 1. Approach

- **Existing names:** the chart labels follow `lc-bar-chart` (AC-65), the placeholder's folding follows `lc-sidenav` (AC-73). Everything new is an optional input whose default renders as before.
- **AC-62** goes to all seven charts that read the text size once, not only to `lc-bar-chart`.
- **AC-69** shares the logic of the zoom, not a component: the three toolbars differ in order, glyphs, `title`, `type`, wrapper and scoped styles, so one template could not keep their DOM.
- **Found on the way:** `lc-gantt-chart` and `lc-log-viewer` fail AC-3 already in 4.0.0 (lines of text over each other at 200 %). Both are fixed here.
- **AC-67, 74:** all confirmed except desktop 11 (`bar.footer`, 1.6 px off), which is fixed here.
- **AC-82, 93:** three names join the inline set through the generator; the weight stays 600 and gets its documentation.

## 2. Public API

Every row is "(since 4.1)" in its JSDoc.

| Component | Input | Type | Default | JSDoc (first sentence) | German |
|---|---|---|---|---|---|
| all 11 charts | `chartLabel` | `string` | today's word: `Funnel chart`, `Gauge`, `Heatmap`, `Line chart`, `Radar chart`, `Scatter plot`, `Sparkline`, `Stacked bar chart`, `Waterfall chart`. Area and donut: unset = by state (`Stacked area chart` / `Area chart`; `Pie chart` from `thickness` 1 / `Donut chart`) | The words the generated name starts with. An empty string leaves them and the colon out. Not used with `ariaLabel` (gauge: nor with `label`). | Trichterdiagramm, Anzeige, Heatmap, Liniendiagramm, Netzdiagramm, Streudiagramm, Verlauf, Gestapeltes Balkendiagramm, Wasserfalldiagramm, (Gestapeltes) Flächendiagramm, Kreis-/Ringdiagramm |
| all but gauge | `emptyMessage` | `string` | `no data` | Words for a chart, or a series, without data in the generated name. | keine Daten |
| area, line, radar, scatter | `unnamedSeriesLabel` | `string` | `Series {n}` | Name of a series without `name`. | Reihe {n} |
| donut · waterfall | `unnamedSegmentLabel` · `unnamedBarLabel` | `string` | `Segment {n}` · `Bar {n}` | Name of a segment (bar) without `label`. | Segment {n} · Balken {n} |
| radar | `unnamedAxisLabel` | `string` | `Axis {n}` | Name of an axis without a label, drawn and in the generated name. | Achse {n} |
| area, line, scatter, sparkline | `pointsLabel` | `(count: number) => string` | `1 point`, `{n} points` | Number of points in the generated name. A function, because the word changes with the number. | 1 Punkt, n Punkte |
| heatmap | `sizeLabel` | `(rows: number, columns: number) => string` | `n row(s) by m column(s)` | Size of the grid in the generated name. | n Zeilen mal m Spalten |
| area, line · heatmap · sparkline | `rangeLabel` | `string` | `{min} to {max}` · `values from {min} to {max}` · `min {min}, max {max}, last {last}` | Lowest and highest (sparkline: and last) value in the generated name. | {min} bis {max} · Werte von {min} bis {max} · min. {min}, max. {max}, zuletzt {last} |
| line | `noValueLabel` | `string` | `with no value` | Words after the number of points without a value. | ohne Wert |
| scatter | `axesLabel` | `string` | `{x} vs {y}` | How the names of the two axes are joined. | {x} zu {y} |
| gauge | `valueOfLabel` | `string` | `{value} of {max}` | The value and its maximum in the generated name. | {value} von {max} |
| gantt-chart | `initialView` | `GanttInitialView = 'start' \| 'today' \| 'unfinished'` (exported) | `'start'` | Where the timeline stands when it first shows: at the first day, at today, or at the start of the earliest task with `progress` under 100. One day stays visible before it. Made for a phone, where only a few days fit. Applied once; from then on the reader scrolls. | — |
| icon | `mirrorInRtl` | `boolean` | `false` | Mirrors the glyph where the text runs from right to left. For an icon that points sideways, such as an arrow to the next page; the kit's own arrows are mirrored already. | — |
| menu | `MenuItem.iconMirrorInRtl?` | `boolean` | unset | Mirrors `icon` where the text runs from right to left, as `mirrorInRtl` of `lc-icon`. | — |
| icons entry | `ICON_CAR`, `ICON_CAR_SOLID`, `ICON_CURRENCY_EURO`, `ICON_ADJUSTMENTS_HORIZONTAL`, `ICON_ADJUSTMENTS_HORIZONTAL_SOLID` | `LcIconDefinition` | — | generated | — |
| sidenav-placeholder | `collapsedSections` | `readonly string[]` | `[]` | Ids of the folded sections, as on `lc-sidenav`: their items are left out. The section with the current item stays open, and the rail ignores folding. | — |
| log-viewer | CSS hook `--lc-log-viewer-line-height` | length | `22px`, with enlarged text 22/13 of the text size | Exists, but works from the host only since 4.1. Give it in `rem`, so that it grows with the text. | — |

New sentences in the JSDoc of `lc-bar-chart`: `labelLayout` `'axis'`: "Under vertical columns long labels can run into each other; with enlarged text they end in an ellipsis instead, or are left out as in `'thin'` (since 4.1)." · `'thin'`: "The last drawn label ends inside the chart (since 4.1)." · `showValues`: "Values that would run into each other are left out in steps; the accessible name keeps every value (since 4.1)."

## 3. Rules per AC

### Charts (AC-62 … 65)

**AC-62.** A helper beside `observeSvgWidth` in `internal/chart/chart-fit.ts`, for example `observeTextSize(host, report)`: a hidden `<span aria-hidden="true">` in the host (absolute, `visibility: hidden`, `inline-size: 1em`, no height, `font-size: var(--lc-font-size-3xs)`), watched by a `ResizeObserver`. It returns a stop function (called on destroy), ignores a width of 0 (a hidden tab) and does nothing without `ResizeObserver`. The span is only the trigger; the size still comes from `readSvgTextFontPx`. Measured: 10 → 15 → 20 → 10 px for a root of 16 → 24 → 32 → 16 px, the host's box unchanged, silent after `disconnect()`. Places: bar l. 149, area l. 81, line l. 107, stacked bar l. 114, scatter l. 111, waterfall l. 142 (also `_labelFontPx`), radar l. 81. `CHART_LABEL_GAP` stays 4.

**AC-63, 64, vertical `lc-bar-chart`.** Working versions: `tmp/092/b4/bars3.mjs` (rules 1 to 3), `axis6.mjs` (rule 5). W width, n columns, h half the estimated width of a name (`1.04 × estimateTextWidth / 2`), L and R the side bands, k the last drawn name (from 0).

1. **Bands:** `R = max(10, ⌈W − L − (W − L − h_k) · n / (k + ½)⌉)`, `L = max(L of the ticks, ⌈(h_0 − (W − R) / 2n) / (1 − 1 / 2n)⌉)`, four rounds, each at most `MAX_LABEL_SHARE` of W; a name that still has no room ends in an ellipsis. The SVG stays `ltr` in RTL, so both ends hold there too.
2. **`'thin'`:** the step is the first of 1, 2, 3 … at which the drawn names stand 4 px apart, with the bands their own last name needs.
3. **Values:** all of them when they stand 1 px apart; else the first multiple of the names' step at which they do. So a value always stands over a named column.
4. **Room above and below:** with p = tick size − 10 (0 at 100 % text) the top padding grows by `1.26 × p` (values stand up to 21 px above the box at 200 %), and the baseline of the names is `h − 14 + 0.79 × p`, so 8 px stay between the axis and the capitals.
5. **`'axis'` with enlarged text** (p > 0) when names would stand closer than 4 px: shorten each to its column less 4 px when all keep three letters, else thin as in rule 2. At 100 % text `'axis'` stays as it is.

6. **Taken over from the build (review):** with enlarged text, or where values are left out already, a value also keeps 1 px clear of the bars and targets of the other columns, and a value under a negative bar starts below its bar, where the room grows with it (build-b4.md, deviations 1 and 2).

Horizontal charts and `'wrap'` don't change. With the real text widths the 12 vertical stories keep the geometry of 4.0.0 at 360 and 1280 px, and at 360@24, 360@32 and 320@32 every name stands inside the sides (tightest 1.6 px) with values 7 px apart or more (review: the values over a bar that ends at the top tick stand up to 5.4 px over the box, never more than in 4.0.0). Before: names −17.8 px (`wide`) and −16.6 px (`wide-axis-labels-de`) at 360@32.

**AC-65.** One helper in `internal/chart` builds the start of every name: word and detail → `word (detail): `, word only → `word: `, detail only → `detail: `, neither → nothing. The detail is the series list of the stacked bars and `axesLabel` of the scatter plot. "{name} (no data)" of a series takes `emptyMessage` too; the line chart joins `pointsLabel(k) + ' ' + noValueLabel`. Write the snapshots first, on the unchanged code: per chart the default, the empty case, an unnamed entry, one point and several (model: `i18n-labels.spec.ts` l. 863).

### Gantt chart (AC-66, AC-3)

`scrollLeft = max(0, x − columnWidth)`, x = the left edge of today's column or of the earliest unfinished bar; at once, without animation and without moving the focus. It runs once, as soon as there are tasks and the timeline has a width (tasks that load late, a hidden tab). Nothing unfinished → as `'start'`; today outside the timeline → the nearer end. The prerendered HTML doesn't change.

```
360 px, 4.0.0                                360 px, initialView="unfinished"
| names 148 px | 178 px of 1980 px |         | names 148 px |36|██████████████|
|              | 1 of 7 bars       |         |              |  the open bar   |
```

**The month's name stays in view (review, R-B4-2, a gap of this design):** a first view that starts inside a month left the month row empty, because the name stands at the start of its month: 531 (today) and 243 px (unfinished) before the window. `.lc-gantt__month-label { position: sticky; inset-inline-start: 0.5rem; }`: 8 px after the window's start (16 at 200 %); it leaves with its month and keeps 9 px to the next name. At `scrollLeft` 0 no name moves, so the older stories stay hash-equal. Tried in Chromium, Firefox and WebKit at 100 and 200 % text.

**The rim of the bars (review, R-B4-4; in 4.0.0 too, so log.md says whether it comes with 4.1.0 or with the next bundle):** the end of an unfinished bar is seen only by its rim, and `--_tone-line` has 1.46 to 1.86 : 1 on the card (WCAG 1.4.11 asks for 3). Rest `inset 0 0 0 1px var(--_tone-mark)`, hover `inset 0 0 0 2px var(--_tone-mark)`; ground, focus and forced colours stay. No box moves.

| Rim on | neutral | primary | success | warning | danger | info |
|---|---|---|---|---|---|---|
| card, light / dark | 4.25 / 4.57 | 6.31 / 6.88 | 4.30 / 4.88 | 4.35 / 4.85 | 4.76 / 4.25 | 4.67 / 4.59 |
| weekend column | 4.10 / 4.43 | 6.09 / 6.68 | 4.15 / 4.74 | 4.20 / 4.70 | 4.60 / 4.13 | 4.51 / 4.46 |
| its own soft ground | 3.72 / 3.62 | 5.42 / 5.59 | 3.63 / 3.87 | 3.68 / 3.84 | 3.99 / 3.37 | 3.97 / 3.64 |

**Enlarged text.** Before, at 360@32: names are up to 65 px high (one is cut and needs 95 px) in 42 px rows and lie over the next name; group rows (32 px) cut their label (35 px). Only while t ≥ 1.25 (a 20 px root), with t = the observed size of AC-62 / 10:

- Row height = `max(rowHeight × t, tallest name + 8 px)`, the same number for names, bars, arrows and today's line; group rows `32 px × t`; the bar keeps the height it has in a `rowHeight × t` row and stands centred.
- Names take up to six lines instead of two (review: four cut a name of the new stories), with 12 px padding on both sides (the header too). The full name stays in `title` and in the bar's name.
- Today's cell spans as many days as its word needs (review: from the build, "Heute" was cut). The header's word breaks like the names (review, R-B4-3): `.lc-gantt--enlarged .lc-gantt__labels-header { hyphens: auto; overflow-wrap: anywhere; }`; before, "Aufgaben" stood 12.6 px over its column at 320@32.
- `german`, tallest name → row: 49 → 63 px at 360@24, 130 → 138 px at 360@32, 65 → 84 px at 1280@32.

### Log viewer (AC-73, AC-3, AC-1)

| Before | Rule | After |
|---|---|---|
| Tools 28 × 28, 4 px apart, 44 px layers: the last 4 px of a button trigger its neighbour | Below 1024 px a layer ends in the middle of the gap: `tool-btn + tool-btn::before { inset-inline-start: -2px }`, `tool-btn:has(+ tool-btn)::before { inset-inline-end: -2px }` | 38 / 32 / 39 × 44 px, every drawn face takes its own taps, no pixel changes |
| 320 px: the toolbar overflows by 19 px (`default`), 23 px (`touch-targets`) | `flex-wrap: wrap; row-gap: 16px` on `__toolbar` and `__toolbar-left` | 0; two rows, 89 px. 360 px unchanged (45 px) |
| 360@32: overflows by 132 to 197 px, the last level pill is cut off | In `mix.enlarged-text` also `__toolbar-right` and `__levels` wrap; below 1024 px the pills are 44 px high | 0 at 360@24, 360@32, 320@32; 1280@32 unchanged |
| Lines keep 22 px and lie over each other by 5 px (root 24) and 14 px (root 32), also at 1280 px | Line height with enlarged text `calc(22em / 13)`: 33 and 44 px | 0 px overlap |
| `--lc-log-viewer-line-height` is declared on the inner root, so setting it on the host does nothing, though the JSDoc and a story say so | Read, never declare: `var(--lc-log-viewer-line-height, <private default>)`. The component measures a rendered line instead of the property's text, and again when the text size changes | the hook works; the assertions in `log-viewer.component.spec.ts` l. 492–494 follow for this reason |
| 360@32 with `height="200px"`: no line fits, and the jump button lies over the pills | With enlarged text the root takes `min-block-size: min-content` and the output at least three lines | the button stays in the output |
| Review, R-B4-5: with reduced motion the foundation gives every property a transition of 0.01 ms, so the `transform` of the rendered window comes a frame after its lines. At 360 px, where the toolbar takes its second row after the first layout, the log then jumps 44 px up and down in every frame and never rests (`keyboard-focus` 220 px, also at 1280 px and in 4.0.0) | `.lc-log-viewer__window { transition-property: none }`, as the spacer has it | 0 movements at rest; at the end after loading, in another window and with a filter, in three engines |
| Review, R-B4-6: with reduced motion the lines get their new height in steps, and a `scroll` event in between counts as the reader's: `default` ends 558 px (24 px) and 1162 px (32 px) above its end and stops following | Only the reader leaves the end. While the log follows (`autoScroll`), `onScroll` turns `atBottom` off and emits `scrollStateChange` only if `scrollTop` is lower than at the event before **or than where the log last scrolled itself to its end**, and `scrollHeight` is not. The part in bold comes from the build (round 2): with several lines a frame the log scrolls again before the event of its last scroll arrives | 0 px from the end at 24, 32 and 16 px, no jump button; the first step of the wheel upwards still leaves the end (in Firefox and in Safari's engine, as in 4.0.0, not with a line in every frame: queue) |

### Pairs of targets that stay (AC-73, WCAG 2.5.8; 360 px, touch)

| Pair | Measured | Reason |
|---|---|---|
| Log viewer tools | 28 px, centres 32 px apart, so 44 px wide layers don't fit | Size ≥ 24 px. Entry in `styles/touch-targets.spec.ts`, "controls whose neighbours leave no room for 44 px" |
| `lc-dependency-viewer` tools | 36 px, 6 px apart; the layers share the middle 2 px of the gap | Size ≥ 24 px; no face is covered |
| `lc-tree-view` chevron | 20 px in a 44 px row; no other control beside it | Equivalent: the row does the same |
| `lc-sidenav` row and its action | 28 px with a 44 px layer; covers the last 4 to 8 px of the label's box, never the chevron; the row keeps ≥ 111 × 44 px | Size ≥ 24 px |
| `lc-gantt-chart`, neighbouring rows | 26 px bars; the 44 px layers in 42 px rows share 2 px, 8 px away from each bar | The target is the data; size ≥ 24 px |
| `lc-scatter-plot` points | 24 px; one pair 18.7 px apart (`basic`), one 16.7 px (`narrow-container`); each drawn dot takes its own taps | Essential: the place is the data |
| × of a wrapped `lc-tag-input` tag | 24 × 24 px; rows 30.8 px apart, no overlap | Size = 24 px |

**`lc-sidenav-placeholder`, foldable heading.** Today it draws the 28 px heading for every section, so the swap moves the page by 8 px (1280) or 16 px (360) per foldable section. For `item.collapsible`: `h2.lc-sidenav__section-title--foldable > div.lc-sidenav__section-toggle` with the bar of the title and a 16 px square for the chevron. The box rules of the toggle (`sidenav.component.scss` l. 925–960, `items-sm-rest` in `_sidenav-docked.scss`) move into the mixins both components include. Build it on top of AC-24, which edits the same mixins, and together with AC-76 and 77 (same template, `design-b5.md`): their measurement of equal rows needs this heading.

### Confirmed on 4.0.0 (AC-67, 74, 75), and one fix

**Fix, desktop 11 (`bar.footer`):** in `data-display-table--bar-footer` the footer's zero line is 1.6 px off and its track 3.9 px narrower, because `1ch` is wider in its semibold (69.97 against 66.14 px). Rule (`table.component.scss` `.lc-table__bar-text`, `barScales` l. 1493): the amount box has the same width in the rows and in the footer, counted in the `ch` of the regular weight; the text stays semibold, and with `bar.footer` the footer's amount counts for that width × 1.08 (its semibold is 1.058 times as wide, 1.071 times at a weight of 650, AC-93).

| Item | Seen | Item | Seen |
|---|---|---|---|
| Desktop 6 | role `complementary`, named, no `aria-modal`, nothing inert, the page scrolls | 090-s1 | outline 2 px solid `Highlight` in forced colours |
| 7 `WaterfallItem.color` | light 5.85, 6.31, 3.83, 5.77 : 1 on the ground, dark ≥ 3.75, on a row's track ≥ 3.16 | CC-4, 16 | border 4.25 / 4.57 : 1 on the card, text on hover 16.05 / 8.94 : 1 (more in design-b1.md) |
| 8, 15 | open rows have a pointer and a tab stop, others none; `focusRow(id)` reaches its row | CC-12 | xs, sm, md, lg: compact 24/32/36/44 px, roomy 28/38/44/52, touch 44/44/44/48 |
| 9, 16 | panel 267 = 267 px at window heights 300 and 800; head 75 px loading and loaded, `aria-busy` | DP-1 | hook at 12 px works (default 17 px) |
| 10 pipeline `sm`, 360 px | all words of `months-de-compact` on one line, "Freigegeben" 70.7 px in 83 px | DP-2 | neutral card = `--lc-surface`, border = `--lc-hairline`, both themes |
| 12 `showTargetLabel` | middle = the mark; at 160 px 0…33, 101.7…149.3 and 112.4…160 px for targets 0, 112, 120 | DP-14, 5, 21 | `--color-warning-700` and the horizon absent (DP-12 in design-b1.md) |
| 13 quiet primary bars | row, hover, selected: light 3.69, 3.38, 3.17; dark 4.49, 3.98, 3.64 | DP-15 | one row at 100 %, two at 360@32, three at 320@32, no overflow |
| 14 `group` · 17 bodies | one legend entry per group, marks ≥ 3.72, text ≥ 6.89 · long bodies are a named tab stop | G-CC-icons | all 196 glyphs of 4.0.0 drawn, `checklist` and `stack-2` from their constants too. With AC-82 the number is 201 |

Side fixes in stories: `feedback-drawer--beside-page` passes `panelRole` undefined, so its panel has no role → `'complementary'`; Default, Small and Large of `lc-modal` have no name → `ariaLabelledBy`.

### Tools and internals (AC-68 … 72)

- **AC-68.** Before: of 1,671 inputs with a description 296 have no row, 201 rows have no description, 164 no default. `preview.ts` gets `argTypesEnhancers`; the data (0.5 s to read, 106 KB gzip) comes from `extractComponentApi` / `toComponentMeta`, keyed by class name (found for all 123 titles in the static build), made when Storybook starts or builds, not committed. The story's own argTypes win field by field and its rows stay first; new rows follow in source order with `description`, `table.type.summary`, `table.defaultValue.summary` and the required mark, `control: { disable: true }`, no `args`, no `action`, so stories render as before. The merge is a pure function with a test in `test:tools`. The comparison with the built `index.json` stands in `tools/generate-components-manifest.mjs`, which CI runs after the Storybook build (`test:tools` runs before it): exit 1 when a described input of a story's component has no row.
- **AC-69, `internal/zoom`.** A small class or factory: `level` (writable signal in percent, not clamped, because `fit()` sets free values), `factor`, `text` (through `percentText`), `in()`, `out()`, `by(step)`, `reset()`; options `min` 25, `max` 300 (dependency viewer) or 500, `step` 25 (wheel 10). The viewers keep markup, classes, text inputs and the field names their specs use (`zoom`, `lightboxZoom`); the reset of the dependency viewer stays `resetView()`. Entries of 4.0.0 in `fesm2022`, raw / gzip bytes: dependency-viewer 92,674 / 18,075 · document-viewer 48,075 / 7,552 · gallery 40,189 / 6,608.
- **AC-70, `internal/date`.** Reads and writes `YYYY-MM-DD`, `toDate`, `dayNumber`, `daysBetween`, `addDays`, `isSameDay`, start of the day. Replaces calendar l. 139 and 555–571, datepicker l. 111–122, 1661, 1677, gantt l. 69–79 and 373, `chart-marks.ts` l. 15 and 38–53 (which keeps exporting them), date-range-picker l. 459–464. Keep today's difference: calendar and gantt roll an impossible day over (2026-02-31 → 3 March), datepicker and charts refuse it. The DST spec needs the zone before Node starts: `globalSetup` with `process.env.TZ ??= 'Europe/Berlin'` in `jest.config.cts` (inside a spec it has no effect, and CI runs in UTC). It asserts the zone first, then 2026-03-29, 2026-10-25 and 2028-02-29.
- **AC-71.** `npx nx run angular-ui-kit:typecheck` with a config of its own; tried with `tmp/092/b4/tsconfig.types.json`: 69 real errors, no configuration errors, 8 to 10 s. `lint` gets `dependsOn: ["typecheck"]`, so the local gate has it without a change in `.claude/`; one CI step after "Run tests" in the same job; a row in the commands table of `CLAUDE.md`. Fix with bracket access (`component['field']`) and complete test data, not with `any` or `@ts-ignore`; no assertion changes.
- **AC-72.** The flag puts a class on `.icon-container` (without it the class string stays as it is) with `&:dir(rtl) { transform: scaleX(-1); }`. The kit's own arrows keep their rules and don't use the flag.

### Icons and weight (AC-82, 93)

**AC-82.** Append `'car', 'currency-euro', 'adjustments-horizontal'` to `INLINE_TABLER_NAMES` in `scripts/generate-icon-names.mjs`, after `'palette'`, and run it; nothing is typed by hand. The Tabler set has a filled `car` and `adjustments-horizontal` but no filled `currency-euro`, so five constants arrive (§2). "Equal to the asset" means its paths: class, size and the empty 24 × 24 path are left out, as in every inline glyph.
- **Counts, for this reason only:** 196 → 201 in `icons.spec.ts` (four places and the list), the comment in `icons/index.ts` and the text of the story *Icon constants*; 197 → 202 in `icon.trusted-types.spec.ts`; the list in `icon.arrow-up.spec.ts` l. 41 gets the three names. The 196 keep their order and markup.
- **A registered glyph wins** already (`icon.component.ts` l. 456); a test with a glyph of the app's own under `car` holds it.
- **Consequence:** with `unregistered: 'placeholder'` an app that draws one of the three without registering it saw a fetched glyph in 4.0.0 and now sees the placeholder, with the warning that names the constant. The same happened with every name that joined the set (3.22, 3.42). It gets a line under *Compatibility*.

**AC-93.** No style changes. Measured in Chromium on macOS (system font San Francisco, a variable font; `tmp/092/b4/weight.mjs`), width in px, the computed weight is the set one:

| Text | 600 | 650 | 700 |
|---|---|---|---|
| Heading: title of a card, 16 px, "Project Overview" | 129.1 | 130.6 | 132.1 |
| Value: total in a table, 14 px, "€453,800" | 68.2 | 69.0 | 69.9 |
| Reads bold: page title · value of `lc-stat-trend` · of `lc-summary-band` | 81.8 · 100.6 · 186.0 | the same | the same |
| For comparison, a static font (Avenir Next), 16 px, 25 characters | 225.5 | 235.8 | 235.8 |

So 650 is a weight of its own here and makes a text 1.3 % wider at most (the charts reckon with 4 %); a static font takes the next heavier face, and semibold looks like bold. The page for the weights is `docs/typography.mdx` itself (*Design Tokens/Typography*). In "Weight, line height, font" the row of the token says "Headings below the page title, names of groups, buttons, table heads and totals, the current entry" (field labels read `medium`), and this follows the table, before the code sample (the new "Hyphenation" stays as it is):

> **Another weight for headings.** `--lc-font-weight-semibold` is 600. Set it after the kit's styles, on `:root` or on a part of the page, and everything that reads it follows: `h2` to `h6`, titles of cards, dialogs, messages and lists, names of groups, buttons, table heads and totals, the current entry of a navigation, and the values on the bars of a chart. Two other weights stay: `--lc-font-weight-medium` (labels of fields, chips, entries of a navigation) and `--lc-font-weight-bold` (the titles of a page and a hero, `<strong>` in your own text, the large figures of `lc-stat-trend`, `lc-summary-band`, `lc-gauge`, `lc-progress-ring` and `lc-donut-chart`). Two parts have a fixed weight: the names in the graph of `lc-dependency-viewer`, because its layout measures them, and `lc-provider-button`, because the provider asks for it.
> `:root { --lc-font-weight-semibold: 650; }` (as a code block)
> A value between two faces shows only in a variable font. The system font of macOS is one: there 650 makes a card's title 1.2 % wider than 600. A static font has no 650, and the browser takes the next heavier face, usually 700, so semibold and bold look the same. Windows and Android were not measured; look at your page there first.

## 4. States, theming, accessibility

- **No new token, no new colour.** The placeholder's shapes use the existing `__shape`. All contrasts are computed (WCAG) from rendered colours, light / dark.
- **States:** empty and unnamed data in the names (AC-65), hidden tabs (AC-62, 66), overflow in the rules for enlarged text. The accessible name is the same at every text size, so what bars, waterfall, stacked bars and donut no longer draw stays in it; area, line and heatmap name only their number and range, as at 100 % (*corrected in round 2 of the review*).
- **Accessibility:** no new tab stop, no live region, no animation. The span of AC-62 is `aria-hidden` and takes no pointer.

## 5. Stories

Sample company, today = 2026-11-17, German ones with `parameters: { lang: 'de' }`.

| Expected ID | Args and content | Shows |
|---|---|---|
| `charts-bar-chart--long-names-at-the-edges-de` | `showValues`; `'thin'` with Januar … Dezember; `'axis'` with Planung, Gewächshaus, Dachbegrünung | AC-62, 63, 64 |
| `charts-gauge--german`, `charts-heatmap--german`, `charts-sparkline--german` | every label input in German; the existing German stories of the other charts get the labels as args | AC-65 |
| `charts-gantt-chart--initial-view-unfinished`, `--initial-view-today` | Dachgarten Morgenbucht: Traglast des Dachs prüfen lassen 2.–4.11. (100 %), Pflanzplan abstimmen 2.–9.11. (100 %), Hochbeete bestellen 9.–20.11. (60 %), Beleuchtung auswählen 20.–27.11. (0 %) | AC-66, AC-3 |
| `data-display-log-viewer--line-height-hook` | `style="--lc-log-viewer-line-height: 2rem"` on the host | the hook |
| `navigation-sidenav-placeholder--foldable-sections` | beside the real `lc-sidenav` like `next-to-the-sidenav`, one section folded | AC-73 |
| `components-icon--mirror-in-rtl`, `navigation-menu--mirrored-icon-rtl` | `arrow-right` with and without the flag, in `ltr` and `rtl`; a menu in `rtl` with one item of each kind | AC-72 |
| `components-icon--navigation-icons` | Tasks `checklist`, Materials `stack-2`, Vehicles `car`, Costs `currency-euro`, Display settings `adjustments-horizontal`, each at `sm` and `md`: by name alone, and registered from its constants with `unregistered: 'placeholder'`; the filled glyph where there is one | AC-75, 82 |
| `components-button--outline-sizes` | outline xs, sm, md, lg in wrappers with `data-lc-density` compact and roomy | CC-12 |

**Demo:** no new route and no coverage row; none for AC-82 and 93 (glyphs and a documented token, nothing a reader sees on a page). The German pages pass the new labels: `reports-page.html` (9 charts), `costs-page.html`, `overview-page.html`, `project-overview.html` (gauge, waterfall); `project-plan.html` gets `initialView="unfinished"`.
**Docs:** `typography.mdx` (AC-93). `internationalization.mdx`: the paragraph on charts (l. 63–65), rows for the eleven charts in *Label inputs*, one sentence on `mirrorInRtl` in *Right to left*.

## 6. Verification

Unchanged stories by hash against `tmp/story-shots/092/baseline` (without `unstable.txt`). Every new story at 360, 1024 and 1280 px, light, dark, `--forced-colors`, and at 360@32 (AC-1 … 3).

| AC | How | Expected value |
|---|---|---|
| 62 | `actuals-and-plan`, `-de`, `actuals-forecast-and-plan` at 360 px, root 16 → 24 px on the open page | gaps 13.8, 6.4, 7.8 px (≥ 6). One story of each of the seven charts: the SVG equals that of a page loaded at 24 px. U: stopped on destroy, 0 ignored |
| 63 | new bar story and all vertical stories at 320@32, 360@24, 360@32, also `dir="rtl"` | every name and value inside the SVG's width. `'thin'` at 360@16: Januar April Juli Oktober; 360@32: Januar Juni November; 320@32: Januar Juli. `'axis'` at 360@24: Planung, "Gewäch…", "Dachbe…" |
| 64 | same shots | boxes of the drawn values disjoint; the name has every value |
| 65 | U: snapshots of 4.0.0 per chart; S: names of all German chart stories | byte-identical; no English word (`data`, `point`, ` to `, ` of `, ` by `, ` vs `, `Series`, `chart`) |
| 66 | the two gantt stories; U: late tasks, nothing unfinished, scrolling by hand afterwards | 360 px: `scrollLeft` 288 and 576, the bar's or the day's left edge 36 px after the window's start. 1280 px: the timeline stops at its end, the whole bar shows. Review: the name of the month 8 px after the window's start in both stories (16 at 200 %), and at `scrollLeft` 0 every name where it was |
| 2 | gantt chart, review: U, the bar's rim reads `--_tone-mark` at rest and on hover; `role-contrast.spec.ts` (l. 114) already rates that role on every ground | rim ≥ 3 : 1 for the six tones, light and dark (table in §3) |
| 3 | gantt `german`, `grouped` and the log stories at 360@24, 360@32, 1280@32 | values of §3; no two names or lines overlap; page and toolbar overflow 0 |
| 67 | `bar-footer` at 360 and 1280 px, rows against the footer | zero line and both ends of the track ± 0.5 px |
| 68 | `test:tools`; manifest step; `tmp/092/b4/c68.mjs` on the new build | noRow, noText, noDefault = 0; build time before and after in build.md, ± 5 % |
| 69, 70 | specs unchanged; grep in the components named in §3 | one zoom step, one day regex, one `DAY_MS`; the three viewer entries not larger; DST and leap days count 1 day each |
| 71 | the command | exit 0, below 30 s |
| 72 | computed `transform` of `.icon-container` | `matrix(-1, 0, 0, 1, 0, 0)` with the flag in RTL, else `none` |
| 3, 73 | log viewer, review: every story with `reducedMotion: 'reduce'` at 360 px; `default`, `large-buffer`, `flex-parent` also with root 16 → 24 → 32 → 16 px, window 1280 → 360 → 320 px, a level filter on and off. U: the window's `transition-property`; a `scroll` event of the layout keeps `atBottom` and emits nothing, one of the reader doesn't | 0 movements of the scroll position in 1 s at rest (in `627ae9a9` 60 in four stories), 0 px from the end (Safari's engine up to 8), no jump button |
| 73 | log tools with touch at 320 and 360 px: `elementFromPoint` on each face; placeholder beside the sidenav at 360 and 1280 px, default, `sm`, transparent | own button everywhere; heading and first item ± 0.5 px |
| 74, 75 | the stories of §5; axe on the drawer and modal stories | as in §3; no finding |
| 82 | U: `icons.spec.ts`; each of the three like `icon.arrow-up.spec.ts` (first change detection, all five sizes, no request, no warning); S: the icon story; compat: `ICON_CAR` registered in an existing probe, its first path in `EXPECT_IN_HTML` | 201 glyphs, paths equal to the Tabler files, `isInlineIconName` true; `sm` 20 px, `md` 24 px; the path in the prerendered HTML. `fesm2022` of the `icons` entry before: 102,883 / 19,860 bytes raw / gzip, after: build.md |
| 93 | `components-card--default`, `charts-stat-trend--up-trend` at 1280 px with the token at 650; the docs page in both themes | title computed 650, 130.6 ± 0.3 px; value stays 700, 100.6 px. No story changes |

## 7. For the release notes

- **Beyond the spec, *Fixed*:** all seven charts follow a changed text size; gantt rows and log lines grow with enlarged text; the log toolbar wraps; the line height hook works from the host. ***Changed*:** values of a bar chart that would overlap are left out in steps, at every text size.
- ***Compatibility* (AC-82):** with `unregistered: 'placeholder'`, register `ICON_CAR`, `ICON_CURRENCY_EURO` or `ICON_ADJUSTMENTS_HORIZONTAL` where the app draws them itself; they were fetched before. An app that registered glyphs of its own under these names can keep them or import the constants.
- **Exceptions from AC-6 at 360 px or more and 100 % text:** `data-display-table--bar-footer`; `components-icon--inline-set` and `components-icon--icon-constants`, which list the whole set and get three and five more tiles at the end. Without a story: a chart in `'axis'` whose last name is wider than its column (right band 10 → up to 17 px for month names), values that overlap today, foldable sections in the placeholder. The drawer and modal stories change in attributes only.
- **Interpretations (build.md):** AC-68 compares in the manifest step, AC-69 shares logic, AC-70 includes `lc-date-range-picker`, AC-71 hangs on `lint`, AC-82 includes the two filled glyphs.
- **For the backlog:** the value label of `actuals-and-plan-horizontal` ends 1.9 px (360 px) to 4.1 px (320@32) outside the chart, as in 4.0.0.

## 8. Files

- **Components:** area-, bar-, donut-, funnel-, line-, radar-, stacked-bar-, waterfall-chart, gauge, heatmap, scatter-plot, sparkline · gantt-chart · log-viewer · dependency-viewer, document-viewer, gallery · calendar · icon, icons, menu · sidenav-placeholder.
- **Shared with other packages:** table (only `bar-text` and `barScales`; Part A) · datepicker and date-range-picker (only the date helpers; b3) · sidenav (`sidenav.component.scss` toggle rules, `_sidenav-docked.scss`; AC-24, b2, b5) · stories of button, drawer, modal.
- **Internals, styles, docs, tests:** `internal/chart`; new `internal/zoom` and `internal/date`, each with a stub `ng-package.json` · `styles/touch-targets.spec.ts`, `i18n-labels.spec.ts` · `docs/internationalization.mdx`, `docs/typography.mdx` (after AC-52).
- **Written by the generator:** `internal/icon-set/icon-inline-tabler.data.ts`, `icons/icons.data.ts`, `icon/icon-inline-index.data.ts`; `icon-names` and `assets/icon-names.json` stay equal, because all three names are in them already.
- **Tools and project:** `scripts/generate-icon-names.mjs`, `tools/compat` (one probe, one expectation), `.storybook/main.ts` and `preview.ts`, `tools/components-manifest`, `tools/generate-components-manifest.mjs`, `jest.config.cts`, a tsconfig for the spec types, `project.json`, `.github/workflows/ci.yml`, `CLAUDE.md` (one row). No schematics. Demo pages: reports, costs, overview, project-detail.
- **Side by side:** charts with `internal/chart` · `internal/date` with gantt, calendar, datepicker, date-range-picker · log-viewer · viewers with `internal/zoom` · icon, icons and menu (AC-72, 75, 82) · tools · typography page. Gantt and log-viewer need the helper of AC-62 first. Last: sidenav-placeholder (with AC-76, 77) and AC-71 (after all other specs).

## Enlarged text: the rules (27 December)

**Decision:** the developer's proposals are accepted, with the additions in **bold**. p = size of the tick labels − 10 px: 0 at 100 % text, 5 at 24 px, 10 at 32 px. Every rule applies only while p > 0 (the legends at 100 % too, see *Added by the build*), so at 100 % each story stays hash-equal. At 200 % ticks are 20 px, names 22 px (`plain` 24), totals 26 px. All steps count from the first name, except where a name is emphasized.

| Chart | Rule | Numbers |
|---|---|---|
| area, line | Names as `'thin'` (AC-63 rule 2): every 2nd, 3rd … name. Both side bands grow until they hold half of their name; only a name without room ends in "…" | names 4 px apart; bands at most 25 % of the width each; baseline `h − 14 + 0.79 × p` |
| heatmap | Column names in the same steps; one at the edge moves inside while its middle stays over its column. The column of the row names grows with the longest, then "…". Where a row is lower than a line, only every n-th row name. **A value in a cell grows only as far as the widest value has room, one size for the whole grid** | 4 px apart; row names at most 40 % of the width; head row 20 px × (1 + p/10); **widest value at most its cell less 4 px, never smaller than at 100 %** |
| gauge, donut | The drawing grows as a whole, its texts keep their size in units of the drawing. In a cell that is narrower than the grown drawing it fills the cell, so its texts grow less there. That is accepted: nothing is lost, and every text stays larger than at 100 % | width = size × `max(1px, 0.0625rem)`, at most 100 % of the cell; the donut never smaller than at 100 %. `md` gauge: 320 px at 1280@32, the width of its cell at 360@32 |
| stacked bars, vertical | Rules 1, 3 and 5 of AC-63, 64. **The `emphasized` column always keeps its name and its total**: the steps count from it. A value inside a segment only where the segment has room for it. **The top band holds the total of the highest column** | totals 1 px apart, only over a named column; **top band at least `7 + 0.95 × tick size` (26 px at 200 %; 10 + 1.26 × p is 2.4 px short in `negative-values`)**; bottom band of `plain` 22 + 1.2 × p; segment at least `0.73 × tick size + 3` long and as wide as its value |
| **stacked bars, horizontal** | **The start band holds the longest name, then "…"; the end band holds every total.** Missing in the table, but `horizontal` stands 35.8 px outside at 360@32 | start band = name + 6 px, at most 40 % of the width; end band at most half of the rest |
| waterfall | **`layout="columns"` changes to rows under the conditions of `'auto'`** (a name would be cut or two values touch). Steps would drop amounts that the reader adds up | as `'auto'`; say it in the JSDoc of `layout` |
| **legends of area, line, donut, stacked bars** | **A long name wraps inside its entry**: `min-inline-size: 0; overflow-wrap: anywhere` on the label | page overflow 0; today 21 px in `charts-donut-chart--legend-at-the-start-de` at 360@32 |

**What a check has to find,** in all stories of these seven charts (`SB_DIR=<build> node tmp/092/b4/over.mjs --at=360@16,360@24,360@32,320@32,1280@32`, which changes the text size on the open page):

1. No text more than 0.5 px over another, no text outside its chart, page overflow 0.
2. Exceptions: the two ends of the gauge's scale stand outside by the same share of its width as at 100 % (2.3 to 8.3 px there). At 360@16 only, as in 4.0.0: `horizontal` 4.0 px, `negative-values` 5.4 px, and five pairs of values in `german-cause-names`.
3. The same DOM after a change on the open page as when the page loads with that size.
4. Every story hash-equal to 4.0.0 at 100 % (360, 1024, 1280 px, light and dark), apart from AC-100.
5. By unit test: `emphasized` keeps its name and total at any step; a heatmap with three-digit values in cells of 31 px keeps them inside; prerendered HTML is the one at 100 %.

**Added by the build, accepted in round 2 of the review:**

| Where | Rule |
|---|---|
| Legends of the four charts above and of radar, scatter, bar chart and term band | A long word breaks inside its entry. A value that doesn't fit on the line of its name stands below it (row 4 of design-large-text.md). This holds at 100 % too, where an entry that fits stays as it was |
| Waterfall | Names wrap with `wrapLabels="false"` too while p > 0. Columns that stay columns have a top band of 15 + 1.26 × p, and their names stand 0.79 × p lower |
| Stacked bars | The total that is kept rises over the columns it crosses. Horizontal: where a row is lower than a line, every n-th name and total, counted from the emphasized one; a value needs the height of its bar as well; ticks stand 0.79 × p lower |
| Ticks of bar, stacked bar and waterfall chart | A tick at the height of a total or a value gives way to it |
| Heatmap | The name of an edge row moves inside, and the steps count that. A grid whose cells are too narrow for their values already at 100 % keeps that size |
| Names measured before they are drawn | The width is estimated on the safe side, so a name can end in "…" with a few px left: "Dezember 2025" in a chart of 312 to 327 px |
| Gauge, donut | `rem` is the only sign of the text size that CSS has, so they are also larger in an app whose own root size is above 16 px |
