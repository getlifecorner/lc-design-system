# Build 094, WP1: Foundation and print

- **Branch:** `feat/4.3-wp1` (working copy `wt/094-wp1`, from `a7917d10`, **not joined**), head `fce93150`. AC-9 to AC-16 (round 1), R-1-1 to R-1-6 (round 2) and the boxes to tick (after it) are built.
- **Commits:** `841618a5` (`@property`, for WP2), `03804259` (styles and specs), `6c3dd58c` (docs), `1239b161` (one count in a spec), `10afaf83` (docs, hyphens); round 2 in the table below.
- **Storybook:** `tmp/094/storybook-wp1` (`9b4f4da4`), `tmp/094/storybook-wp1b` (`fce93150`, with the boxes to tick). No story is new or changed. Contact sheets of the PDFs: `tmp/094/sheets-wp1/`, those of round 2 as `r2-*.png` (left without graphics, right with).

## Acceptance criteria

PDFs come from Chromium, each story on a light and a dark page, with and without background graphics, drawn by macOS' renderer. "Dark ink" is the share of dark pixels on the sheet; "0 px" means that no pixel differs by more than 24 of 255 (with graphics, Storybook itself lays `#f6f9f9` under a story from a dark page only; in the demo both have it).

| AC | Commit | What, and what was measured |
|---|---|---|
| 9 | `03804259` | Mixin `on-paper` for `.lc-band`, bright bands and the frame: light roles, white ground, 1 px line (4.2:1); the prints of hero, summary band, footer and logo follow. 12 stories, 48 PDFs: strongest text 16.5:1 with graphics and 17.5:1 without (4.2.0: 2.6 to 2.7), dark ink 0 to 2 %, dark page against light page 0 px. **Demo start page**, 6 pages: 16.5 to 17.5:1, dark ink 1 to 3 % (4.2.0, page 1: 74 % with graphics) |
| 10 | `03804259` | Outline and the text in the ink of its tone: button (primary 6.3, on a tinted ground 5.9, danger 7.6, warning 6.8, info 6.4), badge 6.3 to 7.7, pagination and chip from 6.3. Avatar: dark initials in a ring, a member's ring in its colour. 33 stories with AC-11, 132 PDFs, dark against light 0 px. Disabled and loading buttons stay at 2.7 (exempt, as designed) |
| 11 | `03804259` | `print-color-adjust: exact` on icon tile, progress bar (track and value), Gantt (bar, progress, today), status dot of the avatar, dot of the badge: all on paper without graphics |
| 12 | `03804259`, `6c3dd58c` | `styles/print.spec.ts` (10 tests, 56 now) reads the print rules of all sheets in one place, not one spec per sheet; it also pins that no print rule is a rule of forced colours. `docs/colors.mdx` → *On paper*: what prints how, and how to keep a dark band |
| 13 | `03804259` | Print media emulated in Chromium 156, WebKit 27.2, Firefox 157: 214 elements, light and dark, 3,424 values equal. Six more differ by the rounding of one 10 % ground in WebKit (20,108,118 against 20,98,118). Safari's own print engine was not driven |
| 14 | `03804259` | `::selection` as in design §3.2, visible Chrome 159, WebKit, Firefox. Text on the selection and selection against its ground: field and textarea 9.7 and 8.2:1 (4.2.0: 1.3), paragraph and `.lc-theme-dark` 9.7 and 6.8, band 15.7 and 7.6, frame 15.7 and 13.0, code block 9.2. A light page keeps the reader's colour (13.3:1; Firefox its own blue) |
| 15 | `03804259` | `--lc-tap`, 10 % of the mark. Chromium with touch, 360 px, light and dark: button, link, clickable card, linked list row, menu item, sortable head, header, navigation, band and a card on a band all have the role of their part; `lc-bottom-nav` and `lc-provider-button` stay transparent. `ink` and `ink-2` on every tapped ground at least 4.5:1 for every brand in the spec. **No real Android device was available** |
| 16 | `6c3dd58c` | Swatch `tap` and *Selected text and a tap*, with the way to switch the tint off; `theme-modes`, `role-contrast` and `only-roles` know the role |

**What is left on white** (round 1, not repeated): a run over all 1,771 stories in print, without graphics, finds text below 4.5:1 only in the parts of WP2 and WP4 (calendar, initials in the list, gallery filter), in what the design leaves as it is (picked item of the assignment, skip link, disabled, provider button, tooltip) and on the docs page of the member palette.

