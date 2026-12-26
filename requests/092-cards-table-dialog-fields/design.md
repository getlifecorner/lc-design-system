# Design 092: Gaps found while moving to 4.0, and everything still open from 3.65

- **Status:** Part A (rounds 1 and 2) is ready and frozen for the build since 2026-12-26 17:41 · round 3 is in four files of its own, linked at the end
- **Spec:** [spec.md](spec.md) — Part A: AC-10, 11, 12, 20, 21, 24, 28…30, 33…37, 45, 52, each with AC-1…9
- **Change notes:** none since the handoff. Changed right before it (for whoever read the file earlier): step 1 of AC-28…30 has the kit's own switch `data-lc-top-layer` instead of the CDK's token, with its rows in A1, A2 and A9; the media card of the centred hero in A8 and A9

How the values were taken: on the static Storybook of 4.0.0 (`6c493cb2`) in Chromium, with the rules below injected as CSS or script. "Before" is 4.0.0, "after" is the expected result. `compact / roomy / touch` are the densities (touch: below 1024 px or a coarse pointer). Paths without a folder are below `libs/angular-ui-kit/src/lib/`, and line numbers are those of 4.0.0. A2, A8 and A9 are the template's §2, §8 and §9.

# Part A — rounds 1 and 2

## A1. Approach

| AC | Component | What changes | Pattern followed |
|---|---|---|---|
| 10 | next-step-card | Stacked: the button fills its host. `lc-alert` needs no change | `.lc-alert__action > lc-button > .btn { width: 100% }` |
| 11 | card | `equal-inline` buttons keep the button's own corner | `--lc-button-radius` |
| 12 | provider-button | New `shape` value and default `control` | buttons and fields, `--lc-radius-control` |
| 52 | accordion, note, alert, page-header | Projected elements don't inherit `hyphens: auto` | zero-weight `:where()` rules (table, 3.19) |
| 21 | hero | `align="center"`, CSS only | `contentWidth`, `edge` |
| 24 | sidenav, sidenav-placeholder | One size and one distance on the top level | the nav's own `gap` |
| 20 | header, container, footer, page-header | One set of steps and one hook for the page's side edge | `mix.page-column`, "read, never declare" (`lc-alert`, 3.43) |
| 33 | table | Public hook for the edge padding | `--_lc-table-edge` |
| 28…30 | modal, drawer (confirm-dialog and command-palette use modal), toast-outlet | Raised into the browser's top layer by script | what CDK 22 does with its overlays (`popover="manual"`) |
| 34…37 | table | `focusRow` for plain rows, `rowHeaderKey`, named scroll area, `size="sm"` as documented | `showMoreByButton` (`tabIndex = -1`), footer row header, dependency-viewer region |
| 45 | radio-group | Follows the form; new `controlled` for a bound `value` | the table's controlled `expandedIds` |

**Readings of the spec** (assumptions, recorded so that the review measures the same thing):

1. **AC-10, alert:** below 576 px of its own width all stacked buttons already equal the area (276/276 and 244/244 px); from 576 px they stand side by side at their natural width, which `AlertActionsLayout` documents. That stays.
2. **AC-24, "top level":** loose items, top groups and the items of a section *without* groups. A section *with* groups is a tree since 4.0 (36/40/44 px rows, 1 px gap) and keeps that; only its font size becomes one.
3. **AC-28, drawer:** raised only with a backdrop (`showBackdrop()`). Without one it is part of the page (no trap, no lock, no `aria-modal`) and stays in the page's layer; raised, it would cover a page menu that opens beside it (measured: the menu lies above it in 4.0.0).
4. **AC-33, "the card head's text":** with `padding="none"` the card's own `title` has no padding either, so the head in the story is an element of the app with `padding: var(--lc-card-padding)`.
5. **AC-37: yes, `size="sm"` plus the hook is the compact table at a card's edge**, so no density input. But `size="sm"` doesn't do in 4.0.0 what it documents: rows are 42 px instead of 34, because `.lc-table tbody tr { height }` has no size step. That is fixed here.
6. **AC-45:** a Signal Forms validator never changes a value, so with a schema that rejects `b` the field holds `b`, marked, with its error. What goes back is a page or a form model that writes the old value. For `[value]`/`[(value)]` the group can't tell a start value from a value that is held on purpose, so following it is opt-in (`controlled`); in a form it always follows.

