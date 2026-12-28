# Review 093, WP5: menu, popover, tooltip, gallery, card, toast, confirm dialog, button, alert

**Verdict: approved after round 2** (2026-12-28). All findings of this package are fixed, no new must-fix or should-fix. Two nits go to the backlog. R-5-2 (`lc-list`) is reviewed with WP1.

## Round 1 — 2026-12-28, `ebe8bd34..51469060`

- **Reviewed:** `tmp/093/storybook-wp5` against `tmp/093/storybook-4.1.0`, `build-wp5.md`, `design-records.md` (AC-110 to 114, 127), the code of the folders where a finding needed it.
- **How:** own measurements at 360 and 1280 px and at 320 px with 200 % text ("320@32"), light and dark, RTL and forced colours, with real pointer and keys; 12 pictures. Chromium, plus Firefox and WebKit for AC-110 and AC-112. The gates were not repeated. Scripts and logs: `tmp/story-shots/093/review/wp5/`.

| Row | Verdict | Evidence |
|---|---|---|
| AC-110 panel in a scrolling dialog or list | pass | 1280, 360 LTR and RTL, 320@32, forced colours, with motion: popover and menu whole (4 of 4 corners), focus on the trigger, follow a scroll of 20 px, the body's scroll height as closed, page +0. Escape closes the panel, the next one the dialog. The menu closes when its trigger leaves the view. A select inside a raised popover opens above it. WebKit and Firefox the same at 360 |
| AC-76 gallery | pass; **state after closing by code → R-5-5** | The whole window at 1280, 360, 320@32; focus kept inside; Escape closes the picture only, focus back on its thumbnail, the dialog keeps the page lock |
| AC-112 toast | pass; **"Undo" at 320 px → R-5-6** | „Rückgängig“ at 360: message 250 px, action and × (44 × 44) below, toast 113.5 px. Between them 0, 3, 6, 12 px at 100, 125, 150, 200 %. Nothing cut, also with a long label and without the ×; RTL the same; page +0 in three engines |
| AC-72, 73, 111 card head | pass | Controls 0 px past the card at 320, 360, 768, 1280 and 320@32. Badge one line (33.6 px). Hook: 1.4 → 7.4 px on a phone, 5.4 → 11.4 at 1280. Toggle on touch at least 44.5 px |
| AC-74, 127 | pass | The accent line stays at rest, hover and pressed. Total and list 1 px from every edge, 360 and 1280, LTR and RTL. The popover (298 px) is the developer's value |
| AC-113 secondary on tinted ground | pass; **story → R-5-4** | Hovered, selected and total row 6.31 light, 6.88 dark at rest, hover and pressed; tones at least 6.41 and 6.21; bands, read from pixels, at least 7.33 |
| AC-114, 122 alert, toast | pass; **two older stories → R-5-7** | Title beside the icon: x 82 at 360, 386 at 1280, mirrored in RTL, page +0 at 320@32. 15 px below 1024 px, 14 px at 1280 |
| AC-68 to 71, 75 | pass | Swatches: worst text 16.6 px inside. Popover 41 to 241 px of 320 and 360. Tooltip at least 8 px from the edges on four sides, LTR and RTL. Confirm dialog without lines in one piece |
| AC-77, 78 | pass | Menu 15 px or more from the window at 360, LTR and RTL; a spec fixes the value. The sentence of the hook is in story and JSDoc (read in the diff) |

### Findings

| ID | Severity | Component | Finding |
|---|---|---|---|
| **R-5-1** | should-fix, also in 4.1.0 | `lc-popover` | Choosing an option with the pointer in an `lc-select` inside a popover closes the popover, at 360 and 1280 px, raised or not. With the keys it stays open |
| **R-5-2** | should-fix, also in 4.1.0 | **`lc-list`** `variant="card"` | A selected card has no ground (white, `--lc-selected` is 232 239 241), only ARIA tells it. Every card lacks its lower line |
| **R-5-3** | should-fix, also in 4.1.0 | `lc-card` | In forced colours a selected card looks exactly like the others (open point: **build**) |
| **R-5-4** | should-fix, new | stories `button--on-tinted-rows`, `-de` | The last step card has `tone="danger"`, which `NextStepCardTone` doesn't have: no ground, so the story shows a case that doesn't exist. Nit there: amounts break before the „€“ at 360 px, use a no-break space |
| **R-5-5** | should-fix, state also kept in 4.1.0 | `lc-gallery` | Code closes the dialog while the picture is open: the next time the dialog opens, the picture shows by itself, **in the dialog's box** (598 × 367 px at 1280, 322 × 301 at 360), and one Escape closes both: the fault AC-76 removes (open point: **build**) |
| R-5-6 | nit, my design | `lc-toast` | "Undo" at 320 px goes below, 60 → 103 px, though `design-records.md` says it stays |
| R-5-7 | nit, also in 4.1.0 | two alert stories | `floating-over-a-scrolling-page-de` 341 px and `solid-surface` 332 px wide at 320@32, by their own markup (`.story-float-table`, `figure`): let the words break, or the table scroll |

