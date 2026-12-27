# Build 092, part fixes: rating, file upload, combobox, drag copy, empty state

- **Joined** on 2026-12-27, 00:53, as `f1409f38..59edd79b` (4 commits, 28 files, +736/−113): `fecccc16` (R-B3-1 to R-B3-4) → `16e65f2e` (R-A1) → `a6344e77` (AC-96, 97) → `59edd79b` (docs: the placeholder). Branch `feat/4.1-part-fixes`.
- **Storybook for the review:** `/private/tmp/claude-501/s/848252033318/scratchpad/fields-dev/storybook-59edd79b`, the joined state with 1,692 stories. The measurements were made on `storybook-058d224d` beside it, the state before the rebase; the code of the five components is the same in both (*Join*).
- Scripts are in `fields-dev/m/x/` (start: `SB_DIR=<Storybook folder> node <script>`), their output in `m/x/out/`, shots in `fields-dev/shots/fixes-*`.
- CHANGELOG.md, the version and the READMEs are unchanged; the entries are at the end of this file.

The five findings are fixed by the rules of the two reviews, and both criteria are built as designed. No API break, no new dependency.

## What was built

Paths below `libs/angular-ui-kit/src/`.

| Point | Built | Covered by |
|---|---|---|
| R-B3-1 `lc-rating` | The template, the class `rating--many` and the style block of the review, word for word. The block for enlarged text is gone, in the media query also `max-inline-size` and `min-inline-size` of the stars, which the new rules cover. *Ten Stars* and the comment name 32.8 and 28.8 px | `lib/rating/rating.narrow.spec` (5 tests) · new story `form-rating--in-a-narrow-column` |
| R-B3-2 `lc-file-upload` | The messages are set after `filesSelect`; JSDoc of `reset()` has the sentence of the review. Replaces point 4 under *For the designer* in `build-b3.md` | `file-upload.own-list.spec` (1) |
| R-B3-3 `lc-file-upload` | A focus on the × of the removed row goes to the next ×, else the one before, else the zone. A click that left the focus elsewhere takes none | `file-upload.remove-target.spec` (1) |
| R-B3-4 `lc-combobox` | `removeAriaLabel`, default `Remove chip`, `{label}` is the choice; argType, row and placeholder in `docs/internationalization.mdx` | `i18n-labels.spec` (1) · `form-combobox--open-on-focus-off-de` |
| R-A1 `lc-assignment` | `showGhost()` raises the copy with `raiseToTopLayer`, under the dialogs' conditions, which are now one function for both (`usesTopLayer()` in `internal/overlay`). The four declarations of the review undo the browser's popover styles | `assignment.top-layer.spec` (6) · new story `form-assignment--in-a-dialog`, which holds an item over the first field |
| AC-96, 97 `lc-empty-state` | `align`, type `EmptyStateAlign`, class `empty-state--start`, the design's style block word for word; no `:host` rule, no container. Demo: *Visits*, card *Next visits*, coverage row with `visits` | `empty-state.align.spec` (7) · new story `feedback-empty-state--align-start` |

## Measured

Chromium, "200 %" is the text size.

**`lc-rating` against 4.0.0**, the reviewer's `rating.mjs`, ten stories × 320, 360, 1024, 1280 px × 100, 200 %. 71 of 80 lines are equal; the nine others are all at 320 or 360 px and 100 %:

| Story | 320 px, 4.0.0 → now | 360 px, 4.0.0 → now |
|---|---|---|
| `default`, `large`, `required` | stars 42.2, 40.8, 39.3 px → 44; the label stands above, height 44 → 71.5 | equal |
| `half-stars` | five stars in 23.9 px, under the value → 220 px; height 44 → 103.5 | in 63.9 px → 220 px; height 44 → 103.5 |
| `with-count` | page 350 px → 320; height 39 → 55.5 | height 39 → 55.5 |
| `ten-stars` | stars 25 px → 28.8; height 44 → 73 | 29 px → 32.8; height 44 → 73 |

