# Build 092, part b1: card, next-step card, dialogs, toast, progress, button

- **Branch:** `feat/4.1-part-actions`, from `4ae4ea3a`; working copy `/private/tmp/claude-501/s/848252033318/scratchpad/wt/actions`
- **Commits as joined** (`638fa05c..f1409f38`), oldest first:
  1. `f89bb8b5` card: highlighted, picture before the title, heads that never overlap (AC-13, 14, 15, 19, 83, 84)
  2. `3504ece4` next-step card: smallest height, reason of a disabled button, note (AC-16, 17, 18)
  3. `bbedf4d7` modal, toast (AC-31, 32)
  4. `4381c952` progress bar and ring, button (AC-59, 60, 61, 85)
  5. `f945b1cf` `provideSurface()` (AC-98)
  6. `a41811d6` texts of two stories
  7. `54224f4b` `--lc-card-body-gap` (AC-106, 107)
  8. `22ed3513` `actionsLayout="below"` and the full-width button (AC-111 to 114, 116)
  9. `e397b767` R-B1-1
  10. `bf7b22ba` list card in `body-gap` (AC-107)
  11. `1d2b9883` R-B1-2, R-B1-3
  12. `5f831988` the sentence on the footer in JSDoc and *Key Features* (R-B1-2)
  13. `f1409f38` R-B1-4
- **Joined:** 2026-12-27 00:49, as a fast-forward of `feat/4.1-cards-table-dialog-fields` from `638fa05c` (Part A, fields, rows, density, frame, charts) to `f1409f38`, without a conflict. The title of `styles/density.large-text.spec.ts` ("thirteen") is right at that commit
- **Storybook for the review:** `/private/tmp/claude-501/s/848252033318/scratchpad/wt/actions/dist/storybook/angular-ui-kit`, built from `f1409f38`; the dispatcher keeps a copy as `tmp/092/storybook-b1-r2`
- **Correction:** the message of the `provideSurface()` commit names the gap LK-15. It is **FI4-3**. I add commits and don't amend them, so the message stays.
- CHANGELOG.md, the version and the READMEs are unchanged; the entries are at the end of this file. No API break, no new dependency, no change of the peer range.

## Files changed

Below `libs/angular-ui-kit/src/`, each with its specs and stories.

| Files | Change |
|---|---|
| `lib/card` | `highlighted`, `[card-header-start]`, `--lc-card-body-gap`, export of `provideSurface()`; head with an action, `truncateTitle` at large text, `equal-inline` footer, icons in a muted card |
| `lib/next-step-card` | `showDisabledReason`, `[slot='actions-note']`, `--lc-next-step-card-min-height`, `actionsLayout="below"`, full-width button |
| `lib/modal` | `showDividers`, `--lc-modal-title-font-size`; a sentence on the footer in the JSDoc and the *Key Features*, and 13 footers of the stories wrap (R-B1-2) |
| `lib/confirm-dialog` | the footer wraps (R-B1-3) |
| `lib/toast` | the line of action and × at large text |
| `lib/progress-bar`, `lib/progress-ring` | line on the edge of the empty part |
| `lib/button` | tints of `secondary` and of pressed toggles, texts of `variant` and `tone` |
| `lib/internal/surface` | comments only |

**Shared files** (outside these folders)