**For the release notes: what goes beyond the spec or interprets it** (designer's decisions; the dispatcher let 1–5 stand on 2026-12-26, 6 came after that)

| | Decision | Named in |
|---|---|---|
| 1 | **`size="sm"` of `lc-table`: rows 42 → 34 px**, as documented (roomy 56 → 48, touch 48 → 44; head text 13 or 14 → 12 px). An exception to AC-6 | CHANGELOG *Fixed*, with the values |
| 2 | **`controlled` of `lc-radio-group` is opt-in** for a bound `value`; in a form the group always follows the form | *Added*; the form in *Fixed* |
| 3 | A drawer without a backdrop stays in the page's layer (reading 3) | *Changed*, beside the top layer |
| 4 | `lc-alert` doesn't change (reading 1) | *Resolution*, the answer to the requester |
| 5 | Stories whose drawer is open at load differ by hash only (A9). An exception to AC-6 | `review.md`, `release.md` |
| 6 | `data-lc-top-layer="off"` on `<html>` keeps the layers of 4.0 (A2; A3, AC-28…30, step 1) | *Added* and *Compatibility* |

## A2. Public API

| Kind | Name | Type | Default | Description (JSDoc) |
|---|---|---|---|---|
| input | `lc-provider-button` `shape` | `ProviderButtonShape` | `'control'` (was `'pill'`) | `control` has the corners of the kit's buttons and fields (12 px, follows `--lc-radius`), `pill` is fully round, `rectangular` has the provider's 4 px. |
| input | `lc-hero` `align` | `HeroAlign` | `'start'` | Where the text stands (since 4.1): at the start edge, or `center`: label, title, body (at most 48rem) and the rows in it stand in the middle, and `[hero-media]` follows below the text at every width. |
| input | `lc-table` `rowHeaderKey` | `string \| undefined` | `undefined` | The column whose cells name their row (since 4.1), such as the name of a project: its cells become `<th scope="row">`, so a screen reader reads them with the other cells of the row. They look like the other cells. |
| input | `lc-table` `regionLabel` | `string \| undefined` | `undefined` | Name of the scroll area (since 4.1). Where the table is wider than its place, the area is a tab stop and the arrow keys scroll it. Unset, `caption` names it, else "Table". |
| input | `lc-radio-group` `controlled` | `boolean` | `false` | The marked option follows `value` alone (since 4.1): when the page keeps or writes back the old value after `valueChange`, the old option is marked again. Off, the tapped option stays marked until `value` changes. In a form (`[formField]`, `[formControl]`, `[(ngModel)]`) the group always follows the form. |
| method | `lc-table` `focusRow(rowId)` | unchanged | — | Replace "not clickable in flat mode … left alone": since 4.1 a row that isn't clickable takes `tabindex="-1"`, holds the focus without being a tab stop, and Tab goes on to the next control. The focus ring always shows. |
| CSS hook | `--lc-content-padding-inline` | length | unset: 17 / 24 / 32 px (roomy 22 / 30 / 40) from 0 / 640 / 1024 px | Side padding of `lc-container`, `lc-header`, `lc-footer`, `lc-page-header` and of `contentWidth`. Set it on any ancestor, e.g. `body`. |
| CSS hook | `--lc-header-padding-inline` | length | unset: as above; in `lc-app-shell` as in 4.0.0 | Now only read, so it works from an ancestor. |
| CSS hook | `--lc-table-edge-padding` | length | unset: `--lc-card-padding` framed or directly in a card, `--lc-cell-padding` (5 / 8 px) in an element of its own there | Distance of the first and last cell, the caption and the pagination from the table's edge. Write `0px`, not `0`. |
| attribute on `<html>` | `data-lc-top-layer` | `off` | unset | Since 4.1 dialogs, drawers with a backdrop and the toasts over them stand in the browser's top layer. `off` keeps them on the page with a `z-index`, as up to 4.0: for an app that sets `usePopover: false` for the CDK, or whose own layer has to lie above a dialog. Read each time a layer opens. |
| type | `HeroAlign` | `'start' \| 'center'` | — | New, beside `HeroEdge`. |
| type | `ProviderButtonShape` | `'control' \| 'pill' \| 'rectangular'` | — | One value more. |

**Default rendering unchanged:** every new input is off by default and adds no class, attribute or element (`hero--align-center` only for `center`; `<th>`, `tabindex` and `role` only where asked for or where the table scrolls). `@if` comments may be added in the table; the expected HTML of the compat check must pass. The listed exceptions are AC-6's, plus the two in A1.

**Compatibility notes for the CHANGELOG**

- `lc-provider-button` without `shape` has 12 px corners; `shape="pill"` keeps the round look. A `Record<ProviderButtonShape, …>` of an app needs the new key.
- Header, container and footer stand on one edge (values in A3). A header above a side navigation without `lc-app-shell` moves its end group by 8 px from 1024 px (the hamburger and the brand stay at 33 and 59 px); `--lc-header-padding-inline: var(--lc-card-padding-lg)` keeps 4.0's edge.
- An own element with a high `z-index` no longer lies above an open dialog. It needs `popover="manual"` and `showPopover()`, or the app keeps the layers of 4.0 with `data-lc-top-layer="off"`. A dialog opened from a drawer now lies above it.
- An app that turns the top layer off for the CDK (`OVERLAY_DEFAULT_CONFIG` with `usePopover: false`) needs `data-lc-top-layer="off"` from this version on; without it the dialog covers its own select, date, menu and tooltip panels (measured with select and datepicker). With the CDK's default nothing is to do.
- `size="sm"` of the table has the documented heights.

## A3. Anatomy and layout

### AC-10 next-step-card (`next-step-card.component.scss` l. 170–181)

The stacked rule stretches only the `lc-button` hosts. Add `inline-size: 100%` for `> .btn`, `> lc-button > .btn` and the same two below `.lc-next-step-card__actions-slot` (`display: contents`), so the parts of a split button aren't touched. No maximum width. JSDoc of `secondaryLabel` and `actionsStyle` says "ghost … with a chevron"; the template draws `outline` without one: correct the text.

| Story, area px at 360 / 1024 / 1280 | `.btn` before | after |
|---|---|---|
| `stacked-actions` 242 / 354 / 354 | 198·200 / 186·188 | = area |
| `stacked-built-in-actions-de` 242 / 474 / 474 | 235·101 / 221·94 | = area |
| `equal-answers-stacked` 242 / 906 / 1162 | 150·208, 128·166 / 140·196, 120·156 | = area |

### AC-11 card (`card.component.scss` l. 414) and AC-12 provider button

- AC-11: drop the `border-radius` line of `equal-inline`; the rest stays (`padding-inline: 8px`, wrapping, stack below 12rem). Corner 20 → 12 px. Smallest distance of a label's corner to the outline: 3.2 → at least 5.0 px (two- and three-line labels, 200 % text).
- AC-12: `.lc-provider-button--control { border-radius: var(--lc-radius-control) }`; with `iconOnly` a 12 px square like an icon button. The JSDoc of the type and the stories' text no longer call the pill the kit's shape (component.ts l. 28, 115; stories l. 51, 93, 133, 206).

### AC-52 hyphenation

The container keeps `hyphens: auto` for text written directly in it, so nothing visible changes; an *element* projected into it starts with `manual` again. The weight is zero, so a class of the app wins.

```scss
:where(.lc-accordion__body) ::ng-deep > * { hyphens: manual; }   // accordion; the same in the note for .lc-note__body
:where(.lc-alert__content) > * { hyphens: manual; }              // inside `@container lc-alert (width < 16rem)`, beside the `auto`
.lc-page-header__title-suffix { hyphens: manual; }               // the wrapper of [slot='title-suffix'] in the title
```

Computed `hyphens` of a projected `<span>`: accordion body, note body, narrow alert and title suffix `auto` → `manual`. No accordion, note or page-header story changes (75 stories × 360/1280).

| Scan of every rule with `hyphens: auto` | Result |
|---|---|
| Containers of projected content | accordion body (l. 143), note body (l. 54), alert content below 16rem, page-header title with its suffix: fixed above. Bodies of card, list, menu, drawer and modal set none |
| Own titles and messages, stay `auto` | accordion title, assignment, bar-chart, bar-list, bottom-nav, calendar, card title, command-palette, datepicker, description-list term, drawer heading, empty-state, gantt, hero title, list label and heading, menu, next-step-card title, note title, pipeline, select, sidenav, stat-trend, steps, tag-input, timeline title, toast, waterfall; `lc-markdown` by its hook |
| `lc-chip` with wrapping | stays: the projected text is the chip's label (`chip.wrap.spec.ts` l. 126) |

Docs (`docs/typography.mdx`, new heading "Hyphenation"): the kit hyphenates its own titles and messages in the `lang` of the page; prose in a body hyphenates with `hyphens: auto` on the app's own element. WebKit isn't in the gate: the requester checks in Safari.

### AC-21 hero, `align="center"`

```
360 px                                  1280 px
|          Label                |       |                        Label                         |
|     Title, balanced,          |       |                 Title in the middle                  |
|      in the middle            |       |        body, at most 48rem = 768 px, centred         |
|  body text, centred, 288 px   |       |             [ Action ]  [ Action ]                   |
|  [ Action ] [ Action ]        |       |                       40 px                          |
|          32 px                |       |          media, at most 23rem = 368 px, centred      |
|   media, content at start     |       |   footer cells: the grid stays, text centred in each |
```

```scss
.hero--align-center { text-align: center; }
.hero--align-center .hero__body { margin-inline: auto; }
// rows of the app (actions, badges) and blocks with a width of their own; zero weight, so the app's own rule wins
:where(.hero--align-center .hero__body) ::ng-deep > * { justify-content: center; margin-inline: auto; }
// a form stands in the middle, its labels and errors stay at their fields
:where(.hero--align-center .hero__body) ::ng-deep :where(form, fieldset) { text-align: start; }
// below the text at every width, without the line above it
.hero--align-center .hero__media { margin-inline: auto; padding-top: 0; border-top: 0; text-align: start; }
```

The two-column grid from 1024 px (l. 329) applies only without the class: `.hero:not(.hero--align-center) .hero__inner:has(…)`. Measured: centre x of label, title, body, rows and media 180 at 360 px and 640 at 1280 px, the same in RTL and at 200 % text, no overflow; a form with `max-width: 34rem` centre 640 with label x = field x (without the two rules 528, and labels 46–54 px beside their fields). A `p` with a `max-width` of its own needs `margin-inline: auto` from the app (the kit's reset sets `p { margin: 0 }`): say so in the JSDoc.

### AC-24 sidenav (`sidenav.component.scss`, `_sidenav-docked.scss`)

| Item (font px / row px / gap px) | compact | roomy | touch | after |
|---|---|---|---|---|
| Loose item, top group | 14/42/0 | 15/46/0 | 15/44/0 | unchanged |
| Item of a section without groups | 14/42/**4** | **14**/46/**6** | **14**/44/**4** | 14/42/0 · 15/46/0 · 15/44/0 |
| Section with groups: group row · item | 14/36/1 · 14/36/1 | 15/40/1 · **14**/40/1 | 15/44/1 · **14**/44/1 | one font size (14 · 15 · 15), rest unchanged |
| Child of a group | 14/36/1 | 14/40/1 | 14/44/1 | unchanged; a group row nested in it 15 → 14 px |
| Drawer at 360 px, section item | – | – | **14**/44/4 | 15/44/4 (the gap is right already) |
| `itemSize="sm"` section item | 14/36/0 | **14**/36/0 | **14**/36/0 | 14/36/0 · 15/36/0 · 15/36/0 |
| `transparent`, section titles, rail | | | | unchanged (16/48/4 · 13–14 px · 2 px) |

- Font: replace `.lc-sidenav__nav-item--child { font-size }` (l. 459) by `.lc-sidenav__nav-children .lc-sidenav__nav-item { font-size: var(--lc-font-size-sm) }` in the same place; a heavier rule breaks the 16 px of `transparent`. The class stays in the markup (`sidenav.top-slot-and-hooks.spec.ts` l. 261), and `.lc-sidenav__nav-loading` stays small.
- Gap: one private value on the nav (`0px` docked, `--lc-gap-xs` in the drawer), read by the nav and by `.lc-sidenav__section-items` in both mixins (`sections` l. 281, `sections-boxes` l. 320). The weight stays, so tree, rail and `transparent` still win. `lc-sidenav-placeholder` follows through the mixin.

### AC-20 one side edge

```
360 px, compact                     1280 px, compact
|17|logo                    ☰|17|   |32|logo   nav …                         actions|32|
|17|text of lc-container     |17|   |32|text of lc-container (size="full")          |32|
|17|first footer link        |17|   |32|first footer link   …                       |32|
```

| Width | logo · container text · first footer link before, compact (roomy) | after |
|---|---|---|
| 320, 360 | 16·17·24 (16·22·30) | 17 (22) all |
| 767 | 16·24·24 (16·30·30) | 24 (30) all |
| 768 | 22·24·24 (27·30·30) | 24 (30) all |
| 1024, 1280 | 24·32·24 (30·40·30) | 32 (40) all |

`--lc-content-padding-inline: 40px` on `body` gives 40·40·40 at every width, in both densities and in RTL. No overflow at 320 px.

- One shared mixin has the steps (`--lc-card-padding`, from 640 px `-lg`, from 1024 px `-xl`), each behind the hook. Read by `lc-container`, `lc-header`, `lc-footer` (columns and `row`; `compact` stays), by `lc-page-header` behind its own hook, and by the last step of `mix.page-column`: `calc(max(0px, (100% - max) / 2) + var(--lc-content-padding-inline, var(--lc-card-padding-xl)))`. `container--no-padding` stays 0.
- Header (l. 32, 46, 64–67, 238): one private property holds the first value set of `--lc-header-padding-inline`, the shell's private value, `--lc-content-padding-inline`, the step. The padding and the hamburger's formula read it, so the glyph stays at 33 px.
- `lc-app-shell` sets that private value on `.lc-app-shell__header` and `.lc-app-shell__footer`: 4.0.0's header values (`--lc-card-padding-lg`, up to 768 px `--lc-page-padding`). The header in the shell is unchanged; a columns or row footer there stands on the page's edge up to 768 px (16 instead of 24 or 17 px). `lc-app-page paddingX="header"` keeps its values.
- Docs: `docs/sizes-motion.mdx`, "Content width": the hook beside `--lc-content-max-width`.

### AC-33 table edge and AC-37 `size="sm"` (`table.component.scss` l. 1048, 1180–1206)

```
lc-card padding="none", --lc-table-edge-padding: var(--lc-card-padding)      360 px (phone list)
|1|17| Projects 2026                              308.600,00 € |17|1|        |1|17| Projects 2026        |17|1|
|1|17| Project           Lead              Sum                 |17|1|        |1|17| Dachgarten Morgenbucht|17|1|
|1|17| Dachgarten …      Ben Ito     84.000,00 €               |17|1|        |1|17| Ben Ito · 84.000,00 € |17|1|
```

- Both private values read the hook first in all three host rules (framed, bare, on-surface): `--_lc-table-in` and `--_lc-table-edge: var(--lc-table-edge-padding, <today's value>)`. The phone list keeps its `--_lc-table-edge: 0px` (its rows use `-in`).
- `.lc-table { --lc-table-edge-padding: initial; }`, so a table in a cell starts anew (as `:host` does for the private values). Say why in a comment.
- A table with `[framed]="false"` on the page has no edge of its own and doesn't read the hook.

| Text to the card's outer edge, border included (first = last = head = foot, 360 and 1280 px, LTR and RTL) | compact | roomy |
|---|---|---|
| Card title · table directly in the card, unchanged | 18 · 18 | 23 · 23 |
| Table in an element of its own, card with padding, unchanged | 23 | 31 |
| `padding="none"`, own element, without the hook, unchanged | 6 | 9 |
| the same with the hook at `var(--lc-card-padding)`, also with `size="sm"` | 18 | 23 |

`size="sm"`: rows and cells of head and body get `height: max(var(--lc-control-height-sm), calc(var(--lc-row-height) - 0.5rem))`, the head's font is `--lc-font-size-xs` as the cells'. Checked in the rule's own place: the phone list keeps its rows (`phone-de` 188/103 px, `worklist-de` 104–126 px).

| `size="sm"`, head / rows | compact | roomy | touch |
|---|---|---|---|
| before | 34 / 42, head 13 px | 48 / 56, 14 px | 40 / 48, 13 px |
| after | 34 / 34, head 12 px | 48 / 48, 12 px | 44 / 44, 12 px |

A row with badges is 38 px. The JSDoc (component.ts l. 446), the argType and the story text already promise 34 px.

### AC-28…30 the top layer

```
page  < z-index 1…9999 >        top layer, in the order of opening
  header 900, menu 9999   |   backdrop → dialog → select, date, tooltip panels → dialog on top → toasts
  drawer without backdrop |   drawer with a backdrop (its wrapper .lc-drawer)
```

1. **Conditions:** `'showPopover' in document.body`, and `<html>` has no `data-lc-top-layer="off"` (read each time a layer opens). Otherwise everything stays at `position: fixed` with 999, 1000, 1100 and 1200 (jsdom, the server, older browsers, an app that switches it off). **Modal, drawer, toast and `internal/overlay` import nothing but types from `@angular/cdk/overlay`**, so they don't read the CDK's own switch: its token lies in one file with the whole overlay, and the bundler moves that file into the first load as soon as a lazy route uses it (table below). A token of the kit's own is out too: a public symbol and an import for a rare case. The attribute has the place and the form of `data-lc-frame` and `data-lc-density`.
2. **Raise:** set `popover="manual"` and call `showPopover()` in the same task as the insertion (a render effect, never a timer), in the browser only and never in the template: a `popover` attribute hides an open dialog in prerendered HTML. Modal: backdrop, then dialog. Drawer with a backdrop: `.lc-drawer`. No element is added. `<dialog>.showModal()` is out: it makes panels and toasts outside the dialog inert.
3. **Role:** an element with `popover` and no role becomes a nameless `group` in the accessibility tree (measured). Set `role="presentation"` together with the attribute on `.lc-modal-backdrop`, `.lc-drawer` and the toast outlet's host; then the tree is that of 4.0.0.
4. **Undo the browser's popover styles in the base rules** (before sizes and placements, which still win), and `::backdrop { display: none }` on all of them, as the CDK does, so a global `::backdrop` rule of an app doesn't dim twice:

```scss
.lc-modal-backdrop, .lc-drawer { width: auto; height: auto; margin: 0; padding: 0; border: 0; overflow: visible; color: inherit; }
.lc-drawer { background: transparent; }
.lc-modal { right: auto; bottom: auto; height: auto; margin: 0; padding: 0; overflow: visible; }
:host([popover]) { display: block; position: fixed; inset: 0; width: auto; height: auto; margin: 0; padding: 0; border: 0;  // toast-outlet
  overflow: visible; background: transparent; color: inherit; pointer-events: none; }
```

5. **Toasts:** the outlet's host is raised while at least one dialog or drawer is raised, raised again (hide and show in one task) when another one opens, and lowered (attributes removed) after the last one closed. The live regions stay in the DOM. It needs an internal signal of the raised dialogs, e.g. beside `OverlayStackService`.
6. `showBackdrop` switched while the drawer is open raises or lowers it; the focus stays. A layer that leaves the DOM needs no `hidePopover()`. Order of Escape and backdrop clicks: `OverlayStackService`, unchanged.
7. Docs: `docs/surfaces.mdx`, "Order of the layers": dialog, drawer with a backdrop, panels, and toasts while a dialog is open stand in the top layer, above every `z-index`, the last one opened on top; the numbers are the fallback. Below the table the switch and the two cases that need it (A2); not in the overview's settings, which every app chooses. The JSDoc of modal and drawer names it. Correct the z-index comments in header, modal and toast-outlet.

| Prototype, 360 and 1280 px | Result |
|---|---|
| Boxes, colours, borders and paddings, 12 stories of modal, drawer and confirm-dialog | 0 differences |
| Neighbour with a higher `z-index` | before: covers dialog and backdrop; raised: dialog and backdrop on top |
| Select, combobox, datepicker, date-range-picker, popover, tooltip, menu inside | same offset to the trigger, hit by `elementFromPoint`; Escape closes the panel only |
| Shown in the task of the insertion, with motion | every animation runs once; focus goes in and back to the trigger |
| Toast fired over a dialog, 5 stories | not raised: covered; raised: hit, 0 px moved, focus in the toast kept |
| Select and datepicker panel with the CDK's switch off (its `popover` removed) | dialog raised: **covered by the dialog**; dialog not raised: hit. With the CDK's default: hit in both |

| First load, JS raw / gzip kB (production build, Angular 22.2.2, kit 4.0.0) | without | with the CDK's token |
|---|---|---|
| only `lc-modal` · `lc-drawer` · `lc-toast-outlet` | 288.6 / 89.4 · 287.7 / 89.2 · 277.1 / 86.0 | +0.1 / +0.1 or less, each |
| the same in the shell, with select, datepicker and tooltip on a lazy route | 310.2 / 97.7 · 309.8 / 97.6 · 295.7 / 93.0 | **+53.8 / +13.2 · +53.8 / +13.2 · +55.9 / +14.0** |

### AC-34, 35, 36 table

- **`focusRow`** (component.ts l. 1816): a row without `tabindex` gets `tabIndex = -1` first; every target (link, clickable row, plain row) is focused with `focus({ focusVisible: true })`. Before, a call from a mouse click showed no ring. A table that never calls it has no new `tabindex`; tree mode keeps its roving stop.
- **`rowHeaderKey`**: the cell's inner markup moves into one `ng-template` that `td` and `th` share, with the same classes, styles and events. Every rule on a body `td` reads `:is(td, th)` (same weight): `table.component.scss` l. 89, 119, 147, 162, 177–186, 197, 344–354, 613, 760–765, 829, 865, 901, 1043–1054, 1416–1462, 1477; plus `:where(.lc-table tbody tr th) { font-weight: inherit; text-align: inherit; }`. Swapped in 59 stories × 2 widths: 0 px moved, no computed property differs on the cells.
- **Scroll area**: only while `scrollWidth > clientWidth + 1`, the wrapper has `tabindex="0"`, `role="region"` and `aria-label = regionLabel() || caption() || 'Table'`. Measured in the browser by a `ResizeObserver` on the wrapper *and* the `<table>` (pattern `stickyBox`, l. 895–950); not with `[responsive]="false"`, not on the server.
- **Its ring** is drawn by the host, because an outline of the wrapper disappears below sticky cells (`isolation` doesn't help):

```scss
:host(:has(> .lc-table-wrapper:focus-visible)) { display: block; position: relative; }
:host(:has(> .lc-table-wrapper:focus-visible))::after { content: ''; position: absolute; inset: 0; z-index: 4; pointer-events: none;
  border-radius: inherit; outline: 2px solid var(--lc-focus); outline-offset: -2px; }   // forced colours: Highlight
```

### AC-45 radio group

`ngOnChanges` notes the last `value` that was *written* (by a binding or a form). In a form (`NgControl` found) or with `controlled`, `select()` checks after the next render: when `value()` is still the tapped one and the written one differs, the written one is set back without `valueChange`. Compare with the last written value, never with the control's. The silent write is the developer's choice; it must exist in Angular 22.0. Without form and `controlled` everything is as in 4.0.0 (pin it in a spec). `lc-radio` alone doesn't change.

## A4. States

| Part | States |
|---|---|
| Buttons (10, 11, 12) | Only width and corner change; hover, focus, disabled and loading are the button's. Long German labels wrap (measured with three lines) |
| Hero (21) | 200 % text: one column, no overflow. No media or an empty slot: nothing below the text. `slim`, `page-band`, `aurora`, `contentWidth` combine |
| Sidenav (24) | Active, hover, focus and rail unchanged; loose items and section items are now one list to the eye |
| Dialog (28…30) | Closed: nothing in the DOM. Opening, closing and reduced motion as in 4.0.0. Dialog over dialog: the later one on top, Escape closes only that one |
| Toast (29) | Empty outlet: raised but not hit (`pointer-events: none`) |
| Table row (34) | Focus: ring 2 px, −2 px, over sticky cells. Unknown id, no `idKey`, row not rendered: nothing happens |
| Scroll area (36) | Doesn't scroll: no attribute. Starts to scroll at 200 % text or in a narrow place: attributes appear, focus stays. Empty table: as measured |
| Radio group (45) | Taken back: the old option is marked, the focus stays on the tapped one, the page says why through `error` (`role="alert"`). Second tap on the same option: `valueChange` again |

## A5. Theming

No new colour token. Contrast computed with the WCAG formula, light / dark:

| Element | On | Contrast | Needed |
|---|---|---|---|
| Focus ring `--lc-focus` (#186978 / #a1d3de): row, scroll area | `--lc-surface` (#ffffff / #1c3f4f) | 6.31 / 6.88 | 3 |
| | `--lc-hover` · `--lc-selected` · `--lc-sunken` | 5.78 / 6.10 · 5.42 / 5.59 · 5.86 / 8.40 | 3 |
| | page `--lc-sheet` (#f6f9f9 / #0d2e3c) | 5.96 / 8.75 | 3 |
| Table head at 12 px, `--lc-ink-2` | `--lc-surface` | 7.72 / 6.89 | 4.5 |
| Small cells at 12 px, `--lc-ink` | `--lc-surface` | 17.5 / 10.09 | 4.5 |

Forced colours: both rings in `Highlight`; dialog, drawer and toast keep their borders of 4.0.0.

## A6. Accessibility

| AC | Requirement |
|---|---|
| 21 | Order in the DOM and for the keyboard unchanged: label, title, body, media, footer |
| 28…30 | `role="dialog"`, `aria-modal`, name, trap, scroll lock, first focus and the way back as in 4.0.0; wrappers with `role="presentation"` (A3, 3). The outlet's `aria-live` regions are never removed |
| 34 | WCAG 2.4.7: the ring shows after a mouse click too. 2.4.3: Tab goes to the next control, Shift+Tab to the previous one |
| 35 | `<th scope="row">`; in tree mode and in the phone list also `role="rowheader"` (as the footer row), since those tables set their roles by hand |
| 36 | WCAG 2.1.1: a stop only where it scrolls, also when cells hold controls (they don't reach every column). Arrow keys are the browser's own. axe `scrollable-region-focusable` clean |
| 37 | `sm` keeps 44 px rows to touch |
| 45 | `input.checked` and the marked look always agree; native arrow keys take the same path |

## A7. Texts

| Input | EN default | DE |
|---|---|---|
| `lc-table regionLabel` (only when `caption` is empty too) | `Table` | `Tabelle` |

No other built-in text. Existing labels are not touched.

## A8. Stories

Story id = export name. German stories set `lang="de"`; page frames use `layout: 'fullscreen'`. New in `docs/sample-data.mdx` first, *Extreme lengths*, "Long file name": `pflegeplan-dachgarten-morgenbucht-2026-11-17.pdf` / `care-plan-morgenbucht-roof-garden-2026-11-17.pdf`.

| Expected ID | Args and content | Shows |
|---|---|---|
| `form-provider-button--sizes-and-shapes` | extended by `shape="pill"` in both sizes and `iconOnly` | AC-12 |
| `components-accordion--projected-file-names-de` | accordion and `lc-note` with the long file name (`nowrap`, ellipsis) and a paragraph with the app's own `hyphens: auto` | AC-52 |
| `layout-hero--centered` | label, title "More green for the roof.", text, two buttons, badges, `[hero-footer]` | AC-21 |
| `layout-hero--centered-with-media-de` · `--centered-with-form-de` · `--centered-rtl` | the card of `with-media` with two lines of text above its rows, which stand at the card's start edge · request form as in `text-on-the-band` · Arabic direction with the same card | AC-21 |
| `navigation-sidenav--sections-and-loose-items` | two loose items, a section without groups, a section with a group and children | AC-24 |
| `layout-container--one-edge` | `lc-header`, `lc-container size="full"`, `lc-footer`, none with `contentWidth` | AC-20 |
| `layout-container--content-padding-hook` | the same with `--lc-content-padding-inline: 40px` on the wrapper; rewrite the text of `layout-footer--row-gutter` to the hook | AC-20 |
| `data-display-table--edge-padding-de` · `--edge-padding-rtl` | `lc-card padding="none"` with a head element of the app and the project table in an element of its own; hook on the card; phone columns | AC-33 |
| `data-display-table--compact-at-the-edge` | the same with `size="sm"`, beside a card whose table is a direct child | AC-37 |
| `feedback-modal--over-a-sticky-column` · `feedback-drawer--over-a-sticky-column` | trigger and dialog in a `position: sticky; z-index: 0` column, the neighbour column `z-index: 1` with an opaque card reaching under the dialog | AC-28 |
| `feedback-modal--dialog-over-dialog` | a drawer whose button opens a modal, whose button opens a confirm dialog | AC-29 |
| `feedback-modal--panels-in-a-dialog-de` · `feedback-drawer--panels-in-a-drawer-de` | `lc-select`, `lc-menu`, `lc-datepicker`, `lc-popover`, a tooltip, a button that fires a toast | AC-29 |
| `data-display-table--focus-a-plain-row` | tasks, not clickable; a button above calls `focusRow`, a link below | AC-34 |
| `data-display-table--row-header-de` | cost centres with `rowHeaderKey`: plain, sticky first column, phone list | AC-35 |
| `data-display-table--scroll-region-de` | cost centres with seven columns, `caption`; a second small table that doesn't scroll | AC-36 |
| `form-radio-group--controlled` | "Cost centre of the delivery": 4711 Garden care, 4713 Construction (chosen), 4718 Lighting; the page refuses 4718 with `error` "4718 Lighting has no budget left for 2026. It stays with 4713 Construction."; `play` taps and uses the arrow keys | AC-45 |
| `form-radio-group--signal-form-taken-back` | the same as a Signal Form whose model writes 4713 back | AC-45 |

Stories that change without a new one: next-step-card `stacked-actions`, `stacked-built-in-actions-de`, `equal-answers-stacked` (AC-10); card `equal-inline-footer*` (AC-11).

**Demo:** no new component, so no coverage row changes. `/` (start page): the closing hero with the request form gets `align="center"` (`start-page.html` l. 143); the sign-in dialog's provider button takes the new corner by itself. `/projects` and `/costs`: `rowHeaderKey` for the project and the cost centre name (`projects-page.html` l. 21, `costs-page.html` l. 47). The public frame uses `contentWidth="xl"` and doesn't move. None for the table hook, `controlled` and `focusRow` on plain rows (no such case there); the top layer comes with the dialogs.

## A9. Verification

**AC-6:** baselines of all 1563 stories (360 and 1280 px, light and dark, `--full`) are in `tmp/story-shots/092/baseline`, their ids in 20 parts in `tmp/092/baseline/ids-aa…ids-at`, the 4.0.0 Storybook in `tmp/092/storybook-4.0.0`. The review runs `node tools/agents/story-shots.mjs --stories=<ids> --widths=360,1280 --themes=light,dark --full --out=tmp/story-shots/092/r<N> --compare=tmp/story-shots/092/baseline`.

- Two identical runs of 4.0.0 differ in 70 stories (chat, log viewer, icons, assignment in light, a few frames): `tmp/092/stability/unstable.txt`. They prove nothing by hash.
- Open drawers (`feedback-drawer--default`, `left-position`, `filter-panel`, `without-heading`, `large-form`, `german-heading`, `header-end-de`, `tool-drawer-with-chat`) differ by at most 3–6 of 255 levels at shadow and text edges, no box moves. Accept up to 8 with `node tmp/092/m/pxdiff.mjs a.png,b.png`. `beside-page` and the open modal (`feedback-modal--sheet-with-chat-de`) must be identical.
- Modals that are closed at load say nothing about the open dialog: open them in the measure.

| AC | How | Expected value |
|---|---|---|
| 10 | the three stories × 360, 1024, 1280: width of every `.btn` in `.lc-next-step-card__actions` | the area in A3 (±0.5 px); alert stories identical |
| 11 | `equal-inline-footer*` × 360, 1280, compact, roomy, 200 % text: `border-radius` of `.btn` | 12 px; no label cut |
| 12 | U: default class and the three shapes; S: `sizes-and-shapes` | 12 px, full, 4 px |
| 20 | `layout-container--one-edge` × 320, 360, 767, 768, 1024, 1280, both densities: x of logo, text, first link; `--content-padding-hook`; `navigation-header--app-shell-desktop`, `--app-shell-phone` | the table in A3 (±0 px); 40·40·40; identical to the baseline. Demo guard `--html` and compat green |
| 21 | centre x of label, title, body, rows, media at 360, 1024, 1280, RTL, 200 % text; form story: label x = field x | hero centre ±1 px; ±0 px; text in the media at the card's start edge; no overflow. U: no class for `start` |
| 24 | `sections-and-loose-items` and `with-groups-and-actions`: font size, row height and distance of every item, three densities | the table in A3 (±0 px); `transparent-on-the-page` identical; `lc-sidenav-placeholder` equals `lc-sidenav` |
| 28 | the two sticky-column stories, opened by click: `elementFromPoint` at the dialog's centre and over the neighbour's card | inside `.lc-modal` / `.lc-drawer__panel`; backdrop |
| 29 | the panel stories by real clicks and keys: hit and offset of each panel, toast button clickable; `dialog-over-dialog`: Escape three times | hit; offsets as on the page (±1 px); one layer per Escape |
| 30 | U: `modal.initial-focus`, `return-focus`, `keys-top`, `scroll-stop`, `drawer.overlay-and-stop` unchanged; new spec with a stubbed `showPopover`: raise once, order, toast outlet up and down, `role`, and with `data-lc-top-layer="off"` no `popover` at all; `tools/compat/check-entries.mjs`: static import closure of the FESM files `modal`, `drawer`, `toast` (pattern: 076 AC-24 for the header); compat prerender | green; the closure holds no `@angular/cdk/overlay` (in 4.0.0 at most `@angular/cdk/a11y`); expected HTML unchanged |
| 33 | `edge-padding-de`, `-rtl` × 360, 1280, both densities: text x of head element, head cell, first and last cell, foot | 18 (23) px from the card's outer edge on both sides (±0 px); table stories without the hook identical |
| 34 | U: `tabindex="-1"` only after the call, link and tree as before; S: call by mouse and by key, then Tab and Shift+Tab | `:focus-visible` both times; next and previous control |
| 35 | U: `th scope="row"`, `rowheader` in tree and phone list, none without the input; S: `row-header-de`: `getComputedStyle` of `th` and of a `td` with the same classes | equal; axe clean |
| 36 | S: `scroll-region-de` at 360 px with 200 % text and at 1280 px: attributes, three times ArrowRight, screenshot of the ring over the sticky column, forced colours | region named by the caption, `scrollLeft` > 0, ring closed; at 1280 px no `tabindex`; axe clean |
| 37 | `compact-at-the-edge`, `compact`: row and head height, text x | 34 / 48 / 44 px; 18 (23) px. *Resolution* line: "a compact table at a card's edge is `size="sm"` plus `--lc-table-edge-padding`" |
| 45 | U, failing on 4.0.0 first: two-way and one-way with `controlled`, `[formControl]` and `[formField]` set back, arrow keys, rejecting schema keeps `b`, no `controlled` = as in 4.0.0; S: `play` | old `input.checked` and look; one `valueChange` per tap |
| 52 | U: the three rules in the compiled CSS; S: `projected-file-names-de`, computed `hyphens` of the `nowrap` span | `manual`; the title still `auto` |

**Assertions that change, with the reason to state:** hooks are read instead of declared: `styles/page-column.spec.ts`, `container.component.spec.ts` l. 155–158, `footer.row.spec.ts` l. 174, `app-page.padding.spec.ts` l. 62–72 (reads the shell's private value instead of the header's) · the hook stands in front: `table.phone-list.spec.ts` l. 71, `internal/surface/surface.spec.ts` l. 160–161 · selectors read `:is(td, th)`, the declarations stay: `table.align.spec.ts` l. 179, 196–198, 214–216, `table.footer-row.spec.ts` l. 182, `table.pagination.spec.ts` l. 148–172, `table.rtl-head.spec.ts` l. 37 · the shape's default in the provider button's spec. `accordion.plain.spec.ts` l. 69, `alert.narrow.spec.ts` l. 86–98, `chip.wrap.spec.ts` and `toast-outlet.offsets.spec.ts` l. 86 stay as they are.

**For the backlog:** the other fields with `model()` (toggle-group, select, switch, …) have the same limit as AC-45 · the gallery's lightbox has an own layer (9999) · `build.md` reports the size of the entries `modal`, `table` and `sidenav` before and after.

# Part B — round 3

Four designers write round 3 side by side, each in a file of its own. The files take Part A as fixed, and each says for itself when it is ready to build.

| File | AC |
|---|---|
| [design-b1.md](design-b1.md) | 13…19, 31, 32, 59…61 |
| [design-b2.md](design-b2.md) | 22, 23, 25…27, 38…44 |
| [design-b3.md](design-b3.md) | 46…51, 53…58 |
| [design-b4.md](design-b4.md) | 62…75 |
