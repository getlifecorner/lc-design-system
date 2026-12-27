# Build 092, part b3: fields, file upload, accordion, assignment, note and chip

- **Branch:** `feat/4.1-part-fields`, from `ee836bfa` (Part A), in `/private/tmp/claude-501/s/848252033318/scratchpad/wt/fields`
- **Commits:** `ad3329da` (AC-55) → `35f6bcc1` (47, 48) → `67baeb64` (46, 49, 50, 51) → `00898db0` (53, 54) → `0a88c547` (56, 57, 58) → `daa86102` (89, 90) → `30eb755f` (the same change as `9b41caca`) → `add3d3ac` (57, 55) → `7ba49166` (slider in forced colours)
- **Storybook for the review:** `/private/tmp/claude-501/s/848252033318/scratchpad/fields-dev/storybook-7ba49166`, a copy that a later rebase doesn't touch. From the main tree: `SB_DIR=<that folder> node tmp/092/shots.mjs --stories=… --out=…`
- **Joined** on 2026-12-26 at 22:27: `c76b37b0..073502eb`, 8 commits on `feat/4.1-cards-table-dialog-fields`. The hashes in every section but *Join* are from before the rebase. CHANGELOG.md, the version and the READMEs are unchanged; the entries are at the end of this file.

All 14 criteria are built. No API break, no new dependency.

## Files changed

98 files, +2,493/−203. Below `libs/angular-ui-kit/src/`, each with its specs and stories.

| Files | Change |
|---|---|
| `lib/internal/forms` | AC-55: `shownFieldError` takes the page's `error`, which wins and shows at once; new `lc-field-help` beside `lc-field-error` |
| `lib/date-range-picker`, `tag-input`, `slider`, `rating`, `color-picker` | AC-55: `helperText`, `error` |
| `lib/rich-text-editor`, `lib/switch` | AC-55: `error` |
| `lib/file-upload` | AC-47, 48: `reset()`, `showList`, `acceptedText`, `maxSizeText`, three CSS hooks |
| `lib/accordion` | AC-50, 51: the host is a grid with one column of `minmax(0, 1fr)`; `animated` on item and group |
| `lib/radio`, `lib/checkbox`, `lib/spinner` | AC-46: `legendMuted` · AC-49: `decorative` |
| `lib/assignment`, `docs/internationalization.mdx` | AC-53, 54: a list per slot, `labels.missing`, `true` in `invalidSlots`, targets that wrap |
| `lib/datepicker` | AC-56 |
| `lib/combobox`, `search-input`, `select`, `tag-input`, `color-picker` | AC-57: no width of their own; the chips of `lc-combobox` wrap |
| `lib/date-range-picker` | AC-58: the panel hangs on a box of its own, as in `lc-datepicker` |
| `lib/note`, `lib/chip` | AC-89: `slot="start"` · AC-90: `--lc-chip-radius` |
| `tools/compat/check-angular-majors.mjs` | l. 548: the note's new DOM |
| `apps/demo` | import page: `true` for missing slots, `labels.missing` in German; project overview: icon tile in the note |

## Acceptance criteria

Measured on the Storybook build in Chromium, with emulated forced colours; no screen reader was used.

