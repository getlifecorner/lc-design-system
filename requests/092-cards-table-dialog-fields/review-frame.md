# Review 092, package "frame": hero beside media, header logo, right to left, column heads, bottom navigation, R-A2

**Verdict: approved** (round 2, 2026-12-27, commit `fe6f1e19`). R-F1, R-F2 and R-F3 are closed. R-F10 (200 % text, in 4.0.0 too) goes to the next bundle (`queue`), the nits R-F4 to R-F9 to the backlog.

## Round 1 — 2026-12-27, commit `f3461e53`

- **Reviewed:** the frozen Storybook `tmp/092/storybook-frame` against the baselines of 4.0.0, [design-b2.md](design-b2.md) (AC-22, 23, 38), [design-b6.md](design-b6.md) §3 and §6 (AC-104, 105, 109, 110) and [review-a.md](review-a.md) (R-A2). AC-86, 87, 88, 91 and the alert are in [review-frame-hero.md](review-frame-hero.md). The rules named here are unchanged up to `ddf9f927`.
- **Engines:** Chromium 156, WebKit 27.2 (Safari) and Firefox 157. Only in Chromium: variants and RTL of the hero, RTL and 200 % text of the header, tab order and accessibility tree, the notch, contrast, forced colours, the 1,428 label cases and the comparison of AC-110. AC-105 not in Firefox. "1280@200" is a 1280 px window with 200 % text.
- **Shots:** `tmp/story-shots/092/frame/`: the eight stories at 320, 360, 1024 and 1280 px, light and dark (64 shots, axe: 0 violations), and scrolled tables per engine; 11 opened, the rest measured. Scripts and logs: `tmp/092/rf/`.

| AC | Result | Evidence |
|---|---|---|
| 22 | pass | Title, width and lines, 4.0.0 → now: 1024@200 168 px, 11 → 736, 2 (hero 1,863 → 859 px high); 1280@200 265, 6 → 992, 2; 1920@200 784, 2 → 1,632, 1; 1024@125 314, 3 → 844, 1; 1280@150 428, 3 → 1,064, 1. Same boxes as in 4.0.0 at 100 % text from 360 to 1920 px, at 360@200, 1280@125 and 2048@200. Page +0. Sizes, variants and RTL right |
| 23 | pass | Logo and title start: 360 px 16 and 60, 1023 px 24 and 68; from 1024 px no logo, title at 288. First tab stop below 1024 px the link "Farnholm – Startseite", from there the account button; the logo is in the accessibility tree only below 1024 px. RTL and 200 % text right |
| 38 | pass | Notch 40 px left, 24 px right (emulated, 64 checks): in RTL the bar stands at 40…616 of 640 px and 40…336 of 360; from 1024 px the nav keeps 24 px free at its right, header and page 40 px at their left; LTR as in 4.0.0. Shell, badges and phone list are exact mirror images from 320 to 1280 px and at 360@200 |
| 104 | pass | Icon columns 56, 72 and 128 px wide, head 42 px high (to touch 48, @200 55.5), RTL the same. Label 1 × 1 px, `scope="col"`; names "Attachment", "Attachment sorted ascending", „Anhang aufsteigend sortiert“; `aria-sort` right. Arrow ≥ 5.14:1 in both themes, on hover too; forced colours right. Also with `align: 'end'`, `sticky`, `hideBelow`, every head hidden, `lcTableHead` |
| 105 | pass | 320, 360, 390, 360@200, 320@200, EN and DE: only the values show, each label is there once (1 × 1 px), the cells read "Attachment: Site report", "Document: PDF of INV-2026-0408"; page +0. The icon's start edge is R-F2 |
| 109 | pass | 360 px: label on one line, bar 74 px instead of 86, 8.9 px to the next word; 375 to 412 px one line too, 320 px wraps as before; LTR and RTL. 1,428 cases of 14 label sets: at most 4 px beyond the column, no overflow, never higher than 4.0.0, lower in 131 |
| 110 | pass | At 137.5, 150 and 200 % text as in 4.0.0. The current item moves nothing (320 to 412 px, light, dark, forced colours). Two labels that each fill their column stand as close as in 4.0.0 (113 cases under 4 px, from 1.7). `data-beside` comes from the labels alone and stands in the prerendered HTML |
| R-A2 | **fails in WebKit → R-F1; R-F3** | Chromium, Firefox: 252 of 252 parents as wide as their place with page +0, and all 65 table stories (360, 1280 px, LTR, RTL) box by box as in a plain block: 258 of 260, the other two are the wanted change of `scroll-region-de`. **WebKit: 210 of 252 and 174 of 260** |
| 6 | pass, see *Notes* | 202 older stories, the developer's 808 shots: 789 equal, 17 raster noise (≤ 99 pixels, ≤ 4 of 255 levels), two through AC-109 |

**API against design-b2 §2 and design-b6 §3, §6:** names, types, defaults, JSDoc and argTypes agree word for word.

### Decisions

