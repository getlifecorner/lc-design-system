# Build 094, WP4: Frame and overlays

- **Branch:** `feat/4.3-wp4` (working copy `wt/094-wp4`, from `a7917d10`, **not joined**), head `823316de`. All ten rows and the print row of design §3.1 are done.
- **Storybook:** `tmp/094/storybook-wp4` (`823316de`). "320@32" = 320 px wide, text at 200 %. Values: 4.2.0 → now. Three engines = Chromium, WebKit, Firefox.

## Acceptance criteria

| AC | Commit | What, and what was measured |
|---|---|---|
| 41 | `03518856` | `hyphenate-capital` on the label of the docked rail at large text. 58 stories, 1280@32: English names broken inside a word without a hyphen 28 → 17, 11 now break at a syllable with one ("Dash-board", "Docu-ments"); 0 cut, page +0; German unchanged. One name takes one line more (`group-links`, "Halmgrund green roof", +42 px) |
| 42 | `d29d05ed` | The focus is on the view before the button leaves; the next Tab enters its content. 24 of 24 key runs in each of three engines. Two of three new cases fail on 4.2.0 |
| 43 | `03518856`, `823316de` | 320@32: "Über-/sicht" with its hyphen in `five-labels-de` (three engines, bar 181 → 149 px) and in the demo's bar (Chromium, label 55.6 px, "Über-" 54.4 px); EN "Pro-/jects" instead of "Proje/cts"; page +0. **Limits:** "Overview" has no break point in Chromium ("Over/view", as before); `five-destinations` leaves 52.8 px, no room for "Über-" |
| 44 | `d03aa3ce`, `5f628fd3`, `3b4b9b98` | Demo at 320, 360 and 1280@32, DE and EN: avatar 64 px, 0 px to both edges → 48 px, 8 px to both, bar 65 → 64 px. `app-shell-phone` 320@32: 0 → 8 px below, three engines; 360@24: 48 → 40 px in the same header. Target 48 × 48 px, at 360@24 and 100 % 44 × 44 px. 100 %: same boxes, hash-equal |
| 45 | `1a8417f9` | Story grid `minmax(min(300px, 100%), 1fr)`: page +12 → +0 at 320@32, +0 at 320@16, 360@32, 1280@16, three engines |
| 46 | `e659e804`, `a6a5c6ae` | Cause: after a key press Firefox scrolls back until only the line of the caret shows. Cure: one `scrollIntoView({ block: 'nearest' })` one frame after the section opened. Firefox 17 of 24 → 40 of 40 runs, Chromium and WebKit 8 of 8 each (dialog and drawer, 360×640 and 320×500@32, with and without reduced motion) |
| 47 | `da4baa5f` | Chromium, `#place` as the target: 10 heights in 24 frames by the header, as without a target (1 before); the link opens at once, target in view. WebKit and Firefox have no such motion with or without a target |
| 48 | `03518856`, `9c67ed29` | `showCollapseToggle`, default `false`. 1280@16 and @32, LTR and RTL, open and rail, three engines: every box ±0 px; `inert` and `aria-hidden` stay |
| 49 | `d03aa3ce` | Rule removed; no user in `libs` and `apps` |
| 50 | `98b32fdd` | Panels 0 to 7 px → 8 px from the edge: 360@16, 360@32, 1280@16, heights 560 and 800 (flipped), LTR and RTL, three engines. Five new cases fail on 4.2.0 |
| §3.1 | `95cac34d` | Gallery's active filter on paper: no fill, text and edge in `--lc-mark`, 6.34:1 on white; PDF from a light and a dark page the same (4.2.0: grey-white on white without background graphics). To be checked again on the joined state |

**New stories:** `components-accordion--first-wrong-field-in-a-dialog`, `-in-a-drawer`, `navigation-menu--at-the-window-edge`, `navigation-sidenav-placeholder--collapse-toggle`. Changed text or markup: `data-display-gallery--keyboard-focus`, `components-chat--padding-hooks-de`.

## Differences from 4.2.0

226 stories of the nine folders, 904 pictures (360 and 1280 px, light and dark), against `tmp/story-shots/093/final`: **823 identical, 81 different, 0 missing.** 16 are wanted: `bottom-nav--floating-large-text` and `--item-counts-large-text` (AC-43), `header--signed-in-large-text` and `-german` (AC-44). 59 are chat stories, only the digits of the message time. 6 are raster noise (2 to 47 px, up to 39 of 255, in `header--above-sidenav`, `--full-featured` and four `sidenav` stories): 4.2.0 differs from itself in the same way when it is shot again. **Please look at** `bottom-nav--floating-large-text` at 360 px: "Ein-/stel-/lungen" now takes three lines instead of four, and "lungen" ends 3 px from the bar's edge (about 13 px before), inside its label.

