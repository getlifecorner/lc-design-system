# Review 095: Long names in the bar chart, the closed combobox, long field labels

## Round 1 — 2027-01-02, commit 2108cd12

Base is `spec.md` (no `design.md`). `git diff --quiet 2108cd12 -- libs tools apps .storybook` holds, so the gates of `build.md` count and were not repeated. 4.3.1 = `tmp/095/storybook-a`, 4.3.0 = `tmp/094/storybook-joined`. Scripts, logs and shots: `tmp/story-shots/095/r1/`.

| AC | Result | Evidence |
|---|---|---|
| AC-1 | pass | Names of the stories' data at 360, 420, 480, 600, 768, 1024, 1280 px: 4.3.0 47, 38, 30, 21, 16, 11, 9 touching pairs of names, 4.3.1 0 at each. 8 sets of names × 96 widths (240–1000 px): 0. With `target` and negative values too (`values.mjs`, `edge.mjs`) |
| AC-2 | pass | Developer's shots; no story of 4.3.0 is touched. Remark on names that stand clear by up to 2.6 px: R-1-7 |
| AC-3 | pass | Developer's specs; JSDoc of `showLabels` read |
| AC-4 | pass | Both stories opened at 360 and 1280 px; names end in "…", no text on another |
| AC-5 | pass | Real keys, Chromium and WebKit the same: after Escape ArrowUp opens at the last row (`default`, `allow-create`, `open-on-focus-off-de`) or at the choice with its text selected (`with-arrow`); `aria-activedescendant` always names a visible row |
| AC-6 | pass | Enter on a closed list takes nothing, also after a click outside; "Create" from typed text works |
| AC-7 | pass | Text dropped, field shows "Oldenburg" again: 4.3.0 opened with "No results", 4.3.1 stays closed on focus, click, arrow keys and arrow button |
| AC-8 | pass | Opens on typing; with `minChars="0"` the 5 rows that hold the choice appear with it marked; no extra loader call. An arrow button with nothing to show does nothing, as the criterion says |
| AC-9 | pass | Loader field without `startAtChoice`: same protocol in both builds |
| AC-10 | pass | All 285 field stories at 360 px and 200 %, 393 labels: 4.3.0 "Schlagworte" 17.1 px out, 4.3.1 none ("Schlag-worte"). The one hit left is the visually hidden "required" of `checkbox-group--muted-legend`, in both builds |
| AC-11 | pass | Developer's shots at 100 %: equal |
| AC-12 | pass | 44 × 44 px at a root of 16, 24 and 32 px; row 61, 69, 77 px; collapsed at x 10.5–54.5 of the 66 px rail; icon centre = items' centre (4.3.0 at 200 %: 88 × 88 at −11.5–76.5, row 121) |
| AC-13 | pass | The placeholder has the same boxes in all six states |
| AC-14 | pass | Comment read, agrees with the JSDoc |
| AC-15 | pass, as the spec's engine limit | `narrow-de` in WebKit at 360 px clean; at 140 px the 12.5 px stay. Accepted: the only cure found breaks words that fit, and `orientation="auto"` has 0 |
| AC-16 | pass | *Surfaces* at 360 px: document 360 px wide; no page is wider through a table |
| AC-17 | pass | Box 280 px, table 387 px; Tab reaches it, ring 2 px `#a1d3de` on `#0d2e3c` = 8.75:1, name "Table: Token, Value at 12px, Follows --lc-radius"; axe and three engines by the developer |
| AC-18 | pass | `build.md` → *Gates*, *Comparison*; the causes of the 102 shots are plausible and known |
| AC-19 | pass, one sentence to add | Draft is neutral and has only *Fixed*; see *For the changelog* |

### The values of `many-long-names` at 360 px

Same data in both builds; number of values drawn, of twelve:

| Width of the window | 360 | 420 | from 480 |
|---|---|---|---|
| `lc-bar-chart` 4.3.0, hours | 5 | 6 | 12 |
| `lc-bar-chart` 4.3.0, results with `target` and negative values | 6 | 12 | 12 |
| `lc-bar-chart` 4.3.1, hours / results | 2 / 2 | 3 / 12 | 12 |
| `lc-stacked-bar-chart` 4.3.0 and 4.3.1, and `labelLayout="thin"` in 4.3.0, hours | 2 | 3 | 12 |

