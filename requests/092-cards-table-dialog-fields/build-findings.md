# Build 092, part findings: rating beside a long text, wide tables in Safari, list on phones

- **Joined** on 2026-12-27, 02:30, as `309d71c6..fe6f1e19` (3 commits, 9 files, +160/−11): `8a722c14` (R-X1) → `6b079944` (R-F1, R-F3) → `fe6f1e19` (R-F2). Branch `feat/4.1-part-findings`.
- **Storybook for the review:** `/private/tmp/claude-501/s/848252033318/scratchpad/wt/fields/dist/storybook/angular-ui-kit` (1,703 stories) stays in place; frozen copy `/private/tmp/claude-501/s/848252033318/scratchpad/fields-dev/storybook-47afa2d7`. It was built before the rebase: rating and table are the same as in `fe6f1e19`, but hero, sidenav and app shell stand at `ddf9f927`.
- Scripts in `fields-dev/findings/m/` (`SB_DIR=<Storybook folder> ENGINE=webkit node <script>`), output in `fields-dev/logs/fi-*.log`, shots in `fields-dev/shots/findings-*`.

All four findings are fixed with the rules of the two reviews, word for word. No API break, no new dependency. Paths below `libs/angular-ui-kit/src/`.

## What was built

| Finding | Built | Covered by |
|---|---|---|
| R-X1 `lc-rating` | Class `rating--short`, the style block; `in-a-narrow-column` has `minmax(0, 1fr)` and the sentence on plain `1fr` | `rating.narrow.spec` (2 new) · new story `form-rating--beside-a-long-text` |
| R-F1 `lc-table` | `min-width: min-content` in `:where()`, back to 0 for the list on phones | `table.scroll-region.spec` (1 new); jsdom has no layout, so WebKit is covered by the measurement only |
| R-F3 `lc-table` | Wrapper column `minmax(min(6rem, 30vw), 1fr)`, sentence in the JSDoc of `responsive` | `table.scroll-region.spec` |
| R-F2 `lc-table` | No start padding for a title, detail or small print after an `align: 'end'` column | `table.phone-list.spec` (1 new) |

**One addition to the design:** as a plain flex row the list of the new story made the page 57 px too wide at 360 px with 200 % text (word 185 + gap 24 + stars 176 = 385 px, room 296). Its rows now wrap below `18rem` of their own width (container query in the story, one sentence in its text). At 100 % text the row is the designed one.

**Changed assertions:** `table.scroll-region.spec`, the column and the test's title name the floor instead of 0 (R-F3). `density.large-text.spec`: `rating` is back in the list, the title counts thirteen; checked after the rebase.

## Measured

| Point | Result |
|---|---|
| R-F1, 360 px, scrolled by 500 px and to the end, in WebKit, Chromium and Firefox | Every sticky cell 0 px from its edge, every table as wide as its cells, region named, tab stop, last column in view, page +0. `scrollWidth` in a visible width of 326 px: `sticky-first-column-de` 1,143, `-rtl` 1,175 (`scrollLeft` −849), `-states` 1,286 (Firefox 1,285), `row-header-de` 396 (no sticky column) and 648 |
| The same on `storybook-frame`, WebKit | 5 tables wrong: −246.7 px at 500 and −563.7 at the end, `-states` −218 and −678, `row-header-de` −122.7; RTL doesn't scroll and has no region |
| The designer's sweeps in WebKit | 252 of 252 parents right; 258 of 260 views of the table stories equal a plain block, the other two are `scroll-region-de` at 360 px (wanted, R-A2) |
| R-F3, box of 900 px, Chromium and WebKit | 96 px instead of 0 in `flex: 1`, `auto 1fr` and `min-content 1fr`. Plain flex row: wide table 170 as before, narrow one 96 instead of 41 |
| R-F2 at 320, 360, 390, 1280 px and 360 px with 200 % text, LTR and RTL | `phone-de`: small print at 33 px instead of 55; first row 207.7 → 188.2 px at 320, equal from 360; 577.4 → 538.4 with 200 %. `hidden-column-heads`: icon 190 → 168 px. Page +0 |
| R-X1, `beside-a-long-text`, LTR and RTL | List at 320 and 360 px: every value beside its stars, stars on one edge (126.5 and 166.5 px); with 200 % text the rows wrap, page +0. Table: rows 51 px high at 1024 and 1280 px, two lines of text; 72 px, three lines, at 768 |
| R-X1, the other stories | `in-a-narrow-column` 103.5 and 100.5 px high at 320 to 768 px, 97.5 and 84.5 from 1024, nothing past the column. 168 ratings at 320, 360, 1280 px, 100 and 200 %, LTR and RTL: no value on a star, nothing outside its box |

## Gates

| Gate | Commit | Result |
|---|---|---|
| Specs of `rating`, `table`, all of `src/styles`, hydration, texts, touch targets, neutral content | `fe6f1e19` | 54 suites, 1,562 tests, all passed |
| Lint with the type check of the specs | `fe6f1e19` | exit 0, 0 errors, 162 warnings, as many as before |
| Production build; types and templates of the demo against it | `fe6f1e19` | exit 0, exit 0 |
| Storybook; the two rating stories at 360, 1024, 1280 px, light and dark, axe | `47afa2d7` | exit 0; 12 shots, 0 violations |
| 80 table and rating stories against 4.0.0, 360 and 1280 px, light and dark | `47afa2d7` | 320 shots: 234 identical, 42 differ (12 stories, below), 44 belong to 11 stories that are new since then |
| The stories that differ or are new, against the build before this part, full pages | `59edd79b`, `47afa2d7` | 100 shots of 25 stories: 94 identical, 6 differ, all R-F2 (`phone-de` at both widths, `hidden-column-heads` at 360 px). 13 stories of cards, app shell, charts, money, description list and density, which hold a table: 26 of 26 identical (light) |

No line of the consumer check reads a class changed here. **Open until the last run on the final commit:** full Jest, `test:tools`, demo with its guard, consumer check (with G-1), all stories against 4.0.0.

## Stories that differ from 4.0.0 (AC-6)

| Stories | Widths | Cause |
|---|---|---|
| `data-display-table--phone-de` | 360, 1280 | **This part**, R-F2: its place is always narrower than 560 px |
| `data-display-table--compact`, `current-row-rtl-tree`, `pagination-sizes`, `sentence-head-de`, `sticky-first-column-sizes`, `touch-targets`, `tree-lazy-rows-de` | 360, 1280 | `size="sm"`, Part A (listed in `build-b1.md`) |
| `data-display-table--bar-footer` | 360, 1280 | AC-67 (`build-b4.md`) |
| `form-rating--half-stars`, `with-count`, `ten-stars` | 360 | Part fixes; the list for the spec stands in `review-fixes.md`, *Notes* |

R-X1, R-F1 and R-F3 change no story of 4.0.0 in Chromium. In Safari R-F1 brings back what 4.0.0 did. **Shared file:** `styles/density.large-text.spec.ts`; `309d71c6` (hero, sidenav, app shell) touched no file of this part. **Changelog draft:** the two sentences for R-X1 are in; those for R-F2 and R-F3 were there already and hold since this join. R-H1 is joined too (`3501b675`), so the check note at its head has done its job and can go.
