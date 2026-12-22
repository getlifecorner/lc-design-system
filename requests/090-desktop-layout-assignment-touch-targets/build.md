# Build 090: column assignment, sticky and bar columns, desktop layout, phone targets, plan and term marks, old docs host retired

- **Branch:** `feat/3.65-desktop-layout-assignment-touch-targets`, one commit `feat(assignment): lc-assignment, …` on `main` 45ab692
- **Rounds 2 and 3** (after the reviews): see the sections below. AC-53, the ID in `spec.md` and the two agent files of AC-51 are settled; those two files go into the release commit.

## Round 3: findings 9–11 of review round 2 and the axis labels

| # | Fix | Measured |
|---|---|---|
| 9 | `lc-date-range-picker`: after the × the focus goes to the trigger, unless a `rangeChange` handler moved it | Enter, Space, mouse and touch in *Labels De* 360 and 1280, *In Short Dialog* 360, *In Drawer* 1280: value empty, focus on the trigger, dialog and drawer stay open |
| 10 | `lc-bar-chart`: inputs for the last three built-in words of the generated name, `chartLabel` (`'Bar chart'`), `noDataLabel` (`'no data'`), `unnamedBarLabel` (`'Bar {n}'`); *Actuals And Plan Rows De* and the demo's budget chart use `chartLabel` | „Balkendiagramm: Straßenunterhaltung …"; defaults and markup unchanged (hash pin) |
| 11 | `story-shots.mjs` takes the shot when Storybook's phase is `finished` (new `story-state.mjs`, 5 tests), and a `play` that throws is an error | *In Short Dialog* and *In Drawer* at 320/360/1024/1280: panel open in the shot, light and dark differ. All 135 stories with a `play` finish without an error. The blinking text caret is hidden, so focused fields compare equal |
| – | `lc-bar-chart labelLayout="thin"`: only every second (third, …) label where labels under vertical columns would come closer than 4 px; *Actuals And Plan* uses it | *Actuals And Plan* 320/360: 6 of 12 labels, gaps 18.8 / 25.5 px (before −0.8 / 2.5); 1024/1280 all 12, unchanged. Every window width from 240 to 700 px ≥ 5.2 px; at 200 % text and 320 px 17.5 |

**Please confirm:**

1. **Finding 10: inputs instead of `ariaLabel` in the story**, because `ariaLabel` replaces the whole name and no longer follows the data, and 3.65 already had inputs for the other words. All 13 charts start their generated name with English words. The other 12 (area, donut, funnel, gauge, heatmap, line, pie, radar, scatter, sparkline, stacked bar, waterfall) stay with the documented `ariaLabel`: their names also hold words such as "points", "min" or "rows by columns", so they need a designed set of labels, not one prefix. Seven more German samples whose generated name was English have a German one now (three of this component with `chartLabel`, four with `ariaLabel`); nothing visible changes.
2. **Axis labels: a new value `'thin'`, not thinning by default.** `'axis'` renders exactly as before (AC-55), and a chart with names under its columns would lose names silently; for those there is `'wrap'`. The accessible name keeps every label.

**Changed stories.** Look: `charts-bar-chart--actuals-and-plan`. Behaviour: `form-date-range-picker--{labels-de,in-short-dialog,in-drawer}`. Accessible name only: `charts-bar-chart--{actuals-and-plan-rows-de,ranking-long-labels,ranking-negative-values,wrapped-column-labels}`, `charts-donut-chart--legend-at-the-start-de`, `charts-stat-trend--large-text`, `charts-waterfall-chart--{five-causes,german-cause-names}`, demo `/overview`.

**Changed assertion:** `i18n-labels` *lc-bar-chart*: five `toContain`/`not.toMatch` checks became the exact names (stricter; the test covers three more inputs).

## Round 2: findings of review round 1

