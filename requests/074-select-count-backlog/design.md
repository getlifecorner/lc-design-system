# Design 074: lc-select count label and all backlog rows

- **Status:** ready
- **Spec:** [spec.md](spec.md), AC-1 to AC-28. Version 3.53.0 (minor). Prototypes and measurements are in `tmp/story-shots/074/design/` (`m1`, `p9`, `menu-anywhere`, `m2`, `c1`, `tip`, `g1`). The baseline is `tmp/story-shots/074/baseline` (3.52.0, 360/1280, light/dark, `--full`, 1464 shots).

## 1. Approach

All of it extends existing components. Nothing new, no new runtime dependency, no API break.

| Item | Approach and pattern followed |
|---|---|
| 073-F1 select | One text input with a placeholder, like `minutesAgoLabel` and `digitAriaLabel`. The kit's count placeholder is `{n}`, so it is `{n}`, not the spec's `{count}`. |
| 073-n3 / item 7 combobox | `required` and `requiredIndicator` copied from `lc-select` 3.52 (same `*` span, token and spacing). Only `aria-required`, no native `required`. |
| 073-n2 number-input | CSS only: the label takes the select/combobox ink, and a labelled control drops its baseline gap (prototype `m1`). |
| 073-n1 stat-trend | CSS only, RTL only: `unicode-bidi: plaintext` on the pill. Prototype `c1` V3: the sign comes first and the geometry matches LTR (row 31.4, host 90.4). |
| 072-n1 / n3 menu | The JSDoc sentence (AC-4), and `overflow-wrap: anywhere` on `.lc-menu__item-label`. Prototype `menu-anywhere`: 88/88 menu shots identical. |
| 072-n2 sidenav | `margin: 0` on the CDK focus-trap anchors in RTL. Prototype `p9`: every sidenav story at 360/1024/1280 goes from 361/1281 to 360/1280. |
| 072-n4 / n5 | Story text only (sidenav status line); story padding only (tooltip `72px 64px`, prototype `m2`: panel top 126 > button bottom 118). |
| item 4 r1 rail tip | The label moves into the **top layer**: a `popover="manual"` span placed beside the item, which no scroller, transform or z-index can clip. The pinned `::after` rules stay as the no-JS fallback. Every collapsed rail uses the tip, standalone too, with the same look and geometry (an internal fix with no input). Prototype `tip`: gap 8, dy 0, height 28, the same colours as the `::after`, and `:popover-open` in the 56 px app-shell column. |
| item 4 r2 header | A boolean `logoDecorative`, used only while a title is shown. |
| item 5 chat | `maxLength` with a counter and a quiet live region, `sendDisabled` with a reason text, and a public `focusInput()`. The defaults keep the look (ADR-0009). |
| item 6 modal, confirm | Modal `initialFocus` (element or selector), resolved like `returnFocusTo`. The confirm dialog maps `'cancel'`/`'confirm'` onto it. |
| item 3 / r5 dl | `values` lines on a `total` item, and `statusTone` built on the 3.46 icon row (dot instead of icon). Both branches are nested in the first `@if`, so plain items keep their DOM including the comment anchors. |
| r1 money | `precision: 'whole'` rounds on the exact minor-unit integer (half away from zero), never through a float. |
| r6 progress | A new graphic token `--color-neutral-graphic`. A new union instead of widening `ProgressBarColor`, which would break `Record<…>` maps (pitfall 063). |
| r2 / r3 / r4 looks | Opt-ins only (ADR-0047 does not bind the kit): `headStyle`, `--lc-card-subtitle-size` and `legendAlign`. All three defaults stay as today. |
| 073-n4 | No kit `&ngsp;` (it would add a text node to every default header). The JSDoc already says it. The row closes with this note in the changelog. |

## 2. Public API

