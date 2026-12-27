# Review 092, part b1: card, next-step card, small dialog, toast, progress bar and ring, contrast

## Round 1 — 2026-12-27, commit `20fc475a` (rebased as `54224f4b`)

- **Reviewed:** the kept Storybook `tmp/092/storybook-b1` against [design-b1.md](design-b1.md) and [design-b6.md](design-b6.md) §5, in Chromium, the new rules also in WebKit and Firefox. The rebases changed no component file of this part, so the round counts for `54224f4b` too. AC-111 to 114 and 116 follow in round 2.
- **Shots:** `tmp/story-shots/092/b1/r1/`: `new/` (18 stories × 360 · 1280 × light · dark), `old/` (the stories of 4.0.0, full page), `dialogs-sheet.png`; 12 pictures opened, the rest measured. Scripts and logs: `tmp/092/b1/rv/`.
- "@200" = 200 % text at 360 px. Pairs of ratios are light / dark.

| AC | Result | Evidence |
|---|---|---|
| 13 | pass | „Kein Vertrag“ and „Stimmt“ on one line each at 320 and 360 px, 14.2 px beside the longest label (DejaVu Sans 4.3); three buttons with „Vielleicht“ at 320 px: 4.2 px. All 48 px high |
| 14 | pass | Root 16: one line with an ellipsis. Root 24 and 32: two lines, then the ellipsis; the badge keeps its width (49, 65.3 px); the whole title in `title`. Link and collapsible title still take the click |
| 15 | pass, but R-B1-1 | 220 px search at 360 px: 12.4 to 14.2 px under the title, 13.4 px above the body, beside the title from 600 px, the same in RTL |
| 16 | pass | Three texts at 320, 360, 1024, 1280 px and @200: 0 px change (208 px; at 1280 card 128, row 112; @200 416). Without the hook 144 to 183 px |
| 17 | pass | Line 8 px under the buttons, 0 px off their start edge; `aria-describedby` points to it, no `title`, no tooltip; it goes when the button is enabled; a projected button the same |
| 18 | pass | Note 8 px under the buttons, start edges equal, also in RTL. The row at 1024 px grows from 80.5 to 107.5 px, which is the line and its gap |
| 19 | pass | 1 px `--lc-mark`, box as high as its neighbour's, no tint, no ARIA state. On the page 5.96 / 8.75, card 6.31 / 6.88, hovered 5.78 / 6.10; forced colours 2 px `Highlight` |
| 31 | pass, but R-B1-2, R-B1-4 | No lines; title 18 px, 16 by the hook; title to text 14.3, text to buttons 21, buttons to edge 18 px = side padding; 30 px lower than with lines. Focus in the field or on the ×, back to the opener |
| 32 | pass | @200: 60 characters and „Rückgängig“ whole, × 28 px from the end edge (4.0.0: up to 246), also in RTL; action 6.31 / 6.88. 100 % text as in 4.0.0 |
| 59 | pass | Edge on the page 4.01 / 5.81, card 4.25 / 4.57, soft tones ≥ 3.56 / 3.62, band ≥ 5.28; fill on the track ≥ 3.16 / 3.08, primary 5.21 / 5.15; forced colours: 1 px outline |
| 60, 61 | pass | The values in design-b1 §4 stand, nothing to change |
| 83 | pass | Glyph on its tile, accents 0 to 6: ≥ 3.83 / 5.30. Icons in a badge or a button keep their colour (≥ 4.95), a bare one stays `--lc-ink-3` |
| 84 | pass | Picture at the start edge (RTL: at the end side), 14 px to the title, tops equal with a subtitle, centres ≤ 0.4 px apart without; a click on it opens or toggles the card, the star button does only its own; 44 × 44 px at 360 px; @200 the title goes below over the full width |
| 85 | pass | `secondary` on the selected entry of the light frame ≥ 4.54 / 4.97 at rest, hovered, pressed; pressed `ghost` with a tone ≥ 4.58 |
| 98 | pass | List, table and gantt chart in a component: border, corners, ground, sides, heights and text as directly in the card (360 light and forced colours, 1280 dark) |
| 106 | pass | 14 px between the parts (`roomy` 20; below 768 px it becomes 14 after the join, AC-81), 0 without the hook; distances to head and footer unchanged; no gap in a closed card |
| 107 | pass | Table 0 px off both edges, also in RTL, its text in line with the title; as the last part 0 px above the edge, with the card's corners. `lc-list flush` follows after the join |
| 1 | pass | The 18 new stories at 320 (also RTL), 360, 1024 and 1280 px, and at 320 and 360 px @200: page = window, no part past it |
| 2 | pass | Rows 19, 32, 59, 83, 85; forced colours on card, dialog, bar and ring |
| 3 | **fail** | R-B1-2, R-B1-3: open dialogs. Else nothing is cut or covered (13, 14, 16, 32, 84) |
| 4 | pass | Every new text comes from the page. German stories with long words; RTL in 15, 18, 31, 32, 84, 106, 107 |
| 5 | **fail** | R-B1-4. axe 4.14: 0 violations in the 18 stories (360 · 1280 × light · dark) and with both dialogs open. Hit test of their 59 controls at 360 px with touch: the others have 44 px or more, but for the inside of a field (42 px and its 1 px line) and the toggle in *Backlog*, both as in 4.0.0, and the bars of the Gantt chart (AC-73) |
| 6 | pass | All 1,563 stories of 4.0.0 compared: 5,703 of 6,252 shots identical. From this part: the edges of bars and rings in 21 stories (AC-59), `equal-inline-footer-cases` at 1280 (AC-13), the × in `layout-app-shell--toasts-in-the-shell-large-text` at 360 (AC-32; x 27 → 245, nothing else moves). The rest: the 86 stories Part A changed (`build-a.md`), raster of at most 20 of 255, and stories that never hash equal (chat, log viewer, `icon--all-icons`). No story stands in the light frame, so K4-15 rests on row 85 |
| 8 | pass | Names, types, defaults, JSDoc, argTypes and exports as in design-b1 §2; sample content is the fictional company |
| 7, 9 | open | Prerendered HTML, gates and `build-b1.md` come with the join |

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| R-B1-1 | should-fix, a mistake of my design | `components-card--search-in-head-de`, 320 px, „Feldgruppen“: a control as wide as its line, without `headerActionWrap` | 12 px or more under the title, 13.4 above the body | 0.4 and 1.4 px, and the toggle is only 20.5 px high to touch (with the fix 32.5, as 4.0.0 has it with `headerActionWrap`) |
| R-B1-2 | should-fix (WCAG 1.4.4) | `feedback-modal--small-without-dividers-de`, 360 px @200; as in 4.0.0 also `--return-focus-to`, `--initial-focus`, `form-combobox--focus-on-open`, `form-textarea--focus-on-open` | Both buttons inside the dialog | „Abbrechen“ starts 40.6 px outside the window, and nothing scrolls to it; in the older ones 41.6, 38.1, 14.7 and 92.2 px |
| R-B1-3 | should-fix (WCAG 1.4.4) | `lc-confirm-dialog`, 360 px @200, as in 4.0.0: `--real-use`, `--return-focus-to`, `--initial-focus-cancel-de` | The same | „Abbrechen“ 66, 48.5 and 68.9 px outside the window. The English pairs fit |
| R-B1-4 | should-fix (44 px, AC-5), a mistake of my design; the developer found it | `feedback-modal--small-without-dividers(-de)`, 360 px: the × | 44 × 44 px to touch, as with lines | 44 × 42: the body lies over the last 2 px. I had measured the box, not the hit area |

