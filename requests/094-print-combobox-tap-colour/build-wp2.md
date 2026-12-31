# Build 094, WP2: Lists, charts, records

- **Branch:** `feat/4.3-wp2` (working copy `wt/094-wp2`, from `a7917d10`, **not joined**), head `0d242c64` (review rounds 1 and 2 built). All 17 rows are done; AC-26 and AC-28 are closed by the design (AC-26 nothing to build, AC-28 docs).
- **Storybook:** `tmp/094/storybook-wp2` (`0d242c64`). "360@32" = 360 px wide, text at 200 %. Values: 4.2.0 → now. Three engines = Chromium, WebKit, Firefox.

## Acceptance criteria
| AC | Commit | What, and what was measured |
|---|---|---|
| 17 | `643d6e84` | As in design §3.6. `link-rows-with-action-de` 360: 137 → 109 px, text room the same; every other row of the 40 list stories the same boxes at 360, 700 and 1280 px. 360@32: rows whose end part had wrapped 43 to 48 px less high, page +0. Three engines |
| 18 | `1f36f344`, `0edc58ac` | `md` and `lg`, nine values: value and scale ends share 0 px (4.2.0: up to 54 × 12 px, and 8 px out of the drawing). First the font gets smaller (to 75 %), then the value stands above the ends: **more than the row says**, because 75 % is not enough for seven figures. New stories `charts-gauge--many-figures`, `-de` |
| 19 | `2afe0ea5` | 12 names of about 20 letters at 360 px: 59 → 0 pairs touch; one pair of boxes still shares 6 × 1 px (axis "0" and the first name, no ink). Horizontal unchanged. New stories `charts-stacked-bar-chart--many-long-names`, `-de`. **`lc-bar-chart`, same names (note only): 58 pairs at 360, 22 at 768, 12 at 1280 px** |
| 20 | `8440f511`, `454499d6` | `progress-in-columns` 360@32: label 24 × 260 → 104 × 42 px, line 958 → 544 px, 0 breaks inside a word, page +0. The other nine pipeline stories and all 29 of avatar and avatar group: same picture at 360@32. Three engines, LTR and RTL |
| 21 | `8440f511` | JSDoc of `orientation`; it is in the manifest |
| 22 | `8440f511`, `19ea32b7`, `40270122`, `0d242c64` | `orientation="auto"`. 360 px: two cards 120 × 254 px upright, four columns 70 × 421 px (DE) and 387 (EN) with the label below, one card horizontal; columns of 172 and 236 px upright (R-2-1). Page +0 at 320, 360, 768, 1280 px and at 200 %, three engines, LTR and RTL (WebKit at 360@32 only since R-2-4). A spec renders it on the server. With `clickable` the tap area holds node and label in places of 70, 104 and 150 px |
| 23 | `49a47793` | Five names "Open General" … instead of "›"; JSDoc of `action` |
| 24, 25 | `9c32cbc5`, `00391cbe`, `6c79d216` | PDFs without graphics: nodes, lines, tints, dots, today and the picked day are there (missing before); dark page against light page 0 px, strongest text 16.5 to 17.5:1. The list's initials in a member colour: ink in a line of that colour, the same from the dark page (0 px), 17.5:1 |
| 26 | – | Closed in design §3.7 |
| 27 | `30bc9875`, `0a14999f` | `de` on touch: 320@32 all tiles 148 px (76 to 148), 360@32 all 112 px, 0 px empty; row height and widths the same. **Addition:** the row stays in the pool at 100 % text: 13 px below the tiles in all stories (`de` 0, `long-pool-label-de` −4). The pool is 13 and 17 px higher there (224 → 237 and 241 px); a control with the focus still scrolls clear of it (margin 245 and 249 px). Three engines |
| 28 | `06097853` | JSDoc of the class and description of `avatar-group--large-text`; the manifest carries the story's text |
| 29 | `236d8865` | Last row of each of three groups without the line, 360 and 1280 px, light and dark |
| 30 | `c8346b55` | Points in a cell that pick another day: 8,586 (33 of 42 cells) → 0 at 768, 1024, 360, 320 px; area 44 × 44 px. New story `calendar--month-on-a-tablet-de` |
| 31 | `0bb8e9e8`, `4b52a932`, `62cd0f6a` | 320@32: `figure-tiles` +96 → 0, `entry-tones` +2 → 0 (the badge takes a second line, with enlarged text only), action of `row-actions-de` 10 px out → inside. Three engines. `long-terms-short-values` had +0 in the 4.2.0 build too, not +24 (its markup is robust now) |
| 32 | `e2444fbf` | JSDoc of `caption`; new stories `table--caption-in-a-narrow-box`, `-de`: 256 px and one line, without the cure 103 px and two lines (DE 105 px, three) |
| 33 | `113dbb15` | Placeholder at 360@32 ends in "…". Three engines |

