# Design 085: switch description, table current row, agent window, chat controls, statement import, backlog 084

- **Status:** ready
- **Spec:** [spec.md](spec.md) — AC-1 … AC-45. Measured on main `01111da` (3.60.1), Storybook rebuilt 2026-12-16. Owner: `lc-month-grid` stays in this request (log.md), nothing is cut.
- **Change note (review r1, 2026-12-16):** §3.6 month names, §3.7 state-line indent and retry icon follow the build (approved deviations); §9 AC-10/11 toast row corrected (the sign was wrong).
- **Change note (review r2, 2026-12-16):** §3.4 and §6 gain the `lc-markdown` table-wrapper tab stop (approved deviation, F-1 follow-up), right-aligned chat table cells on one line (N-5) and the task-list checkbox name (F-4, owner: fix in 3.61.0).
- **Change note (review r3, 2026-12-16):** §3.4, §8, §9 gain nested Markdown lists (F-5): the AC-16 story's indented item rendered as literal „- davon …“ text; the agent window shows model output, which nests lists routinely.
- **Change note (review r4, 2026-12-16):** §3.4 „Nested lists“ gains the task-item row rule the build added (a task `li` is a flex row; a nested list takes its own full-width row, measured in review r4). §8: *Stop Streaming DE* does not hold the indented answer (only *Message Footer DE* does; review r3 said otherwise).
- **Measured with:** `tmp/story-shots/085/design/` (`contrast.log`: token grid in both themes; `geo.log`, `aside.log`: shell, drawer, chat, upload, toolbar boxes).

## 1. Approach

All items extend existing components; one new component (`lc-month-grid`, patterns of `lc-state-strip`: state = shape + word, labels record, prerendered cells). Rules for the whole bundle:

| R | Rule |
|---|---|
| R-1 | **Default = 3.60.1.** Every new input is off by default; new CSS is appended after the pinned rules and only matches a new class or attribute. "DOM as 3.60.1" means the same elements, attributes and text; Angular's empty comment anchors of a new `@if` are allowed except in `lc-app-page`/`lc-app-shell` (innerHTML pinned in `app-shell.component.spec.ts`: there only classes, attribute bindings and `ng-content` without wrappers). |
| R-2 | Names the requesters fixed are used as given; the rest follow kit vocabulary (`…Labels` records, `{name}` placeholders, `actionSize`). |
| R-3 | Every built-in string is an input with an English default; German is shown in the stories (§7). |
| R-4 | Colours only from existing tokens; no new token is needed (§5). |

**Decisions the dispatcher asked for**

