# Build 092, part "compare": all stories of 4.0.0 against the joined state (AC-6)

- **Result, up to `09c6976d`:** every difference in the 1,563 stories has a named cause (§2). One fault of ours stood where no story shows it: the accordion and five fields had lost their least width and collapsed beside a text without a width. `lc-accordion` and `lc-select` are fixed in `b68885d4..8134e204` and passed the review (§4); the four text fields are fixed in `1bb69250..09c6976d` (R-T2, §5). The 28 entries that AC-6 lacked (§3) are in `spec.md`.
- **Compared:** 4.0.0 (`tmp/story-shots/092/baseline`) with the frozen Storybook `tmp/092/storybook-sidenav` (`3fd226e6`), shots in `tmp/story-shots/092/joined-1`; then what was joined later, up to `1e3cf970`: on `tmp/092/storybook-b4-r2` (`e85b5f34`), the 19 stories with a switch or a filter bar on a build of `1e3cf970` (R-T1), and the 84 of R-T2 on a build of `09c6976d`, which stays in `/private/tmp/claude-501/s/848252033318/scratchpad/wt/actions/dist/storybook/angular-ui-kit`. Taken with `--full`, as the baseline was (design.md l. 337); without it every long page would differ. Scripts and lists: `C` = `/private/tmp/claude-501/s/848252033318/scratchpad/cmp` (`causes.json` every story with its cause, `least-all.txt` the least widths, `beside.js` the check of §4).

## 1. Numbers

| What | Result |
|---|---|
| 1,563 stories × 360, 1280 px × light, dark | 6,252 shots: **5,618 identical, 634 different in 198 stories**, none missing, no error. **496 of the 634 have a named cause, in 136 stories** (§2), **138 show no change** |
| The 138 | 93 byte-identical once both versions were taken again · 25 only the time in the lines of `lc-log-viewer` and one chat · 16, each in a story of its own, at most 5 levels apart with every box, text and style equal · 4 `components-icon--all-icons`: the browser drops 35 to 45 % of its 5,094 requests in every take, also in 4.0.0; names, order, tile sizes and page height are equal, on `e85b5f34` too |
| Unstable ones | All 73 of `unstable.txt` and all 198 differing stories (214 together) a second time, alone, in both Storybooks, with a measure of every element (box, place, text, 56 computed styles, 62 in an SVG, `::before`, `::after`), read completely. 57 of the 73 differed by hash, 7 of them have a real change |
| Noisy, but not in `unstable.txt` | `chat--character-limit-de`, `drawer--tool-drawer-with-chat`, `modal--top-placement`, `combobox--focus-on-open-list-opens`, `select--panel-language`, `app-shell--aside-fill-with-chat-de`, `--content-page`, `--print`, `--reserved-right-column`, `bottom-nav--show-more`, `command-palette--default`, `--german` |
| Joined later, `3fd226e6..1e3cf970` | The 617 older stories with a changed component, nested ones too, against `joined-1`: 2,468 shots, 2,355 identical, 113 different in 49 stories. **55 have a cause** (§2, second table) · 24 only the time in log lines · 7 at most 5 levels at the level badges of the log · 27 one or two levels or a few pixels, equal in another take or equal to 4.0.0 |
| R-T2, `09c6976d` | The 83 older stories with one of the four text fields, nested ones too, and the drawer story against `joined-1`: 336 shots, 320 identical, 16 different: 4 the drawer story, 4 `filter-bar` as on `8134e204` (both §2) · 8 noise as above, `components-icon--all-icons` and four `command-palette` (at most 5 levels in 1 to 23 pixels). The 9 new ones with a field: 36 of 36 shots as on `1e3cf970` |
| Places the stories don't show | The outermost kit elements of all 1,563 stories (2,974 of 178 tags) at their least and natural width and in places of 200 to 900 px, with a mouse at 1280 px and with touch at 360 px: 38,662 places in both versions, 35,803 equal, every other one with a cause. New sideways overflow: only the toast at 200 % text in 200 or 260 px, 6 px (AC-32). No page is wider at 360 px with touch |
| The 279 new entries, 360 px | 139 stories, and 7 joined later: 146 of 146 without an error, a warning, a missing file, an empty canvas or sideways overflow · 140 docs pages (4.0.0 has them too): none failed, no error box, none of the 3,596 embedded stories empty. 137 scroll sideways through Storybook's own tables, as in 4.0.0 (85 of the 87 compared) |