| Kind | Name | Type | Default | Description (JSDoc) |
|---|---|---|---|---|
| input | select `selectedCountLabel` | `string` | `'{n} selected'` | Text of a `multiple` trigger with 2 or more values, with `{n}` replaced by their number (3.53, 073-F1). German: „{n} ausgewählt“. One value shows its label and none the placeholder, as before. |
| input | combobox `required` | `boolean` | `false` | Whether a value is required (3.53): sets `aria-required="true"` on the input and, with `label` and `requiredIndicator`, a `*` after the label. No native `required`, because the field holds the query, not the value. |
| input | combobox `requiredIndicator` | `boolean` | `true` | Same wording as lc-select. |
| JSDoc | menu `position` | — | — | Append: "At 360 px a side position needs 16 px of room beside the anchor (the two 8 px viewport margins); with less, the panel is pushed to a gap of about 0 and may cover a centred anchor." |
| input | modal `initialFocus` | `HTMLElement \| string \| null` | `null` | Element that gets the focus when the dialog opens (3.53), instead of the first focusable one: an element inside the dialog, or a CSS selector matched inside it. A custom-element host (`lc-button`) hands it to its first focusable descendant. Ignored when nothing matches or it can't take focus. `null`: as before. |
| input | confirm `initialFocus` | `ConfirmDialogInitialFocus` | `'first'` | Where the focus starts at open: `first` = the first focusable element (the ×, as before), `cancel` = the cancel button, `confirm` = the confirm button (`first` while it is disabled, as with `requireText`). |
| type | `ConfirmDialogInitialFocus` | `'first' \| 'cancel' \| 'confirm'` | — | Also `ConfirmOptions.initialFocus?`. |
| input | chat `maxLength` | `number \| null` | `null` | Maximum characters of a message (3.53). The field takes no more (a paste is cut at the limit), and a counter shows from 80 % (`characterCountLabel`). `null`: no limit and no counter. |
| input | chat `characterCountLabel` | `string` | `'{n} of {max} characters'` | Counter text: `{n}` = the typed characters, `{max}` = `maxLength`. German: „{n} von {max} Zeichen“. |
| input | chat `sendDisabled` | `boolean` | `false` | Blocks sending while the field stays editable (e.g. while an answer is written): the send button is disabled, Enter sends nothing, and `sendDisabledLabel` tells assistive tech why. Turning it off sends nothing. `disabled` still locks everything. |
| input | chat `sendDisabledLabel` | `string` | `'Sending is not possible right now'` | Why sending is blocked (`sendDisabled`); read with the field and the send button, not shown. German: „Senden ist gerade nicht möglich“. |
| method | chat `focusInput()` | `(): void` | — | Puts the cursor into the message field, e.g. after opening an `lc-modal` or `lc-drawer` with the chat. It repeats once after the next render if a focus trap took the focus. No effect while `disabled`. The MCP has no methods, so this goes into the component JSDoc and the story description (pitfall 052). |
| input | header `logoDecorative` | `boolean` | `false` | While `title` is shown, the logo's `alt` is empty, so the brand is read once (3.53, app-shell-prove row 2). Ignored without a title (then `logoAlt`, else `'Logo'`). |
| field | `DescriptionListItem.values?` | `readonly DescriptionListValueLine[]` | `undefined` | Lines of a `total` item, one per sum (Plan, Ist), each its own small term and value, end-aligned under the item's rules (3.53, investitionen-prove row 1). They replace `value` on screen. Ignored without `total`. |
| type | `DescriptionListValueLine` | `{ term: string; value: string }` | — | |
| field | `DescriptionListItem.statusTone?` | `StatusDotTone` | `undefined` | An 8 px decorative status dot before the value's first line, with the value in the tone's text ink at 600 (3.53, designsprache-2 row 5). The value stays the read text. `badge` wins over it, and so does `total`. It replaces `icon` when both are set. |
| input / option | money `precision`, `MoneyFormatOptions.precision` | `MoneyPrecision` | `'minor'` | `whole` rounds to whole units, half away from zero, with a rounded zero unsigned; `spoken` matches. Currencies with 0 minor units are unchanged. Ranges use it for both amounts. |
| type | `MoneyPrecision` | `'minor' \| 'whole'` | — | |
| input | progress-bar / -ring `color` | `ProgressBarFillColor` / `ProgressRingFillColor` | `'primary'` | Adds `'neutral'`: a share that is neither good nor bad (3.53). `ProgressBarColor`/`ProgressRingColor` stay as they are. |
| type | `ProgressBarFillColor`, `ProgressRingFillColor` | `…Color \| 'neutral'` | — | |
| input | table `headStyle` | `TableHeadStyle` | `'caps'` | `sentence`: the head in sentence case with normal letter spacing; a label wraps instead of widening its column (3.53, designsprache-2 row 2). |
| type | `TableHeadStyle` | `'caps' \| 'sentence'` | — | |
| CSS hook | `--lc-card-subtitle-size` | length | `.8125rem` | The subtitle font size. `var(--typography-font-size-xs)` sets the 12 px scale step. |
| input | line/donut/stacked-bar `legendAlign` | `LineChartLegendAlign` etc. | `'center'` | `start`: the legend starts at the chart's start edge and wraps from there (3.53, designsprache-2 row 4). |
| type | `LineChartLegendAlign`, `DonutChartLegendAlign`, `StackedBarChartLegendAlign` | `'center' \| 'start'` | — | One per entry, so the primary entry has no name clash. |
| token | `--color-neutral-graphic` | colour | light `$color-neutral-500` (#6b7280), dark `#93a4ad` | §5. |

**Default rendering unchanged:**

- Select, header, money, modal and stat-trend change no template structure.
- Combobox: **no anchor inside `<label>`**, because compat `probe-330` pins `<label for="lc-combobox-N">\s*Konto\s*</label>`. Inside the existing `@if (label())` there are two branches, `@if (required() && requiredIndicator()) { <label>{{label()}}<span class="lc-combobox__required" aria-hidden="true">*</span></label> } @else { <label>{{label()}}</label> }`. The new anchors become siblings of the label, and its content stays byte-equal.
- Chat gets exactly one new outer `@if (maxLength() !== null || sendDisabled())` before the send button: elements, attributes and text stay the same, plus one comment anchor. Specs compare with comments stripped (no chat spec pins comments).
- dl nests both branches in the first branch (`item.badge || item.icon || lines || tone`), so plain, href, datetime and suffix dds stay byte-equal **with** their anchors (the `description-list.icon.spec` pins). Badge and icon items get +2 anchors; their specs strip comments.
- Classes that depend on a new input (`lc-table--head-sentence`, `…__legend--start`, `progress-bar--neutral`) are added only when the input is set.
- The rail tip element is created on the first hover or focus, so the DOM at rest is 3.52's.

## 3. Anatomy and layout

### 360 px

```
Select Multiple (DE), canvas 328              Chat composer (302 wide, padding 8, measured g1)
Vertragsarten                 14/21 500        ╭──────────────────────────────────────────╮
┌──────────────────────────────────────┐      │ Wie hoch waren die Kosten im Okt…  16/24 │
│ 2 ausgewählt                   ×  ▾ │ 40    │ [att]          412 von 500 Zeichen  [➤]│ row 32
└──────────────────────────────────────┘      ╰──────────────────────────────────────────╯
  value room 262 (pr 40); „12 ausgewählt“        counter 12/18 tabular, margin-inline-start auto,
  in 160 px: room 102 < 103 → ellipsis           8 px before send; room 244 without attach

dl total with values (rows, 278 wide)          dl statusTone (rows)
Investition B ................ 120.000,00 €    Status ............... ● Freigegeben
─────────────────────────────────────────── 1  Prüfung ......... ● In Prüfung durch
Summe                   Plan 395.000,00 €                          die Revision
                         Ist 302.500,00 €      dot 8×8 centred on line 1 (1lh box), 8 px gap,
═══════════════════════════════════════════ 3  glued like the 3.46 icon (never alone on a line)
```

### From 1024 px (1280 / 1440 for the shell)

```
App shell, collapsed rail (nav column 56)        Table headStyle="sentence", size sm, card content 976
x0      56                                       | Kostenstelle | Plan in € | Ist in € | Abweichung vom | Prognose  | …
│ [⌂] │──8──┌ Übersicht ┐  fixed, top layer     |              |           |          | Budget in €    | Dez. in € |
│ [€] │     └───────────┘  centred on the item   10 columns, no horizontal scroll; the arrow keeps 32 px of end padding
│ [▦] │   tip: 12/18, pad 4/10, border 1, r 4    Legend legendAlign="start": the first item at x = chart start (offset 0),
│  ⋮  │   rail scrolls (vh 400: sh > ch)         gap .5rem 1rem; line 2 starts at the same x; RTL mirrors it
```

| Element | Spacing / size | Type | Token / rule |
|---|---|---|---|
| select count text | the value span, as today | 16 px | `displayValue`: `selectedCountLabel().replace(/\{n\}/g, String(count))` for count ≥ 2 |
| combobox `*` | `margin-inline-start: var(--spacing-1)` | inherits 14/500 | `.lc-combobox__required { color: var(--color-error-600) }` (as `.lc-select__required`) |
| number-input label | label top = host top; field top = label top + 27 (as select) | 14/21 500 | `.number-input:has(> .number-input__label) { vertical-align: top }`, label `color: var(--color-text-primary)` |
| stat-trend pill, RTL | **(r1)** icon at the start, sign first; pill 77.7 × 23 as LTR, RTL row 29 (pill text on the value's baseline; LTR stays 31.4) | — | **(r1)** `.lc-stat-trend__change:dir(rtl) { direction: ltr }` + `.lc-stat-trend__change:dir(rtl) > .lc-stat-trend__icon { order: 1 }` (was `unicode-bidi: plaintext`) |
| sidenav anchors, RTL | 1×1 at the edge (359–360) | — | `:host > ::ng-deep .cdk-focus-trap-anchor:dir(rtl) { margin: 0 }` (compiles to (0,3,0) > CDK's (0,1,0)) |
| menu label | wraps anywhere | as today | `.lc-menu__item-label { overflow-wrap: anywhere }` |
| rail tip | x = item right + 8, y centred; flips to item left − 8 − width if right + width > vw − 8 (RTL tries left first); y clamped to [8, vh − 8] | 12/18 (inherited lh) | `.lc-sidenav__rail-tip`: `position: fixed; inset: auto; margin: 0; padding: 4px 10px; border: 1px solid var(--color-border); border-radius: 4px; background-color: var(--color-surface-raised); color: var(--color-text-primary); box-shadow: var(--elevation-2…); font-size: .75rem; white-space: nowrap; max-inline-size: calc(100vw - 16px); overflow: hidden; text-overflow: ellipsis; transform: translateY(-50%); pointer-events: none`; `display: none` unless `:popover-open` |
| chat counter | in the actions row before send; `.lc-chat__counter + .lc-chat__send-btn { margin-left: 0 }` | `--font-size-xs`, `tabular-nums` | `--color-text-secondary`; at the limit `--color-text-warning` + `--font-weight-semibold` |
| dl total line | `display: block` per line, `&ngsp;` between lines; term, space, value | term `--font-size-xs`/400 `--color-text-secondary`; value as the total (14/600, tabular) | line `white-space: normal`, term and value each `nowrap`; line text-align = the dd's |
| dl tone dot | `lc-status-dot` size md (8), `margin-inline-end: var(--spacing-2)`, host `height: 1lh; vertical-align: top` (rows) / `align-self: flex-start` (stacked) | — | dot = the status-dot's tone ink; the value gets `lc-dl__value--icon` (basis +1em + gap) |
| dl tone value | — | 600 | ink per tone (§5); `.lc-dl__value-suffix` keeps its colour and weight; a link keeps the link ink |
| table sentence head | as caps (padding per size, arrow end 32) | as caps, `text-transform: none; letter-spacing: normal` | appended after `.lc-table__sr-only` (the prefix pin): `.lc-table--head-sentence thead tr th { text-transform: none; letter-spacing: normal; white-space: normal; overflow-wrap: break-word; text-wrap: balance }` (**r1**: `balance` keeps a unit with its word; the two longest heads take 3 lines at 1024/1280) |
| card subtitle | as today | `var(--lc-card-subtitle-size, 0.8125rem)`, lh 1.4 | — |
| legend start | `justify-content: flex-start; align-self: stretch` (the donut column is `align-items: center`) | as today | `.lc-<chart>__legend--start` |

## 4. States

| Component | States |
|---|---|
| select | 0 → placeholder; 1 → label; ≥ 2 → count text (no `{n}` in the string → shown as is); long DE in narrow → one line + ellipsis (40 px height kept); disabled and error as today. |
| combobox | `required` without label → only `aria-required`; `requiredIndicator=false` → no `*`; error/disabled as today; a long label wraps with the `*` glued to the last word (no space before it). |
| rail tip | hover (mouse, pen, touch), `:focus-visible` (not mouse focus), the brand and projected `.lc-sidenav__rail-item`; hidden on pointerout, focusout, Escape (no `preventDefault`), and while the item is `[aria-expanded="true"]`; repositioned on scroll (capture, passive) and resize; while shown, the item carries `data-lc-tip` and its `::after` gets `display: none` (selectors = the three show rules + `[data-lc-tip]`); no `showPopover` (old engines, jsdom) → no tip element, the `::after` as today; expanded rail → no tip. |
| chat | below 80 % → no counter; ≥ 80 % → counter; at the limit → warning ink + 600 and further typing ignored (native `maxlength`); paste over the limit → cut, counter at max; `sendDisabled` + text → send disabled, Enter does nothing (no newline), Shift+Enter makes a newline; `sendDisabled` off → nothing sent; `disabled` → field and buttons locked as today; streaming as today. |
| modal / confirm | `initialFocus` not found or not focusable → first focusable (as today); `'confirm'` while disabled → `first`; `'cancel'` with `requireText` → the cancel button; `returnFocusTo` unchanged. |
| dl | `values` empty → as a plain total; long terms wrap at the line break between term and value only; `statusTone` + `badge` → badge; + `total` → ignored; + `href` → link ink, dot shown; + `emphasis` → its font (mono) stays, colour and weight come from the tone; + `clickable` → the row button's name includes the value (no tone word); wrapped value → dot on line 1. |
| money whole | 52253040 EUR → „522.530 €“; 123747050 → „1.237.471 €“; −50 → „−1 €“; −40 → „0 €“ (rounded zero with `auto`: unsigned); JPY as before; KWD 3 digits → whole dinars. |
| table sentence | sortable hover, focus ring and arrow as caps; a long single compound breaks only with `overflow-wrap`; RTL head as today. |
| legend start | wraps from the start edge; 1 item → at the start; RTL → at the right edge. |
| progress neutral | determinate, indeterminate, circular, all sizes; FC → `Highlight` like every fill. |

## 5. Theming

All values are computed with the WCAG formula in `c1`, `g1` and `tip`, on the composited ground.

| Element | Light | Dark | Contrast (light / dark) |
|---|---|---|---|
| dl tone `done` | `--color-text-success` #5f7150 | #a9bb93 | surface 5.30, surface-2 5.07 / surface 8.40, raised 6.97 |
| `wait` | `--color-text-warning` #855a22 | #e1a040 | 6.03, 5.77 / 7.65, 6.35 |
| `blocked` | `--color-text-error` #6b0909 | #f7a1a1 | 12.59, 12.05 / 8.69, 7.21 |
| `open` | `--color-text-tertiary` #5c6672 | #93a4ad | 5.84, 5.58 / 6.71, 5.56 |
| `run` | `--color-link` #1a6a79 | #a3d5df | 6.21, 5.94 / 10.81, 8.97 (`--color-primary-500` fails: 4.37 light) |
| chat counter / at limit | `--color-text-secondary` / `-warning` on surface-2 | same tokens | 7.23 / 9.26; 5.77 / 6.35 |
| number-input label | `--color-text-primary` | same | 17.74 / 17.29 (was 7.56 / 12.17) |
| rail tip | #111827 on #ffffff | #f1f6f8 on #1a2c3a | 17.74 / 13.16 (= the `::after`) |
| table head (unchanged inks) | `--color-text-secondary` on surface-2 | same | 7.23 / 9.26 |
| **(r1)** chat streaming badge | `--color-on-surface-selected` on the 15 % primary-500 tint; the pulse animates the tint (15 % ↔ 6 %), not the opacity | same token | 7.57 / 7.91 at rest, 8.48 / 9.66 at the trough (was 3.62 L, 2.04 L at the opacity trough) |
| **new** `--color-neutral-graphic` | #6b7280 | #93a4ad | track 4.39, surface 4.83, surface-2 4.63 / track on surface 5.99, track on raised 4.92, surface 6.71, raised 5.56 |

Progress `neutral` fill = `var(--color-neutral-graphic)` (bar `$progress-colors` map, ring `&--neutral { stroke: … }`). Add the pair to `theme-contrast.spec.ts` (the `['#…','#…']` map at l. 1575) with ≥ 3:1 against the track and the page.

## 6. Accessibility

- **select:** the count is a text node of the value span inside the `role="combobox"` trigger, not `aria-hidden`.
- **combobox:** the `*` is `aria-hidden`; `aria-required="true"` is on the `<input role="combobox">`.
- **rail tip:** `aria-hidden="true"`, never focusable, `pointer-events: none`. The name stays `aria-label`/`title`, and the tip's text is `data-tooltip`. Escape now dismisses it (1.4.13 dismissible). Forced colours map the tokens to Canvas, CanvasText and a forced border, as the `::after` does. No motion.
- **chat counter:** its visible text is what assistive tech gets: the field's `aria-describedby` points to the counter while it is visible, plus the reason while `sendDisabled`. A separate sr-only `aria-live="polite"` span (not the turn announcer) changes its text only when the count crosses 80 % upwards and when it reaches the limit, never per keystroke. The send button keeps `aria-label` and gets `aria-describedby` = the reason.
- **modal / confirm:** the focus moves inside the trap. The resolved target gets `cdkFocusInitial` for that opening, so the trap's own initial focus lands there in either callback order, and it is focused in an `afterNextRender` (node injector, pitfalls 054/055). The attribute is removed at close.
- **header:** `alt=""` only while a title is shown, so the name is never empty. In a link the link keeps `homeAriaLabel`.
- **dl:** the dot is decorative. In forced colours its `background-color` becomes Canvas and it disappears, as every `lc-status-dot` does today. The value text still names the state and turns CanvasText, so nothing is lost. Each line reads "Plan 395.000,00 €" and the lines are separated by a space. `totalAriaLabel` is read once before the term, as today.
- **table and legend:** semantics unchanged.
- **Targets:** none new. The counter and the reason are not interactive.

## 7. Texts

| Key / input | EN default | DE |
|---|---|---|
| select `selectedCountLabel` | `{n} selected` | `{n} ausgewählt` |
| chat `characterCountLabel` | `{n} of {max} characters` | `{n} von {max} Zeichen` |
| chat `sendDisabledLabel` | `Sending is not possible right now` | `Senden ist gerade nicht möglich` |
| sidenav story status (072-n4) | `Last event: …` | `Letztes Ereignis: …` |

At 360 px: „412 von 500 Zeichen“ ≈ 125 px < 244 px of room, and „2 ausgewählt“ fits 262 px (sw = cw).

## 8. Stories

Every new input gets argTypes (`description` and `table.defaultValue`). German stories use `lang="de"` and fixed data.

| Story (export) | Expected ID | Args | Shows |
|---|---|---|---|
| select *Multiple (DE)* `MultipleDe` | `form-select--multiple-de` | full width, 2 of 12 selected; 160 px, 12 selected; one English default | AC-1, AC-2 |
| select *Labels in a Form (DE)* (changed) | `form-select--labels-in-a-form-de` | Vertragsart select and Kostenstelle combobox `required` | AC-10, AC-11 |
| combobox *Required (DE)* `RequiredDe` | `form-combobox--required-de` | with and without `requiredIndicator`, one without label | AC-11 |
| menu *Long Word Label* `LongWordLabel` | `navigation-menu--long-word-label` | open, panel 320, „Grundstücksverkehrsgenehmigungszuständigkeit“ | AC-6 |
| app-shell *Collapsed Rail (DE)* `CollapsedRailDe` | `layout-app-shell--collapsed-rail-de` | `--lc-app-shell-nav-width: 56px`, `[collapsed]="true"`, 10 German items, brand toggle | AC-17 |
| header *Decorative Logo (DE)* `DecorativeLogoDe` | `navigation-header--decorative-logo-de` | `homeLink=false`, title „Finance Intelligence“, `logoDecorative` on and off | AC-18 |
| chat *Character Limit (DE)* `CharacterLimitDe` | `components-chat--character-limit-de` | `maxLength=500`, play types 420 chars | AC-19 |
| chat *Send Disabled (DE)* `SendDisabledDe` | `components-chat--send-disabled-de` | `isStreaming`, `sendDisabled`, play types „Und im Vorjahr?“ | AC-21 |
| chat *Focus From Outside* `FocusFromOutside` | `components-chat--focus-from-outside` | a button opens `lc-modal` with the chat, then `focusInput()` | AC-20 |
| modal *Initial Focus* `InitialFocus` | `feedback-modal--initial-focus` | `initialFocus="[data-autofocus]"` on the „Abbrechen“ lc-button | AC-22 |
| confirm *Initial Focus on Cancel (DE)* `InitialFocusCancelDe` | `feedback-confirmdialog--initial-focus-cancel-de` | `initialFocus="cancel"`, `placement="auto"` (sheet at 360) | AC-22 |
| dl *Total With Value Lines (DE)* `TotalWithValueLinesDe` | `components-description-list--total-with-value-lines-de` | Plan 39500000 / Ist 30250000 as text lines, `totalAriaLabel="Summe"` | AC-16 |
| dl *Status Tones (DE)* `StatusTonesDe` | `components-description-list--status-tones-de` | all 5 tones, one wrapping, one with badge (wins), one `href` | AC-24 |
| money *Whole Units (DE)* `WholeUnitsDe` | `data-display-money--whole-units-de` | the AC-23 amounts, `+`, range, JPY | AC-23 |
| progress-bar *Colors* / ring *All Colors* (changed) | `feedback-progress-bar--colors`, `charts-progress-ring--all-colors` | + `neutral` | AC-25 |
| table *Sentence Head (DE)* `SentenceHeadDe` | `data-display-table--sentence-head-de` | in an lc-card at max 1008 px, `size="sm"`, 10 columns („Abweichung vom Budget in €“ …), whole-euro values without symbol | AC-26 |
| card *Subtitle Size Hook* `SubtitleSizeHook` | `components-card--subtitle-size-hook` | default card and `--lc-card-subtitle-size: var(--typography-font-size-xs)` | AC-27 |
| *Legend at the Start (DE)* `LegendAtTheStartDe` ×3 | `charts-line-chart--…`, `charts-donut-chart--…`, `charts-stacked-bar-chart--legend-at-the-start-de` | 5 German series, `legendAlign="start"` | AC-28 |
| sidenav *Rail Group Menu* (+ RTL) (changed) | `navigation-sidenav--rail-group-menu(-rtl)` | the status label renamed | AC-7 |
| tooltip *Description* (changed) | `feedback-tooltip--description` | padding `72px 64px` | AC-8 |

## 9. Verification

| AC | How | Expected value |
|---|---|---|
| 1, 3 | unit: `displayValue` with 0/1/2/3 values and a custom label; trigger text not `aria-hidden`; `npm run test:tools` lists the input | „2 selected“, „3 selected“; label; placeholder; „2 ausgewählt“ |
| 2 | `form-select--multiple-de` 360/1280 L/D, measure `.lc-select__value` | 100 %: sw = cw (262 at 360); 160 px: height 40 and `text-overflow: ellipsis` |
| 4 | JSDoc diff; manifest text | the sentence of §2 |
| 5 | every sidenav story at 360/1024/1280 with `dir="rtl"` set on `#storybook-root` in the measure (as `p9`); sidenav specs | `documentElement.scrollWidth` = vw (was +1); LTR shots identical |
| 6 | `navigation-menu--long-word-label` 360/1280: label `scrollWidth ≤ clientWidth`, word Range right ≤ panel right − 16; `--compare` on all menu stories | 88/88 identical |
| 7 | rail-group-menu shots after the play; sidenav specs | „Letztes Ereignis: Stammdaten“, no „Auswahl“ |
| 8 | `feedback-tooltip--description` 360/1280 | pane top − button bottom = 8; class `lc-tooltip--bottom` |
| 9 | `charts-stat-trend--header-rtl` 360 + measure (Range of the sign vs the first digit, also with the text in an explicit block wrapper); unit: text node unchanged | sign x < digit x in both; pill 77.7 × 23, RTL row 29 (r1); LTR stories identical |
| 10 | `form-select--labels-in-a-form-de` 360/1280 L/D: label top − host top, field top − label top, contrast | 0 / 27 for all three; 17.74 L, 17.29 D |
| 11 | unit: `aria-required`, `*` with label + required only; default DOM equal (comments stripped); story | `*` color = `.lc-select__required` |
| 12 | stat-trend specs unchanged | green |
| 13, 22 (WebKit) | Playwright WebKit (`webkit-2370` is cached since 2026-11) on the *Focus return (3.34)* and the new initial-focus stories; result in `build.md`, else a dated BACKLOG note | `activeElement` = trigger after close; = „Abbrechen“ after open |
| 16 | unit: plain total DOM identical with anchors; story 360/1280 measure | each line 1 line box (h = 18 or 21), lines end-aligned (right edges equal ± 0.5), the row rules span the row (278 at 360) |
| 17 | `layout-app-shell--collapsed-rail-de` at 1024/1280/1440 and `--height=400`: dispatch `pointerover` / `focus()` on each item and the brand | tip `:popover-open`, left − item right = 8 ± 0.5, centre dy ≤ 0.5, right ≤ vw − 8, text = `data-tooltip`; nav `scrollHeight > clientHeight` at 400; `--compare` on sidenav and app-shell = baseline; axe clean |
| 18 | unit: with/without the input, with/without title; axe | one empty `alt` + one title text; no input → `logoAlt \|\| title \|\| 'Logo'` |
| 19 | unit: typing, paste of 600 → 500, counter from 400, live region text changes twice only; story 360/1280; axe | `maxlength="500"`; counter „420 von 500 Zeichen“; no attribute and no counter without the input |
| 20 | unit: `activeElement` = textarea after the call, also inside lc-modal; nothing without the call; no effect when disabled; story | — |
| 21 | unit: button `disabled` + `aria-describedby`, Enter does not emit, turning it off does not emit; story; axe | — |
| 22 | unit: `'cancel'` → the cancel `<button>` at center and sheet; `'confirm'` + `requireText` → first; defaults as 3.52 | — |
| 23 | unit: the §4 money cases, `text` and `spoken`; default snapshot; story | as §4 |
| 24 | unit: precedence, read text = value; story 360/1280: dot centre y = first line centre ± 0.5, gap glyph − dot = 8 ± 0.5; contrast §5; `--compare` dl; axe | — |
| 25 | contrast spec; both Colors stories L/D | ≥ 3:1 (§5) |
| 26 | `data-display-table--sentence-head-de` 1280: wrapper `scrollWidth ≤ clientWidth`, a th with 2 line boxes; `--compare` table; `sortable-head` spec unchanged | 10 columns in 976 |
| 27 | `components-card--subtitle-size-hook` | 13 px / 12 px; card stories identical |
| 28 | the three stories at 360/1280: first item left − legend container left; line 2's first item left | 0 ± 0.5 (RTL: right edges); chart stories identical |
| 14 | full Jest, lint, build, compat; `--compare` against the baseline | expected diffs only: *Labels in a Form (DE)*, labelled number-input stories (label ink, −2 px), stat-trend *Header RTL*, tooltip *Description*, rail-group-menu (±RTL), both progress *Colors* |

**Baseline stability** (re-run `tmp/story-shots/074/stab`): run D 320/320 identical. Run C 364/416: 13 chat stories differ 4/4 because their timestamps come from `new Date()`. Only empty, touch-targets and the two pending-attachments stories are stable, so review chat by `--measure`. The new chat stories use fixed `Date` values. Also excluded as known random: table full-featured/with-filtering/with-pagination, chat with-diff-viewer, app-shell full-height-nav.

**Change note (review r1, 2026-12-06):** (1) My stat-trend choice was wrong. `unicode-bidi` is not inherited, so per CSS 2.1 it never reaches the anonymous flex item that holds the text; only Chromium carries it over. With an explicit block wrapper the sign moves behind the digits again. Use `direction: ltr` + icon `order: 1` instead (§3). `order` beats `row-reverse` because the container baseline then comes from the text in every engine. Cost: the RTL row is 29 (was 31.4). (2) My §3 sketch assumed 2-line table heads. As built, 5 heads left the unit („€“, „%“) alone on a line, so the rule gains `text-wrap: balance`, and the two longest heads take 3 lines. (3) The chat streaming badge failed AA (pre-existing, but shown in *Send Disabled (DE)*), so its ink and pulse change (§5). Deviations X-1, X-2, X-4, X-5 and X-6 are agreed.

**Risks and pitfalls for the build:** ~~`unicode-bidi: plaintext` … V1~~ superseded by the change note above. Keep the rail `::after` rules first and unchanged (two spec pins). Add the rail-tip listeners natively in `afterNextRender` on the aside (`pointerover`/`pointerout`/`focusin`/`focusout`), not as template or host listeners, so the SSR markup and `jsaction` stay unchanged (pitfall 051). Put new dl SCSS before `.lc-dl__sep`. Append the table CSS after `.lc-table__sr-only`. Compat: the combobox label pin (`probe-330`) forbids anchors inside `<label>` (see §2). The dl regexes allow comments, and the header, select and table pins see no change. The modal must not combine `initialFocus` with `cdkTrapFocusAutoCapture` timing assumptions: test both callback orders.
