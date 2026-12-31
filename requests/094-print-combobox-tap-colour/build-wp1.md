# Build 094, WP1: Foundation and print

- **Branch:** `feat/4.3-wp1` (working copy `wt/094-wp1`, from `a7917d10`, **not joined**), head `10afaf83`. All eight rows are built.
- **Commits:** `841618a5` (`@property`, for WP2), `03804259` (styles and specs), `6c3dd58c` (docs), `1239b161` (one count in a spec), `10afaf83` (docs, hyphens).
- **Storybook:** `tmp/094/storybook-wp1` (`10afaf83`). No story is new or changed. Contact sheets of the PDFs: `tmp/094/sheets-wp1/`.

## Acceptance criteria

PDFs come from Chromium, each story on a light and a dark page, with and without background graphics, drawn by macOS' renderer. "Dark ink" is the share of dark pixels on the sheet; "0 px" means that no pixel differs by more than 24 of 255 (with graphics, Storybook itself lays `#f6f9f9` under a story from a dark page only; in the demo both have it).

| AC | Commit | What, and what was measured |
|---|---|---|
| 9 | `03804259` | Mixin `on-paper` for `.lc-band`, bright bands and the frame: light roles, white ground, 1 px line (4.2:1); the prints of hero, summary band, footer and logo follow. 12 stories, 48 PDFs: strongest text 16.5:1 with graphics and 17.5:1 without (4.2.0: 2.6 to 2.7), dark ink 0 to 2 %, dark page against light page 0 px. **Demo start page**, 6 pages: 16.5 to 17.5:1, dark ink 1 to 3 % (4.2.0, page 1: 74 % with graphics) |
| 10 | `03804259` | Outline and the text in the ink of its tone: button (primary 6.3, on a tinted ground 5.9, danger 7.6, warning 6.8, info 6.4), badge 6.3 to 7.7, pagination and chip from 6.3. Avatar: dark initials in a ring, a member's ring in its colour. 33 stories with AC-11, 132 PDFs, dark against light 0 px. Disabled and loading buttons stay at 2.7 (exempt, as designed) |
| 11 | `03804259` | `print-color-adjust: exact` on icon tile, progress bar (track and value), Gantt (bar, progress, today), status dot of the avatar, dot of the badge: all on paper without graphics |
| 12 | `03804259`, `6c3dd58c` | `styles/print.spec.ts` (10 tests) reads the print rules of all sheets in one place, not one spec per sheet; it also pins that no print rule is a rule of forced colours. `docs/colors.mdx` → *On paper*: what prints how, and how to keep a dark band |
| 13 | `03804259` | Print media emulated in Chromium 156, WebKit 27.2, Firefox 157: 214 elements, light and dark, 3,424 values equal. Six more differ by the rounding of one 10 % ground in WebKit (20,108,118 against 20,98,118). Safari's own print engine was not driven |
| 14 | `03804259` | `::selection` as in design §3.2, visible Chrome 159, WebKit, Firefox. Text on the selection and selection against its ground: field and textarea 9.7 and 8.2:1 (4.2.0: 1.3), paragraph and `.lc-theme-dark` 9.7 and 6.8, band 15.7 and 7.6, frame 15.7 and 13.0, code block 9.2. A light page keeps the reader's colour (13.3:1; Firefox its own blue) |
| 15 | `03804259` | `--lc-tap`, 10 % of the mark. Chromium with touch, 360 px, light and dark: button, link, clickable card, linked list row, menu item, sortable head, header, navigation, band and a card on a band all have the role of their part; `lc-bottom-nav` and `lc-provider-button` stay transparent. `ink` and `ink-2` on every tapped ground at least 4.5:1 for every brand in the spec. **No real Android device was available** |
| 16 | `6c3dd58c` | Swatch `tap` and *Selected text and a tap*, with the way to switch the tint off; `theme-modes`, `role-contrast` and `only-roles` know the role |

**What is left on white:** a run over all 1,771 stories in print, without graphics, finds text below 4.5:1 only in the parts of WP2 and WP4 (calendar, initials in the list, gallery filter), in what the design leaves as it is (picked item of the assignment, skip link, disabled, provider button, tooltip) and on the docs page of the member palette.

## Deviations and changed assertions

- **Docs, a dark band on paper:** the snippet is `print-color-adjust: exact; color-scheme: dark; --lc-surface: #0d2e3c` in place of the list of single colours in design §3.1. That list left a white glow in the corner of `lc-summary-band` and a white bar on an almost white track. Printed with hero, aurora band and summary band: dark with and without graphics, text 13.5 to 14.5:1, nothing white left.
- `.lc-band` in place of `.lc-band.lc-band` (same layer, later rule, same effect), and the current page of the pagination prints as an outline also while it is hovered.
- **Assertions:** `theme-modes.spec.ts`: one rule may ask `prefers-color-scheme` (selection on a page that follows the system), and there are several print rules, all of them last in the layer. `logo.component.spec.ts`: the dark file on a band or frame only in `@media screen`. `hero.aurora-edge.spec.ts`: `::before` 3 → 4 (the print rule that hides the grid). `testing/foundation-tokens.ts` reads the screen's values only.

## Gates

