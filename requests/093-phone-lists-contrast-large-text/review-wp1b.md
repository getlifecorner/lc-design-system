# Review 093, WP1b: table, description list, empty state, timeline

**Verdict: approved** (round 3, R-1b-4 checked on the final build `e986331f`). R-1b-1 to R-1b-4 are fixed, nothing is open. Before the release: one sentence for the changelog, see *Round 2*.

## Round 3 — 2026-12-28, `34205594`, `f830c642`

Six stories on `tmp/093/storybook-wp1b-r3`, 360 px and 320@32, in three engines, `phone-de` also at 1280 px; eight pictures looked at. Scripts and logs: `tmp/story-shots/093/review/r3b.mjs`, `r3c.mjs`, `r3b2-*.log`, `r3c*.log`.

| Question | Answer |
|---|---|
| Numbers and sum on one edge | Yes: 326 px at 360 px, 270 at 320@32, 358 for `phone-de` at 1280, right to left 34 and 50, in every row and engine. In 4.1.0 the numbers of a list ended at different places |
| Reads well, not squeezed | Yes. Text at the start, number at the edge: rows stay 84 px high. At 320@32 the number has a line of its own below. Beside a text of two lines it stands below at the edge (`phone-de`) and is still clear |
| Several numbers | Two: clear, "Ist" at the start, "Abweichung" with its bar on the edge. **Three: no, R-1b-4 (fixed)** |
| Bars | Equal in all six rows of each engine: 80 px at 360 px; at 320@32 58.5 (Chromium), 58.4 (Firefox), 55.3 (WebKit). They start on one line |
| Wider than the window | Nothing: page +0, no list scrolls |

**R-1b-4, should-fix, new in this round:** every number after the first detail gets `margin-inline-start: auto`, but only the last one loses its gap. When a row wraps, a middle number ends 16 px (32 at 200 %) before the edge, and the numbers stand like stairs. Tried with `setArgs` on `table--default`: at 320@32 three numbers end at 175, 238 and 270; at 360 px "Aylin Demir, 62.000 €, 52.700 €" ends at 310 and "9.300 €" below at 326. In 4.1.0 they stood on one line at the start. **Fix (tried in three engines):** move the `auto` margin into the rule of the last number, `&:not(:has(~ …))`. The others then follow at the start (50, 50, then the edge at 270), as the JSDoc says; rows with one or two numbers and the sum row keep their values. `table.phone-list.spec.ts` line 96 names the margin. No demo page and no consumer on this disk has such a row yet.

**R-1b-4 fixed (`76efa453`),** measured on `tmp/093/storybook-final` in three engines: every value is that of the fix tried here (at 320@32 the second number starts at 50 px, the last ends at 270), rows with one or two numbers, the sum rows and all six stories as in round 3, page +0. **AC-6 additions of round 3: all confirmed;** no story has a third number.

## Round 2 — 2026-12-28, `e5879950..c4d984a4`

Reviewed on `tmp/093/storybook-wp1b-r2` in Chromium against 4.1.0, one sheet of four pictures looked at. The developer's gates and runs in three engines were not repeated. Script and logs: `tmp/story-shots/093/review/r2b.mjs`, `r2b-*.log`, `r2w.log`.

| Point | Verdict | Evidence |
|---|---|---|
| R-1b-1 caption | fixed | In a block place with one, two and six columns and three captions: at 360 and 1280 px and 100 % as wide and as high as in 4.1.0; at 320@32 "Rechnungseingangsprüfung" breaks inside the 254 px, a table with two columns fits (447 → 254) and no attribute changes at rest |
| R-1b-2 link on touch | fixed | 360 px, `md` and `sm`: 1.5 px of a row open the neighbour's link (2 beside the badge), every link 44.5 px or more, page +0. The action row at 320@32 stays 145 px, a total in `sm` has 64 px with two lines. Both extra exceptions are right (read in the code). The rules hold for `pointer: coarse` only |
| R-1b-3 (nit) story text of `footer-row-sizes-de` | fixed | It says 15 px |
| `small-in-a-narrow-card-de` | pass | Cards 160 px wide at 320, 360 and 1280 px, 256 at 320@32; no text over its card, page +0, plain icon 8 px from the text (16 at 200 %) |

**Decision: the table may get narrower.** It changes only where three things meet: a box as wide as its content, short columns, and a single caption word wider than all of them. Then "Versandarten" over two columns is 136 → 120 px wide and breaks in the word, without a hyphen at 100 %. A caption of several words was as narrow in 4.1.0 already (120 px, three lines). That is ugly but complete; the alternative loses letters (WCAG 1.4.4) or flips. No story and no demo page is affected, and no consumer (read in their sources): life-os hides the captions of both its tables, and of the 69 in finance-intelligence only two show one, in a column that gives them its full width. A width of the page's own cures it: `min-inline-size: 16rem` on `lc-table` gives 254 px and a caption of one line (measured).

**For the changelog (release-manager), after "a word wider than the visible part breaks, at large text with a hyphen":** "In a box as wide as its content (a flex row, `inline-block`), a long caption word therefore no longer makes the table wider; give `lc-table` a `min-inline-size` there if the word should stay whole."

## Round 1 — 2026-12-28, `7f72a54f..ebe8bd34`

