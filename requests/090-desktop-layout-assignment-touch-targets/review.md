# Review 090: Desktop layout, assignment, sticky column, card footer, touch targets, old docs host

## Round 1 — 2026-12-22, commit 8192718

Screenshots: `tmp/story-shots/090/{new,c-s6-baseline,demo,demo-full}/` (developer) and `r1/` (my runs and sheets). Build fresh. Compare, compat, unit tests and the axe sweep are taken from `build.md`; I ran axe myself only on the range panel in a dialog and a drawer.

| AC | Result | Evidence |
|---|---|---|
| 1–4 | pass | scrolled 300 px at 360: sticky cells at x 0 (0 and 44 with selection), RTL mirrored, grounds opaque, white in forced colours; 25 controls tabbed at 360 and 1024, none under the column |
| 5, 7, 9, 11–16 | pass | mouse drag at 360/1024/1280 and RTL: no box moves, drop, replace, slot to slot, back to the pool, cancel, blocked cue. Tap path at 360. Pool 288 × 305 at 320, 328 × 285 at 360, 278 at 1024, 320 at 1280. Hit crawl of 6 stories at 360, idle and picked: nothing under 44 × 44. 200 % text and forced colours without overflow. 62 stops forward and 37 back under the sticky pool: 0 hidden |
| **6, 10** | **fail** | finding 1. Everything else in them passes (pick, arrows, drop, Escape, focus return) |
| **8** | **fail by keyboard** | finding 2. By mouse 256 options open and filter; the pool's own search filters by keyboard |
| 17, 18 | pass | narrow form in a 320 px box at every window; German 129.2 px high at 320/360, 61 at 1280 |
| 19–23, 93 | pass | developer's 360 px sweep and `touch-targets-365.spec`; every phone difference is in a group of design §9.2 |
| 24–26 | pass | De: 2 × 123 at 320, 2 × 143 × 48.5 at 360, 179/219 at 1280, gap 8 |
| 27–30, 62–66 | pass | 1440 × 900: nav 708 = 708, slot 839–900. Rows 36 with a mouse, 44 with touch and at 360. Menu 582–731 inside 800, Escape returns the focus, docked and collapsed |
| 31–33 | pass | 80.5 px at 992 and 720, soft card at 560; §5 dark values recomputed (12.98/9.14, 13.38/9.42) |
| 34–37 | pass | band x 240–1024, 240–1280, 248–1440, 280–1920, y 0–148 |
| 38–41 | pass | main-side 464+280, 648+320, 1124+396 at 1024/1280/1920; list-detail 240+504, 272+696, 360+1160; detail open 272·384·288 at 1280 |
| 42, 43 | pass | 32 px at 360/1024/1920; fixed scale 40/36/48 |
| 44, 47 | pass | *Disabled*: no tab stop, buttons natively disabled; image prompt by spec |
| 45 | pass | panel 304 at 320 (x 8–312), 334 at 360, 390 and 768, 280 at 1280; the whole panel (395.5 px, 349 at 1280) visible, no body scrolled, axe 0 on the panel |
| **46** | **fail in one case** | finding 3. Escape from a day closes only the panel and returns the focus, 320–1280, dialog and drawer |
| 48–50, 52, 54, 58, 60, 61 | pass by `build.md` | spec, tool tests, compat, draft |
| 51, 53 | open with the owner | not counted |
| 55, 90 | pass | API as §2.1, §2.2, §12.2: names, types, defaults, JSDoc; one argType missing (nit 7) |
| 56, 75, 89 | pass | 321 differing shots, all in §9.2 or §9.3; the two extra stories are now in §9.3 |
| 57, 59, 88, 91, 92 | pass | sheets of all 74 stories L/D; demo overview, projects, detail, settings: no defect; axe 0 by log |
| 67–71 | pass | 160/320/720: solid 87.91/175.82/395.60, forecast to 152.38/304.76/685.71, tick within 0.5; boxes 12/14/20; RTL, forced colours, 200 % |
| 72–74 | pass, with finding 5 | 12 bars and 12 ticks (De 11 and 12) in SVG and wrap rows, no label under a tick |
| 76–80, 84 | pass | *Variance Table* 1280: rows 38, one zero line at x 686.2, no sideways scroll |
| 81, 82, 85–87 | pass | positions recomputed by hand (term 14.1–119, today 33.4 at 328 px); names EN/DE |
| **83** | **fail below 240 px** | finding 4. Today line of band and scale both at x 865.3 |

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| 1 | **must-fix** | × of `lc-select` with `clearable`, so every filled slot of `lc-assignment`; all widths | Enter and Space clear the value, the list stays closed, the focus goes to the select (AC-6, AC-10, WCAG 2.1.1) | both keys open the list and the value stays: `onKeyDown` on the combobox catches them and calls `preventDefault`. There is no empty option, so a slot can't be emptied by keyboard. Older than 3.65 in `lc-select`. Specs in `select` and `assignment`, changelog *Fixed* |
| 2 | should-fix | open panel of a `searchable` `lc-select`; *Many Items*, 1024 px | Tab, or typing a character, moves into the panel's search field; Escape closes and returns the focus | typing filters nothing (256 → 256); Tab goes to the × or the next field, the panel stays open; the search comes after everything else on the page. Older than 3.65 |
| 3 | should-fix | `lc-date-range-picker` *In Short Dialog* 360, *In Drawer* 1280; `lc-datepicker` has the same cause | Escape closes only the panel after any click in it | a click on the month title drops the focus to `<body>`; the next Escape closes the panel **and** the dialog. With `tabindex="-1"` on the panel (tried in the browser) only the panel closes and the focus returns. In *Day Panel* of `lc-datepicker` the focus stays on `<body>` after Escape |
| 4 | should-fix, design gap | `lc-term-scale`, *Widths* and *Cases* at 120–160 px, 200 px also in *Variance Table* | no tick in a shown label's box plus 2 px (new row in design §12.6) | quarter ticks cross the digits of "2027"; at 200 px one touches the "7" |
| 5 | should-fix | `lc-bar-chart` *Actuals And Plan De*, 360 px | month labels read apart, at least 4 px | the card leaves the chart 294 px instead of the 328 the design measured; gaps 0–3.2 px, "AugSep" and "OktNov" read as one word. Story: no card padding around the chart, or shorter labels |
| 6 | nit | `lc-assignment`, item moved from a slot to a filled slot | live text names the replaced item | "Responsible moved from Responsible to Note.", the replaced item isn't mentioned |
| 7 | nit | `lc-term-scale` `quarterLabel` | argType | only in the description text |
| 8 | nit | `lc-date-range-picker` *In Short Dialog*, 360 × 640 | panel 8 px from the window's top (changelog draft: "8 px from the window's edge") | 4 px: the 4 px offset comes after the push. It covers the dialog there, because neither side of the field has 396 px; at 800 px height and more it stands clear of the field |

