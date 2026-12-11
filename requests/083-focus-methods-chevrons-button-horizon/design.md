# Design 083: focus methods, chevrons, switch side, flush height, term lines, mobile full width, horizon ring, band controls

- **Status:** ready
- **Change note (review r1, 2026-12-11):** D-9 was wrong: it read "hook `0` → 33.5 = sm button" off link-variant boxes, but bordered buttons are 2 px taller (sm 35.5). The hook stays; the docs and the story name the exact equal-height values (§2, §8). Measured: `calc(2.09375rem + 2px)` = button at 16 and 32 px root; the developer's `2.21875rem` drifts at 200 % (71 vs 69).
- **Spec:** [spec.md](spec.md) — AC-1 … AC-26. Built on main `aff0f38` (3.59.0); prototypes in `tmp/083/proto-*.log`.

## 1. Approach

All extensions; no new component. Each item copies a pattern the kit already has, so consumers learn nothing new.

| D | Item | Decision | Pattern followed / why |
|---|---|---|---|
| D-1 | B1 | The six controls join the 082 band mechanism: host in the light palette (`_theme-light.scss` rule-12 block), texts in `--_lc-hero-ink` (hero rule 6/9 lists), rings in the ink (rule 11). Overlay panels (select, combobox, datepicker calendar + time list) live in the CDK container outside the hero, so CSS can't reach them: on open the component sets the class `lc-panel-on-band` on its panel when its host sits on a band; `_theme-light.scss` gives that class the light palette in its own block (the existing selector lists are pinned by `theme-modes.spec`). | 082 O2a (same declarations, same surface exclusions). The flag is computed like `openPanelLang` (`internal/a11y/content-lang.ts`): a new `internal/overlay/on-band.ts` with `onHeroBand(el)` = `!!el.closest('lc-hero') && !el.closest('[hero-media], [hero-surface], lc-card, lc-next-step-card')` and `openPanelOnBand(open)`. Light field + light panel = one surface; a dark panel under a light field measured as broken in 082-n1. |
| D-2 | B1 switch | On a band the track gets a 1 px inset ring in the ink (`box-shadow: inset 0 0 0 1px var(--_lc-hero-ink)`), the focus outline takes the ink. | Rule 10 (checked box gets an ink border): the off track measured 1.08 on the pastel band, the checked track 1.88 on aurora (§5). Inset: no size change, no overlap with neighbours. |
| D-3 | B2 | Action and chevron move as one unit, both onto the second line, chevron at the inline-end edge. CSS only, no DOM change: in `.card-header-wrap.card-collapsible` the action gets `margin-inline-end: calc(<gap> + 20px)` and the chevron `margin-inline-start: calc(-1 * (<gap> + 20px))`. The chevron's outer size plus its gap is then 0, so it always fits on the action's line, and the action's margin reserves its room. | Margins are not hit areas, so the chevron spot stays part of the toggle's `::after` (a padding on the z-index-2 action would swallow the click). Prototype (`proto-card.log`, 4 titles 11–26 chars × actions 60/100/140/180/220 px): today the chevron wraps alone at 360 (60 px actions) and 390 (100 px); with the rule 0 cases, chevron 16 px after the action and flush with the head's end in all 60, every other case and the empty-action head identical to the pixel, all 20 identical at 1280, head ≥ 51 px. Keeps the 3.50 JSDoc promise ("the chevron follows the action onto that line"). |
| D-4 | B3 | Delete `flex-direction: row-reverse` and `justify-content: flex-end` from `.lc-switch-wrapper--label-right` (class stays). The DOM order already is the side: `left` = label before button, `right` = after. RTL follows by itself (flex row = inline direction). | Measured at 360 (`proto-switch.log`): `right` draws label 16–88, track 100–148 (left of it). The JSDoc and the name say right = label right. Bug fix (spec assumption); changelog Compatibility + Migration (`labelPosition="left"` keeps the old look). |
| D-4b | B3 RTL | The checked thumb moves toward inline-end: `.lc-switch { --_lc-switch-dir: 1 }`, `.lc-switch:dir(rtl) { --_lc-switch-dir: -1 }`, each size's checked rule `translateX(calc(var(--_lc-switch-dir) * <travel>))`. | Measured: in `dir="rtl"` a checked md thumb sits at 262–282 beside a 212–260 track (22 px outside it). AC-6 asks for RTL; the label side alone would leave a broken control. Private var, as the 072 `:host` RTL pattern. |
| D-4c | lc-switch, forced colours | `@media (forced-colors: active)`: track `forced-color-adjust: none`, `border: 1px solid CanvasText` with `padding: 1px` (box unchanged), background `Canvas`, thumb `CanvasText`, `box-shadow: none`; checked: track `Highlight`, thumb `HighlightText`; disabled: border and thumb `GrayText`. | Measured (`proto-switch-fc.log`, shot): track and thumb both compute `rgb(255,255,255)` on a white Canvas with no border, so the switch is invisible (1.00:1, WCAG 1.4.11, pre-existing; owner rule: fix in this version). AC-2 asks for system colours. |
| D-5 | B4 | `TimelineComponent.focusItem(idOrIndex: string \| number)`: schedules `afterNextRender` (injector), finds the item (string → first `item.id ===`; number → integer index in range), then the row `li` = `list.children[i]` and inside its own header (`:scope > .timeline__content > .timeline__header`) the `.timeline__button` (selectable; also sets `focusIndex(i)`, so the roving tab stop moves with it) or the `.timeline__title` (gets `tabindex="-1"`). Untitled + not selectable, unknown, out of range, destroyed first: nothing, no throw. A second call before the render replaces the first. | `ListComponent.focusItem` (3.34): same timing contract, same "does nothing" cases. `:scope >` keeps a nested timeline in an `lcTimelineContent` out. The title is `<p>` without `headingLevel`: it is still focused (read as text), so stories set `headingLevel`. |
| D-6 | B5 | `PageHeaderComponent.focusTitle()`: `#titleEl` on each of the three heading branches (refs render nothing), `tabindex="-1"` + `focus()`, synchronous like `CardComponent.focusTitle()`. No title: nothing. | 075 D-1. |
| D-7 | B6 | `CardComponent.focusTitle()`: when the card is the button (`isClickable() && !headingTarget()`, i.e. the rendered `role="button"`), focus the card element **with or without a title**; then the old path. Otherwise without title: nothing. | Follows the rendered role. Note to AC-11: `clickTarget="heading"` without a title renders the card as the button (documented: "Without a title, `'card'` applies"), so it is focused too; "target is the heading" in AC-11 can only mean the titled case, where the heading is focused as in 3.54. |
| D-8 | B7 | `reserveChevron` renders the same `lc-icon.lc-list__chevron` on rows without a chevron, plus the class `lc-list__chevron--reserved` = `visibility: hidden`. Template rows: `chevron: hasChevron(item) \|\| reservesChevron(item)` on the existing `*lcListRowTemplate` and `[class.lc-list__chevron--reserved]="!hasChevron(item)"`; plain rows: the existing `@if (hasChevron(item))` condition widens. No new anchor. | The same element, class and auto margin as the real chevron, so the room is equal to the pixel (a pseudo-element would copy 20 px and the gap). Prototype (`proto-list.log`, *Template Chevron Rows*): plain-row amounts end at 328 vs 296 for chevron rows at 360 (480 vs 448 at 1280); with a hidden clone 296 / 448, Δ 0. `visibility: hidden` + the icon's `aria-hidden` keep it out of the AX tree and of the pointer; it is never focusable. |
| D-9 | B8 | Hook `--lc-btn-flush-min-height`, read only in the flush rule, with a 24 px floor: `min-height: max(24px, var(--lc-btn-flush-min-height, var(--size-min-touch-height, 2.75rem)))`. `min-width` stays. | `--lc-btn-flush-align` (same rule, same inheritance). Prototype (`proto-flush2.log`, 1280): link-variant buttons xs/sm/md/lg 23 / 33.5 / 40 / 46.5 (**r1 correction:** bordered variants are 2 px taller, sm 35.5, md 42, lg 48.5; `.btn-link` has `border: none`); flush with the hook at `0` → 24 / 33.5 / 40 / 46.5, left edge 16 unchanged. The floor keeps an xs flush link at WCAG 2.5.8's 24 px. Default (no hook): 44 / 44 / 44 / 46.5 as today. A consumer scopes it with its own media query, e.g. `@media (min-width: 1024px) and (pointer: fine)`. |
| D-10 | B9 | `termLines` render inside the `dt` after the term: `{{ item.term }}@for (line of item.termLines ?? []; track $index) {&ngsp;<span class="lc-dl__term-line">{{ line }}</span>}`. One comment anchor more per `dt` (see §2 note); comment-stripped DOM, text and pixels of items without lines stay as 3.59.0. | Reading order name → lines → value (lines in the `dt`, the `dd` unchanged, `<time datetime>` intact). The `&ngsp;` keeps a word break in `textContent` and names (057 D-4). `display: block` spans; the row aligns on the first baseline, so the value stays on the term's first line. The 3.26 term/value share wraps the lines. Prototype (`proto-dl.log`, rows/leaders/stacked, 360/1024, L/D): value top = term top (24), a 60-char line wraps in the term share (175 px at 360, 267 at 1024), `scrollWidth = clientWidth`, lines 5.84 L / 7.31 D. |
| D-11 | B10 | Widen `fullWidth` to `ButtonFullWidth = boolean \| 'mobile'` on `lc-button` and `a[lcButton]`. `'mobile'` adds `btn-full-width-mobile`: `@media (max-width: 480.98px) { .btn-full-width-mobile { width: 100%; } }`, written right after `.btn-full-width` (same weight, so `iconOnly`, `inline`, `shape="row"` keep their precedence). | One input, one mental model; `fullWidth="mobile"` reads as the rule. The manifest shows `boolean \| 'mobile'` (exported type). The only signal readers found (finance-intelligence specs, 5×) use `expect(b.fullWidth()).toBe(true \| false)`, which still compiles and passes; life-os has none. A second input (`fullWidthMobile`) would need a precedence rule between two inputs. |
| D-12 | B11 | Raise the horizon minimum to land + r + 47 px (the ring's transparent edge is r + 46 px, + 1 px air): `.lc-horizon` `calc(land + r + 47px)`, figure mixin `max(r + 47px, fig + 8px)`. | Measured (`proto-horizon.log`, 8 stories × 360/1024/1280/1920): at its minimum the block cuts the ring by 24 px (12 px at 1024 with the figure, whose term wins there); every taller block clears it. Only the minimum grows (+25 px); taller blocks keep their height. The figure term is never smaller than before. There is no `lc-page-ending` in the kit (spec assumption); `lc-app-shell` uses `.lc-horizon` and follows. |
| D-13 | B4–B6 | Focus ring of a focused title: `:focus-visible` 2 px `--color-primary-500` outline, offset 2 px, `--border-radius-sm`, `Highlight` in forced colours, on `.lc-page-header__title` and `.timeline__title`. | 075 D-3 (card title ring). Only `:focus-visible` on an element that has a tabindex, so nothing shows at rest. |
| D-14 | AC-3 | Story chrome only: raw colours in `style="…"` attributes, `styles:` and `<style>` blocks of `*.stories.ts` become tokens (map §5). Colours passed to component inputs, args or data (icon `color`, brand demos, kanban columns, hero stops) are content the consumer supplies and stay; the few chrome grounds that demonstrate a brand rule (logo and provider-button on `#fff` / `#0a121b` / `#131314`) stay with a `<!-- user-supplied colour: … -->` comment. | Makes "no raw colour left" checkable with one grep (§9) instead of a 436-hit sweep through demo data. |

## 2. Public API

| Kind | Name | Type | Default | Description (JSDoc) |
|---|---|---|---|---|
| method | `TimelineComponent.focusItem(idOrIndex)` | `(idOrIndex: string \| number): void` | — | Moves focus to an item after the next render (3.60, finance-intelligence regeln row 1), e.g. to the first new entry after "Mehr anzeigen" (WCAG 2.4.3). A string is an item `id`, a number its index (items without `id` are found by index, as rendering tracks them). The title gets `tabindex="-1"` and focus, so it stays out of the Tab order and a screen reader reads it with its heading level (set `headingLevel`; without it the title is a `<p>`). In a `selectable` timeline the item's button gets focus and the Tab stop. Does nothing for an unknown id, an index out of range, an untitled item of a non-selectable timeline, or when the timeline is destroyed first; a second call before that render replaces the first. Call it right after changing `items`. |
| method | `PageHeaderComponent.focusTitle()` | `(): void` | — | Moves focus to the title's heading (3.60, finance-intelligence app-shell row 1), e.g. after "Erneut versuchen" replaced a page's state (WCAG 2.4.3). The heading gets `tabindex="-1"` first: no Tab stop, read with its level (1, 2 or 3). Call it after the new content has rendered: `afterNextRender(() => this.header().focusTitle(), { injector })` with `header = viewChild.required(PageHeaderComponent)`. Does nothing without a `title`. |
| method | `CardComponent.focusTitle()` (JSDoc change) | unchanged | — | 3.54 text, last sentence becomes: "A `clickable` card that is itself the button is focused itself, also without a `title` (3.60, finance-intelligence cockpit row 1: its `ariaLabel` is read). Otherwise it does nothing without a `title`." |
| input | `ListComponent.reserveChevron` | `boolean` | `false` | Keeps the chevron's room empty at the end of rows that show none (3.60, finance-intelligence services row 1), so in a list that mixes `href` and plain rows every row, and the amount an `lcListItem` template ends with, ends at one edge. Only with `showChevron`. The room is hidden: no text, no focus, nothing read. `@default false` |
| input | `ButtonComponent.fullWidth`, `ButtonLinkComponent.fullWidth` | `ButtonFullWidth` | `false` | Stretches the button to its container's width. `'mobile'` (3.60, life-os G-WP1): full width below 481 px viewport width, natural width from 481 px (the mail rule); CSS only, so prerendered HTML is right. Ignored with `shape="row"`; `iconOnly` keeps its square size and `inline` its text flow, as with `true`. `@default false` |
| type | `ButtonFullWidth` | `boolean \| 'mobile'` | — | Exported from `@lifecorner/angular-ui-kit/button`. |
| field | `DescriptionListItem.termLines` | `readonly string[]` | none | Muted lines under the term, inside the term (3.60, finance-intelligence datenlandkarte-build row 1), e.g. the role of a source under its name; the value stays on the term's first line. Read after the term, before the value. Empty or missing: as before. `@default undefined` |
| CSS hook | `--lc-btn-flush-min-height` | length | `var(--size-min-touch-height, 2.75rem)` (44 px) | Minimum height of a `flush` link (3.60, finligence services-prove row 2). `0` makes it as high as its text and block padding (sm 33.5 px, md 40), 2 px lower than a bordered button of the same size; as high as that button: sm `calc(2.09375rem + 2px)` (35.5 px), md `calc(2.5rem + 2px)` (42), lg `calc(2.90625rem + 2px)` (48.5), exact at any root font size. It never goes below 24 px (WCAG 2.5.8). Inherits: set it on the link, the host or an ancestor, inside your own media query for desktop-only use. |
| class (kit-internal) | `lc-panel-on-band` | — | — | Set by select, combobox and datepicker on their open panels; not documented for consumers. |

**Default rendering unchanged:** every new input defaults to off and every new rule matches only the new state (`.btn-full-width-mobile`, `.lc-list__chevron--reserved`, `.lc-dl__term-line`, `[tabindex]:focus-visible`, `.lc-panel-on-band`, `lc-hero …` band selectors). Refs (`#titleEl`) render nothing. Two intended exceptions (spec): B3 switch side and B11 horizon minimum (+25 px), plus B2 for collapsible `headerActionWrap` cards only at widths where the chevron used to wrap alone. **D-10 note:** the dl `@for` adds one comment per `dt`; avoiding it means moving the term text into the total-prefix branch, which rewrites every total row's DOM. Specs strip comments and pixels don't see them.

## 3. Anatomy and layout

### 360 px (canvas 328)

```
B2 headerActionWrap, collapsible, action too wide for the title line:
| [Datenlandkarte 14]                                     |   line 1: title column (min 12rem)
| [ action 140 ………………………… ]  16  [v 20]                 |   line 2: action grows, chevron at x = right edge − 20
  12 px row-gap; today: chevron alone on line 2 or 3 (bug)

B7 reserveChevron, md list, template rows (row padding 12/16, gap 12):
| Lebensmittel …………………… 1.234,56 €  12 [>]  16 |  href row
| Kontoführung …………………… 9,90 €      12 [ ]  16 |  plain row, hidden 20 px room
  amounts end at one x (difference 0)

B9 termLines, rows md 14 px:
| Kontoauszug Sparkasse        1.234,56 € |  dt 14/500 secondary  · dd right
| Primärquelle für Umsätze                |  line 12/16 400 tertiary (block, wraps in the term share)
| seit 01.03.2026                         |

B3 switch: [track 48×24] 12 [Label 14/500]   (right, default)   [Label] 12 [track]  (left)
B10 fullWidth="mobile": < 481 px  [========== Auf die Warteliste ==========]
```

### From 1024 px (1280 / 1920 for the horizon)

```
B2 wide card: | [Datenlandkarte ……………… title column ……………] 16 [action 140] 16 [v] |  one line, as today
B10 ≥ 481 px: [ Auf die Warteliste ]  natural width
B8 flush sm link: default 44; hook calc(2.09375rem + 2px) → 35.5 = sm button (r1); hook 0 → 33.5 (own size)
B11 horizon: sky box ≥ r + 47 above the land; ring top ≥ 1 px below the block top (today −24)
```

| Element | Spacing / size | Type | Token |
|---|---|---|---|
| B2 action ↔ chevron | gap 16 (density `md` gap), chevron 20 | — | `--lc-density-gap-md, --spacing-4`; lc-icon `sm` |
| B7 reserved room | 20 + row gap (sm 8 / md 12 / lg 16) | — | same as `.lc-list__chevron` |
| B9 term line | `display:block`, margin-top 2 px | 12/16, 400 | `--font-size-xs`, `--spacing-0-5`, `--color-text-tertiary` (also in `sm`, where the term is 12 px: weight and colour mark it) |
| B10 breakpoint | full width `≤ 480.98px` | — | — |
| B11 minimum | land + r + 47 px | — | 360: 112 + 58 + 47 = 217; 1024: 72 + 70 + 47 = 189; 1280: 80 + 90 + 47 = 217; 1920: 128 + 166 + 47 = 341 |
| D-13 title ring | 2 px, offset 2, radius sm | — | `--color-primary-500`, `--border-radius-sm` |

**B1 parts** (all with the 082 surface exclusion `:not(:is([hero-media], [hero-surface], lc-card, lc-next-step-card) *)`; each hero rule must out-weigh the component's own colour rule, asserted per class in `hero.band-ink.spec` as in 082):

| Component | Host light palette (rule 12 list) | Ink (rule 6 list; `*` rule 9) | Ring | Panel (`lc-panel-on-band`) |
|---|---|---|---|---|
| `lc-switch` | yes: track off `#d1d5db`, thumb | `.lc-switch-label`, `.lc-switch-help` | `.lc-switch:focus-visible` outline ink (FC `Highlight`); track inset 1 px ink (D-2), not when disabled | — |
| `lc-datepicker` | yes: field, icons, clear | `.lc-datepicker__label`, `__helper`, `__error` | field ring vs light fill (as 082) | `.lc-datepicker-calendar`, `.lc-datepicker-times` |
| `lc-combobox` | yes | `.lc-combobox__label`, `__helper`, `__error`; `.lc-combobox__required` → `inherit` | as 082 | `.lc-combobox__dropdown` |
| `lc-number-input` | yes: control, steppers, suffix | `.number-input__label`, `__helper`, `__error` | border + halo vs light fill | — |
| `lc-search-input` | yes: field, icon, clear | none (the description is sr-only) | as 082 | — |
| `lc-select` | (082) | (082) | (082) | `.lc-select__dropdown` |

## 4. States

| Item | default | hover | focus-visible | active / checked | disabled | loading / empty / error | overflow |
|---|---|---|---|---|---|---|---|
| B1 controls on band | light field, ink texts | field hover as page light | field: border + outline primary-500 vs the light fill (4.37, 082 rule); switch: ink outline 2 px off 2 | switch checked: primary-600 track + ink ring; panels light | as page (dimmed, exempt) | error text ink + red field border (082) | as page |
| B2 | — | head hover as today | head ring as today | — | — | no action: as today (geometry sum unchanged) | 24-char titles, 220 px actions at 360/390: action shrinks (min-width 0), chevron stays at its end |
| B3 | label side per input | — | track ring as today | — | as today | help text column follows the label | long German label wraps beside the track |
| B4–B6 | no ring | — | ring D-13 (card: card ring) | — | — | unknown id / no title: focus stays | — |
| B7 | room empty | plain rows no hover | never focused | — | disabled href rows keep their chevron | — | long label wraps before the amount |
| B8 | 44 px | as link | ring not clipped (radius sm, 4 px past edge) | — | — | — | German label wraps, starts at edge |
| B9 | lines muted | clickable row hover unchanged | row ring unchanged | — | — | empty array = none | 60-char line wraps in the term share; no overflow |
| B10 | natural ≥ 481 | — | — | — | — | loading keeps width | long label wraps inside |

## 5. Theming

| Element | Light | Dark | Contrast (computed, WCAG) |
|---|---|---|---|
| B1 texts on band (labels, help, error, `*`) | `--_lc-hero-ink` | same (fixed bands) | ≥ 4.58 dark bands (6.21 aurora), ≥ 10.57 pastels (082 grid) |
| B1 fields / panels | light palette | light palette (mixin) | field fill ≥ 4.38 on dark bands, border `#6b7280` ≥ 3.48 on pastels (082) |
| B1 switch track ring | ink, 1 px inset | same | before: off `#d1d5db` on pastel `#c1e3e9` **1.08**, checked `#1a6a79` on aurora `#0f3e47` **1.88**; ring = ink minima above; thumb `#fff` on `#1a6a79` 6.21 |
| B1 switch focus | ink outline | same | ≥ 4.58 / ≥ 10.57; FC `Highlight` |
| lc-switch FC (D-4c) | track `Canvas` + `CanvasText` border, thumb `CanvasText`; on: `Highlight` / `HighlightText` | same | before: 1.00 (all Canvas); system pairs by definition |
| B9 term line | `#5c6672` | `#93a4ad` | L 5.84 `#fff`, 5.58 `#f9fafb`, 5.30 `#f3f4f6` (hover); D 7.31 bg, 6.71 surface, 6.01 hover, 5.56 raised |
| D-13 title ring | `#208497` | `#84c7d4` | L 4.37 on `#fff`, 4.18 on `#f9fafb`; D 9.95 bg, 9.13 surface |
| AC-3 chrome map | `white` / `#ffffff` grounds → `--color-surface`; avatar `2px solid white` → `--color-surface`; `#fafafa`, `#f9fafb` → `--color-neutral-50` (flips in dark); `#6B7280` text → `--color-text-secondary`; `#9CA3AF` → `--color-text-tertiary`; container demo borders/fills → `--color-border-strong` / `--color-surface-secondary` (dashed keeps the demo); stack "Save" `#4f8ef7`/`white` → `--color-primary-fill` / `--color-on-primary`; drawer link `#eff6ff`/`#1d4ed8` → `--color-primary-subtle` / `--color-on-primary-subtle`; spacer `#e0f2fe` → `--color-primary-subtle` | follow theme | dev runs axe on each recoloured story |

No new tokens.

## 6. Accessibility

- **Focus methods:** `tabindex="-1"` only on the focused heading/title; never a new Tab stop. Card without title: the `role="button"` card is focused, named by `ariaLabel`; no `click`, no `cardClick`. Selectable timeline: the button and the roving stop move together.
- **B7:** reserved icon `aria-hidden` + `visibility:hidden`: not in the AX tree, not a target. **B9:** lines inside `dt` → "Kontoauszug Sparkasse Primärquelle für Umsätze, 1.234,56 €"; a clickable row's name (`aria-labelledby` term + value) includes the lines.
- **B3:** label hit area, 44 px row, `for`/`id` unchanged; DOM order = visual order in LTR and RTL.
- **B8:** below 44 px only by opt-in; JSDoc names the 24 px floor.
- **Forced colours:** band rules end in `Highlight` for rings (082 pattern); `lc-panel-on-band` only re-declares tokens (system colours win). Reduced motion: nothing animates newly.

## 7. Texts

No new built-in strings. Story texts (DE): „Mehr anzeigen“, „Kosten“, „Erneut versuchen“, „Kontingente“, „Beleg schließen“, „Auf die Warteliste“, „Datenlandkarte“, „Primärquelle für Umsätze“, „Benachrichtigungen per E-Mail“.

## 8. Stories

| Story | Expected ID | Args | Shows |
|---|---|---|---|
| Controls on the Band | `layout-hero--controls-on-the-band` | aurora + light primary, DE | switch (off, checked, help), datepicker, combobox (`required`), number-input, search-input, select; `fields-on-the-band` stays unchanged as the 082 guard |
| Header Action Wrap Chevron | `components-card--header-action-wrap-chevron` | 3 collapsible cards | „Kosten 2026“ (11) + 60 px icon button; „Datenlandkarte“ (14) + 140 px select; „Steuerbescheinigungen“ (21) + 220 px search |
| Label Side | `form-switch--label-side` | — | right/left × with/without help × off/checked, plus the same in a `dir="rtl"` block (DE labels „Benachrichtigungen per E-Mail“) |
| Focus Item After Show More | `data-display-timeline--focus-item-after-show-more` | DE, `headingLevel` 3 | „Mehr anzeigen“ appends 3, play: Enter → `focusItem(firstNewId)` |
| Focus Title After Retry | `layout-page-header--focus-title-after-retry` | DE, level 1 | page „Kosten“ in error → „Erneut versuchen“ → numbers, play: `h1` focused |
| Focus Clickable Card After Close | `components-card--focus-clickable-card-after-close` | DE | 3 untitled clickable quota cards with `lc-progress-ring` + `ariaLabel`; card 2 opens an inline receipt; „Beleg schließen“ → `focusTitle()` on card 2 |
| Reserve Chevron | `data-display-list--reserve-chevron` | `reserveChevron` toggle | mixed href/plain `lcListItem` rows ending in amounts, md + sm |
| Flush Link Height | `components-button--flush-link-height` | — | sm outline button beside a flush sm link, 3 rows: default (44), hook `calc(2.09375rem + 2px)` (35.5 = button, r1), hook `0` (33.5) |
| Full Width On Mobile | `components-button--full-width-on-mobile` | — | `lc-button` lg + `a[lcButton]` with `fullWidth="mobile"`, DE |
| Term Lines | `components-description-list--term-lines` | rows/stacked, md/sm | 1–3 lines, value + `<time datetime>`, leaders, clickable, a total, a 60-char line |

B11 needs no new story: `design-tokens-horizon--with-figure` (all widths) and `--desktop` at 360 sit at the minimum (measured ring top −24 / −12) and are the AC-23 surfaces; JSDoc/docs text of `_horizon.scss` says "+ 47 px".

## 9. Verification

| AC | How | Expected value |
|---|---|---|
| 1 | `hero.band-ink.spec` + `controls-on-the-band` 360/1280 L/D `--measure`, panels opened | texts ≥ 4.58 / ≥ 10.57, ring ink, track ring ink, panel bg `#fff` in dark |
| 2 | spec reach (band vs card) + `--compare` 083 baseline | 6 components' stories identical; `--forced-colors` rings Highlight |
| 3 | grep `style="[^"]*(#[0-9a-fA-F]{3,6}\b\|rgba?\(\|:\s*(white\|black)\b)` in `*.stories.ts` | only lines with the `user-supplied colour` comment |
| 4 | new card story at 360 and 390 | chevron row top = action row top; chevron right = head right |
| 5 | measure head ≥ 44, axe; `header-action-wrap` wide card hash identical at 1280 | — |
| 6 | unit test DOM order; `label-side` boxes; `--forced-colors` | right: label.left > track.right; left: label.right < track.left; RTL mirrored and checked thumb inside the track; FC track border `CanvasText` |
| 7–8, 13 | unit tests; play + `document.activeElement` | `H3` „…“ focused, `tabindex="-1"`; manifest lists methods |
| 9–10 | unit tests levels 1–3, no title | `H1` „Kosten“ focused |
| 11–12 | unit tests (4 cases, no `cardClick`) | card 2 `role=button` focused |
| 14–15 | unit test hidden icon; story `--measure` right edges | Δ 0 at 360/1280; baseline list stories identical |
| 16–17 | story measure, 1280 and 200 % root | row 2: link = button (35.5; 69 at 32 px root); row 3: 33.5; default 44 |
| 18–20 | unit tests; story 360/1024 | `scrollWidth = clientWidth`; dl baselines identical |
| 21–22 | story at 360/480/481/1280 | width = container at 360/480, natural at 481/1280 |
| 23–24 | `proto-horizon` measure on the 8 horizon stories + compare | ring top ≥ 1 everywhere; taller blocks identical |
| 25–26 | review + compat `EXPECT_IN_HTML`: `btn-full-width-mobile`, `lc-dl__term-line`, `lc-list__chevron--reserved` | — |

**Baseline** (main `aff0f38`, 3.59.0): `tmp/story-shots/083/baseline`, 1,740 shots = 434 stories (`baseline-ids.txt`) at 360/1280, L/D, no `--full`: select, switch, datepicker, combobox, number-input, search-input, hero, button, button-link, card, page-header, list, description-list, timeline, app-shell, horizon, and the AC-3 stories (container, popover, menu, avatar, stack, spacer, drawer, logo, provider-button, icon without *All Icons*). **Expected diffs only:** labelled switches in `form-switch--*` (D-4); `design-tokens-horizon--with-figure` 360/1280 and `--desktop` 360, `layout-app-shell--full-height-nav-horizon` 360 (+5) (D-12); the recoloured AC-3 stories (dark at least; light where a grey text or a coloured demo changes). Everything else identical, including `components-card--header-action-wrap`, `fields-on-the-band` and all list, dl, button, timeline, page-header stories.