## 2. Differences by cause

At both widths and in both themes unless a width is named. Shots count only what the cause explains.

| Criterion | Stories | Shots | What changed |
|---|---|---|---|
| AC-20 (K4-7) | 37 of 39 `navigation-header`, `navigation-sidenav--responsive-mobile` (its header), 11 of 14 `layout-footer` (`row`, `row-variants`, `row-large-text` only 1280) | 190 | Side edge: header 16 → 17 px at 360, 24 → 32 at 1280; footer 24 → 17 and 24 → 32. `footer--public-site` is 19.5 px lower at 360. In the six headers with `navItems` (`on-a-dark-band`, `one-row-at-1024-de`, `public-site`, `public-site-phone`, `public-site-with-short-labels`, `tab-order-on-two-rows`) the spacer takes one gap back at 1280, 14 px, so the links keep their room (AC-91, K4-19) |
| AC-59 (CC-5) | 8 `charts-progress-ring`, 7 `feedback-progress-bar`, `button--loading-keeps-focus`, `card--focus-clickable-card-after-close`, `summary-band--budget-de`, `--narrow-de`, `file-upload--file-states`, `-de` | 84 | A line of 1 px on the edge of the empty part. `progress-bar--area-colours-de`, dark: also a darker track |
| AC-24 (K4-6) | 11 `navigation-sidenav`: `area-rail-german`, `badge-accessible-name-german`, `brand-and-hooks`, `collapsed-with-groups`, `deep-tree`, `finance-destination`, `foldable-sections`, `item-size-sm`, `sidebar-first-layout`, `-collapsed`, `-prominent-brand`; placeholder: `item-size-sm`, `sections-groups-and-logo` | 44 | Items of a section: gap 4 → 0 px, text 14 → 15 px at 360; a group in a group 15 → 14 px. At 1280 the first two `sidebar-first` stories change only by AC-20 |
| AC-12 (K4-2) | all 9 `form-provider-button` | 36 | Corners 9999 → 12 px |
| AC-37 (DP-18) | 7 `data-display-table`: `compact`, `current-row-rtl-tree`, `pagination-sizes`, `sentence-head-de`, `sticky-first-column-sizes`, `touch-targets`, `tree-lazy-rows-de` | 28 | `size="sm"`: rows 42 → 34 px, head text 13 → 12 px |
| AC-94 (FI4-1) | 6 `components-description-list`: `total-row`, `total-with-value-lines-de`, `in-a-labelled-card`, `item-icons`, `term-lines`, `icon-with-a-label` | 24 | The total as in `lc-table`, its ground up to the card's edges |
| AC-81 (K4-14) | 8: `density--side-by-side`, `--part-of-a-page`, `--measures`, `card--page-card-large-text`, `--density-paddings-large-text`, `assignment--roomy-density`, `next-step-card--field-large-text`, `toolbar--density-cascade` | 16, only 360 | `roomy` on a phone: gaps 20 → 14 px, side of the page 22 → 17, cards 30 → 24 and 22 → 17 |
| AC-10 (K4-3) | `next-step-card--stacked-actions`, `--equal-answers-stacked`, `--secondary-disabled-de`, `--stacked-built-in-actions-de` | 16 | Buttons as wide as the line (150 → 242 px at 360, 186 → 354 at 1280) |
| AC-11 (K4-1), AC-13 (CC-15) | `card--equal-inline-footer`, `-de`, `-cases` | 12 | Corners 20 → 12 px, side padding of a button 8 → 2 px |
| AC-116 | `next-step-card--soft`, `--form-in-body` | 8 | The `fullWidth` button has a line of its own (`soft` at 1280: card 80.5 → 138.5 px) |
| AC-82 (K4-9) | `icon--inline-set`, `--icon-constants` | 8 | The three new constants among the tiles |
| AC-3 (b4) | `log-viewer--text-hierarchy`, `--app-registers-no-icons`, `--flex-parent`, `--large-buffer` | 8, only 360 | The toolbar was wider than the row; now it has two rows, 45 → 89 px. In `joined-1` three of them also show the jump button, gone since `61518eff` |
| R-B3-1 | `rating--half-stars`, `--with-count`, `--ten-stars` | 6, only 360 | Stars or value on a line of their own: 44 → 107.5, 43 → 59.5, 44 → 73 px |
| AC-55 (091-n5) | `rich-text-editor--with-label-de` | 4 | The error stands in the row of the counters, field 21 px lower in height |
| AC-67 | `table--bar-footer` | 4 | Bar of the total: track 3.8 px longer, zero line moved by 1.7 px |
| AC-28 (CC-6) | `drawer--header-end-de` | 4 | Two open drawers: the one with a backdrop lies on top and dims the other |
| AC-109 (FI4-10) · AC-32 (CC-7) | `app-shell--workspace-menu` · `--toasts-in-the-shell-large-text` | 2 · 2, only 360 | Bar 86 → 74 px · the × of the wrapped toast at the end of its line |

