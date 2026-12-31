# Build 094, WP3: Fields

- **Branch:** `feat/4.3-wp3` (working copy `wt/094-wp3`, from `a7917d10`, **not joined**), head `c29d3455`. All seven rows are built.
- **Storybook:** `tmp/094/storybook-wp3` (`c29d3455`). "360@32" is a window of 360 px with text at 200 %.

## Acceptance criteria
| AC | Commit | What, and what was measured |
|---|---|---|
| 34 | `c5529614` | `:placeholder-shown { text-overflow: ellipsis }` on the eleven one-line fields: combobox, search input, input, number input, tag input, datepicker, colour picker, password input, select (its search), choice prompt, log viewer (its search). Command palette, notification center, table filter, email input, confirm dialog and filter bar get it through these. Drawn in Chromium, WebKit and Firefox at 128 px and at 360@32, EN and DE. **While the field has the focus only Firefox draws it**; Chromium and WebKit cut as before (the engine's rule). A value keeps its cut. Not touched: chat, rich text, textarea (they wrap), assignment (AC-33). Stories `search-input--long-placeholder`, `-de` |
| 35 | `697ced95` | `startAtChoice` as in design §3.4, included in `showArrow`; the label comes back in every single choice, `queryChange` reports it once. Every row of the table is a test (38 in `combobox.start-at-choice.spec.ts`). The two checks in the browser: below |
| 36 | `3341926c`, `b3c8cc4a` | `fieldListLayer()` in `internal/overlay`: the lists of select, combobox, datepicker (days and times) and date-range-picker are layers of `OverlayStackService`. Chromium, 28 of 28: select, combobox, range in `lc-popover`, select and datepicker in `lc-modal` and `lc-drawer`, each with a click, a press of 450 ms, a tap and Escape: first the list, then what is around it. Spec: five lists in three places, both listener orders (65 tests, 49 fail without the wiring). Story `select--in-a-popover` |
| 37 | `483e36f2` | Row form, stepper 576 to 807 px wide: the line between two steps gives way first (32 → 12 px), then a word gets a hyphen. At 608, 640, 680, 720, 760 px no break without a hyphen in DE (three engines) and EN (Chromium, WebKit), page +0. **Firefox doesn't hyphenate an English word with a capital** (as everywhere in the kit since 4.2) and breaks it inside. Compact form and from 840 px unchanged. Story `stepper--long-words-in-the-row` |
| 38 | `483e36f2` | Two vertical steppers, page wider than the window at 360@32 by 156 px, at 320@32 by 196, at 360 px with 150 % by 48 → 0 in three engines; steppers 106, 86 and 114 px wide. A label with less than 4rem beside its circle stands below it. Inside a word only where no hyphen fits („Umfa/ng“ in 86 px). WebKit lets the hyphen of „Bepflan-zung“ stand 10 px past the label, inside the card. Story `stepper--vertical-in-columns-de` |
| 39 | `204b9bdf` | Beside a long text the field is 118 px wide at 320@32 and 133 px at 360@32 (216 px for its longest word, 320 px for the image tile before), page +0 (it was +87 and +191), three engines, zone and image, EN and DE. At 100 % 128 to 160 px as before. „Replace“ and „Remove“ have no hyphen (`6 3 3`) and break inside in the button. Stories `file-upload--beside-a-long-text`, `-de` |
| 40 | `0c3201a1` | ArrowUp with nothing highlighted goes to the last row, „Create“ included; with a marked choice to the choice. 1, 2, 5 options (4 of 6 tests fail on 4.2.0) |

**AC-35 in the browser** (test page with the built library, Chromium; plain, `startAtChoice`, `showArrow`):

| Case | Result |
|---|---|
| The page loads `options` on `queryChange`, answers after 50 and 700 ms, with and without emptying the list meanwhile; text typed or emptied, then left | One `queryChange` with the label, one load, **no loop, the list stays closed, the value stays** (24 runs). Back in the field after 260 ms: list open, label there |
| Left by an option, the × and „Create“, click and press of 500 ms | The new choice, the empty field and the new entry stay; no label comes back, no extra event (24 runs) |
| **Consequence to know** | A page that filters `options` by `queryChange` gets the label as its query. With `startAtChoice` the list then opens with that one option instead of all, until the page treats the label of the choice as "no filter" |

## Deviations and changed assertions
- **AC-35, one more case than the table names:** a click on the *label* opens the list too, so it also selects the text. **Assertion:** the last line of `combobox.arrow.spec.ts` pinned the text left behind („No spec pins it“ in §3.4 missed it); it is gone with (c).
- **AC-37:** a row with six long steps breaks words above 840 px too, as in 4.2. The row asks for no change there. **Assertion:** `stepper.component.spec.ts` "no row label is hyphenated" now names the one range that is.
- **AC-34** touches sheets that *Scope* doesn't list (the row asks for it): one rule each, nothing else.
- **Differences from 4.2.0 that the AC-6 list doesn't name:** 
  - AC-34: `datepicker--label-de`, `input--beside-a-long-text`, `table--with-filtering`, `notification-center--touch-targets` and `--priority-on-unread-rows` at 360 px show „…“ in place of a cut letter.
  - AC-37: `stepper--in-columns-de` at 1280 px (steppers of 576 to 584 px). It has no long word, but the shorter line between the steps gives the texts room: they stand on one line instead of two, the cards are 18 px lower. `stepper--checkout-flow` at 1280 px (600 px wide): the letters move by less than 1 px (`hyphenate-capital`). Without the shorter line „Kostenstelle“ still breaks inside at 608 px.
  - Not the kit: the clock in `log-viewer` (7 stories), edges of 1 px with a difference of at most 17 of 255 (assignment, combobox and range in a dialog, select, confirm dialog, drawer, command palette).

## Gates, on `c29d3455`
| Gate | Result |
|---|---|
| Lint with typecheck | 0 errors, 165 warnings (as in 4.2.0) |
| Jest, all touched folders, their users, `src/styles`, `src/testing` | 184 suites, 4,304 tests, green |
| Production build, `check-entries.mjs` | ok; PASS 34 of 34: no entry reads more of the CDK than in 4.1.0. Ran on `902ccbca`; since then two story files changed |
| Storybook | ok, frozen as above |
| Shots, 337 stories, 360 and 1280 px, light and dark | 1,348: 1,261 as in 4.2.0, 32 new (8 stories), 55 differ (causes above). `tmp/story-shots/094/wp3` |
| axe, 11 new and changed stories | 0 violations in 66 shots (360, 700, 1280 px, light and dark) and in 11 with forced colours |
| Right-to-left, 4 stories at 200 % and 640 px | page +0, nothing outside |
| Full Jest, `test:tools`, demo, consumer check | not run, left to the joined state |

## Shared files
- `styles/density.large-text.spec.ts`: file upload and stepper join the readers of `enlarged-text`; the count in the title is 43 + 2. Whoever joins later adds up.
- `internal/overlay/index.ts`: one line (`fieldListLayer`).

## Changelog draft
**Added**

- **`lc-combobox startAtChoice`**: opens the list at the choice, as `lc-select` does, for a single choice from a given list. The list shows every option until the user types, with the choice marked; the arrow keys start at it, and typing replaces its text instead of adding to it. `showArrow` includes it. Off by default, no effect with `multiple`.

**Changed**

- **One layer per click**: with the list of `lc-select`, `lc-combobox`, `lc-datepicker` or `lc-date-range-picker` open in an `lc-popover`, `lc-modal` or `lc-drawer`, a click beside both closes only the list. The next click closes what is around it. Before, one click could close both. Escape has always gone in these two steps.
- **A placeholder wider than its field ends in „…“** in every field of one line; before, it was cut inside a letter. While the field has the focus, Chrome and Safari show it without the dots. A value that is too long is cut as before.

**Fixed**

- **`lc-combobox`, the text after leaving the field**: a single choice shows its label again when the focus leaves the field with other or no text in it. Before, the text stayed although the value was still the old one, so a form saved a choice the field didn't show. `queryChange` emits the label once when it comes back; a page that filters `options` itself treats it as "no filter". Text without a choice stays, and the × clears the value.
- **`lc-combobox`, ArrowUp** with nothing highlighted goes to the last option; it went to the last but one.
- **`lc-stepper` in a crowded row** (608 to 840 px): long labels get a hyphen instead of breaking inside a syllable, and the lines between the steps give way first, so more text stays on one line. Wider rows and the compact form are as before.
- **`lc-stepper orientation="vertical"` with enlarged text**: two steppers beside each other keep to the page. On a 360 px phone with text at 200 % they were 156 px wider than the window. A label with little room stands below its circle.
- **`lc-file-upload` beside a long text with enlarged text**: the field gets as narrow as the other fields (118 px on a 320 px phone with text at 200 %); before, it asked for 216 px, with `variant="image"` for 320 px, and the page ran out of the window.

No API breaks.

## Open points
- **Designer:** are the label below the circle (AC-38) and the shorter line in a crowded row without long words (AC-37, `stepper--in-columns-de` at 1280 px) right, and the wider meaning of `queryChange` for pages that filter themselves (the consequence above)?
- `loadOptions`: after the label has come back, the list opens with the results of the abandoned text until the user types (with `showArrow` since 4.2).
- ArrowUp in a **closed** combobox moves a highlight nobody sees, and Enter then chooses it (read from the code, older than 4.2). `lc-select` opens the list.
- The label of `lc-tag-input` doesn't break: „Schlagworte“ runs over a column of 128 px at 200 % text (seen in the new story, older than 4.3).

## For the memory
- Angular's debug API is off in the static Storybook. A page with inputs of your own: `esbuild` over `dist/libs/angular-ui-kit/fesm2022` with `import '@angular/compiler'` (JIT, seconds).
- A story whose `play` opens a list waits for `.cdk-overlay-backdrop` before it clicks beside; it is there from the next frame on. A failed `play` still ends in the phase `finished`.
- `eslint` can't parse a component template with `${…}` in it; Jest and `typecheck` can.