## Round 2: the findings of `review-wp1.md`

PDFs of 37 stories, light and dark page, with and without graphics: dark against light 0 px (only the running clock of the streaming log differs).

| Finding | Commit | What, and what was measured |
|---|---|---|
| R-1-1 | `cef17e14` | Rule A. No grey block is left on the demo start page (6 pages, text 16.5 to 17.5:1, dark ink 1 to 3 %) or in the other prints. A pin compares its selectors with every one that declares the shadow |
| R-1-2 | `cb7c0984` | Rule B in 17 sheets, each with a row in `print.spec.ts` or its own test. Check, dot, switch, step, icon tile and timeline dot are on paper without graphics (`r2-form`, `r2-nav`, `r2-more`, `r2-rest`) |
| R-1-3 | `68ce1493` | Rules C and D. The bar of the slider ends at the thumb with and without graphics, in `dir="rtl"` from the right; the send button is an outline, also while hovered |
| R-1-4 | `73641bbb` | Rule E. Each face covers the ring of the one before, "+2" stands in a ring of its own, also in `dir="rtl"` |
| R-1-5 | `f5d1a447` | Rule F. Code in the samples of *Colors* 16.5:1 light and 12.8:1 dark, of *Surfaces* 17.5 and 10.1:1 (before: 1.05 to 1.11). Other text from 4.7:1; only the sample of the disabled ink has 3.35:1 (exempt) |
| R-1-6 | `9b4f4da4` | *On paper*: the shadow, the shapes and the send button. Changelog draft below |
| Boxes to tick (open point of round 2) | `fce93150` | `exact` in the mixin `parts.tick-box`, so `lc-markdown`, `lc-table` and `lc-select` have it too; the own print blocks of `lc-checkbox` and `lc-radio` (`cb7c0984`) said the same and are gone. Without graphics, before and after (`r2-tick-before-after`): a done task, two selected rows with the partly ticked head and two chosen options of an open multiple select were empty boxes, now they have their tick. Two checkbox stories print as before, pixel for pixel. Dark against light page 0 px |

## Deviations and changed assertions

- **Round 1, agreed:** the snippet for a dark band (design §3.1 is corrected), `.lc-band` in place of `.lc-band.lc-band`, and the current page of the pagination as an outline also while hovered.
- **Round 2, please agree:** (1) one line beyond rule D: `.lc-chat__send-btn--stop::after` gets `exact`, or the stop button is an empty box on paper. (2) Rule A also names `.lc-band--bright`, because `on-paper` declares the shadow there too. (3) In `lc-alert` the line stands in the rule of the tile itself, because `alert.dialog-hooks.spec.ts` expects that rule only once.
- **Rows moved in `print.spec.ts`:** `checkbox` and `radio` from the print blocks to the test "has it in the rule of the part itself", with `alert`, `markdown`, `table` and `select`; what they expect is the same (`exact`).
- **Assertions, round 2:** avatar on paper `background: 'none'` → `var(--lc-surface)` (R-1-4); "has every role of the light page again" excepts `--lc-shadow-float` (R-1-1).
- **Assertions, round 1:** `theme-modes.spec.ts`: one rule may ask `prefers-color-scheme` (selection on a page that follows the system), and there are several print rules, all of them last in the layer. `logo.component.spec.ts`: the dark file on a band or frame only in `@media screen`. `hero.aurora-edge.spec.ts`: `::before` 3 → 4 (the print rule that hides the grid). `testing/foundation-tokens.ts` reads the screen's values only.

## Gates