- All 12 stories (with the new one and `with-help-and-error`) at 320, 360 (100, 200 %, LTR, RTL), 768, 1024, 1280 px: 154 ratings, no star on a value or a label, page = window. Five stars for input keep 44 px everywhere below 1024 px, ten have at least 25.6 px.
- Seven ratings in seven narrow places (`1fr`, `auto`, flex, beside a text, 254 and 240 px …), 392 cases: 342 right, in 4.0.0 132. The other 50 are places narrower than the smallest row of stars (the review's known limit): none was right in 4.0.0, none is further past its place now, and no star stands on a value (4.0.0: 4 cases).

**`lc-empty-state align="start"`**, the new story in EN and DE:

| Window | Own width | Icon | Icon to the card's title | Gaps |
|---|---|---|---|---|
| 320, 360 px, also 200 % and RTL | 252, 292 (220, 260) | above | 0 px | icon to text 14, title to message 4 (8 at 200 %), text to button 14 |
| 1024 px | 453 | above | 0 px | the same |
| 1280 px, also RTL; at 200 % | 581; 1180 | beside | 0 px | the same |

- The switch: 478 to 482 px in steps of 1/64 px, 257 of 257 with exactly one placement; above up to 479.98 px, beside from 480 px, the same in RTL; at 200 % 959.98 and 960 px.
- `size` × `messageSize` × `iconTone`, all 12, at 360 and 1280 px: 0 px to the card's title. Card at 360 px 258.3 px high (centred by the design 302, 350, 417).
- Parts left out (title or message alone, with and without an action, no icon) at 360 and 1280 px, 200 %, RTL: 0 px to the edge, nothing cut. A text alone that isn't taller than the icon stands on its middle (0 px); a taller one (the German message at 1280 px and 200 %, 84 px) begins with the icon.
- AC-96: the default in eight kinds of place (block, flex row, grid `auto`, `fit-content`, stretched cell, `inline-flex`), 360 and 1280 px, 100 and 200 %: every box as in 4.0.0. `start` is as wide as the centred form in each. All eleven older stories have the hash of 4.0.0.

**The rest:**

| Point | Measured |
|---|---|
| R-B3-2 | With `reset()` put into the handler of `reset-and-own-list`: "Costs.xlsx: This file type is not accepted." stays, and the page's list has the other file |
| R-B3-3 | `file-states`, 360 px, Enter and Space: next row, at the last row the one before, after the last file the zone |
| R-B3-4 | „4711 Gartenpflege entfernen“ in the German story; "Remove chip" in `--multiple` |
| R-A1 | On top at 3 of 3 points on the page and in the dialog, at 360, 1024 and 1280 px, LTR and RTL, light and dark. In the dialog the same computed styles as on the page (at 360 px 1 px of width, from the narrower row). Escape takes the copy away, the dialog stays. `form-assignment--dragging` is identical to the build before |

**WebKit and Firefox:** the rating (56 at 320 and 360 px, 100 and 200 %, LTR), the switch, the 12 combinations and the parts left out have the same boxes as in Chromium (WebKit 0.00, Firefox up to 0.1 px); the drag copy is on top at 3 of 3 points in both, and Escape does the same. Upload and combobox were checked in Chromium only. In a Firefox that has just started, a drag story can show a copy of 176 × 48 px instead of 164 × 44: `play` grabs the item before Storybook has applied its theme, and the copy takes the item's size of that moment. A grab by hand gives 164 × 44.

## Gates

| Gate | Commit | Result |
|---|---|---|
| Specs of the part, `modal`, `drawer`, `toast`, `internal/overlay`, all of `src/styles`, texts, touch targets, neutral content | `59edd79b` | 78 suites, 1,793 tests, all passed |
| Lint, with the type check of the specs | `59edd79b` | exit 0, 0 errors, 162 warnings, as many as before |
| Production build | `59edd79b` | exit 0 |
| Demo: types and templates against that build | `59edd79b` | exit 0 |
| Storybook | `59edd79b` | exit 0, 1,692 stories, none gone |
| New stories and `form-combobox--open-on-focus-off-de`, axe | `59edd79b` | 4 stories × 320, 360, 1024, 1280 px × light, dark: 32 shots, 0 violations. The new ones in forced colours on `058d224d` (12 shots) |
| Older stories: 83 of the five components and 4 that embed them | `058d224d` | 348 shots (360, 1280 px, light, dark). **Against the build before this part:** 331 identical, 6 changed on purpose, 11 differ by one colour level. **Against 4.0.0:** 285 identical, 31 differ (*Stories*), 32 belong to stories that are new since then |

**Open until the joined state of the version:** the full Jest run, `test:tools`, the demo build with its guard, the consumer check, all stories against the baseline. `tools/compat` needs no change: no expected HTML names the markup changed here.

## Stories

- **New:** `form-rating--in-a-narrow-column`, `form-assignment--in-a-dialog`, `feedback-empty-state--align-start`.
- **Changed against 4.0.0 (6 shots, both themes at 360 px):** `form-rating--half-stars`, `--with-count`, `--ten-stars`. At 320 px, which the baseline doesn't have, also `--default`, `--large` and `--required`.
- **For AC-6** (doesn't name `lc-rating` yet): "`lc-rating`: at 320 and 360 px `half-stars`, `with-count`, `ten-stars`, at 320 px also `default`, `large`, `required`: the value or the label goes to a line of its own". The other points of this part change no story of 4.0.0.
- **Not from this part:** `form-assignment--roomy-density` at 360 px (2 shots) changed with AC-81. 22 light shots of 14 `form-assignment` stories (11 to 240 pixels) and `form-combobox--focus-on-open-list-opens` (360 dark) differ from the baseline by one colour level, as in part b3.

## Deviations from the design

None.

## For the designer

1. **Demo**, page *Visits* with the project *Rotkessel terrace*: nobody has seen the card in a browser yet, only its types and templates are checked. Please look at it on the demo build of the version.
2. **Below 1024 px a rating with a label is two or three lines high** where it was one with squeezed stars, for example `default` at 320 px (71.5 px instead of 44). That is what the rule of the review does; a form on a phone gets longer by up to 60 px per rating.

## Changed assertions

`styles/density.large-text.spec.ts`: the list and the count in the title (twelve components instead of thirteen), because `lc-rating` needs no rule for enlarged text any more (R-B3-1). Everything else is new: 21 tests.

## Shared files

| File | Changed here | With |
|---|---|---|
| `styles/density.large-text.spec.ts` | the row of the rating and the count | frame, charts |
| `docs/internationalization.mdx`, `lib/i18n-labels.spec.ts` | the row of `lc-combobox`, `{label}`, one test | charts, sidenav |
| `lib/internal/overlay/top-layer.service.ts` | the condition is a function of its own, `usesTopLayer()`; same behaviour | Part A |
| `lib/combobox/combobox.stories.ts` | argType, text in the German story | actions |
| `apps/demo`: `i18n/{en,de}.ts`, `coverage.ts`, `visits-page.{html,ts}` | `nextNone`, `nextNoneText`, the empty state | frame, charts |

## Join

| Before the rebase | As joined |
|---|---|
| `28cadd76` | `fecccc16` |
| `03659916` | `16e65f2e` |
| `b7683f96` | `a6344e77` |
| `058d224d` | `59edd79b` |

- One conflict, `styles/density.large-text.spec.ts`: the version of the feature branch without the row of the rating. The sentence on the count in the message of the first commit was corrected with it.
- By `git range-diff` nothing else of the four commits changed. Between `058d224d` and `59edd79b` the five components differ only in the combobox's specs and one story of it (part actions).
- The 24 shots of the new stories: 21 identical to those before the rebase, 3 of `in-a-dialog` differ by 14 to 42 pixels of one colour level. The German combobox story is identical to the build before this part (8 of 8).
- Because part actions changed `lc-modal`, the drag copy was measured again on `59edd79b`: the same output, on top in 16 of 16 views, and Escape takes only the copy in 8 of 8.

## For the backlog

| | Finding |
|---|---|
| 1 | R-B3-5: `lc-assignment` reserves `--_icons: 4.75rem` for × and arrow, 152 px at 200 % text, so 87 px stay for the text at 360 px. Reserve in px |
| 2 | `lc-rating` in a place narrower than its stars still stands past the edge, as in 4.0.0: five stars need 220 px, ten 240, ten read-only ones 256 px at 200 % text |
| 3 | A text from the user goes into a label with `replace('{name}', text)`, which reads `$&` and `$$` in it as patterns: "Offer $& 2026.pdf" becomes "Offer {name} 2026.pdf". In `lc-file-upload` (`withName`, `rejectionText`), `lc-stepper` (`{label}`) and `lc-command-palette` (`{query}`). Fill with a function, as in `lc-menu` and now `lc-combobox` |

## Changelog entries

### Added

- **`lc-empty-state`, at the start edge of a card:** `align="start"` puts icon, title, message and action at the start edge, in line with the card's title, for a card that stands beside fuller ones. From 480 px of the component's own width the icon stands beside the text, below that above it. The component then has no padding of its own above and below, and the title is as large as the text (`size="lg"` and `messageSize="md"` keep 20 px). In a row that shrinks to its content the icon stays above; `flex: 1` or a `1fr` column gives it the room.
- **`lc-combobox`, the × of a chosen chip:** with `multiple`, `removeAriaLabel` names each button after its choice: `Remove {label}`, German „{label} entfernen“. The default stays `Remove chip`.
- To the entry on `reset()` of `lc-file-upload` (`build-b3.md`) add: "Called in the handler of `filesSelect`, it keeps the messages of that selection."

### Changed

- **`lc-rating` with ten stars and `showValue` on a phone:** the stars share the whole row, 32.8 px each on a 360 px page instead of 29 and 28.8 px at 320 px instead of 25. The value stands below them.

### Fixed

- **`lc-rating` with `showValue` in a narrow column:** the value, and if needed the label, takes a line of its own where the parts don't fit beside each other, and a long value or count wraps. Before, the value stood on the last stars (large stars with a label at 360 px), the page got wider than the window (with a count at 320 px), or five stars shrank from 44 to 39 px. Where everything fits in one line, nothing changes.
- **`lc-file-upload`, removing a file by keyboard:** the focus goes to the × of the next file, else of the one before, else to the upload zone. Before, it fell to the page and nothing was marked.

### Compatibility

- For tests that read the DOM: in `lc-rating` stars and value stand in a box of their own, `.rating__field`, after the label.

R-A1 has no entry: the fault was never released. The entry on the top layer (`build-a.md`) may name the copy of a dragged `lc-assignment` item beside dialogs, drawers and toasts.