| File | Change |
|---|---|
| `styles/_progress.scss` | ink share of the dark accent track 15 % → 7 % |
| `styles/_roles.scss` | one line: `--lc-frame-selected` 13 % / 35 % (was 14 % / 40 %) |
| `styles/role-contrast.spec.ts` | pairs of AC-59 and AC-85, tint shares |
| `docs/typography.mdx` | section "Titles": the hooks of the three titles |
| `docs/surfaces.mdx` | new section "A card in a component of your own" before "Corners", with the sentence of AC-106 at its end |
| `docs/spacing.mdx` | rule 1 of "Which one to take" (AC-106) |
| `docs/moving-to-4.mdx` | section 5: one bullet each for AC-113 and AC-116 |
| `lib/table/table.stories.ts` | one sentence in *In a card* (AC-106) |
| `lib/combobox/combobox.stories.ts`, `lib/textarea/textarea.stories.ts` | the footer of *Focus On Open* wraps (R-B1-2) |
| `tools/compat/check-angular-majors.mjs` | the expectation "collapsible card … (AC-24)" allows the span around „Direkte Zuordnung“ |
| `apps/demo/…/settings/settings-page.html` | `[showDividers]="false"` on the code dialog |

## Findings of round 1

| # | What was done | Measured |
|---|---|---|
| R-B1-1 | the two corrected lines of design-b1, AC-15; `card.header-wrap.spec` | controls of 160 to 300 px at 320 to 390 px, plain and collapsible, LTR and RTL: before 108 of 280 heads wrong (0.4 px under the title, 1.4 above the body), now 0; 12.4 to 14.2 px under the title, 13.4 above the body |
| R-B1-2 | `flex-wrap: wrap` in the 15 footers named, the sentence in the JSDoc of `lc-modal` and in *Key Features*, a line under *Fixed* | the ten dialogs of the stories named, @200: 0 px outside the window at 360 and 320 px (before 40.6, 57.1, 41.6, 38.1 in `lc-modal`, 14.7 combobox, 92.2 textarea, 66, 48.5, 68.9 in `lc-confirm-dialog`). At 100 % nothing moves |
| R-B1-3 | `flex-wrap: wrap` in `.lc-confirm__footer`, a test in `confirm-dialog.component.spec`, a line under *Fixed* | the same row |
| R-B1-4 | `z-index: 1` on the head of a dialog without lines; `modal.dividers.spec` | hit test of the × in both dialogs: 44 × 44 px (before 44 × 42). Every box stays; at 360 px the smoothing of some edges differs, by at most 45 of 255 levels |

## Acceptance criteria

Measured on the Storybook build in Chromium; AC-14, 15, 31, 32, 84, 111, 112 and 116 also in WebKit and Firefox. "@200" = 200 % text. No screen reader was used; what is said about reading comes from the accessibility tree.

