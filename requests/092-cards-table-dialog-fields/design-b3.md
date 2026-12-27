# Design 092 b3: group legend, file upload, spinner, accordion, assignment, fields, note, chip

- **Status:** ready and frozen for the build with the handoff
- **Spec:** [spec.md](spec.md) — AC-46 … 51, 53 … 58, 89 (K4-17) and 90 (K4-18), each with AC-1 … 9. Follows Part A of [design.md](design.md) and contradicts none of it; AC-45 and AC-52 are designed there. AC-89 and 90 build on the committed Part A.
- **Change note, 27 December (review, `review-large-text.md` → *The fields*):** AC-50 and AC-57 let parts collapse beside a text without a width (a grid `auto 1fr`, a flex row, a table cell), which no story shows. **AC-50:** the host is no grid; only the accordion's body stands in the `minmax(0, 1fr)` column (`8134e204`). **AC-57:** each field keeps a least width through a line without height (`::after`), `lc-select` the first `min(3.5rem, 22vw)` of its choice (built), the other four `min(8rem, 37vw)` (R-T2, `09c6976d`), `lc-color-picker` only with its field: a palette alone stays as wide as its dots. The values for a narrow `1fr` column stay.
- **Measured on:** the Storybook of 4.0.0, prototypes with injected rules. Scripts in `tmp/092/b3/`. The boards 217–219 (AC-53) are not in the repository: that comparison rests on the requester's description of them in `request.md`.

## 1. Approach

| AC | Decision |
|---|---|
| 46 | `legendMuted` on `lc-radio-group` and, for parity, on `lc-checkbox-group` |
| 47 | `reset()`, `showList`, `acceptedText` and `maxSizeText` on `lc-file-upload` |
| 48 | Three hooks for the drop zone; its 4.0 look stays the default |
| 49 | `decorative` on `lc-spinner`, the word `lc-icon` has for it |
| 50 | The accordion's host becomes a grid with one column. The `min-width: 0` named in the AC has no effect (§3) |
| 51 | `animated` on `lc-accordion` and `lc-accordion-group` |
| 53 | (b) A slot's list offers what the pool shows. (d) `invalidSlots` takes `true` and then shows the new `labels.missing`. The rest of 4.0 stays |
| 54 | 4.0 cuts no text of a slot. Only the text on a drop target is cut, at 200 % text: it wraps now |
| 55 | `error` on seven fields, `helperText` on five, through the shared `shownFieldError`; one geometry for all message lines |
| 56 | The datepicker takes typed text over when its panel opens, and while typing with any of the three marks |
| 57 | `inline-size: 100%` on the four `<input>`s. `lc-select` has the same fault and joins them |
| 58 | The panel geometry of `lc-datepicker` |
| 89 | `[slot='start']` on `lc-note`, the name `lc-toolbar` and `lc-split-pane` have for it. Title and detail share a row with the picture |
| 90 | `--lc-chip-radius`, read by the chip, its action and the wrapping chip. `lc-combobox` needs no change |

## 2. Public API

