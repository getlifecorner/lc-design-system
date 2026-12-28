# Review 093, WP3: charts, pipeline, Gantt chart, log viewer, stat-trend, dependency viewer

**Verdict: approved** (round 2, below). R-3-1 to R-3-3 and R-6-5 are fixed, all rows pass, all deviations are accepted. No must-fix and no should-fix is open in WP3; R-3-4 is with WP4 and WP1, five nits go to the backlog.

## Round 1 — 2026-12-28, `7eb950de..cd10f834`: changes requested

- **Reviewed:** the frozen Storybook `tmp/093/storybook-wp3` against `tmp/093/storybook-4.1.0`, the diff of the package, `build-wp3.md`, `design-frame.md`.
- **How:** the developer's 824 shots by list (201 differ, 8 are new; every one is on the AC-6 list or named in the report), three pictures looked at (two sheets with 23 stories at 360 px, light and dark; the gauge in Firefox's forced colours). Own measurements: 144 data sets with random and extreme values in gauge, bar, stacked bar and waterfall chart at 360@16, 1280@16 and 360@32 in both versions; the 44 stories of stat-trend, legends, viewers, heatmap, Gantt chart and term band at 320@32 in both versions; `lc-pipeline` in eight kinds of places, three engines. The gates were not repeated. Scripts and logs: `tmp/story-shots/093/review/wp3/`.

| Row | Verdict | Evidence |
|---|---|---|
| AC-93 `lc-pipeline` | **fails in columns → R-3-1** | The words: pass. Six stories at 320, 360 and 390 px: from 22 px root text on no word is broken, but for one in `long-labels-de` at 320@32. At 16 to 20 px `long-labels-de` breaks 4 or 5 at a syllable, as designed, and `months-de-compact` one (320@18, 360@20) |
| AC-104 | pass; **side effect → R-3-3** | Texts outside the stacked chart 141 → 14 at 100 %; gauge: data sets with a text outside or over another 24 → 7 of 24; bar chart 360@32 18 → 8 of 40, at 100 % the same as before; waterfall 0 |
| AC-41, 42, 43 | pass | Values readable on every fill in both themes; edge of the empty part and both ends of the scale inside the gauge |
| AC-44 to 47, 49 to 55, 105 to 107, 120, 124 | pass | Shots, diff and the sweep at 320@32: nothing cut, no text over another and no wider page that 4.1.0 doesn't have too (`term-band--cases` +8 px comes from the story's own list, 0 at 360@32) |
| AC-48 | closed without a change: accepted | By the developer's values (pills of 145 to 222 px against a least width of 88), not measured again; the sweep shows nothing at the pills |

### Findings

| ID | Severity | Component | Finding |
|---|---|---|---|
| **R-3-1** | **must-fix**, new in 4.2; the 0 px also in 4.1.0 | `lc-pipeline` | With enlarged text, pipelines in equal columns widen the page by 116 to 934 px. At 100 % one with `activeStep` is 0 px wide in a place without a width |
| **R-3-2** | should-fix, also in 4.1.0 | area, line, scatter, radar, bar chart | The mark of a legend entry stands between the lines of a name of two lines |
| **R-3-3** | should-fix, mostly also in 4.1.0 | `lc-stacked-bar-chart` | At 100 % a segment shows its value from 14 px on, also where the value is wider than the segment |
| **R-3-4** | should-fix, also in 4.1.0, **not WP3** | `lc-stepper` (WP4), `lc-assignment` (WP1) | The fault of R-3-1 at normal text size |
| R-3-5 | nit, also in 4.1.0 | `lc-gauge` | A value of five or more figures or with a long unit laps 2 px over the ends of the scale in `md` and `lg` („40000 €“ of „1000000 €“) |
| R-3-6 | nit, also in 4.1.0 | `lc-stacked-bar-chart` | At 100 % many long names or totals under and over columns lie over each other (12 columns with names of about 20 letters at 360 px) |

**R-3-1, cause.** `contain-intrinsic-inline-size` is the wished **and** the least width of the box. A card with a pipeline in a `1fr` column or a flex row can therefore not get narrower than 16rem, though the upright form exists for exactly these places; `min-inline-size: 0` only helps the pipeline itself, not the card around it. The line proposed in *Open points* would bring the same to 100 % text: page +252 px at 360, +150 at 768 px.