**Both are true.** The new rule takes 3 to 4 values away at 360 px that stood clear of each other in 4.3.0 (in the results also every negative number), so it is a finding (R-1-1). And it is exactly the step of `lc-stacked-bar-chart` and of `thin`: values are drawn in a multiple of the names' step, the kit's rule since 4.1 (092 `design-b4.md` §3). It does not block this version: AC-1 asks for that rule, AC-2 forbids changing the charts that share it, the default accessible name still lists every name with its value, and the names were not readable before.

### Findings

None is a deviation from the spec. R-1-2 to R-1-6 are in 4.3.0 too (there 136 docs pages were wider than 360 px, now 42).

| # | Severity → route | Where | Expected | Actual |
|---|---|---|---|---|
| R-1-1 | should-fix → queue | `lc-bar-chart` with crowded names, `thin` and enlarged text; `lc-stacked-bar-chart` | Values as close as they stand clear; each named column keeps its value | Values only at the names' step: 2 of 12 at 360 px where 5 and 6 fit. Cure for all of them at once: the smallest **divisor** of the names' step at which the values stand 1 px apart, else the first multiple. Computed: 5 and 6 values at 360 px; over 77 crowded shapes 73 % of the values of 4.3.0 stay instead of 52 %. The story text should name the values too |
| R-1-2 | should-fix → queue | `lc-bar-chart`, negative values, 100 % text, names not crowded (build finding 2) | Value and name both readable | It is more than touching: where the bar ends at the plot's lower edge, the value is **printed over the name** ("-25" on "Care", "-500" on "Dachpflege"), boxes 10 px into each other, baselines 4 px apart. Cure: the 12 px line that crowded charts already have (`NEGATIVE_VALUE_LINE`), wherever a value and a name meet |
| R-1-3 | should-fix → queue | Docs pages (build finding 1), WCAG 1.4.10 | No page wider than the window at 320 px | 63 of 140 wider at 320 px, 42 at 360. Tried: `overflow-wrap: anywhere; white-space: normal` for `code` in `p`, `li`, headings and `summary` leaves 4 at 320 px (*Changelog* 17, *Spacing* 13, *Form Provider Button* 36, *Navigation Menu* 62 px); these need a look of their own (*Navigation Menu* and *Feedback Drawer*: the table of inputs) |
| R-1-4 | should-fix → queue | Docs pages, code blocks, WCAG 1.4.3 | 4.5:1 | Attribute values `#b474dd` on `#0d2e3c` = 4.40:1, 255 places on 22 pages. `#b97ddf` gives 4.79:1 |
| R-1-5 | nit → backlog | `lc-combobox loadOptions` with `startAtChoice`, no choice yet (build finding 3) | An emptied field does not show old results | After dropped text the empty field opens with its rows ("Braunschweig") |
| R-1-6 | nit → backlog | `lc-sidenav itemSize="sm"`, expanded (build finding 4) | Collapse icon on the items' column, x 33 | x 30 |
| R-1-7 | nit → backlog | `lc-bar-chart`, `lc-stacked-bar-chart` | Names that stand clear stay whole | Names with a gap of 0–2.6 px are already shortened (the factor 1.04 for text width), for example eight quarters at 432 px, gap 1.5 px |

### For the changelog (release-manager)

The draft does not say that values go with the names. Add to the *Fixed* entry of `lc-bar-chart`, and to *Visual baselines that move*: where there is no room for every value, the values follow the step of the names, as in `lc-stacked-bar-chart`; a chart of twelve long names shows 2 values at 360 px instead of 5. The default accessible name still lists every value.

**Verdict:** approved. No must-fix; R-1-1 to R-1-4 queue, R-1-5 to R-1-7 backlog.

## Round 2 — 2027-01-02, commit 8295ab6f

`git diff --quiet 8295ab6f -- libs tools apps .storybook` holds, so the gates were not repeated. Round 2 = `tmp/095/storybook-b`, 4.3.0 = `tmp/094/storybook-joined`. Scripts, logs, shots: `tmp/story-shots/095/r2/`.