**After `joined-1`**, up to `09c6976d` (the rows of AC-3, here and in §3, are those of design-large-text.md):

| Cause | Stories | Shots | What changed |
|---|---|---|---|
| R-B4-4, `e85b5f34` | 6 `charts-gantt-chart`: `default`, `german`, `grouped`, `no-dependencies`, `simple`, `wide-timeline`; `card--parts-in-a-card`, which holds one | 28 | Rim of the bars at least 4.24 : 1 instead of 1.46 to 1.86; no box moves |
| AC-82, `3bed229e` | `icon--inline-set`, `--icon-constants` | 8 | Two more glyphs, `markdown` and `file-vector` |
| R-F2, `fe6f1e19` | `table--phone-de` | 4 | Every line of an entry starts on one edge |
| 091-n12, `8134e204` | `filter-bar--project-filters`, `--above-table` | 4, only 360 | The "…" of a cut placeholder has the colour of its text |
| AC-3 (row 7), `37b7e27c` | `app-shell--today-large-text` | 2, only 1280 | Initials of `lc-list` 47 → 30 px wide |
| R-B4-5, `61518eff` | `log-viewer--flex-parent`, `--large-buffer`, `--text-hierarchy` (360), `--keyboard-focus` | 9 | The log rests at its end, without the jump button; `keyboard-focus` is as in 4.0.0 again |
| R-T2, `09c6976d` | `drawer--header-end-de` | 4 | The story shows one drawer (§5). No field changes in a story |
| R-T1, `1e3cf970` | `filter-bar--default`, `--with-preset-values`, `--keyboard-focus` | 0 | On `e85b5f34` the switch broke into two rows at 360 px; now the shots are identical with 4.0.0 again. My measures confirm the least width of `lc-toggle-group fullWidth`: 217.6 → 46.3 (`f4d884d7`) → 217.6 px, with touch 225.2 → 47 → 225.2 |

**Only with touch** (360 px, measured, in no shot): 7 `notification-center`, 4 px higher (row 13): `default`, `with-priority`, `grouped-by-category`, `all-read`, `priority-on-unread-rows`, `keyboard-focus`, `touch-targets` · `filter-bar--with-preset-values`, `--above-table`, `--keyboard-focus`: an option is as wide as its words, 76 and 76 → 46 and 107 px, so "Active only" no longer runs over its option (R-T1) · `tree-view--file-types`, `--long-names`: the glyph is drawn inline in the same place (`3bed229e`).