| AC | Covered by | Measured |
|---|---|---|
| 13 | `card.footer-layout.spec` | „Kein Vertrag“ on one line, 122 × 48 px; room beside it 4.3 px at 320 px with DejaVu Sans, 14.2 with the system font; smallest of all cases 3.8 px. Overflow 0 |
| 14 | `card.heading-target.spec` | @200 and @150 two lines with an ellipsis, at 100 % one; badge 33.6 × 20 → 65.3 × 40 px, never squeezed |
| 15 | `card.header-wrap.spec` | 360 px, LTR and RTL: nothing covers the title. Search 220 × 44 px under it, 14.2 px below (12.4 with a subtitle or in a collapsible head), 13.4 above the body; a 36 px control 18.2 (16.4). At 1024 and 1280 px always beside the title |
| 16 | `next-step-card.row-layout.spec`, `min-height-de` | with the hook 208 / 208 / 208 px at 360 (card and row), 128 and 112 px from 1024; without it 144 / 163.5 / 183 and 80.5 / 100 / 119.5. @200: 416 / 520 / 598, grows, nothing cut |
| 17 | `next-step-card.reason-note.spec` | line 8 px below the buttons, start edges equal, card 27.5 px higher; the description is on the disabled button once, the text once per card, no `title`; gone when the condition is met. A long reason under one button wraps at 256 px |
| 18 | the same | note 8 px below, start edges equal, also in RTL and in a row |
| 19 | `card.highlighted.spec` | 1 px `--lc-mark`, 6.31:1 light, 6.88:1 dark, also hovered; as high as its neighbours; forced colours 2 px `Highlight`; no ARIA state |
| 31 | `modal.dividers.spec` | no lines, title 18 px, title to text 14.3, text to buttons 21, buttons to edge 18; roomy 26 · 23 from 768 px; @200 17 · 25 · 18. The × answers on 44 × 44 px (hit test, R-B1-4) |
| 32 | `toast.layout.spec` | @200 at 360 px: message 210 px in four lines, action below, the glyph of the × 0 px from the end edge, also in RTL (4.0.0: 42.7 px off here, 85 to 322 with shorter labels). 100 % unchanged |
| 59 | `progress-bar.edge.spec`, `role-contrast.spec`, both `on-every-ground` stories | the specs compute every pair in both themes; read in the browser by the review: edge 4.01 / 5.81 on the page, 4.25 / 4.57 on a card, at least 3.56 / 3.62 on soft tones and 5.28 on a band, fill on the track at least 3.16 / 3.08. Nothing moves |
| 60, 61 | `role-contrast`, `component-pairs` | unchanged and green; values in design-b1 §4 |
| 83 | `card.component.spec` | tile glyph `--lc-on-area`, bare icon `--lc-ink-3`, badge and button icons as their part, both themes |
| 84 | `card.header-start.spec` | 14 px between picture and title; tops equal with a subtitle, else and in every collapsible head centred (≤ 1 px); a click on the picture opens the card, on a button in the slot only the button; empty slot `display: none`; @200 title 24 px below with the full width |
| 85 | `role-contrast.spec` (864 pressed pairs), `button.tone.spec`, `button.pressed.spec` | all at least 4.5:1, lowest 4.506 |
| 98 | `card.wrapper.spec`, `in-a-wrapper` | list, table and gantt chart directly and through the wrapper: same size, every box and text ±0 px, same frame; 360 and 1280 px. The built package exports `provideSurface` from `/card` |
| 106, 107 | `card.body-gap.spec`, `body-gap` | `compact` 14 px between the parts, `roomy` 14 at 360 px and 20 from 768; without the hook 0. Table and list 0 px off both edges, their text in line with the title, LTR and RTL the same. As the last part the table ends 0 px above the edge with the card's corners (20 px); the list keeps the bottom padding (17 px, `roomy` 22 from 768). A closed card is as high with the hook as without (80 px, `roomy` 90 from 768) |
| 111, 112 | `next-step-card.below.spec`, the four `actions-below` stories | Width of the text and the field: 250 / 290 px at 320 / 360 px, 506 at 768, 490 at 1280 (`roomy` 478, 458); @200 the same on phones, 556 at 768, 540 at 1280 (`roomy` 534, 514). Buttons 14 px under the body (`roomy` 20 from 768), 0 px off the start of its text: EN 151 × 48, DE 170.3 × 48 px, at 1280 px 141.4 and 159.6 × 44, @200 at 360 px 243 and 280.8 × 58. Card EN 292 / 292 / 251 / 241.5 px high at 320 / 360 / 768 / 1280, DE 311.5 / 292 / 251 / 241.5. 0 faults in 50 cards, both densities; WebKit, Firefox and 96 lengths of title 0 faults on an earlier build |
| 113 | hash comparison; the spec allows `:has()` only on the action area | the 32 older stories at 360, 1024 and 1280 px in both themes against the build without `below` (`20fc475a`): 174 of 192 shots the same, 18 differ in three stories: `min-height-de` (new third card), `soft` and `form-in-body` (AC-116) |
| 114 | `stacked.spec`, `reason-note.spec` unchanged; `min-height-de` | third card 208 px with all three messages at 320 and 360 px, 192 at 1024 and 1280, @200 416 / 416 / 484. Tab order field, buttons, ×; × 44 × 44 px |
| 116 | `next-step-card.full-width.spec` | button as wide as its line: 242 / 442 / 906 / 1162 px at 360 / 560 / 1024 / 1280 in `soft`, 242 / 354 / 354 / 354 in `form-in-body`, @200 210 / 410 / 874 / 1130 and 210 / 354 / 354 / 354; card heights as in the design's table, both themes; 14 px under the body. `mobile`: whole line up to 480 px, own width from 481. In a row at 1280 px as wide as its label. 2,016 mixed cards; WebKit and Firefox 0 faults. See *For the designer* 1 and 2 |
| 1, 3 | all new stories | no sideways overflow at 320, 360, 1024, 1280 px and 360@200 |
| 2, 5 | `--axe`, `--touch`, `--forced-colors` | axe 4.14: 0 violations in 150 shots (25 new stories, 360, 1024 and 1280 px, both themes). Hit test of their 112 controls at 360 px with touch: 44 px or more, but for the bars of the Gantt chart in `in-a-wrapper` (AC-73) and the collapsible title above a wrapped search in `search-in-head-de` (32 px; backlog in review-b1.md). Forced colours: card, dialog, bar and ring looked at in both themes |
| 4, 8 | stories, argTypes, manifest | German and English for every criterion with text; every new input has JSDoc with `@default` |
| 7 | CSS only | all layouts hold without a script; the consumer check runs on the joined version |

