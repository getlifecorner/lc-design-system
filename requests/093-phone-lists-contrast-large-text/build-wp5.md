# Build 093, WP5: Overlays, cards and actions
- **Branch:** `feat/4.2-wp5-overlays`. **Part 1** (AC-68 to AC-78, AC-122) joined as `ebe8bd34..bd882edb`, **part 2** (AC-110 to AC-114, AC-127) as `6e831338..51469060`; Storybook `tmp/093/storybook-wp5`. **Round 2** (after the review) joined as `51dd6755..ad75f76e` and `8376e4ea..01291e73`; Storybook `tmp/093/storybook-wp5-r2`.
- **Files:** only the folders of the package. Shared: `src/docs/surfaces.mdx` (AC-76), the story of AC-110 in `modal/modal.stories.ts`, one line each in the sheets of `chat` and `section` (AC-113), one line in `styles/density.large-text.spec.ts` (R-6-4). "320@32" = 320 px wide, text at 200 %. Values: 4.1.0 → now, Chromium, unless named.
## Round 2: findings of `review-wp5.md` and `review-wp6.md`
Measured in Chromium, WebKit and Firefox; the values before a fix, the layout shift and the comparison at 100 % in Chromium only. R-5-2 (`lc-list`) is WP1's.
| Finding, commit | Fix, and what was measured |
|---|---|
| R-5-1 `1b97938c` | A click whose path holds an overlay pane is not outside the popover. Select and date picker in a popover in a dialog, 360 × 460 to 1280 × 1000, raised and in place: option, day, month and Escape keep it open, a click beside it closes it. `popover.field-list.spec.ts`: 2 of 4 tests fail on the old code |
| R-5-3 `b23252d6` | Selected card in forced colours: border 1 px and outline 2 px in `Highlight`, at rest and under the pointer; height 133.3 px as before; the focus ring wins. `card.selected.spec.ts` |
| R-5-5 `14e9e785` | A `ResizeObserver` on the picture view ends the picture when it leaves the document. 1280 × 800 and 360 × 640: after code closed the dialog no picture, page unlocked, focus on the opener; opened again without a picture. `gallery.top-layer.spec.ts`: a test each for modal and drawer, both fail on the old code |
| R-5-6 `4b289107` | 6.75rem instead of 7: "Undo" beside its message at 320, 344, 360 and 1280 px (320 px: toast 103 → 69 px high). "Rückgängig" goes below at 320 to 360 px, stays beside at 1280 |
| R-5-4, R-5-7 `ad75f76e` | The danger button stands on the `warning` card, the German amounts have a no-break space. The two alert stories at 320@32: 341 and 332 → 320 px wide |
| Empty toast stack `87bcde38` | Cause: 24 px of padding per empty stack (432 × 24 px), which moves when the shell measures its bars. Now `padding-block: 0` without a toast; the live regions stay. Shift on `/overview`, `/tasks`, `/settings` of the frozen demo, rule in the page's head from the first frame, so also in prerendered HTML: 0.0100 → 0 at 360 px, 0.0023 → 0 at 1280 px |
| R-6-4 `01291e73` | The reviewer's fix, and four additions (*Deviations*). Buttons outside the window at 320@32 and 360@32: 3 → 0, at 360 px and root 24: 1 → 0; 44 px instead of 72. Long German caption over the picture: 103 and 28 px before the fix (4.1.0: 86 and 11) → 0, cut word 33 → 0. A very long caption is at most 40vh high and scrolls: tab stop, ring inside, arrow keys to its end (345 of 345 px). Window of 740 × 360 px at root 32: caption over the picture 126 → 0. Zoom to 175 % reaches every edge. In a dialog (320@32, 360@32) the same, raised; a click beside the picture closes only the picture. RTL and forced colours the same. **At 100 % every box is equal** in 18 states (320 to 1280 px, light, dark, RTL, short and long caption, wide and upright picture). `gallery.large-text.spec.ts`: 11 of 13 tests fail on the old code |

