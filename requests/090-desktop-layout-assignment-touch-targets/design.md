# Design 090: Desktop layout, assignment, sticky column, card footer, touch targets, old docs host

- **Status:** ready
- **Spec:** [spec.md](spec.md) — AC-1 … AC-93 (item 11, AC-62 … AC-92: §12; AC-93: §3.10)
- **Baselines** (`main` 45ab692, Storybook built 2026-12-22): `tmp/story-shots/090/baseline/`, `--full`: all 1462 stories at 360/1280 L/D (5848 shots), the 166 layout stories also at 1024/1440/1920, 36 shell and horizon stories at 768/1023, 294 stories of B-9, table, card, stepper and charts at 1024. 134 overlay stories without `--full` in `tmp/story-shots/090/baseline-viewport/`. Unstable stories: §9.3.
- **Prototypes** (CSS injected into the 3.64.0 Storybook, measured): sticky column, stepper, horizon band, next-step row, sidenav bottom slot, page columns, card footer, charts. "Measured" below means these. The assignment component has no prototype; its numbers are the target.
- **Notation:** HL = hit layer, an unpainted centred `::before` with `inset-block` and `inset-inline: min(0px, calc((100% - 44px) / 2))`. L/D = light/dark. FC = forced colours. "phone" = `@media (max-width: 1023.98px)`, "desktop" = `@media (min-width: 1024px)`.

## 1. Approach

| # | Item | Decision | Pattern followed |
|---|---|---|---|
| 1 | V11-1 sticky column | Extend `TableColumn` with `sticky: 'start'`, honoured on the first column of a `responsive` table. Sticky cells get an opaque ground made of the surface plus the row's tint | the table's own select cell and row states |
| 2 | V11-2 assignment | New component **`lc-assignment`**. Every slot **is an `lc-select`**; dragging, tapping and the keyboard pick are faster ways to the same value. Own Pointer Events controller for the mouse; touch and pen use the complete tap path | `lc-select`, `lc-datepicker` overlay container, template directives as `ng-template[lcListItem]` |
| 3 | B-1 stepper | Below a header width of **36rem (576 px)** each step becomes a column: circle above, centred title below; only the active step shows its description | `@container` as in `lc-card`, `lc-next-step-card` |
| 4 | B-4 chip × | The × of a split chip is a real 24 × 24 px box with the glyph in the same place, instead of a layer | 2.5.8 size, not an exception |
| 5 | B-5 page layout | The scrolling body is always a tab stop, a named region with `regionLabel` | `lc-document-viewer` (3.64) |
| 6 | B-8 charts | `max-inline-size: 100%` with the `viewBox` kept; text grows against the scale so that it stays at least 9 px | `lc-line-chart` scaling |
| 7 | B-9 targets | Phone only: rows that touch grow to 44 px, single controls with room get an HL (§3.10) | `touch-targets-364` |
| 8 | CC-3 card footer | `equal-inline` is a wrapping flex row whose children may not get narrower than their longest word. **No threshold**: it stacks only when a word does not fit its half | new, because a fixed width can't know the words |
| 9 | DG-1 rail | Slot `[sidenav-bottom]`, last in the rail, below the collapse row; the items scroll above it. Companion `[sidenav-rail-bottom]` for the collapsed rail | `[sidenav-top]`, `[sidenav-rail-top]` |
| 10 | DG-1 header | Covered today; story, spec and docs | spec *Resolution* |
| 11 | DG-2 next step | **`layout="row"`** (not `density`: `data-density` already has a meaning in the kit), for `variant="soft"` | `lc-next-step-card` container |
| 12 | DG-3 band | `horizonPlacement="top"`: the same horizon element, placed in the page's grid area from 1024 px and painted under the page | `lc-app-shell` grid |
| 13 | DG-4 columns | `columns` on `lc-app-page`; children marked `page-column` are the columns, every other child spans the full width | `[page-wide]`, `[page-aside]` |
| 14 | DG-5 title | `title-compact` (32 px at every width). AC-43 is **met by the existing** `--lc-page-header-title-font-size`: story *Fixed Scale* and docs, no new hook | 3.44 hook |
| 15 | 089-s1, 089-s2 | Disabled editor without fading; the range picker's panel in a CDK overlay | `lc-datepicker` |
| 16 | 089-n2, 089-n3 | `imagePromptLabel` with URL check; sample markup repaired | `linkPromptLabel` |
| 17 | Old host | Repository work only, §10 | — |
| 18 | FD-1 … FD-5 (item 11) | §12: `itemSize`, new `lc-target-bar`, bar-chart `target`, table `bar` and `lcTableHead`, new `lc-term-band` | §12.1 |

## 2. Public API

Every row gets JSDoc with `@default` and "since 3.65", an argType with `description` and `table.defaultValue`, and a manifest entry (AC-55).

### 2.1 Extensions

| Kind | Name | Type | Default | Description (JSDoc) |
|---|---|---|---|---|
| field | `TableColumn.sticky` | `'start'` | unset | "Keeps this column at the start edge while the table scrolls sideways (since 3.65). Works on the first column of a table with `responsive`; the selection column stays with it. Keep the column narrow: above 60 % of the table's visible width it scrolls with the others. `@default undefined`" |
| input | `lc-app-shell` `horizonPlacement` | `AppShellHorizonPlacement` | `'end'` | "Where `horizon` draws the horizon (since 3.65): `'end'` closes the page; `'top'` draws it from 1024 px window width as a band behind the head of the page, with its line at `--lc-app-shell-horizon-height`. Below 1024 px both are the same. Has no effect without `horizon`. `@default 'end'`" |
| type | `AppShellHorizonPlacement` | `'end' \| 'top'` | — | |
| CSS hook | `--lc-app-shell-horizon-height` | length | `148px` | Height of the band with `horizonPlacement="top"` |
| CSS value | `--lc-app-shell-horizon-clear` | length, read only | unset below 1024 px | Published by the shell with `top`: the width at the end edge that sun and figure take. A page head uses `max-inline-size: calc(100% - var(--lc-app-shell-horizon-clear, 0px))` |
| input | `lc-app-page` `columns` | `AppPageColumns \| undefined` | `undefined` | "Columns of the page from 1024 px window width (since 3.65). Mark the columns with `page-column` on a plain element (`<div page-column>`); every other child spans the full width. `'main-side'`: a flexible column and a side column; `'list-detail'`: a list and a flexible column; `'equal'`: equal columns. A third `page-column` adds a track. Below 1024 px everything stacks in DOM order. `contentMaxWidth` still limits the whole page. `@default undefined`" |
| type | `AppPageColumns` | `'main-side' \| 'list-detail' \| 'equal'` | — | |
| slot | `[page-column]` | — | — | A column of `columns`, in DOM order |
| CSS hook | `--lc-app-page-side-width` | length | 280 / 320 / 344 / 396 px at 1024 / 1280 / 1440 / 1920 | Side column |
| CSS hook | `--lc-app-page-list-width` | length | 240 / 272 / 304 / 360 px | List column |
| CSS hook | `--lc-app-page-columns` | track list | from `columns` | The whole track list, for example `minmax(0, 1fr)` to stack or `repeat(2, minmax(0, 640px))` |
| CSS hook | `--lc-app-page-main-columns` | track list | `minmax(0, 1fr)` | Tracks inside the first column of `main-side`, for two cards side by side |
| input | `lc-next-step-card` `layout` | `NextStepCardLayout` | `'default'` | "Arrangement of the soft card (since 3.65). `'row'`: from a card width of 704 px (44rem) icon, text and actions stand in one row about 80 px high; narrower, the card looks like `'default'`. Works with `variant="soft"`. `@default 'default'`" |
| type | `NextStepCardLayout` | `'default' \| 'row'` | — | |
| type value | `PageHeaderSize` | `+ 'title-compact'` | — | "`'title-compact'` (since 3.65): the look of `'title'` with 32 px at every window width" |
| type value | `CardFooterLayout` | `+ 'equal-inline'` | — | "`'equal-inline'` (since 3.65): equal columns at every card width. Long labels wrap inside their button; the footer stacks only when a word does not fit its column" |
| slot | `lc-sidenav` `[sidenav-bottom]` | — | — | "Content at the bottom edge of the rail, below the items and the collapse button, for example an account button (since 3.65). The items scroll above it. Takes no space when empty" |
| slot | `lc-sidenav` `[sidenav-rail-bottom]` | — | — | "Replaces `[sidenav-bottom]` on the collapsed rail (since 3.65). Without it the rail shows `[sidenav-bottom]`, at most 44 px wide" |
| input | `lc-page-layout` `regionLabel` | `string \| undefined` | `undefined` | "Name of the scrolling body for assistive technology (since 3.65). With a name the body is a region; it is a keyboard stop in either case, so that arrow keys scroll it. `@default undefined`" |
| input | `lc-rich-text-editor` `imagePromptLabel` | `string` | `'Enter image URL:'` | "Text of the dialog that asks for an image's address in the rich-text mode (since 3.65). `@default 'Enter image URL:'`" |
| input | `lc-select` `ariaDescribedBy` | `string \| undefined` | `undefined` | "IDs of elements that describe the field, in addition to its helper and error text (since 3.65). `@default undefined`" |

### 2.2 `lc-assignment` (new)

Folder `assignment`, stub, `index.ts`, line in `src/index.ts`, class `AssignmentComponent`, story title `Form/Assignment`. Both READMEs: "Assign items of a pool to slots: by drag, tap, keyboard or select".

| Kind | Name | Type | Default | Description (JSDoc) |
|---|---|---|---|---|
| input | `slots` | `AssignmentSlot[]` | `[]` | "The slots to fill, in order." |
| input | `items` | `AssignmentItem[]` | `[]` | "The pool. An item can fill several slots and stays in the pool." |
| model | `value` | `AssignmentValue` | `{}` | "Slot key → item key or `null`. Every change emits a new object. A key that is not in `items` shows an empty slot and is kept in the value until the slot changes." |
| input | `invalidSlots` | `Record<string, string>` | `{}` | "Error message per slot key, shown at the slot." |
| input | `size` | `AssignmentSize` | `'md'` | "Height of items and fields from 1024 px window width: 32, 40 or 44 px. Below it every target is at least 44 px." |
| input | `searchFrom` | `number` | `10` | "Number of items from which the pool and the selects offer a search." |
| input | `stickyPool` | `boolean` | `true` | "Keeps the pool in view while the slots scroll." |
| input | `poolLabel` | `string` | `'Items'` | "Name and heading of the pool." |
| input | `slotsLabel` | `string` | `'Slots'` | "Name and heading of the slots." |
| input | `labels` | `Partial<AssignmentLabels>` | `{}` | "Built-in texts; missing keys stay English." |
| directive | `ng-template[lcAssignmentAction]` | context `{ $implicit: AssignmentSlot; item: AssignmentItem \| null }` | — | "A trailing action per slot, for example an options button (class `AssignmentActionDirective`)." |
| CSS hook | `--lc-assignment-pool-width` | length | `clamp(15rem, 28%, 20rem)` | Pool beside the slots |
| CSS hook | `--lc-assignment-pool-max-height` | length | `40dvh` | Height at which the sticky pool scrolls. Beside the slots a page may raise it, because the pool covers nothing there |
| CSS hook | `--lc-assignment-pool-top` | length | `calc(var(--_lc-app-shell-header, 0px) + 8px)` | Sticky offset |

```ts
export interface AssignmentSlot { key: string; label: string; required?: boolean; description?: string; disabled?: boolean; }
export interface AssignmentItem { key: string; label: string; sample?: string; }
export type AssignmentValue = Record<string, string | null>;
export type AssignmentSize = 'sm' | 'md' | 'lg';
```

`AssignmentLabels` is in §7. No `ControlValueAccessor` and no component-level `disabled` (disable the slots). Stable class names for tests: `lc-assignment__{pool,search,item,item--picked,count,slots,slot,slot--filled,slot--disabled,slot--invalid,drop,target,blocked,action,ghost}`; `data-item-key` and `data-slot-key` on items and slots.

### 2.3 Default rendering unchanged