**R-5-1.** The option lies in a CDK overlay outside the popover, and that list isn't on the overlay stack, so `onDocumentClick` takes the click for one outside. Tried in the browser: with a check for a `cdk-overlay-pane` in the path of the click the popover stays open in both cases. `composedPath()`, because the option has left the document by then. Every field with such a list has the same cause; test one more (date picker) and that a click beside still closes.

**R-5-2.** The rules of the card variant lose to `--vertical.--with-dividers` (default) and to their own `background`. Tried: all four lines 1 px and equal, selected ground 232 239 241. The selectors must weigh as much as `.lc-list--vertical.lc-list--with-dividers > .lc-list__item-wrapper:last-child .lc-list__item`; hover and pressed must still win over the plain card. Forced colours need the `Highlight` bar of the other lists again (`border` of the variant removes it; not tried). It changes the lists of this variant in `display-list--card-variant` and in `on-tinted-rows`; both belong on the AC-6 list.

```scss
// .lc-list--card, every row, also :last-child and inside .lc-list__item-wrapper
background-image: none; border-bottom: 1px solid var(--lc-hairline);
// its .lc-list__item--selected
background-color: var(--lc-selected); border-color: var(--lc-mark);
```

**R-5-3.** Tried, border and a 2 px outline in `Highlight`: height unchanged (133 px), a line of 3 px in all, different from `highlighted` (2 px), and the focus ring still wins.

**R-5-4.** Drop that card, or put the danger button on `tone="warning"`. **R-5-5.** The gallery is projected content, so it outlives the dialog's view. End the state when the picture leaves the document: a `ResizeObserver` on the lightbox, and with `!isConnected` → `closeLightbox(false)`. Tried: the observer reports exactly this moment; the call itself isn't tried (the build has no access to the instance). Spec: closed by code, opened again: no picture, page lock as before. A popover needs nothing (measured): the click that opens the dialog again closes it; the menu has the same rule.

**R-5-6.** With the 15 px of AC-122 the message would keep 111.7 px, just under 7rem. Tried: `min(6.75rem, …)` keeps "Undo" beside at 320 px (toast 69 px high); „Rückgängig“ still goes below at 320, 344 and 360, everything else is equal in three engines. Adapt "7rem" in the story's text and the changelog.

### Open points of the report: decided

| Point | Decision |
|---|---|
| Selected card in forced colours · gallery keeps its state · two alert stories at 320@32 | build: R-5-3 · R-5-5 · R-5-7 |
| Menu 0 to 7 px from the left edge of the window | no change: only a panel at an `anchor` that itself stands there does this; it starts where its trigger starts and is whole. A menu at its own trigger keeps 8 px (measured with the trigger 0, 3 and 6 px from the edge, LTR and RTL) |
| „Rückgängig“ on two lines in Firefox at 360@32 | no change: nothing cut, target 194 × 106 px, × 12 px beside it; Chromium does the same at 320@32 |

### Deviations: all accepted