### The fixes (each tested by injection in the built stories)

All four were built on the branch during the review. I read them in the diff and they match; the check in a build follows in round 2.

| # | Rule | Commit |
|---|---|---|
| R-B1-1 | The two lines marked "corrected" in design-b1.md, AC-15 | `e397b767` |
| R-B1-2 | `flex-wrap: wrap` on the 13 footers in a row of `modal.stories.ts` and the one of `combobox.stories.ts` and `textarea.stories.ts`; JSDoc of `lc-modal` and *Key Features* say how buttons stay side by side on a phone. Not a rule of `lc-modal`: it would also move buttons below a text that wraps beside them today | `1d2b9883`, `5f831988` |
| R-B1-3 | `flex-wrap: wrap` in `.lc-confirm__footer`, with a spec that reads it | `1d2b9883` |
| R-B1-4 | `z-index: 1` on the head, the line marked "corrected" in design-b1.md, AC-31: 44 × 44 px, also in RTL. It covers nothing, because the body clips at its own edge | `f1409f38` |

**Changelog:** R-B1-3 under *Fixed*, with one sentence for footers copied from the stories.

**Round 2 looks at:** `search-in-head-de` at 320 and 360 px (12.4 and 13.4 px); the ten dialogs of the stories above at 360 px @200 (0 px outside; at 100 % as before); the × of both dialogs without lines by hit test; AC-111 to 114 and 116; the list card in `body-gap` (`bf7b22ba`); on the joined state AC-101 and `roomy` below 768 px (AC-106).

### Deviations from the design: all accepted

