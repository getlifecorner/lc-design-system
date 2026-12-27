# Review 092, part b4: charts, gantt, log viewer, icons, weight, pipeline, stat trend, legend marks

## Round 1 — 2026-12-27, commit `627ae9a9`

- **Reviewed:** the frozen Storybook `tmp/092/storybook-b4` against [design-b4.md](design-b4.md) and [design-b6.md](design-b6.md) §2, §8, §9, in Chromium; R-B4-2, 5 and 6 and their rules also in Firefox and WebKit. Three demo pages in the build that lies in the developer's copy (`wt/frame/dist/demo-hydr`), the page with the log in `tmp/092/demo-r1`.
- **Shots:** `tmp/story-shots/092/b4/r1/`: the 14 new stories × 360 · 1280 px × light · dark, forced colours in the sheets; 8 pictures opened, the rest measured. Scripts: `tmp/092/b4/r1*.mjs`, `r2*.mjs`, `over.mjs`, their logs beside them.
- "360@32" is a 360 px window with a 32 px root (200 % text). Pairs of ratios are light / dark. "Reduced" means `prefers-reduced-motion: reduce`.

| AC | Result | Evidence |
|---|---|---|
| 62 | pass | Seven charts and the gantt chart, 360 and 1280 px: the DOM after 16 → 24 px on the open page equals a page loaded at 24, and back at 16 the first one; 0 page errors. Gaps between names 13.8, 6.4, 7.8 px (≥ 6) |
| 63, 64 | pass | 22 bar chart stories, left to right and right to left, at 360@16, @24, @32, 320@32, 1280@32: 0 texts over each other (4.0.0: 205 pairs in seven stories; closest pair now 1 px of ink apart, checked by pixels), every name inside the sides. Some values stand 1.3 to 5.4 px over the edge, never more than in 4.0.0: *Backlog* 1 |
| 65 | pass | 26 German chart stories: no English word in a name |
| 66 | pass, but **R-B4-2** | `scrollLeft` 288 and 576 at 320 and 360 px at every text size, bar and day 36 px after the start; RTL the same. 1280 px: the whole bar shows. Demo, project plan: opens at 8 November, the open bar in view at 360 and 1280 px |
| 67 | pass | `bar-footer`: track and zero line 0 px off at 360 and 1280 px and in RTL, ≤ 0.2 px at 360@32 |
| 68 – 71 | pass | No input without row, text or default; one zoom step, one date pattern, one day length; `typecheck` in CI and before `lint`. "Below 30 s" can't be proved under today's load (26 s of processor time). The row for `CLAUDE.md` waits for the owner (build-b4.md, *Open*) |
| 72 | pass | `matrix(-1, 0, 0, 1, 0, 0)` only with the flag in RTL; menu: "Next page" mirrored, "Page settings" not |
| 73 | pass | Log viewer: lines 22, 33, 44 px apart (hook 32, 48, 64), each 28 px tool takes its own taps, toolbar 45 px in four of the stories and 89 px in the four of *Notes*, page overflow 0 at 320@32 |
| 74 | pass | Five dialogs and drawers named, `beside-page` is `complementary`; outline 24/32/36/44 px compact, 28/38/44/52 roomy, 44/44/44/48 at 360 px |
| 75, 82 | pass | 32 icons at 20 and 24 px, by name and from constants, all drawn, 0 requests |
| 93 | pass | Card title 129.1, 130.6, 132.1 px at 600, 650, 700; the figure stays 700. Docs row and paragraph are there |
| 99 | pass | Glyph 13 px = the label's text (26 at 200 %), no ground, 7.72 / 6.89 : 1, middle on the label's (0 px), header 19.5 px; value and change at the same x as with the tile, also in RTL. Demo *Reports*: the same in four figures |
| 100 | pass | Marks 2 px (`rx` 2 in the SVG) at 10 × 10, 8 × 8 and 12 × 12 px; status dots stay round; `corner: round` works in all. Demo *Costs*: six marks of 2 px |
| 108 | pass | `narrow-de` at 320, 360, 1280 px: no line with one letter, only "Freigege-ben" and "Pflan-zung" break. 360@32: *Backlog* 3 |
| 1 | pass | Page = window in every new story at 320, 360, 1280 px. 320@32: 26 px in `square-legend-marks`, part of R-B4-1 |
| 2 | pass, but **R-B4-4** | Rows 99, 100; forced colours seen for bars, marks, icons. The rim of the gantt bars is older than this version |
| 3 | **fails → R-B4-1** | The other new stories at 360@32 and 320@32: no text cut or covered. Gantt rows `german` 63, 138, 84 px, new stories 81, 171, 106 px at 360@24, 360@32, 1280@32; no name cut |
| 4, 5 | pass | Every word an input, German stories, RTL in 63, 66, 67, 72, 99. axe: 0 violations in 56 shots and in 28 runs with the dialogs, the drawers and the menu open |
| Reduced motion (CLAUDE.md, *Styles*) | **fails → R-B4-5** | 175 stories of this part at 360 px: 170 rest, `streaming` moves as it should, four log stories never rest |
| 6 | pass | By the developer's comparison (build-b4.md); the entries are in *Notes* |
| 8 | pass | Names, types, defaults, JSDoc, argTypes and exports as in design-b4 §2 and design-b6 §2, §8, §9 |
| 7, 9 | — | Gates by the developer (build-b4.md, *Gates*), not repeated |

