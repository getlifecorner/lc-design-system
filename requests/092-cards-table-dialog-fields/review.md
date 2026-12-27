# Review 092: the joined state of version 4.1.0

## Round 1 — 2026-12-27, commit 1e3cf970

**Do the parts look and work as one kit? Yes.** They share their edges, corners, gaps and head areas on every page and in every combination measured.
**Does an app that updates from 4.0.0 look at least as good? Yes.** None of the compared stories and pages is worse now, apart from one word at 200 % text (row 4); many are better, and the changelog names every change seen.
There is no must-fix. The one regression this review found (R-J1, demo only) is fixed and closed, so nothing from here is left to build. Two small cases are still with the designer of the large text (last two rows of the table).

Looked at: frozen Storybooks `tmp/092/storybook-lt3` (`1e3cf970`), `-lt4` (`21134db6`), `-lt5` (`09c6976d`) and `-4.0.0`; demos `tmp/092/demo-lt3`, `-lt4` (`1bb69250`) and the one of 4.0.0. Scripts, logs and sheets: `tmp/092/rj/` (24 images opened). The gates were not repeated; their last run on the final commit is C-6.

| Check | Result | Evidence |
|---|---|---|
| Demo, 16 routes, 192 pages (en 360/768/1280/1920, de 360/1280, both themes) | pass | No page wider than its window, no text outside its box or over another, no failed request, no error. 4.0.0: a missing icon on five project pages, the selector names on `/components` cut by 6 to 46 px at 360 px |
| One frame | pass | Header, hero, sections and footer start on one line: 17/17/30/40/40/360 px at 320/360/768/1024/1280/1920. A page composed of header, navigation, hero, message, chart, description list, table and footer keeps one start and one end line from 360 to 1920 px. 14 px between all cards on ten pages, equal heights in a row |
| Places named in the task | pass | "Email" 44 × 44 px; Markdown glyph drawn by the kit; *Rotkessel terrace*: empty state on the title's edge; avatar 56 px; small dialog 324 px wide at 360, six fields of 44 × 48; at 320 px only the mark, the link keeps its name; "Projects" with `aria-current="page"`; tabs 14 px above their content; badge "1 project delayed" beside the title at 1280, on its own line at 360 |
| Start page at 200 % text, 320 to 1280 px, en/de | pass | Page +0. On `/overview` at 360 px 4 words break over two lines instead of 28 (de), 2 instead of 16 (en), and none leaves a single letter any more (9 and 4 before). New is one: "Rechnunge / n" on `/`, de, 360 px (LT-b3) |
| Navigation beside the footer | pass | 13 scroll positions, four windows, both themes: from the header to the lower edge of the window, last row in reach, the footer begins at its edge |
| Owner decisions | pass, except R-J3 | All 211 tokens as in 4.0.0. Measured: page `#f6f9f9` / `#0d2e3c`, card `#ffffff` / `#1c3f4f`, hairline 1 px, corners 20 and 12 px, icon box 36 px, button 36 px and 44 on touch, row 42 px, rail 66 px, system font, accents 2 and 4 and "warning" in colour, light hero tiles. The table loads on scroll, from 25 to 128 rows at 360 px, as before |
| Biggest differences: 32 story pairs side by side, 27 later stories measured | pass | None worse. Better: total row, dense tables, roomy phones, next-step buttons, sections of the navigation, rating, log toolbar, bottom bar, provider button, progress bar, editor message. Equal: card footers, bar footer |
| Table, list, description list, figures, chart, message in a drawer, dialog and card (360, 1280 px) | pass, except R-J3 | All on the body's edges and on the line of the title: drawer 18–343, dialog 36–324, card 34–326 px |
| Ten fields with messages in a drawer, 320 and 360 px | pass | Label, box and message start at 18 px, box 44 px, message 5 px below it |
| Card heads: 8 kinds of actions × 3 titles × 3 widths | better | Never an overlap; without room the action goes 14.2 px below the title. 4.0.0 covered the title by up to 18.7 px |
| WebKit, 360 px touch, 64 pages | pass | Page +0, nothing cut, no error |
| RTL, 16 routes at 360 and 1280 px | pass | Page +0, a clean mirror |
| Forced colours, 16 routes at 360 and 1280 px | pass, nit R-J4 | Every part has a border, nothing cut |
| Reduced motion, 8 routes at 360 and 1280 px | pass | No transition runs; at rest the pages are the same as with motion |
| HTML without JavaScript, 16 routes at 360 and 1280 px | as 4.0.0, nit R-J8 | Page +0; 25 of 32 pages equal the running page |
| Changelog: *Changed*, *Fixed*, *Compatibility* | pass | Every visible change seen is named, in words a consumer understands |
| Switch on touch (R-T1 part 2, `21134db6`) | pass, short check | Five words, four words and seven days stand in one row of 44 px at 328 px, as in 4.0.0. Seven days with a dot (box up to 333 px) are weighed in `review-large-text.md` |
| Least width of four fields (R-T2, `09c6976d`) | pass, short check | 128 px beside a text without a width (colour picker 164); on `1e3cf970` it was 50 to 119, in 4.0.0 150 to 261, and the changelog says so. In a drawer, dialog and card at 320, 360 and 1280 px nothing moves between `-lt4` and `-lt5`. The palette without its field is decided in `review-large-text.md` |

