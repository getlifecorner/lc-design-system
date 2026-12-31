# Review 094, WP3: Fields

## Round 1 — 2026-12-31, commit `c29d3455`

Storybook `tmp/094/storybook-wp3`; 4.2.0 from `tmp/093/storybook-final`. Test pages, scripts and logs: `tmp/story-shots/094/review-wp3/` (Chromium). "360@32" is a window of 360 px with text at 200 %.

| AC | Result | Evidence |
|---|---|---|
| 34 | pass | `long-placeholder`, `-de` at 360@16, 360@32, 320@32 and 1280 px: `ellipsis` on every empty field, page +0; the value keeps its cut, as stated |
| 35 | **fail** | (a) and (b) right: list with all options, choice marked, text selected (`start-at-choice-de`). (c) reaches the plain field and emits (R-3-1, R-3-2). API name, type, default and argType as in design §2 |
| 36 | pass | `select--in-a-popover`, own run: select, combobox and range, each by click beside and by Escape: the first closes the list, the second the popover, 6 of 6; after Escape the focus is on the field, then on the button |
| 37 | pass | `long-words-in-the-row`, `in-columns-de`, `horizontal-de`, `default` at 12 row widths from 576 to 900 px: nothing over the edge, never higher than 4.2.0 |
| 38 | pass | `vertical-in-columns-de` at 360@32 and 320@32: page +0, circles 64 px, labels 106 and 86 px wide inside the card |
| 39 | pass | `beside-a-long-text-de` at 320@32 and the English one at 360@32: page +0, nothing outside the window |
| 40 | pass | Read in the code and its spec: from no highlight, ArrowUp takes the last row; with `startAtChoice` the choice |

### The three decisions
1. **Shorter line between the steps in a crowded row: yes, as built.** Its only effect is room for the texts. `in-columns-de` at 576 to 608 px: 65 instead of 83 px high, descriptions on one line, lines 14 to 30 px instead of 32. `horizontal-de` at 576, 640 and 760 px: 18 to 21 px lower. From 807 to 808 px, where the rule ends, no line jumps (129 → 130, 42 → 42, 47 → 48 px). 12 px still read as a line between two circles.
2. **Label below the circle at 200 % text: yes, as built.** Circle, label, line, next circle read as one column; at 100 % the label stays beside the circle (x 77 px). „Umfa/ng“ and „Bepfl/an-/zung“ in 86 px have no better place to break; AC-38 allows them.
3. **`queryChange` when the field is left: no, emit nothing, and leave the plain field alone.** Reasons below; the design was wrong here, not the build. `design.md` §1, §2, §3.4, §8, §9 and the row in the spec's *AC-6 list* are corrected.

### `queryChange`: what a page gets
When an option is **chosen**, 4.2.0 emits no `queryChange`, and neither does 4.3. So no page gets the label as a query today. Measured with a field on „4713 Bauleitung“ of six options; "list" is what opens on the next click.

| Page | The user, then leaves | 4.2.0 | 4.3 as built (label) | If it emitted `''` | If it emitted nothing |
|---|---|---|---|---|---|
| **Plain**, page keeps the typed text | chooses „4715 Einkauf“, adds „ b“ | field and page „4715 Einkauf b“ | **text lost** in both | text lost | field and page differ |
| Plain, page filters `options` | empties | list of all six | list of one | list of one | list of one |
| Plain, its server searches names only | types „Ein“ or empties | „Einkauf“, or all six | **„No results“** | list of one | „No results“, or one |
| **`showArrow`**, page filters `options` | empties | all six, choice marked | **list of one** | all six | all six |
| `showArrow`, server searches names only | types „Ein“ or empties | „Einkauf“, or all six | **„No results“** | all six | as 4.2.0 |
| `showArrow`, page puts its options back on `touch` | types or empties (after choosing: all six everywhere) | all six | **list of one**: the event comes 200 ms after `touch` | not run | all six |
| `showArrow` or `startAtChoice`, page sets the value to `null` on an empty query | types „Ein“ | value stays | value stays | **the choice is lost** | value stays |

- **Plain field: yes, pages that work today would be worse off, whatever it emits.** Free text after a suggestion is what the class documents, and `queryChange` is the only way to read it. No input brings it back; `[value]="null"` with `controlled` loses the text too. AC-35 itself says "Off: … unchanged".
- **`startAtChoice`, `showArrow`: nothing.** That is what `showArrow` does in 4.2.0. The label makes a list of one or none; `''` can't be told from a user who emptied the field. The cost: a page that filters `options` itself and doesn't use `touch` opens with the list of the text that is gone, as with `showArrow` in 4.2.0. It needs `(touch)` for a chosen option anyway; with it every case opens all six.
- The known consumer binds no `queryChange` (8 templates, `value`/`valueChange` only). Its fields with a given list get the label back, and the marked choice, with one attribute: `startAtChoice`.