### Findings

Drafts are on `feat/4.1-part-charts`, for round 2 and not measured yet: R-B4-1 in "no text over another one with enlarged text" (`c978b8cc`), R-B4-2 and 3 in "the name of the month stays in view" (`dd051417`, the CSS is as below). **Not begun: R-B4-4, 5 and 6.**

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| R-B4-1 | should-fix (WCAG 1.4.4; in 4.0.0 too) | area, line, donut, gauge, heatmap, stacked bar and waterfall chart, four legends; 360@32, partly 1280@32 | The five checks at the end of design-b4.md, *Enlarged text: the rules* | 3 new and 33 older stories have texts over each other; `stacked-bar-chart--horizontal` 35.8 px outside |
| R-B4-2 | should-fix, a gap of my design | `charts-gantt-chart--initial-view-today`, `--initial-view-unfinished` at 360 px; demo, project plan, also at 1280 px | The reader sees which month the days belong to | The month row is empty above "8 9 10 11 12": "Nov. 2026" stands 531 and 243 px before the window. Scrolling did that in 4.0.0 too, now the first view starts so |
| R-B4-3 | nit | gantt chart, header of the names, 320@32 | "Aufgaben" inside its column | 12.6 px over it (360@32: 6.6 px into the padding) |
| R-B4-4 | should-fix (WCAG 1.4.11; in 4.0.0 too) | gantt chart, every bar with `progress` under 100 | 3 : 1 where the bar starts and ends | Rim 1.46 to 1.65 / 1.60 to 1.86 : 1 on the card, ground 1.14 to 1.26. No text names the dates, so the end of a task that hasn't begun can't be read |
| R-B4-5 | **must-fix** (WCAG 2.2.2, level A; the cause is in 4.0.0 too, three of the four stories are new) | log viewer, reduced, 100 % text: `large-buffer`, `flex-parent`, `text-hierarchy` at 360 px, `keyboard-focus` at 360 and 1280 px | The log rests at its end | Chromium: the lines jump up and down by 44 px (`keyboard-focus` 220) and the jump button comes and goes, in every frame, without end. Firefox: 44 px short of the end after loading. Safari's engine: 44 or 66 px short once the window gets narrower. `default` with a new line every 250 ms stays 44 px behind, and steps of the wheel are undone. Not reduced: 0 movements at ten widths. 4.0.0: only `keyboard-focus` |
| R-B4-6 | nit, goes along with R-B4-5 | log viewer, `default`, reduced, root 16 → 24 → 32 px on the open page, Chromium | The log stays at its end | 657 and 1261 px above it with the jump button, with R-B4-5 fixed still 558 and 1162 (4.0.0: 8 and 21 px, no button) |