| # | Fix | Measured |
|---|---|---|
| 1 | `lc-select`: keys on the × are its own; it clears, closes an open list and moves the focus to the trigger, unless a `selectionChange` handler moved it. The assignment's own focus fallback is gone | *Many Items* 360 and 1024: Enter and Space empty the slot, list closed, focus on the trigger |
| 2 | Tab or a printable character on the open trigger moves into the panel's search field; Space still chooses | "de" typed on the trigger: 256 → 65 options; Escape closes, focus back |
| 3 | `tabindex="-1"` on both panels; the datepicker handles Escape in the panel itself | click on title, weekday, padding or day, then Escape: only the panel closes, focus on the field (*In Short Dialog* 360 × 640 and 360 × 800, *In Drawer* 1280, *Day Panel* 360 and 1280) |
| 4 | a tick in a shown label's box plus 2 px is left out, per width step (container queries) | every width from 80 to 480 px, quarters, months and RTL: smallest distance 2.0 px |
| 5 | *Actuals And Plan De*: stays in its card, one letter per month, months in full in `ariaLabel`. Without card padding the gaps were only 2.8 px (the chart keeps 40 px for its grid labels) | gaps ≥ 11.7 px at 360, 8.4 at 320 |
| 6 | new label `movedReplaced` | "Responsible moved from … to Note. … replaced.", DE verified |
| 7 | argType `quarterLabel` | |
| 8 | the 4 px between field and panel are the panel's margin, not an offset after the push | panel top 8 px at 360 × 640 |
| – | URL check (owner, 16:11): stricter in the shared helper; the values written to the DOM are the same | specs for the helper (71) and for the four components that use it |

**Please confirm:** the key `movedReplaced` in `AssignmentLabels` (`'{item} moved from {from} to {slot}. {previous} replaced.'`, optional like the others) isn't in the design's label table; *Actuals And Plan De* has one letter per month where §12 (line 755) says three.

**Changed stories.** Look: `charts-bar-chart--actuals-and-plan-de`, `charts-term-band--{cases,widths}`, `data-display-table--{variance-table,variance-table-de}`; panel position in `form-date-range-picker--in-short-dialog`. Behaviour: `form-assignment--{default,many-items,de}`, `form-select--{default,searchable,clear-tap-area,grouped-options-search-de}`, `form-date-range-picker--{in-short-dialog,in-drawer}`, `form-datepicker--day-panel`.

## Files changed

Library paths under `libs/angular-ui-kit/src/lib/`.