## 3. For AC-6

Listed there and confirmed in the older stories: K4-1, K4-2, K4-3, K4-6, K4-7, K4-9, K4-14, CC-5, FI4-1, FI4-10, AC-116. Listed, but shown by no older story at 360 or 1280 px, so only their new stories and specs prove them: K4-4, K4-10, K4-15, CC-13, 091-n1, 091-n2, DP-16, DP-17, FI4-9 (only at 320 px, `pipeline--months-de-compact`), AC-115. **Missing there, 28 entries** (in `spec.md` since 06:44, with the corrections below):

| Entry | Criterion | Wording | Older stories that show it |
|---|---|---|---|
| DP-18 | AC-37 | `lc-table size="sm"`: rows 34 px instead of 42 (roomy 48 instead of 56, touch 44 instead of 48), head text 12 px | the seven tables of §2 |
| CC-15 | AC-13 | Side padding of an `equal-inline` button down to 2 px | `card--equal-inline-footer`, `-de`, `-cases` |
| CC-6 | AC-28 | Dialogs, drawers with a backdrop and toasts stand in the top layer | none since `09c6976d` (`drawer--header-end-de` had two drawers); one open drawer differs by at most 5 levels at edges |
| CC-7 | AC-32 | × and action of a wrapped toast, from 125 % text | `app-shell--toasts-in-the-shell-large-text`, 360 px |
| 091-n5 | AC-55 | Error line of a bound form 18 px high instead of 16.8; 4 px below the slider and the colour picker instead of 10 and 12; in the editor beside the counters | `rich-text-editor--with-label-de` |
| 091-n12 | AC-57 | `lc-combobox`, `lc-search-input`, `lc-tag-input`, `lc-color-picker` and `lc-select` give way in a column of plain `1fr` and beside a text without a width, where the first four keep `min(8rem, 37vw)` and the select the first 3.5rem of its choice; a long chip in the combobox wraps; a cut choice of `lc-select` ends in "…" in its own colour | `filter-bar--project-filters`, `--above-table`, 360 px |
| R-B3-1, R-X1 | reviews b3, fixes | `lc-rating`: the value, and if needed the label, on a line of its own where they don't fit. Beside other content they stay together, but a visible label may go above its stars | `half-stars`, `with-count`, `ten-stars` at 320 and 360 px, `default`, `large`, `required` at 320 |
| R-F2 | review frame | List on phones: every line of an entry on one edge, the small print starts at 33 px instead of 55 | `table--phone-de`, every width |
| R-B4-4 | review b4 | `lc-gantt-chart`: the rim of a bar has at least 3 : 1, 2 px under the pointer; no bar changes its size | the seven stories of §2 |
| K4-19 | AC-91 | A header with `navItems` has 2 px less room in `compact`, as much as before in `roomy`, and 14 px (roomy 20) more in `lc-app-shell` | the six headers of §2, 1280 px |
| R-S2, R-S7 | AC-27 | `lc-app-shell`: a short page beside a side navigation taller than the window is as high as the window | `app-shell--today-large-text`, 1024 px |
| – | AC-3 (row 7) | `lc-list`: initials are 0.42 of their circle at enlarged text | `app-shell--today-large-text`, 1280 px |
| – | AC-3 (row 13) | `lc-notification-center`: filters in two rows stand 6 px apart with touch | the seven stories of §2, 4 px higher |
| – | AC-3 | `lc-log-viewer`: a toolbar wider than its row wraps | the four stories of §2, 360 px |
| – | AC-67 | `lc-table` with `bar.footer`: the bar of the total stands under those of the lines | `table--bar-footer` |
| K4-13 | AC-80 | Figures of `lc-summary-band` stand one below the other from 150 % text at 360 px or in a band up to 260 px | none |
| K4-12 | AC-76, 77 | Placeholder: foldable heading, collapsed rail with groups and rows at larger text as in the sidenav | none |
| 090-n4 | AC-58, 64 | Panel of the date range 8 px clear of the window · bar chart: overlapping values left out in steps, at every text size | none |
| 090-n2 | AC-63 | Bar chart: the last name ends inside the chart | none |
| 091-n6 | AC-38 | RTL: badge of `lc-bottom-nav`, side of the notch in `lc-app-shell` | none |
| R-A2, R-F1, R-F3 | AC-36 | A table wider than its place in a grid, a flex row or a shrinking box scrolls in its own area | none |
| R-B1-3 | AC-3 | Answers of `lc-confirm-dialog` wrap at enlarged text | none |
| R-T1 | AC-3 (row 1) | `lc-toggle-group fullWidth`: options whose labels don't fit beside each other take rows, at every text size; with touch an option is at least as wide as its words | only with touch, the three `filter-bar` of §2 |
| – | AC-3 (row 4) | Legend of a chart: a long name wraps, a value without room beside it stands below it, at every text size | none |
| – | AC-3, 62 | At enlarged text: rows of the gantt chart and the log viewer, names, values and size of the other charts, calendar, editor toolbar, notification head, checkbox, radio, list, drawer of the side navigation; the charts follow a text size that changes | none |
| – | AC-34, 53, 66 | In a state: focus ring of `focusRow()` after a click · list of a filled slot in `lc-assignment` · name of the month in a scrolled gantt chart · a log at its end stays there when its size changes (R-B4-6) | none |
| – | AC-55 | `lc-slider` in forced colours: track 4 px high below 1024 px | none |
| – | AC-41 | A stacked description list that already set `separator` gets its lines; a word longer than its line breaks | none |