| # | Deviation | Why |
|---|---|---|
| 1 | `min-height-de`: the row is 800 px wide instead of 992 | at 992 every message fits on one line and the story would prove nothing |
| 2 | Text of `action-large-text-de` | the design was wrong: in 4.0.0 the × stood 43 px off the edge beside the long action, alone at the start only beside a shorter one |
| 3 | `header-start(-de)` in plain markup | the MCP then shows the whole snippet |
| 4 | List card of `body-gap` later | design-b6 §5 says so; it is in since `bf7b22ba` |
| 5 | `surfaces.mdx`: one more sentence; two customers in *Highlighted* with their English names | reads better, and the names are those of `sample-data.mdx` |

Every changed assertion has its reason in the commit message.

### Notes

- **AC-6 list, for the spec:** CC-13 · CC-15 (missing there) · 091-n2 (a card that shrinks to its content can get narrower) · CC-5 (every bar and ring, also in `lc-summary-band` and `lc-file-upload`) · K4-10 (also the built-in `icon` and icons in other components) · K4-15 (selected entry of the light frame, pressed buttons with a tone, `secondary` hovered and pressed, a hovered toggle that is on) · AC-32 (the × of a wrapped toast from 125 % text) · R-B1-3 (the answers of `lc-confirm-dialog` wrap). CC-7 and CC-8 change nothing.
- **Backlog:** the follow-up and the list in design-b1 §7 stand. New nits, both as in 4.0.0: beside a title the 44 px control stands 1.4 px above the body, the 32 px one 7.4 · the title of a collapsible card whose action wraps below it is 32.5 px high to touch (`header-action-wrap`); its layer could start 12 px higher, in the padding of the card.
- **Not looked at:** the demo (settings dialog with `size="sm"` and `[showDividers]="false"`), read in the diff only.

**Verdict:** changes requested; all four are built, nothing else is left to do from this round

## Round 2 — 2026-12-27, commit `f1409f38`

- **Reviewed:** the kept Storybook `tmp/092/storybook-b1-r2` (this part on the joined state `638fa05c`) with [build-b1.md](build-b1.md), against design-b1.md and design-b6.md §5. Chromium; the cards of rows 111, 112 and 116 also in WebKit (936) and Firefox (520), 0 faults.
- **Shots:** `tmp/story-shots/092/b1/r2/`: `new/` (13 new or changed stories × 360 · 1280 × light · dark, with axe), `old/` (92 older stories against round 1), `ac116-sheet.png`; 10 pictures opened, the rest measured. Scripts and logs: `tmp/092/b1/r2/`.

### The findings of round 1: all closed

| # | In the build |
|---|---|
| R-B1-1 | `search-in-head-de` at 320 and 360 px, also RTL: 12.4 px under the title, 13.4 above the body; the toggle is 32.5 px high to touch |
| R-B1-2, R-B1-3 | 48 open dialogs at 320 and 360 px @200: no button past an edge, none cut; at 100 % as in round 1 |
| R-B1-4 | The × of both dialogs without lines: 44 × 44 px by hit test, also RTL |

### Criteria

