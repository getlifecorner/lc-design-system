# Build 095: Long names in the bar chart, the closed combobox, long field labels, and the whole backlog of 4.3 (4.3.1)

- **Branch:** `fix/4.3.1-long-names-combobox-labels`, on `1b5f5e1f`, linear, not pushed
- **Commits:** `2108cd12` round 1 (AC-1 to AC-19) · `8295ab6f` round 2 (R-1-1 to R-1-7, AC-20 to AC-26) · `66866779` round 3 (R-2-1 to R-2-3, AC-27 to AC-29) · `0586011f` round 4 (R-3-1, R-3-2, AC-30, AC-31). Gates below are those of round 4
- There is no `design.md`: `spec.md` is the base. "360@32" = 360 px wide, text at 200 %.

## Files changed

| File (`libs/angular-ui-kit/…`) | Change |
|---|---|
| `lib/bar-chart/` component, stories, `bar-chart.crowded.spec.ts` (new) | Names that touch end in "…" or every n-th is kept (computed `crowded`, `layoutColumns` as in the stacked chart); JSDoc; stories *Many Long Names*, *Many Long Names De* |
| `lib/combobox/` component, template (comment), stories (texts), `combobox.closed-list.spec.ts` (new) | ArrowUp opens, Enter takes nothing while closed, results of a dropped text are not shown |
| `styles/_mixins.scss` and the 17 sheets of fields with a label; `slider.component.html` (a `<span>` around the label's text); `styles/field-labels.spec.ts` (new) | `mix.field-label` breaks a long word, `mix.field-label-enlarged` adds the hyphen at enlarged text |
| `lib/sidenav/_sidenav-docked.scss`, `sidenav.collapse-button.spec.ts` (new) | The collapse button is 44 px fixed, in the navigation and the placeholder |
| `lib/pipeline/` | One comment, one story text |
| `.storybook/` `docs-tables.mdx` and `mdx.d.ts` (new), `preview.ts`, `preview-head.html` | A table of a docs page that passes the window scrolls in a box of its own |

No new input, class, hook or dependency; peer range and version unchanged, `CHANGELOG.md` untouched.

**Round 2** (`git diff 2108cd12 8295ab6f`, 18 files): `internal/chart/chart-columns.ts` (step and order of the values), `chart-text.ts` (`drawnWidth`), `bar-chart` and `stacked-bar-chart` (component, JSDoc, text of *Many Long Names*), `combobox.component.ts`, `sidenav/_sidenav-docked.scss` and `sidenav.component.scss`, `.storybook/preview-head.html`, `src/docs/spacing.mdx`, six specs and the new `bar-chart.negative-values.spec.ts`.

**Round 3** (`git show 66866779`, 13 files): `internal/chart/chart-columns.ts` (`fillValues`, the rise in `placeValuesWith`), `chart-text.ts` (`figuresWidth`, `valueWidth`), `bar-chart` and `stacked-bar-chart` (component, JSDoc, text of *Many Long Names*), story *Twelve Months* (`charts-stacked-bar-chart--twelve-months`), six specs.

**Round 4** (`git show 0586011f`, 8 files, +210 −43): `internal/chart/chart-columns.ts` (`fillValues` takes the font size) and its spec, `stacked-bar-chart` (component, JSDoc of `showValues`, third chart in *Twelve Months*), `bar-chart.component.ts` (one argument), three specs of the two charts.

## Round 4: R-3-1 and R-3-2

Reference `sb-l`; build of this round `tmp/095/storybook-f`; scripts, logs and results `tmp/095/m4/`.

| AC | Done | Measured (`66866779` → now) |
|---|---|---|
| 30 · R-3-1 | `room` in `plot()`, by your five rules; the third chart of *Twelve Months* has August in bold | Each month in bold in turn, 320 to 640 px: over the top edge 8 of 204 views (`plain` 6), by up to 15.3 px → 0. In the story "45500" stands 1.1 px under the edge, all standing totals over their columns, 240 px high as before. 80,000 charts of 44 to 320 px height: `room` ≤ 18 px, never more than 30 % of the plot, so it has no other limit |
| 31 · R-3-2 | `fillValues` takes the font size; 0.3 × of it beside a value at the same height, else 1 px | *Long Names At The Edges (DE)*, 320 to 480 px: a pair under 3 px at 13 of 21 widths → none, least gap 0.94 → 3.84 px; 8 values at 360 px as before. The sweep (14 charts × 31 windows) gives every number of `sb-l`. Random charts, 100 and 200 %, by the table of widths (Jest): none of 3,598 added values stands closer. As drawn one pair has 3.4 px, see *Findings* |

**Random charts in three engines**, counted in the drawn page (C / W / F where the engines differ). "Too close": under 0.3 × the font size at the same height.

| Charts (views) | Count | 4.3.0 | `66866779` | `0586011f` |
|---|---|---|---|---|
| 480 random, 100 % text (1,440) | Totals or values covered by a column | 67 | 0 | 0 |
| | Pairs too close (of them not in 4.3.0) | 16 / 16 / 15 | 75 / 75 / 74 (59) | 18 / 18 / 17 (3) |
| | Texts over the top edge · past a side edge | 0 · 23 | 2 · 20 | 0 · 20 |
| | Names that meet something | 3,647 / 3,671 / 3,642 | 0 | 0 |
| The same, 200 % (1,440) | Covered | 12 | 0 | 0 |
| | Too close | 12 | 115 (103) | 13 (2) |
| | Top · side | 0 · 9 | 0 · 1 | 0 · 1 |
| | Names | 4 | 0 | 0 |
| 240 of mostly ones, 100 % (720) | Covered | 211 / 209 / 206 | 0 | 0 |
| | Too close | 164 | 152 (58) | 93 / 91 / 90 (15 / 14 / 13) |
| | Top · side | 0 · 35 | 0 · 3 | 0 · 3 |
| | Names | 2,139 / 2,146 / 2,137 | 0 | 0 |
| 144 with a bold total beside a higher column, 100 % (600) | Covered | 1,103 | 0 | 0 |
| | Too close | 40 / 38 / 38 | 70 / 67 / 67 (36 / 35 / 35) | 34 / 32 / 32 (0) |
| | Top · side | 0 · 203 | 15 · 80 | 0 · 80 |
| | Names | 0 | 0 | 0 |

- **Same places in the three engines:** all 4,200 views, every value. The bold set equals `sb-l` in 600 of 600 views. One WebKit run had 6 deviating views (chart width stuck at 288 px under load); two repeats and a full second run had none, and the table uses the second run. Values drawn, `66866779` → now: 9,645 → 9,613, 5,085 → 5,007, 4,832 → 4,806, 4,339 → 4,321.
- **The pairs that are left** stand by the step, whose rule is 1 px as in 4.3.0 (a check in Jest over the same charts), all but one: *Findings*, 1 and 2.
- **Past the side edge:** almost only totals of `plain` stacked charts, by up to 21.4 px as in 4.3.0; the backlog item of your round 3. Names reach up to 1.3 px past it in 2 or 3 views, the same in all three builds.
- **A total over its own column** may stand less than 1 px under the top edge, as in 4.3.0 and in `sb-l`: see *Findings*, 3. The rule of R-3-1 is about a risen total, so it leaves this one.

**Changed assertion:** `bar-chart.large-text.spec` (176 → 182): at 200 % text September has no space of 7.8 px beside June's value any more, October has (AC-31). Its check of the gaps is tighter (> 0.99 → > 7.79 px).

## Round 3: R-2-1 to R-2-3

Reference `sb-j`; build of this round `tmp/095/storybook-e`; scripts and logs `tmp/095/m3/`.

| AC | Done | Measured |
|---|---|---|
| 27 · R-2-1 | `fillValues`, the third pass, in both charts | Your sweep (14 charts × 31 windows): every number as in `sb-j`. *Many Long Names* at 320 / 360 / 412 px: hours 2 / 6 / 3 → 5 / 7 / 9, results 2 / 6 / 12 → 10 / 12 / 12, stacked 2 / 4 / 3 → 4 / 4 / 6 (DE 5). Your 720 random charts against `8295ab6f`: 194 show more, none fewer readable ones |
| 28 · R-2-2 | `placeTotals`; the story *Twelve Months* shows it | Story at 320 / 360 / 388 / 468 / 476 px: 3 / 4 / 7 / 8 / 12 of 12 totals, none covered. Every uncovered one stands where it stood (spec; hash below). Counted in pixels at 3 ×, four charts at 41 widths: the 2 px stroke between columns takes ≤ 0.33 px from 6 of 1,224 totals (WebKit 0); in `8295ab6f` the next column took up to 12 px from 440 of 1,664 |
| 29 · R-2-3 | `valueWidth` at every place you list | "1,110" whole at 360 px. 720 random charts of mostly ones, 100 and 200 %: 0 covered, 0 on another value |

**Three engines:** 480 random charts × 3 widths × 100 and 200 % text = 2,880 views with 15,362 values: **every value stands in the same place in Chromium, WebKit and Firefox**; none covered, on another value, on a name or over the top edge. Firefox has three contacts of ≤ 0.1 px in the figures' empty side space. Drawn widths differ by ≤ 0.07 px. Server HTML: same places (spec), and the consumer check.

**Decided in `review.md`, round 3:** items 1 (the bold total rises only over what is in its way) and 3 (a tick label gives way to a moved total) agreed, 4 and 5 accepted, 2 is R-3-1. Details: `git show c6e98270`.

**Changed assertions**, all pinned the even steps of round 2 (AC-27): `bar-chart.crowded.spec` (counts 6, 3, 12 → 7, 11, 12; results 6 → 12), `bar-chart.large-text.spec` (a value between two named months, a third value in one chart), `chart-large-text.spec` (totals stand over named columns first, others between them).

## Round 2: the findings of the review

| AC | Done | Measured (4.3.0 → now) |
|---|---|---|
| 20 · R-1-1 | As proposed: smallest divisor of the names' step, else the first multiple; the values of named columns are placed first | `many-long-names` at 360 px: hours 5 → 6, results 6 → 6 of 12; the same hours with `thin` or stacked 2 → 6, the stacked story 2 → 4 (two more are covered by higher columns). Since round 3 every value that has room (AC-27) |
| 21 · R-1-2 | The line of 12 px wherever a value and a name would meet; it grows with the text | "-25" on "Care": boxes 10 px into each other → 2 px apart, baselines 4 → 16 px. 6,000 random charts: no meeting; a chart without one has the hash of 4.3.0 |
| 22 · R-1-3 | Inline code in running text breaks in its line; the spacing scale wraps. Code in tables keeps its line (their box scrolls) | 140 pages: 63 wider than the window at 320 px → **0**; 42 at 360 px → **0**. WebKit: 140 pages at 320 px → 0; Firefox: 0 on the four pages of the finding. At 1280 px the rule moves one page (`icon`, a code line wider than its column) |
| 23 · R-1-4 | `#b97ddf` for attribute values, and for keywords and at-rules, which had the same purple | Lowest contrast in a code block 4.40 → 4.79:1, both themes, all pages |
| 24 · R-1-5 | Results go with the text they answer, also by ×, `reset()` and a late answer | Real keys: after dropped text ArrowDown showed "Braunschweig", now "No results", as in an untouched field. Number of loader calls unchanged. Only with `startAtChoice` or `showArrow`; a plain loader field is as in 4.3.0 |
| 25 · R-1-6 | Inset from the items' own padding; press area by a 4 px ring, as the row action has it | Icon 30 → 33 = items 33, at a root of 16, 24 and 32 px and in the placeholder; press area 44 × 44, button 36 × 36 and rows unchanged |
| 26 · R-1-7 | **Holds**, so the factor went: names touch by their drawn width (≤ 1.007 × the table from 10.9 px on in the three engines), 1.01 instead of 1.04. Bold names (`emphasized`) measure up to 1.16 × and keep 1.04 | Whole from: eight quarters 468 → 456 px, twelve German months 758 → 738, six teams 402 → 394. 330 to 860 px in steps of 2, three engines, both charts: no two names touch, least gap 0.5 px. Server HTML uses the same table. Windows and Android not measured |

## Acceptance criteria of round 1

| AC | Covered by |
|---|---|
| 1, 4 | `bar-chart.crowded.spec`; boxes measured in EN and DE at 360, 768, 1280: 0 pairs in Chromium and WebKit but the accepted axis "0" × first name at 360 (6.4 × 1.0 px, no ink). Firefox rounds widths up: neighbouring boxes share ≤ 1.2 px, the letters stand clearly apart |
| 2 | Spec (the old layout for every chart without a pair, `thin`, `wrap`, horizontal, enlarged); shots below |
| 3 | Spec (accessible name, server-rendered); JSDoc of `showLabels` and `labelLayout` |
| 5 to 9 | `combobox.closed-list.spec` (27 tests, 19 of them fail on 4.3.0); the existing combobox specs pass unchanged |
| 10 | `field-labels.spec`; 18 fields in a 150 px column at 200 %, DE, EN and without `lang`, three engines: 0 px outside (4.3.0: up to 96 px in 16 of 18). „Schlagworte“ at 360@32: 17.1 px outside → inside, on two lines |
| 11, 13 | Shots below: every field and navigation story is equal, raster apart |
| 12, 13 | `sidenav.collapse-button.spec`; measured: 44 × 44 px at 100 and 200 %, collapsed and expanded, row 61 and 77 px, inside the rail, icon on the items' column, the placeholder the same |
| 14 | Comment of `PipelineOrientation` |
| 15 | **Engine limit, no change of the library.** WebKit at 140 px: „Pflan-“ stands 12.5 px past its 29 px step, „nah-“ 2.4 px out of the component; Chromium and Firefox 0. With the line as a size container WebKit has 0 too, but a line in a `fit-content` place shrinks from 291 to 256 px and „An-ge-bot“ loses its hyphens, a new break of words that fit. `orientation="auto"` has 0 at 140 px; the story says so |
| 16 | 360 px, all 140 docs pages: *Surfaces* 67 → 0 px; no page is wider because of a table (4.3.0: 136 pages wider for any reason, now 42, see *Findings*) |
| 17 | The box is a tab stop only while the table passes the window (`role="group"`, name "Table: <column heads>"). Tab and ring in three engines and both themes, arrow keys scroll; rows, column headers and cells counted as in 4.3.0; no new axe violation. 1280 px: geometry as in 4.3.0; two pages that were 82 and 87 px too wide now fit |
| 18 | *Gates* and *Comparison* |
| 19 | Draft below |

## Gates

All gates ran on the tree of commit `0586011f` (later agents skip a gate while `git diff --quiet 0586011f -- libs tools apps .storybook` holds).

| Gate | Result |
|---|---|
| Jest (`--ci --maxWorkers=4`) | exit 0 at the first run: 674 suites, 12,107 tests passed, 8 skipped (round 3: 12,097); no worker crashed |
| lint · typecheck | 0 errors, 165 warnings (as 4.3.0) · green |
| `test:tools` · production build · manifest | 140 of 140 · green · green (125 components) |
| `build-storybook` | green, 1,795 stories; copy in `tmp/095/storybook-f` |
| Consumer check `--only=22` · `check-entries` · `check-trusted-types` | green (core 22.3.4) · 34 of 34 · 194 of 194 |
| axe | 0 violations in 152 views: the 38 stories of both bar charts, 360 and 1280 px, both themes. Other stories: round 2, unchanged since |

**Demo:** no file changed; `demo:build`, `demo:guard` and `guard --html` green. 128 views: 0 axe violations, no page wider than the window, nothing in the console; 126 equal to round 3, 2 differ by 1 of 255 levels in at most 32 pixels (*not-found*, *tasks/import*, no chart there).

## Comparison of all stories

**Round 4:** only the files of the two vertical charts changed since `66866779`, and only those two call `fillValues`, the one shared function that changed, so the table below (round 3) holds for every other story. The 169 chart stories shot again (676 shots, `tmp/story-shots/095/all4`): against round 3 670 equal, 6 differ, both meant: *Twelve Months* (third chart) and `bar-chart--long-names-at-the-edges-de` at 360 px. Against 4.3.0 658 equal, 12 new, 6 differ: the three stories of the row *Meant, round 3*.

7,180 shots (`tmp/story-shots/095/all3`, 1,795 stories, 360 and 1280 px, both themes), by hash against 4.3.0 (`094/all`) and round 2 (`095/all2`); `tmp/095/m3/tally.py` lists both.

| Cause (stories / shots) | Against 4.3.0 | Against round 2 |
|---|---|---|
| Equal | 7,056 shots | 7,065 shots |
| **Meant, round 3**, at 360 px: `stacked-bar-chart--many-long-names`, `-de` and `bar-chart--long-names-at-the-edges-de` (4 more values, the others in place); against round 2 also `bar-chart--many-long-names`, `-de` | 3 / 6 | 5 / 10 |
| **Meant, rounds 1 and 2:** `sidenav--item-size-sm`, `app-shell--workspace-menu`, `next-step-card--field-large-text` | 3 / 6 | – |
| Time of day: chat, log viewer | 21 / 84 | 21 / 84 |
| `icon--all-icons`: glyphs not loaded yet | 1 / 4 | 1 / 4 |
| Raster: 1 to 47 pixels, at most 24 of 255 levels | 11 / 12 | 12 / 13 |
| New stories | 3 / 12 | 1 / 4 |

The other 32 stories of the two charts have the hash of 4.3.0.

## Deviations from the design

Rounds 1 and 2: none. Round 3: two, both agreed (`review.md`, round 3). Round 4: none. Changed assertions of round 1, each for a reason of the spec: `bar-chart.large-text.spec` (pinned the overlap of AC-1), `density.large-text.spec` (56 instead of 46 sheets have rules for enlarged text), `number-input.label-074.spec` (the label's rule gains `overflow-wrap: break-word`).

Round 2, each because the finding asks for it: `chart-columns.spec` (the values' step was 1 or a multiple of the names' step, now also a divisor: R-1-1), `chart-tick-band.spec` (hash of *bar negative*, whose value stood on a name: R-1-2; a chart clear of its name is pinned to 4.3.0 beside it), `bar-chart.crowded.spec` (the chart "as before" has negative values that don't reach the names: R-1-2; the limit of a name's width: R-1-7).

## Findings, not changed

**A value on a number of the y axis (`queue`, older fault):** in `lc-bar-chart` a high first column can put its value on a tick label. 19 of 1,440 random views of round 4 (4.3.0: 52); in round 3, 13 of 720 at 308 to 481 px, wide values ("777877" on the top tick); 4.3.0 has the same 13 and 15 more, `8295ab6f` and `sb-j` the same. The chart asks `valueOnTick` only where `crowded()` or enlarged text applies. `lc-stacked-bar-chart`: 0.

**The docs page of `lc-table` opens slowly (as in 4.3.0, backlog):** about 35 s in Chromium and 18 to 20 s in WebKit until its first paint, with some 90 tables of live stories on one page. The boxes of wide tables work right after it; a measuring script must wait for that.

**New in round 4, all `backlog`, none of them cut or covered:**

1. Two values **of the step** may stand less than a space apart (rule 1 px, which AC-31 keeps): "114 €" and "115 €" 1.8 px apart. Against 4.3.0 new in 3 of 1,440 random views and 13 to 15 of 720 of mostly ones, through the divisor of R-1-1; 4.3.0 has 16 and 164 of its own.
2. An added value beside the **bold** total has 3.4 instead of 3.9 px as drawn, in 1 of 1,440 views: bold figures are 0.5 px wider than the table.
3. A total over its **own** column, not risen, the bold one included, may stand 0 to 1 px under the top edge: 87 of 600 views of the bold set (4.3.0: 86, `sb-l`: 87). `lc-bar-chart` does it too: 164 of 1,440 random views of both charts (4.3.0: 135, with fewer values). Nothing is over the edge. By the letter of AC-30 a total needs 1 px; please confirm that this may stay.

## Changelog draft

`tmp/095/changelog-draft.md`, passed by `neutral-content.spec` (39 of 39) while pasted into `CHANGELOG.md`; the release-manager sets the date.

### [4.3.1] - 2027-01-02

Long names and long labels keep to their own place: the names under a bar chart no longer lie over each other, and a field's label no longer runs into the field beside it. A closed `lc-combobox` takes nothing that nobody saw, and the collapse button of `lc-sidenav` stays in its rail at 200 % text. Charts show more of their values on a phone, and none that a column beside it cuts off. No API breaks.

#### Fixed

- **`lc-bar-chart`, names that would touch**: in a vertical chart with `labelLayout="axis"`, the default, a long name ends in "…", or only every second, third, … column keeps its name, as in `lc-stacked-bar-chart` since 4.3. Twelve names of about 20 letters lay over each other in 58 places at 360 px, 22 at 768 and 12 at 1280; now in none, also with `target`, a legend and negative values. A column with a name keeps its value first, and every other column has its value where there is room between them: 7 to 12 of 12 at 360 px. The accessible name of the chart keeps every name and every value in full, and prerendered HTML follows the same rule. A chart in which no names touch keeps its names and values, as do `wrap` and horizontal bars. Many long names have the most room with `orientation="horizontal"`.
- **`lc-stacked-bar-chart`, and `lc-bar-chart` with `labelLayout="thin"` or enlarged text, show more values**: where only every second, third, … column keeps its name, every other column has its value where there is room, and the value may stand up to half a bar beside its middle. A chart of twelve long names shows 4 to 7 values at 360 px instead of 2. An added value keeps at least the width of a space from the value beside it. Names in `lc-stacked-bar-chart` are shortened only where they would touch; until now a gap of up to 2.6 px already shortened them.
- **`lc-stacked-bar-chart showValues`, a total under the column beside it**: in a vertical chart at normal text size, a total wider than its column ended under a higher column beside it and read as another number, "31000" as "3100". With twelve months and totals of five figures this happened to 8 of 12 at 360 px; now to none. Such a total moves aside over its own column, and is left out where it has no room there; the `emphasized` one always stays: it rises over the columns beside it and their totals, and where it would leave the chart at the top, the plot starts a few px lower. A tick label that such a total would touch gives way. The other totals keep their place over their columns, and the accessible name has every total. A chart whose totals are free is drawn as before.
- **`lc-bar-chart` and `lc-stacked-bar-chart`, numbers with many ones**: the charts took a "1" for narrower than it is drawn, so "1,110" ended under the next column and read "1,11". Every figure now counts with its drawn width.
- **`lc-bar-chart`, the value of a negative bar**: where a bar reached the lower end of the chart, its value stood on the name under it ("-25" on "Care"). Such a chart now gives the value a line of 12 px of its own. A chart in which the two don't meet is unchanged.
- **`lc-combobox`, the keyboard on a closed list**: ArrowUp opens the list, as ArrowDown does and as in `lc-select`; before, it moved a highlight that nobody saw. Enter takes an option only while the list is open. Creating an entry from typed text works as before.
- **`lc-combobox loadOptions` with `startAtChoice` or `showArrow`**: a field that shows its choice again, after it was emptied or typed in and then left, no longer opens with the results of the dropped text or with "No results". It opens where the loaded results hold the choice; otherwise the list stays closed until the user types. A late answer to the dropped text changes nothing. A field without a choice, emptied, cleared or reset, doesn't show the results of its earlier text either. The field asks the loader no more often than before.
- **Field labels with enlarged text**: a word longer than its field breaks, with a hyphen where the page names its language (`lang`), instead of running into the field beside it. In a field of 150 px at 200 % a long label stood up to 96 px out, in 16 of 18 fields; now in none. It applies to the label of every field and to the legend of `lc-checkbox-group` and `lc-radio-group`. At normal text size only a word wider than its field changes.
- **`lc-sidenav showCollapseToggle` and the same row of `lc-sidenav-placeholder`** at 200 % text: the button keeps its 44 × 44 px and stays inside the collapsed rail, with its icon on the column of the other icons; it was 88 × 88 px on a rail of 66 px. Its row is 77 px high instead of 121. With `itemSize="sm"` the icon of the expanded rail stood 3 px before the column of the other icons at every text size and is on it now, and the button of 36 × 36 px is pressed on 44 × 44 px. Otherwise nothing changes at normal text size.

#### Compatibility

- **No API breaks**, no new input and no new dependency; the peer range stays `^22.0.0`. Nothing has to change in an app.
- **Visual baselines that move at normal text size**: a vertical `lc-bar-chart` whose names touched, with more values and its names shortened or left out; one with a negative value that met a name, its plot 12 px shorter; a vertical `lc-stacked-bar-chart` and a `thin` `lc-bar-chart` that left out names, with more values; a vertical `lc-stacked-bar-chart` with a total under the column beside it, with fewer totals; either chart with numbers of many ones where its values are close together, with values a few px aside, more or fewer; the collapse button of an expanded `lc-sidenav` with `itemSize="sm"`, 3 px further in; and a field with a word in its label that is wider than the field.