**AC-101, stacked actions**, on `f1409f38`: 120 pages (six stories, 320 to 1280 px, LTR and RTL, 100 % and @200), 560 cards, 960 buttons, 0 faults. Every button is as wide as the action area (largest difference 0 px), no label is cut, overflow 0; the long pairs take two lines at 360 px.

| Width of the area, px | 320 | 360 | 390 | 1024 | 1280 |
|---|---|---|---|---|---|
| `stacked-cases`, `-de` | 202 | 242 | 272 | 402 | 319.3 |
| `disabled-reason`, `-de`, `stacked-built-in-actions-de` | 202 | 242 | 272 | 474 | 474 |
| `stacked-actions` | 202 | 242 | 272 | 354 | 354 |
| @200 `stacked-cases`, `-de` | 170 | 210 | 240 | 874 | 1130 |
| @200 `disabled-reason`, `-de`, `stacked-built-in-actions-de` | 170 | 210 | 240 | 474 | 474 |
| @200 `stacked-actions` | 170 | 210 | 240 | 354 | 354 |

## Stories for the review

- **Round 2, new:** `feedback-next-step-card--actions-below`, `-de`, `-large-text`, `-cases`, `--full-width-action`, `--full-width-on-mobile`, `--row-layout-full-width`. **Changed:** `--min-height-de` (third card), `--soft`, `--form-in-body` (AC-116), `--field-large-text` (text only).
- **Changed since round 1:** `components-card--search-in-head-de` (R-B1-1), the × of `feedback-modal--small-without-dividers`, `-de` (R-B1-4), `--body-gap` (fourth card with a flush list, AC-107); @200 at 360 px: `feedback-modal--small-without-dividers-de`, `--return-focus-to`, `--initial-focus`, `form-combobox--focus-on-open`, `form-textarea--focus-on-open` (R-B1-2), `feedback-confirm-dialog--real-use`, `--return-focus-to`, `--initial-focus-cancel-de` (R-B1-3).

## Gates

| Gate | Commit | Result |
|---|---|---|
| Specs of the 12 folders `card`, `next-step-card`, `modal`, `confirm-dialog`, `toast`, `progress-bar`, `progress-ring`, `button`, `internal/surface`, `file-upload`, `summary-band`, `table`; all of `src/styles/`; the kit-wide specs in `src/lib/` (i18n labels, touch targets, neutral content and others) | `f1409f38` | 135 suites, 2,762 tests, all passed |
| Lint with the type check of the specs | `f1409f38` | 0 errors, 162 warnings, none new (three older ones in files I changed) |
| Type check of the stories | `f1409f38` | 0 errors |
| Library build, production | `f1409f38` | passed; `/card` exports `provideSurface` |
| Storybook, static | `f1409f38` | passed |
| `check-angular-majors.mjs` | `f1409f38` | syntax only; it runs on the joined version |
| New stories: shots with axe, forced colours | `f1409f38` | 150 and 8 shots, 0 violations |
| Older stories against 4.0.0 | `1e3935d3`, before the joins | 1,100 shots, see *Stories that change* |
| The older stories with a dialog, and `field-large-text` | `f1409f38` | 76 shots, 73 the same, 3 explained there |