| Three engines, `progress-de` | 4.1.0 | Built | With the frame |
|---|---|---|---|
| Two equal columns: 360@32, 768@32, 1024@32 | page +0 (Chromium) | **+332, +372, +116** | +0, +0 (1024: not measured) |
| Three equal columns: 360@32, 768@32, 1280@32 | +4, +0, +0 | +670, **+934, +422** | +4 (WebKit +29, Firefox +2; 54 px each), +0, +0 |
| 100 %: `fit-content`, centred, flex row, `auto 1fr`, table | **0 px** | **0 px** | 256 px; 128 and 239 px, upright, beside a long text at 360 px |
| In a block or in columns, 100 % | 328 × 57; 122 × 176 | same | same |

**Fix (tried):** a frame inside the host is the container, the host is a grid. Under `minmax(0, 1fr)` the least width is 0 and the wished one 16rem. This replaces the block in `design-frame.md` AC-93.

```scss
// template: <div class="lc-pipeline-frame"> around the <ol>; without a rule it is a plain block
@mixin measured {
  display: grid; grid-template-columns: minmax(0, 1fr); max-inline-size: 100%;
  > .lc-pipeline-frame { container: lc-pipeline / inline-size; contain-intrinsic-inline-size: min(16rem, 80vw); }
}
:host(.lc-pipeline-host--progress) { @include measured; }
@include mix.enlarged-text { :host(.lc-pipeline-host--horizontal) { @include measured; } }
```

`pipeline.progress.spec.ts` l. 119 and `pipeline.wrap.spec.ts` l. 125 to 135 pin the container at the host; they change for this reason. New story: two cards with `activeStep` in `1fr 1fr` and one centred, page +0 at 360 and 768 px, 100 and 200 %.

**R-3-2, fix (tried).** `align-items: flex-start` on the item (`anatomy.legend-item` or the five sheets) and on the mark `margin-block-start: calc((1lh - <its height>) / 2)`: 0.75rem area, 0.1875rem line, 10 px scatter, radar and bar, 12 px for the tick of the target. Six stories at 360, 1280 px and 360@32: entries of one line pixel-equal. With two lines the mark is 0.75 px from the middle of the first line (10.5 before), with five at 200 % 0.5 px (78.5). `lc-term-band` aligns by the baseline and stays.

**R-3-3, fix (tried, bundle patched).** `showValue: valueInk !== null && valueFits(valueText, len)` at every text size (`stacked-bar-chart.component.ts` l. 561); the JSDoc says "when it fits" already. In 40 random data sets no value touches another text any more (all overlaps: 435 → 265 at 360 px, 94 → 67 at 1280 px, the rest are names and totals, see R-3-6); 360@32 as built. In 4.1.0 it was the same fault, and two horizontal data sets that were clean there got it with the narrower plot of AC-104. The stories with values are pixel-equal at 360 and 1280 px, no value is lost, so there is nothing for the AC-6 list.

**R-3-4, fix (tried in Chromium).** `:host { display: grid; grid-template-columns: minmax(0, 1fr); }` for the stepper, whose container is inside already; a frame as in R-3-1 for the assignment. Two in equal columns at 768 px: page +484 and +612 → 0, in a place without a width 576 and 640 px as before, alone the same size. Please hand it to WP4 and WP1.

**R-3-5 and R-3-6:** to the backlog; only extreme data shows them, and there is a way around each (`formatValue` with a short form such as „1 Mio. €“; `orientation="horizontal"`). Thinning names out at 100 % would change charts that are right today.

### Decisions

| Point | Decision |
|---|---|
| `Highlight` in the gauge, Firefox on macOS 2.94:1 | **Stays.** It is the reader's own colour, chosen by the system, and every other value of the kit has it (progress bar and ring, slider, bar charts). The empty part has its edge in `GrayText`, 5.17:1, so where the value ends shows without the blue; the value stands beside it as text. The Windows contrast themes give 6.8 to 11.8:1, Chromium 14.37:1 |
| `activeStep`, 0 px | Built with R-3-1, not with the proposed line |
| Mark between the lines | Built: R-3-2 |
| AC-41, 43, 45, 50, 53, 93, 104, 106, 124: deviations | All accepted. AC-45: a chart higher than `height` is better than a name left out |
| Line for `colors.mdx` (WP6) | Yes, after "not for text": "A value on a chart colour is black or white, whichever is stronger (at least 4.5:1)." |