1. **Padding in the phone list: yes, in 4.1 (R-F2).** Four lines of a row start at 33 px and one at 55, which reads as a mistake and takes 22 px from the narrowest list. One rule, one older story changes.
2. **`align-items: start` stays.** On paper (A4, 173 rows, 8 pages, Chromium) every page is as in a block; without the line the rows of the last page stand 38.3 pt apart instead of 36. On screen it changes nothing.
3. **The changed assertions are accepted too**, also the two that no design names (`bottom-nav.component.spec`, the sort label in `table.align.spec`): each still checks what consumers see.

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| R-F1 | **must-fix**, a regression against 4.0.0 in Safari and so in every browser on an iPhone | `lc-table` wider than its place, in any parent, also a plain block; 360 px, on a desktop too | A `sticky: 'start'` column stays at its edge while the table scrolls. RTL: the table scrolls to its last column (`scrollWidth` 1,175, `scrollLeft` −849), with its named region and its tab stop | LTR (`sticky-first-column-de`): scrolled by 300, 500 and 817 px the column stands 47, 247 and 564 px beyond the edge, so the names of the rows are gone. RTL (`sticky-first-column-rtl`): `scrollWidth` 326, nothing scrolls, the columns beyond the edge can't be reached, no region, no tab stop |
| R-F2 | should-fix (decision 1; in 4.0.0 too) | Phone list, a cell after an `align: 'end'` column, in a place below 560 px | All lines of a row start on one edge | `phone-de`: the small print at 55 instead of 33 px; `hidden-column-heads`: icon at 190 instead of 168; sum row: gap 38 instead of 16 |
| R-F3 | should-fix, a side effect of R-A2 | `lc-table` beside a text without a width, in a box of 900 px | The table can always be seen | With `flex: 1` on the table, and in the grids `auto 1fr` (text first) and `min-content 1fr`, the table is **0 px** wide (4.0.0: 653). In a plain flex row 170, a narrow table 41 (653 and 144) |

**Cause of R-F1:** the rule in `review-a.md`, not the build. WebKit makes a table that is a grid item exactly as wide as its column, and the cells stick out of it; the check then only asked whether the last column can be reached.

**The fix for all three** is built word for word in `table.component.scss` (`6b079944`, `fe6f1e19`). R-F3: the wrapper's column is `minmax(min(6rem, 30vw), 1fr)` (a plain `6rem` leaves its box by 8 px at 320@200), and the JSDoc of `responsive` says what a text beside the table needs. R-F1: the table gets `min-width: min-content`, the phone list takes it back, both in `:where()`. R-F2: no start padding in the list after an `align: 'end'` column.

- **Both parts of R-F1 are needed:** without the reset phone lists at 200 % text move by up to 243 px; without `:where()` a page's own `min-width: 1400px` on the table ends at 1,143 px (Chromium, WebKit).
- **Known limit:** a page's own `min-width` that is narrower than the table's words takes the floor's place in WebKit, so there the cells stick out by the difference (624 instead of 653 px).

### Notes

