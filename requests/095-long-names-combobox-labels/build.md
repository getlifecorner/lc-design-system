# Build 095: Long names in the bar chart, the closed combobox, long field labels, and the whole backlog of 4.3 (4.3.1)

- **Branch:** `fix/4.3.1-long-names-combobox-labels`, on `1b5f5e1f`, linear, not pushed
- **Commits:** `2108cd12` round 1 (AC-1 to AC-19) · `8295ab6f` round 2 (R-1-1 to R-1-7, AC-20 to AC-26). Gates and shots below are those of round 2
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

## Round 2: the findings of the review

| AC | Done | Measured (4.3.0 → now) |
|---|---|---|
| 20 · R-1-1 | As proposed: smallest divisor of the names' step, else the first multiple; the values of named columns are placed first | `many-long-names` at 360 px: hours 5 → 6, results 6 → 6 of 12; the same hours with `thin` or stacked 2 → 6, the stacked story 2 → 4 (two more are covered by higher columns). Enlarged text, 606 states: never fewer. At 100 % **24 states with fewer**, see *Fewer values* |
| 21 · R-1-2 | The line of 12 px wherever a value and a name would meet; it grows with the text | "-25" on "Care": boxes 10 px into each other → 2 px apart, baselines 4 → 16 px. 6,000 random charts: no meeting; a chart without one has the hash of 4.3.0 |
| 22 · R-1-3 | Inline code in running text breaks in its line; the spacing scale wraps. Code in tables keeps its line (their box scrolls) | 140 pages: 63 wider than the window at 320 px → **0**; 42 at 360 px → **0**. WebKit: 140 pages at 320 px → 0; Firefox: 0 on the four pages of the finding. At 1280 px the rule moves one page (`icon`, a code line wider than its column) |
| 23 · R-1-4 | `#b97ddf` for attribute values, and for keywords and at-rules, which had the same purple | Lowest contrast in a code block 4.40 → 4.79:1, both themes, all pages |
| 24 · R-1-5 | Results go with the text they answer, also by ×, `reset()` and a late answer | Real keys: after dropped text ArrowDown showed "Braunschweig", now "No results", as in an untouched field. Number of loader calls unchanged. Only with `startAtChoice` or `showArrow`; a plain loader field is as in 4.3.0 |
| 25 · R-1-6 | Inset from the items' own padding; press area by a 4 px ring, as the row action has it | Icon 30 → 33 = items 33, at a root of 16, 24 and 32 px and in the placeholder; press area 44 × 44, button 36 × 36 and rows unchanged |
| 26 · R-1-7 | **Holds**, so the factor went: names touch by their drawn width (≤ 1.007 × the table from 10.9 px on in the three engines), 1.01 instead of 1.04. Bold names (`emphasized`) measure up to 1.16 × and keep 1.04 | Whole from: eight quarters 468 → 456 px, twelve German months 758 → 738, six teams 402 → 394. 330 to 860 px in steps of 2, three engines, both charts: no two names touch, least gap 0.5 px. Server HTML uses the same table. Windows and Android not measured |

### Fewer values than in 4.3.0 (for the designer)

4.3.0 drew the values of crowded names at any step; a divisor is stricter. Windows of 320 to 560 px in steps of 4, 100 % text:

| Chart | Window | 4.3.0 → now | Why |
|---|---|---|---|
| Hours, 12 long names | 404–428 px | 6 → 3 | Names' step 5 is prime: only 1 or 5 |
| Hours | 320–340 px | 3 to 4 → 2 | Names' step 7 |
| Results with `target` and negative values | 320–340 px | 6 → 2 | Names' step 7 |
| Twelve months, values of five figures | 320–332 px | 1 → 0 | Names' step 2; every value is covered by a higher bar beside it |
| Months with negative values | 320 px | 4 → 3 | Names' step 2 |

Not built, because uneven gaps are a visual decision: a step that is no divisor, leaving out the value that would stand too near the next named column. Computed: 5 of 12 at 404–428 px (gaps of 2 and 3 columns), 6 (results) and 4 (hours) at 320–340 px; where a divisor fits nothing changes.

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

All gates ran on commit `8295ab6f` (later agents skip a gate while `git diff --quiet 8295ab6f -- libs tools apps` holds).

