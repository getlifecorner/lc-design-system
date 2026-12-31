# Build 094, WP3: Fields

- **Branch:** `feat/4.3-wp3` (working copy `wt/094-wp3`, from `a7917d10`, **not joined**), head `8e55cf4f`. All seven rows are built; round 2 (the combobox) is ready for review.
- **Storybook:** `tmp/094/storybook-wp3` (`8e55cf4f`, replaced). "360@32" is a window of 360 px with text at 200 %.

## Acceptance criteria
| AC | Commit | What, and what was measured |
|---|---|---|
| 34 | `c5529614` | `:placeholder-shown { text-overflow: ellipsis }` on the eleven one-line fields: combobox, search input, input, number input, tag input, datepicker, colour picker, password input, select (its search), choice prompt, log viewer (its search). Command palette, notification center, table filter, email input, confirm dialog and filter bar get it through these. Drawn in Chromium, WebKit and Firefox at 128 px and at 360@32, EN and DE. **While the field has the focus only Firefox draws it**; Chromium and WebKit cut as before (the engine's rule). A value keeps its cut. Not touched: chat, rich text, textarea (they wrap), assignment (AC-33). Stories `search-input--long-placeholder`, `-de` |
| 35 | `697ced95`, `8e55cf4f` | `startAtChoice` as in the corrected design §3.4, included in `showArrow`: (a) all options, the choice marked, (b) its text selected, (c) the label comes back when the focus leaves, **without `queryChange`**. A plain field is as in 4.2.0: the text stays, no timer, no event. Every row of the table is a test (`combobox.start-at-choice.spec.ts`, 41 tests) |
| 36 | `3341926c`, `b3c8cc4a` | `fieldListLayer()` in `internal/overlay`: the lists of select, combobox, datepicker (days and times) and date-range-picker are layers of `OverlayStackService`. Chromium, 28 of 28: select, combobox, range in `lc-popover`, select and datepicker in `lc-modal` and `lc-drawer`, each with a click, a press of 450 ms, a tap and Escape: first the list, then what is around it. Spec: five lists in three places, both listener orders (65 tests, 49 fail without the wiring). Story `select--in-a-popover` |
| 37 | `483e36f2` | Row form, stepper 576 to 807 px wide: the line between two steps gives way first (32 → 12 px), then a word gets a hyphen. At 608, 640, 680, 720, 760 px no break without a hyphen in DE (three engines) and EN (Chromium, WebKit), page +0. **Firefox doesn't hyphenate an English word with a capital** (as everywhere in the kit since 4.2) and breaks it inside. Compact form and from 840 px unchanged. Story `stepper--long-words-in-the-row` |
| 38 | `483e36f2` | Two vertical steppers, page wider than the window at 360@32 by 156 px, at 320@32 by 196, at 360 px with 150 % by 48 → 0 in three engines; steppers 106, 86 and 114 px wide. A label with less than 4rem beside its circle stands below it. Inside a word only where no hyphen fits („Umfa/ng“ in 86 px). WebKit lets the hyphen of „Bepflan-zung“ stand 10 px past the label, inside the card. Story `stepper--vertical-in-columns-de` |
| 39 | `204b9bdf` | Beside a long text the field is 118 px wide at 320@32 and 133 px at 360@32 (216 px for its longest word, 320 px for the image tile before), page +0 (it was +87 and +191), three engines, zone and image, EN and DE. At 100 % 128 to 160 px as before. „Replace“ and „Remove“ have no hyphen (`6 3 3`) and break inside in the button. Stories `file-upload--beside-a-long-text`, `-de` |
| 40 | `0c3201a1` | ArrowUp with nothing highlighted goes to the last row, „Create“ included; with a marked choice to the choice. 1, 2, 5 options (4 of 6 tests fail on 4.2.0) |

**AC-35 in the browser** (the review's test page on the new library, Chromium; plain, `showArrow`, `startAtChoice`; typed „Ein“, emptied, added „ b“, chosen „4715 Einkauf“, then left):

| Page | Result |
|---|---|
| Plain and `showArrow` on six pages (keeps the text; filters `options` by label, by name; both also with a reset on `touch`; `loadOptions`) | 48 of 48 cases equal to 4.2.0: text, value, events and the list that opens next |
| `startAtChoice`, page filters `options` and resets on `touch` | 8 of 8: the label is back, no event, all six options open with the choice marked |
| `startAtChoice` with `loadOptions` | As `showArrow` in 4.2.0: the list of the text that is gone (R-3-6, backlog) |
| Story `start-at-choice-de` at 360 and 1280 px | Left 8 options, label back; right 1 option, text stays |

## Round 2 (review-wp3.md)
| Finding | Commit | What |
|---|---|---|
| R-3-1 | `8e55cf4f` | `settleText()` runs only for `startsAtChoice()` and is the `reset()` of 4.2.0 again; the plain field starts no timer. `combobox.arrow.spec.ts` is the file of 4.2.0, `leave()` and test name included |
| R-3-2 | `8e55cf4f` | No event when the label comes back. Tests: `''`, „Sa“ and an added text give `queries` = what was typed, with `startAtChoice` and `showArrow`; the plain field keeps each text; a page that filters on `queryChange` and resets on `touch` opens all options after typing, emptying and choosing |
| R-3-3 | `8e55cf4f` | JSDoc of `startAtChoice` and `queryChange`, argType as in design §2, `value` as in 4.2.0; story `start-at-choice-de`: left the label comes back, right the text stays; changelog below |
| R-3-4 | `c082342c` | `lang="de"` on the wrapper of `search-input--long-placeholder-de` |
| R-3-5 to R-3-7 | – | Not here (backlog, as the review says). No other open points |

## Deviations and changed assertions
- **AC-35, one more case than the table names:** a click on the *label* opens the list too, so it also selects the text.
- **AC-37:** a row with six long steps breaks words above 840 px too, as in 4.2. The row asks for no change there. **Assertion:** `stepper.component.spec.ts` "no row label is hyphenated" now names the one range that is.
- **AC-34** touches sheets that *Scope* doesn't list (the row asks for it): one rule each, nothing else.
- **Differences from 4.2.0 that the AC-6 list doesn't name:** 
  - AC-34: `datepicker--label-de`, `input--beside-a-long-text`, `table--with-filtering`, `notification-center--touch-targets` and `--priority-on-unread-rows` at 360 px show „…“ in place of a cut letter.
  - AC-37: `stepper--in-columns-de` at 1280 px (steppers of 576 to 584 px). It has no long word, but the shorter line between the steps gives the texts room: they stand on one line instead of two, the cards are 18 px lower. `stepper--checkout-flow` at 1280 px (600 px wide): the letters move by less than 1 px (`hyphenate-capital`). Without the shorter line „Kostenstelle“ still breaks inside at 608 px.
  - Not the kit: the clock in `log-viewer` (7 stories), edges of 1 px with a difference of at most 17 of 255 (assignment, combobox and range in a dialog, select, confirm dialog, drawer, command palette).

## Gates
Round 2 changed only the combobox (component, two specs, stories) and one story of the search input.

| Gate | `c29d3455` | `8e55cf4f` |
|---|---|---|
| Lint with typecheck | 0 errors, 165 warnings | the same (165 as in 4.2.0) |
| Jest | touched folders, users, `src/styles`, `src/testing`: 184 suites, 4,304 tests | combobox folder and what uses it: 76 suites, 1,760 tests |
| Production build, `check-entries.mjs` | ok; 34 of 34 (on `902ccbca`) | ok; PASS 34 of 34 |
| Storybook | ok | ok, frozen as above |
| Shots, 360 and 1280 px, light and dark | 337 stories, 1,348: 1,261 as in 4.2.0, 32 new, 55 differ (causes above). `tmp/story-shots/094/wp3` | combobox, filter bar, select in a popover, long placeholders: 37 stories, 148: none differs from round 1 (one by 4 of 255, equal to 4.2.0) |
| axe | 11 stories, 77 shots, 0 violations | 4 stories, 16 shots, 0 violations |

Right-to-left (4 stories at 200 % and 640 px, `c29d3455`): page +0. Not run, left to the joined state: full Jest, `test:tools`, demo, consumer check. Two mutations (label emitted; plain field settles) fail the new tests.

## Shared files
- `styles/density.large-text.spec.ts`: file upload and stepper join the readers of `enlarged-text`; the count in the title is 43 + 2. Whoever joins later adds up.
- `internal/overlay/index.ts`: one line (`fieldListLayer`).

## Changelog draft
**Added**
- **`lc-combobox startAtChoice`**: opens the list at the choice, as `lc-select` does, for a single choice from a given list. The list shows every option until the user types, with the choice marked; the arrow keys start at it, and typing replaces its text instead of adding to it. When the focus leaves the field, the text of the choice comes back, also in an emptied field, so the field shows what a form saves; the × is what clears the value. `queryChange` doesn't report that: a page that filters `options` itself passes all of them again on `touch`. `showArrow` includes it. Off by default, no effect with `multiple`; a field without it keeps the user's text as before.

**Changed**
- **One layer per click**: with the list of `lc-select`, `lc-combobox`, `lc-datepicker` or `lc-date-range-picker` open in an `lc-popover`, `lc-modal` or `lc-drawer`, a click beside both closes only the list. The next click closes what is around it. Before, one click could close both. Escape has always gone in these two steps.
- **A placeholder wider than its field ends in „…“** in every field of one line; before, it was cut inside a letter. While the field has the focus, Chrome and Safari show it without the dots. A value that is too long is cut as before.

**Fixed**
- **`lc-combobox`, ArrowUp** with nothing highlighted goes to the last option; it went to the last but one.
- **`lc-stepper` in a crowded row** (608 to 840 px): long labels get a hyphen instead of breaking inside a syllable, and the lines between the steps give way first, so more text stays on one line. Wider rows and the compact form are as before.
- **`lc-stepper orientation="vertical"` with enlarged text**: two steppers beside each other keep to the page. On a 360 px phone with text at 200 % they were 156 px wider than the window. A label with little room stands below its circle.
- **`lc-file-upload` beside a long text with enlarged text**: the field gets as narrow as the other fields (118 px on a 320 px phone with text at 200 %); before, it asked for 216 px, with `variant="image"` for 320 px, and the page ran out of the window.

No API breaks.

## For the memory
- Angular's debug API is off in the static Storybook. A page with inputs of your own: `esbuild` over `dist/libs/angular-ui-kit/fesm2022` with `import '@angular/compiler'` (JIT, seconds).
- A story whose `play` opens a list waits for `.cdk-overlay-backdrop` before it clicks beside; it is there from the next frame on. A failed `play` still ends in the phase `finished`.
- `eslint` can't parse a component template with `${…}` in it; Jest and `typecheck` can.