| AC | Covered by | Measured |
|---|---|---|
| 46 | specs of both groups; `muted-legend` × 3 | `<legend>` in its `<fieldset>`, weight 400, `--lc-ink-3`, 13 px, both themes |
| 47 | `file-upload.own-list.spec` (13) | after `reset()` the same file can be chosen again; no output; the focus goes to the zone; default texts unchanged |
| 48 | the same spec; `zone-look` | ground `--lc-surface`, line `--lc-mark`, weight 600 on the page and in a card, both themes; without the hooks `--lc-field`, `--lc-field-line`, 500 |
| 49 | `spinner.component.spec` | no `role`, no `aria-live`, `aria-hidden="true"` |
| 50 | `accordion.animated.spec`; `long-line` | 320, 360, 1280 px × 100, 200 % × LTR, RTL: no accordion wider than its column, page = window. In 4.0.0 up to 1,174 px at 360 |
| 51 | the same spec; `opens-at-once` × 2 | body and icon 0 s, one step; without the input 0.15 s, ten steps |
| 53 | `assignment.component.spec` (6 new with AC-54) | by key and tap: the list holds the free items and the slot's own (filled 5, empty 4; German 8 and 7); Escape gives the focus back; `true` shows the short text until the slot is filled |
| 54 | `long-targets-de` and seven more stories | 360, 1280 px × 100, 200 %, also with an item picked: no cut text, no ellipsis; row heights as in 4.0.0 |
| 55 | `field-contract.spec` (seven fields more), `field-error.spec`, `field-spacing.spec` | nine stories at 360 px, 200 %, 1280 px and in RTL: line 4 px (8 at 200 %) below the field, 12/18 px, at its start edge; `role="alert"` on errors only; tied with `aria-describedby`. Slider: 4 px below the thumb |
| 56 | `datepicker.typed-marks.spec` (26) | `10/11/2026` is 11 October in English, `10.11.2026` 10 November in German, whichever mark is typed; 31 February stays invalid |
| 57 | `in-a-narrow-column` (six fields) | every field = its column: 296 px (360 at 200 %), 256 (320 at 200 %), 160 (fixed column); page = window |
| 58 | `date-range-picker.component.spec`; `at-the-window-edge-rtl` | 28 positions at 320 and 360 px, LTR and RTL: at least 8 px to both edges, 4 px to the field; at 320 px RTL 8 and 8. The older panels stand where they stood in 24 of 24 views |
| 89 | `note.component.spec` (5 new), `projected-hyphens.spec` | text at 320/360 px: beside an image 186/218, a tile 204/236, an avatar 202/234; at 200 % 110/150, 128/168, 86/126; no box without a picture |
| 90 | `chip.variants.spec`, `chip.wrap.spec` | 12 px at `sm`, `md`, `lg`, wrapped, on the action's ring and in `lc-combobox`; without the hook as in 4.0.0; the text never stands closer to the outline |

## Gates

| Gate | Commit | Result |
|---|---|---|
| Specs of all changed folders, `src/styles`, texts, touch targets | `7ba49166` | 123 suites, 2,920 tests passed |
| Lint | `7ba49166` | **exit 1:** 7 errors, 162 warnings, none on a new line. The errors stand in three specs of Part A (`drawer.top-layer`, `modal.top-layer`, `radio-group.controlled`); `d652e88b` on the feature branch fixes them |
| Library, production | `7ba49166` | exit 0 |
| Storybook | `7ba49166` | exit 0; 1,608 stories, none of 4.0.0 gone, 45 new (29 here, 16 of Part A) |
| New stories, axe | `7ba49166` | 29 stories × 320, 360, 1024, 1280 px × light, dark: 232 shots, 0 violations |
| New stories, what axe leaves undecided | `7ba49166` | measured at 360 px: all 138 references by id (ARIA, `for`) point to an element on the page; 844 visible texts in both themes, the lowest 5.41:1. The × of a tag has 3.33:1 and needs 3:1 as a mark; unchanged since 4.0.0 |
| New stories, page width | `7ba49166` | the same widths at 100 and 200 % text: 232 views, no page wider than its window |
| Forced colours, axe | `add3d3ac`, `7ba49166` | 78 and 40 shots: all new stories, and all of the slider; 0 violations |
| Older stories against `baseline` | `add3d3ac` | 317 stories, 1,268 shots: 1,236 identical, 32 differ (next section). Slider, combobox and rating again on `7ba49166`: 151 of 152 identical, one with noise |
| Demo, types and templates only | `add3d3ac` | `ngc` against the built library: exit 0 |
| `npm run test:tools` | tools as in `daa86102` | 106 of 108. The other two are the files in `tools/infra/test`: this copy has no `tools/infra/node_modules` |

`add3d3ac` and `7ba49166` differ in the slider's rule for forced colours, one test and two new stories, so the other results hold. Shots: `/private/tmp/claude-501/s/848252033318/scratchpad/fields-dev/shots/`.

**Open until the joined state:** the full Jest run, `test:tools`, the demo build with its guard, the consumer check on Angular 22.0 and the newest 22, all stories against the baseline.

## Stories that change against 4.0.0

| Story | Shots | Reason |
|---|---|---|
| `editors-rich-text-editor--with-label-de` | 4 | AC-55: the form's message stands in the footer row, 18 px high, not in a line below it |
| `form-date-range-picker--labels-de` | 2 | AC-58: 2 pixels at the corner of the selected day, at most 5 levels; no box moved |
| `data-display-table--pagination-sizes`, `navigation-command-palette--default`, `--german` | 7 | Part A |
| `form-assignment` (10 stories), `form-select` (2), `form-combobox` (1) | 18 | noise of one colour level |
| `feedback-notification-center--in-drawer` | 1 | listed in `unstable.txt` |