**Open until the joined state of the version:** the full Jest run, `test:tools`, the demo build with its guard, the consumer check and all stories against the baseline. Nobody has looked at the demo's settings dialog without lines in a browser yet.

## Stories that change against 4.0.0

275 older stories of the changed components and of table and list, 360 and 1280 px, both themes, full page, on the build before the joins (`1e3935d3`): 1,100 shots, 951 the same, 149 differ, none missing.

| Story | Reason |
|---|---|
| `charts-progress-ring` (8), `feedback-progress-bar` (7), `form-file-upload--file-states`, `-de`, `data-display-summary-band--budget-de`, `--narrow-de`, `components-button--loading-keeps-focus`, `components-card--focus-clickable-card-after-close` | AC-59: the line on the edge of the empty part, nothing moves |
| `components-card--equal-inline-footer-cases` | AC-13, and AC-11 of Part A |
| `feedback-next-step-card--soft`, `--form-in-body` | AC-116 |
| `components-card--equal-inline-footer`, `-de`; `feedback-next-step-card--stacked-actions`, `--stacked-built-in-actions-de`, `--equal-answers-stacked`, `--secondary-disabled-de`; seven tables with `size="sm"` (`compact`, `current-row-rtl-tree`, `pagination-sizes`, `sentence-head-de`, `sticky-first-column-sizes`, `touch-targets`, `tree-lazy-rows-de`) | Part A only |
| `feedback-modal--top-placement`, 360 px dark | Part A: 33 pixels by one level, the same in its build |

- None of these stories shows AC-14, 15, 32, 83 or 85: none has a cut title at large text, an action as wide as its line, a wrapped toast, an icon of another component in a muted card or a pressed button with a tone.
- `--lc-frame-selected` changes the light frame only, and no story uses it. Eight stories with a selected entry in the default frame (side navigation, app shell, bottom navigation, tabs) against Part A's build: the same.
- R-B1-2 and R-B1-3 came later: the 19 older stories with these dialogs (both dialog components, combobox, textarea) and `field-large-text` again on `f1409f38`, 76 shots: 73 the same as in 4.0.0. The other three are `modal--top-placement` (above) and `next-step-card--field-large-text` at 360 px in both themes, where the page is 900 instead of 968 px high (AC-81, `build-density.md`).

## Deviations from the design

Accepted in round 1 (review-b1.md): the 800 px row of `min-height-de`, the text of `action-large-text-de`, plain markup in `header-start(-de)`, one more sentence in `surfaces.mdx`. The rest:

| Where | What | Why |
|---|---|---|
| AC-17 | A button that is only *loading* shows neither the line nor a tooltip with `showDisabledReason` | the reason says what is missing; while loading nothing is |
| AC-106, `body-gap` | the cards stand at their own height | side by side they share the height of the highest, and the last row no longer ends at the card's edge |
| AC-116 | the sentence on `fullWidth` stands in the class JSDoc and in the component description of the stories | the MCP reads both places |
| AC-85 | the stories of the outline-primary tone name the new hover ground too | they named the old one, like *Pressed Look* |
| AC-98 | that the primary entry has `provideSurface` is read from `src/index.ts` | importing the whole kit in one Jest suite takes longer than its time limit |
| R-B1-2 | in the JSDoc the sentence has one before it: "Up to 480 px, buttons with a `slot="footer"` of their own stand one below the other." | without it the reader doesn't know what the element changes |