**The rules** are in design-b4.md §3, *Gantt chart* and *Log viewer*, marked "review", each tried by injection:

- **R-B4-2:** `.lc-gantt__month-label { position: sticky; inset-inline-start: 0.5rem; }`. "Nov. 2026" stands 8 px after the window's start (16 at 200 %) and leaves with its month. At `scrollLeft` 0 no name moves, so the older stories stay hash-equal. With it: one unit test, one sentence in the two stories and in the changelog entry of `initialView` ("the name of the month stays in view").
- **R-B4-3:** `hyphens: auto; overflow-wrap: anywhere` on the header, only in `.lc-gantt--enlarged`.
- **R-B4-4:** rim `--_tone-mark` instead of `--_tone-line`, 2 px on hover: at least 4.25 / 4.25 : 1 on the card, 4.10 / 4.13 on a weekend, 3.63 / 3.37 on its own ground. The calm ground stays, no box moves (`sheet-7-rim.png`). **Route:** I recommend 4.1.0, because AC-59 gives the progress bars their edge in the same version and it is two values in the file that R-B4-2 opens. Then every gantt story joins the AC-6 list, with one line under *Changed*. If the list for 4.1.0 is closed, it goes to the queue for the next bundle.
- **R-B4-5:** `.lc-log-viewer__window { transition-property: none; }`, as the spacer above it has it. Reduced, the foundation gives every property 0.01 ms, so the window's `transform` comes a frame after its lines; the browser then corrects the scroll position, and the log renders again. With the line, in three engines: at the end after loading, in another window and with a filter, a stream is followed, and the first step of the wheel leaves the end; of the 14 log stories only `streaming` still moves. With it: the same assertion for the window in "a new height of the lines counts at once, also with reduced motion" (`log-viewer.line-height.spec.ts`), and a line under *Fixed* ("with reduced motion the log rests at its end and follows its stream").
- **R-B4-6:** only the reader leaves the end (design-b4.md §3, tests in §6). *Corrected in round 2:* it doesn't let the reader get away from a log with a new line in every frame in Firefox and in Safari's engine; there it is as in 4.0.0.

### *For the designer* and the deviations (build-b4.md)

| Point | Answer |
|---|---|
| 1, the decision on enlarged text | Decided: design-b4.md, last section |
| Deviations 1 and 2, values of the bar chart | Accepted, now rule 6 in design-b4.md. A value left out stays in the accessible name |
| Deviation 4, today's cell | Accepted: "Heute" is whole (50.8 and 66.0 px in 72), the 18 beside it gives way, and the next number stands 6.3 px or more away |
| Deviation 6, log viewer at 200 % | Accepted for the open search field, which stays in its row at every size. "It stays at its end" holds only without reduced motion: R-B4-5, R-B4-6 |
| Deviation 10, six lines | Accepted: my four cut a name of my own stories |
| Point 3, the header at 320@32 | R-B4-3 |
| Point 4, a second toolbar row at 360 px | Accepted: in 4.0.0 the content ran up to 66 px out of the viewer. My 45 px hold only where the counts are short |

### Backlog

1. Bar chart, values past the edge, as in 4.0.0 or less. Above, over a bar that ends at the top tick: 5.4 px at 100 % text (`custom-format`, `wide`; `single-color` 1.3), 3.8 px at 360@24, 2.0 px at 1280@32. A top band of at least `7 + 0.95 × tick size` holds them, but moves plots at 100 % text (AC-6). To the right: "141" in `actuals-and-plan-horizontal`, 1.6 to 4.1 px.
2. Gantt chart: the bars' names write "(100%)". German has a space there, and the text is not an input. As in 4.0.0.
3. Pipeline at 360@32: one label in `md` still leaves one letter on a line ("Pla-nun-g").
4. Log viewer: the placeholder "Search logs..." is cut by 5 px at 360@32 and by 45 px at 320@32; the field has a name.
5. At 100 % text as in 4.0.0: names of `stacked-bar-chart--horizontal` 4 px outside, `negative-values` 5.4 px above, the ends of the gauge's scale 2.3 to 8.3 px outside, five pairs of values in `waterfall-chart--german-cause-names` at 360 px.
6. Log viewer: a reader above the end loses the place when the text size changes on the open page (line 4935 becomes 3290 at 24 px: the position stays, the lines grow). Position × new ÷ old height of a line holds it.
7. Log viewer, Safari's engine: up to 8 px above the end in `large-buffer` after a filter or at 200 % text; it follows on.
8. Foundation, as in 4.0.0: reduced, every property of every element changes 0.01 ms late (`_utilities.scss` l. 117). Menu (l. 309), command palette (l. 145) and log viewer (l. 297) work around it one by one. No component listens to `transitionend` or `animationend`, so `0s` could replace it after a check of its own.