| Gate | Result |
|---|---|
| Lint with typecheck, `10afaf83` | 0 errors, 165 warnings (as in 4.2.0) |
| Jest: touched folders, `avatar-group`, `src/styles`, `src/testing`, `10afaf83` | 89 suites, 2,279 tests, green |
| Production build, `check-entries.mjs`, `03804259` | ok; PASS 34 of 34. After it only docs and a spec changed |
| Storybook, `10afaf83` | ok, 1,771 stories, frozen as above |
| Shots, 237 stories of the touched folders, 360 and 1280 px, light and dark | **948 of 948 identical** to 4.2.0 (build of `6c3dd58c`; after it only docs and a spec changed) |
| axe | No story changed; the axe specs of the components are green. Docs page *Colors*, 360 and 1280 px: page width as in 4.2.0; new are only two words of Storybook's own code highlighter (4.4:1). Older findings: open point 4 |
| Demo build with this library, `1239b161` | ok |
| Full Jest, `test:tools`, demo guard, consumer check | not run, left to the joined state |

## Shared files

- `styles/_foundation.scss`, `_roles.scss`, `_typography.scss`, `theme-modes.spec.ts`, `role-contrast.spec.ts`, `testing/foundation-tokens.ts`. `841618a5` is in WP2 as `19ea32b7`; joined after WP1 it falls away.
- `docs/colors.mdx` → *On paper* already names WP2's pipeline, calendar and list initials and WP4's gallery filter. `docs/typography.mdx` → *Hyphenation* names stepper and file upload (WP3) and bottom bar and docked sidenav (WP4), as WP4 asked. Both are right only once all are joined.

## Changelog draft

**Added**

- **`--lc-tap`**, the tint that a phone lays over a link, a button or a row while it is tapped: 10 % of `--lc-mark` in place of the browser's light blue or grey, in both themes, on a band and in the frame. Text keeps at least 4.5:1 under it. A rule for `-webkit-tap-highlight-color` on the `:root` of your app can go. A part that shows the tap in its own way switches the tint off with `-webkit-tap-highlight-color: transparent`, as `lc-bottom-nav` does.

**Changed**

- **Bands and the frame print light.** `.lc-band`, `.lc-frame`, `lc-hero`, `lc-summary-band` and a dark `lc-footer` are white on paper, with dark text and a line around them, and `lc-logo` shows its file for light grounds. Before, a browser left the dark ground out and printed the light text on white (2.6:1); with background graphics, three quarters of a page could be dark. Now the main text has 16.5:1, none is below 4.5:1, and the sheet looks the same either way. To keep a dark band, see *Colors → On paper* in the docs.
- **Filled parts print as an outline**: `lc-button`, `lc-badge`, the current page of `lc-pagination` and `lc-chip variant="emphasis"` with the text in the colour of their tone (from 5.9:1), initials in `lc-avatar` dark in a ring. White text used to stand on white paper.
- **Shapes that say something by their colour are always printed**: `lc-progress-bar`, `lc-icon-tile`, the bars and the line of today in `lc-gantt-chart`, the status of `lc-avatar` and the dot of `lc-badge`.

**Fixed**

- **Selected text on a dark ground** can be read: 9.7:1 in a dark field, where the reader's light colour lay under light text (1.3:1). It applies on a dark page, in `.lc-theme-dark`, on a band and in the frame. A light page and forced colours keep the reader's own colour, and a `::selection` of your app wins.

**Compatibility:** no API breaks. Screens look as in 4.2.0, apart from selected text on a dark ground and the tint of a tap.

## Open points (all older than 4.3, in no AC, nothing built)

1. **A blurred shadow prints as a solid grey block** in macOS' renderer (Preview, printing on a Mac): behind `lc-device-frame` in the hero of the demo and the card in `layout-hero--with-media`, about a quarter of page 1. Tried: `--lc-shadow-float: 0 0 transparent` in the foundation's print rule gives a clean sheet (`sheets-wp1/shadow.png`, top right). One line in WP1; I recommend it.
2. **Without graphics a checked `lc-checkbox` and a selected `lc-radio` print empty, `lc-switch` prints nothing**, and the white icon in the `brand` tile of `lc-card` and `lc-next-step-card`, in the circles of `lc-stepper` and on the send button of `lc-chat` is gone (`sheets-wp1/x.png`, left without graphics). Proposal: `exact` on these small shapes, as on `lc-icon-tile`. Stepper is WP3's, card WP2's, the others belong to nobody.
3. **Avatars in a stack** have no ground on paper, so the ring of one shows inside the next. The initials stay readable; "+3" has no ring (`avatar-group`, WP2).
4. **Docs page *Colors*:** Storybook's dark docs theme gives words in code form a light colour, so in the light samples (*Fills*, *Area colours* and others) they can't be seen: 1.04:1 (`sheets-wp1/fills.png`). A measured WCAG failure in the docs, not in the kit.

## For the memory

- `sips` and PDFKit draw only page 1 of a PDF: print the pages one by one with `pageRanges`. A blurred shadow is a solid block there.
- Chromium prints white text in grey when it leaves the ground out, so measure 2.6:1, not 1:1.
- Line numbers in `lc-code-block` are `user-select: none`: a selection test has to start at the code.
- A 10 % ground reads back from a canvas with other rounding in WebKit; compare computed values, not pixels.
- A shot run of 237 stories hung after 192 of them; chunks of 15 with a time limit ran through.