- **Reviewed:** the frozen Storybook `tmp/093/storybook-wp1b` against `tmp/093/storybook-4.1.0`, the diff `21ae7d57..ebe8bd34` of the four folders, `build-wp1b.md`, `design-records.md`. The sheet of `ebe8bd34` (touch, AC-98) was put into the frozen build for the measurements. **How:** the developer's 624 shots by hash and by pixel against `tmp/story-shots/093/baseline`, seven stories looked at (three sheets, 360 and 1280 px, light and dark), own measurements in Chromium at 360 and 1280 px and at 320 px with 200 % text ("320@32"). The gates were not repeated. Scripts and logs: `tmp/story-shots/093/review/`.

| Row | Verdict | Evidence |
|---|---|---|
| AC-19 caption beside scrolling | **fails at 200 % → R-1b-1** | 100 %: as wide as the region (326 px), all letters in view; no change of an attribute in 1 s at rest, none on four resizes |
| AC-130 `nowrap` | pass | Beyond the story: in a tree, with a sticky first column, sorting, filter and selection, a long sum label: one line per cell, page +0 at 360, 1280 and 320@32 |
| AC-132 plain icon | pass | 36 combinations (centred, start; `sm`, `md`, `lg`; both message sizes; three widths): glyph 20 / 24 px, 40 / 48 at 200 %, 8 px to the text (16 with `messageSize="md"`), beside the title within 2.5 px of its middle. In forced colours white on black, no ground left |
| AC-98 link as value | one line: pass; **more lines → R-1b-2** | The fix of `ebe8bd34` holds: link, badge, suffix, avatar and action in one list, 360 px, `md` and `sm`, `rows` and `stacked`: no control covered, links 45.5 px high; page +0 at 320@32 |
| AC-113 plate | pass as far as built | All rules of the design's list set it. A current row has only a mark and a striped row the field's ground, so neither needs it: label 5.44 light, 5.50 dark, 6.61 on a dark striped row. With WP5's rule as built 6.31 and 6.88 on hovered and selected rows (`build-wp1b.md`) |
| AC-11, 13, 15, 18, 21, 24, 93, 100, 115, 118, 125, 127, 131, 137 | pass (93, 125 in the diff only) | Shots and diff agree with the values in `build-wp1b.md`; every difference has a cause in one of the rows |

### Findings

| ID | Severity | Component | Finding |
|---|---|---|---|
| **R-1b-1** | **must-fix**, new in 4.2 | `lc-table` | A word of the caption wider than the region is cut for good at 200 % |
| **R-1b-2** | should-fix, new in 4.2 | `lc-description-list` | On touch a link of two lines reaches 10 px into the rows beside it, and a tap there opens the wrong link |

**R-1b-1, cause.** The sticky caption has the width of the region, but its words may not break. The rest of a long word stands outside and moves along with the caption, so scrolling never brings it into view (WCAG 1.4.4). In 4.1.0 the caption scrolled away with the table and every letter could be reached. At 360 px and 100 % all letters come into view, with the fix as without.

**Fix:** `overflow-wrap: anywhere` on `.lc-table__caption`. **Not `break-word`:** a table that is too wide only because of its caption then flips its region on and off without end (320@32, two columns: about 96 attribute changes in 0.4 s; `anywhere` has 0).

**R-1b-2, cause.** The padding of the link's box is added to every line, the row's 44 px only help a link of one line. The design measured two lines in `md` only (3.8 px over) and called the rows unchanged; that was wrong for `sm`.

**Fix:** the row's padding, `max(var(--lc-space-2), calc((44px - 1lh) / 2))` (`sm`: `--lc-space-1`), instead of its least height. It replaces the second rule of AC-98 in `design-records.md`. In `stacked` a link reaches up to 9 px over the next term; no link lies there, so it stays.

### Deviations: all accepted

| Row | Decision |
|---|---|
| AC-11, 13 `.lc-table__empty` · AC-24 · AC-100 `balance` centred, `pretty` at the start · AC-115 margin instead of `gap` · AC-131 `flex-basis: max-content` | Accepted: they do what the design means; 100 % is equal |
| AC-19 width only after hydration | Accepted: the content below moves by one caption line, only where a visible, long caption meets a table that scrolls. All captions in the demo are hidden, so AC-7 holds |
| AC-18 phone sum of `sm` 14 px instead of 12 | Accepted: a sum smaller than its details is wrong, the spec's number was. Since `5c913622` it is 15 px, like the details |

### Additions to the AC-6 list: confirmed, please add to `spec.md`

- **As reported:** the eight stories of AC-137 at 1280 px (exactly these, no other list differs there), the three of AC-19 and `hidden-column-heads` at 360 px, `layout-app-shell--state-page-aligned` at 1280 px. **Raster:** confirmed. 1 to 2 of 255 levels in the tables that scroll; `bar-column-states` and `bar-footer` up to 22 levels, one pixel over 8; `enterprise-users` up to 4, not 3. No text or box moves.
- **Not in the report, all by AC-118 through a list, an empty state or a timeline inside, 360 px only:** `accordion--plain-in-card`, `card--collapsible`, `--footer-slot`, `--link-cards`, `--link-cards-german`, `state-strip--german`, `drawer--default`, `--german-heading`, `layout-hero--fill` (its band gets taller).

## For the memory

- A sticky box with the width of its scroll region needs `overflow-wrap: anywhere`: what sticks out moves along and is never reachable by scrolling. Count the letters in view over all scroll positions. A caption adds its longest word to the width of its table; `anywhere` takes that away, `break-word` doesn't and made the scroll region flip without end.
- Phone list: an `auto` margin on several items of a wrapping row needs the same gap at the end for all of them. Give it to the last one only, and test with three numbers and at 320@32.