| Gate, on `9b4f4da4` unless named | Result |
|---|---|
| Lint with typecheck, `fce93150` | 0 errors, 165 warnings (as in 4.2.0) |
| Jest: every folder WP1 touched up to round 2, `src/styles`, `src/testing` | 179 suites, 3,848 tests, green |
| Jest on `fce93150`: the five users of the mixin, `src/styles`, `src/testing` | 84 suites, 2,285 tests, green |
| Production build, `check-entries.mjs`; Storybook; demo build with this library | ok; PASS 34 of 34; ok, frozen as above; ok. On `fce93150` only the Storybook was built again: ok |
| Compiled CSS without the print rules, `10afaf83` against `fce93150` | 126 of 126 sheets equal, so round 2 changes no component on the screen; rule F changes the docs pages only |
| Shots against 4.2.0. Round 1: 237 stories (`6c3dd58c`). Round 2: 76 of the 366 stories of the 19 components, 360 and 1280 px, light and dark | Round 1: 948 of 948 identical. Round 2: 280 of 304; the other 24 (6 stories of chat and log viewer) show the current time and differ only there |
| Full Jest, `test:tools`, axe, demo guard, consumer check | not run in round 2, left to the joined state (axe has not run over the stories in either round, as none changed; the axe specs in Jest are green. Round 1 ran it on the docs page *Colors*: new were two words of Storybook's own code highlighter, 4.4:1) |

## Shared files

- `styles/_foundation.scss`, `_roles.scss`, `_typography.scss`, `theme-modes.spec.ts`, `role-contrast.spec.ts`, `testing/foundation-tokens.ts`. `841618a5` is in WP2 as `19ea32b7`; joined after WP1 it falls away.
- **`git merge-tree` with WP2 `a073d80c`, WP3 `db59b60f`, WP4 `b455cbbb`: no hunk collides.** Files changed on both sides: WP2 `assignment`, `timeline`, `_typography.scss` and its spec (the shared commit); WP3 `color-picker`, `log-viewer`, `stepper`; WP4 `gallery`. The merge was only computed; the specs have not run on it.
- `docs/colors.mdx` → *On paper* already names WP2's pipeline, calendar and list initials and WP4's gallery filter. `docs/typography.mdx` → *Hyphenation* names stepper and file upload (WP3) and bottom bar and docked sidenav (WP4), as WP4 asked. Both are right only once all are joined.

## Changelog draft

**Added**
- **`--lc-tap`**, the tint that a phone lays over a link, a button or a row while it is tapped: 10 % of `--lc-mark` in place of the browser's light blue or grey, in both themes, on a band and in the frame. Text keeps at least 4.5:1 under it. A rule for `-webkit-tap-highlight-color` on the `:root` of your app can go. A part that shows the tap in its own way switches the tint off with `-webkit-tap-highlight-color: transparent`, as `lc-bottom-nav` does.

**Changed**
- **Bands and the frame print light.** `.lc-band`, `.lc-frame`, `lc-hero`, `lc-summary-band` and a dark `lc-footer` are white on paper, with dark text and a line around them, and `lc-logo` shows its file for light grounds. Before, a browser left the dark ground out and printed the light text on white (2.6:1); with background graphics, three quarters of a page could be dark. Now the main text has 16.5:1, none is below 4.5:1, and the sheet looks the same either way. To keep a dark band, see *Colors → On paper* in the docs.
- **Filled parts print as an outline**: `lc-button`, `lc-badge`, the current page of `lc-pagination`, `lc-chip variant="emphasis"` and the send button of `lc-chat` with the text in the colour of their tone (from 5.9:1), initials in `lc-avatar` dark in a ring. In `lc-avatar-group` each face covers the ring of the one before. White text used to stand on white paper.
- **Shapes that say something by their colour are always printed**, also when the reader leaves the background graphics out: `lc-checkbox`, `lc-radio`, `lc-switch`, `lc-slider`, `lc-stepper`, `lc-timeline`, `lc-progress-bar`, the boxes to tick in `lc-table`, `lc-select` and `lc-markdown`, `lc-icon-tile` and the icon tiles of `lc-card`, `lc-alert` and `lc-toast`, the bars and the line of today in `lc-gantt-chart`, the status of `lc-avatar` and the dot of `lc-badge`. A checked box used to print empty, and a switch not at all.
- **Shadows are left out on paper**; the line of the part stays. Some print systems drew a soft shadow as a solid grey block.

**Fixed**
- **Selected text on a dark ground** can be read: 9.7:1 in a dark field, where the reader's light colour lay under light text (1.3:1). It applies on a dark page, in `.lc-theme-dark`, on a band and in the frame. A light page and forced colours keep the reader's own colour, and a `::selection` of your app wins.

**Compatibility:** no API breaks. Screens look as in 4.2.0, apart from selected text on a dark ground and the tint of a tap.

## Open points

None. The four of round 1 and the one of round 2 are built.

## For the memory

- `sips` and PDFKit draw only page 1 of a PDF: print the pages one by one with `pageRanges`. A blurred shadow is a solid block there.
- Chromium prints white text in grey when it leaves the ground out, so measure 2.6:1, not 1:1.
- To prove that a print change leaves the screen alone, compare the compiled CSS without its print rules; it is quicker than shots and covers every sheet.
- A shot run of 237 stories hung after 192 of them; chunks of 15 with a time limit ran through. Chat and log viewer show the current time.
