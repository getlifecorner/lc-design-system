# Build 094, WP2: Lists, charts, records

- **Branch:** `feat/4.3-wp2` (working copy `wt/094-wp2`, from `a7917d10`, **not joined**), head `62cd0f6a`. All 17 rows are done; AC-26 and AC-28 are closed by the design (AC-26 nothing to build, AC-28 docs).
- **Storybook:** `tmp/094/storybook-wp2` (`62cd0f6a`). "360@32" = 360 px wide, text at 200 %. Values: 4.2.0 → now. Three engines = Chromium, WebKit, Firefox.

## Acceptance criteria
| AC | Commit | What, and what was measured |
|---|---|---|
| 17 | `643d6e84` | As in design §3.6. `link-rows-with-action-de` 360: 137 → 109 px, text room the same; every other row of the 40 list stories the same boxes at 360, 700 and 1280 px. 360@32: rows whose end part had wrapped 43 to 48 px less high, page +0. Three engines |
| 18 | `1f36f344`, `0edc58ac` | `md` and `lg`, nine values: value and scale ends share 0 px (4.2.0: up to 54 × 12 px, and 8 px out of the drawing). First the font gets smaller (to 75 %), then the value stands above the ends: **more than the row says**, because 75 % is not enough for seven figures. New stories `charts-gauge--many-figures`, `-de` |
| 19 | `2afe0ea5` | 12 names of about 20 letters at 360 px: 59 → 0 pairs touch; one pair of boxes still shares 6 × 1 px (axis "0" and the first name, no ink). Horizontal unchanged. New stories `charts-stacked-bar-chart--many-long-names`, `-de`. **`lc-bar-chart`, same names (note only): 58 pairs at 360, 22 at 768, 12 at 1280 px** |
| 20 | `8440f511`, `454499d6` | `progress-in-columns` 360@32: label 24 × 260 → 104 × 42 px, line 958 → 544 px, 0 breaks inside a word, page +0. The other nine pipeline stories and all 29 of avatar and avatar group: same picture at 360@32. Three engines, LTR and RTL |
| 21 | `8440f511` | JSDoc of `orientation`; it is in the manifest |
| 22 | `8440f511`, `19ea32b7` | `orientation="auto"`. 360 px: two cards 120 × 254 px upright, four columns 70 × 421 px (DE) and 387 (EN) with the label below, one card horizontal; page +0 at 320, 360, 768, 1280 px and at 200 %. Three engines, LTR and RTL. A spec renders it on the server. With `clickable` the tap area holds node and label in places of 70, 104 and 150 px |
| 23 | `49a47793` | Five names "Open General" … instead of "›"; JSDoc of `action` |
| 24, 25 | `9c32cbc5`, `00391cbe`, `6c79d216` | PDFs without graphics: nodes, lines, tints, dots, today and the picked day are there (missing before); dark page against light page 0 px, strongest text 16.5 to 17.5:1. The list's initials in a member colour: ink in a line of that colour, the same from the dark page (0 px), 17.5:1 |
| 26 | – | Closed in design §3.7 |
| 27 | `30bc9875` | `de` on touch: 320@32 all tiles 148 px (76 to 148), 360@32 all 112 px, 0 px empty; row height and widths the same. **Addition:** the row stays in the pool at 100 % text: 13 px below the tiles in all stories (`de` 0, `long-pool-label-de` −4). The pool is 13 and 17 px higher there (224 → 237 and 241 px); a control with the focus still scrolls clear of it (margin 245 and 249 px). Three engines |
| 28 | `06097853` | JSDoc of the class and description of `avatar-group--large-text`; the manifest carries the story's text |
| 29 | `236d8865` | Last row of each of three groups without the line, 360 and 1280 px, light and dark |
| 30 | `c8346b55` | Points in a cell that pick another day: 8,586 (33 of 42 cells) → 0 at 768, 1024, 360, 320 px; area 44 × 44 px. New story `calendar--month-on-a-tablet-de` |
| 31 | `0bb8e9e8`, `4b52a932`, `62cd0f6a` | 320@32: `figure-tiles` +96 → 0, `entry-tones` +2 → 0 (the badge takes a second line, with enlarged text only), action of `row-actions-de` 10 px out → inside. Three engines. `long-terms-short-values` had +0 in the 4.2.0 build too, not +24 (its markup is robust now) |
| 32 | `e2444fbf` | JSDoc of `caption`; new stories `table--caption-in-a-narrow-box`, `-de`: 256 px and one line, without the cure 103 px and two lines (DE 105 px, three) |
| 33 | `113dbb15` | Placeholder at 360@32 ends in "…". Three engines |

## For the review, please decide
1. **`auto` at 768 px in four columns:** they are exactly 172 px wide, the five nodes just fit, so the line is horizontal (as §3.5 says) with labels of 28 px that break letter by letter (DE 16 to 23 breaks per line). A least label width in the condition would turn it upright.
2. **`orientation="vertical"` without `activeStep`** has no size container, so in a column of 104 px at 200 % its label is still 24 px wide. AC-20 names only the line that stands upright by itself.
3. **Labels of an upright `auto` line** keep the small font of the horizontal one (as §3.5 and the line with `activeStep` have it): 17 px high beside 21 px in `vertical`.
4. **Gauge `sm`:** the value's box overlaps the ends as in 4.2.0 (up to 41 × 6 px), the figures themselves stand clear. The row names `md` and `lg`.