| Gate | Result |
|---|---|
| Jest (`--ci`) | 674 suites, 12,075 tests passed, 8 skipped (round 1: 673 / 12,052). Three workers crashed (SIGSEGV) at `input.invalid`, `line-chart.gaps` and `split-button.component`; alone they pass (24, 15, 17), counted here |
| lint · typecheck | 0 errors, 165 warnings (as 4.3.0) · green |
| `test:tools` · production build · manifest | 140 of 140 · green · green (125 components) |
| `build-storybook` | green, 1,794 stories; copy of the same state in `tmp/095/storybook-b` |
| Consumer check `--only=22` · `check-entries` · `check-trusted-types` | green (core 22.3.4) · 34 of 34 · 194 of 194 |
| axe, stories | 0 violations in 728 views: the 169 stories of round 1 and the 13 of `stacked-bar-chart`, 360 and 1280 px, both themes |

**Demo:** no file changed; `demo:build`, `demo:guard` and `guard --html` green (121 of 123 components, 16 pages). 128 views: 0 axe violations, no page wider than the window, nothing in the console; 127 equal to 4.3.0, 1 differs by 1 of 255 levels in 47 pixels.

## Comparison of all stories with 4.3.0

7,176 shots (`tmp/story-shots/095/all2` against `094/all`): 7,055 equal, 113 differ in 42 stories, 8 belong to the two new stories. No story with a negative bar moved.

| Cause | Stories / shots |
|---|---|
| **Meant:** `stacked-bar-chart--many-long-names`, `-de` at 360 px (more totals); `sidenav--item-size-sm`, `app-shell--workspace-menu` at 1280 px (collapse icon 3 px further in); `next-step-card--field-large-text` at 360 px (AC-10) | 5 / 10 |
| Time of day: chat, log viewer | 22 / 85 |
| `icon--all-icons`: glyphs not loaded yet | 1 / 4 |
| Raster: 1 to 47 pixels, at most 24 of 255 levels | 14 / 14 |

## Deviations from the design