New classes exist only with the new input or a filled slot. `sticky`, `columns`, `layout`, `horizonPlacement`, `title-compact` and `equal-inline` each add one modifier class, and all their rules hang on it. The sidenav slots use `:empty` boxes with `display: none` and `:has(:not(:empty))`. `[sidenav-rail-bottom]` sits in the existing docked-rail block. Groups whose defaults change on purpose: §9.2.

## 3. Anatomy and layout

### 3.1 Table, sticky first column

```
360 px, scrolled 300 px                       with selectable
┌──────────┬──────────────────────┐          ┌────┬──────────┬───────────────┐
│ Zeile    ┃ rt    Kategorie   Fä │ head 2   │ [] │ Zeile    ┃ Status   Fäl  │
│ 1        ┃ 12    Montage     04 │ body 1   │ [x]│ 1        ┃ Offen    04.  │
└──────────┴──────────────────────┘          └────┴──────────┴───────────────┘
 0      120┃← divider 1 px on the end edge     0 44        164
```

| Element | Rule |
|---|---|
| Wrapper | `isolation: isolate`; `scroll-padding-inline-start` = width of the sticky columns (ResizeObserver; 0 before JS) so a focused button or row scrolls clear (AC-3) |
| Cells | class `lc-table__cell--sticky` (`th` and `td`, also filter row, footer, tree cell): `position: sticky; inset-inline-start: 0`, z-index body 1, head 2 |
| Selection column | sticks at 0 and the sticky column at **44 px** (the select cell's width); its own `position: relative` is overridden |
| Ground | `background-color: var(--color-surface); background-image: linear-gradient(var(--_g, transparent), var(--_g, transparent)); background-clip: padding-box`. `--_g`: `--color-surface-2` (head, striped even), `--color-surface-hover`, `--color-surface-selected`. The filter row's `!important` ground is `--color-surface` and already opaque |
| Divider | `::after { inset-block: 0; inset-inline-end: 0; border-inline-end: 1px solid var(--color-field-border) }`; the same `::after` redraws a focused row's ring. The current-row bar (`inset 3px 0 0`) stays |
| Specificity | the sortable head sets `position: relative` with `.lc-table thead tr th.sortable`; the sticky rule must win: `thead tr th.sortable.lc-table__cell--sticky`. Append all rules **after** the `sr-only` block: `sortable-head` hashes the SCSS before it |
| No effect | `sticky` on another column, `responsive=false`, or sticky width above 60 % of the wrapper: no class (or removed after measuring), no error |

Measured at 360 px, scrolled 300 px: head and body cells at x 0 (± 0); with selection 0 and 44; the same in RTL. Scrolled vs not, light: pixel-identical. Dark, hovered or selected rows: only the 1 px divider line differs (≤ 23 levels, it is drawn over a translucent tint), allowed.

*Review r1, 2026-12-22, confirmed:* Chrome applies `scroll-padding` only to elements fully outside the view, so a `focusin` handler scrolls a half-covered control clear.

### 3.2 `lc-assignment`

```
360 px (content 312)                              from 1024 px, container ≥ 40rem (768 wide)
Spalten                              16/24 600    Spalten               Felder der Vorlage
Element auf ein Feld ziehen oder …   14/20        Element auf ein …     ┌──────────────┬───────────────────────────┬────┐
┌ Elemente suchen ───────────────┐   44           ┌ suchen ─────────┐   │ Aufgabe      │┌ Titel · Hochbeete … × ⌄┐ │ ⋮  │
┌───────────────┐ ┌────────────┐                  ┌─────────────────┐   │ Pflicht      │└────────────────────────┘ │    │
│⠿ Titel     1× │ │⠿ Verantw.  │     44 min       │⠿ Titel       1× │   ├──────────────┼───────────────────────────┼────┤
│  Hochbeete …  │ │  M. Lindq… │     gap 8        │  Hochbeete b…   │   │ Fällig am    │┌╌ Element ablegen … ╌╌⌄╌┐ │ ⋮  │
└───────────────┘ └────────────┘                  ├─────────────────┤   │ Datum ohne … │└╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌┘ │    │
────────────── sticky, ≤ 40dvh ──                 │⠿ Verantwortlich │   ├──────────────┼───────────────────────────┼────┤
Felder der Vorlage                                │  Marlene Lind…  │   │ Projekt      │ [lock] Nicht zuordenbar   │    │
Aufgabe                    16/24 600              └─────────────────┘   └──────────────┴───────────────────────────┴────┘
Pflicht                    12/16                   ←── 240 ──→ gap 24    ←  2fr 174  →   ←   3fr 262    →  gap 12   44
Kurzer Titel der Aufgabe   14/20
┌ Titel · Hochbeete be… × ⌄ ┐ ┌──┐ 44             while an item is picked or dragged (no box moves):
└───────────────────────────┘ └──┘ gap 8          ┌────────────────────────┐  enabled: 2 px border, "Hier ablegen"
──────────────────────────── 1 px, padding 16     └────────────────────────┘  disabled: dashed, lock, "Nicht zuordenbar"
```

| Element | Spacing / size | Type | Token |
|---|---|---|---|
| Root | stacked gap 16, side by side gap 24 | — | density gap tokens |
| Pool | stacked: chips `flex-wrap`, gap 8; side: a list, gap 4. Ground `--color-surface`, stacked bottom border 1 px `--color-border` | heading 16/24 600 | |
| Item | radius 10 (sm); padding 4 12; 16 px start slot shows the grip, **or the check when picked**, so the width never changes | label 14/20, sample 12/16 one line with ellipsis | |
| Item height | phone ≥ 44 in all sizes. Desktop one line 32 / 40 / 48, with sample 44 / 52 / 60 | | `--size-interactive-*` |
| Slots | `<ul>` grid, rows as subgrid: `2fr 3fr auto`, column gap 12, padding-block 12 (stacked 16), row border 1 px `--color-border` | label 16/24 600, required 12/16, description 14/20 | |
| Drop area | the `lc-select`: sm 32, md 40, lg 44; phone ≥ 44. Empty: dashed border; filled: solid border and a decorative grip on fine pointers | 14/20 or 16/24 per size | |
| Target / blocked | `position: absolute; inset: 0` over the drop area, radius of the field | 14/20 600 | |
| Sticky pool | `inset-block-start` and `max-block-size` from the hooks, own scroll, `overscroll-behavior: contain`. Not sticky under a window height of 30rem (phone on its side) | | |
| Slot controls | `scroll-margin-block-start` = pool height + top + 8 (ResizeObserver; `40dvh` before JS), stacked form only | | |

Side by side needs both the 1024 px window and a container of 40rem (640 px), so a modal shows the stacked form.

**Behaviour**

| State | Enters by | What happens | Leaves by |
|---|---|---|---|
| idle | — | selects usable, × empties, items are toggle buttons | — |
| picked | tap or click on an item; Space or Enter on it | item `aria-pressed="true"`; each drop area shows its target or blocked cue; the selects under them are `inert`; the hint changes; live text. By keyboard the focus goes to the first enabled empty slot's target, else to the first enabled one | a target (assigns once), the item again, another item (switches), Escape |
| dragging | mouse only, after 6 px from an item or from a filled slot's grip or text | as picked, plus a preview (a copy of the item in the CDK overlay container, `pointer-events: none`, elevation-3); hovered target solid. Within 48 px of the edge the nearest scroller moves by up to 12 px per frame. The click after a drag is swallowed | drop on a target; drop elsewhere or Escape = cancel. From a slot: another slot = move, pool = empty |

- Touch and pen never drag, so the page scrolls normally: items have `touch-action: manipulation`, `user-select: none`, `-webkit-touch-callout: none`.
- After assigning by pointer or tap the focus goes to the slot's select (`preventScroll`), by keyboard back to the item.
- Dropping on the slot where the item already is changes nothing and announces nothing.
- The select's options are the pool (`label · sample`, sample cut at 40 characters), searchable from `searchFrom`.

*Review r1, 2026-12-22, confirmed:* headings are named `div`s (the level belongs to the page); own search field; a disabled slot shows `labels.blocked`; the pool is outlined as a drop target; both hints share one cell, label cut at 28 characters; a pool that isn't sticky is at most `max(hook, 12rem)` high.

*Review r1, added (missing in the design):*

| Key | Rule |
|---|---|
| Enter, Space on the × (`lc-select` with `clearable`, so every slot) | clears, keeps the list closed, focus goes to the select. The trigger's key handler ignores keys whose target is the × |
| Tab or a character on the trigger of an open `searchable` select | focus goes into the panel's search field (a character is typed there); Escape closes and returns the focus to the trigger |
| Item moved from slot A to a filled slot B | the live text names the item it replaced, as assigning from the pool does |

### 3.3 Stepper, narrow form

```
header < 576 px (360 window: 328)                       ≥ 576 px: as today
    (✓)──────────( 2 )──────────( 3 )     32             (✓) Umfang ───── (2) Team ───── (3) Prüfen
  Umfang          Team         Prüfen     14/1.3
              Wer mitarbeitet             12, active step only
```

| Rule | Value |
|---|---|
| Container | `.lc-stepper--horizontal > .lc-stepper__header { container: lc-stepper / inline-size }`; the threshold is 36rem |
| Wide | step `flex-shrink: 1; min-width: 0`, last item `flex: 0 1 auto`, circle `flex: none`, label `min-width: 0; overflow-wrap: anywhere`. Natural widths of the stories are 558–661 px, so they stay as they are from 1024 px |
| Narrow | item `flex: 1 1 0; position: relative`; step in a column, gap 8, padding-inline 2; label centred, `hyphens: auto; hyphenate-limit-chars: 10 4 4` |
| Connector | absolute, `inset-block-start: calc(1rem - 1px)`, `inset-inline-start: calc(50% + 1rem + 8px)`, `inline-size: calc(100% - 2rem - 16px)`, `margin: 0` |
| Description, "optional" | visually hidden (stay in the DOM and the name) except on the active step |
| Below 24rem | titles 12 px (`--font-size-xs`), line height 1.3 |

Measured at 320 and 360: no overlap in the five horizontal stories, no sideways scroll, header 76–94 px high; at 1280 41 px as before.

*Review r1, 2026-12-22, confirmed:* a size container has no content width, so in a shrink-to-fit parent the stepper is `min(36rem, 100vw − 5rem)` wide.

### 3.4 Horizon band (`horizonPlacement="top"`, from 1024 px)

```
┌ nav 240 ┬──────────────────────────────────────────────────────────────┐ y 0
│         │  Donnerstag, 17. November            [figure 96]   ◜  sun  ◝ │
│         │  Guten Morgen, Marlene                  gap 24    r 70/90/96 │
│         ├────────────── horizon line ──────────────────────────────────┤ y 148
│         │  page content                                                │
```

| Element | Rule |
|---|---|
| DOM | one `<ng-template #horizon>` with the single `[shell-horizon-figure]` slot, rendered before the body for `top` and after it for `end`. Tree order lets the page paint above; **no** `isolation` or negative `z-index` (it would put toasts and modals under other content) |
| Desktop | rows `auto auto 1fr`; horizon `grid-area: body; align-self: start; min-height: 0; block-size: var(--lc-app-shell-horizon-height, 148px); --_lc-horizon-land: 1px`. Sun radius `min(var(--lc-horizon-sun-radius, 70px / 90px ≥ 1280 / 96px ≥ 1440), height - 48px)`, centre `calc(100% - r - 56px)`; figure 96 px, 24 px left of the sun |
| Footer | `grid-area: end; grid-column: 1 / -1; background: none; position: static` (must out-rank `.lc-app-shell--horizon .lc-app-shell__footer`) |
| Clear space | `--lc-app-shell-horizon-clear`: `2r + 80px + 96px` with a figure, `2r + 112px` without |
| Phone | the `end` rendering, unchanged. Print: `top` draws nothing. FC: no background (as `end`) |
| Page | content below the head must not reach into the band: `min-block-size: calc(var(--lc-app-shell-horizon-height, 148px) - <padding-top>)` on the head (docs and story). With a header row the band starts below it. Not together with `[page-aside]` (docs) |

Measured: x 240–1024, 240–1280, 248–1440, 280–1920; y 0–148 at all four widths. "Guten Morgen, Maximilian-Alexander" at 36 px and 1024: two lines ending at x 628, figure from 708.

### 3.5 Page columns

```
1280, nav 224, padding 32, content 992                    1440, content 1120
main-side     [ 648                    ]24[ 320    ]      [ 752 ]24[ 344 ]
list-detail   [ 272 ]24[ 696                       ]      [ 304 ]24[ 792 ]
 + detail     [ 272 ]24[ 384           ]24[ 288    ]      [ 304 ]24[ 448 ]24[ 320 ]   side hook 288 / 320
equal         [ 484            ]24[ 484            ]      [ 548 ]24[ 548 ]
1024, nav 208, padding 24, content 768: equal 372 + 372 · 1920, content 1480: main-side 518 · 518 · 396
```

| Rule | Value |
|---|---|
| Content | from 1024 px with `columns`: `display: grid; align-items: start; grid-template-columns: var(--lc-app-page-columns, …)`, gap `var(--lc-app-page-gap, 24px)` (without `columns` 40 px as today) |
| Children | `:host ::ng-deep … > .lc-app-page__content > *`: `grid-column: 1 / -1; min-inline-size: 0`; `[page-column]`: `grid-column: auto` |
| Column | `display: flex; flex-direction: column; gap: var(--_gap)` at every width; its children `min-inline-size: 0`; `:empty` → `display: none`. So a phone page looks as if the wrapper were not there, and a `<section page-column>` keeps its role |
| Tracks | main-side `1fr side`, list-detail `list 1fr`, equal `1fr 1fr` (each `minmax(0, 1fr)`). Third column by `:has(> [page-column] ~ [page-column] ~ [page-column])`: `1fr 1fr side`, `list 1fr side`, three equal |
| First column of main-side | from 1024 px `display: grid; grid-template-columns: var(--lc-app-page-main-columns, minmax(0, 1fr))`; select it with `[page-column]:not([page-column] ~ *)` |
| Not combined | `contentWidth="wide"` has no effect with `columns`; `[page-aside]` and `reserveAside` stay independent |

Measured with the hooks of AC-38 at 1024/1280/1440/1680/1920: every value above, a 600 px card does not move the column beside it, a long word does not widen a track, and at 360 the order is the DOM's. With `repeat(2, minmax(0, 640px))` a full-width child spans the tracks (1304), so the head lines up with the cards. **Docs** (`full-height-layouts.mdx`): these patterns as a table; for a card that changes its place between 1024 and 1280, move it in the template, never with `order`.

### 3.6 Next-step card, `layout="row"`

```
≥ 704 px card: ┌ 16/24 ┬──────────────────────────────────────┬───────────────┐ 80.5 high
               │ (40)  │ Titel 18/22.5, weight as today       │ [ Button lg ] │ gaps 16
               │       │ Nachricht 14/21                      │   48.5        │
< 704 px: today's soft card
```

Container rule `@container lc-next-step-card (width >= 44rem)`, after and stronger than the existing "soft, wide card" rules (24/28 px title, 56/60 px bubble). Card nowrap, `align-items: center`, gap 16, padding 16 24, `min-block-size: 5rem`; body `flex: 1 1 0; min-width: 0` and **its column gap 0** (today 8 px: 83.5 instead of 80.5); actions `flex: none; max-inline-size: 60%; margin: 0`. `body`, `blockers`, `meta` stay under the message; the row grows. Measured: 80.5 at 720 and 992 with one line; two equal answers (160 + 225 px) at 992 one row, at 720 they leave 202 px for the text, so the message wraps and the row grows to 148, nothing cut. At 200 % text the threshold is 1408 px, so the card falls back.

*Review r1, 2026-12-22, confirmed:* actions wrap inside their 60 % instead of `nowrap`; two long answers at 720 px give a row of 140 px.

### 3.7 Sidenav bottom slot

```
│ items (scroll)     │ nav 682 of 2056, last item ends at 730     collapsed 56 px:  │ icons │
│ [ content slot ]   │                                                              │  «    │
├────────────────────┤ 778                                                          ├───────┤
│ « Einklappen       │ 61                                                           │ (ML)  │ ≤ 44
├────────────────────┤ 839   border 1, padding 8                                    └───────┘
│ (ML) Marlene L. ⌄  │ 44
└────────────────────┘ 900 = the rail's bottom
```

With a filled slot `.lc-sidenav__nav` becomes the scroller (`min-block-size: 0; overflow: hidden auto; scroll-padding-block-end: 8px`). Slot: `flex: none`, padding 8, `border-block-start: 1px solid var(--lc-sidenav-border, var(--_lc-sidenav-t-border))` as the collapse row, `color: var(--lc-sidenav-fg, var(--_lc-sidenav-t-fg))`, one-line `:empty` hidden. Collapsed rail: `[sidenav-rail-bottom]` if filled, else `[sidenav-bottom]` centred with `max-inline-size: 2.75rem; overflow: hidden`; it is never hidden. Drawer: pinned at the panel's bottom, padding-bottom `+ env(safe-area-inset-bottom)`. A menu in the slot: `lc-menu position="top-left"` **with `[anchor]`**, because without it the panel is absolute and the rail cuts it (docs and story).

*Changed 2026-12-22:* border and text take the rail's own colours. With `--color-border` and the page's text colour the slot had a bright line and dark text on the petrol rail.

### 3.8 Card footer `equal-inline`

| Rule | Value |
|---|---|
| Footer | `display: flex; flex-wrap: wrap; gap: 8px; align-items: stretch` |
| Children | `flex: 1 1 calc((100% - 8px) / 2)`, three children `calc((100% - 16px) / 3)`, only child 100 %; `min-inline-size: min-content; max-inline-size: 100%` |
| Button inside (`lc-button > .btn`, `a.btn`) | `inline-size: 100%; block-size: 100%; white-space: normal; padding-inline: 8px; border-radius: min(var(--border-radius-full), var(--border-radius-xl))` |
| Order in SCSS | before the collapsed rule, which hides the footer with the same weight |

The 8 px padding only decides where text wraps, because the buttons share the width: with today's 24 px „Kein Vertrag" breaks at 328. The radius cap (24 px) keeps the corner out of the text of a two-line pill; one line (48.5 high) looks the same.

| Footer width (inside) | „Stimmt / Kein Vertrag" | „Termin bestätigen / Anderen Termin vorschlagen" | „Stimmt / Auftragsbestätigung" |
|---|---|---|---|
| 288 | row, 48.5 | row, 93.5 (3 lines) | stacked |
| 328 | row, 2 × 143, 48.5 | row, 93.5 | stacked |
| 400 | row, 48.5 | row, 71 (2 lines) | stacked |
| 480 / 568 | row, 48.5 | row, 71 / 48.5 | row |
| 200 % text, 288–568 | stacked, nothing cut | stacked | stacked |

AC-24 names card widths; inner = card − 34 px. The cards of AC-24 (328, 400, 480, 568) have 294, 366, 446 and 534 px inside: „Kein Vertrag" stays on one line in all four; „Auftragsbestätigung" stacks up to 400 px inside and shares the row from 480. AC-25's "threshold" is this word rule.

*Review r1, 2026-12-22, confirmed:* children use `min-inline-size: auto` (a long word ran out with `min-content`); below 12rem the buttons stack and long words break.

### 3.9 Chip × (split chip), page layout, charts, range picker, editor

| Item | Rule | Measured / expected |
|---|---|---|
| Chip `__delete` | `inline-size` and `block-size: 1.5rem`; `--_pad: calc((1.5rem - 1em) / 2)`; `margin-block: calc(-1 * var(--_pad))`, `margin-inline-end` the same, `margin-inline-start: calc(-1 * min(var(--_pad), var(--lc-chip-gap, var(--_lc-chip-gap))))`; the split chip's old `::before` goes; ring `outline-offset: calc(2px - var(--_pad))` | sm 1 px wider, md and lg identical; height stays |
| Page layout body | `[attr.tabindex]="scrollBody() ? 0 : null"`; ring inside: `outline: 2px solid var(--color-primary-500); outline-offset: -2px`, FC `Highlight` | complete on all four sides |
| Scatter, heatmap | host `max-inline-size: 100%`; inner box `max-inline-size: 100%; min-inline-size: 0`; svg `max-inline-size: 100%; block-size: auto` | basic 500 → 328 at 360, 288 at 320; heatmap *Large Cells* 361 → 328 / 288; 1024 unchanged |
| Chart text | private `textScale` signal by ResizeObserver: `clamp(1, 0.9 / scale, 1.6)` on font size and label room; 1 from scale 0.9, so desktop shots stay. **Smallest text 9 px** (6.6 without it) down to scale 0.5625; before JS plain scaling | scale 0.656 → 9.0 px |
| Range picker | `cdkConnectedOverlay` as in `datepicker.component.html` (push, viewport margin 8, transparent backdrop, `openPanelOnBand`), 4 px to the field as the panel's `margin-block` (review r2: an `offsetY` is added after the push and eats into the 8 px), above if below has no room, `max-block-size: calc(100dvh - 16px); overflow-y: auto`. Phone width `min(calc(100vw - 16px), 334px)` | 360: 334 px, days 44; **320: 304 px, days 40.9 × 44**: seven 44 px days need 326. Named exception to AC-46, WCAG 2.5.8 holds |
| Range picker code | drop the A-14 shift, `document:click` → `backdropClick`, Escape also on the panel (stops there, a dialog stays open), `close()` looks for focus in the panel, `cdkTrapFocus` on the panel | the first click outside only closes the panel |
| Editor disabled | no `opacity`; frame ground `--color-surface-2`, content and footer ink `--color-text-tertiary`; toolbar and mode buttons natively disabled at opacity .4 | §5 |
| Editor image | `case 'image'`: `prompt(imagePromptLabel())`, trimmed, `isSafeImageUrl` (`internal/url`), then `document.execCommand('insertImage')` or `Range.insertNode`, never `insertHTML`; alt = selected text, else empty; then `syncFromRich()` | |

*Review r1, 2026-12-22, added:* the range panel has `tabindex="-1"`. A click on its title, weekdays or padding otherwise drops the focus to `<body>`, and Escape then closes the dialog behind it too. The same for the panel of `lc-datepicker`.

### 3.10 B-9, phone only (heights at 360 px)

| Component | Selector | Today | New | Way |
|---|---|---|---|---|
| tabs | `.lc-tabs__tab`, both orientations | 39 / 37 | 44 | grow |
| menu | `.lc-menu__item`, `--sm .lc-menu__loading` | 34–36 | 44 | grow; the room logic measures the item at runtime |
| filter-bar | `.lc-filter-bar__toggle-btn` | 37, sm 30 | 44 × ≥ 44 | grow (the group clips, so no HL) |
| select | `.lc-select__option`, `__search-input` | 37, 39 | 44 | grow |
| combobox | `.lc-combobox__option` | 37 | 44 | grow |
| list | `.lc-list--clickable .lc-list__item`, also `--sm`, `--split` | 37–41 | 44 | grow |
| accordion | `--sm` header | 40–41 | 44 | grow |
| stage-list | `.lc-stage-list__interactive`: `min-block-size: 44px`, `--lc-stage-gap` 4 px (md) and 0 (sm) when clickable | 20–34, pitch 41–48 | 44, pitch 44–48 | grow into the gap |
| sidenav | `.lc-sidenav__close` | 40 | 44 | HL |
| chip | clickable chip, `__action`, `__delete` | 24–32 | 44 | HL |

`min-block-size` counts the border; add `box-sizing: border-box` in the same rule where it is missing. **Named exceptions (AC-22):** (a) stacked chip rows 8 px apart: a 24 px chip has a pitch of 32, the layers overlap and the later chip wins, so a middle chip keeps 32 px (≥ 24, 2.5.8); (b) inside a split chip the × wins over the action's layer; (c) range-picker days at 320 px (§3.9).

**AC-93, the four extra controls (corrected 2026-12-22; the first version of this paragraph named four, two of them wrongly).** I misread the 089 sweep (`tmp/story-shots/089/r5-sweep.txt`) and had not measured these two myself. Measured now at 360 and 1024 px in the build of 12:25:

| Control | Selector, story | Measured today | 3.65.0 | Way |
|---|---|---|---|---|
| card toggle | `.card__toggle`, `components-card--dense-collapsible-head`, third card | layer 43 px high (42 in the sweep) | 44 | HL: its `::after` gets the `inset-block` of HL, phone only. As built |
| chat field | `.lc-chat__input`, all 30 chat stories with a composer | 32 px | 44 | grow: `min-block-size: 44px`, one line centred through `padding-block`, phone only. As built |
| "markdown input" | **does not exist** | 0 `input`, `textarea`, `select` or `contenteditable` in all 12 `components-markdown--*` stories | **no change to `lc-markdown`** | The 32 px box is `.lc-chat__input` in the chat story `components-chat--with-markdown`, fixed by the row above. The task checkbox (`.lc-markdown__checkbox`) is a read-only `span`; the 99 × 38 `button` in *Change Highlighting Interactive* is sample markup |
| "`lg` link button, 42 px" | **is not 42 px** | `a.btn.btn-lg` 48.5, `.btn-link.btn-lg` 46.5 | **no change**; remove the two `.btn-link.btn-lg:not(.btn-inline)` rules and their comment from `button.component.scss`, and their case in `touch-targets-365.spec.ts` (*a `lg` link button (42 px, no border)*; both already gone in the working tree): no effect at 46.5 px, and both state a wrong height | The 42 px `a.btn` of the sweep are `md` (*Outline Primary Tone*, *Sizes*), as is every bordered `md` button |

**`md` buttons keep 42 px** (link variant 40): 3.64 made the 44 px area an opt-in, `hitArea="touch"`. A layer by default for every `md` button is a different and wider change than the one decided on 2026-12-22 12:18, so it is not in this design. The changelog lists the card toggle and the chat field only.

### 3.11 Shell without a header, title sizes, sample markup

| Item | Work |
|---|---|
| AC-30 | story *Header On Phones Only*, spec (empty `[shell-header]`: `display: none`, header var unset, nav and page at y 0), section in `full-height-layouts.mdx` with the spec's example |
| AC-42 | `title-compact`: `font-size: var(--lc-page-header-title-font-size, 2rem)`, line height 1.08, −0.03em, subtitle `--font-size-lg`. Don't read `--font-size-title`, it grows |
| AC-43 | *Fixed Scale*: `display` with the hook 36 px at 1024, 40 px at 1280, 48 px at 1680, unset below 1024 (40 px) |
| AC-48 | name the icons (or `decorative`) in 10 button and icon stories; give 6 select and 1 slider story a `label`; let radio *Sizes*, money *Sign Display*, header *App Shell Phone*, icon *Registered Icons* (456 px) and logo *Sizes* (506 px) wrap at 360 |
| AC-20 sample | *With Footer*: 2 dark contrast failures and buttons under 44 px in the sample markup |

## 4. States

| State | Behaviour |
|---|---|
| Table | sticky cells follow plain, striped, hover, selected, current and focused rows; empty table: nothing sticks |
| Assignment: item | default (field border) · hover (`--color-surface-hover`) · focus-visible (2 px ring, offset 2) · picked (check, 2 px border, tinted) · used (`2×` badge) · dragged source (stays in place, dashed) |
| Assignment: slot | empty (dashed) · filled · target · target hovered (solid, tinted) · blocked (lock and text) · disabled (select disabled, no ×) · invalid (error border and message from `lc-select`) · required and empty shows nothing until `invalidSlots` has the slot |
| Assignment: pool | empty (`poolEmpty`) · no search result (`searchEmpty`) · 256 items: own scroll and search, all in the DOM · loading: not built in, the page shows `lc-skeleton` |
| Next-step row | loading button keeps its width; tones as today |
| Card footer | disabled and loading buttons keep the equal height; one child fills the row; three share it; collapsed card: hidden |
| Sidenav slot | empty: no box, no border |
| Band | with and without figure; long name wraps inside the clear width |
| Overflow | German labels wrap in slots, buttons, columns and steps; samples end with an ellipsis; `min-inline-size: 0` in every new grid or flex child |

## 5. Theming

All contrast values computed (WCAG formula, tokens over the theme's surface). **No new token.**

| Element | Light | Dark | Contrast L / D |
|---|---|---|---|
| Sticky divider, dashed slot border (`--color-field-border`) on surface / head / hover / selected | | | 4.83 / 4.63 / 4.39 / 4.16 · 6.71 / 5.56 / 5.99 / 5.05 |
| Item and slot label (`--color-text-primary`) on surface-2 | `#111827` | `#f1f6f8` | 16.98 / 13.16 |
| Description, hint (`--color-text-secondary`) on surface-2 | `#4b5563` | `#c4d2d9` | 7.23 / 9.26 |
| Sample, placeholder, blocked text (`--color-text-tertiary`) on surface-2 | | `#93a4ad` | 5.58 / 5.56 |
| Picked item, hovered target: text primary / secondary / tertiary on `--color-primary-subtle` | | | 16.48 / 7.02 / 5.42 · 13.26 / 9.33 / 5.61 |
| Target border, focus ring (`--color-primary-500`) on surface / surface-2 / primary-subtle / selected | | | 4.37 / 4.18 / 4.06 / 3.76 · 9.13 / 7.58 / 7.64 / 6.88 |
| Error text on surface | | | 12.59 / 8.69 |
| Disabled editor: `--color-text-tertiary` on `--color-surface-2` | | | 5.58 / 5.56 |
| Next-step row, title / message: neutral | `#f2f6f7` | `#13202a` | 16.30 / 6.95 · 15.21 / 10.70 |
| primary | `#e6f3f6` | `#11313b` | 15.64 / 6.66 · 12.63 / 8.89 |
| success | `#eef4ea` | `#13241f` | 15.85 / 6.75 · 14.83 / 10.44 |
| warning | `#fdf4e4` | `rgba(225,160,64,.12)` | 16.25 / 6.92 · on the page 14.44 / 10.16, on a surface 12.98 / 9.14 (*corrected in review r1: 11.50 / 8.09 was the .18 tint*) |
| info | `--color-info-subtle` | `--color-info-subtle` | 15.86 / 6.76 · 13.38 / 9.42 |
| Band, sampled from pixels: overline | | | 8.69 / 8.46; on the sun 7.24 / 6.5 |
| Band: greeting | | | 16.88 / 14.69; on the sun 14.07 / 11.29 |

`theme-contrast.spec.ts` gets the sticky divider, the soft fills of the five tones, the disabled editor and the assignment pairs. FC: sticky ground `Canvas`, divider `CanvasText`; picked item and hovered target `Highlight` border, blocked `GrayText`; band without background; page columns nothing.

## 6. Accessibility

| Item | Semantics, keyboard, announcements |
|---|---|
| Sticky column | no new role; `th` stays `scope="col"`. A focused element in the scrolled part is fully visible (scroll padding) |
| Assignment, structure | pool: `role="group"`, name from its heading, described by the hint; `<ul>` of `button[aria-pressed]`, whose name is label, sample and use count. Slots: `<ul>` with the name `slotsLabel`; the select's name is the slot label, `ariaDescribedBy` = "Required" and the description, error through the select (`aria-invalid`, `aria-describedby`) |
| Assignment, keyboard | Tab: search → pool (**one** stop, arrows and Home/End move) → per slot select, ×, action. Space or Enter on an item picks and focuses a target; arrows, Home and End move between enabled targets; Space or Enter assigns; Escape cancels and focuses the item. The targets are one Tab stop; Tab leaves, and the pick stays until it is used or cancelled. Escape is stopped only while something is picked, so a dialog closes as usual otherwise |
| Assignment, pointer | everything a drag does works by select and by tap (2.5.7). Targets ≥ 44 px on the phone in all sizes, `lg` always, `sm` and `md` ≥ 32 px on desktop |
| Assignment, live region | one `role="status"`, in the DOM from the start, texts of §7. Moving between targets is read by the focus, not by the region |
| Assignment, target button | `aria-labelledby` = its own text and the slot label, for example "Titel ersetzen, Aufgabe", so the visible text is in the name (2.5.3) |
| Stepper | hidden descriptions stay in the DOM: name and description per step unchanged |
| Chip | two separate boxes; the × at 24 × 24 px meets 2.5.8 without the spacing exception |
| Page layout | tab stop always, `role="region"` only with a name; arrow and Page keys scroll natively |
| Sidenav slot | Tab: items → collapse button → slot; menu opens upwards, Escape returns the focus |
| Band | `aria-hidden="true"`, no tab stop, no wrapper; DOM and reading order of nav, page and footer as before |
| Page columns | DOM order = phone order = reading order; no `order`, no `tabindex` |
| Range picker | `role="dialog"`, named and with `lang` as today; focus moves in, stays in, returns to the trigger |
| Reduced motion | preview and targets have no transition; auto-scroll stays (it follows the pointer) |

## 7. Texts

Checked for 312 px width: every German text fits or wraps inside its box.

| Key / input | EN default | DE |
|---|---|---|
| `poolLabel` / `slotsLabel` | Items / Slots | Elemente / Felder |
| `labels.poolHint` | Drag an item onto a slot, or select an item and then a slot. | Element auf ein Feld ziehen oder erst das Element und dann das Feld wählen. |
| `labels.poolHintPicked` | {item} selected. Now choose a slot. | {item} ausgewählt. Jetzt ein Feld wählen. |
| `labels.poolEmpty` / `searchEmpty` | No items / No matching items | Keine Elemente / Keine passenden Elemente |
| `labels.search` | Search items | Elemente suchen |
| `labels.used` | In use: {n} | Verwendet: {n} |
| `labels.required` | Required | Pflicht |
| `labels.placeholder` | Drop or choose an item | Element ablegen oder wählen |
| `labels.target` / `targetReplace` | Place here / Replace {item} | Hier ablegen / {item} ersetzen |
| `labels.blocked` | Not assignable | Nicht zuordenbar |
| `labels.remove` | Remove {item} from {slot} | {item} aus {slot} entfernen |
| `labels.picked` | {item} selected. Choose a slot, or press Escape to cancel. | {item} ausgewählt. Feld wählen oder mit Escape abbrechen. |
| `labels.assigned` | {item} assigned to {slot}. | {item} ist {slot} zugeordnet. |
| `labels.replaced` | {item} assigned to {slot}. {previous} replaced. | {item} ist {slot} zugeordnet. {previous} ersetzt. |
| `labels.moved` | {item} moved from {from} to {slot}. | {item} von {from} nach {slot} verschoben. |
| `labels.movedReplaced` (review r2) | {item} moved from {from} to {slot}. {previous} replaced. | {item} von {from} nach {slot} verschoben. {previous} ersetzt. |
| `labels.removed` | {item} removed from {slot}. | {item} aus {slot} entfernt. |
| `labels.cancelled` | Selection cancelled. | Auswahl abgebrochen. |
| `lc-rich-text-editor` `imagePromptLabel` | Enter image URL: | Bildadresse eingeben: |
| `lc-page-layout` `regionLabel` | unset | for example „Projektdetails" |

`internationalization.mdx` gets a row `lc-assignment` and the two inputs in the rows of the editor and the page layout; `i18n-labels.spec.ts` covers all three.

## 8. Stories

Sample content: Farnholm. The assignment and the sticky table show an exported task list (columns Titel, Verantwortlich, Fällig am, Projekt, Status, Kostenstelle, …) and the fields of a project template. New names go into `sample-data.mdx` first, in both languages.

| Story | Expected ID | Shows |
|---|---|---|
| Default, Empty, De | `form-assignment--default`, `--empty`, `--de` | half filled, two uses of one item; empty; German with long labels |
| Required After Submit | `--required-after-submit` | errors from `invalidSlots` |
| Disabled Slot | `--disabled-slot` | disabled, and blocked while picked (`play` picks an item) |
| Dragging | `--dragging` | `play` starts a pointer drag: preview, targets, blocked cue |
| Trailing Action | `--trailing-action` | `lcAssignmentAction` with an options button |
| Many Items | `--many-items` | 256 items, 20 slots, sticky pool |
| Sizes, Compact Density | `--sizes`, `--compact-density` | sm/md/lg; `data-density="compact"` |
| Narrow Container | `--narrow-container` | a 480 px box at a desktop window: stacked form |
| Sticky First Column De | `data-display-table--sticky-first-column-de` | 13 columns, „Zeile" |
| Sticky First Column States | `--sticky-first-column-states` | striped, selectable, sortable, current row, row actions, footer |
| Sticky First Column Tree, Rtl, Sizes | `--sticky-first-column-tree`, `-rtl`, `-sizes` | tree; RTL; sm, lg and `responsive=false` |
| Narrow Container, Horizontal De | `navigation-stepper--narrow-container`, `--horizontal-de` | 320 px box; German steps |
| Named Scroll Region | `layout-pagelayout--named-scroll-region` | `regionLabel` |
| Narrow Container | `charts-scatter-plot--narrow-container`, `charts-heatmap--narrow-container` | 288 px box, text ≥ 9 px |
| Equal Inline Footer, … De, … Cases | `components-card--equal-inline-footer`, `--equal-inline-footer-de`, `--equal-inline-footer-cases` | cards of 328, 400, 480, 568 px; the three label pairs of §3.8; one and three children, disabled, loading, collapsed |
| Bottom Slot, … Few Items, … Collapsed, … Drawer De | `navigation-sidenav--bottom-slot`, `--bottom-slot-few-items`, `--bottom-slot-collapsed`, `--bottom-slot-drawer-de` | 40 and 5 items, rail with and without companion, drawer |
| Account Menu In The Rail De | `layout-app-shell--account-menu-in-the-rail-de` | full-height nav, `lc-menu` upwards |
| Header On Phones Only | `layout-app-shell--header-on-phones-only` | AC-30 |
| Horizon At The Top De, … Long Name De | `layout-app-shell--horizon-at-the-top-de`, `--horizon-at-the-top-long-name-de` | band with figure, clear width |
| Columns Main Side De, Columns List Detail De, Columns Detail Open De, Columns Equal De, Columns Main Columns De | `layout-app-shell--columns-main-side-de`, … | the hooks of AC-38 and AC-40 as page CSS variables; a full-width head; one tall card; one long word |
| Row Layout, … Tones De, … Equal De, … Long Message De | `feedback-next-step-card--row-layout`, `--row-layout-tones-de`, `--row-layout-equal-de`, `--row-layout-long-message-de` | widths 992 and 720, narrow fallback |
| Title Compact, Fixed Scale | `layout-page-header--title-compact`, `--fixed-scale` | 32 px everywhere; 36/40/48 |
| In Short Dialog, In Drawer | `form-date-range-picker--in-short-dialog`, `--in-drawer` | the panel over a dialog and a drawer |
| Image Prompt De | `editors-rich-text-editor--image-prompt-de` | toolbar with `image` |
| Described By | `form-select--described-by` | `ariaDescribedBy` |

**Demo** (EN and DE, kit gaps go to the inbox, not into the demo's CSS)

| Route | Shows | Coverage |
|---|---|---|
| `/projects` | section "Import a task list" with `lc-assignment`; sticky project name in the project table; `title-compact`; the *New project* dialog's stepper **horizontal** again | `row('form-assignment', 'Assignment', 'lc-assignment', 'projects')` |
| `/overview` | band (`[horizon]="onOverview()" horizonPlacement="top"`), `columns="main-side"`, next-step `layout="row"`, `equal-inline` on a card "Ortstermin bestätigen" („Passt" / „Anderer Termin"), scaled charts | existing rows |
| `/settings` | `columns="equal"`, `title-compact` | existing rows |
| shell | `[sidenav-bottom]` with the existing "Components" link | existing row |
| none | `columns="list-detail"`, `[sidenav-rail-bottom]`, `regionLabel`, `imagePromptLabel`: the demo has no page that needs them; the stories show them | — |

## 9. Verification

### 9.1 Per criterion

| AC | How | Expected value |
|---|---|---|
| 1 | manifest test; `--compare` over `data-display-table--*` 360/1280 L/D | entry present; identical |
| 2 | *Sticky … De*, *States*, *Rtl* at 360, wrapper scrolled 300: x of head and body cells; pixel compare of the column scrolled vs not; `--forced-colors` | 0 ± 0.5 (44 with selection); identical, dark divider line ≤ 23 levels; `Canvas` |
| 3 | Tab through the row actions at 360 and 1024, focused rect vs sticky rect; the other stories | no overlap; last column reachable |
| 4 | compat probe; axe | `lc-table__cell--sticky` in `th` and `td`; 0 |
| 5, 6 | spec per input and rule; manifest; READMEs | green |
| 7 | *Dragging*: rects of all rows before and during; `--forced-colors` | equal; border, icon and text present |
| 8 | spec; *Many Items*: open a select, type | list filters, 256 options |
| 9, 10, 11 | spec with pointer and key events, live text per action; keyboard walk in *Default* | §3.2, §6 |
| 12 | stories × 360/1280 × L/D, axe | 0 |
| 13 | *Default*, *Many Items* at 320/360/1024/1280 | stacked / side by side; pool ≤ 40 % of the window; focused select below the pool; no sideways scroll |
| 14 | target crawl at 360, all sizes, also while picked; at 1280 | ≥ 44 × 44; `lg` ≥ 44, else ≥ 24 |
| 15 | *De*; `i18n-labels.spec`, `neutral-content.spec` | no English text left; green |
| 16 | compat probe; `demo:guard` | labels, items and selects in the HTML; green |
| 17 | horizontal stories at 320/360 L/D, *Narrow Container* at 1280: `Range` rects | pairs ≥ 4 px apart or disjoint in the other axis; no sideways scroll |
| 18 | spec on names; `--compare` at 1280 and of *Vertical*; dialog in the demo at 360 EN/DE | identical; no overlap |
| 19 | *Wrap*, *Clickable Removable* axe at 360/1024/1280; × rect; `elementFromPoint` | 0; 24 × 24; × and action |
| 20 | axe on the page-layout stories; spec; key presses | 0; `scrollTop` changes |
| 21 | charts at 320/360; demo `/overview` at 320; `--compare` from 1024; hover and arrow keys on dots at 360 | svg ≤ container; `scrollWidth` 320; identical; right point |
| 22 | sweep `tmp/story-shots/089/r5-sweep/` over all stories at 360 | only the exceptions of §3.10 and the 089 ones |
| 23 | `--compare` at 1024/1280; Jest; `touch-targets-365.spec.ts` in the style of 364 | identical; green |
| 24, 25 | *Equal Inline Footer* and *De* at 320/360/1280, 200 % text | table in §3.8; gap 8.0; equal ± 0.5 |
| 26 | `--compare` *Equal Footer\**; *Cases*; axe; target crawl | identical; 0; ≥ 44 |
| 27 | *Bottom Slot* at 1024/1280/1440: slot bottom vs rail bottom, last item bottom vs collapse row | 0; above |
| 28 | *Account Menu …* at 1024/1280, collapsed too, keyboard | menu inside the window; focus back; ≤ 44 px wide |
| 29 | `--compare` sidenav stories; spec on order | identical |
| 30 | *Header On Phones Only* at 360/1280; spec | nav and page y 0 at 1280; header at 360 |
| 31 | *Row Layout* at 1024/1280/1440 | 80–84 px; bubble 40; title 18; button natural width, centred ± 0.5 |
| 32 | *Row Layout* at 360, *Long Message De* also at 200 % text; spec | equals the soft card; nothing cut |
| 33 | `theme-contrast.spec`; `--compare` | ≥ 4.5; identical |
| 34 | *Horizon At The Top De* at 1024/1280/1440/1920 | band from the nav's edge to the window's edge, 148 ± 0.5; no second horizon |
| 35 | *Horizon At The Top De* vs the same story with `end` at 360/768/1023; spec; print | identical; `aria-hidden` |
| 36 | pixels behind overline and greeting L/D; *Long Name De* at 1024 | ≥ 4.5 and ≥ 3; text ends before the figure |
| 37 | `--compare` shell and horizon stories; compat probe | identical; class in the HTML |
| 38, 40 | *Columns …* at 1024/1280/1440/1680/1920, also 200 % text at 1280 | §3.5 ± 0.5; no sideways scroll |
| 39 | spec: no `order` in the SCSS, DOM order; tall card | next column's top unchanged |
| 41 | `--compare` `layout-app-shell--*`; long word; compat probe | identical; tracks unchanged |
| 42, 43 | *Title Compact*, *Fixed Scale* at 360/1024/1280/1440/1680/1920, 200 % text | 32 everywhere; 40/36/40/40/48/48 |
| 44 | axe on *Disabled*; spec on `disabled`, clicks, keys, `aria-pressed` | 0 L/D; no change |
| 45, 46 | *In Short Dialog*, *In Drawer* at 320/360/390/768, *Default* open at 1280; keyboard walk | whole panel visible, body `scrollTop` 0; 304/334 px; 280 px at 1280; dialog stays open on Escape |
| 47 | spec: safe, empty, cancelled, `javascript:`, `data:text/html` | inserts only the safe one |
| 48 | `--axe` and `scrollWidth` at 360 on the stories of §3.11 | 0; 360 |
| 49–52, 54 | file review, `npm run test:tools`, `git grep` of AC-51 | §10 |
| 53 | file review | order, command, check and undo per step |
| 55, 60 | manifest test, `neutral-content.spec`, argTypes | green |
| 56 | `--compare` of everything at 360/1280 L/D | only §9.2 and §9.3 differ |
| 57 | new and changed stories `--axe --measure` at 320/360/1024/1280 L/D, layout also 1440/1920 | 0; no sideways scroll |
| 58 | `check-angular-majors.mjs`, probe `probe-365.ts` | all markers on 21 and 22 |
| 59 | `demo:guard`; demo `--axe --measure` at 320/360/1280 EN/DE | green; 0; ≥ 44 below 1024 |
| 61 | review | heights of §3.10, tab stop, overlay, narrow stepper, scaled charts named |
| 62 … 93 | §12.10 | |

Compat markers: `lc-table__cell--sticky`, `lc-assignment__slot` with a select inside, `lc-sidenav__bottom` with content, `lc-next-step-card--row`, `lc-app-shell--horizon-top`, `lc-app-page--columns` with `page-column`, `--size-title-compact`, `lc-card--footer-equal-inline`.

### 9.2 Stories that may differ from the baseline

| Group | Stories | Where | Why |
|---|---|---|---|
| B-1 | `navigation-stepper--*` without *Vertical* and *Localized* | header under 576 px, or steps wider than the header | overlapping labels |
| B-4 | chips with action and ×: *Clickable Removable*, *Wrap*, *Wrap Large Text*, other `sm` split chips | **every width**: sm + 1 px, so chips after it move | 2.5.8 fails at every width (AC-19 asks for 1024 and 1280 too) |
| B-5 | `layout-pagelayout--with-footer` | every width | sample markup; the tab stop itself paints nothing |
| B-8 | scatter and heatmap stories wider than their container | under 1024 px | sideways scroll |
| B-9, AC-93 | tabs, menu, filter-bar, select, combobox, list, accordion `sm`, stage-list, the chat field, and stories that contain them | under 1024 px, where the control is visible | 44 px targets |
| 089-s1 | `editors-rich-text-editor--disabled` | **every width** | the contrast fails at every width |
| 089-s2 | none closed; the open panel in overlay stories | under 1024 px | overlay instead of shift |
| AC-48 | the stories of §3.11 | 360, some also 1280 (labels) | sample markup |

A difference outside this table is a finding. Two groups go beyond the "below 1024 px" of AC-56, for the reasons given.

### 9.3 Stories that are not hash-stable

Measured with a second run of all 1462 stories on the same build (5848 shots, 118 differ, logs `tmp/story-shots/090/stability-*.log`). Leave these out of "identical" claims, or re-run and compare rects.

| Kind | Stories |
|---|---|
| Every run, all four shots (clock times, random data, fetched images or icons) | `charts-heatmap--compact-grid`, `charts-scatter-plot--compact`, `components-icon--all-icons`, `data-display-document-viewer--image-preview`, `components-chat--{borderless,bottom-anchored,default,keyboard-focus,message-status,multi-user,no-header,reading-column,streaming,typing-indicator,user-avatar,with-diff-viewer,with-file-upload,with-markdown}`, `data-display-logviewer--{default,errors-only,flex-parent,large-buffer,terminal,with-ansi-colors}` |
| Every run at 1280 | `data-display-table--{full-featured,with-filtering,with-pagination}`; for AC-1 compare their 360 shots and the markup |
| Single shots | `navigation-sidenav--{lazy-children,rail-group-menu-rtl,sidebar-first-layout,sidebar-first-prominent-brand,themed-rail-badges,top-slot,with-badges}`, `form-select--focus-after-tap`, `data-display-gallery--{lightbox-disabled,with-categories}`, `form-verification-code-input--custom-hint` |
| Known from earlier requests, stable this time | `layout-app-shell--{full-height-nav,toasts-in-the-shell}`, `--today-loading` and `--wide-page` at 360 dark, `data-display-area-map--all-bands` |
| Review r1: one build alternates between two renderings (edge pixels, delta 35) | `navigation-sidenav--text-brand-drawer-german` dark |
| Review r1: portraits from a public image host | `data-display-avatar-group--with-images` |

## 10. Old docs host

| File | Change |
|---|---|
| `.github/workflows/deploy-docs.yml` | header comment for one host; plain `workflow_dispatch:` without inputs; job `old-host` removed with `AWS_ROLE_ARN`; the mask step's error says "the site is unchanged"; the step "Install CDK dependencies" stays for `test:tools` and gets a fitting name. `build` and `new-host` keep contents and order, `check-host.mjs new` last |
| `.github/workflows/ci.yml` | only the comment that names the docs stack's synth test |
| `tools/infra`, removed | `lib/{app,docs-stack}.ts`, `bin/app.ts`, `functions/redirect-to-new-host.js`, `test/docs-stack.test.mjs`, `cdk-outputs.json`, and with the old app `cdk.json`, `tsconfig.json` |
| `tools/infra/package.json` + lock | scripts `build`, `cdk` and devDependencies `@types/node`, `aws-cdk`, `ts-node`, `typescript` out; `aws-cdk-lib` and `constructs` stay; the lock only loses entries |
| `tools/infra/test/helpers.mjs` | no ts-node and no `docs-stack.ts`; `functionSource(file)` reads `functions/<file>` and strips comment lines itself |
| `tools/infra/check-host.mjs` + test | mode `new` only: no `OLD_HOST`, `redirectChecks`, `serveChecks` |
| `deploy-workflow.test.mjs` | asserts the jobs `build` and `new-host` exactly, no inputs, no `AWS_ROLE_ARN` |
| `.claude/agents/release-manager.md` | step 7 checks the new host only |
| `CLAUDE.md` line 3, `README.md` line 5, library `README.md` line 15 | the old host's sentence out; library README: "Since 3.64 the docs site and the MCP endpoint are on `design.lifecorner.de`." |
| CHANGELOG | *Changed* and *Migration* with an old → new table of the docs, `/mcp` and `/demo/` addresses (AC-52) |
| `tmp/090/owner-steps-old-host.md` | German, contents and order as AC-53; written by the developer, checked by the release-manager. It only lists commands; no agent runs them |
| Unchanged | `new-host/*.yaml`, `functions/demo-*.js`, `new-host.test.mjs` except its import, `.claude/settings.json`, `neutral-content.spec.ts` |

## 11. Order of work

| Step | Work | Why there |
|---|---|---|
| 1 | §10 | independent, small |
| 2 | §3.10, §3.9 (chip, page layout, charts, editor, range picker), §3.3, `touch-targets-365.spec.ts`, then one `--compare` | changes defaults; find side effects before new stories exist |
| 3 | card footer, next-step row, page header, band, page columns. **Sidenav in one pass:** slot (§3.7), then `itemSize` (§12.3) in rail and placeholder, story *Workspace Menu*, one `--compare`. **`internal/chart`** (§12.1), then **table in one pass:** sticky column (§3.1), then `bar` and `lcTableHead` (§12.6) after its rules, one `--compare` | each behind its own class; the shared marks come before their first user |
| 3b | `lc-target-bar`, bar-chart `target`, `lc-term-band` with `lc-term-scale`, then story *Variance Table* (it needs all of them) | item 11 |
| 4 | `lc-select` `ariaDescribedBy`, then `lc-assignment` | builds on the select with 44 px options |
| 5 | docs, compat probe, demo, changelog, full gates | needs all parts |

## 12. Item 11: workspace menu, target bar, plan ticks, table bar, term band (AC-62 … AC-92)

Prototypes (CSS and SVG injected into the developer's build of 12:25, measured): rail at 1440 × 900, target bar at 160/320/720 px, ten table rows with bar and term band in four sizes, dark, selected, striped, RTL, bar-chart ticks at 360 and 1280 px and in forced colours. **Not prototyped:** target bar and term band in forced colours, 200 % text, horizontal and wrap-row ticks; these are targets for the review.

### 12.1 Approach

| Item | Decision | Why |
|---|---|---|
| FD-1 | `itemSize` on `lc-sidenav` **and** `lc-sidenav-placeholder` (they share `_sidenav-docked.scss`; without it a lazy rail shifts when it loads) | `size` sm/md naming; default `'md'` |
| FD-2 | **New `lc-target-bar`**, folder `target-bar`, title `Charts/Target Bar` (JSDoc and README mention "bullet chart") | `lc-progress-bar` is `role="progressbar"`, 0–100; a forecast over target is not progress |
| FD-3 | Extend `lc-bar-chart`: `BarChartItem.target`, `BarChartItem.noValue` | `value: number` stays required, so consumers still compile (AC-72) |
| FD-4 | Extend `TableColumn` with `bar` | requester's names |
| FD-5 | **New `lc-term-band` and `lc-term-scale`**, one folder `term-band`, title `Charts/Term Band` | `lc-gantt-chart` is task rows with a day scale |
| Cell and head | Cells: the existing `lcTableCell`. Head: **new twin `lcTableHead`**. The table's own bar uses neither | one mechanism for all drawn heads (AC-83) |
| Drawing | SVG with percent attributes, no measuring, no inline style: final in the server HTML | wrap rows of `lc-bar-chart` |

**Shared internals** (AC-87), in `internal/chart` because four entries draw with them:

| Name | Content |
|---|---|
| `ChartTone` | `'primary' \| 'secondary' \| 'success' \| 'warning' \| 'error' \| 'info' \| 'neutral'`; a type test keeps it equal to `ProgressBarFillColor`. Public aliases `TargetBarTone`, `TableBarTone`, `TermBandTone`. The bar chart keeps its free `color` and gets no tone |
| `_chart-marks.scss` | mixins: tone → fill, tick with halo, forced colours (relative `@use`, as `sidenav-placeholder` does) |
| `percentOf(value, min, max)` | clamped percent string |
| `joinParts(parts, separator)` | the one way to build a text alternative; drops empty parts |
| `dayNumber(value)` | `YYYY-MM-DD` → `Date.UTC` day; a `Date` or a string with a time → its local calendar day; invalid → `null` |

### 12.2 Public API

Every row: JSDoc with `@default` and "since 3.65", argType, manifest, story.

**`lc-sidenav`, `lc-sidenav-placeholder`**

| Name | Type | Default | JSDoc |
|---|---|---|---|
| `itemSize` | `SidenavItemSize` = `'md' \| 'sm'` | `'md'` | "Height of the rows (since 3.65). `'md'`: 44 px. `'sm'`: 36 px with closer headings on the docked rail, from 1024 px window width with a mouse or trackpad; touch screens, smaller windows and the drawer keep 44 px" |

**`lc-target-bar`** (`TargetBarComponent`)

| Input | Type | Default | JSDoc |
|---|---|---|---|
| `value` | `number \| undefined` | `undefined` | "The solid part, for example actuals to date" |
| `forecast` | `number \| undefined` | `undefined` | "Where the lighter part ends: the expected total, not an addition to `value`" |
| `target` | `number \| undefined` | `undefined` | "Position of the tick" |
| `max` | `number \| undefined` | `undefined` | "End of the scale. Unset: the largest number × 1.05. Give bars that are compared the same `max`" |
| `tone`, `forecastTone` | `TargetBarTone` | `'primary'`, unset = `tone` | "Tone of the solid / lighter part" |
| `size` | `TargetBarSize` = `'sm' \| 'md' \| 'lg'` | `'md'` | "Track 6, 8 or 12 px; box 12, 14 or 20 px" |
| `inline` | `boolean` | `false` | "Flows in a line of text, `--lc-target-bar-inline-width` wide" (as `lc-progress-bar`) |
| `formatValue` | `(value: number) => string` | `String(value)`, float-safe | |
| `valueLabel`, `forecastLabel`, `targetLabel`, `emptyText` | `string` | `'Actual'`, `'forecast'`, `'target'`, `'No data'` | "Names in the text alternative" |
| `ariaLabel` | `string` | `''` | "Replaces the generated name" |

Hook `--lc-target-bar-inline-width`, default as the progress bar's. No outputs, no slots.

**`lc-bar-chart`**

| Name | Type | Default | JSDoc |
|---|---|---|---|
| `BarChartItem.target` | `number` | unset | "A reference value, drawn as a tick across the bar (since 3.65). The scale includes it" |
| `BarChartItem.noValue` | `boolean` | unset | "There is no value yet (since 3.65): no bar and no value label, only label and `target`. Set `value` to 0" |
| `targetLabel` / `noValueLabel` | `string` | `'target'` / `'no value'` | "Words in the generated name" |
| `labelLayout` | `'axis' \| 'thin' \| 'wrap'` | `'axis'` | `'thin'` (review r3): under vertical columns only every second (third, …) label where labels would come closer than 4 px; the generated name keeps them all. Opt-in, because a name under a column would vanish without a sign (`'wrap'` is for names) and `'axis'` must render as before. Horizontal = `'axis'` |
| `chartLabel` / `noDataLabel` / `unnamedBarLabel` | `string` | `'Bar chart'` / `'no data'` / `'Bar {n}'` | Words of the generated name (review r3). Inputs, because `ariaLabel` replaces the whole name and no longer follows the data |
| `showLegend` | `boolean` | `false` | "Legend for value and target under the chart" |
| `valueLegend` / `targetLegend` | `string` | `'Value'` / `'Target'` | |

**`lc-table`**

| Name | Type | Default | JSDoc |
|---|---|---|---|
| `TableColumn.bar` | `boolean \| TableColumnBar` | unset | "Draws a bar beside the column's number (since 3.65). All rows share one scale, taken from the filtered rows of every page. An `lcTableCell` template for the column wins" |
| `TableColumnBar.tone` | `TableBarTone \| ((row, value) => TableBarTone)` | `'primary'` | |
| `TableColumnBar.diverging` | `boolean` | `false` | "Negative numbers run to the start side of a common zero line. Without it they draw no bar" |
| `TableColumnBar.formatValue` | `(value: number, row) => string` | the cell's text | |
| directive `lcTableHead` | `TableHeadDirective`, `<ng-template lcTableHead="key" let-column>` | — | "Content under a column's label in the head, for example `lc-term-scale` (since 3.65). The label stays the name of the column; hide drawings from assistive technology" |

**`lc-term-band`** (`TermBandComponent`) and **`lc-term-scale`** (`TermScaleComponent`); dates are `string \| Date`

| Input | On | Type | Default | JSDoc |
|---|---|---|---|---|
| `scaleStart`, `scaleEnd` | both | date, required | — | "First and last day shown. Rows and head take the same two" |
| `start`, `end` | band | date \| undefined | `undefined` | "The term. No `end`: open ended; neither: no term" |
| `markers` | band | `TermMarker[]` | `[]` | `{ date; label: string; tone?: TermBandTone = 'warning'; shape?: 'diamond' \| 'triangle' \| 'circle' \| 'square' = 'diamond' }`. "Give each kind of date its own shape" |
| `today` | both | date \| `null` \| undefined | the current day | "`null`: no line. Set it on prerendered pages, else the server's day is shown first" |
| `tone` | band | `TermBandTone` | `'primary'` | |
| `showLegend` | band | `boolean` | `false` | "Markers with label and date in a line under the band, for use outside dense rows" |
| `locale` | both | `string` | `''` = closest `lang`, else English | as `lc-money` |
| `labels` | band | `Partial<TermBandLabels>` | §12.7 | |
| `quarterLabel` | scale | `string` | `'Q{n}'` | |
| `ariaLabel` | band | `string` | `''` | |

Hook `--lc-term-band-min-width`, default `5rem`, on both.

### 12.3 Sidenav `itemSize="sm"`: one pass with §3.7

Rules go into the `_sidenav-docked.scss` mixins (and the `-boxes` subset of the placeholder), under `@media (min-width: 1024px) and (pointer: fine)`, scope `.lc-sidenav--docked.lc-sidenav--items-sm`. The scroller of §3.7 is not repeated.

| Part | md | sm |
|---|---|---|
| item: plain, child, badge, `hint`, action, `kind: 'action'` | 44 | `min-block-size: 36px; padding-block: 4px` (8 + a 21 px line would be 37) |
| rail item (also the app's own `.lc-sidenav__rail-item`), foldable section toggle, collapse toggle | 44 | 36 high (the rail item keeps its width, the collapse toggle is 36 × 36); collapse row `padding-inline: calc(var(--lc-sidenav-nav-padding-x) + 2px)`, so its centre stays at x 28 |
| action button in an item | 28 | 28 (≥ 24) |
| nav `padding-block` / gap between items | 16 / 4 | 8 / 0 |
| heading: line / gap below / above (not first) | 28 / 4 / 16 + 12 | 28 / 0 / 12; foldable headings 36 with `margin-block-start: -8px` |
| empty `.lc-sidenav__content` | 32 | none; its markup goes on one line so that `:empty` matches |

```
1440 × 900, measured, L = D                       md                sm
brand                                             64                64
nav: 8 + 5×28 + 4×12 + 14×36 + 8                  956 in 682        708 in 708  ← no scrolling
empty content slot                                32                0
collapse row                                      61                53
bottom slot (44 px account button)                61                61
sum                                               1174              886 of 900, 14 px spare
last item ends / slot                             scrolled          764 / 839–900
```

With foldable headings the sum is 894 (computed). A filled `[sidenav-top]`, a 15th item or a sixth heading scrolls at 900 px; the docs say so. At 200 % text the rows grow (`min-block-size`). Transparent variant: heights only (items and toggle 36, its own gaps and paddings stay, toggle centre stays at 50). Focus ring 2 px + offset 2 px fits the 8 px nav padding.

**Slot ink (change to §3.7):** `.lc-sidenav__bottom` and `__rail-bottom` also get `color: var(--lc-sidenav-fg, var(--_lc-sidenav-t-fg))`; the border as built is right.

**Touch emulation for AC-63:** `story-shots.mjs --touch` = `Emulation.setTouchEmulationEnabled { enabled: true, maxTouchPoints: 5 }`. Checked: at 1440 px `(pointer: coarse)` true and `(pointer: fine)` false; without it the headless browser reports `fine` at 360 and 1440 px.

### 12.4 Target bar

```
value 60, forecast 104, target 100, no max → scale 0–109.2
                                                  ┃← tick 2 px, box high, halo 1.5 px
┌─────────────────────────┬░░░░░░░░░░░░░░░░░░░░░░░┃░░▌┐ track 8 px
└─────────────────────────┴───────────────────────┃──▌┘
 solid                      30 % fill + stripes   ┗━━━ foot 2 px: over target
```

| Part | Rule |
|---|---|
| Track | HTML, radius full, `overflow: hidden`, `--color-surface-hover`; box = track + 3/3/4 px above and below |
| Solid | rect 0 → `value`, tone |
| Lighter | rect `value` → `forecast`: tone at `fill-opacity: .3`, on it a line `stroke-dasharray: 2 2` in the full tone, and a 2 px solid end cap inside its end. Differs by pattern; the stripes carry the 3:1 |
| Tick | 2 × box height, `--color-text-primary`, `paint-order: stroke` halo 1.5 px `--color-surface`, `translateX(-1px)`; at the scale's end `-2px`, at 0 `0`, so it is always inside the box |
| Foot | 2 px line under the track from the target to the furthest value: the cue for "over target" besides tone |
| Beyond `max` | value: end cap with a surface-coloured chevron. Target: a triangle pointing out at the end instead of the tick |

Measured (px), expected = measured:

| Track | solid | lighter | tick | beyond the target |
|---|---|---|---|---|
| 160 | 0–87.91 | 87.91–152.38 | 145.52–147.52 | 5.86 |
| 320 | 0–175.82 | –304.76 | centre 293.04 | 11.72 |
| 720 | 0–395.60 | –685.71 | centre 659.34 | 26.37 |

Cases: forecast below actuals → solid part only, the name still has both · no target → no tick, no foot · all 0 → scale 0–1, empty track and tick at 0 · negative → drawn as 0, the name keeps the number · `NaN`, `Infinity` → missing · nothing given → empty track, name `emptyText`.

### 12.5 Bar chart ticks

| Rule | Value |
|---|---|
| Tick | rect 2 px thick; length = bar thickness + 2 × `clamp(2px, half gap − 0.5px, 3px)`; `--color-text-primary`, halo 1.5 px `--color-surface`; all ticks in one block after the bars, classes `lc-bar-chart__target` |
| Wrap rows | SVG line in the row's track, `y1/y2` 3 px beyond it (`overflow: visible` on the track of a row with a target), x in percent |
| Scale | bounds and grid include every target, also in wrap rows |
| Value label, vertical | if the tick lies within 2 px of the label's box: baseline to tick y − 5 (negative bar: tick y + 13) |
| Value label, horizontal | same test: x to tick x ± 6. Wrap rows: the label is in the text line |
| Room, only with targets and `showValues` | top 18 instead of 10; bottom + 14 with a negative target; horizontal end band = widest value label + 6 |
| Legend | as `lc-stacked-bar-chart`: 8 px swatch and a 2 × 12 px tick glyph, wraps. Swatch = the bars' common colour, else `--color-neutral-graphic` |
| Name | "March 45, target 50"; "November no value, target 58"; `valueText` and `ariaLabel` win as today |

Measured, 12 months at 360 px (chart 328): pitch 23.17, bar 16.22, tick 22.2, 1.0 px between neighbouring ticks; value labels ≥ 9.7 px and month labels ≥ 2.6 px apart; no label on a tick at 360 and 1280 px; `scrollWidth` 360. German months as „Jan … Dez" in three letters. **Review r2:** measured without the card; in its card the chart has 294 px, so *Actuals And Plan De* shows one letter per month and names the months in full in `ariaLabel` (gaps 11.7 px at 360, 8.4 at 320). **Review r3:** *Actuals And Plan* (EN) uses `labelLayout="thin"`: 6 of 12 labels at 320 and 360 (gaps 18.8 / 25.5 px), all 12 from a chart width of 360 px; at 200 % text Jan, Apr, Jul, Oct. The text size is read once, when the chart is first drawn.

### 12.6 Table bar and term band: one pass with §3.1

```
*Variance Table*, 1280 px, compact (row 38)
│ Kostenstelle ┃   Budget │ Ist und Prognose │   Abweichung     │ Laufzeit            │ Kündigung bis │
│              ┃          │                  │                  │ │Q4 │2027 │Q3 │2028 │               │
│ Gartenpflege ┃ 84.000 € │ ████░░░┃░        │   │██   +2.400 € │ ◄█┆◆███             │ 30.11.2026    │
│ Verwaltung   ┃ 54.000 € │ ████░░  ┃        │ ███│   −10.200 € │ ◄█████┆██◆██        │ 31.01.2027    │
360 px, scrolled 300: the first column stays, the drawings pass beneath its opaque ground
```

**Table bar.** Cell `display: flex; gap: 8px` in an inner element: drawing first, amount second.

| Part | Rule |
|---|---|
| Drawing | `aria-hidden` SVG, `flex: 1 1 0; min-inline-size: 16px`, bar 8 px high |
| Amount | `flex: 0 0 calc(var(--_lc-bar-text, 8) * 1ch); min-inline-size: max-content; text-align: end; font-variant-numeric: tabular-nums; unicode-bidi: isolate`. `--_lc-bar-text` = longest text of the column (digits, letters, signs 1; separators and spaces .5), a style binding as `column.width` has. It makes the drawing equally wide in every row |
| Scale | `[min(0, lowest), max(0, highest)]` of the filtered rows, tree mode: all rows |
| Zero line (`diverging`) | 1 px `--color-text-tertiary`, 12 px high |
| Cells without a bar | empty, `NaN`, text: today's rendering. Footer row: text only (a total has another scale). Editing: the input replaces both |

Measured: 120 px column (content 96) = 16 + 8 + 70.6; "+13.500 €" 68.5 px, never cut. A longer amount widens the column.

**Head mechanism.** `lcTableHead` renders into `div.lc-table__head-extra` below the label. If any column has one: `th { vertical-align: top }` and the sort arrow stands on the label's line, not at half height. In a sortable head the 32 px arrow padding made the scale 16–20 px shorter than the band below, so the extra gets `margin-inline-end: -16px` (md), `-20px` (sm, compact), `-12px` (lg); with `align: 'end'` at the start side. Head height: md 62, compact 54, sm 51, lg 73. Sticky head: ground and z-index of §3.1 stay.

**Term band.** `block-size: max(16px, 1lh)`, plot 16 px high, `padding-inline: 6px` on band and scale (room for arrow tips and half markers).

| Part | Rule |
|---|---|
| Position | x = (day − first day) ÷ days shown. Start at the start, end at the end of its day; markers and today at noon |
| Base line, term | 1 px `--color-border`; bar 8 px, radius 1 |
| Runs on | arrow tip 6 px beyond the plot at that end. Wholly outside: only the tip on that side |
| Marker | 11 px shape in its tone, halo 1.5 px |
| Today | 2 × 16 px `--color-text-primary`, halo; markers lie above it |
| Marker label | not in the row: no room at 40 px. It is in the name, in the legend with `showLegend`, and *Variance Table* has the notice day as a text column |
| Scale | 16 px under the label; 12 px, weight 400, `--color-text-secondary`; ticks 1 px `--color-field-border`, year 16 px, others 6 px; label 3 px after its tick. January shows the year; up to 8 months: month names, else quarters |
| Scale labels | each label gets the smallest width step (120, 160, 240, 360 px, container query) from which it fits beside its neighbours, years first. 18 months: below 160 years only, 160–239 "Q4 2027 Q3 2028", from 240 all |
| Ticks without a label (*review r1, 2026-12-22: missing in the design*) | in each width step a tick whose own label isn't shown is not drawn where it falls into the box of a shown label, plus 2 px on each side. At 120–160 px the quarter ticks crossed "2027", at 200 px one touched its "7" |

*Review r1, confirmed:* without `diverging` the table scale starts at 0; "today" on the term scale is a short mark under the labels; `openEnd`/`openStart` don't add "runs on"; a last label more than 4 px outside is left out; `locale` unset = closest `lang`, else English.

Measured, ten rows, plot 188 px at 200 px content: zero line and today line at the same x in all rows (0 px); band and scale plots equal; labels 693–710, 725–753, 787–803, 850–880 (no overlap). Row heights with and without the drawings equal: md 46, **compact 38**, sm 35, lg 57. **The default density stays 46 px, as text-only rows are today**; the 40 px row of AC-84 is `compact`. In a 120 px column the content is 88 px; the minimum of 80 px fits.

**RTL.** Bars grow and time runs from the right: `scaleX(-1)` on the SVG under `:dir(rtl)`. Scale texts are flipped back around their own box, `translateX(3px) scaleX(-1)`, and need `direction: ltr`: without it the label stood on the wrong side of its tick (207–236 instead of 178–207).

### 12.7 Texts

| Key | EN default | DE |
|---|---|---|
| target bar | Actual / forecast / target / No data | Ist / Prognose / Ziel / Keine Daten |
| bar chart | target / no value / Value / Target | Plan / kein Wert / Ist / Plan |
| bar chart, generated name (review r3) | Bar chart / no data / Bar {n} | Balkendiagramm / keine Daten / Balken {n} |
| `labels.range` | Term {start} to {end} | Laufzeit {start} bis {end} |
| `labels.openEnd` / `openStart` | Term since {start}, no end date / Term until {end} | Laufzeit seit {start}, unbefristet / Laufzeit bis {end} |
| `labels.startsBefore` / `runsOn` | starts before the period shown / runs on past the period shown | beginnt vor dem gezeigten Zeitraum / läuft über den gezeigten Zeitraum hinaus |
| `labels.before` / `after` | before the period shown / after the period shown | vor dem gezeigten Zeitraum / nach dem gezeigten Zeitraum |
| `labels.marker` | {label} {date} | {label} {date} |
| `labels.today` | today {date}, {place} | heute {date}, {place} |
| `labels.todayBefore` / `todayWithin` / `todayAfter` | before the term / within the term / after the term | vor Beginn der Laufzeit / innerhalb der Laufzeit / nach Ende der Laufzeit |
| `labels.noTerm` | No term | Keine Laufzeit |
| `quarterLabel` | Q{n} | Q{n} |

Names: "Actual 60, forecast 104, target 100". "Term 1 Mar 2025 to 28 Feb 2027, starts before the period shown; Notice by 30 Nov 2026; today 17 Nov 2026, within the term". Without a term today has no place. All go into `internationalization.mdx` and `i18n-labels.spec.ts`.

### 12.8 States, theming, accessibility

| Topic | Rule |
|---|---|
| States | nothing is interactive: no hover, active, disabled or tab stop; loading = `lc-skeleton` by the page. Rail items keep all states of today at 36 px |
| Tone → token | primary `--color-primary-500` · secondary `--color-secondary-graphic` · success, warning, error, info `--color-on-<tone>-subtle` · neutral `--color-neutral-graphic`. **No new token** |
| Role | target bar and band `role="img"` with the name, drawing inside `aria-hidden`; `lc-term-scale` `aria-hidden`; table bar `aria-hidden`, the amount is read. JSDoc: never the only carrier of a number that matters, put it as text beside it |
| Forced colours | fills `Highlight`, tick, foot, zero line, today, markers `CanvasText`, halo `Canvas`, track outline 1 px `CanvasText`; `forced-color-adjust: none` on the drawings (bar-chart ticks checked with `CanvasText` and `Canvas`). The bars of the SVG bar chart keep their colour, as today |
| Reduced motion | no transition anywhere |
| Dates | `Intl.DateTimeFormat(locale, { timeZone: 'UTC', … })` on `dayNumber` |

Contrast, computed (WCAG, dark tints composited), on surface / surface-2 / hover (= track) / selected; all ≥ 3:1:

| Tone | Light | Dark |
|---|---|---|
| primary | 4.37 / 4.18 / 3.97 / 3.76 | 9.13 / 7.58 / 8.18 / 6.87 |
| secondary | 4.62 / 4.42 / 4.20 / 3.97 | 5.54 / 4.60 / 4.97 / 4.17 |
| success | 5.30 / 5.07 / 4.81 / 4.55 | 8.40 / 6.97 / 7.53 / 6.32 |
| warning | 6.03 / 5.77 / 5.48 / 5.18 | 7.65 / 6.35 / 6.86 / 5.76 |
| error | 12.59 / 12.05 / 11.44 / 10.82 | 8.69 / 7.21 / 7.79 / 6.54 |
| info | 10.16 / 9.72 / 9.23 / 8.73 | 10.64 / 8.83 / 9.54 / 8.01 |
| neutral | 4.83 / 4.63 / 4.39 / 4.16 | 6.71 / 5.56 / 6.01 / 5.05 |
| tick, today | 17.74 / 16.98 / 16.12 / 15.25 | 15.85 / 13.16 / 14.21 / 11.93 |
| scale text | 7.56 / 7.23 / 6.87 / 6.50 | 11.16 / 9.26 / 10.00 / 8.40 |
| zero line | 5.84 / 5.58 / 5.30 / 5.02 | 6.71 / 5.56 / 6.01 / 5.05 |

A tick directly on a tone is only 1.41–4.06 (light) and 1.49–2.86 (dark): the **halo is required**, the tick then borders on the surface. One spec in `theme-contrast.spec.ts` runs every tone × ground in both themes.

### 12.9 Stories, sample data, demo

New stories have no baseline. The existing stories of the five components are in `tmp/story-shots/090/baseline/` (sidenav 450 shots, bar chart 56, table 240, progress bar 32, gantt 16); nothing was re-shot.

| Story | ID | Shows |
|---|---|---|
| Item Size Sm | `navigation-sidenav--item-size-sm` | all row kinds and states, md beside sm, transparent, `theme="light"`, collapsed |
| Placeholder: Item Size Sm | the placeholder's title, `--item-size-sm` | same boxes as the rail |
| **Workspace Menu**, … Collapsed De | `layout-app-shell--workspace-menu`, `--workspace-menu-collapsed-de` | AC-64, AC-66: 14 items, 5 headings, collapse row, account button with `lc-menu position="top-left" [anchor]` |
| Default, Sizes, Tones, Cases, Inline, De, Rtl | `charts-target-bar--default`, `--sizes`, `--tones`, `--cases`, `--inline`, `--de`, `--rtl` | 160/320/720 px boxes; every case of §12.4 as a tile |
| Actuals And Plan, … De, … Horizontal, … Rows De, … Negative | `charts-bar-chart--actuals-and-plan`, `--actuals-and-plan-de`, `--actuals-and-plan-horizontal`, `--actuals-and-plan-rows-de`, `--actuals-and-plan-negative` | 12 months with value and target; De: legend, November `noValue`; both horizontal renderers; negative values and targets |
| **Variance Table**, … De | `data-display-table--variance-table`, `--variance-table-de` | sticky cost centre, budget, target bar, `bar` diverging with a tone function, band and head scale, notice day; ten rows, compact |
| Bar Column States, Bar Column Tree | `--bar-column-states`, `--bar-column-tree` | striped, selectable, current row, editable, pagination, footer, empty and `NaN` cells, a 120 px column; tree |
| Default, Cases, Widths, Legend, De, Rtl | `charts-term-band--default`, `--cases`, `--widths`, `--legend`, `--de`, `--rtl` | runs on, outside, open end, no term, four shapes; 120/200/360 px with scale |

**Sample data** (first into `sample-data.mdx`, DE and EN; reference date 17 Nov 2026, scale 1 Oct 2026 – 31 Mar 2028):

| Cost centre | Budget / forecast / variance € | Contract, term, notice by |
|---|---|---|
| 4711 Gartenpflege / Garden care | 84.000 / 86.400 / +2.400 | Maschinenwartung 01.03.2025–28.02.2027, 30.11.2026 |
| 4712 Planung / Planning | 62.000 / 62.000 / 0 | Softwarevertrag 01.01.2027–31.12.2027, 30.09.2027 |
| 4713 Bau / Construction | 128.000 / 141.500 / +13.500 | Gerüst-Mietvertrag 15.10.2026–14.04.2027, 14.01.2027 |
| 4714 Lager und Fuhrpark / Yard and vehicles | 46.500 / 41.200 / −5.300 | Fuhrpark-Leasing 01.07.2024–30.06.2028, 31.12.2027 |
| 4715 Gewächshaus / Greenhouse | 31.200 / 30.450 / −750 | Gewächshaus-Mietvertrag since 01.01.2020, no end, 31.12.2026 |
| 4716 Dachbegrünung / Green roofs | 72.000 / 80.100 / +8.100 | Substrat-Rahmenvertrag 01.04.2026–31.03.2028 |
| 4717 Bewässerungstechnik / Irrigation | 18.900 / 17.300 / −1.600 | Pumpenwartung 01.02.2025–31.08.2026 (before the scale) |
| 4718 Beleuchtung / Lighting | 24.600 / 25.950 / +1.350 | Leuchten-Mietvertrag 01.05.2028–30.04.2030 (after it) |
| 4719 Verwaltung / Administration | 54.000 / 43.800 / −10.200 | Büromietvertrag 01.08.2023–31.07.2027, 31.01.2027 |
| 4720 Ausbildung / Training | 12.000 / 11.100 / −900 | none |
| Total | 533.200 / 539.800 / +6.600 | |

**Demo** (EN, DE): shell `itemSize="sm"` with the slot of §8 · `/overview` target bar in the budget card and `target` in the bar chart, with legend · `/projects` a section "Cost centres" with bar column, band and head scale. Coverage: `row('charts-target-bar', 'Target Bar', 'lc-target-bar', 'overview')`, `row('charts-term-band', 'Term Band', 'lc-term-band', 'projects')`; a row for `lc-term-scale` only if the manifest lists it on its own.

### 12.10 Verification

| AC | How | Expected |
|---|---|---|
| 62, 89 | `--compare` of the five components at 360/1280 L/D, except §9.3; Jest | identical; no assertion changed |
| 63 | *Item Size Sm* at 1024/1280, and with `--touch`; at 360; drawer | 36 ± 0.5; 44; 44; 44 |
| 64 | *Workspace Menu* at 1440 × 900 (`--height=900`, no `--full`) | nav 708 = 708, last item 764, slot 839–900 |
| 65 | *Item Size Sm* L/D and `--forced-colors`, axe; 200 % text | ring complete, action ≥ 24, contrast as today, nothing cut |
| 66 | *Workspace Menu* and *Collapsed*: Tab walk, open menu; *Bottom Slot* stories | items → collapse → slot; menu in the window; × layer 44 |
| 67, 81 | manifest test, README, `src/index.ts` | listed |
| 68 | *Sizes*, *Cases*; spec on percents | table in §12.4 ± 0.5; no error |
| 69, 86, 87 | tone × ground spec; `--forced-colors` | ≥ 3:1, text ≥ 4.5:1; every part visible |
| 70, 85 | spec on names; axe | names of §12.7; 0; no `tabindex` |
| 71 | target-bar stories at 360/1024/1280 L/D, *Inline*, *Rtl*; probe | parts in the HTML; no `style=` |
| 72 | *Actuals And Plan* and its variants | 12 bars and 12 ticks; De: 11 bars and 12 ticks, November's tick alone; ± 0.5 px |
| 73 | `Range` rects at 360 and 1280, both orientations | no intersection; `scrollWidth` 360 |
| 74 | spec; *De* | names and legend of §12.7 |
| 75 | `--compare`; probe | identical; `lc-bar-chart__target` in the HTML |
| 76, 78 | *Variance Table*, *States*; spec | template wins; amount read once, not cut at 120 px |
| 77 | x of the zero line in ten rows; page change; RTL | ± 0.5; no rescale; mirrored |
| 79, 84 | row heights with and without the drawings, 200 % text | equal ± 0.5 (46 / 38 / 35 / 57); grows |
| 80 | sort both ways; *Variance Table* at 360 scrolled 300; *States*, *Tree* | order and `aria-sort`; nothing shows through |
| 82 | spec under `TZ=America/Los_Angeles` and `Pacific/Auckland`; *Widths* | same day; ± 1 px at 200 px |
| 83 | x of today and of the scale's ticks, sortable and plain head | ± 0.5; `th` name = label |
| 88, 90, 92 | stories, i18n spec, `neutral-content.spec`, changelog | present; green |
| 91 | probe, `demo:guard`, `--axe` at 360/1024/1280 L/D, 320 for scroll | markers `lc-sidenav--items-sm`, `lc-target-bar__tick`, `lc-bar-chart__target`, `lc-table__bar`, `lc-term-band__term`, `lc-term-scale__tick`; 0 |
| 93 | `.card__toggle`, `.lc-chat__input` at 360 / 1024 | 44 / 43 and 44 / 32; `lg` link unchanged (§3.10) |