## Deviations and changed assertions
- **AC-6 list, to add:** at 360@32 also `list--link-rows-with-action` (265 → 217 px) and `list--jump-marks` (219 → 171 px); `form-assignment--de` and `--long-pool-label-de` at 360 px on **touch** at 100 % (pool height, the addition above). No screen shot with a mouse shows them.
- **Assertions:** `internal/chart/chart-prerendered.spec.ts` and `chart-large-text.spec.ts` (three pinned the overlap of names and totals, they now ask for the thinned set); `description-list.wrap.spec.ts` (hyphens: the action only, never the value); `pipeline.wrap.spec.ts` (list of size containers); `list.chevron.spec.ts` (rules of the chevron 4 → 5).
- Outside the package only specs in `internal/chart`. The new stories bind their texts, so their snippets can be copied (`1de22ced`).

## Differences from 4.2.0
586 stories with a component of this package, 360 and 1280 px, light and dark, full page: 2,344 shots in `wt/094-wp2/tmp/shots`. **2,302 are the same**, 36 belong to the nine new stories, 6 differ on purpose, both on the AC-6 list: `list--link-rows-with-action-de` at 360 (AC-17) and `list--headings-in-columns` (AC-29).

The shots found two faults of mine, fixed on the head: `gauge--german` had a smaller font without need (`0edc58ac`), the badges of `timeline--transcript` stood 1 px higher (`62cd0f6a`). `drawer--large-form` 360 light flickers (36 px by 1 of 255, equal in a repeat). The shots of gauge, timeline and of the last 346 stories are of the head, the others of `1de22ced`; only gauge and timeline differ between the two.

## Gates, on `62cd0f6a`
| Gate | Result |
|---|---|
| Lint with `typecheck` | 0 errors, 165 warnings |
| Production build, `check-entries.mjs` | Green; 34 of 34 |
| Specs | Ten folders, `internal/chart`, `src/styles` on `1de22ced`: 146 suites, 2,910 tests, green. After it only gauge, timeline and one spec of `src/styles` changed; those three folders on the head: 32 suites, 1,354 tests, green |
| axe | 22 new and changed stories, 360 and 1280 px, light and dark: 88 pages, 0 violations |

## Shared files
- `styles/_typography.scss`, `typography.spec.ts`: `19ea32b7` is WP1's `841618a5`, taken over unchanged; joined after WP1 it falls away.
- `styles/touch-targets.spec.ts`: only the calendar's own `describe`.
- `styles/density.large-text.spec.ts`: the timeline joins the readers of the enlarged-text block, forty-three → **forty-four**. WP3 counts there too (file upload, stepper); whoever joins later adds up.

## Changelog draft
**Added**
- **`lc-pipeline orientation="auto"`**: a line that finds its direction itself. It is horizontal where its nodes fit and stands upright where they don't, for example in two cards side by side on a phone, where five steps made the page wider than the screen. No list of breakpoints, and it holds in prerendered HTML. The default stays `horizontal`; with `activeStep` a line did this already.

**Changed**
- **`lc-list`, badge and action below the text**: where the end of a row has a line of its own, its parts stand side by side at the end edge instead of one below the other. A row with a badge and a button on a phone is 109 px high instead of 137; with enlarged text such rows are 43 to 48 px less high. Beside the text they stand as before.
- **`lc-assignment` on phones**: the row of items keeps its room below, also when its heading or an item takes two lines (the items could reach 4 px out of their area). On such a screen (touch, a place narrower than 36rem) nothing in the pool scrolls down, so `--lc-assignment-pool-max-height` has no effect there any more; a lower value only pushed the items over the fields.

**Fixed**
- **`lc-pipeline` in a narrow column**: a progress line (`activeStep`) with less than 7rem of room puts each label below its node, where it has the whole column. In a column of 104 px at 200 % text a label had 24 px and broke every one or two letters.
- **`lc-gauge`**: a value of many figures ("1000000 €") no longer runs into the ends of the scale: it gets smaller, in steps, and then stands higher in the arc (`md`, `lg`). A value that had room is unchanged.
- **`lc-stacked-bar-chart`**: long names and totals that would touch are shortened or thinned out at normal text size too. A chart in which nothing touches is unchanged.
- **`lc-calendar`, month on a tablet**: a tap near the edge of a day picks that day; the area of the number reached 4 px into its neighbours.
- **`lc-list multiColumn`**: no line under the last row of a column group.
- **`lc-assignment` with enlarged text**: the items of the row on a phone are equally high, and a placeholder that doesn't fit the search ends in "…".
- **`lc-description-list`, `lc-timeline` with enlarged text**: a long word in the action of a row or in a badge gets a hyphen and stays inside its entry.
- **Print**: the steps and lines of `lc-pipeline`, the events, the marks and today in `lc-calendar`, and the initials in a member colour in `lc-list` are on paper without the browser's option "Background graphics".

**Docs:** `lc-pipeline orientation` names the room a line needs, `lc-table caption` the case of a box as wide as its content, `lc-list action` the name a symbol needs, `lc-avatar-group` the text beside it. No API breaks.

## For the memory
- A story's snippet in the manifest comes from its template: `${label}` from a function shows raw, and a function that returns `{ props, template }` gives no snippet. Bind texts through `props`.
- A sheet has one `mix.enlarged-text` block (`density.large-text.spec.ts` pins it); a second one fails the foundation, not the folder's specs.
- `story-shots` over hundreds of stories can hang: run it in chunks of 60 with a time limit.
- `flex-grow: 1e12` beside a pseudo-element with `1e6` lets an end part grow only when it is alone on its line, without a query.