### Notes

- **AC-6 list, to add:** `data-display-table--bar-footer` (AC-67) · `components-icon--inline-set`, `--icon-constants` (AC-82) · `data-display-log-viewer--flex-parent`, `--large-buffer`, `--text-hierarchy`, `--app-registers-no-icons`, only at 360 px (AC-3, second toolbar row) · `components-pipeline--months-de-compact`, only at 320 px (AC-108) · attributes only, same picture: `feedback-drawer--beside-page`, `feedback-modal--default`, `--small`, `--large`, `--destructive-confirmation` (AC-74) · with R-B4-4 all stories of `lc-gantt-chart`. With R-B4-5 `data-display-log-viewer--keyboard-focus` gets a stable picture; so far the loop decided which one a shot caught (`unstable.txt`).
- **For the spec, AC-100:** a mark's corner is the hook's value; the story sets half of `--lc-radius-mark`, 2 px, because 4 px would make a mark of 8 px round.
- **Round 2 looks at:** `over.mjs` on the seven charts at five sizes (0 pairs, nothing outside, page = window, the same DOM after a change), hash-equal at 100 %; the gauge and the donut at 360@32 and 1280@32 by eye; R-B4-2 to 4 in the gantt stories and on the demo's project plan. Log viewer: `r2f.mjs reduce 360 '^data-display-log-viewer'` (only `streaming` may move), `r2e.mjs <engine> reduce -` in three engines (0 everywhere, Safari's up to 8), `r2g.mjs <engines> old` (a stream and the wheel).

**Verdict:** changes requested

## Round 2 — 2026-12-27, commit `e85b5f34`

- **Reviewed:** the frozen Storybook `tmp/092/storybook-b4-r2` (1,709 stories) for R-B4-1 to R-B4-6, with [build-b4.md](build-b4.md), and two pages of the demo. The commits after it, up to `a5e8b7cc`, change no file of this part.
- **Shots:** against 4.0.0 in `tmp/story-shots/092/b4/r2-ac6/`, sheets in `r2-sheets/`; 8 pictures opened, the rest measured. Scripts: `tmp/092/b4/over.mjs` and `r3*.mjs`, their logs beside them.
- **Result:** all six findings are fixed, no must-fix and no regression is open. The one new finding, R-B4-7, is in 4.0.0 with the same values and goes to the `queue`.