Not visible in any older story: the error of a bound form in the other fields of AC-55, the list of a slot (53), a long chip in `lc-combobox` (57).

## Deviations from the design

1. **`lc-assignment` (AC-57):** the select in a slot stretches again (`align-content: stretch`, `block-size: 100%`). With the wrapper's new `start` it would stay one line high in a taller slot.
2. **`lc-combobox` (AC-57 against AC-90):** its chips take `wrap`, although AC-90 says the component needs no change. A long choice was 369 px wide and made the field 408 px in a column of 296. A choice that fits keeps its size and place.
3. **`lc-slider` (AC-55):** where the track is the last line, the text stands 12 px below it, not 4. The thumb reaches 8 px below the track (18 at 200 %) and would touch the text. Below the ends of the range it is 4 px, as designed.
4. **Addition, `lc-slider` in forced colours:** below 1024 px the track filled its 44 px touch area, in 4.0.0 too, and would have covered the new text. It is 4 px high again.

## For the designer

1. The four deviations need your agreement: `form-combobox--in-a-narrow-column`, `form-slider--with-help-and-error`, `form-assignment--required-short-text-de`.
2. **`lc-rating` with `showValue` is wider than a page of 320 px (WCAG 1.4.10), in 4.0.0 as now:** `form-rating--with-count` makes the page 350 px wide. Label, five stars of 44 px and the value need 317 px in my own first story, the page has 288. Not fixed, because it needs a decision. **Recommended:** stars and value share a box that wraps, so the value goes below the stars. **Or** the label stands above the stars.
3. The demo's import page is `/tasks/import`, not `/import`.
4. A page that calls `reset()` inside its own `filesSelect` handler also clears the messages for the files refused in that selection. Calling it after sending avoids this.

## Changed assertions

