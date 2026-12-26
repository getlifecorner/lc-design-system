# Build 092, Part A: rounds 1 and 2, and AC-101

- **Branch:** `feat/4.1-cards-table-dialog-fields`, from `main` (70d8b2aa)
- **Commits:** `ee836bfa` (base of the other branches, never amended) → `ca2b4774` → `9b41caca` → `4ae4ea3a` → `12490668` → `611eac8b` → `52d2e465` → `c8c2a2f7` → `d652e88b` → `3521abe0`
- **`ee836bfa` alone doesn't build:** the production build stops with TS2339 (`Array.at`; the library compiles with `lib` ES2020). `9b41caca` is the fix, one line in `top-layer.service.ts`; `feat/4.1-part-fields` has it as `30eb755f`.
- **CHANGELOG.md is unchanged.** The entries are at the end of this file.

## Files changed

Below `libs/angular-ui-kit/src/`, each with its specs and stories.

| Files | Change |
|---|---|
| `lib/next-step-card`, `lib/card`, `lib/provider-button` | AC-10, 11, 12 |
| `lib/accordion`, `lib/note`, `lib/alert`, `lib/page-header` (sheets) | AC-52 |
| `lib/hero` | AC-21: `align`, `HeroAlign` |
| `lib/sidenav/_sidenav-docked.scss`, `sidenav.component.scss` | AC-24, the placeholder with it |
| `styles/_mixins.scss` (`side-edge`, `page-column`), sheets of `container`, `header`, `footer`, `page-header`, `app-shell` | AC-20 |
| `lib/table` | AC-33…37: `--lc-table-edge-padding`, `rowHeaderKey`, `regionLabel`, `focusRow`, `size="sm"` |
| `lib/internal/overlay/top-layer.service.ts` (new), `styles/_mixins.scss` (`popover-reset`), `lib/modal`, `lib/drawer`, `lib/toast` | AC-28…30 |
| `lib/radio/radio-group.component.ts` | AC-45: `controlled` |
| `lib/menu/menu.component.ts` | JSDoc of `anchor` only |
| `docs/{sizes-motion,surfaces,typography,internationalization,sample-data}.mdx`, `testing/top-layer.ts` | hook, order of the layers, hyphenation, `regionLabel`, long file name; a stand-in for `showPopover` in jsdom |
| `tools/compat/check-angular-majors.mjs`, `check-entries.mjs`, `template/` | centred hero, row header, no `popover` in prerendered HTML; no CDK overlay in the closure of modal, drawer, toast |
| `apps/demo`: `start-page.html`, `projects-page.html`, `costs-page.html` | `align="center"` with the request form; `rowHeaderKey` |

## Acceptance criteria

Measured on the Storybook build in Chromium. Px values: compact, roomy in brackets.

| AC | Covered by | Measured |
|---|---|---|
| 10 | `next-step-card.stacked.spec` | every action = area: 242/354/354, 242/474/474, 242/906/1162 px at 360/1024/1280 |
| 101 | stories `stacked-cases`, `stacked-cases-de` (12 cards each) | table below |
| 11, 12 | `card.footer-layout.spec`, `provider-button.component.spec` | corner 12 px, label to outline ≥ 5.0 px; 12 px / full / 4 px |
| 20 | `side-edge.spec`, `page-column.spec` | logo = text = footer link: 17/24/24/32 px (22/30/30/40) at 360/767/768/1280, hook 40·40·40, RTL too; the header in `lc-app-shell` as in 4.0.0 |
| 21 | `hero.align.spec` | centre 160/180/512/640 px at 320/360/1024/1280, also at 200 % and in RTL; form 320 px wide at 360, 544 at 1280, label x = field x; overflow 0 |
| 24 | `sidenav.section-items.spec` | 14/42/0 · 15/46/0 · 15/44/0, groups 14 · 15 · 15 px, drawer 15/44/4; `transparent` unchanged; placeholder = sidenav |
| 28 | `modal`, `drawer`, `toast-outlet.top-layer.spec`, `over-a-sticky-column` × 2 | the dialog and its backdrop are hit over the neighbour card |
| 29 | `panels-in-a-dialog-de`, `-drawer-de`, `dialog-over-dialog` | select, date, menu, popover, tooltip: hit, Escape closes the panel only, focus back; toast button clickable; one layer per Escape |
| 30 | the specs above; `initial-focus`, `return-focus`, `keys-top`, `scroll-stop`, `overlay-and-stop` unchanged | focus trap, lock and return as in 4.0.0; closures hold only `@angular/cdk/a11y` (modal, drawer), none (toast) |
| 33, 37 | `table.edge-padding.spec` | 18 (23) px on both sides, 360 and 1280 px, LTR and RTL; `sm` rows and head 34 (48), 44 to touch; phone lists as in 4.0.0 |
| 34 | `table.focus-row.spec` | ring after mouse and key; Tab and Shift+Tab to the neighbours |
| 35 | `table.row-header.spec` | `th` and `td` have the same computed style, `::after` included |
| 36 | `table.scroll-region.spec` | 653/326 px at 360: region named by the caption, three ArrowRight = 120 px, ring closed over the sticky column, also dark and forced colours; at 1280 px no attribute. All 59 older table stories at 360 and 1280 px, 100 % and 200 % text: a region exactly where the table overflows (43 at 360 px, 1 at 1280 px), named by the caption, else `Table` |
| 45 | `radio-group.controlled.spec` (15) | real taps and arrow keys: `input.checked`, look and page agree |
| 52 | `projected-hyphens.spec`, story `projected-file-names-de` | `manual` on the projected element, the title still `auto` (2 lines); the file name ends with its ellipsis (252 of 367 px shown) at 320, 360 and 1280 px |