| Question | Decision | Why |
|---|---|---|
| Send size input (AC-21) | `actionSize: ChatActionSize = 'sm' \| 'touch' \| 'lg'`, default `'sm'` | `'sm'` = 32 px at every width (3.60.1); `'touch'` = 44 px below 1024 px, 32 from 1024 (the requester's rule); `'lg'` = 44 px at every width (docked aside on touch laptops). `size` would read as the size of the whole chat; `actionSize` is the kit's name for "size of the built-in actions" (`lc-next-step-card`). |
| ST-5 | `showRestrictions: boolean = true` | `false` hides the „Accepted:“ and „Max:“ lines (both variants) and drops them from the zone name; checks and the native `accept` stay. |
| ST-1 | `fileStates: FileUploadFileState[] = []` with `{ file: File; state; progress?; message? }` | The app holds the `File` objects it got from `filesSelected`; it addresses a row by **that `File` object** (identity), never by name. Rows are tracked by their `FileUploadFile` object (today `track f.name`), so equal names stay distinct and a row keeps its DOM and focus. |
| ST-3 / ST-7 | `showRejections: boolean = false`, `rejectionLabels: Partial<FileUploadRejectionLabels>`, `maxFiles: number = 0` (0 = no limit), `rejectEmptyFiles: boolean = false`, codes `'count'`, `'empty'` | Opt-in (spec A8). Check order per file: type → empty → size → count. |
| `lc-month-grid` | §3.6: auto columns 3 / 6 / 12 by container width; one Tab stop, arrows | Quarters per row on a phone, half-years, then the year in one row. |
| Footer on a streaming message | **Hidden until the message completes** (`streaming` false); never on status messages (`info`…`error`) | Actions on half an answer make no sense; status messages are live regions of their own, a footer inside would be announced with them (AC-15). |
| `inset=false` with paint (AC-18) | **The padding stays** when `background` is `surface`/`muted` or `border="around"`; `inset=false` then has no effect (JSDoc says so) | Controls never touch a painted edge; a bleed outwards would overflow the 16 px phone gutter (comfortable padding is 20 px). |
| Tooltip edge (AC-40) | Clamp after placement (§3.9) | The CDK adds `offsetX/Y` as a transform **after** its push (`_overlay-module-chunk.mjs` `_applyPosition`). Margins inside the pane would change fits and pushes at 100 %; a clamp only acts where the panel ends past the viewport. |
| Empty-state circle (AC-41) | `width`/`height` `48px` (was `3rem`) | Icons are px in the kit (`lc-icon` md 24 px). Identical at 100 %; ratio 48 : 24 at every text size. |

## 2. Public API

| Kind | Name | Type | Default | JSDoc (short) |
|---|---|---|---|---|
| const | `ICON_ARROW_UP` | `LcIconDefinition` | — | Tabler `arrow-up` outline: `M12 5l0 14`, `M18 11l-6 -6`, `M6 11l6 -6` (same grid/stroke as `ICON_ARROW_DOWN`); in `KIT_ICON_SET`/icon set list beside it. |
| input | `lc-switch` `describedBy` | `string` | `''` | Ids of elements that describe the switch (space-separated), read after `helpText`. For a reason that stands outside, e.g. below a list. |
| input | `lc-table` `currentRowKey` | `string \| number \| null \| undefined` | `undefined` | The row whose `idKey` value equals it (as text) is the current one: `aria-current="true"` and a 3 px bar at its start. Needs `idKey`. Doesn't page or scroll. |
| input | `lc-app-page` `asideFill` | `boolean` | `false` | The aside stays in view below the header at the viewport's height and scrolls on its own; its last child takes the free height (for `lc-chat`). From 1280 px. |
| CSS hook | `--lc-app-page-aside-top` | length | measured shell header height, else `0px` | Where the filled aside sticks (`asideFill`). Set it for prerendered pages with a fixed header. |
| slot | `lc-app-shell` `[shell-bottom-bar]` | — | — | A bar above `lc-bottom-nav` below 1024 px (a running task). The shell keeps the page's end clear of it and toasts above it. Hidden from 1024 px and in print. |
| CSS hook | `--lc-app-shell-bottom-bar-bg` / `-radius` | colour / length | `var(--color-surface)` / `var(--border-radius-md)` | Ground under the slot's content (a translucent dark alert tint must not show the page through). |
| input | `lc-chat` `stoppable` | `boolean` | `false` | While `isStreaming`, the send button becomes a stop button (`stopLabel`, `stopRequest`); Enter then sends nothing. |
| input | `lc-chat` `stopLabel` | `string` | `'Stop response'` | Name of the stop button. German: „Antwort stoppen“. |
| output | `lc-chat` `stopRequest` | `void` | — | The stop button was pressed. The app stops the stream and sets `isStreaming` false. |
| template | `lc-chat` `#messageFooter` | `TemplateRef<{ $implicit: ChatMessage }>` | — | Below each completed non-status message (after attachments and time): e.g. link buttons. Not announced with the message. |
| CSS hooks | `--lc-chat-content-h1-size` … `-h4-size`, `-heading-margin`, `-block-gap`, `-list-indent`, `-table-font-size`, `-table-cell-padding` | | `1.25rem`, `1.125rem`, `1rem`, `0.9375rem` (h4–h6), `8px 0 4px`, `6px`, `1.25em`, `var(--font-size-sm, 0.875rem)`, `0.5rem 0.75rem` | Read by `lc-markdown variant="chat"` (the chat's and a `#messageTemplate`'s markdown); set them on `lc-chat` or higher. Each fallback is today's literal. |
| input | `lc-chat` `actionSize` | `ChatActionSize` | `'sm'` | Size of send, attach and stop. |
| input | `lc-chat` `characterCountFrom` | `number` | `0.8` | Share of `maxLength` from which the counter shows; clamped to 0…1, 0 = always. Threshold `count ≥ round(maxLength × from, 6 decimals)`. |
| type | `ChatActionSize` | `'sm' \| 'touch' \| 'lg'` | — | |
| input | `lc-toolbar` `inset` | `boolean` | `true` | `false`: no inline padding, so the first control stands on the page's edge. Only with `background="transparent"` and a border other than `around`; on a painted toolbar the padding stays. |
| slot | `lc-drawer` `[drawer-header-end]` | — | — | Between heading and ×: a small action or a quiet figure. Needs `heading` (without it the slot isn't shown: the floating × has no header row). |
| input | `lc-file-upload` `fileStates` | `FileUploadFileState[]` | `[]` | Per-file state and progress, addressed by the `File` object. |
| input | `lc-file-upload` `stateLabels` | `Partial<FileUploadStateLabels>` | EN record | Words of the states. |
| input | `lc-file-upload` `fileCountLabel` / `failedCountLabel` | `string` | `'{done} of {total} done'` / `'{failed} failed'` | Count line above the list (with states). |
| input | `lc-file-upload` `retryFileAriaLabel` | `string` | `'Retry {name}'` | Retry button name (`{name}` = file name). |
| output | `lc-file-upload` `fileRetry` | `FileUploadFile` | — | Retry pressed on a failed row. |
| inputs | `lc-file-upload` `showRejections`, `rejectionLabels`, `maxFiles`, `rejectEmptyFiles`, `showRestrictions` | see §1 | `false`, EN record, `0`, `false`, `true` | |
| method | `lc-file-upload` `open()` | `void` | — | Opens the picker like the zone (`input.click()` in the same task, keeps user activation); nothing while `disabled`. Example: own button `(click)="upload.open()"`. |
| input | `lc-file-upload` `removeFileAriaLabel` | `string` | `'Remove file'` | 3.61: `{name}` is replaced by the file name; without it the name is appended as before. |
| types | `FileUploadState` `'waiting' \| 'uploading' \| 'reading' \| 'done' \| 'failed'`, `FileUploadFileState`, `FileUploadStateLabels`, `FileUploadRejectionLabels` (`Record<FileUploadRejectionCode, string>`), `FileUploadRejectionCode` + `'count' \| 'empty'` | | | |
| component | `lc-month-grid` | entry `@lifecorner/angular-ui-kit/month-grid` | | §3.6 |
| inputs | `year` (required `number`), `months` (`MonthGridMonth[]`, `[]`), `stateLabels` (`Partial<MonthGridStateLabels>`), `locale` (`''` = closest `lang`, else `en`), `ariaLabel` (`''` = the year), `legend` (`true`) | | | |
| output | `monthClick` | `MonthGridClick` `{ month: 1…12; year; state }` | — | |
| types | `MonthGridState` `'covered' \| 'missing' \| 'before' \| 'neutral'`, `MonthGridMonth` `{ state; label?: string }`, `MonthGridStateLabels` (covered, missing, before), `DEFAULT_MONTH_GRID_LABELS` | | | `label`: a short visible detail under the month („2 Auszüge“), also in the name. |
| inputs | `lc-next-step-card` `secondaryDisabled` / `secondaryDisabledReason` | `boolean` / `string` | `false` / `''` | As the primary pair (lc-button `disabledReason`; dev warning without a reason). |
| JSDoc | `primaryLabel`, `secondaryLabel`, `linkLabel` | | | „`[slot='actions']` replaces all built-in actions; `secondaryLabel` isn't rendered beside projected actions.“ |
| docs | `ListItem` | | | The manifest prints `busy`, `disabledReason`, `tooltip` (from `ItemRowState`). Fix in the extractor: interfaces that `extends` a kit interface print the inherited members (JSDoc included) after their own; `NavigationItem` gains the same three, nothing else changes. `busyLabel` JSDoc names `ListItem.busy`. |
| package | `ng-package.json` assets | | | `{ "glob": "**/*", "input": "src/styles", "output": "src/styles", "ignore": ["**/*.spec.ts"] }` instead of `src/styles/**/*` (462 → 451 files). |

Default rendering unchanged: R-1; AC-43 compares 828 baseline shots (§9).

## 3. Anatomy and layout

### 3.1 Table current row (AC-4…7)

`tr[aria-current='true'] > :first-child { box-shadow: inset 3px 0 0 var(--color-primary-600) }`; `:dir(rtl)` → `inset -3px 0 0` (physical right). The first cell is the select cell when `selectable`. No layout property changes: column x ±0. Forced colours (box-shadow is dropped there): `border-inline-start: 3px solid Highlight` on that cell. Appended after the pinned rules; `aria-current` bound with `null` when not current.

### 3.2 App page `asideFill` (AC-8, 9) — from 1280 px

```
1280 × 900, header 64 (measured), aside 360 (pad 24 40 40)
scrollY 0                         scrollY 1000
┌ header 64 ───────────────────┐  ┌──────────────── main ─┬ (64 px of the column, empty)
├ nav ┬ main ──────┬ aside ────┤  │                       ├ aside ───────┤ top 64
│     │            │ h2 Fragen │  │                       │ h2 Fragen    │
│     │            │ lc-chat   │  │                       │ lc-chat      │
│     │            │ [input]   │  │                       │ [input]      │
└─────┴────────────┴───────────┘  └───────────────────────┴──────────────┘ bottom 900
```

`.lc-app-page--aside-fill .lc-app-page__aside { position: sticky; top: var(--_top); align-self: start; block-size: calc(100dvh - var(--_top)); overflow-y: auto; overscroll-behavior: contain; display: flex; flex-direction: column }`, `--_top: var(--lc-app-page-aside-top, var(--_lc-app-shell-header, 0px))`. The shell writes `--_lc-app-shell-header` (the header slot's border box, already observed for `insets.top`) on its root. The aside's last child: `flex: 1 1 auto; min-block-size: 0` (projected, so `::ng-deep` under `:host`). Tint and hairline stay on the aside (now over its own height). Rings: 24/40 px padding > 4 px ring. Below 1280 px: hidden as today. Prerender: `--_top` = 0 until the shell measured (input then 64 px below the fold at scrollY 0); a fixed header sets the hook.

### 3.3 Shell bottom bar (AC-10, 11) — below 1024 px

```
360 × 900, floating nav 16/810/328×74 (measured)
│ page … last line            │  page padding-bottom = clearance + B + 8
│                             │
│ ┌ [shell-bottom-bar] B ─────┐ │  fixed, inset-inline max(16px, safe), bottom 98
│ │ lc-alert + 2 actions      │ │
│ └───────────────────────────┘ │  gap 8
│ ┌ lc-bottom-nav 74 ─────────┐ │  bottom 16
```

`<ng-content select="[shell-bottom-bar]" />` goes **inside** the existing `#barSlot` div, before the nav slot (no new wrapper). Projected element: `position: fixed; z-index: var(--lc-bottom-nav-z, 900); inset-inline: max(16px, env(safe-area-inset-left/right)); bottom: var(--_lc-app-shell-bottom-bar-bottom, calc(var(--_lc-app-shell-bar, 72px) + 24px + env(safe-area-inset-bottom, 0px)))`, ground and radius from the hooks, `box-shadow: var(--elevation-1)`. JS (same observers): nav = `.lc-bottom-nav` or the first child that isn't `[shell-bottom-bar]`; `--_lc-app-shell-bottom-bar-bottom` = nav top from the viewport bottom + 8 (no nav: 16 + safe); slot height B → clearance `+ B + 8` (no nav: `B + 40 + safe`) in a rule that only applies while the slot is filled; the hook still wins; `insets.bottom` = slot top from the viewport bottom. Hidden ≥ 1024 px and in print.

### 3.4 Chat (AC-12…16, 21…23)

```
360, composer actions row 284 (measured), actionSize="touch"
[📎 44] 8 [3.612 von 4.000 Zeichen ≈143] 8 [➤/■ 44]   = 247 ≤ 284
```

- Stop: the **same** `<button class="lc-chat__send-btn">` in stop mode (`stoppable && isStreaming`): class `lc-chat__send-btn--stop`, `aria-label` = `stopLabel`, enabled unless `disabled`; the svg is hidden, `::after` draws a 12 × 12 px square, radius 2 px, `currentColor` (forced colours: `forced-color-adjust: none; background: ButtonText`). One element, so focus stays on it.
- Focus: when Send by button empties the field (button about to be disabled) or stop mode ends while the button has focus and the button would be disabled, focus moves to the field first (no frame on `<body>`). Also without `stoppable` (a 3.60.1 focus loss; changelog *Fixed*).
- Sizes: private `--_lc-chat-action: 2rem` (`sm`), `max(2rem, 44px)` (`touch` below 1024, `lg` always); width/height read it; the `::before` hit area becomes `inset: min(0px, calc((var(--_lc-chat-action) - 2.75rem) / 2))`.
- Footer: rendered after the bubble's attachments/time inside `.lc-chat__bubble`, as `<div class="lc-chat__message-footer">` (flex, wrap, gap 8 px, margin-top 8 px; `:empty` → `display: none`) only for `!msg.streaming && !isSemanticStatus(msg.status)`; the typing row has none.
- Counter: `{n}`/`{max}` through `Intl.NumberFormat(locale)` (try/catch → `String(n)`); live stage at `characterCountFrom`.
- Tables in a message (r2): `.lc-markdown__table-wrap { word-break: normal }` (the bubble's `break-word` squeezed the cells); `.lc-markdown--chat .lc-markdown__cell--right { white-space: nowrap }` (N-5: „1,20 Mio. €“ on one line; 360: table 454 in a 276 wrap, 147 px high instead of 265). A wrapper that scrolls gets `tabindex="0"` and the inset ring `2px solid var(--color-primary-500)`, offset −2 px (4.37 / 9.13 on the chat ground, 4.18 / 7.58 on the head row); one that fits has no `tabindex` (DOM as before). Observe the wrapper **and** its table (N-6).
- Nested lists (r3, F-5, `lc-markdown`, every variant): a list line (`[-*]` or `\d+\.` marker, as today) indented ≥ 2 spaces deeper than the previous item's marker (a tab = 4) opens a list **inside** that `<li>`, after its text: `<li>Externe Beratung: +61.000 €<ul><li>davon Rechenzentrum 2027: 48.000 €</li></ul></li>`; same indent = sibling; less = close back to that level; its type follows its own marker (ul/ol). Task markers keep F-4 at any depth (ids count on). Indented lines not under a list item, and markdown without indented list lines, render byte-identical to now. CSS: `li > ul, li > ol { margin: 0.25em 0 0 }` (default variant), `margin: 0` in `--chat`; indent = the level's existing `padding-left` (default 1.5em = 24 px at 16 px; chat `--lc-chat-content-list-indent`, 1.25em = 17.5 px at 14 px); markers `ul ul { list-style: circle }`, `ul ul ul { list-style: square }`. Announcer: unchanged (`chat-plain-text` already drops indented bullets). Task rows (r4): a task `li` is a flex row (checkbox, label), so `.lc-markdown__task-item:has(> ul, > ol)` wraps (`row-gap: 0`), its label takes `flex: 1 1 0; min-width: 0` and the nested list `flex: 0 0 100%` (border-box) below them: the nested checkbox starts under the parent label (64 vs 64.8 px). Task items without a nested list keep their rule. Without `:has()` (Firefox < 121, Safari < 15.4) the nested list sits beside the label: accepted, the kit already relies on `:has()` (card, tabs, alert, drawer).

### 3.5 Toolbar and drawer (AC-17…20)

- Toolbar: class `lc-toolbar--flush` only when `!inset && background === 'transparent' && border !== 'around'`: `padding-inline: 0`. Block padding and gaps unchanged; at `cosy` the control moves 14 px to the container's edge.
- Drawer header with the slot (`.lc-drawer__header:has(> [drawer-header-end])`): `position: relative; flex-wrap: wrap; align-items: baseline; column-gap: 12px; row-gap: 8px; padding-inline-end: calc(1.25rem + 2rem + 12px)`; heading `flex: 1 1 auto; padding-block: 0.25rem` (24 px line in a 32 px band); slot element `display: flex; flex-wrap: wrap; align-items: baseline; gap: 12px; min-width: 0`; × `position: absolute; inset-block-start: 1rem; inset-inline-end: 1.25rem` (its −6 px margins keep the 44 box on the old 32 px slot). One line: slot at the end on the heading's baseline; too narrow: the slot wraps to its own line at the start, × stays top end.

```
360 drawer (header 359, heading 275 measured)
┌──────────────────────────────────────────┐
│ Fragen                              [×]  │  line 1
│ Frühere Gespräche · 1.240 Tokens         │  line 2 (wrapped)
└──────────────────────────────────────────┘
```

### 3.6 `lc-month-grid` (AC-28…30)

```
360: container 328, 3 columns × 104, gap 8          ≥ 960 px container: 12 columns (1024 story: 75 px each)
┌────────┐┌────────┐┌────────┐
│  Jan.  ││  Feb.  ││  März  │  month 14 px/600, line 1.25
│   ●    ││   ◯    ││   ●    │  mark 10 px, gap 4; optional label 12 px below
└────────┘└╌╌╌╌╌╌╌╌┘└────────┘  missing: dashed border
… Apr.–Juni, Juli–Sept., Okt.–Dez.
● vorhanden  ◯ fehlt  – vor dem ersten Auszug    legend 12 px, gap 16, wraps
```

DOM: `<div role="group" [aria-label]>` › `<ol class="lc-month-grid__list">` › 12 × `<li>` › `<button type="button">` with `<span class="__month">Jan.</span><span class="sr-only"> 2026, fehlt</span><span class="__mark" aria-hidden="true"></span>[<span class="__label"><span class="sr-only">, </span>2 Auszüge</span>]`, then the legend `<ul class="__legend">`. Host `display: block; container-type: inline-size`; columns `repeat(3, 1fr)`, `@container (min-width: 30rem)` 6, `(min-width: 60rem)` 12 (rem: at 200 % text the phone keeps 3). Cell: `min-block-size: 44px; padding: 6px 4px; border: 1px solid var(--color-border); border-radius: var(--border-radius-md); background: var(--color-surface)`; text centred, label `overflow-wrap: break-word; hyphens: auto`. Names short: the month part of `formatToParts` with `{ day: 'numeric', month: 'short' }` (format form: „März“, „Sept.“; the stand-alone form would give „Mär“, „Sep“) [r1], so the visible text is in the name (2.5.3).

| State | Mark (10 px) | Cell | Name |
|---|---|---|---|
| covered | filled circle, `--color-text-success` | as base | „März 2026, vorhanden“ |
| missing | ring, 2 px `--color-text-warning` | border `1px dashed var(--color-field-border)` | „Feb. 2026, fehlt“ |
| before | dash 10 × 2, `--color-field-border`; month `--color-text-secondary` | as base | „Jan. 2026, vor dem ersten Auszug“ |
| neutral (unset, short array, `'neutral'`) | none (space kept) | month `--color-text-secondary` | „Dez. 2026“ |

### 3.7 File upload (AC-24…27, 31…36)

```
360, list 328, row pad 8/12 (row 42 measured), with fileStates
3 von 5 fertig, 1 fehlgeschlagen                 13 px, text-secondary
[████████████████░░░░░░░░] overall, md 8 px, name = that line
┌────────────────────────────────────────────┐
│ ▢ kontoauszug-03.pdf   1,2 MB          (×) │  line 1 as 3.60.1
│   Wird hochgeladen · 45 %                  │  state line 12 px, starts under the name
│   [██████░░░░░░] sm 4 px, name = file name │  only while progress is set and state uploading/reading
├────────────────────────────────────────────┤
│ ▢ kontoauszug-02.pdf   1,1 MB     (↻) (×)  │  retry: 20 px circle like ×, 44 px hit, pitch 44 (gap 24)
│   ⚠ Fehlgeschlagen: Datei beschädigt       │  icon xs 16 + word 600, `message` after „: “
└────────────────────────────────────────────┘
```

Row `flex-wrap: wrap` only with states; state line and bar `flex-basis: 100%; padding-inline-start: calc(24px + 0.5rem)` (file icon 24 + row gap; under the name at 100 and 200 %) [r1]. Done: `circle-check` icon, failed: `alert-circle`, retry: `arrow-path` (kit-inline icons; `refresh` is not inline) [r1]. Rejections (`showRejections`): a `<ul class="file-upload__rejections" aria-live="polite">` directly under the zone (outside the `role="button"`, else it joins the zone's name), present while the input is on; one `<li>`: `alert-circle` 16 + „bericht.exe: Dieser Dateityp wird nicht akzeptiert.“ 13 px `--color-text-error`; replaced on the next selection.

### 3.8 Next-step card (AC-37, 38)

Default branch: `secondaryLabel` button before the primary for `inline`, after it for `stacked` (two `@if`s; equal branch already primary first). Secondary gets `[disabled]`/`[disabledReason]`.

### 3.9 Tooltip clamp (AC-40) and empty state (AC-41)

After every placement (open, flip, reposition) the directive reads the panel's rect; if it ends past the viewport on a side, it adds `translate` of that overflow (rounded up to 0.5 px) on top of the CDK's transform, never past the opposite edge. When it fits, the pane's style is exactly the CDK's. Empty state: `&__icon--primary { width: 48px; height: 48px }`.

## 4. States

| Component | hover | focus-visible | disabled / busy | empty / error | overflow |
|---|---|---|---|---|---|
| table row | hover fill under the bar | row ring as today, bar stays | — | unknown key: nothing | 360 scroll: bar moves with the first cell |
| chat stop | `--color-primary-fill-hover` | kit ring | `disabled` input only | — | German counter row §3.4 |
| month cell | `--color-surface-hover`, border `--color-field-border` | 2 px `--color-primary-500`, offset 2 | — | neutral cells | 200 %: 3 columns, label wraps |
| upload row | retry like × hover (primary tint `--color-surface-selected`) | 2 px primary-500 | `disabled`: retry/remove disabled | failed + message | name ellipsis as today; message wraps |
| drawer slot | — | slot controls' own | — | empty: as 3.60.1 | wraps below heading |
| bottom bar | — | content's own | — | empty: as 3.60.1 | 200 %: B grows, clearance follows |

Reduced motion: progress bars as `lc-progress-bar` (no new animation); no new transitions.

## 5. Theming (computed, `contrast.log`)

| Element | Light | Dark | Contrast min (light / dark) |
|---|---|---|---|
| table bar | primary-600 `#1a6a79` | → primary-300 `#a3d5df` | plain 6.21 / 10.81, striped 5.94 / 8.97, hover 5.64 / 9.66, selected 5.34 / 8.14 (3:1) |
| month covered dot | text-success | text-success | 5.30 / 8.40 surface, 4.81 / 7.51 hover |
| month missing ring / dashed border | text-warning / field-border | same | 6.03 / 7.65; border 4.83 / 6.71 (hover 4.39 / 5.99) |
| month before dash | field-border | same | 4.83 / 6.71 |
| month text | text-primary / text-secondary | same | 17.74 / 15.85; secondary 7.56 / 11.16 (hover 6.87 / 9.97) |
| focus rings | primary-500 | → primary-400 | 4.37 / 9.13 surface, 3.97 / 8.16 hover |
| upload state words | text-secondary; done text-success; failed / rejection text-error | same | 7.56 / 11.16; 5.30 / 8.40; 12.59 / 8.69 |
| stop square | on-primary on primary-fill | same | as send (unchanged pair) |

Forced colours: table bar `Highlight`; month dot/dash `forced-color-adjust: none; background: CanvasText`, ring/border `CanvasText`/`ButtonText`, ring `Highlight`; stop square `ButtonText`; state icons inherit `CanvasText`. No new token.

## 6. Accessibility

- Switch: `aria-describedby` = `[helpTextId, describedBy.trim()]` joined, `null` when both empty.
- Table: `aria-current="true"` on `<tr>` (role row in tree mode) — not selection.
- Chat: stop is a native button (Enter/Space); Enter in the field while stop shows: `preventDefault`, nothing sent, text kept. Footer outside the announcer (announcement unchanged).
- Shell bar / drawer slot: DOM order = focus order (slot before ×; bar before nav).
- Upload: one polite region `.file-upload__status` (always present with `fileStates`), text „kontoauszug-03.pdf: Fertig“, several changes in one tick joined by „. “; never progress. `aria-busy` on the `<ul>` while uploading/reading. Retry/remove names from templates; focus never moved by state changes; after remove the focus goes to the next row's remove button, else the zone (as 3.60.1 if it does so; otherwise unchanged).
- Month grid: one Tab stop (roving `tabindex`, January first, then the last focused); ←/→ previous/next month (mirrored in RTL), ↑/↓ ± the rendered column count (from `grid-template-columns`), Home/End January/December, no wrap past the ends; Enter/Space = native click → `monthClick`. All 12 cells and tabindex in prerendered HTML.
- Markdown (r2): a scrolling table wrapper is a tab stop (WCAG 2.1.1; generic, no role or name: its content is the table). Task-list checkbox (F-4, WCAG 4.1.2): `role="checkbox"` + `aria-checked` + `aria-disabled="true"` as before, plus `aria-labelledby` = the id of its `.lc-markdown__task-label` (ids unique per instance and per render, in both `sanitize` paths, like the heading ids); name = the item's text, e.g. „Write documentation“; no visual change.
- Targets: chat 44 px (`touch`/`lg`), retry/remove 44 hit, month cells ≥ 44 × 44, drawer × as today.

## 7. Texts

| Input | EN | DE |
|---|---|---|
| `lc-chat` `stopLabel` | Stop response | Antwort stoppen |
| `lc-chat` `characterCountLabel` (existing) | {n} of {max} characters | {n} von {max} Zeichen → „3.612 von 4.000 Zeichen“ |
| `lc-file-upload` `stateLabels` | Waiting · Uploading · Reading · Done · Failed | Wartet · Wird hochgeladen · Wird gelesen · Fertig · Fehlgeschlagen |
| `fileCountLabel` / `failedCountLabel` | {done} of {total} done / {failed} failed | {done} von {total} fertig / {failed} fehlgeschlagen |
| `retryFileAriaLabel` | Retry {name} | {name} erneut hochladen |
| `removeFileAriaLabel` | Remove file (+ name) | {name} entfernen |
| `rejectionLabels` | type: This file type is not accepted. · size: This file is too large. · empty: This file is empty. · count: Too many files (at most {max}). | Dieser Dateityp wird nicht akzeptiert. · Diese Datei ist zu groß. · Diese Datei ist leer. · Zu viele Dateien (höchstens {max}). |
| `lc-month-grid` `stateLabels` | covered · missing · not tracked yet | vorhanden · fehlt · vor dem ersten Auszug |
| drawer slot (story) | — | Frühere Gespräche · 1.240 Tokens |
| switch reason (story) | — | Mindestens eine Quelle muss eingeschaltet bleiben. |

## 8. Stories (German unless noted)

| Story | Expected ID | Shows |
|---|---|---|
| Icon constants (changed) | `components-icon--icon-constants` | `arrow-up` listed (AC-1) |
| Described By Reason DE | `form-switch--described-by-reason-de` | locked switch in a list, reason below (AC-3) |
| Current Row DE | `data-display-table--current-row-de` | suppliers, `idKey="key"`, `currentRowKey="100620"`, striped + hoverable + selectable; control to move it (AC-4…7) |
| Current Row RTL Tree | `data-display-table--current-row-rtl-tree` | `dir="rtl"`, tree rows, `size="sm"` (AC-5) |
| Aside Fill With Chat DE | `layout-app-shell--aside-fill-with-chat-de` | 2,000 px page, h2 + `lc-chat` in the aside (AC-8, 9) |
| Bottom Bar DE / Bottom Bar Without Nav DE | `layout-app-shell--bottom-bar-de`, `layout-app-shell--bottom-bar-without-nav-de` | lc-alert + „Anzeigen“/„Abbrechen“, toast button (AC-10, 11) |
| Stop Streaming DE | `components-chat--stop-streaming-de` | `stoppable`, toggling stream (AC-12, 13) |
| Message Footer DE | `components-chat--message-footer-de` | h2/h3, lists, 4-column table, footer „Herkunft“ „Details“, one streaming message (AC-14…16) |
| Nested Lists (EN, r3) | `components-markdown--nested-lists` | ul › ul › ul, ol › ul, ul › ol, task items nested under a task, back-out to level 1 (F-5) |
| Action Size Touch DE | `components-chat--action-size-touch-de` | `touch`, attach + counter (3,612 / 4,000) + send (AC-21) |
| Character Count From DE | `components-chat--character-count-from-de` | `characterCountFrom=0.9`, `maxLength=4000`, prefilled 3,600 (AC-22, 23) |
| Flush With Page Title | `layout-toolbar--flush-with-page-title` | title + toolbar `inset=false` + cards, LTR and RTL block (AC-17) |
| Flush On Paint | `layout-toolbar--flush-on-paint` | `inset=false` with `muted` and `around`: padding stays (AC-18) |
| Header End DE | `feedback-drawer--header-end-de` | link button + figure; a second drawer without heading (AC-19, 20) |
| File States DE / File States (EN) | `form-file-upload--file-states-de`, `form-file-upload--file-states` | 5 files, all states, two equal names, buttons to change states (AC-24…27, 36) |
| Rejections DE | `form-file-upload--rejections-de` | `showRejections`, `maxFiles=3`, `rejectEmptyFiles` (AC-31, 32) |
| Own Open Button DE | `form-file-upload--own-open-button-de` | `open()` from an lc-button, `showRestrictions=false` with the hint stating them (AC-33, 35) |
| Month Grid: Default (EN), German, Short Months, Keyboard | `data-display-month-grid--default`, `--german`, `--short-months`, `--keyboard` | all states + label; 5 entries → neutral; focus on Feb. (AC-28…30) |
| Secondary Disabled DE | `feedback-next-step-card--secondary-disabled-de` | inline + stacked, reason (AC-38, 39) |
| Stacked Built-in Actions DE | `feedback-next-step-card--stacked-built-in-actions-de` | built-in primary + secondary, `stacked`, `actionSize="lg"`, 360 px; inline beside it unchanged (AC-37) |

## 9. Verification

| AC | How | Expected |
|---|---|---|
| 1 | `icons.spec`, `kit-icons.spec`, story | constant exported, sync render sm–xl, no warn |
| 2 | unit | `aria-describedby` = help id then ids; unset → as 3.60.1; updates |
| 3 | story 360, `--axe` + `axe.commons` description | description contains the reason; 0 violations |
| 4, 5 | unit; `current-row-de` / `-rtl-tree` 360/1280 L/D `--measure` | bar 3 px at x of row start (RTL right); cell lefts equal with/without key ±0.5; contrast ≥ 5.34 L / 8.14 D; FC run: `Highlight` border |
| 6, 7 | unit (row element identity, focus, sort/filter/page) | mark follows; no throw; default story hashes equal |
| 8, 9 | `aside-fill-with-chat-de` 1280/1440, scrollY 0 and 1000 | aside top 64 / 64, bottom 900 ±1, chat input inside viewport; aside `scrollHeight > clientHeight` scrolls; `<html>` overflow unchanged; 1024: `display:none` |
| 10, 11 | `bottom-bar-de` 360/768, 100/200 %, `app-shell.toast-offsets.spec` | slot bottom = nav top − 8; scrolled to end: last content bottom ≤ slot top; toast bottom ≤ slot top − 16 (as above the nav) [r1]; 1024 hidden; targets ≥ 44 |
| 12, 13, 15 | unit; story axe | §3.4 behaviour; `activeElement` never `body`; footer text absent from announcer |
| 14 | unit | DOM elements as 3.60.1 without template; order text → footer → next message |
| 16 | `message-footer-de` 360 L/D | doc `scrollWidth` 360; table wrap scrolls; computed h2 18 px, h3 16 px as before |
| F-5 (r3) | unit (DOM: 2/4-space and tab indent, ol in ul, back-out, nested task name, no-indent HTML unchanged); `message-footer-de` 360; `markdown--nested-lists` 360/1280 L/D `--axe`; `--compare` markdown vs `r3-md`, chat vs `r3-chat` | „davon …“ is an `li` in the „Externe Beratung“ `li`, text x 90 (parent 72.5 + 17.5), no „- “ text; markdown story nested text x = parent + 24; axe 0 (`list`, `listitem`); the 9 markdown stories identical; chat: only stories with the indented line differ |
| 17, 18 | `flush-with-page-title` 360/1280/1440, `cosy`+`comfortable`, 200 % | first control x = title x = card x ±0.5, LTR/RTL; padding-block unchanged; flush-on-paint padding 14 |
| 19, 20 | `header-end-de` 360 | baseline Δ ≤ 1 px on one line (wide drawer), wrapped at 360, × at right, `scrollWidth` = width; axe 0 |
| 21 | `action-size-touch-de` 360 / 1280 | 44 × 44 at 360, 32 × 32 at 1280; row no overflow |
| 22, 23 | unit | 3,599 hidden / 3,600 shown; announce once each; „3.612 von 4.000 Zeichen“, „3,612 of 4,000 characters“, invalid locale plain |
| 24…27, 31…36 | unit; stories 360/1280 L/D, axe | §3.7; identity tracking; live text once per change; `open()` sync `click()`; names |
| 28…30 | unit, prerender, story `--measure` 360 (100/200 %)/1024/1280, FC run | 12 buttons ≥ 44 × 44; `scrollWidth` ≤ width; columns 3/12/12; contrasts §5; names contain visible text |
| 34 | `npm run test:tools`, grep manifest | three members printed for `ListItem` (+ `NavigationItem`) |
| 37…39 | unit DOM order; stories | primary first in stacked; equal width 44+ with `lg` |
| 40 | `--measure` `on-icons` 360 at 100/200 %; `--compare` tooltip stories | panel right ≤ 360; 10 stories hash-identical at 100 % |
| 41 | `primary-tone` 100/150/200 % measure, `--compare` | circle 48 at all sizes, icon 24; 100 % identical |
| 42 | `npm pack --dry-run` | 451 files, no `.spec.ts`; exports resolve |
| 43 | `story-shots --compare=tmp/story-shots/085/baseline` (360/1280 L/D, 197 stories + 10 markdown/page-layout = 828 shots) | all identical: no existing story combines `stacked` with built-in actions (`stacked-actions` projects them), and the only counter story counts 420 of 500; outliers known from memory (chat `new Date()` stories, table ≥ 1024 random) are checked by pixel location |
| 44, 45 | test:tools, compat check, review | JSDoc `@default`, argTypes, FC and reduced-motion runs |

**Baselines:** `tmp/story-shots/085/baseline/` (828 shots: switch, table, app-shell, chat, toolbar, drawer, file-upload, next-step-card, list, empty-state, tooltip; plus markdown and `layout-pagelayout--chat-full-height`), main `01111da`.