### Deviations and additions of `build.md`

All rows **confirmed**: 3.1, 3.2, 3.3, 3.4/3.5, 3.6, 3.8, 3.9, 12.3, 12.4–12.6, 12.8. Change notes are in `design.md` §3.1–3.3, §3.6, §3.8, §3.9, §5, §9.3 and §12.6. On 12.8 the developer's numbers are right but the reason differs: §5 had used the .18 tint instead of .12. On surface-2 the two tones have 10.70/7.53 and 11.24/7.91, still above 4.5.

Known limits accepted: `[sidenav-bottom]` below a header, range panel in RTL at 320, SVG value labels at 200 % text, the listed controls under 44 px outside this request. For the backlog: thinning of crowded axis labels in `lc-bar-chart`.

**Verdict:** changes requested

## Round 2 — 2026-12-22, commit 611a111

Screenshots: `tmp/story-shots/090/r2-new/` (developer), `r2/` (my runs, sheets in `r2/s/`). Build fresh; my shots of three changed stories and of the demo pages `/projects` and `/overview` (EN/DE, 360/1280, L/D) are identical to the developer's. Only what changed was reviewed; no page error in any run.

| AC | Result | Evidence |
|---|---|---|
| 6, 10 | pass | finding 1 closed. × by Enter, Space, click and tap in *Default*, *Many Items*, *De* (360, 1024) and *Clear Tap Area* (360, 1280): value empty, list closed, focus on the select, removal announced; also with the list open (Tab to the ×, Enter). Other keys on the × do nothing |
| 8 | pass | finding 2 closed. Tab or typing moves into the search, the first character is kept, "de" gives 256 → 65; arrows and Enter choose, Escape closes and returns the focus. Space still chooses; Ctrl, Meta, Home, End and Backspace don't move the focus |
| 11, 15 | pass | finding 6 closed. Mouse drag filled → filled: "Title moved from Title to Responsible. Responsible replaced.", „Titel von Titel nach Verantwortlich verschoben. Verantwortlich ersetzt."; to an empty slot the plain text |
| 45, 46 | pass | findings 3 and 8 closed. Click on title, weekday, padding, then Escape: only the panel closes, focus on the trigger (*In Short Dialog* 320, 360 × 640/800, 1280; *In Drawer* 320, 360, 1280), the next Escape closes the dialog. Datepicker day, month, date and time, *Opens Above*: focus on the field. Panel top 8 px at 360 × 640, 4 px to the field above and below, x 8–312 at 320; no ring on the panel; Tab goes to its first button |
| 57 | pass | axe on the 15 changed stories, 360 L/D, lists open: 0, except `scrollable-region-focusable` on the open list of `lc-select` *Default* (older; the arrow keys scroll it) |
| 73, 74 | pass | finding 5 closed. 12 letters, gaps 11.7 px at 360, 8.4 at 320, 45.7 at 1280; no overlap; months in full in the name |
| 83 | pass | finding 4 closed. The five stories with a scale and both *Variance Table* at 320, 360, 1024, 1280, 200 % text and forced colours, and the demo's projects table: smallest distance tick to label 2.0 px, no two labels closer than 4 px |
| 90 | pass | finding 7 closed: argType `quarterLabel`; `movedReplaced` in the docs table and the demo |