| AC | Result | Evidence |
|---|---|---|
| AC-20 | pass as written; the open point is decided in R-2-1 | `many-long-names` at 360 px, opened: hours 6, results 6, totals 4 of 12. The total "1,110" has 1.2 px of its last figure under the next column (R-2-3) |
| AC-21 | pass | "-25", "-500", "-2000" over their names: boxes 2 px apart, baselines 16 px (`neg.mjs`) |
| AC-22 | pass | 140 docs pages at 320 px: 0 wider at rest. While it loads, a table is wide for under 0.5 s, until its box is there (`docs320.mjs`) |
| AC-23 | pass | `#b97ddf` on `#0d2e3c` = 4.79:1; 31 places on *Installation* read |
| AC-24 | pass | Real keys, `startAtChoice` and `showArrow`: after dropped text ArrowDown gave "Braunschweig" in 4.3.0, now "No results"; the same loader calls in both builds |
| AC-25 | pass | Icon 33 = items 33 at a root of 16, 24, 32 px (transparent 50, 58, 66); button 36 × 36, hit area 44 × 44 by `elementFromPoint` in all four `sm` rails; shot opened |
| AC-26 | pass | 8 sets of names × 96 widths, Chromium: no pair touches, least gap 0.5 px; WebKit, Firefox and server HTML by the developer |

### Decision 1, fewer values: no step, but every value that has room (R-2-1)

Four variants seen side by side at 412 px (`bars-412.png`). Even steps do not help the reader: the values stand on bars of different heights, not in a row, and covered ones are missing irregularly already. 12 long names, hours, 412 px: 4.3.0 6 values, now 3, uneven step 5, **fill 9**. The fill reads best: what is missing is only what has no room.

| Values drawn of 12 | 4.3.0 | now | fill |
|---|---|---|---|
| Hours, 320–340 / 348–396 / 404–428 px | 3–4 / 5 / 6 | 2 / 5–6 / 3 | 5–8 / 7–8 / 9–11 |
| Results with `target` and negative values, 316–396 px | 6 | 2–12 | 8–12 |
| Months, five figures, 316–332 / 340–412 px | 1 / 1–3 | 0 / 1–3 | 3–4 / 4 |
| Months with negative values, 316 px | 4 | 3 | 5 |

360 random bar and 360 random stacked charts, the three rules against now: 99 and 96 show more, none fewer; values drawn 2117 → 2352 and 2222 → 2434; charts without any value 7 → 0. Against 4.3.0 one of 360 bar charts has fewer (7 → 5), because columns with a name keep their value first. **Accepted.** In the 37 stories of both charts at five widths, 100 and 200 % text, nothing goes; only "1,110" and "1,185" of *Many Long Names* move, by 1 to 4 px (R-2-3).

### Decision 2, covered totals: build it now (R-2-2)

`stack-412.png`: "31000" reads "3100", "52000" reads "5200". 4.3.0 has the fault too, but this version adds windows where it happens (336–340 px), and a wrong number is worse than a missing one. Covered totals now: months of five figures 7–8 of 12 at 340–460 px, "31.000 €" 8 at 348–548 px, eight quarters of six figures 5 of 8 up to 388 px. Random charts: 29 → 0. Drawn after the cure: five figures 4 at 340–348, 6–8 at 356–412, 9 at 420–468, 12 from 476 px; "31.000 €" 4, from 476 px 6–7; the quarters 5–6, from 404 px 8 of 8. Moving every total aside (the crowded rule) was tried and leaves only 4–5.

### Build list for 4.3.1 (one round)

All three rules run in `tmp/story-shots/095/r2/sb-j`, a patched copy of `storybook-b` (`patch-g.mjs`, `patch-i.mjs`, `patch-j.mjs`); use it as the reference, with `sweep.mjs` and `random1.mjs`. New criteria: `spec.md` AC-27 to AC-29.

**R-2-1, should-fix: fill the free room with values.** Vertical `lc-bar-chart` and `lc-stacked-bar-chart`, wherever values are drawn in steps or with enlarged text today.

1. `layoutColumns` stays as built: names, steps, plot and bands don't change. `valueMeetsName` keeps counting only the columns of the step.
2. After the values of the named columns and of the step are placed, a third pass goes over all other columns that have a value, left to right.
3. Such a value is drawn where it, all at once: (a) stands at least 1 px clear **sideways** of every value already placed, the risen `emphasized` one included, whatever their heights; (b) keeps clear of bars and targets beside it as the others do: aside by up to half its bar, inside the chart's width; (c) in `lc-bar-chart` does not lie on a drawn name, tested at its final place. Box of a name: its `labelWidth`, from 0.95 × `namePx` over its baseline to 0.2 × under it.
4. Else it is left out. The pass never moves or removes a value or a name. `valueOnTick` counts the added values like all others.
5. Unchanged: `valueStep === 1` at 100 % text, `horizontal`, `wrap`, segment values, the accessible name.

**R-2-2, must-fix: a total under the column beside it.** Vertical `lc-stacked-bar-chart` (also `plain`), 100 % text, where `columns()` is `null`.