## For the designer

1. **Two `fullWidth` buttons in a row from 44rem:** the action column is as wide as its widest part, and a `fullWidth` button fills it. Beside a wider second button in a wrapper it has 161 instead of 114 px, over a wider note 180.5 instead of 156 px. That is what a block does; I left it.
2. **`min-height-de` with four lines at 1024 and 1280 px:** the card has 197 px instead of the hook's 192. The design's three texts hold (one to three lines there).
3. **`lc-next-step-card` at 200 % text:** the × has a target of 88 px, which reaches 17 px over the card's edge, as in 4.0.0.

## Changed assertions

| Spec | Reason |
|---|---|
| `card.collapsible.spec`, default HTML (two strings); `card.link.spec`, `titled`, `withSpaces`; `card.component.spec`, "the separators are eight text nodes" | AC-84: the empty `card__header-start` and one space before the title (design §7) |
| `card.collapsible.spec`, "icon tile, header action and chevron stay in the head" | AC-84: the head's first child is `card__header-start`. **Not in §7** |
| `card.component.spec`, muted icons | AC-83: a test of its own with the new selector (§7) |
| `card.header-wrap.spec`, "only a collapsible head with an action gets the margins" | AC-15: five selectors instead of two. **Not in §7** |
| `next-step-card.stacked.spec` (`AREA`, `SELECTOR`), `next-step-card.component.spec` (stacked rule) | AC-17: the buttons stand in `__buttons` (§7) |
| `next-step-card.row-layout.spec` | AC-16: the hook in front of `5rem` (§7) |
| `button.tone.spec`, `button.pressed.spec`, `role-contrast.spec` (tint shares) | AC-85 (§7) |
| `tools/compat/check-angular-majors.mjs`, "collapsible card … (AC-24)" | AC-84: the span around „Direkte Zuordnung“ (§7) |

New specs: `card.body-gap`, `card.header-start`, `card.highlighted`, `card.wrapper`, `modal.dividers`, `next-step-card.reason-note`, `next-step-card.below`, `next-step-card.full-width`, `progress-bar.edge`.

## Follow-up and backlog

- **Follow-up, should-fix (next bundle), design-b1 §7:** `secondary` on a row that has a tint of its own stays below 4.5:1, as in 4.0.0 (default brand: 3.78 to 4.46). Until then its JSDoc names `outline` and `ghost`.
- **Backlog, design-b1 §7:** the faint track of slider, gauge, target-bar and stepper · a `selected` clickable card loses its accent line on hover · `lc-confirm-dialog` has no `showDividers` · „Rückgängig“ leaves a toast message 110.5 px at 100 % and 360 px · three 100 px buttons in a card head run 38 px past it at 360 px (4.0.0: 52).
- **Backlog, found while building:** a long title without `truncateTitle` squeezes its badge from 33.6 to 25 px. The nits of the review are in review-b1.md, *Notes*.

## For the developers' memory

- Nx can answer a Storybook build from its cache although a story was just edited. For the last build of a part use `--skip-nx-cache`.
- `lc-card` has `height: 100%`: a story that shows cards at their own height needs `align-items: start` on the grid.
- The MCP reads only a *literal* story description; a text from a constant or a function is missing there.
- In Firefox a root size changed after the load doesn't reach `rem` container queries. Set it before the load when measuring.
- Under load a single shot can miss icons that aren't drawn yet. Repeat a single shot before looking for a cause.
- A bounding box doesn't show a target that another part covers. Test targets with `elementFromPoint` around the middle.
- A hidden element has a box of zero at 0/0. Measure visible elements only.
- A dialog footer in a story is a flex row in a `div`: without `flex-wrap: wrap` its German buttons leave the window at 200 % text.

## Changelog entries