**To correct there:** K4-9 is five glyphs, not three (`markdown` and `file-vector`, too) · AC-115 reaches to about 340 px, not 300 · DP-16: the body of the accordion no longer counts for its least width (§4) · FI4-9: a label may take one more line (`pipeline--long-labels-de` at 340 px, 99 → 120 px) · K4-10 also counts for the card's own `icon` and for icons in other components · K4-15 also for pressed `outline` and `ghost` buttons with a `tone`, `secondary` while hovered or pressed, and a toggle that is on while hovered · 091-n2: a card that shrinks to its content can get narrower · CC-5 is every bar and ring, also in `lc-summary-band`, `lc-file-upload` and a button that loads · "named in *Changed*" → "in *Changed* or *Fixed*".

## 4. Unexplained

No difference in a story. A fault that no story shows, new since 4.0.0, came up in the other places: **`lc-accordion` and `lc-select` collapsed beside a text without a width**, in a flex row, a `1fr auto` grid or a table cell. `5cdef11f` (AC-50) and `73726fb6` (AC-57) had made 0 px their least width. Fixed in `22c83135` and `8134e204`, on `feat/4.1-part-compare`, joined.

| In a flex row, at 1280 / 360 px (`beside.js`) | 4.0.0 | `3fd226e6` | `e85b5f34` |
|---|---|---|---|
| `form-select--filled-states`, the first | 112.9 / 133.1 | 34.9 / 40.3, its frame sticks out 45 / 60 px | 98 / 98 |
| `form-select--with-label` | 162.4 / 178.5 | 103.1 / 55.1, sticks out 18 / 82 px | 113.1 / 116.5 |
| `components-accordion--settings-panel`, the first | 152.3 / 157.5 | 79.4 / 55.1, sticks out 45 / 74 px, title one letter a line | 152.3 / 157.5 |