1. A total is **covered** when its drawn box reaches into a column beside it, left or right; no gap is asked for. Width of the box: 1.03 × `estimateTextWidth(evenFigures(text), 1.3 × tick font)`; height as the boxes for `placeValuesWith`. Don't use the wider box of R-2-3 for this test: its reserve of 2–7 % drops totals that are not covered (476–516 px).
2. No total covered: nothing changes.
3. Else only the covered ones go through `placeValuesWith(emphasized ?? -1, covered boxes, [...columns, ...boxes of the uncovered totals, as shapes of their own column], width)`: aside by up to half the bar, else left out; the `emphasized` one rises.
4. Every uncovered total keeps its exact place. So do names, bands, ticks, segment values, `horizontal` and the accessible name, which keeps every total.

**R-2-3, should-fix: a "1" is as wide as any figure.** Values and totals are drawn with `tabular-nums`, but `labelWidth` takes a "1" for narrower. So a number with ones reaches under the next bar: "1,110" in *Many Long Names* of the stacked chart at 360 px reads "1,11C". 720 random charts whose figures are mostly ones: 125 of 4,751 values partly covered now (4.3.0: 128), 9 on another value; with the rule 0 and 0, at 200 % text too.

1. One width for a value, as a helper in `chart-text.ts`: the larger of `labelWidth(text, px)` and 1.03 × `estimateTextWidth(evenFigures(text), drawn font)`, where the drawn font is 1.3 × the tick font. Text without many ones keeps its width, so nothing else moves.
2. Both vertical charts use it wherever they measure a value: `valueWidths` in `layoutColumns`, the boxes for `placeValues` and `placeValuesWith`, `valueMeetsName`, the start for `valueOnTick`, `totalWidths` in `crowded`. Names, `horizontal` and segment values keep theirs.

**With all three:** specs for each rule (the fill is additive; a covered total moves, goes or rises; uncovered ones keep their place; a chart without one has its old hash; "1,111" beside a higher bar) · JSDoc of `showValues` and `showLabels`, text of *Many Long Names* · a story of `lc-stacked-bar-chart` with twelve months of five-figure totals, which shows R-2-2 at 360 px · changelog draft: "in even steps" goes, new numbers from the build, *Fixed* entries for covered totals and for numbers with ones, *Visual baselines that move* · the gates and the shot comparison.

**Backlog (nit):** the first or last total of a `plain` chart can stand a few px past the chart's edge (7–16 of 360 random charts; 4.3.0 too; not cut, `overflow: visible`).

**Verdict:** changes requested. R-1-1 to R-1-7 are done; R-2-2 must-fix, R-2-1 and R-2-3 should-fix, all into 4.3.1.

## Round 3 — 2027-01-02, commit 66866779

`git diff --quiet 66866779 -- libs tools apps .storybook` holds, so the gates were not repeated. Round 3 = `tmp/095/storybook-e`. Scripts, logs, shots: `tmp/story-shots/095/r3/`.

| AC | Result | Evidence |
|---|---|---|
| AC-27 | pass; its gap was my mistake, R-3-2 | The sweep (14 charts × 31 windows) is equal to `sb-j`. 720 random charts: 194 show more than `8295ab6f`, none has fewer readable values; 4,782 values (4.3.0: 4,303) |
| AC-28 | pass; the rise needs a limit, R-3-1 | Covered totals: 0 of 720 random charts (4.3.0: 29 totals) and 0 of 300 with a bold total (4.3.0: 17). *Twelve Months* opened at 360 px, light and dark |
| AC-29 | pass | 720 charts of ones: 0 covered (4.3.0: 128), 0 on another value. "1,110" whole at 360 px |

### Your items

| Item | Decision |
|---|---|
| 1 Rise only over what is in the way | **Agreed.** This is what the rule meant; "24000" stands 6 px over October's column and reads well |
| 2 Bold total over the top edge | **Not accepted, R-3-1.** It is cut, and it touches a title |
| 3 Tick label gives way to a moved total | **Agreed**, the same rule as with enlarged text since 4.1; the line stays |
| 4 Fewer values than `sb-j` in 4 of 720 | **Accepted**, the text of the rule counts |
| 5 Fewer values with many ones | **Accepted**, AC-29 allows it (19 of 720 charts) |

### Findings

**R-3-1, must-fix, caused by this version: the bold total leaves the drawing.** "45500" in August beside "58000", 240 px high, 100 % text (4.3.0: covered, but never over the edge):