LT-Q1 stays in the queue: a text size set before loading is right in all engines; after a change on the open page WebKit kept the old layout in two early runs and followed at once in 20 of 20 later ones.

### Findings

| # | Severity | Where | Expected | Actual | 4.0.0 | Route |
|---|---|---|---|---|---|---|
| R-J1 | should-fix | demo `/`, 320 to 639 px, both themes, en/de | the button of the end band in the band's middle | it stood at the start: middle at 129.9 px instead of 160 / 180 / 240 at 320 / 360 / 480 px | no | **closed** (`1bb69250`): in the middle in 24 of 24 cases |
| R-J2 | nit | `/projects/morgenbucht-roof-garden`, 390 and 430 px, en | a phase name breaks with a hyphen, as the changelog said | "Constructi / on", "Constructio / n": Chromium and Firefox don't hyphenate an English word with a capital letter | yes | text **closed** (`09c6976d`); the break itself `queue`, one decision together with LT-b3 |
| R-J3 | should-fix | `data-display-list--german-labels`, de, light, in a dialog or card at 360 px and a drawer at 320 px | lists on phones are not squeezed (owner decision) | beside a badge of 107 px the text keeps 83 to 90 px: "FH- / Leistungs- / verrechnun / g", row 147 px high | yes | `queue`, rule below |
| R-J4 | nit | `lc-list` in forced colours, `/overview` "What comes next" | straight lines between rows | they bend up at both ends: the lower border follows the row's corners of 12 px | yes | `backlog`: `border-end-start-radius: 0; border-end-end-radius: 0` on the rows in `forced-colors` |
| R-J5 | nit | demo at 768 px: `/overview` *Next visits*, project page *Facts*, *Team*, *Hours per phase*, `/costs` *Forecast for the year* | cards fill their row | one card of 355 px of 724 beside an empty half | yes | `backlog` |
| R-J6 | nit | demo `/costs`, 1280 px, "Spent" | "of €128,000" on one or two lines | three lines, German too | yes | `backlog` |
| R-J7 | nit | demo header, 320 and 360 px touch, theme button | hit area 44 × 44 px | 39.5 × 44: the layer of the avatar lies over it (WCAG 2.5.8 asks for 24) | yes | `backlog` |
| R-J8 | nit | five project pages, 360 px, card *Costs* | the final layout in the prerendered HTML | 445 → 413 px at start, everything below moves up by 32: `lc-waterfall-chart` becomes rows only after it has measured itself | yes | `backlog`: `layout="rows"` on the page or a container query |
| R-J9 | nit | Storybook docs, light system with the dark docs theme | petrol around the parts | the story view is `#121212` | yes | `backlog`: `html.dark { background: var(--lc-sheet) }` in `.storybook/preview-head.html` |
| R-J10 | nit | number input and option labels, touch | 44 px high, 15 px text | 46 px; the switch has 14 px beside 15 | yes | `backlog` |

**R-J3, rule for the queue.** `libs/angular-ui-kit/src/lib/list/list.component.scss`, l. 729: let the block that puts a badge, a metadata text or an action below a text of less than 7rem (AC-135) hold at every text size, not only in `mix.enlarged-text`. Tried by injection: the text gets 224 to 231 px and the row falls from 147 to 88 px; at 1280 px nothing moves. At 320 px in a dialog the row with a badge and a button grows from 173.5 to 182 px while its text doubles (93 → 191 px). Before building: check all list stories with an end part at 360 px, since the default rendering changes there. Sheet: `tmp/092/rj/sheets/list100.png`.

**Verdict:** approved