## Review rounds 1 and 2
| ID | Commit | Built, and measured |
|---|---|---|
| R-2-1 | `40270122` | Rule A, texts B, the spec pins 2.75rem. DE, 768 px, columns of 172 px: horizontal, 28 px, 18 breaks, 180 px high → upright, 131 px, 0 breaks, 233 px; 1024 px, 236 px: 41 px, 13 breaks → 131 px, 0 breaks, 233 px (EN 273 px in both, it has more captions). Every other place has the same boxes as on `62cd0f6a`. Three engines, LTR = RTL |
| R-2-2 | `0a14999f` | Rule C, texts D, both assertions. `de`, 360 px, touch: default 237 px with 13 below, `10rem` 160, `20rem` 237; window of 440 px: default 237, `10rem` 192. `long-pool-label-de` 241, 160, 241; 241, 192. Three engines |
| R-2-3 | `a073d80c`, `40270122` | JSDoc and argType of `lc-gauge size`; JSDoc of `orientation` |
| R-2-4 | `0d242c64` | Rule E as written, after the 7rem block; the spec pins the `@supports`, the 3.25rem and the `initial`. WebKit, `auto-in-columns-de`, text out of its label: 360@32, columns of 62 px: 42 → 0 px, page +10 → +0, 1,137 → 1,105 px high; 500@32, 97 px: 35 → 0, page +3 → +0; 640@32: columns of 132 px 0, the horizontal line 37 → 4 px (gap 16). Cards at 360@32: the same boxes, with their hyphens |

**All tables hold, WP2 is ready to be joined.** At 360 px and 100 % text, EN at 360@32 and `narrow-de` in 140 px at 200 % the shots in WebKit are byte-equal to `a073d80c`; so is `-de` at 360@32 in Chromium and in Firefox. All 12 pipeline stories in WebKit (360@32, 768@32, 360 px at 100 %; LTR = RTL): page +0 everywhere, and only `auto-in-columns-de` and `long-labels-de` changed. One value beside the table: at 640@32 the columns of 132 px are 923 → 965 px high ("Be-stands-aufnahme" takes three lines). **A consumer sees it too, so the changelog has one sentence:** the block reaches every horizontal line, and 4.2.0 has the fault. `long-labels-de` at 640@32: 30 px out in 4.2.0, now 0; at 600@32 38 → 5; at 768@32 4 → 0. **Known limit, as in 4.2.0:** `narrow-de` in 140 px at 100 % text, labels of 29 px: 12 px out in WebKit. `orientation="auto"` is the way out.

## Deviations and changed assertions
- **AC-6 list, added by the review:** at 360@32 also `list--link-rows-with-action` (265 → 217 px) and `list--jump-marks` (219 → 171 px); `form-assignment--de` and `--long-pool-label-de` at 360 px on **touch** at 100 % (pool height, the addition above). No screen shot with a mouse shows them.
- **Assertions:** `internal/chart/chart-prerendered.spec.ts` and `chart-large-text.spec.ts` (three pinned the overlap of names and totals, they now ask for the thinned set); `description-list.wrap.spec.ts` (hyphens: the action only, never the value); `pipeline.wrap.spec.ts` (list of size containers); `list.chevron.spec.ts` (rules of the chevron 4 → 5).
- Outside the package only specs in `internal/chart`. The new stories bind their texts, so their snippets can be copied (`1de22ced`).