| Place | Now | With the cure |
|---|---|---|
| `lc-card padding="none"`, 360–460 px | **cut whole**, 9.4 of 9.4 px (the card clips) | whole, 1.2 px under the edge |
| `lc-card` with a title over it, 400–480 px | 15.3 px over the edge, **0.4 px into the "g" of the title** | 16 px free |
| `plain`, the same card | 12 px over the edge, 2.9 px to the title | 15.9 px free |

It is rare (8 of 204 and 6 of 204 views with each month in bold in turn, 0 of 300 random charts), but it is the one number the page points at, and `withTotal` promises that totals stay inside. Rule:

1. Vertical, `emphasized` set, totals drawn, `columns()` is `null`. Else nothing changes.
2. The plot starts `room` px lower. Place the totals with the plot as it is; while the top of the bold total's figures is less than 1 px under the top edge, add the missing px (rounded up) to `room` and place again, at most 5 times. `room` is 0 wherever the bold total is inside already.
3. `room` belongs in `plot()`, not in `pads()`: `crowded()` reads `pads()`, and that would be a cycle.
4. No standing total gives way for it, and the height of the SVG stays. A margin over the SVG works too, but then the chart's height depends on its width, and a page with classic scroll bars might not come to rest.
5. *Twelve Months* gets a third chart with August in bold (`emphasized` 7).

**R-3-2, must-fix, caused by this version: two added values read as one number.** My rule of round 2 asked for 1 px. In *Long Names At The Edges (DE)* at 360 px "171" and "168" stand 0.9 px apart and read "171168", so do "148 162" and "143 151"; under 3 px at 13 of 21 widths from 320 to 480 px (4.3.0: at least 7.7 px, `zoom.png`). Values of months are often about equal, so this is the usual case. Rule: in `fillValues` an added value keeps **0.3 × its font size** (a space, 3.9 px at 100 % text) from every placed value whose box overlaps its own in height, else 1 px as now. The step keeps its 1 px, as in 4.3.0.

Both run in `tmp/story-shots/095/r3/sb-l`, a patched copy of `storybook-e` (`patch-l.mjs`; `room` and `near` there are the two rules). Measured on it:
- 720 random charts: 4,764 values instead of 4,782, 0 covered, 2 charts with fewer readable values than 4.3.0. With many ones 4,988 instead of 5,015.
- The sweep changes only in *months with negative values*. Of the 38 stories at 100 %, two change: *Long Names At The Edges (DE)* (at 360 px the added values move 3 px and none goes; 3 go at 320 and 2 at 412 px) and *Actuals And Plan (DE)* at 320 px.
- R-3-1 changes none of these charts.

**Round 4 is a check of AC-30 and AC-31 only**; everything else is approved.

### Final routing

| Finding | Route |
|---|---|
| `lc-bar-chart`: the value of a high first column on a number of the y axis (13 of 720 random views; 4.3.0: 28). `valueOnTick` is asked only for crowded or enlarged text | queue, should-fix |
| First or last total of a `plain` chart a few px past the chart's side edge (14 of 360; 4.3.0: 16) | backlog |
| Docs page of `lc-table` paints after 18 to 35 s (4.3.0 too) | backlog |

### Changelog, to change in the draft

- *Covered totals*: "the `emphasized` one always stays and rises over the column beside it" → "the `emphasized` one always stays: it rises over the columns beside it and their totals, and where it would leave the chart at the top, the plot starts a few px lower".
- *More values*, at the end: "An added value keeps at least the width of a space from the value beside it."
- *Visual baselines that move*, add: "either chart with numbers of many ones where its values are close together, with values a few px aside, more or fewer".

**Verdict:** changes requested, R-3-1 and R-3-2, both small and with a reference.

## Round 4 — 2027-01-02, commit 0586011f

Only AC-30 and AC-31. `git diff --quiet 0586011f -- libs tools apps .storybook` holds, so the gates were not repeated. Build `tmp/095/storybook-f`; scripts, logs, shots: `tmp/story-shots/095/r4/`.

| AC | Result | Evidence |
|---|---|---|
| AC-30 · R-3-1 | pass | *Twelve Months* at 360 px: "45500" 1.1 px under the edge, chart 240 px high, page not wider. Each month in bold in turn, 320 to 640 px: over the edge 0 of 204 (`axes`) and 0 of 204 (`plain`), counted from 0.5 px; in `build.md` also 0, from 0.05 px. 300 random charts with a bold total: 0 over, 0 covered, 0 on another, height kept. `lc-card padding="none"`, 320 to 480 px: whole (round 3: cut whole). Under a card title: at least 15.9 px free at 100 %, 24.3 px at 200 % (round 3: 0.4 px into the "g") |
| AC-31 · R-3-2 | pass | *Long Names At The Edges (DE)*, 320 to 480 px: least gap 3.8 px, under 3 px at 0 of 21 widths; "171 168" reads as two numbers at 360 px |
| Against `sb-l` | equal | 1,440 random views at 100 % text, half of them of many ones: every value in the same place |