| Kind | Name | Type | Default | JSDoc |
|---|---|---|---|---|
| input, radio group and checkbox group | `legendMuted` | `boolean` | `false` | Shows the legend in quiet ink and regular weight (since 4.1), for a group whose question already stands above it. It stays the group's `<legend>`. |
| method, file upload | `reset()` | `void` | — | Empties the field (since 4.1): the selection, its list, the messages for refused files and the native input, so the same file can be chosen again. It emits nothing. What you pass in (`fileStates`, `imageSrc`) stays yours. |
| input, file upload | `showList` | `boolean` | `true` | Shows the chosen files as a list, with its count line and overall bar (since 4.1). Off, the page shows them itself: `filesSelect`, the checks and the messages for refused files stay. With `multiple` the selection adds up until you call `reset()`. |
| input, file upload | `acceptedText` | `string` | `''` | The line about file types as you write it, for example `PDF or image` (since 4.1). It replaces `acceptedLabel` with the raw `accept` value, also in the drop zone's name. |
| input, file upload | `maxSizeText` | `string` | `''` | The line about the size limit as you write it, for example `Up to 10 MB each` (since 4.1). It replaces `maxSizeLabel` with the formatted `maxSizeBytes`, also in the drop zone's name and in the message for a picture that is too large. |
| CSS hook, file upload | `--lc-file-upload-bg` | colour | `--lc-field` | Ground of the drop zone at rest (since 4.1). |
| CSS hook, file upload | `--lc-file-upload-border` | colour | `--lc-field-line` | Colour of its dashed line at rest (since 4.1). |
| CSS hook, file upload | `--lc-file-upload-hint-weight` | font weight | `--lc-font-weight-medium` | Weight of its first line (since 4.1). |
| input, spinner | `decorative` | `boolean` | `false` | Hides the spinner from screen readers (since 4.1): no live region and no built-in text. For a page that announces the wait in a region of its own. A `message` is shown, but not read. |
| input, accordion | `animated` | `boolean` | `true` | Lets the body grow and shrink (since 4.1). Off, it opens and closes at once, for long content that would push the page through many steps. A group that is not animated counts for all of its items. |
| input, accordion group | `animated` | `boolean` | `true` | Lets the bodies of the group's items grow and shrink (since 4.1). Off, all of them open and close at once. |
| input, assignment (type widened) | `invalidSlots` | `Record<string, string \| true>` | `{}` | What is wrong per slot key: a message or, since 4.1, `true` for the short text of `labels.missing`. A message stands in the empty place, or below the item the slot holds. `true` is for an empty slot and goes when the slot is filled. |
| key of `AssignmentLabels` | `missing` | `string`, optional | `'Choose an item'` | In an empty slot that `invalidSlots` marks with `true` (since 4.1). |
| input, all seven fields of AC-55 | `error` | `string` | — | Error message below the field (since 4.1). It replaces the helper text, marks the field invalid and is tied to it with `aria-describedby`. A set `error` wins over the errors of the form. *(`lc-switch`: "… below the switch …, read after its help text", without "replaces the helper text".)* |
| input, date range picker, tag input, slider, rating, colour picker | `helperText` | `string` | — | Helper text below the field (since 4.1); an error replaces it. |
| slot, note | `[slot='start']` | — | — | A picture before the title and the detail line (since 4.1): an image with `width` and `height`, `lc-icon-tile` or `lc-avatar`. It keeps its size, and the text wraps beside it. The example chip stays above this row, projected content below it. Give an image an empty `alt`, unless it says something the text doesn't. |
| CSS hook, chip | `--lc-chip-radius` | length | `--lc-radius-full`, with `wrap` half the one-line height | Corners of the chip and of its action's focus ring, set on the chip or any ancestor (since 4.1). `var(--lc-radius-control)` gives it the corners of the buttons and fields beside it; the chips of `lc-combobox` follow. |

`missing` is optional in the type, because a complete `AssignmentLabels` constant written for 4.0 must still compile. `DEFAULT_ASSIGNMENT_LABELS` becomes `Readonly<Required<AssignmentLabels>>`. It is the only new built-in text, in German „Element wählen“, and goes into the row of `lc-assignment` in `internationalization.mdx` and into `LABELS_DE` of the stories.

Default rendering unchanged: a new class or attribute exists only for a non-default value, and each hook is read with its 4.0 value as the fallback. The exceptions are listed in §7.

## 3. Rules per AC

**AC-46.** `.lc-radio-group__legend--muted, .lc-checkbox-group__legend--muted { color: var(--lc-ink-3); font-weight: var(--lc-font-weight-normal); }`. Size, spacing, required mark and message lines stay.

**AC-47.** `reset()` empties `selectedFiles`, `rejections`, `statusText` and the image error, and sets the native input's `value` to `''`. If the focus is in the list, it moves to the drop zone first. `showList` guards the block with count line, bar and `<ul>`; status region and refusals stay outside it. Two computeds (`acceptedLine`, `maxSizeLine`) hold each text once: the own text, else label and value as in 4.0.0. The zone, its accessible name, the image variant, its `aria-describedby` and its size message read them. An own text also shows without `accept` or `maxSizeBytes`; `showRestrictions="false"` hides both.

**AC-48.** `.file-upload { border: 1px dashed var(--lc-file-upload-border, var(--lc-field-line)); background-color: var(--lc-file-upload-bg, var(--lc-field)); }`, `&__hint { font-weight: var(--lc-file-upload-hint-weight, var(--lc-font-weight-medium)); }`. Hover, drag-over, disabled and forced colours keep their rules and win. The look of the board is `--lc-surface`, `--lc-mark` and `--lc-font-weight-semibold` (story and JSDoc example).