| Spec | Reason |
|---|---|
| `rich-text-editor.forms.spec`, "describes the surface by the helper text …" | **not in the design's list.** It expected no footer row beside an error; AC-55 puts the error into that row |
| `chip.wrap.spec` (2 lines), `only-roles.spec` (the chip's exception removed) | **not in the design's list.** The same radius, read through the hook (AC-90); an exception that nothing uses fails that spec |
| `date-range-picker.component.spec`, the panel's position | AC-58: one test became two |
| `note.component.spec`, `projected-hyphens.spec`, compat row l. 548 | AC-89: the new row |

`field-contract.spec` now runs over every field but the search. The twelve older fields keep their assertions.

## Shared files

| File | Changed here | With |
|---|---|---|
| `lib/internal/overlay/top-layer.service.ts` | **`30eb755f` is the same change as `9b41caca` on the feature branch** (the top layer builds with the library's own lib target). It has to drop out at the join; a rebase does that by itself | Part A |
| `lib/datepicker/datepicker.component.ts` | `open()` takes the typed text; new `withMarksOf`, used in `onInputChange` | b4 (AC-70) |
| `lib/date-range-picker/date-range-picker.component.{ts,html,scss}` | `helperText`, `error`; the panel's box and margins. The date helpers are untouched | b4 (AC-70) |
| `lib/tag-input/*` | `helperText`, `error`, the input's width; the × is untouched | b4 (AC-73), no commit there yet |
| `docs/internationalization.mdx`, `lib/i18n-labels.spec.ts` | the row and the test of `lc-assignment` (`missing`) | b4 |
| `styles/only-roles.spec.ts`, demo `project-overview.ts` | the chip's exception removed; the icon tile imported | b2 |
| `tools/compat/check-angular-majors.mjs` | l. 548 | Part A, b1, b2 |
| `lib/file-upload/*` | the list with its bar stands behind `showList`; the bar itself is untouched | b1 (AC-59) |
| `lib/accordion/accordion.stories.ts`, `styles/projected-hyphens.spec.ts` | new stories; the note's selector | Part A |

## Join

Done by `tmp/092/join.md`: rebased on `c76b37b0` without a conflict, checked, then fast-forwarded. **Range as joined: `c76b37b0..073502eb`**, 8 commits. Not pushed.

| Before | As joined | |
|---|---|---|
| `ad3329da` | `e6499a14` | AC-55 |
| `35f6bcc1` | `db2be7fd` | AC-47, 48 |
| `67baeb64` | `5cdef11f` | AC-46, 49, 50, 51 |
| `00898db0` | `cfcb98de` | AC-53, 54 |
| `0a88c547` | `73726fb6` | AC-56, 57, 58 |
| `daa86102` | `fe1183fe` | AC-89, 90 |
| `30eb755f` | – | dropped out, the feature branch has the same change as `9b41caca` |
| `add3d3ac` | `e1ba7b6c` | long choice, line below the slider |
| `7ba49166` | `073502eb` | slider in forced colours |

Checked on `073502eb` in the working copy: specs of the folders both sides touched (accordion, internal, radio) with `src/styles`, i18n and touch targets, 55 suites, 1,716 tests, all passed · lint exit 0, 0 errors · production build exit 0. One story depends on both sides, `components-accordion--projected-file-names-de`: with the joined markup it has the same boxes in Part A's Storybook and in mine (288 × 185 px at 360 px, 288 × 153.4 px at 1280 px, both file names end with their ellipsis); up to 134 pixels differ by at most 2 of 255 steps.

For the parts that join later, trial joins of `7ba49166`, without touching a tree:

| With | Result |
|---|---|
| feature branch `c76b37b0`, frame `0a28c46f`, b2 `8bd62eb5`, b1 `c6c888a3` | no conflict |
| b4 `c55e18ae` | three conflicts, both sides stay |

1. `datepicker.component.ts`: drop `isoDateOf` and `parseIsoDate`, which b4 imports from `internal/date`; keep `withMarksOf`.
2. `date-range-picker.component.ts`: the import of `internal/forms` from here, the one of `internal/date` from b4.
3. `internationalization.mdx`: the row of `lc-area-chart` from b4, the row of `lc-assignment` from here.

Resolved like this in a scratch folder, the library compiles with its templates, and the specs of the shared folders pass (28 suites, 921 tests).

## For the backlog

| | Finding, all in 4.0.0 too |
|---|---|
| 1 | The × of the chips in `lc-combobox` is always called "Remove chip", in every language and for every choice; no input changes it |
| 2 | `lc-file-upload`: removing a file by keyboard drops the focus to `<body>` |
| 3 | `menu.component.html` l. 18 sets the viewport margin that AC-58 replaces; its effect in RTL is not measured |
| 4 | The tags of `lc-tag-input` are no `lc-chip`, so `--lc-chip-radius` doesn't reach them |
| 5 | `data-display-chip--sizes`: at 360 px and 200 % text the story's row doesn't wrap, page 451 px |

## For the developers' memory

- Types of the stories: `npx tsc --noEmit -p libs/angular-ui-kit/.storybook/tsconfig.json`. Demo templates after the library build: `node apps/demo/scripts/link-kit.mjs && npx ngc -p apps/demo/tsconfig.json --noEmit`. Both take seconds.
- `--testFile` is a regular expression over paths, so all changed folders run in one Jest run. A worker can crash under load; run that suite alone.
- `git merge-tree --write-tree --name-only --messages HEAD <branch>` shows the conflicts of a join without touching a tree.
- Look at forced-colours shots yourself: axe found nothing although the slider's track covered its label. The shorthand `background` in such a rule resets `background-clip`.
- Compare differing shots by colour level: one level is noise.
- A separate working copy builds the library, Storybook and shots with `NX_WORKSPACE_ROOT_PATH=$PWD NX_DAEMON=false`; for `test:tools` it lacks `tools/infra/node_modules`.

## Changelog entries

### Added

- **Error and helper text on seven more fields.** `lc-date-range-picker`, `lc-tag-input`, `lc-slider`, `lc-rating` and `lc-color-picker` take `helperText` and `error`; `lc-rich-text-editor` and `lc-switch` take `error` beside the texts they had. A page that checks values itself or on its server shows its message at these fields too. The error takes the place of the helper text (in `lc-switch` it stands below it), marks the field invalid and is read with it (`aria-describedby`). It wins over the message of a bound form.
- **`lc-file-upload`, emptied by the page:** `reset()` clears the selection, its list, the messages and the native input, for example after the files were sent. The same file can then be chosen again. It emits nothing.
- **`lc-file-upload`, your own list and texts:** `[showList]="false"` leaves the list of the chosen files to the page; choosing files, the checks and the messages for refused files stay. `acceptedText` and `maxSizeText` replace the lines made from `accept` and `maxSizeBytes`, for example "PDF or image" instead of "Accepted: .pdf,image/*".
- **`lc-file-upload`, the look of the drop zone:** three CSS hooks set its ground, the colour of its dashed line and the weight of its first line: `--lc-file-upload-bg`, `--lc-file-upload-border` and `--lc-file-upload-hint-weight`. A white zone with a line in the brand colour takes `--lc-surface`, `--lc-mark` and `--lc-font-weight-semibold`; its line has 6.31:1 in the light theme and 6.88:1 in the dark one.
- **`lc-accordion` and `lc-accordion-group`, `[animated]="false"`:** the body opens and closes at once, for long content that would push the page through many steps. On the group it counts for all of its items.
- **`lc-radio-group` and `lc-checkbox-group`, `legendMuted`:** a legend in quiet ink and regular weight, for a group whose question already stands above it as a heading. It stays the group's `<legend>` and has at least 5.44:1 in both themes.
- **`lc-spinner`, `decorative`:** hides the spinner from screen readers, for a page that announces the wait in a live region of its own. Before, the wait was read twice.
- **`lc-assignment`, a short text for an empty slot:** `true` in `invalidSlots` shows `labels.missing` ("Choose an item") in a slot that is only empty, and goes when the slot is filled. A message of your own works as before.
- **`lc-note`, `slot="start"`:** a picture before the title and the detail line: an image, `lc-icon-tile` or `lc-avatar`. It keeps its size and the text wraps beside it: at 360 px the text has 218 px beside an image of 56 px and 236 px beside an icon tile.
- **`--lc-chip-radius`:** the corners of a chip, set on the chip or on any ancestor. With `var(--lc-radius-control)` chips have the corners of the buttons and fields beside them (12 px), and the focus ring and the chips in `lc-combobox` follow. Without it a chip stays a pill.
- **`lc-datepicker`, dates typed with other marks:** a typed date may use `.`, `/` or `-` whatever the format of the field; the order stays the field's own. It counts while it is typed, and Enter, Space and the down arrow open the calendar on it.

### Changed

- **`lc-assignment`:** while the pool shows the free items (`poolShows="free"`, the default), the list of a slot offers the same ones plus the item it holds. Before, it offered all of them, also those of other slots. With `poolShows="all"` nothing changes.
- **The error of a bound form** is a line of 18 px, as below `lc-input` (before 16.8), in the seven fields above. It stands 4 px below `lc-color-picker` (before 12) and 4 px below the thumb of `lc-slider`, or below the ends of its range (before 2 px below the thumb and 10 px below the ends). In `lc-rich-text-editor` it stands in the row of the counters instead of a line of its own below them.

### Fixed

- **Fields in a narrow column:** `lc-combobox`, `lc-tag-input`, `lc-search-input`, `lc-color-picker` and `lc-select` keep to a grid column of plain `1fr`. At 360 px with text at 200 % they were 322 to 479 px wide in a column of 296, and `lc-select` with a long choice was 538 px wide in 328 at normal text size too, so the page scrolled sideways. With `multiple` a long choice of `lc-combobox` now wraps inside its chip (before, 408 px wide in 296).
- **`lc-accordion` with long lines:** a line that doesn't wrap, such as a file name or code, no longer widens the grid column or flex row around the accordion. At 360 px such a page was up to 1174 px wide, now 360.
- **`lc-assignment`:** the text on a drop target wraps. At 360 px with text at 200 % "Replace Responsible" was cut: it needs 240 px and had 220.
- **`lc-date-range-picker`:** the calendar keeps 8 px to both edges of the window in right-to-left pages too. At 320 px it touched the left edge.
- **`lc-slider` in forced colours:** below 1024 px the track is 4 px high again. Before, it filled its touch area of 44 px and covered the label above it.

### Compatibility

- No API breaks and no new dependency. Every new input is optional, and `labels.missing` is optional in the type, so your own label sets still compile.
- A page that sets none of the new inputs looks as in 4.0.0, except for the points under *Changed* and *Fixed*.
- For tests that read the DOM: the title and the detail line of `lc-note` now stand in `.lc-note__text`, beside an empty box for the picture. The error of `lc-slider` and `lc-color-picker` stands after the field's box instead of inside it.