For the writer of the changelog: the blocks go in place of the `NEXT b1` marks of `changelog-draft.md`. Clause for the intro: "cards that stand out by their border or begin with a picture, a next-step card with its buttons under the form, small dialogs without lines".

### Added

- **`lc-card highlighted`** draws the border in the accent colour, for the one card of a page that asks for something. Only the border changes: 6.3:1 to the card in the light theme, 6.9:1 in the dark one, and the system's highlight colour in `forced-colors`. The card keeps its size, has no tint and announces nothing, because it isn't `selected`. Ignored on `variant="muted"`.
- **`lc-card`: `[card-header-start]`**, a slot for a small picture before the title, such as an `lc-icon-tile`. It stands where the built-in `icon` stands and replaces it, 14 px before the title: at the height of the title when there is a subtitle, centred when there is none and in a collapsible head. In a collapsible or a link card a click on it opens the card, and a button or a link in it does its own click.
- **`--lc-card-body-gap`** (default `0`) sets the distance between the parts of a card, so a table between two texts needs no element of its own around them and keeps its rows at the edges of the card. `var(--lc-gap)` is the usual value and follows the density: 14 px, and 20 px with `roomy` from 768 px on. Set it on the card or on any element around it.
- **`provideSurface()`** in `@lifecorner/angular-ui-kit/card`, for a component of your own around `lc-card`, `lc-drawer`, `lc-modal` or `lc-popover`. A list, a table or a chart leaves its own frame out in a card, but what a page projects through such a component couldn't see the card and drew a second frame. `providers: [provideSurface()]` in the component tells it. *Design Tokens/Surfaces* has the lines, and says when to leave it out.
- **`lc-next-step-card showDisabledReason`** shows `primaryDisabledReason` and `secondaryDisabledReason` as a line under the buttons while the button is disabled, instead of as its tooltip, which no phone shows. The line is tied to its button, and a screen reader reads it once.
- **`lc-next-step-card`: `[slot='actions-note']`**, a line under the buttons that starts where they start, in every layout, also with `layout="row"`. Use it for a hint that belongs to the action, or for the reason of a disabled button of your own.
- **`lc-next-step-card actionsLayout="below"`**, for a card with a form: the buttons stand under the field they submit, at every card width, each at its own width and the primary first. Below 480 px of card width only the title stands beside the icon tile, and message, field and buttons have the full width of the card, so a field has 290 px instead of 240 on a 360 px phone and 250 instead of 200 at 320 px; in a card of 576 px it has 490 instead of 361. It goes before `layout="row"`. The default stays `inline`.
- **`--lc-next-step-card-min-height`**, the smallest height of `lc-next-step-card` in every layout (default: none, and `5rem` as before with `layout="row"`). A card whose message changes between one and three lines keeps its height, and what stands below it doesn't move: with `13rem` it has 208 px at 360 px of width, without it 144 to 183 px. With larger text it still grows.
- **`lc-modal [showDividers]="false"`** leaves out the lines under the head and above the footer and brings the title and the buttons closer to the text (14 px instead of 40 and 21 px instead of 30 with `size="sm"`), so a question of one sentence or a small form reads as one piece. Keep the lines where the body scrolls.
- **`--lc-modal-title-font-size`** (default `--lc-font-size-lg`, 18 px), the size of the title of `lc-modal`. *Design Tokens/Typography* names the hooks of the three titles that have one.

### Changed