| AC | Result | Evidence |
|---|---|---|
| 101 | pass | Seven stories at 320, 360, 390, 1024 and 1280 px, root 16 and 32, both densities and directions: 2,080 buttons, each as wide as the actions area (0 px off), at least 44 px high, none cut. The long pairs stand on two lines at 360 px (242 px) |
| 106 | pass | 14 px between the parts in `compact`, and in `roomy` below 768 px (320, 360, 767, 360@200); 20 px in `roomy` from 768 px on. Head (6 px) and footer (17 / 22 px) as without the hook, no gap in a closed card |
| 107 | pass | The flush list like the table: 0 px off both edges of the card, its text in line with the title, also in RTL. The table as last part ends on the card's edge |
| 111 | pass | Buttons 14 px under the text (`roomy` from 768 px: 20), 0 px off its start, each as wide as its label, the primary first; reason and note 8 px under them; the × keeps its corner; `below` wins over `row`. The field of a 576 px card has 490 px instead of 361. 360 cards at 320 to 1280 px and 240 at set widths of 276 to 1,280 px, both densities, RTL, @200: 0 faults but for R-B1-6 |
| 112 | pass | Under the title everything has the full width of the card: 250 px at 320, 290 at 360 px, the same @200; the smallest is 220 px (320 px @200 in `actions-below-cases`). The title goes under the tile only where a word doesn't fit beside it (the third card of `actions-below-large-text`, @200 "maintenance" beside the ×); no title and no label is cut |
| 113 | pass | Row 6 at 360 and 1280 px. At 320, 768 and 1024 px the parts of the 27 stories of 4.0.0 keep their place, size and colours, but for AC-101 (the buttons of four stacked stories), AC-116 (`soft`, `form-in-body`) and AC-81 (`field-large-text` at 320 px). The new rules read only the actions slot, the note and the reason, never the body; JSDoc and argType describe both narrow layouts |
| 114 | pass, R-B1-5 | `min-height-de`, also its `below` card: 0 px change over the three texts at 320 to 1280 px. @200 the cards grow (416 to 598 px), nothing is cut |
| 116 | pass | 576 cards, 320 to 1280 px, @200, both densities, RTL: the button is as wide as its line (`soft` 242 px at 360, 1,162 at 1280; `form-in-body` 242 and 354), 14 px under the text (`roomy` from 768 px: 20), and the second action keeps its width on a line of its own. `fullWidth="mobile"` up to 480 px, from 481 px as wide as its label (113.6 px). In a row from 44rem 106.1 px, as without it. Height and colours as in 4.0.0 |
| 1, 3 | pass | 156 views at 200 % text (320, 360, 1280 px, both densities and directions) and every view above: page = window, nothing cut |
| 2 | pass | Every text ≥ 5.44 / 5.50, in `body-gap` ≥ 7.72 / 6.89. Focus: 2 px mark on every stop, in the order of the markup |
| 5 | pass | Hit test of 376 controls at 320 and 360 px, root 16 and 32: 44 px or more, but for the inside of a field (row 5 of round 1). axe 4.14: 0 violations in 52 shots |
| 6 | pass | 354 of 368 older shots as in round 1. The others: `soft`, `form-in-body` (8, AC-116: only the button and its line), and at 360 px `field-large-text`, `card--page-card-large-text`, `card--density-paddings-large-text` (6, AC-81) |
| 4, 8 | pass | No new built-in text; names, types, JSDoc and argTypes as designed; German stories with long words, RTL in 101 to 116 |
| 7, 9 | pass for this part | The layouts are CSS alone, no script measures; the gates of the part are green in build-b1.md. Prerender, demo guard, consumer check and the full test run belong to the joined state |

### The points of the build

| Point | Answer |
|---|---|
| build-b1.md, 1: two `fullWidth` buttons in a row | Keep. The boxes are those of 4.0.0 (257.1 px each, one below the other, card 124 px high), AC-116 leaves the row alone, and *Moving to 4* says how two stand side by side |
| build-b1.md, 2: `min-height-de` with four lines | Keep. The hook is a smallest height: 197 px instead of 192 at 1024 and 1280 px, nothing is cut, and the three texts of the story hold |
| build-b1.md, 3: the × at 200 % text | Keep for 4.1.0, it is as in 4.0.0; R-B1-6, nit |
| Wider fields: with `below`, and from 30rem on above a `fullWidth` button (377.6 → 472 px in a card of 560 px) | Intended: the button no longer takes a column beside the field |
| Every `fullWidth` button has a line of its own, so `soft` and `form-in-body` change | Intended, AC-116 |
| The other deviations in build-b1.md, and its two changed specs "not in §7" | Accepted, each for the reason given there |

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| R-B1-5 | nit | `min-height-de` with `roomy` from 768 px on | Cards that keep their height | The story's values are those of `compact`: with the longest text card 1 has 156.5 instead of 128 px, the row 114.5 instead of 112. Fix: one sentence in the story and at the hook, "with `roomy` the longest text is higher" (10rem and 7.25rem here) |
| R-B1-6 | nit, as in 4.0.0 | × of `lc-next-step-card` @200 (mixin `parts.close`, so `lc-toast` too) | 44 px to touch, inside the card | 88 px, which reach 16 px past the card at the end and at the top. In the stories it covers no other control (92 checked). The page gets wider only where the card stands less than 16 px from the window's edge (4 px in a test at 12 px; the stories have 32). Fix in the mixin, for the two components that pass a slot of 20 px: `min(var(--lc-touch), 44px)` for the target and `min(2rem, 32px)` for the hover plate, as the glyph keeps its 20. Tried in the browser: 44 × 44 px inside the card @200, nothing moves at 100 % |
| R-B1-7 | nit | changelog entry of AC-116 | How to keep the look of 4.0.0 | Not said, although the button of a wide card leaves the end of the row (1,162 px wide at 1280). Add: "Leave `fullWidth` out where the button should stay at the end of a wide card." |

### Notes

- **AC-6 list, for the spec:** nothing new. AC-116 and AC-81 are on it.
- **Changelog:** I read the entries in build-b1.md against the design and the measurements; the figures hold. R-B1-7 is one sentence more.
- **Backlog:** R-B1-5, R-B1-6.
- **Open for the review of the joined state:** the demo's settings dialog (`size="sm"`, `[showDividers]="false"`). Nobody has looked at it in a browser yet.

**Verdict:** approved