None. Changed assertions, each for a reason of the spec: `bar-chart.large-text.spec` (pinned the overlap of AC-1), `density.large-text.spec` (56 instead of 46 sheets have rules for enlarged text), `number-input.label-074.spec` (the label's rule gains `overflow-wrap: break-word`).

Round 2, each because the finding asks for it: `chart-columns.spec` (the values' step was 1 or a multiple of the names' step, now also a divisor: R-1-1), `chart-tick-band.spec` (hash of *bar negative*, whose value stood on a name: R-1-2; a chart clear of its name is pinned to 4.3.0 beside it), `bar-chart.crowded.spec` (the chart "as before" has negative values that don't reach the names: R-1-2; the limit of a name's width: R-1-7).

## Findings, not changed

The four of round 1 are solved (R-1-2, R-1-3, R-1-5, R-1-6). Open for the designer: the decision under *Fewer values*, and the first of these two.

**Totals of `lc-stacked-bar-chart` under a higher column (fault of 4.3.0, proposed: should-fix).** With `showValues` at 100 % text and every name drawn, a total wider than its column lies partly under the higher column beside it and reads as another number: "31000" as "3100", "52000" as "5200".

| Chart | Covered totals in 4.3.0, by window |
|---|---|
| Twelve months, five figures | 8 of 12 at 344–376 px, 7 at 384–448, none from 456 |
| Twelve months, four figures | 7 of 12 at 344–376 px, none from 384 |
| Eight quarters, six figures | 5 of 8 at 320–384 px, none from 392 |
| Eight quarters, five figures | 5 of 8 at 320–328 px, none from 336 |

- **This version makes it wider by one window:** the months keep all their names from 336 px instead of 344 (R-1-7). At 336–340 px 4.3.0 drew 0 (five figures) and 3 totals (four figures); now 12, of them 8 and 7 covered.
- **Cause:** the chart compares totals only with totals at about the same height, not with the columns beside them.
- **Cure:** the kit's own rule (`placeValues`: a total moves aside, else it is left out), only in a chart where a total is covered. Computed with approximate geometry: 4 to 6 of 12 and 3 to 4 of 8 totals stay, about as many as are readable today. Not built, because it removes values and this round must not. Script: `tmp/095/m2/covered.mjs`.

**The docs page of `lc-table` opens slowly (as in 4.3.0, backlog):** about 35 s in Chromium and 18 to 20 s in WebKit until its first paint, with some 90 tables of live stories on one page. The boxes of wide tables work right after it; a measuring script must wait for that.

## Changelog draft

`tmp/095/changelog-draft.md`, passed by `neutral-content.spec` (39 of 39) while pasted into `CHANGELOG.md`; the release-manager sets the date.

### [4.3.1] - 2027-01-01

Long names and long labels keep to their own place: the names under a bar chart no longer lie over each other, and a field's label no longer runs into the field beside it. A closed `lc-combobox` takes nothing that nobody saw, and the collapse button of `lc-sidenav` stays in its rail at 200 % text. Charts show more of their values on a phone. No API breaks.

#### Fixed

- **`lc-bar-chart`, names that would touch**: in a vertical chart with `labelLayout="axis"`, the default, a long name ends in "…", or only every second, third, … column keeps its name, as in `lc-stacked-bar-chart` since 4.3. Twelve names of about 20 letters lay over each other in 58 places at 360 px, 22 at 768 and 12 at 1280; now in none, also with `target`, a legend and negative values. A column with a name keeps its value, and between two of them stand as many values, in even steps, as have room: 6 of 12 at 360 px. The accessible name of the chart keeps every name and every value in full, and prerendered HTML follows the same rule. A chart in which no names touch keeps its names and values, as do `wrap` and horizontal bars. Many long names have the most room with `orientation="horizontal"`.
- **`lc-stacked-bar-chart`, and `lc-bar-chart` with `labelLayout="thin"` or enlarged text, show more values**: where only every second, third, … column keeps its name, the values between them stay as long as they stand apart. A chart of twelve long names shows up to 6 values at 360 px instead of 2. Names in `lc-stacked-bar-chart` are shortened only where they would touch; until now a gap of up to 2.6 px already shortened them.
- **`lc-bar-chart`, the value of a negative bar**: where a bar reached the lower end of the chart, its value stood on the name under it ("-25" on "Care"). Such a chart now gives the value a line of 12 px of its own. A chart in which the two don't meet is unchanged.
- **`lc-combobox`, the keyboard on a closed list**: ArrowUp opens the list, as ArrowDown does and as in `lc-select`; before, it moved a highlight that nobody saw. Enter takes an option only while the list is open. Creating an entry from typed text works as before.
- **`lc-combobox loadOptions` with `startAtChoice` or `showArrow`**: a field that shows its choice again, after it was emptied or typed in and then left, no longer opens with the results of the dropped text or with "No results". It opens where the loaded results hold the choice; otherwise the list stays closed until the user types. A late answer to the dropped text changes nothing. A field without a choice, emptied, cleared or reset, doesn't show the results of its earlier text either. The field asks the loader no more often than before.
- **Field labels with enlarged text**: a word longer than its field breaks, with a hyphen where the page names its language (`lang`), instead of running into the field beside it. In a field of 150 px at 200 % a long label stood up to 96 px out, in 16 of 18 fields; now in none. It applies to the label of every field and to the legend of `lc-checkbox-group` and `lc-radio-group`. At normal text size only a word wider than its field changes.
- **`lc-sidenav showCollapseToggle` and the same row of `lc-sidenav-placeholder`** at 200 % text: the button keeps its 44 × 44 px and stays inside the collapsed rail, with its icon on the column of the other icons; it was 88 × 88 px on a rail of 66 px. Its row is 77 px high instead of 121. With `itemSize="sm"` the icon of the expanded rail stood 3 px before the column of the other icons at every text size and is on it now, and the button of 36 × 36 px is pressed on 44 × 44 px. Otherwise nothing changes at normal text size.

#### Compatibility

- **No API breaks**, no new input and no new dependency; the peer range stays `^22.0.0`. Nothing has to change in an app.
- **Visual baselines that move at normal text size**: a vertical `lc-bar-chart` whose names touched, with its values at other steps (more or fewer than before, depending on the width); one with a negative value that met a name, its plot 12 px shorter; a vertical `lc-stacked-bar-chart` and a `thin` `lc-bar-chart` that left out names, with more values; the collapse button of an expanded `lc-sidenav` with `itemSize="sm"`, 3 px further in; and a field with a word in its label that is wider than the field.