- **`lc-progress-bar` and `lc-progress-ring`** have a line of 1 px on the edge of the empty part, so the end of the scale shows on every ground: at least 3.5:1 on the page, a card and every soft tone; the empty part alone had 1.0 to 1.7:1. The line is inside, so no size changes, and the filled part covers it. It also reaches the bars of `lc-summary-band` and `lc-file-upload`. With `accent` in the dark theme the empty part is a step darker, because the filled part had 2.5:1 on it; now it has at least 3:1.
- **`lc-card` with an action in the head**: the title is never narrower than its longest word. Where a search field has no room beside it on a phone, it takes a line of its own, at least 12 px below the title; before, it covered the title. The narrowest width of such a head is its widest part now, so a card that shrinks to its content can get narrower. `headerActionWrap` still gives the action the whole line.
- **`lc-card truncateTitle`** shows up to two lines before the "…" from 125 % text size, where one line holds only a few letters. At 100 % the title keeps its one line.
- **`lc-card footerLayout="equal-inline"`** needs 2 px beside a label instead of 8 before a button breaks its text or takes a line of its own. The labels stay centred, so the buttons look the same wherever there is room; two short answers now stay on one line at 320 px with a wide font too.
- **`lc-card variant="muted"`** no longer turns the icons of other components grey. An icon tile, a button, a badge or a chip in it keeps its colours, and so does the card's own `icon`; the icon of a tile had 1.0:1 on its tile. An icon in your own content stays quieter than the text.
- **Buttons**: a pressed `outline` or `ghost` button with a `tone` has a lighter ground, because its label had 3.5 to 4.5:1 on it; now at least 4.5:1 on the page, in both frames and on both bands. `variant="secondary"` keeps its tint when it is hovered or pressed, and its line shows the state. A toggle that is on (`ariaPressed`) deepens less when it is hovered. On a selected or a hovered row take `outline` or `ghost`: the tint of `secondary` comes on top of the row's.
- **The selected entry of the light frame** (`--lc-frame-selected`) is a step nearer to the frame, so the label of a `secondary` button on it keeps 4.5:1 (before 4.46, hovered 4.36).

### Fixed

- **`lc-toast` at enlarged text**: where the action and the × have no room beside the message, they stand at the end of the line below it, also in `dir="rtl"`. Before, that line began at the start, and the × stood up to 322 px away from the edge where it is otherwise.
- **`lc-confirm-dialog` at enlarged text**: where the two buttons have no room side by side, they take a line each. Before, at 200 % text the first one stood up to 69 px outside a window of 360 px, and nothing scrolled to it. A footer of your own in `lc-modal`, also one copied from the stories, needs the same line: buttons that stay side by side on a phone go into one element with `slot="footer"`, `display: flex` and `flex-wrap: wrap`.
- **`lc-next-step-card`: a projected button with `fullWidth`** fills a line of its own again at every card width, as up to 3.65, and with `fullWidth="mobile"` up to 480 px of window width; in 4.0.0 it was as wide as its label. A second action without it keeps its own width, on the line after or before. Two buttons with `fullWidth` stand one below the other, where 3.65 let them share a line. In a row (`layout="row"` from 44rem) the button stays as wide as its label.

### Compatibility

- No API breaks. The new inputs are optional, and the lines and classes they add appear only for values other than the default. A `Record<…>` in your code that lists every value of a type needs `below` for `NextStepCardActionsLayout`.
- **Visual baselines** move for `lc-progress-bar` and `lc-progress-ring` (also in `lc-summary-band` and `lc-file-upload`), a card head whose action has no room beside the title, `equal-inline` card footers, the icons in a muted card, `outline` and `ghost` buttons with a `tone` while they are pressed, `secondary` buttons while they are hovered or pressed, a toggle that is on while it is hovered, the selected entry of the light frame, a projected `fullWidth` button in `lc-next-step-card`, and at large text cut card titles, toasts with an action and confirm dialogs.
- **For tests that read the DOM**: the buttons of `lc-next-step-card` stand in `.lc-next-step-card__buttons` inside `.lc-next-step-card__actions`, and an empty `.lc-next-step-card__note` follows them. In the head of `lc-card` an empty `.card__header-start` stands before the title, and the title of a collapsible card, or of a clickable one with `clickTarget="heading"`, stands in a `.card__title-text` inside its button. `lc-progress-ring` has one more circle, `.lc-progress-ring__edge`, between the empty part and the arc.