- **The rule.** Accordion: only its body stands in the `minmax(0, 1fr)` column, so its title counts again. Select: a hidden copy of the choice keeps room for its first `min(3.5rem, 22vw)`. No fixed floor, because that also widens short choices and titles; 56 of 56 natural widths equal 4.0.0. Two specs pinned the rules at fault and changed with them: `accordion.animated.spec.ts` (column on the host) and `field-spacing.spec.ts` (box of the select, also in the assignment). New test: the hidden copy follows the shown choice. **Checked** in 15 layouts, 5 views and 4 stories in Chromium, Firefox and WebKit (900 cases): none is worse than 4.0.0 except, as before the fix, the accordion's checkbox rows in a place of 72 px (52 and 57 px outside instead of 20 to 31) and 1 px in WebKit at 360 px. AC-50, AC-57 and 456 slots of `lc-assignment` hold, LTR and RTL. Gates on `8134e204`: 84 suites, 2,135 tests, lint without errors, library and Storybook built.
- **Not seen by this run:** other widths than 360 and 1280 px in shots, enlarged text and RTL unless a story sets them, open and hovered states without a `play`, other engines except in this section and in §5. After `1e3cf970` only `21134db6` (the switch with touch; `build-large-text.md` compared its 39 stories) and `09c6976d` change the library, so §2 is complete for `09c6976d`; `--full --compare=tmp/story-shots/092/joined-1` prints its second table and the noise of §1.

## 5. The designer's answers (`review-large-text.md`, *The fields*)

| | Question | Answer, and what was done |
|---|---|---|
| 1 | The fix in §4: is `min(3.5rem, 22vw)` right, and may an accordion get as narrow as its title? | Pass, both stay |
| 2 | The other four fields of AC-57 gave way there, too: least width 48 to 153 px, in 4.0.0 150 to 261 | **R-T2, must-fix, built:** a line without height, `min(8rem, 37vw)` long (mixin `least-width`), in `lc-search-input`, `lc-tag-input`, `lc-combobox` and `lc-color-picker`. `lc-input`, `lc-datepicker` and `lc-filter-bar` are in the queue |
| 3 | Two open drawers in `drawer--header-end-de`, one dims the other | One drawer, built in the same commit |
| 4 | `--lc-card-padding-lg` on a wrapper no longer moves the sides of header and footer from 1024 px | Sentence in `changelog-draft.md`, *Compatibility* |

- **R-T2 measured** (`C/beside.mjs`; 4.0.0 → `1e3cf970` → `09c6976d`), beside a text that may grow and in a grid `auto 1fr`, 600 px with a mouse / 328 px with touch: combobox `sizes` 150 / 201 → 98 / 106 → **128**, `multiple` 186 / 214 → 112 / 119 → **128**, tag input 178 / 205 → 92 / 99 → **128**, search input 195 / 220 → 50 / 54 → **128**, colour picker with its card of 36 px 258 → 84 → **164**. In a table of 328 px the page is 9 px wider than the window (colour picker 45), in 4.0.0 82 to 101 (139).
- **Nothing else moves** (`C/fields.mjs`, against `1e3cf970`): 400 fields in 265 views of their 53 stories in Chromium (1280 px mouse, 360 and 320 px touch, text at 100 and 200 %), 160 in 106 views each in WebKit and Firefox. Natural widths, given widths of 100 to 296 px, heights, places of labels and messages, and what lies under a tap at the lower edge are equal.
- **One step away from the rule of the review:** `lc-color-picker` has the line only with its field (`:has(> .color-picker__field)`). The palette alone (`[showInput]="false"`) is 24 to 114 px wide with the wheel and up to three colours, as in 4.0.0; the line would have made it 128.
- **Gates on `09c6976d`:** 69 suites, 1,849 tests (the four fields, the parts that hold one, drawer, toggle group, `src/styles`, root of `src/lib`), 4 of them new in `field-spacing.spec.ts`, no assertion changed; lint without errors; library and Storybook built. `changelog-draft.md` has the sentences of the review, the *Visual baselines* and R-J2; `neutral-content.spec` 39 of 39.