**AC-49.** On the root: `[attr.role]="decorative() ? null : 'status'"`, `[attr.aria-live]="decorative() ? null : 'polite'"`, `[attr.aria-hidden]="decorative() ? 'true' : null"`; the sr-only text moves to `@else if (!decorative())`.

**AC-50.** Reproduced at 360 px with `lc-accordion` as an item of a grid (auto or `1fr`) or of a flex row. Width of the page, `plain` / `outlined` / `flat`: a one-line file name in the body 774 / 802 / 800 px; a `<pre>` that scrolls itself 1146 / 1174 / 1172; a name in a paragraph, once AC-52 is in, 544 / 572 / 570. With the rule below all are 360. A block parent and a flex column have no fault. `min-width: 0` on the body changes nothing; on the host it helps only a direct item, not an accordion inside a wrapper (the requester's case). The rule for all of them, in Chromium, Firefox and WebKit (774/776/774 → 360):

```scss
:host { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; } // was: display: block
```

`overflow-wrap: break-word` stays; `anywhere` breaks short words. In 20 stories at 360 and 1280 px no visible box moved (5538 boxes). **Ship it with AC-52**: `hyphens: manual` lets long names reach their full width. JSDoc of the slot: "A line that never wraps needs its own `overflow: hidden`, in a flex row also `min-width: 0`."

**AC-51.** Class `lc-accordion--instant` on the `<details>` when the item's or its group's `animated` is `false` (`AccordionGroupRef` gets the signal). Inside the existing motion block; a nested accordion keeps its own setting, the header's ground its transition:

```scss
.lc-accordion--instant::details-content,
.lc-accordion--instant > .lc-accordion__header > .lc-accordion__icon { transition-duration: 0s; }
```

Prototype: 4.0.0 takes 9 heights to close (89 … 46 px), with the rule one.

**AC-53.** Compared with the boards:

| Row | Boards, as described | 4.0.0, measured | 4.1 |
|---|---|---|---|
| a, c | Free items only, counter, toggle; groups with "n of m", side by side | The same | — |
| b | A filled slot is a chip (label, grip, ×) that opens a menu of the pool's items | A tinted tile with grip, name, sample, × and arrow (302 × 44 px at 360 px). Enter and a tap open the list, with **all** items: 7 of 7, 256 of 256; Escape returns the focus | The list offers the free items. Tile and list stay (kept difference) |
| d | Dashed place in the warning tone with a short text | Dashed place (806 × 36 px at 1280 px) in the danger tone, with icon and the page's message | The short text comes from `labels`. The danger tone stays (kept difference): every missing value in the kit has it |

- (b) With `poolShows="free"` a slot's options are the items no slot holds plus its own, in item order; with `"all"` they are all, as in 4.0.0. Use a computed of its own: `uses` reads `rows`, so inside `rows` it is a cycle. Slots without an item share one array. `searchable()` still counts all items. `emptyMessage`: `searchEmpty` while there are options, else `poolEmpty` without items, else `allAssigned`. JSDoc of `poolShows`: "Since 4.1 the list of a slot offers the same items, plus the one it holds."
- (d) `error` of a row: the trimmed message, or `labels.missing` for `true` while the slot is empty, else none. Only for `true` the alert starts with a hidden `{slot label}: ` (`lc-assignment__sr-only`, `&ngsp;` after it), so that several announcements can be told apart.

**AC-54.** 0 cut labels, samples or errors in nine stories at 360 px, 100 and 200 % text. Cut at 200 % while an item is picked: "Replace Responsible" (240 in 220 px), „Verantwortlich ersetzen“ (273 in 220 px). `.lc-assignment__target-text { min-inline-size: 0; overflow-wrap: anywhere; text-align: center; }` without `overflow`, `text-overflow` and `white-space`; `padding-block: 4px` on `__target` and `__blocked`, so that two lines fit the height the row has (with 5 px, two rows of `--narrow-container` grow by 2 px at 200 %).

**AC-55.** `shownFieldError(errors, invalid, touched, error?)`: a set `error` returns `{ shown: true, message: error }` at once, else as before. Border, `aria-invalid` and the line follow from it in all seven. New internal `lc-field-help` beside `lc-field-error`: the same geometry in `--lc-ink-2`, no role. `lc-field-error` gets `line-height: var(--lc-line-height-normal)` (18 px, as `lc-input`; it was 16.8).

```
Label                      6 px
[ field                 ]
Helper text, or the error  4 px above, 12/18 px, wraps, full width, starts where the field starts
```

| Field | Change |
|---|---|
| range picker, tag input, rating | `@else if (helperText())` after the error; `aria-describedby` = error, else helper |
| slider, colour picker | The same, and the lines move out of the root to the place after it: 4 px below it instead of 10 and 12 px. The palette's `radiogroup` gets the `aria-describedby` too |
| rich-text editor | The error takes the helper's place in the footer row (`flex: 1 1 12rem; min-inline-size: 0; margin-top: 0`); the counters stay at its end, as in `lc-input` |
| switch | Only `error`, below the row where the form's error stands. Its help text stays: it describes the setting |

**AC-56.** Measured: on leaving the field all three forms already become one date in each language. Missing: Enter, Space or ArrowDown in the closed field opens the panel without the typed date, and a complete text with another mark sets no date while typing. So `open()` calls `takeTyped()` after its guard. `onInputChange`: for a text as long as the format, `.`, `/` and `-` at the format's own mark positions become the format's mark before `parseDate`; ISO text as before. The typed text stays until the field is left. JSDoc of `format`: "Typed text may use `.`, `/` or `-`; the order is the field's own."

**AC-57.** Plain `1fr` column, 360 px, 200 % text (column 296 px): combobox and tag input 355, search input 402, colour picker 479, page up to 511. With `inline-size: 100%` on `.lc-combobox__input`, `.lc-tag-input__input`, `.search-input__field` and `.color-picker__hex-input` all are 296, the page 360. `lc-select`: 322 in 296, and with a long value 538 in 328 already at 100 % (page 554). `.lc-select-wrapper { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; }`, its gap stays: 328, page 360. In 104 stories at 360 and 1280 px no box moved. 13 other fields have no fault.

**AC-58.** RTL, 320 px, 140 px field at the right: 0 px left, 16 px right. The CDK checks the fit from 0 and ignores the physical start margin. As in `lc-datepicker`, the margins move into the geometry:

```html
<span #fieldOrigin class="lc-drp__overlay-origin" aria-hidden="true"></span> <!-- last in .lc-drp__field, replaces cdkOverlayOrigin there -->
```
```scss
&__overlay-origin { // the field, 4 px shorter at top and bottom, 8 px longer at its start; the 1 px is the field's border
  position: absolute;
  inset-block: calc(var(--lc-space-1) - 1px);
  inset-inline: calc(-1 * (var(--lc-space-2) + 1px)) 0;
  visibility: hidden;
  pointer-events: none;
}
&__dropdown { margin: var(--lc-space-2); } // was: margin-block: 4px
```

`[cdkConnectedOverlayViewportMargin]="0"`, `PANEL_MARGIN` goes. Only the start side reaches out, so nothing is added to the scroll width. Prototype: at least 8 px to the window and 4 px to the field in 28 of 28 places (320 and 360 px, LTR and RTL); in the stories `default`, `in-short-dialog` and `in-drawer` 24 of 24 places are those of 4.0.0.

**AC-89.** Title and detail move into a row with the slot. The chip stays above it, the body below:

```html
<div class="lc-note__head">
  <div class="lc-note__start"><ng-content select="[slot='start']" /></div>
  <div class="lc-note__text"><!-- title (@switch) and detail, unchanged --></div>
</div>
```
```scss
.lc-note__head { display: flex; gap: var(--lc-space-3); }
.lc-note__start { display: flex; flex: none; align-self: flex-start; &:empty { display: none; } }
.lc-note__text { display: flex; flex-direction: column; flex: 1 1 0; align-self: center; gap: var(--lc-space-1); min-inline-size: 0; }
.lc-note__head:has(> .lc-note__start:not(:empty)) + .lc-note__body { margin-block-start: var(--lc-space-1); } // 8 px under the row
:where(.lc-note__start, .lc-note__body) ::ng-deep > * { hyphens: manual; } // still one rule (AC-52)
```

- A text taller than the picture starts at its top; a shorter one stands at its middle (measured: 0 px off). 12 px between them, padding as before, no size limit: the page sizes the image.
- Width of the text at 320 / 360 px, then at 200 % text: icon tile (38 px) 204 / 236, 128 / 168; `lc-avatar` (40 px, 80 at 200 %) 202 / 234, 86 / 126; image (56 px) 186 / 218, 110 / 150. No text is cut, the page does not overflow, RTL mirrors it. In 86 px a long word breaks without a hyphen. Beside a phone (`lc-device-frame-notes`) 172 px are left.
- Without a picture 42 of 42 views have the same pixels (7 stories, 320 to 1280 px, 200 %, dark, RTL).

**AC-90.** `.lc-chip` and `.lc-chip__action`: `border-radius: var(--lc-chip-radius, var(--lc-radius-full))`. In the `@each` of the wrapping chip: `border-radius: var(--lc-chip-radius, #{math.div($height, 2)})`. The ring of a clickable chip follows its corners; the × keeps its round ring. With `var(--lc-radius-control)` on an ancestor: 12 px at `sm`, `md` and `lg`, with and without `wrap`, on the action and on the chips in `lc-combobox`; no box changes. Nearest distance of the text to the outline with two and three lines at 360 px (method of AC-11), before → after: `sm` 5.3 → 5.8, `md` 7.3 → 7.3, `lg` 11 → 11 px; at 200 % 12.8 → 12.8, 14.4 → 15.5, 20.3 → 21 px.

## 4. States and accessibility

- **Fields:** an own `error` shows at once, the form's after `touched`. `[invalid]` without a text marks the field and keeps the helper line. Error lines have `role="alert"`, helper lines no role. On `lc-switch`, `aria-describedby` lists its help text, the page's `describedBy`, then the error.
- **Assignment:** `true` marks an empty slot and goes when the slot is filled. With nothing free the list says "All items are assigned." Choosing an item and then a slot stays the way without dragging (WCAG 2.5.7).
- **File upload:** after `reset()` the field is as freshly loaded, and nothing is announced. Own restriction texts are part of the drop zone's name.
- **Spinner, legend, accordion:** beside a decorative spinner the page's live region is the only one. `<legend>` stays the name of its group. An accordion that opens at once looks as in 4.0.0 open and closed, and needs no rule for reduced motion.
- **Note, chip:** the picture comes before the title in the DOM, so its `alt` is read first; `lc-icon-tile` is hidden from screen readers. The chip keeps its names, order, hit areas and its hover, pressed and disabled look.
- No new interactive part, so no new target or focus ring. Forced colours need no new rule. Every new text wraps.

## 5. Theming

No new token. Contrast, computed, light / dark:

| Element | Ground and ratio |
|---|---|
| Quiet legend, `--lc-ink-3` | surface 5.85 / 5.81 · page 5.53 / 7.38 · sunken 5.44 / 7.09 |
| Helper text, `--lc-ink-2` | surface 7.72 / 6.89 · page 7.29 / 8.77 · sunken 7.17 / 8.42 |
| Error, `--lc-tone-danger` | surface 7.32 / 6.21 · page 6.91 / 7.89 · empty slot 6.13 / 4.92 |
| Drop zone of AC-48, line `--lc-mark` | surface 6.31 / 6.88 · page 5.96 / 8.75 · hover 5.78 / 6.10 · drag-over 5.42 / 5.59 |
| Drop zone of AC-48, first line `--lc-ink` | surface 17.50 / 10.09 · hover 16.05 / 8.94 |
| Drop zone of AC-48, other lines `--lc-ink-2` | surface 7.72 / 6.89 · hover 7.07 / 6.11 · drag-over 6.63 / 5.60 |

## 6. Stories and verification

"U" is a Jest spec, as in the spec. Every new story: 320 or 360, 1024 and 1280 px, 200 % text, both themes, axe clean; 48 and 55 also with `--forced-colors`. Texts from `sample-data.mdx`, pictures from `/sample/`.

| AC | New stories (expected IDs) | Check → expected |
|---|---|---|
| 46 | `form-radio-group--muted-legend`, `--muted-legend-de`, `form-checkbox-group--muted-legend` | `<legend>`, weight 400, colour of `--lc-ink-3` |
| 47 | `form-file-upload--reset-and-own-list`, `--restriction-texts-de` | U: choose, `reset()`, choose the same file again; no `filesSelect` from the reset; focus on the zone; default texts byte-identical |
| 48 | `form-file-upload--zone-look`, on the page and in a card | Ground, line and weight come from the three hooks |
| 49 | `feedback-spinner--decorative`, beside one `role="status"` line | U: no `role`, no `aria-live`, `aria-hidden="true"` |
| 50 | `components-accordion--long-line`: three variants in a grid, a `1fr` column and a flex row, the name on one line and in a paragraph | 320 and 360 px, 200 %: page and body `scrollWidth <= clientWidth` |
| 51 | `components-accordion--opens-at-once`, `components-accordion-group--opens-at-once` | `transition-duration` of `::details-content` and icon 0 s, without the input 0.15 s |
| 53 | `form-assignment--free-items-in-a-slot`, `--required-short-text-de` | U: free items plus the slot's own, by keyboard and tap; `true` shows the text until the slot is filled |
| 54 | `form-assignment--long-targets-de`, with an item picked | 360 px, 100 and 200 %: no ellipsis and `scrollWidth <= clientWidth` on label, sample, error and target |
| 55 | `--with-help-and-error` for `form-date-range-picker`, `form-tag-input` (both also `-de`), `form-slider`, `form-rating`, `form-color-picker`, `editors-rich-text-editor`; `form-switch--with-error` | Line 4 px below the field, 12/18 px, start edge of the field (in the editor: of its footer row). U: rows in `field-contract.spec.ts` |
| 56 | `form-datepicker--typed-separators` | U: three forms in `en` and `de`: on leaving, with Enter in the closed and the open field, while typing; 31 February stays invalid, with `Date` and string values |
| 57 | `form-combobox--in-a-narrow-column`, all five fields | 360 px, 200 %: hosts ≤ 296 px, page 360 px |
| 58 | `form-date-range-picker--at-the-window-edge-rtl` | 320 px: panel at x ≥ 8 and ≥ 8 px before the right edge |
| 89 | `components-note--with-a-picture` (image, tile, avatar; with chip, title only, with body), `--with-a-picture-de` (long words, one in RTL) | Widths of §3. U: order in the DOM, no box without a picture. 3 note and 4 `data-display-device-frame-notes` stories hash-equal |
| 90 | `data-display-chip--beside-controls`, `--beside-controls-de`: button, select and chips in one row, a wrapping chip, a combobox with chips | 12 px computed; the other chip stories hash-equal |

**Demo:** `/import` passes `true` for its missing slots and moves the text to `labels.missing`; the note on a project's page gets an `lc-icon-tile` (`key`) in the slot. Nothing else, because the rest is off by default or a fix; `coverage.ts` stays. The review shoots `/import`, `/settings`, `/reports` and that project page.

## 7. For the release notes

- ***Changed*, beyond the list in AC-6** (50 is on it; 46, 89 and 90 change no default): the list of a slot offers the free items (53) · the text on a drop target wraps, seen at 200 % text (54) · the form's error line is 18 px high instead of 16.8, 4 px below the slider and the colour picker instead of 10 and 12, and in the editor's footer row (55) · five fields no longer overflow a narrow column (57) · the panel keeps 8 px to the window (58).
- **Assertions that change:** `date-range-picker.component.spec.ts` l. 378–395 (the margins move into the geometry) · `note.component.spec.ts` (children of `.lc-note`: the new row) · `styles/projected-hyphens.spec.ts` (the note's selector is a list of two) · `tools/compat/check-angular-majors.mjs` l. 548 (its regex wants the title directly after the chip).
- **For the backlog:** in 4.0.0 removing a file by keyboard drops the focus to `<body>` (`lc-file-upload`) · `menu.component.html` l. 18 sets the viewport margin AC-58 replaces; not measured there · the tags of `lc-tag-input` are no `lc-chip` and keep their own radius.

## 8. Files

- **Components:** radio, checkbox, file-upload, spinner, accordion, assignment, date-range-picker, tag-input, slider, rating, color-picker, switch, rich-text-editor, datepicker, combobox, search-input, select, note, chip.
- **Shared:** `internal/forms` (AC-55; do it before the seven fields) · `styles/field-spacing.spec.ts`, `styles/projected-hyphens.spec.ts` · `docs/internationalization.mdx` · `CHANGELOG.md` · `tools/compat/check-angular-majors.mjs` · `apps/demo` (import page, project overview). No schematics.
- **Overlaps:** Part A in radio (AC-45), accordion and note (AC-52) · b4 in datepicker and date-range-picker (date helpers, AC-70) and tag-input (hit areas, AC-73), on a branch of its own · b1 in file-upload (its overall bar, AC-59).
- **Side by side:** file-upload · radio with checkbox · spinner · accordion · assignment · note · chip · the fields (55 to 58) by one developer, because they share `internal/forms`.