**AC-6 list, to add** (large text only, so no shot shows them): the header's avatar from 125 % text on **at every width**, not only on a phone (header at 360@32 150 → 86 px high); `lc-bottom-nav` at 360@32 (`five-destinations` 182 → 118 px); `sidenav--group-links` at 1280@32 (+42 px).

## Deviations and changed assertions

- **AC-43, letter spacing:** the enlarged label also gets `letter-spacing: -0.025em`. `hyphenate-capital` cures the English names; German ones had their break already, but 2 px were missing for "Über-" at 320@32, so the hyphen fell away. From -0.03em on "Overview" breaks as "Overv/iew".
- **Assertions:** `bottom-nav.narrow-label.spec.ts` (names the letter spacing), `accordion.animated.spec.ts` (the selector has the new class), both for the rule they pin.

## The two nits on the demo's `/costs`

Neither reproduces in the final 4.2.0 (three engines, DE and EN, 360@16, 320@32, 360@32): the figure ends 10 px inside the content edge, all amounts including *Bau* end on the same line, page +0. Cured in 093's last round (`838422b4`). Nothing to change.

## Gates

All on `823316de`: Jest 659 of 659 suites, 11,636 passed, 8 skipped · lint with typecheck 0 errors, 165 warnings · library (production), Storybook and demo build green · entry points 34 of 34 · axe 0 violations in 32 pictures of the 8 new or changed stories (`tmp/story-shots/094-wp4`) · forced colours: one false alarm, see *Open points*. **Not run:** `demo:guard` and the compat check, both belong to the joined state; `test:tools`, because `tools/` is unchanged.

## Shared files

- `styles/hyphenation.spec.ts`: own `describe` for the navigation.
- **Outside my list:** `styles/labels.large-text.spec.ts`, one line: the rule of AC-41 in its list of rules that break names.
- **For WP1, `src/docs/typography.mdx` l. 127 to 130:** "… in Chromium the kit does it for its short labels (bar list, Gantt chart, hero, pipeline and, since 4.3, the docked side navigation and the bottom bar)."

## Changelog draft

**Added**

- **`lc-sidenav-placeholder showCollapseToggle`**: draws the row of the collapse button that `lc-sidenav showCollapseToggle` has at its bottom. Set it on both, and nothing moves when the navigation takes the placeholder's place (0 px at 1280 px, also with enlarged text). Off by default.

**Changed**

- **`lc-header userMenuTrigger="avatar"` with enlarged text**: the avatar grows to 48 px at most and keeps at least 8 px to both edges of the bar, which it touched before. At 360 px and 200 % the actions fit beside the name again: a header is 86 px high instead of 150. Normal text size is unchanged.

**Fixed**

- **`lc-accordion` in a dialog or a drawer**: a field that takes the focus as its section opens (the first wrong field of a form) stands completely in view. In Firefox its lower edge could stay outside after Enter.
- **`lc-accordion` with a link target inside**: while the address names a target in a section, its header opens and closes it with the usual motion. A link into a closed section still opens it at once.
- **`lc-gallery`**: Next and Previous by keyboard up to the last and the first picture keep the focus in the full-size view; it fell to the page when the button disappeared. On paper the active filter is legible without "Background graphics".
- **`lc-menu`**: a panel at the edge of the window keeps the 8 px its documentation promises, also at the right edge in RTL and when it opens upwards (0 to 7 px before).
- **`lc-sidenav`, `lc-bottom-nav` with enlarged text**: a capitalised name that doesn't fit its line breaks at a syllable, with a hyphen, in Chromium too. The bottom bar gets lower by it: at 320 px and 200 %, five German names take 149 instead of 181 px.

No API breaks.

## Open points

- **Forced colours, false alarm:** axe reports `color-contrast` (1.33:1) for the names of `lc-sidenav` beside the placeholder in the new story, and the same in 4.2.0 (`navigation-sidenav--docked`, 4 names). axe reads `-webkit-text-fill-color`, for which Chromium returns the colour of the sheet, not the forced one. Painted: `CanvasText` 21:1, `LinkText` 14.0:1 on `Canvas` (measured in the picture). Nothing to fix; the placeholder itself has no finding.

## For the memory

- `lc-header` has no view encapsulation: `::ng-deep` in its sheet makes the rule invalid, and a spec that only reads the sheet stays green. Query the DOM with the sheet's own selector.
- A story in JIT mode doesn't report a missing required input: the page is empty, NG0950 stands in the console. `lc-modal` has no `title` (header slot and `ariaLabelledBy`).
- After a key press Firefox scrolls a focused field only as far as the caret's line; `scrollIntoView` one frame later wins, in the same frame not always.
- `browser.sh` sets `N`; `shots.mjs` writes a relative `--out` below the main tree, not below the working copy.