### Findings

| ID | Severity | Where | Actual | What to build |
|---|---|---|---|---|
| R-3-1 | **must-fix** | `combobox.component.ts`, `onPartBlur`, `settleText` | Without `startAtChoice` and `showArrow`, leaving the field replaces the user's text with the label | Only for `startsAtChoice()`; the plain field exactly as in 4.2.0: text stays, no timer, no event. Put the last lines of `combobox.arrow.spec.ts` back (`leave()`, text still „4712 SalesSa“) with their old test name |
| R-3-2 | **must-fix** | same | `queryChange` emits the label, also with `showArrow`, which emitted nothing in 4.2.0 | Set the label back, emit nothing. `combobox.start-at-choice.spec.ts`: `startAtChoice` and `showArrow` with `''`, „Sa“ and an added text expect `queries` = what was typed; the plain field expects the text to stay; one new test: a page that filters on `queryChange` and resets on `touch` opens all options after typing, emptying and choosing |
| R-3-3 | **should-fix** | JSDoc, argTypes, story, changelog draft | They describe the behaviour of R-3-1 and R-3-2 | JSDoc and argType of `startAtChoice` and JSDoc of `queryChange` as in design §2; `value` as in 4.2.0. Story `start-at-choice-de`: on the left the label comes back, on the right the text stays. Changelog: the *Fixed* entry "the text after leaving the field" goes; *Added* says that the text of the choice comes back, and names `touch` for pages that filter themselves |
| R-3-4 | nit | `search-input--long-placeholder-de` | The story has no `lang="de"` (the nearest `lang` is `en`), so its German labels can't hyphenate | `lang="de"` on its wrapper |
| R-3-5 | nit, backlog | `lc-tag-input` label, 360@32 | „Schlagworte“ ends at x 177 px, its column at 160, the next label starts at 176. Older than 4.3 | Not here: `mix.field-label` has no break rule, and twelve fields use it. `overflow-wrap: break-word` with `mix.hyphenate` in the mixin (tried on this label: ends at 154 px, two lines) |
| R-3-6 | nit, backlog | `loadOptions` with `startAtChoice` or `showArrow` | After emptying and leaving, the list opens with „No results“ under a set choice; after typing, with the results of the text that is gone. As `showArrow` in 4.2.0 | Not here: load for the label again, or keep the list closed until the user types |
| R-3-7 | nit, backlog | closed combobox | ArrowUp and ArrowDown move a highlight nobody sees, Enter takes it (the developer's note, read in the code) | Not here: open the list, as `lc-select` does |

**Verdict:** changes requested (R-3-1, R-3-2, R-3-3; R-3-4 along the way). Everything else in WP3 is approved and needs no second look. Round 2 checks only the combobox: its two specs, the story texts and the table above on the new library build.

## Round 2 — 2027-01-01, commit `8e55cf4f` (combobox only)

| ID | Result | Evidence |
|---|---|---|
| R-3-1 | fixed | `settleText()` starts only with `startsAtChoice()` and is the `reset()` of 4.2.0. `combobox.arrow.spec.ts` has no difference from `a7917d10`. Own sample: „4715 Einkauf“ chosen, „ b“ added, left: field and page „4715 Einkauf b“, as in 4.2.0 |
| R-3-2 | fixed | No event on leaving in my 17 cases on the new build. Server that searches names only, plain and `showArrow`: 8 of 8 as in 4.2.0. `startAtChoice` with a reset on `touch`: 4 of 4 open all six, the choice marked. `startAtChoice`, page clears its value on an empty query: „Ein“ typed and left keeps the choice |
| R-3-3 | fixed | JSDoc and argType as in design §2, `value` as in 4.2.0. The story says: left the label comes back, right the text stays. The *Fixed* entry is gone from the draft, *Added* names `touch` |
| R-3-4 | fixed | The wrapper has `lang="de"` |
| AC-35 | **pass** | Specs run here: 67 of 67 (`start-at-choice`, `arrow` and one more file of the name) |

The developer's 56 cases are not repeated; my samples agree with them. R-3-5 to R-3-7 stay for the backlog.

**Verdict:** approved. WP3 can be joined.

## For the memory
- `lc-combobox` emits `queryChange` only for typed text: not on a choice, the × or a reset. A page that filters `options` itself puts them back on `touch`.
- "No spec pins it" needs a grep of the specs *and* of what the class docs promise (free text) before a behaviour is called a bug.
- A consumer's page around a built library: `esbuild` with `@angular/compiler`, one bundle per variant of the emission; `app/build.mjs` and `run.mjs` in the folder above.