**Changed assertions:** `toast.layout.spec.ts`: 7rem → 6.75rem (R-5-6) · `toast-outlet.gap.spec.ts`: two lists name the new rule for an empty stack; it moves no toast · `density.large-text.spec.ts`: the list of sheets with a block for enlarged text gains the gallery.
## Acceptance criteria
| AC | What, and what was measured |
|---|---|
| 68, 70 | Menu with swatches and `maxWidth`, 320@32: "System" 8.8 px and "Dunkel" 1.2 px past the panel → 48.7 and 62.8 px inside; the label goes under its swatch. The address in the story's head breaks: page 458 → 320 px. At 100 % every box as before |
| 69 | Popover at 200 %: 32 px past a 360 px window → 41 to 319 px, page = window (320 and 360 px, LTR and RTL). 60 of 60 boxes at 100 % equal |
| 71 | Tooltip in 320 px: left 5.3, right 0, gap −44 px (long text −52) → at least 8 px to both edges and to the element, at 100 and 200 %, LTR and RTL |
| 72, 73 | Three buttons of 100 px in a card head at 360 px: 38 px past the card → 0 (320, 360, 768 px, 200 %); at 1280 px and with one control as before. A count beside a long title: 25 → 33.6 px, its own width |
| 74, 75 | A selected clickable or link card keeps its accent line under the pointer and while pressed. `lc-confirm-dialog [showDividers]`, also `ConfirmOptions.showDividers`; default `true` = the dialog of 4.1.0 |
| 76 | The picture view of `lc-gallery` in the top layer: from a dialog (598 × 367 px) and a drawer (399 × 800) → the whole window, 1280 and 360 px. Toast above it and over none of its buttons; Escape, focus and scroll lock go back one layer at a time; `off` = 4.1.0 |
| 77, 78 | The viewport margin of 8 px has an effect (0 → 16 px at the right edge), so it stays; a spec holds it. Text of the hook: with `roomy` from 768 px the longest text needs 156.5 px instead of 128 (row 114.5 instead of 112) |
| 122 | Title, message and action of `lc-alert` and `lc-toast` read `--lc-text`: 14 → 15 px at 360, 768, touch 1280 and `roomy`; 1280 px with a mouse: 41 of 41 stories equal. At 360 px 1.5 to 9 px higher, 27 to 30 px where one more line wraps |
| 113 | A `secondary` button on a tinted ground stands on the plain surface. Hovered, selected and total row: label 6.31:1 light, 6.88:1 dark; tones 6.21 to 7.32; in a band 7.35 and 9.67; on an untinted ground unchanged (5.44 and 5.50) |
| 127 | A list or a total in a component of the page ends its card or popover: 18 px of padding below it (popover 13) → last row 1 px to the edge on three sides, all corners 20 px; 360 and 1280 px, LTR and RTL, also two levels deeper. The popover stays 298 px wide |
| 110 | Popover and menu at the last row of a scrolling dialog: cut below → raised, 4 of 4 corners reachable at 1280 × 700, 360 × 640, 320 × 640 and 360@32, LTR and RTL. Follows a scroll; closes when its trigger leaves the visible part, focus on the trigger; Escape closes the panel, the next one the dialog |
| 111 | Toggle above an action that wrapped: 32.5 → 44.5 px at 320 and 360 px (touch). `--lc-card-header-gap: 12px`: 1.4 → 7.4 px to the body at 360 and 768 px, 5.4 → 11.4 at 1280 |
| 112 | "Rückgängig" at 360 px: message 110.5 → 250 px, two lines instead of three, action and × (44 × 44 px) together below; toast 87 → 113.5 px high (the design's 107 plus the 15 px text of AC-122). "Undo" stays beside. 1280 px: beside as before |
| 114 | Alert with icon in a centred parent, 1280 px: title and text at x 386, beside the icon (centred before); without icon still centred. 360 px: x 82; RTL mirrored |

New stories: `components-card--head-controls`, `--head-controls-de`, `--long-title-with-badge`, `--header-gap-hook-de` · `components-button--on-tinted-rows`, `--on-tinted-rows-de` · `data-display-gallery--in-a-dialog`, `--in-a-dialog-de` · `feedback-confirm-dialog--without-dividers`, `--without-dividers-de` · `feedback-alert--in-a-centred-parent-de` · `feedback-modal--panels-at-the-last-row-de` · `feedback-popover--in-a-scrolling-list`.
## Differences from 4.1.0 (15 story folders at 360 and 1280 px; round 2: 624 shots of 7 folders)
| Stories | Cause |
|---|---|
| **`feedback-toast--with-action`, 320 px (addition of R-5-6)** and 360 px | AC-112: "Rückgängig" goes below; at 320 px "Undo" stays beside, 60 → 69 px high through the 15 px text |
| all of `feedback-alert--*`, `feedback-toast--*` and three of `feedback-toast-outlet--*` at 360 px | AC-122 |
| `components-card--clickable-named-by-its-text`, 360 and 1280 px | AC-73 |
| `components-card--footer-slot`, `--link-cards`, `--link-cards-german`, `--collapsible`, 360 px | AC-118, in the base: the description list inside takes the text size of the page |
| 8 of `navigation-menu--*`: `column-choice`, `long-menu-capped`, `loading-items`, `reasons-and-emphasis-de`, `account-menu-swatches`, `current-busy-and-badges`, `popup-control-rows`, `long-word-label` | AC-79, in the base: with reduced motion a menu open from the start stood 8 px too far to the right (x 24 → 16) |
| `components-card--body-gap`, `--in-a-wrapper`, `--page-card-large-text`, `--parts-in-a-card`, `--heads-large-text`, `--narrow-container` (also 1280 px), `--narrow-layout`, `feedback-modal--sheet-with-chat-de`, 360 px | other packages, in the base: text size of the page in table and chat, shared hyphenation limit (`50fe67c4`) |
| 30 of `components-chat--*` | base (`9cd05579`) and the clock in 14 of them. Against the Storybook of WP3 only the clock differs |
| 8 stories (alert over a scrolling page, `parts-in-a-card`, `initial-focus`, `top-placement` and others) | raster noise: 3 to 76 pixels |
## Changelog entries
**Added**
- **`lc-confirm-dialog [showDividers]="false"`**: leaves out the lines under the head and above the footer, as `lc-modal` can since 4.1, so a question of one sentence reads as one piece. `ConfirmService` takes the same option (`ConfirmOptions.showDividers`). The default is `true`.
- **`--lc-button-secondary-bg`**: the ground of a `secondary` button (default: 10 % of its label's colour). In a row that you tint yourself set it to `var(--lc-surface)`, and the label keeps its contrast.
- **`--lc-card-header-gap`** (default `6px`, `4px` with `headerSize="sm"`): the distance below the head of `lc-card`. `12px` suits a head with a framed control, such as a select, which is 44 px high on a phone: 7.4 px to the body instead of 1.4.

**Changed**
- **`lc-gallery`: the picture view stands in the browser's top layer**, like the dialogs since 4.1. Opened from a dialog or a drawer it covers the whole window instead of only the dialog (at 1280 px 1280 × 800 px instead of 598 × 367), a toast stays visible above it, and Escape closes the picture before the dialog. Closing it no longer unlocks the page behind the dialog. In a browser without `showPopover()` and with `data-lc-top-layer="off"` it is the one of 4.1.
- **`lc-alert` and `lc-toast`: title, message and action are as large as the text around them**: 15 px below 1024 px, on touch and with `roomy` (14 px before), and 14 px as before on a wide screen with a mouse. On a phone a message grows by 1.5 to 9 px, and by a line (27 to 30 px) where its text wraps once more.
- **`lc-button` and `lc-button-link`, `secondary` on a tinted ground**: on a hovered, selected or total row, in a selected card or section, on `lc-next-step-card variant="soft"` and in the user's bubble of `lc-chat` the button stands on the plain surface, and in a band one with a `tone` on that tone's soft ground. Its label has at least 5.53:1 there (3.21 to 4.4 before, 118 of 330 combinations below 4.5). A button on an untinted ground looks as before.
- **`lc-toast` with an action**: where the message would keep less than 6.75rem beside them, the action and the × stand below it. On a phone of 360 px a message beside "Rückgängig" has 250 px instead of 110 (two lines instead of three; the toast is 113.5 px high instead of 87). "Undo" stays beside its message.
- **`lc-alert` with its icon** starts its title and text beside the icon in a centred parent too. Before, the text was centred, at 1280 px 526 px away from the icon. An alert without an icon still follows its parent.

**Fixed**
- **`lc-gallery`, the picture view with enlarged text on a phone**: with text at 200 % every button is inside a window of 320 or 360 px; close, download and reset stood outside it. The caption stands below the picture instead of on it (up to 86 px), a long word breaks, and a caption higher than 40 % of the window scrolls, also by keyboard. The arrows are 48 px instead of 96. At 100 % nothing changes.
- **`lc-gallery` in a dialog that code closes**: a picture that was open ends with the dialog (`lightboxClose`). Before, the dialog opened with that picture the next time.
- **`lc-popover` with a field**: choosing in the list of an `lc-select`, or a day in a date picker, no longer closes the popover around it. A click beside it closes it as before.
- **`lc-popover` and `lc-menu` at the edge of a scrolling dialog, drawer or list**: an open panel that a scrolling or clipping parent would cut opens above it, at the same place and size, and follows its trigger while the page scrolls. It closes when the trigger leaves the visible part. A panel that nothing cuts, and `data-lc-top-layer="off"`, are as before.
- **`lc-popover` at 200 % text**: the panel stays in a window of 320 or 360 px; before, it ended 32 px past a 360 px window. In Safari a panel that was shifted or flipped no longer makes the page wider than the window.
- **`lc-card`, selected**: in forced colours it has a line of 3 px in `Highlight`, at the same height; before, it looked like the others. A selected card that can be clicked, or is a link, keeps its line in the accent colour under the pointer and while pressed.
- **`lc-card`, the head**: two or more controls that don't fit beside each other wrap inside the card (three buttons of 100 px ended 38 px past a card on a phone of 360 px); a field beside a button narrows as before. A count beside a long title keeps its width (33.6 px instead of 25). With `collapsible`, the toggle above an action that wrapped is a target of 44 px instead of 32.5.
- **`lc-toast-outlet`**: a stack without a toast has no height, so it no longer counts as a layout shift when the page's bars are measured (0.0100 at 360 px, 0.0023 at 1280 px → 0).
- **`lc-tooltip` in a narrow window** keeps 8 px to the edges of the window and to its element. Before, it could touch the edge or lie on its own element, and a side without room is no longer taken.
- **`lc-menu` with swatches at 200 % text**: a long word goes under its swatch instead of past the panel (8.8 px at 320 px).
- **Docs**: `--lc-next-step-card-min-height` says that with `roomy` a long text needs more height from 768 px (10rem instead of 8rem in the story).
## Deviations
- **New, R-6-4, beyond the fix that the review tried:** (1) the picture is measured against its row (`cqh`), so an upright picture stands whole in it (119 × 179 px at 320@32, 188 × 282 at 360@32); with `max-height: min(80vh, 100%)` alone its box cut it. (2) Arrows 48 px and in the middle of the picture's row, the point the review left open. (3) The scrolling caption is a `group` with the name of the picture view, not a second `region` of that name. (4) An arrow key that leaves a scrolling caption keeps the focus in the picture view.
- **Accepted in the review:** the three points of the table package (AC-127, AC-113, width of the popover), those of AC-69, 71, 72, 75 and 76, AC-110 (a panel without room on either side stays in place) and AC-112 (the margin of the × reads the size of `parts.close`).
- **Changed assertions, parts 1 and 2 (accepted):** `alert.narrow`, `tooltip.clamp`, `button.tone`, `card.heading-target`. No goal weakened.
## Gates
| Gate | Commit | Result |
|---|---|---|
| Lint, production build, Jest, Storybook build | `01291e73` (joined) | 0 errors, 165 warnings · green · 236 suites, 4,649 passed, 8 skipped · green (Jest: my folders and those that use them, `src/styles`, `src/testing`) |
| Lint, production build, Jest | `ad75f76e` (joined) | 0 errors, 165 warnings · green · 234 suites, 4,625 passed, 8 skipped |
| axe | `d2974ac8` (my folders as in `01291e73`) | 13 changed stories, 52 shots (320, 1280 px, light, dark): 0. The open picture view, 12 states (320@32, 360@32, zoomed, forced colours, in a dialog): 0 |
| Story comparison | `d2974ac8` | the 48 gallery shots equal to those before R-6-4; the other folders as in *Differences* |
| Parts 1 and 2: lint, build, Jest complete, axe, three engines | `51469060`, `d4100cbd` | 0 errors · green · 303 suites, 5,663 passed, 8 skipped · 239 shots, 2 false reports in forced colours on `on-tinted-rows` (21:1, read from the pixels) · every value within 1 px |

Not run here, for the joined state of all packages: `test:tools`, consumer check, demo build and guard, comparison of all stories. Shots: `tmp/story-shots/093/wp5-r1` to `wp5-r3g`.
## Open points (all as in 4.1.0)
- A menu at the left edge of the window stands 0 to 7 px from it (CDK). With the list of a select open in a popover, one click beside both closes both. At the last picture the focused "Next" disappears; the arrow keys still work.
## For the memory
- `--lc-touch` is a rem value: 88 px at 200 % text. The × of `parts.close` stays 44 px; a rule beside it reads `parts.$close-target`. A panel is cut where it stands in place; test that box, not the flipped one.
- axe reports `color-contrast` in forced colours on a button in a band, also in 4.1.0: look at the pixels. A story id that doesn't exist gives "shots 0, findings 0": check the number of shots.
- WebKit scrolls a box by keyboard only with pauses between the keys (100 ms) and reaches it with Alt+Tab. The shots of the chat stories show the time of the run.