## Differences from 4.2.0
586 stories with a component of this package, 360 and 1280 px, light and dark, full page: 2,344 shots in `wt/094-wp2/tmp/shots`. **2,302 are the same**, 36 belong to the nine new stories, 6 differ on purpose, both on the AC-6 list: `list--link-rows-with-action-de` at 360 (AC-17) and `list--headings-in-columns` (AC-29). The shots found two faults of mine, fixed before the review (`0edc58ac`, `62cd0f6a`). On `a073d80c`: all 12 pipeline and 23 assignment stories again, 131 shots the same, 8 of the two new stories; the unchanged pipeline forms are the same at 200 % too (360 and 768 px). `drawer--large-form` and `assignment--free-items-in-a-slot` flicker by 1 of 255 and are equal in a repeat.

## Gates, on `0d242c64`
| Gate | Result |
|---|---|
| Lint with `typecheck` | 0 errors, 165 warnings |
| Production build, `check-entries.mjs` | Green; 34 of 34 |
| Specs | Ten folders, `internal/chart`, `src/styles` on `1de22ced`: 146 suites, 2,910 tests, green. After it: pipeline and `src/styles` on the head, 29 suites, 1,286 tests; assignment and gauge on `a073d80c`, timeline on `62cd0f6a`. A Jest worker crashed twice (SIGSEGV, `parts` and `hyphenation`); both suites are green alone |
| axe | 22 new and changed stories, 360 and 1280 px, light and dark: 88 pages, 0 violations. On `a073d80c` all pipeline and assignment stories: 140 pages, 0 violations (Chromium doesn't see rule E) |

## Shared files
- `styles/_typography.scss`, `typography.spec.ts`: `19ea32b7` is WP1's `841618a5`, taken over unchanged; joined after WP1 it falls away.
- `styles/touch-targets.spec.ts`: only the calendar's own `describe`. `styles/density.large-text.spec.ts`: the timeline joins the readers of the enlarged-text block, forty-three → **forty-four**. WP3 counts there too (file upload, stepper); whoever joins later adds up. WP1's round 1 (R-1-2, R-1-4) puts one print line each into `assignment` and `timeline`: whoever joins second keeps both.

## Changelog draft
**Added**
- **`lc-pipeline orientation="auto"`**: a line that finds its direction itself. It is horizontal, and stands upright where its steps have less than 44 px (five steps below 252 px), for example in two cards side by side on a phone, where five steps made the page wider than the screen. No list of breakpoints, and it holds in prerendered HTML. The default stays `horizontal`; with `activeStep` a line did this already.

**Changed**
- **`lc-list`, badge and action below the text**: where the end of a row has a line of its own, its parts stand side by side at the end edge instead of one below the other. A row with a badge and a button on a phone is 109 px high instead of 137; with enlarged text such rows are 43 to 48 px less high. Beside the text they stand as before.
- **`lc-assignment` on phones**: the row of items keeps its room below, also when its heading or an item takes two lines (the items could reach 4 px out of their area). On such a screen (touch, a place narrower than 36rem) `--lc-assignment-pool-max-height` has no default limit any more; a value that a page sets counts as before. One lower than the row lays the items over the fields: set such a value for `(pointer: fine)` only.

**Fixed**
- **`lc-pipeline` in a narrow column**: a progress line (`activeStep`) with less than 7rem of room puts each label below its node, where it has the whole column. In a column of 104 px at 200 % text a label had 24 px and broke every one or two letters. In Safari with enlarged text a long word of a horizontal line no longer runs into the next label (it stood up to 38 px out of its column).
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