- **AC-112:** the developer is right, my design was wrong. `--lc-touch` is 88 px at 200 % text while the × stays 44, so the × would lie 10 px over the action. Reading the size of `parts.close` is the rule; it replaces the one in `design-records.md`.
- **AC-127** (`flushEnd`, `content-box`), **AC-113** (6.31 and 6.88), **AC-69** (Safari), **AC-71**, **AC-72** (a field keeps its row; 24 px between rows), **AC-75** (`ConfirmOptions.showDividers`), **AC-76** (order for Escape, page lock), **AC-110** (no room on either side: stays in place): each meets the goal of its row. The four changed assertions pin values the rows change.
- **Additions to the AC-6 list:** confirmed as in the table of `build-wp5.md`, with 113.5 instead of 107 px for AC-112 (15 px text of AC-122) and the menus at x 16 (AC-79). To them come the changes of R-5-2 and, with R-5-6, `with-action` at 320 px.

## Round 2 — 2026-12-28, `51dd6755..ad75f76e`, `8376e4ea..01291e73`

`tmp/093/storybook-wp5-r2` against round 1 and 4.1.0; Chromium, the keys of the gallery also in WebKit and Firefox; 6 pictures. Scripts and logs: `tmp/story-shots/093/review/wp5-2/`.

| Finding | Verdict | Evidence |
|---|---|---|
| R-6-4 gallery, enlarged text | fixed | 11 cases (320 × 640, 360 × 740, 640 × 320, 1280 × 800, RTL; root 18 to 32; caption none, short, long, very long; upright picture): 0 buttons outside, 0 covered, 0 overlaps, 44 × 44 (40.5 at root 18, where 36 px still grow with the text), arrows 48 × 48; picture whole, caption 0 px over it, no word cut, page +0 |
| R-6-4, keys at 320@32 | holds | Three engines: focus stays inside; the caption is a tab stop with a 2 px ring inside; ArrowDown and End scroll it to its end; Left and Right change the picture and the caption starts at its top; a zoomed picture pans; Escape goes back to the thumbnail and unlocks the page |
| Gallery at 100 % | as before | 7 states: buttons, arrows, bar and picture equal to 4.1.0. Only the caption is 1.5 to 4.5 px higher below 1024 px, through the 15 px text of `50fe67c4`, not through this fix |
| R-5-1 field in a popover | fixed | 360 and 1280 px: open after a choice with the pointer and with the keys, same place |
| R-5-3 selected card, forced colours | fixed | Border 1 px and outline 2 px `Highlight`, at rest and hovered; plain card without; 133 px high as before; the focus ring wins |
| R-5-4 story | fixed | Every step card has a ground; amounts on one line at 360 and 1280 px, page +0 |
| R-5-5 closed by code | fixed | 1280, 360, 320@32, forced colours: no picture, page unlocked, focus on the opener; opened again without a picture, one Escape closes the dialog |
| R-5-6 toast | fixed | "Undo" beside at 320 (69 px), 344, 360 and 1280; „Rückgängig“ below at 320 to 360, beside at 1280 |
| R-5-7 alert stories | fixed | Both 320 px wide at 320@32 |
| Empty toast stack | fixed | 24 → 0 px high in all six places at 360 and 1280; both live regions stay; a toast stands where it stood (16, 813 at 360; 440, 822 at 1280). The layout shift itself is the developer's value |

**The four additions to R-6-4: accepted.** Measuring the picture against its row, arrows of 48 px in the middle of that row, `group` instead of a second `region`, and the focus that stays in the view when an arrow key leaves the caption: each closes a gap of my fix, none changes 100 %. The three changed assertions follow from the fixes.

**AC-6 list:** `feedback-toast--with-action` at 320 px confirmed (60 → 69 px, "Undo" beside). In this build `on-tinted-rows` still shows the card list of R-5-2 without ground and lower line; its fix `e7b3ed69` came later.

**Nits for the backlog, both also in 4.1.0**

- **R-5-8, `lc-gallery`:** "Next" pressed by keyboard up to the last picture disappears with the focus on it: focus on the body, though the arrow keys work and the next Tab enters the view. Move the focus to the view, as an arrow key does now.
- **R-5-9, `lc-popover`:** a click beside both closes the list of a field and the popover around it at once. One layer per click would match Escape.

## For the memory

- The list of a field stands in a CDK overlay: for a popover around it a click there is "outside", unless `composedPath()` is checked.
- Projected content keeps its component when code closes the dialog: test every open state "closed by code, opened again".
- Contrast of a button in a gradient band only from pixels; a computed ground gives 1:1.
- Text over a picture at 200 %: check the picture's row, not the window (`cqh`), and the arrow keys once a caption scrolls.