| Finding, AC | Result | Evidence |
|---|---|---|
| R-B4-1, 126 | fixed | 59 stories of the seven charts at eight sizes (320 to 1280 px, root 16 to 32 px), 472 views: with enlarged text 0 texts over each other, 0 outside, page +0; RTL the same. The ends of the gauge's scale stand outside by the same share of its width as at 100 % (3.9 %, `german` 4.9 %). At 360@16 only what 4.0.0 has: `horizontal` 4.2 px, `negative-values` 5.4 px, five pairs in `german-cause-names`. The DOM after a change to 32 px is the one of a page loaded with it (118 pages). Accessible names are the same at five text sizes. The gauge grows as a whole, 160 → 296 px at 360@32, 320 at 1280@32 |
| R-B4-2, 127 | fixed | Eight gantt stories, five sizes, three engines, about 4,900 scroll positions: the month's name 8 px after the window's start (16 at 200 %; 1 px more where the window starts on the line of a cell), always whole, a month always in view, none over another. Demo, project plan, de and en, 360 and 1280 px: the same |
| R-B4-3, 127 | fixed | "Aufgaben" breaks inside its column, 20.5 px free at 320@32 and 38.5 at 360@32; one line at 100 % and at 1280@32 |
| R-B4-4, 128 | fixed | Rim, lowest of the six tones: 4.25 / 4.25 : 1 on the card, 4.10 / 4.13 on a weekend, 3.63 / 3.37 on its own ground; 2 px under the pointer; no box moves |
| R-B4-5, 129 | fixed | Reduced, 14 log stories at 360 and 1280 px: only `streaming` moves. Three engines, reduced and not: 0 px from the end after loading, with another text size, window, filter and search (Safari's engine 8 px in `large-buffer`: *Backlog* 7 of round 1) |
| R-B4-6, 129 | fixed, addition accepted | Next section |
| AC-6 | pass | 203 older stories of this part against 4.0.0 at 360 and 1280 px, 646 shots: 562 identical, 84 explained by the list at the end. Of the charts only the gantt chart differs |

### Answers to build-b4.md

**The addition to R-B4-6** (a step upwards also counts from the log's own last scroll to its end): **accepted.** Six streams (none, 1 or 20 lines every 250 ms, 1, 5 or 100 lines in every frame), reduced and not: the log follows at 0 px, and Chromium lets the reader go at the first step of the wheel in all twelve cases. Firefox and Safari's engine do so up to 20 lines every 250 ms, with Page Up too. The jump button leads back to 0 px, and `atBottom: false` is reported once, when the reader leaves.

***Found outside this part*, queue 1: agreed,** my sentence in round 1 is corrected. With a line or more in every frame the reader can't leave the end in Firefox and in Safari's engine, and I found the same for Page Up. 4.0.0 behaves the same, with one exception: Firefox, reduced, 100 lines a frame let go at the first step there and does now at the third. That was luck, since the lines came a frame late (R-B4-5), and nobody reads 6,000 lines a second. It is no must-fix, because a viewer with `stream$` has its pause button. **Rule for the next bundle (Q5):** the reader's input is the sign, not the position. `wheel` upwards, a finger that moves down, Page Up, Home, Arrow Up and a press on the scroll bar leave the end before the log scrolls itself again.

**The nine points of *Enlarged text in the charts*: all accepted.** They are in the last table of design-b4.md. Three need a word:

- 2, the rule for the legends holds at 100 % too, while mine said "only while p > 0". It is right so: an entry that fits doesn't change, and every older story with a legend is identical at 100 %.
- 8, "Dezember 20…" from 312 to 327 px, follows from my limit of 25 %. A name cut a few px early is better than one that runs into its neighbour.
- 9, gauge and donut are larger in an app with a larger root size: `rem` is the only sign of the text size that CSS has. JSDoc and changelog say it.

| Deviation | Answer |
|---|---|
| 3, bands of the bar chart | Accepted: the plot always keeps room, and the accessible name has the whole word ("Gewächshaus" for "Gewäch…") |
| 5, the gantt chart knows enlarged text by a class | Accepted: a script places the rows, so names and bars have to switch in the same step. Styles alone would part them |
| 7, `destructive-confirmation` of `lc-modal` | Accepted, for the same reason as AC-74 |
| 8, demo, `ariaLabel` replaces the generated name | Accepted: the charts of *Reports* name their data again. For *Projects* see *Backlog* 3 |
| 9, a changed text size is reported in the next frame | Accepted: nobody sees one frame. Nine charts in Safari's engine: 0 page errors, the same DOM |

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| R-B4-7 | should-fix (WCAG 1.4.3; in 4.0.0 with the same values) → `queue` | values written on a colour: `lc-heatmap` (11 px) and `lc-stacked-bar-chart` (10 px) with `showValues` | 4.5 : 1 | **Heatmap:** the ink changes at half of the scale, whatever the contrast is. `large-cells`, `narrow-container`: light 7 of 35 values, from 2.64 : 1; dark 12 of 35, from 3.34. `custom-colors`: 1 and 4 of 9, from 3.43. Demo, *Reports*: 7 and 10 of 20, from 2.74 and 3.14. **Stacked bars,** light only: white on five of the seven area colours, 3.83 to 4.08; 14 values in `with-values` and `negative-values`. All 160 chart stories checked on their pixels, 5,090 texts: no other chart is concerned |

**Rule for R-B4-7:** black or white, whichever is stronger on the painted colour. That is at least 4.58 : 1 on any colour. The kit's own inks aren't enough: on the heatmap's middle tones the better one reaches 4.19 / 3.19, and the two of `readableInk()` reach 4.12 on the least fitting colour. `y` is the luminance of the fill; at 0.1791 black and white are equally strong:

```scss
fill: color(from var(--_fill) xyz-d65
  clamp(0, (0.1791 - y) * 10000, 0.9505) clamp(0, (0.1791 - y) * 10000, 1) clamp(0, (0.1791 - y) * 10000, 1.089));
```

Tried by injection in the heatmap, the same in three engines: lowest 4.88 / 4.73 in `large-cells`, 4.79 / 4.68 in `custom-colors`. For the stacked bars computed: 4.67 to 5.77 in light, 6.94 and more in dark. `--lc-on-area` stays for icons, where 3 : 1 is enough. To check when it is built: forced colours, `only-roles.spec`, and a row in `role-contrast.spec` for text on the areas.

### Backlog, new in this round

1. A cut name has the whole word as its `<title>` only in the waterfall chart. Bar, area and line chart have none. In `area-chart--` and `line-chart--wide-axis-labels-de` (fourth chart, 320@32) two names shrink to a bare "…": a name without a letter shouldn't be drawn.
2. A legend entry whose name takes two lines (`donut-chart--legend-at-the-start-de`, 360@32): the mark stands between the lines instead of beside the first.
3. Demo, *Projects*: the bar chart should pass `chartLabel` instead of `ariaLabel`, so that its name has the data. The table on the page has every amount as text.
4. Area chart, line chart and heatmap: a name left out at enlarged text is nowhere else, because the accessible name gives only number and range (as in 4.0.0). The JSDoc could recommend a table beside the chart.

### For the other roles

- **AC-6 list, for the spec-writer** (compared with `spec.md`, which already has all of it): `charts-gantt-chart--default`, `--german`, `--grouped`, `--no-dependencies`, `--simple`, `--wide-timeline` and `components-card--parts-in-a-card`, every width, only the rim (AC-128) · `data-display-log-viewer--flex-parent`, `--large-buffer`, `--text-hierarchy`, `--app-registers-no-icons`, only at 360 px, a second toolbar row, and `--keyboard-focus`, which rests now (AC-129) · `data-display-table--bar-footer` (AC-67) · `components-icon--inline-set`, `--icon-constants` (AC-82) · `components-pipeline--months-de-compact`, only at 320 px (AC-108) · attributes only, same picture: `feedback-drawer--beside-page`, `feedback-modal--default`, `--small`, `--large`, `--destructive-confirmation` (AC-74) · at enlarged text every story of the seven charts can differ (AC-126).
- **Differences that are no change:** the clock in the lines of seven log stories, `icon--all-icons` (loads its pictures), and up to 93 pixels of noise in dark.
- **Spec, two corrections:** AC-128 "3.63 on its own ground, light and dark" → 3.63 / 3.37. AC-126 "the accessible name keeps every value" → "is the same at every text size" (area, line and heatmap name only number and range; I corrected the same sentence in design-b4.md §4). **Open items,** Q5: add that Page Up can't leave the end either.
- **Changelog, for the release-manager:** *Charts with text at 200 %*, "and the accessible name keeps everything" → "and the accessible name stays the same".

**Verdict:** approved. R-B4-7 goes to the queue, the four points above to the backlog.