| Area | Change |
|---|---|
| New entries | `assignment/` (component, `lcAssignmentAction`, internal drag helper), `target-bar/`, `term-band/` (band and scale), each with stub, `index.ts`, line in `src/index.ts`; entry count in `tools/compat/check-entries.mjs` |
| Shared | `internal/chart/`: `chart-marks.ts`, `_chart-marks.scss`, `chart-fit.ts`, `labelStep` in `chart-text.ts` |
| `lc-table` | `sticky`, `bar`, `table-head.directive.ts` (`lcTableHead`) |
| `lc-bar-chart` | `target`, `noValue`, legend, `labelLayout="thin"`, three words of the name; `lc-scatter-plot`, `lc-heatmap`: scale to their box |
| Shell | `lc-sidenav` and placeholder (`itemSize`, `[sidenav-bottom]`, `[sidenav-rail-bottom]`), `lc-app-shell` `horizonPlacement`, `lc-app-page` `columns` |
| Cards, header | `lc-card` `equal-inline`, `lc-next-step-card` `layout="row"`, `lc-page-header` `title-compact` |
| Fixes | stepper (container query), chip ×, page-layout, rich-text-editor, date-range-picker (overlay); below 1024 px tabs, menu, filter-bar, select, combobox, list, accordion `sm`, stage-list, sidenav ×, chips, card toggle, chat field |
| Docs, tools | `internationalization.mdx`, `full-height-layouts.mdx`, `sample-data.mdx`, both READMEs (component count 112 → 130, as the manifest); `story-shots.mjs --touch` and `story-state.mjs` (round 3); compat `probe-365.ts` and 6 rows in `EXPECT_IN_HTML` |
| Demo | §8 and §12.9 *Demo*; the five signed-in page headers without inline padding (they stood 48 px inside the content's edge) |
| Old host (§10) | `deploy-docs.yml`, `ci.yml`, `tools/infra/**`, READMEs. `CLAUDE.md` line 3 and `release-manager.md` step 7 are changed in the working tree (owner's yes, 2026-12-22) and belong to the release commit |

## Acceptance criteria

| AC | Covered by |
|---|---|
| 1–4 | `table.sticky-column.spec` (18). Scrolled 300: sticky cells at x 0 (selection 0, first column 44), RTL too; every focused control clear; opaque on all row grounds L/D and in forced colours; axe 0; probe |
| 5–16 | `assignment.component.spec` (43), `select.keyboard.spec` (22); mouse, touch, edge scroll and keyboard runs in the browser. Pool 288 × 305 at 320, 328 × 285 at 360 (DE 360 = 40 % of 900), 278 wide at 1024, 320 at 1280; slot text 271, field 407 at 1024; items 44 phone / 52 desktop, fields 44 / 40; 480 px box stays stacked; 256 items and options, filter works; no sideways scroll |
| 17, 18 | `stepper` specs (42); narrow form below 36rem of its own width; names unchanged |
| 19–21 | `touch-targets-365.spec`, `page-layout` (17), `chart-fit` (10): chip × 24 × 24; scatter and heatmap 288 / 328 px, smallest text 9 px |
| 22, 23, 93 | `touch-targets-365.spec` (16). 360 px sweep over all stories: no control of the list under 43.5 px. **AC-93:** card toggle layer 43 → 44 (measured 44 on the third card of *Dense Collapsible Head*), chat field 32 → 44 (284 × 44); 43 and 32 from 1024 px as before. `lc-markdown` and the `lg` link button: no change (§3.10) |
| 24–26 | `card.footer-layout.spec` (16): 328 px → 2 × 143 × 48.5, gap 8; 400/480/568 → 179/219/263 |
| 27–30 | `sidenav.bottom-slot.spec`; slot bottom = rail bottom at 1024/1280/1440; collapsed button 43 px; Tab: items → collapse → slot; menu opens upwards, Escape returns; *Header On Phones Only* |
| 31–33 | `next-step-card.row-layout.spec`: 80.5 px at 992 and 720; below 704 px the soft card |
| 34–37 | `app-shell.horizon-top.spec`: band x 240–1024/1280, 248–1440, 280–1920, y 0–148; below 1024 px the page is hash-equal with `end`; overline ≥ 8.46, greeting ≥ 14.69, on the sun ≥ 6.5 (pixels) |
| 38–41 | `app-page.columns.spec`; every value of §3.5 |
| 42, 43 | `page-header.title-compact.spec`: 32 px at 360–1920; *Fixed Scale* 40/40/36/40/40/48 at 360/768/1024/1280/1440/1920 |
| 44, 47 | `rich-text-editor` (73) |
| 45, 46 | `date-range-picker` (45): panel 304 px at 320, 334 at 360, 280 at 1280; days 40.9 / 45.1 / 36.3; Escape closes only the panel |
| 48 | 22 stories at 360 L/D: axe 0, no sideways scroll |
| 49–52, 54 | `npm run test:tools`; `git grep` finds the old host in the changelog, `.claude/settings.json`, the neutral-content spec, `.claude/agent-memory/`, `requests/`; AC-52 in the draft below |
| 53 | `tmp/090/owner-steps-old-host.md` (not in the repository) |
| 55–61 | manifest 130 components, 1,664 inputs; `neutral-content.spec`; compare, compat and demo: *Gates* |
| 62–66 | `sidenav.item-size.spec`: *Workspace Menu* at 1440 × 900 nav 708 = 708, 14 items of 36, last item ends 764, slot 839–900; with `--touch` 44 at every width; at 1000 px and in the drawer 44 |
| 67–71 | `target-bar.component.spec` (15): all values of §12.4; box 12/14/20 |
| 72–75 | `bar-chart.target.spec`: 12 bars and 12 ticks, DE 11 and 12; tick 22.2 px at 360, 75.9 at 1280; smallest text 10 px |
| 76–80, 83, 84 | `table.bar-column.spec`: rows 38 compact / 46 md / 35 sm with and without the drawing; one zero line per table; amounts never cut |
| 81–87 | `term-band.component.spec` (22), `chart-marks.spec` (8, also in Los Angeles and Auckland time), `theme-contrast.spec` (546) |
| 88–92 | stories, `i18n-labels.spec` (51), docs, probe, demo |

## Gates

All of round 3, on the content of `e485c33` (its amend adds only this line's hash). Logs in `tmp/090/logs/r3/`.

| Gate | Result |
|---|---|
| Unit tests | 504 suites, 9,302 passed, 8 skipped. A first run beside the build lost `menu.toggles` to a worker SIGSEGV; this is the repeat of the whole suite, alone (round 2: 504 / 9,288; round 1: 502 / 9,147; 089: 486 / 8,902) |
| Lint | 0 errors, 159 warnings (as 089) |
| Library build | green; pack 463 files, 1.9 MB packed, 9.0 MB unpacked, no specs or stories |
| Tool tests | 53 of 53 (5 new: `story-state.test.mjs`) |
| Storybook, manifest | green; 130 components, 1,049 snippets, 1,664 inputs |
| Compat, prerendered HTML | Angular 21.0, 21, 22.0 and 22 pass; the bar chart row now checks the German name |
| Demo build and guard | green |
| Demo shots | 11 routes × EN/DE × 320/360/1024/1280 × L/D = 176: axe 0, no sideways scroll, no foreign or failed request, no English chart name on the German pages. Against round 2: 164 hash-equal; 12 differ in anti-aliasing only (6 by a level of 1, 6 by 32–46 at the edges of the 6 px budget bar). The same build draws that bar both ways from run to run, so it is noise |
| Changed stories of round 3 | 6 at 320/360/1024/1280, 7 at 360/1280, L/D: 76 shots, axe 0, no sideways scroll |
| Compare of round 3 | 163 stories (135 with a `play`, 28 others of the touched components) at 360/1280 L/D = 652 shots, round 2 build against this one, both with the new tool. 619 hash-equal, 1 anti-aliasing, 32 differ: *Actuals And Plan* 360 L/D (intended); 4 chat *Keyboard Focus* (clock times); log viewer *Keyboard Focus* (a race in the shot, in both builds; component unchanged); the rest the text caret in ten focus stories. With the caret hidden those ten are 40 of 40 equal |
| Stories affected by round 2 | 39 new ones at 320/360/1024/1280 L/D (312 shots): axe 0, 28 different from round 1, all from findings 4 and 5. 228 older ones at 360/1280 L/D (912 shots) against 3.64.0: 834 hash-equal, 9 with anti-aliasing only, 69 different: 67 in stories of §9.3, 2 in `data-display-gallery--{default,keyboard-focus}` 360 light (photos from a public host not loaded yet) |
| All new stories (74), round 1 | 320/360/1024/1280 L/D, the 14 layout stories also 1440/1920: 648 shots, axe 0, no sideways scroll |
| Changelog draft in `CHANGELOG.md` | `neutral-content.spec` 37 of 37 (tried and taken out again) |

**Compare with the baseline in round 1 (AC-1, 23, 37, 41, 55, 56, 62, 75, 89):** 1462 stories at 360/1280, 460 at 1024, 166 at 1440/1920, 36 at 768/1023, L/D: 7,576 shots, 7,233 hash-equal, 22 with anti-aliasing only, 321 different. All 321 are in the groups of §9.2 or in §9.3, except two that don't come from the build: `data-display-avatar-group--with-images` (portraits from a public image host didn't load) and `navigation-sidenav--text-brand-drawer-german` dark (edge pixels with a delta of 35; five shots of one build alternate between the baseline's hash and one other, so it belongs in §9.3). The compare ran on the build before the two sample fixes, which touch new stories only.

Shots: new stories `tmp/story-shots/090/new/`, compare `tmp/story-shots/090/c-s6-baseline/` against `baseline/`, demo `tmp/story-shots/090/demo-r2/` and `demo-full/` (whole pages); round 2 `r2-new/` and `r2-old/`; round 3 `r3-axe/` (changed stories), `r3-old/` and `r3-new/` (compare), `demo-r3/`. Shots of the 135 stories with a `play` from before round 3 show the state before it, some of them in the wrong theme: compare those with `r3-new/`.

## Changed assertions

| Spec | Reason |
|---|---|
| `accordion.plain` AC-8 | the `sm` header may have the added block below 1024 px (AC-22) |
| `date-range-picker.component`, `.panel-lang`, `touch-targets-364` T-27, `i18n-labels` | they read the panel inside the field; it is in the overlay layer now (AC-45, 46) |
| `sidenav.brand` (2), `sidenav.rail-071`, `sidenav.usm-x-rows-38-46` | the child list of the rail and the order of the slots have the two new slots |
| `page-header.title-aside` | 8 instead of 7 rules read the title hook (`title-compact`) |
| `app-shell.print` | the print block also holds the two rules of the band |
| `button.overflow-wrap` | six instead of five places set the hook (narrow `equal-inline` footer) |
| `datepicker.panel-lang` (2), `date-range-picker.panel-lang` (1) | round 2: the panel's attribute list has `tabindex` (finding 3) |
| `entries`, `kit-icons` | 127 public entries; `done` in `assignment-drag.ts` is a drag state, not a glyph |

## Deviations and additions of round 1 (all confirmed in the review)

| § | What | Why |
|---|---|---|
| 3.1 | keyboard focus scrolls a control out from under the sticky column by script (`focusin`) | Chrome applies `scroll-padding` only to elements fully outside the view |
| 3.2 | headings of pool and slots are named `div`s; own search field; a disabled slot shows `labels.blocked`; the pool is outlined as a drop target; both hints share one cell (label cut at 28 characters), so nothing moves; a pool that isn't sticky is at most `max(hook, 12rem)` high | the heading level belongs to the page; `lc-search-input` adds a clear button with one more text and waits 300 ms |
| 3.3 | the stepper has an intrinsic width of `min(36rem, 100vw − 5rem)` in shrink-to-fit parents (576 px at 1280, 280 at 360; before 553–588 and 328–736). In a block parent it fills the width as before | a size container has no content width |
| 3.4, 3.5 | figure 96 px and gap 24 px are fixed; the page's body is `position: relative` | the page has to lie above the band |
| 3.6 | actions wrap in their 60 % instead of `nowrap` | two long answers get a second row instead of running out at 720 px (row 140) |
| 3.8 | children use `min-inline-size: auto`, not `min-content`; below 12rem (200 % text on a phone) buttons stack and long words break | „Auftragsbestätigung" ran out of the footer |
| 3.9 | *No Label* of the slider story now has a label (same ID, name *Up To 50*) | AC-48 |
| 12.3 | row action's area 28 × 36; the collapsed rail keeps its 2 px gaps; an app's own class still wins on `lc-sidenav__rail-item` | 44 would overlap the next row |
| 12.4–12.6 | without `diverging` the table scale starts at 0; the DE bar-chart story runs Dez–Nov; „today" on the term scale is a short mark under the labels; `openEnd`/`openStart` texts don't add "runs on"; a last label more than 4 px outside is left out; `locale` unset = closest `lang`, else English | details §12 leaves open |
| 12.8 | dark contrast of the soft tones on a surface computed as 12.98/9.14 (warning) and 13.38/9.42 (info); §5 had 11.50/8.09 and 13.31/9.37 | §5 had used the .18 tint; corrected there |

## Known limits and findings

- Below a header the rail is as tall as its items, so `[sidenav-bottom]` follows them; it stands at the window's bottom with `navPlacement="full-height"` (documented, AC-27 asks for that case).
- Date-range panel in RTL at 320 px can start at x 0 instead of 8. SVG bar chart at 200 % text and 360 px: value labels overlap, as before.
- Still under 44 px at 360 px, not in this request: `md` and `sm` buttons without `hitArea="touch"`, toggle-group `sm`, notification titles, chat attachments 26, sidenav row action 28, tree chevron 16 (the row toggles), sortable head `sm` 35, links in description lists and footers. The sidenav placeholder draws no foldable heading.

## Changelog draft

```md
## [3.65.0] - <date>

A component that assigns items to slots, tables with a sticky first column and bars in their cells, marks for targets and terms, a denser menu, page columns and a horizon band for desktop pages, and fixes for controls and charts that were too small or too wide on a phone. The old docs host is switched off. No API breaks; the visual baselines that move are named under *Compatibility*.

### Added

- **`lc-assignment`** (new entry `@lifecorner/angular-ui-kit/assignment`): assigns the items of a pool to named slots, for example the columns of an exported task list to the fields of a project template. Four ways lead to the same value: drag with a mouse, tap an item and then a slot, the keyboard (Space picks, arrows choose, Escape cancels), or the select in each slot. A slot holds one item, an item can fill several slots and shows how often. `slots` (`required`, `description`, `disabled`), `items` (with an optional `sample`), `[(value)]`, `invalidSlots` (your message per slot after submitting), `searchFrom` (search from 10 items), `size`, `stickyPool`, and `lcAssignmentAction` for a button of your own per slot. Below 1024 px the pool sticks at the top with at most 40 % of the window, from 1024 px it stands beside the slots; all targets are at least 44 × 44 px on a phone. Every text is in `labels` (English defaults, German in the stories).
- **`lc-target-bar`** (new entry `target-bar`): a bullet chart in one line. The solid part is `value`, the lighter striped part runs to `forecast`, a tick marks `target`; past the target a line under the track shows how far. 12, 14 or 20 px high (`size`), `inline` for a line of text, and one sentence for screen readers ("Actual 60, forecast 104, target 100"). In a 320 px box with 60, 104 and 100 the solid part ends at 175.8 px, the forecast at 304.8 and the tick stands at 293.
- **`lc-term-band` and `lc-term-scale`** (new entry `term-band`): the term of a contract or a project phase on an axis of months, with open ends, an arrow where it runs on past the period shown, markers such as a notice date in four shapes, and today. `lc-term-scale` draws the matching months or quarters for a table head; on a narrow scale labels, and ticks that would cross a label, drop out. Dates are calendar days, the same in every time zone. On a prerendered page set `today`, or the first paint shows the server's day.
- **`lc-table`: `sticky: 'start'` on a column**: the first column (and the selection column before it) stays in place while the table scrolls sideways, on every row state and in RTL, with a divider of at least 4.16:1 (light) and 5.05:1 (dark). A control that takes the focus scrolls out from under it. A column wider than 60 % of the table's box doesn't stick, so give the name column a `width` on phones.
- **`lc-table`: `bar` on a column**: a bar beside the number, on one scale for all filtered rows. `diverging` runs negative numbers to the other side of a common zero line, `tone` can depend on the row. Row heights stay (46 px, compact 38, `sm` 35), and the amount is never cut.
- **`lc-table`: `<ng-template lcTableHead="key">`** puts content under a column's label in the head, for example an `lc-term-scale` or a legend.
- **`lc-bar-chart`: `target` and `noValue` on `BarChartItem`**: a tick across the bar for a planned value, and a month without a value yet that shows only its target. The scale includes every target. `showLegend`, `valueLegend`, `targetLegend`, `targetLabel` and `noValueLabel` for the legend and the names. Twelve months fit 360 px with no label on a tick.
- **`lc-bar-chart labelLayout="thin"`**: keeps the labels of months, days and other sequences apart. Where they would come closer than 4 px under vertical columns, only every second (third, …) one is drawn; the accessible name keeps them all. With twelve months a chart 328 px wide labels Jan, Mar, May and so on, from 360 px on all of them; it follows the reader's text size (at 200 % Jan, Apr, Jul, Oct). The default `'axis'` draws every label, as before; for names `'wrap'` is the better choice.
- **`lc-bar-chart`: `chartLabel`, `noDataLabel` and `unnamedBarLabel`** (`'Bar chart'`, `'no data'`, `'Bar {n}'`): with `targetLabel` and `noValueLabel` every word of the generated name can be translated, so a German name follows the data without an `ariaLabel` of your own.
- **`lc-sidenav itemSize="sm"`** (also on `lc-sidenav-placeholder`): 36 px rows and closer headings on the docked rail, from 1024 px window width with a mouse or trackpad. Touch screens, smaller windows and the drawer keep 44 px. In a 1440 × 900 window 14 items under five headings, the collapse button and an account button stand without scrolling.
- **`lc-sidenav`: slots `[sidenav-bottom]` and `[sidenav-rail-bottom]`**: content that stays at the bottom of the rail while the items scroll, such as an account button with a menu (`lc-menu position="top-left"` with `[anchor]`); the second slot replaces the first in the collapsed rail. In `lc-app-shell` with `navPlacement="full-height"` it stands at the window's bottom.
- **`lc-app-shell horizonPlacement="top"`**: from 1024 px the horizon is a 148 px band behind the head of the page (`--lc-app-shell-horizon-height`), from the navigation to the window's edge. `--lc-app-shell-horizon-clear` is the width that sun and figure take, so a greeting can end before them. Below 1024 px and with the default `'end'` the page is as before.
- **`lc-app-page columns`** (`'main-side' | 'list-detail' | 'equal'`): from 1024 px the children marked `[page-column]` stand side by side, two or three of them, everything else keeps the full width. The gap is 24 px, a side column 280 to 396 px and a list 240 to 360 px, depending on the window. On a phone they follow in document order. Hooks: `--lc-app-page-side-width`, `--lc-app-page-list-width`, `--lc-app-page-columns`, `--lc-app-page-main-columns`.
- **`lc-next-step-card layout="row"`** (with `variant="soft"`): icon, text and actions in one line of 80 px from 704 px card width; narrower cards keep the soft layout.
- **`lc-card footerLayout="equal-inline"`**: two or three footer buttons share one row in equal widths and one height, also in a 328 px card (2 × 143 px). They stack only when a word doesn't fit its column.
- **`lc-page-header size="title-compact"`**: 32 px at every width. For fixed steps of your own use `size="display"` with `--lc-page-header-title-font-size` per breakpoint (story *Fixed Scale*).
- **`lc-select ariaDescribedBy`**: the id of your own description, read together with the field's help text or error. **`lc-page-layout regionLabel`**: names the scrolling body as a region. **`lc-rich-text-editor imagePromptLabel`** (`'Enter image URL:'`).
- **Docs**: the page *Full-height layouts* shows a shell whose header is there on phones only (project `[shell-header]` only below 1024 px; from there page and navigation start at the window's top), and the column patterns.

### Changed

- **The docs have one address.** `design.life-cockpit.de` is switched off: neither its pages nor `/mcp` answer any more. See *Migration*.
- **`lc-date-range-picker` opens its panel in the overlay layer**, as `lc-datepicker` does, 4 px below the field or above it, 8 px from the window's edge. A dialog, drawer or scrolling box no longer cuts it, and it isn't in the field's DOM any more: a test that looks for the panel inside the component has to look in the overlay container. The first click outside only closes the panel.
- **Below 1024 px more controls are 44 px high.** Before: `lc-tabs` 39 (vertical 37), `lc-menu` items 34 to 36, `lc-filter-bar` toggles 37 (`sm` 30), options of `lc-select` and `lc-combobox` 37 and the select's search field 39, clickable rows of `lc-list` at 37 to 41, `lc-accordion` `sm` headers 40, `lc-stage-list` stages 20 to 34, the message field of `lc-chat` 32. The close button of the `lc-sidenav` drawer (40), clickable `lc-chip`s and their actions (24 to 32) and the toggle of a dense collapsible `lc-card` (43) keep their size and take taps on 44 px. In rows of chips 8 px apart neighbours share the overlap.

### Fixed

- **`lc-stepper` horizontal on a phone**: labels no longer cover the circles or each other. A stepper narrower than 36rem puts each title below its circle, in equal columns, and shows only the active step's description; screen readers still get all of them. It follows its own width, so it also works in a dialog.
- **`lc-scatter-plot` and `lc-heatmap`** scale down to their box instead of scrolling the page sideways (at 360 px 500 → 328 and 361 → 328 px), with no text under 9 px.
- **`lc-page-layout`**: the scrolling body (`scrollBody`, on by default) is a tab stop with a focus ring, so the arrow keys scroll it.
- **`lc-chip`**: the × of a chip with an action of its own is 24 × 24 px at every width (it was smaller at `sm`, where the chip is 1 px wider now).
- **`lc-select`**: the × (`clearable`) works with Enter and Space. Both keys opened the list instead, so a value couldn't be cleared by keyboard. The list stays closed and the focus goes to the field, also after a click. With `searchable`, Tab or a typed character moves from the open field into its search; before, the search came after everything else on the page.
- **`lc-date-range-picker`**: after the × clears the period, the focus goes back to the field. It was lost with the button, so the next Tab started at the top of the page or dialog.
- **`lc-date-range-picker` and `lc-datepicker`**: after a click on the title, the weekdays or the padding of the open panel, Escape closes the panel only, not a dialog behind it, and the focus returns to the field.
- **`lc-markdown`, `lc-gallery`, `lc-document-viewer`, `lc-rich-text-editor`**: the check that decides which addresses may become a link, an image, an embedded document or a download is stricter. Web, relative, `mailto:`, `tel:` and `blob:` addresses, `data:` images and `data:` PDFs work as before.
- **`lc-rich-text-editor`**: with `disabled` the toolbar and the three mode buttons are disabled for the keyboard too, and the text has 5.58:1 (light) and 5.56:1 (dark) contrast instead of being faded. The `image` button now inserts an image: it asks for the address, accepts safe addresses only and takes the selected text as `alt`.

### Compatibility

- No API breaks: every new input, slot and column key is optional and renders as before when unset. Check visual baselines below 1024 px for the controls named above, horizontal steppers and charts wider than their box; at every width for `sm` chips with action and ×, a disabled `lc-rich-text-editor`, and steppers in a parent that shrinks to its content (576 px wide in a wide window, 280 on a phone). `lc-page-layout` has one more tab stop, unless `scrollBody` is `false`.

### Migration

- READMEs of earlier versions, bookmarks and MCP configurations may still name the old host. Replace it (the paths stay):

| Old | New |
|---|---|
| `https://design.life-cockpit.de/` | `https://design.lifecorner.de/` |
| `https://design.life-cockpit.de/mcp` | `https://design.lifecorner.de/mcp` |
| `https://design.life-cockpit.de/demo/` | `https://design.lifecorner.de/demo/` |

### Known

- `lc-date-range-picker` at 320 px: seven days share 304 px, so a day is 40.9 × 44 px. In RTL the panel can touch the window's edge there.
- `[sidenav-bottom]` below a header follows the items, because the rail is only as tall as they are.
```