### The close pairs that are left: none reads as one number

20 pairs of values of the step stand closer than 0.3 × the font size and did not in 4.3.0. All of them looked up in the same chart of 4.3.0; the five closest and a sixth opened at 1 × and 3 ×, beside two that 4.3.0 has too (`pairs.png`):

| Pair | Gap | Why it reads as two |
|---|---|---|
| "111.151 € 115.914 €" · "114 € 115 €" | 0.6 · 1.8 px | The unit stands between them. In 4.3.0 three pairs of the first chart lay up to 1.8 px **over** each other |
| "111922 111191" · "11111 11911" | 2.4 · 2.8 px | The gap is clearly wider than the one between two figures |
| "-2811 -1316" | 2.8 px | A sign, and 9 px difference in height |
| 13 more at 100 % text | 3.3 to 3.9 px | The width of a space, or near it |
| "-2607 -1771" · "838 900" at 200 % | 4.2 · 5.9 px | 7 and 12 px difference in height, the first with a sign |

What read as one number in round 3 was 0.9 px at the same height with no sign between. Such pairs under 1.5 px, 4.3.0 → now: 1 → 1 and 2 → 0 (random, 100 and 200 %), 27 → 1 (ones), 3 → 2 (bold). None of those left is new. One old pair came closer, "111111 152611" from 2.9 to 1.1 px, with 7 px difference in height; it reads as two (`pairs.png`). So this is not the fault of R-3-2, and it goes to the backlog.

### *Findings* in `build.md`

| Finding | Decision |
|---|---|
| 1 Two values of the step less than a space apart | Backlog, see above |
| 2 Added value 3.4 instead of 3.9 px beside a bold total, 1 of 1,440 views | Accepted, no route: still a clear gap |
| 3 A total over its **own** column 0 to 1 px under the edge | **Confirmed, it may stay.** As in 4.3.0. Five of the closest (0.00 to 0.24 px) shot at 3 × with and without a clip at the edge: the clip takes 0 pixels. "Every total at least 1 px" in AC-30 was my wording and wider than the fault; the AC now says it exactly |

No must-fix and no new finding in this version's code.

### Final routing (replaces round 3)

| Finding | Route |
|---|---|
| **R-4-1** `lc-bar-chart`: the value of a high first column on a number of the y axis (19 of 1,440 random views; 4.3.0: 52). `valueOnTick` is asked only for crowded or enlarged text | `queue`, should-fix |
| **R-4-2** `lc-stacked-bar-chart`, mostly `variant="plain"`: the first or last total passes the chart's side edge. Was backlog with "a few px" in round 3; measured again it is up to 9 px with plain numbers and 21 px with "1.180.833 €" (with axes up to 4.4 px). Twelve months at 440 px in `lc-card padding="none"`: 4.3 px of "14500" and "12500" are cut (`side-f.png`). 4.3.0 has it too and more often (this chart: at 320 to 520 px, now 440 to 520). Cure: an outer total moves in until it ends at the edge. `lc-bar-chart` has none of it any more | `queue`, should-fix |
| **R-4-3** Both charts: values of the step keep only 1 px beside each other at the same height; they could keep the space of `VALUE_SPACE` too | `backlog` |
| **R-4-4** Docs page of `lc-table` paints after 18 to 35 s (4.3.0 too) | `backlog` |

R-4-1 and R-4-2 are older than this version and rarer in it than in 4.3.0, so they don't hold the release.

### Last check of `tmp/095/changelog-draft.md`

The three sentences of round 3 are in, and the text is neutral. Two edits for the release-manager, both where my own wording was too small:

1. *Covered totals*: "the plot starts a few px lower" → "the plot starts up to 18 px lower" (*Twelve Months* at 360 px: 16 px, not "a few"; 18 px is the most in 80,000 charts of `build.md`).
2. *Visual baselines that move*: "a vertical `lc-stacked-bar-chart` with a total under the column beside it, with fewer totals" → "…, with fewer totals, the `emphasized` one higher up and, where that needs the room, the columns a little shorter".

**Verdict:** approved. 4.3.1 can be released.