- **For the spec, AC-6:** `layout-app-shell--workspace-menu` at 360 px (bar 74 instead of 86 px, AC-109); `navigation-bottom-nav--more-badge` and `--more-badge-three-characters` at 320 px, 12 px lower, a width without baselines; with R-F2 `data-display-table--phone-de` at every width (its box is always narrower than 560 px; confirmed at 360 and 1280 px). R-F1 and R-F3 change no picture in Chromium.
- Backlog row 4 of `build-frame.md` stands: a table with `phone` or `hideBelow` has no width in a shrinking box. R-F3 gives it 96 px in Chromium, in Firefox it stays 0.
- **Not looked at:** a screen reader (only the accessibility tree), a real iPhone (only Playwright's WebKit), print in WebKit and Firefox, the demo.

**Verdict of round 1:** changes requested (R-F1 to R-F3)

## Round 2 — 2026-12-27, commit `fe6f1e19`

- **Reviewed:** the frozen Storybook `tmp/092/storybook-findings` (table and rating as in `fe6f1e19`) against the build of round 1 and the baselines of 4.0.0, in Chromium 156, WebKit 27.2 and Firefox 157. Rules, JSDoc and the added specs agree with round 1 line by line. `lib/table` is the same up to `67bfe3ac`, and it uses none of the mixins changed since in `styles/_parts.scss`.
- **Shots:** `tmp/story-shots/092/findings/`, all 67 table stories as full pages at 360 and 1280 px, light and dark (268 shots, axe: 0 violations), and pictures of scrolled tables in WebKit; 7 sheets opened, shared with [review-fixes.md](review-fixes.md). Scripts and logs: `tmp/092/rf/r2/`.

| # | State | Evidence |
|---|---|---|
| R-F1 | closed | WebKit at 360 px, mouse and touch, the four stories of the task and `-tree`, `-sizes`, `scroll-region-de`: the first column stands 0 px from its edge at scroll 0, 150, 500 and at the end (round 1: up to 564 px off), no cell outside its table, the last column is reached (RTL: `scrollWidth` 1,175, `scrollLeft` −849), the region has its name and its tab stop, page +0: 22 of 22 checks, Chromium 22 of 22, Firefox 11 of 11. The same script finds the fault in the build of round 1 (8 of 10 fail). 252 of 252 parents keep their width |
| R-F1, every table | closed | WebKit, 89 tables in 73 stories, 320, 360, 1280 and 360@200, LTR and RTL (584 views): no cell outside its table, no page wider than its window. 569 are as in a plain block; 14 are the wanted change of R-A2 (`scroll-region-de`, two focus stories and two density stories no longer widen their place), one is in *Notes* |
| R-F2 | closed | The 11 stories with a phone list at 320, 360, 390, 1280, 320@200 and 360@200, LTR and RTL: 56 rows had a line on a second edge because of this, now none; no row is higher and no other story moves. `phone-de`: small print 55 → 33 px, first row 207.7 → 188.2 px at 320, equal from 360, 577 → 538 at 360@200. `hidden-column-heads`: icon 190 → 168 px. WebKit and Firefox the same |
| R-F3 | closed | Twelve layouts with a text without a width, a wide and a narrow table, in 900 px, at 360, 320@200 and 360@200 (96 cases): the table is at least 96 px wide, 108 at 360@200 (round 1: from 0; under 96 in 52), scrolls to its last column and has its region, in three engines. Page +0; only Firefox at 320@200 +2 px, where floor, gap and the longest word of the text don't fit beside each other. A page's own `min-width: 1400px` holds |

- **All other table stories** equal the build of round 1: 258 of 268 shots by hash. The ten others are `phone-de`, `hidden-column-heads` at 360 px, and `bar-footer` (AC-67, joined after that build).
- **Against 4.0.0 (AC-6):** 57 of the 69 older table and rating stories are equal in both widths and themes. The other twelve are exactly the list in `build-findings.md`: seven with `size="sm"`, `bar-footer`, `phone-de`, and three ratings at 360 px.

### New finding

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| R-F10 | should-fix, **`queue`**: in 4.0.0 with the same values, 200 % text (WCAG 1.4.4) | Phone list of `lc-table`, one word longer than its line | The word breaks, nothing is cut | The title cuts it without "…": `phone-de` „Zusatzversicherung“ 30 of 290 px at 360@200 and 70 at 320@200, „Gartenpflegeservice“ 38 of 298. The label of a sum row loses its start instead („Rechnungseingangsprüfung“ 85 px at 360@200). In a detail or the small print the word makes the list scroll sideways (65 px), in the caption too (`worklist-de` 11 px at 320@200) |

**Rule for R-F10**, in the container query of the phone list, tested by injection: `> :is(tbody, tfoot) > tr > :is(.lc-table__cell--phone-title, .lc-table__cell--phone-detail, .lc-table__cell--phone-meta), > .lc-table__caption { overflow-wrap: anywhere; }`. No word is cut and no list scrolls in seven stories, as built and with long German words, in sum rows too, at 320 and 360 px with 100, 150 and 200 % text and at 390@200. Of 132 views of the 11 lists only `phone-de` at 320@200 changes (row 577 → 619 px). No `hyphens: auto` (AC-52).

### Notes on round 2

- `variance-table-de` in WebKit: the first column is 163 or 183 px wide from one layout to the next, in a plain block and in 4.0.0 too. A trap for measurements, no finding.
- With 200 % text the amount of a sum row stands at the row's end on a line of its own (`in-card`, `edge-padding-de`). As in 4.0.0, and right for a total.
- **Not looked at:** a real iPhone (only Playwright's WebKit).

**Verdict:** approved. No finding of this version is open.

### For the backlog (nits)

| # | Where | What | Fix |
|---|---|---|---|
| R-F4 | `lc-hero` with media at 200 % text in a box that shrinks to its content (`fit-content`) | 224 px wide at 1280 px, the title 0 (4.0.0: 1,216): a size container has no width of its own. From my design; blocks, flex and grid are right | a sentence in the JSDoc: the hero needs a place with a width |
| R-F5 | `lc-header` with `navItems` | 65 and 57 px high instead of 64 and 56, in 4.0.0 too | count the line at its bottom into the row's height |
| R-F6 | `lc-app-shell`, footer beside a full-height nav | takes the notch of the nav's side too, in 4.0.0 too | only the outer side, as header and page |
| R-F7 | `lc-sidenav` in RTL | the mark of the current entry stays at the left (`box-shadow: inset 2px 0 0`), in 4.0.0 too | mirror it with `:dir(rtl)` |
| R-F8 | `hidden-column-heads`, the link "PDF" on a phone | 26.6 × 44 px: WCAG's 24 px hold, the kit's own 44 don't | `min-inline-size: var(--lc-touch)` on the story's link |
| R-F9 | `bottom-nav.component.scss`, l. 191 | The comment says "bold in forced colours", the rule underlines | correct the comment |