**Please confirm (`build.md`):** both **confirmed** and noted in `design.md`: the label `movedReplaced` (§7; optional, wording as `moved` + `replaced`) and one letter per month in *Actuals And Plan De* (§12.5; the 328 px of the design didn't count the card).

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| 9 | should-fix | × of `lc-date-range-picker`, *Labels De* 360, *In Short Dialog* 360, *In Drawer* 1280 | after clearing, the focus is on the trigger, as in `lc-select` and `lc-datepicker` (WCAG 2.4.3) | the × disappears and the focus drops to `<body>`, by key and by mouse; in a dialog the next Tab starts at the dialog's ×. Older than 3.65, `clearRange()` |
| 10 | nit | `lc-bar-chart` *Actuals And Plan Rows De* | German accessible name | the generated name starts with "Bar chart:"; set `ariaLabel` in the story, or make the prefix an input |
| 11 | nit | `tools/agents/story-shots.mjs`, *In Short Dialog*, *In Drawer* | the shot shows the state after the story's `play` | taken before it: panel closed, light and dark files identical (both dark), so `--compare` is blind there. Checked with my own shots after 1.5 s (`r2/s/dlg-*.png`): no defect. Wait for the end of `play` |

For the backlog, as in round 1: thinning of crowded axis labels in `lc-bar-chart` (*Actuals And Plan*, EN: 2.5 px at 360, "Aug"/"Sep" overlap by 0.8 px at 320).

**Verdict:** approved. 9 goes into the queue, 10 and 11 into the backlog.

## Round 3 — 2026-12-22, commit bf1a545

Screenshots: `tmp/story-shots/090/r3-axe/` (developer), `r3/` (my runs). Eight stories (360, 1280, L/D) and the demo's `/overview` (EN/DE) equal the developer's shots, apart from one pixel by one grey level in the range picker's light shots. axe: 0 on all 40 shots, no page error.

| Point | Result | Evidence |
|---|---|---|
| finding 9 | closed | × by Enter, Space and mouse or tap in *Labels De* 360/1280, *In Short Dialog* 320/360/1280, *In Drawer* 360/1280 (21 runs): value empty, focus on the trigger, ring on the field; Enter opens the panel, Escape closes only the panel, the dialog stays |
| finding 10 | closed | the eight German stories and `/overview` have German names that match the values shown; English defaults unchanged. No English chart word in a name marked `lang="de"` in 148 chart stories |
| finding 11 | closed | *In Short Dialog*, *In Drawer*: panel open, light and dark files differ |
| axis labels | closed | `'thin'` with 7 label sets (months, days, dates, weeks, …) at 320, 360, 768, 1280, also at 200 % text: gaps ≥ 6.3 px; follows a resize both ways; no overlap in dark, RTL, forced colours; the name keeps all 12 months. Where all fit, and horizontally, the markup equals `'axis'` |

**Please confirm (`build.md`):** both **confirmed**, noted in `design.md` §12.2, §12.5, §12.7: (1) `chartLabel`, `noDataLabel`, `unnamedBarLabel` as inputs; the other 12 charts keep `ariaLabel` until they get one common label set (backlog). (2) `'thin'` as a new value, not the default.

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| 12 | should-fix, older than 3.65 | `lc-date-range-picker`, trigger, forced colours | a visible focus (WCAG 2.4.7) | shots with and without focus are identical: the ring is a `box-shadow`, which forced colours drop. Add `outline: 2px solid Highlight` on the focused field there. The only button affected in 741 Tab stops (first three stories of all 130 components); the command palette's search shows only its text cursor |
| 13 | nit | `lc-bar-chart`, changelog draft | "follows the reader's text size" | read once, when first drawn: a text size changed on the open page leaves 2.3 px between months at 360 until a reload, long labels overlap. Say so, or read it again on resize |
| 14 | nit, older | `lc-bar-chart`, 200 % text, 320/360 | labels inside the chart | a long last label runs past the edge: `'thin'` up to 20 px, `'axis'` up to 45. Drawn in full |

**Verdict:** approved. 12 goes into the queue (not a condition for 3.65.0), 13 and 14 and the label set of the other charts into the backlog.