**AC-101: passes.** Width of the actions area in px; every button and link minus the area is 0, in LTR and RTL.

| Story | 320 / 360 / 390 / 1024 / 1280 px | the same at 200 % text |
|---|---|---|
| `stacked-cases`, `stacked-cases-de`: both `actionsStyle` values × primary and secondary, link and secondary, one action alone × short and long labels | 202 / 242 / 272 / 402 / 319.3 | 170 / 210 / 240 / 874 / 1130 |
| `stacked-actions`: the page's own buttons | 202 / 242 / 272 / 354 / 354 | 170 / 210 / 240 / 354 / 354 |

No label is cut and no page overflows. A long pair, the link included, takes 2 lines at 360 px in English and German, 3 at 320; heights 48 to 50 px at 360, 44 to 47.5 from 1024.

## Gates

| Gate | Commit | Result |
|---|---|---|
| Jest, all | `52d2e465` | 556 of 557 suites, 9,576 tests passed, 8 skipped. One timeout (5 s) in the axe test of `footer.row` under a load average of 60; alone 44 of 44 |
| Jest, the specs of the two later commits (texts and spec templates only) | `d652e88b` | header 277, app shell 112, neutral content 39, radio 15, drawer 9, modal 11: passed |
| Lint | `d652e88b` | 0 errors, 162 warnings, none in a new line |
| Library | `d652e88b` | exit 0 |
| Storybook | `3521abe0` | exit 0; 1,586 stories (1,563 in 4.0.0, 23 new, none gone) |
| New and changed stories, axe | `d652e88b` | 34 stories × 360, 1024, 1280 px × light, dark: 0 violations in 204 shots (`tmp/story-shots/092/part-a-final`), the accordion story again on `3521abe0`; 5 dialog and drawer stories with the layer open: 0 (`part-a-open`) |
| Existing stories against `baseline` | `611eac8b` | 482 stories, 1,928 shots: 1,582 identical, 346 in 101 stories differ, each explained below |
| Angular 22.0.0 with jsdom | `52d2e465` | radio, top layer, initial and return focus: 14 suites, 215 tests passed |
| To be sure of my own changes | `d652e88b` | demo build: 16 routes prerendered, the request form works; `test:tools` 124 passed; `check-entries` 33 of 33, the closures of modal, drawer and toast included; consumer check on Angular 22.3.4 passed, with its three new rows (centred hero, row header, no `popover` in prerendered HTML) |

`libs` differs between `611eac8b` and `3521abe0` only in new stories, texts and specs, so shots and comparison hold.