### Addition to the AC-6 list: confirmed, please add to `spec.md`

`dependency-viewer--fit-contain-vertical` at 360 px (AC-50, minus shown disabled) and `state-strip--german` at 360 px (AC-125). The Gantt chart's `initial-view-*` and the log viewer's times and raster follow the clock and are no change.

## Round 2 — 2026-12-28, `a76edc8c..51dd6755`, `ad75f76e..8924cc8b`: approved

Frozen Storybook `tmp/093/storybook-wp3-r2`, the diff, three sheets of pictures. Logs `r2*.log` beside those of round 1.

| Finding | Verdict | Evidence |
|---|---|---|
| R-3-1 | **fixed** | Two lines in eleven kinds of places, 360 to 1280 px, 100 and 200 %, three engines (528 values): page +0 with `activeStep` but for +2 to +29 in columns of 54 px (360@32), as in 4.1.0; no line is 0 px wide. Now measured as well: 1024@32 in columns of 438 and 275 px, page +0. Story `progress-in-columns`: +0 at 360, 1280, 360@32 and 1024@32 |
| Without `max-inline-size: 100%` | **accepted** | It was not needed: in a centred place of 122 px the line is 122 px wide without it, in three engines, and an app's `width: 640px` stays 640 |
| R-3-2 | **fixed** | Six stories, three sizes, Chromium: the mark is 0.75 px (0.5 at 200 %) from the middle of the first line with one to five lines; the height of the entries is the same |
| R-3-3 | **fixed** | The 40 random data sets of round 1: no text lies over the value of a segment at 360@16, 1280@16 and 360@32; all other counts as with my patch (265, 67, 21) |
| R-6-5 | **fixed** | PDFs without background graphics from nine stories, light and dark: every mark is there in its colour. The state strip and the month grid belong to it, thank you for adding them |

**Pipelines without `activeStep` in columns at 360 px and 100 % text (page +84, +306): a known limit, as in 4.1.0.** Five steps need 172 px (`md`); two cards side by side on a phone give 122. Alone the line fits every phone, and from 768 px on every column was wide enough. I tried to let it measure its place at every text size: the 84 and 306 px go to 0, but lines that are right today change. `long-labels-de` in a centred place shrinks from 550 × 89 to 256 × 141 px, and in three cards at 768 px the line stands upright, 286 instead of 110 px high. That is no change for a minor version. The way out is `orientation="vertical"`, or cards below each other on a phone.

**Backlog** (nits, besides R-3-5 and R-3-6; all were there in 4.1.0, R-3-7 by the code):

| ID | Component | Point |
|---|---|---|
| R-3-7 | `lc-pipeline`, `lc-gantt-chart` | On paper without background graphics the nodes of done and coming steps, the line between them and the fills of the Gantt bars are missing; only the weight of the label tells done from coming. The same kind as the progress bars and calendar entries that WP6 put to R-2-5, so one decision for all. For the pipeline `print-color-adjust: exact` on `__node` and `__connector` brings them back (tried); the Gantt chart is not solved |
| R-3-8 | `lc-pipeline` | At 200 % in a column of about 105 px a label has 24 px beside its node and breaks letter by letter, as the new story shows at 360@32. A label below its node would have the whole column |
| R-3-9 | `lc-pipeline` | The JSDoc of `orientation` could name the limit above |

## For the memory

- `contain-intrinsic-inline-size` is also a least width: a card around it blows up a `1fr` column. A grid host with `minmax(0, 1fr)` around an inner container has the least width 0 and keeps the wished one (three engines). Test size containers in equal columns, not only in `fit-content`.
- A rule put in by injection needs `!important` against `[_ngcontent]`, or the measurement shows half a fix. Before a rule is made general, measure what it does to the places that are right today, not only to the broken one.
- Random data through `updateStoryArgs` (`data.mjs`) finds what the stories don't; compare with the last version, or its old faults look new.