**The 101 stories, read box by box:** corners only: `equal-inline-footer*` (3, AC-11), `lc-provider-button` (9, AC-12) · widths of the buttons only: stacked next-step cards (4, AC-10) · side padding: header (37), footer (11, AC-20) · text size and gaps of section items: sidenav (12), placeholder (2, AC-24) · `size="sm"` tables (7, AC-37) · `drawer--header-end-de` (point 4 below) · no box moved, at most 5 levels at edges: alert 2, drawer 2, modal 1, command palette 2, app shell 5, sidenav 3.
**Not compared:** 456 stories that only embed one of these components, left to the full comparison of the review.
**Left for the join, as agreed:** the demo guard, the consumer check on Angular 22.0 and the newest 22, `check-entries`, `test:tools` and the demo build once more on the joined state.

**Sizes (FESM, kB, 4.0.0 → now, gzip in brackets):** modal 26.0 → 27.2 (5.1) · drawer 23.5 → 24.3 (4.8) · toast 25.0 → 25.9 (5.0) · new `internal/overlay` part 5.2 (1.6) · table 187.3 → 192.9 (34.8) · hero 25.7 → 27.8 (4.2) · radio 34.4 → 35.4 (5.5) · sidenav 212.4 → 212.6 · placeholder 30.3 → 30.5.

## For the designer

The design is built as written. 1 and 2 need a decision, 3 to 8 a look.

| | Point |
|---|---|
| 1 | **A header row at 1024 px (AC-20).** From 1024 px the wider edge takes 20 px off the row in `roomy` (16 in `compact`). `navigation-header--one-row-at-1024-de`, row A, needs 951.2 px and has 944: its end group takes a second row up to 1031 px (57 → 109 px high). With the nav padding hook (rows B, C) 32.8 and 48.4 px stay free, in `compact` 54.9 without it. No other of the 84 stories of header, footer, container and page header gets another row at 360, 640, 768, 1024 or 1280 px. **Recommended:** the spacer of a header with a nav gives back its second gap, which nobody sees: from 1024 px `.lc-header--has-nav .lc-header__spacer { margin-inline-start: calc(-1 * var(--_lc-header-gap)); }`. Row A then needs 931.2 px and has 12.8 free, as in 4.0.0; injected, it moves nothing else in the header stories with a nav at 1024 and 1280 px. It fits the header package (AC-23, AC-91), which changes that row anyway. **Or** keep it: JSDoc, story and *Compatibility* already say so. |
| 2 | **`lc-alert` in the centred hero (AC-21)** inherits `text-align: center`: after sending in the demo's closing hero its icon stands at the start (x 391) and its title in the middle of the rest (620 to 708 in an alert of 544 px); shots `tmp/story-shots/092/part-a-demo/end-sent-en-*.png`. **Recommended:** `text-align: start` on the alert's container, so it holds in every centred parent. **Or** add it to the rule for forms. |
| 3 | **Hero, one zero-weight rule more:** a form or fieldset directly in the centred body gets `grid-template-columns: minmax(0, 1fr)`. Without it `justify-content: center` shrank its fields to 218 of 544 px. Other grids of the app in the body still shrink to their content. |
| 4 | **`feedback-drawer--header-end-de` differs** more than A9 allows: it opens a drawer with a backdrop and one without at once. In 4.0.0 the one without lay on top, now the one with (reading 3 of A1). Should the story show one drawer only? |
| 5 | **The sum row keeps 46 px with `size="sm"`** (its own rule, as in 4.0.0; the design names head and body), 12 px more than the rows of 34. |
| 6 | `itemSize="sm"` to touch is 44 px high, in 4.0.0 as now; the table in A3 says 36. |
| 7 | `navigation-header--app-shell-desktop` and `-phone` hold a bare `lc-header`, so they follow the table of AC-20 and can't equal the baseline. A header in a real shell does. |
| 8 | Additions without a visible effect: `autofocus` is set aside during `showPopover()` (the browser would move the focus before the focus trap does); an element outside the document is left alone; a `role` of the app on the outlet stays; the JSDoc of `lc-menu [anchor]` and `lc-app-page [paddingX]`; a paragraph in *Surfaces* on panels that stand in a dialog's body. |

No defect: with the menu open at 360 px axe reports `target-size` for the button under its panel (53 of 5,368 points of it show at the panel's corner). Closing the menu frees it; at load both stories have 0 violations.

## Changed assertions

| Spec | Reason |
|---|---|
| `card.footer-layout` l. 177 · `provider-button.component` (default shape) | AC-11 · AC-12 |
| `page-column` (same values, one place), `container.component`, `footer.row`, `app-page.padding`, `density.large-text` l. 84 | the hooks are read, not declared (AC-20) |
| `table.phone-list` l. 71, `internal/surface/surface` l. 160 | the hook stands in front (AC-33) |
| `table.align`, `table.pagination`, `table.footer-row`, `table.rtl-head`, `table.sticky-column` | selectors read `:is(td, th)` (AC-35); a second observer (AC-36) |
| `focus-indicators` (`NO_RING`) | the wrapper's ring is drawn by the host (AC-36) |

`density.large-text`, `table.sticky-column` and `focus-indicators` are not in the design's list. Each change has its reason in a comment beside it.

## For the backlog

| | Finding (1 to 4 also in 4.0.0) |
|---|---|
| 1 | `lc-popover`, and `lc-menu` at its own trigger, are cut at the edge of a dialog's scrolling body. `lc-menu [anchor]` isn't; `lc-popover` has no such mode |
| 2 | `lcTooltip` in a narrow window: its box reaches up to 8 px past the edge, the text is complete |
| 3 | The other fields with `model()` have the limit AC-45 lifts for the radio group |
| 4 | The gallery's lightbox has a layer of its own (9999) |
| 5 | The `<caption>` of a table scrolls away sideways with the columns at 360 px (its rule is the one of 4.0.0) |

**For the resolution:** a compact table at a card's edge is `size="sm"` plus `--lc-table-edge-padding` (AC-37). `lc-alert` needed no change for stacked buttons: below 576 px they already fill its area, from 576 px they stand side by side at their own width, as documented.

## Changelog entries

The text passes `neutral-content.spec` in `CHANGELOG.md` under `## [4.1.0]`; the file is restored.

### Added

- **`lc-hero align="center"`**: label, title, text and the rows under it stand in the middle of the band, at every width, in RTL and at 200 % text. The text is at most 48rem wide, `[hero-media]` follows below it with its content at its own start edge, and a form in the body stands in the middle as a block while its labels and errors stay at their fields. A paragraph with a `max-width` of its own needs `margin-inline: auto` from you. The default is `start`.
- **`lc-table rowHeaderKey`**: names the column that says what a row is about, such as the name of a project. Its cells become `<th scope="row">` (in a tree and in the list on phones also `role="rowheader"`), so a screen reader reads the name with the other cells of the row. They look like the other cells.
- **`lc-table`: `--lc-table-edge-padding`**: the distance of the first and the last cell, the caption and the pagination from the table's edge, set on the card or any parent. With `<lc-card padding="none">`, a head of your own with `padding: var(--lc-card-padding)` and the hook at the same value, the text of the head, the first and last column and the sum row stand on one line, 18 px (roomy 23) from the card's edge instead of 6 (9), also in the list on phones and in RTL. With `size="sm"` it is the compact table at a card's edge. Write `0px`, not `0`.
- **`lc-table regionLabel`** (`'Table'`): the name of the scroll area where the table is wider than its place (see *Fixed*). Without it the `caption` names the area.
- **`lc-radio-group controlled`**: the marked option follows `value` alone. When the page refuses a choice and keeps or writes back the old value after `(valueChange)`, the old option is marked again, and the focus stays where the tap or the arrow key went. Off (the default), the tapped option stays marked until `value` changes.
- **`--lc-content-padding-inline`**: one hook for the side padding of `lc-container`, `lc-header`, `lc-footer`, `lc-page-header` and `contentWidth`. Set it on any parent, for example `body`: with `40px` the logo, the text and the footer stand at 40 px at every width. `--lc-header-padding-inline` now works from a parent of the header, too.
- **`data-lc-top-layer="off"`** on `<html>`: keeps dialogs, drawers and toasts on the page with a `z-index`, as up to 4.0 (see *Compatibility*).
- **Docs**: *Order of the layers* under *Surfaces*, *Hyphenation* under *Typography*, and the side edge under *Content width*.

### Changed

- **Dialogs, drawers with a backdrop and the toasts over them stand in the browser's top layer** (`lc-modal`, `lc-confirm-dialog`, `lc-command-palette`, `lc-drawer`, `lc-toast-outlet`). A dialog opened from a sticky column, or from a parent with `transform`, `overflow` or a `z-index`, is no longer covered, cut or moved by it. What opened last lies on top: a dialog opened from a drawer covers the drawer, and a toast stays visible and clickable above a dialog. The panels of select, date field, tooltip and menu open above it as before; focus, Escape, backdrop clicks and scroll lock are unchanged. The first load grows by at most 0.1 kB, and browsers without the popover API keep the layers of 4.0. A drawer without a backdrop (`[showBackdrop]="false"`) is part of the page and stays there, so it lies below an open dialog.
- **Header, container and footer stand on one side edge**: 17, 24 and 32 px from 0, 640 and 1024 px (roomy 22, 30 and 40). Before, the logo, the text and the footer's first link stood at 16, 17 and 24 px on a phone and at 24, 32 and 24 px from 1024 px. The header in `lc-app-shell` doesn't move; a footer there stands on the header's edge.
- **`lc-provider-button`** has the corners of the kit's buttons and fields by default (`shape="control"`, 12 px, follows `--lc-radius`). `shape="pill"` keeps the round look of 4.0.
- **`lc-table focusRow()`** also works for rows that aren't clickable: the row takes the focus without becoming a tab stop, and Tab goes on to the next control. The focus ring now shows after a mouse click, too.

### Fixed

- **`lc-next-step-card actionsLayout="stacked"`**: the card's own buttons and its link fill the line and are equally wide, with both `actionsStyle` values (at 360 px 242 and 242 px instead of 150 and 208). A long label takes a second line and is never cut.
- **`lc-card footerLayout="equal-inline"`**: the buttons keep the corners of a button (12 px instead of 20), so a label of two or three lines keeps at least 5 px to the outline (was 3.2).
- **`lc-sidenav` and `lc-sidenav-placeholder`**: the items of a section look like loose items: 15 px text instead of 14 in `roomy` and on touch screens, and in a section without groups no gap of 4 px (roomy 6) between them. Everything inside a group has 14 px there, a group in it included (was 15).
- **`lc-table size="sm"`**: head and rows have the documented height, 34 px instead of 42 for a row (roomy 48 instead of 56, on touch screens 44 instead of 48), and the head has the 12 px text of the cells. The list on phones doesn't change.
- **`lc-table`: a table wider than its place scrolls with the keyboard** (WCAG 2.1.1). Only there the scroll area is a tab stop with a name and a focus ring, and the arrow keys move it.
- **`lc-radio-group` in a form** follows the form: when the page or the form's model writes the old value back after a tap, the old option is marked again. Before, the tapped one stayed marked while the form held the other value.
- **No hyphens in names**: an element you put into the body of `lc-accordion` or `lc-note`, into a narrow `lc-alert` (below 16rem) or into the `title-suffix` of `lc-page-header` no longer inherits automatic hyphenation, so a file name or an ID keeps its spelling. Longer text in such an element needs `hyphens: auto` of its own; text written directly in the body hyphenates as before.

### Compatibility

- No API breaks: every new input and hook is optional. Visual baselines move for `lc-provider-button` without `shape`, stacked `lc-next-step-card`s, `equal-inline` card footers, sections in `lc-sidenav`, tables with `size="sm"`, and by up to 8 px (roomy 14) at the sides of `lc-header` and `lc-footer`. An open drawer can differ by a few levels at edges and shadows; no box moves.
- A `Record<ProviderButtonShape, …>` in your code needs the key `control`.
- A header above a side navigation without `lc-app-shell` moves its end group by 8 px (roomy 10) from 1024 px (the menu button and the brand stay); `--lc-header-padding-inline: var(--lc-card-padding-lg)` keeps the edge of 4.0.
- A header with `navItems` has 16 px (roomy 20) less room from 1024 px. Where its row had less than that free, the actions take a second row, as they do with large text: a German row that needed 951 of 964 px in `roomy` now has 944. `--lc-header-nav-link-padding-inline: var(--lc-space-2)`, or a smaller `--lc-header-padding-inline`, brings it back on one row.
- An element of your own with a high `z-index` no longer lies above an open dialog. Give it `popover="manual"` and call `showPopover()` after the dialog has opened, or set `data-lc-top-layer="off"` on `<html>`.
- An app that turns the top layer off for the overlays of `@angular/cdk` (`OVERLAY_DEFAULT_CONFIG` with `usePopover: false`) needs `data-lc-top-layer="off"`; otherwise a dialog covers its own select, date, menu and tooltip panels. With the CDK's default there is nothing to do.
