# Design 092 b5: side navigation placeholder, summary band, density on phones, hero, header, footer

- **Status:** ready for the build, frozen since the handoff in [log.md](log.md)
- **Spec:** [spec.md](spec.md) — AC-76 … 81, 86 … 88, 91, 92, each with AC-1 … 9, and the placeholder part of AC-73 ([design-b4.md](design-b4.md)). Builds on Part A of [design.md](design.md) (AC-20, 21, 24, 33) and on the package "frame" of [design-b2.md](design-b2.md) (AC-22, 23, 25, 26) and contradicts neither. AC-81 replaces some roomy figures of `design.md`: table in §3.
- **Change notes:**
  - 2026-12-27, after the build of part density ([review-density.md](review-density.md), points 1 and 2): the status table in §3 now has the values of the built stories. Before, they came from a mock that measured from another edge and had a button beside the greeting. No rule, margin or text changes.
  - 2026-12-27, after the build of part frame ([review-frame-hero.md](review-frame-hero.md), R-H1): §4 had left out the lines of `showGrid`, on which the highlighted part falls under 4.5:1. The title is large text there and needs 3:1, but not in a slim hero below 640 px (18 px bold). **New rule in §3 (AC-86, marked R-H1)**: no grid in that one case; with it a band in §6, a check in §7, and "4.5:1" instead of "4.65:1" for the texts (§4). §8 now names the header assertion that changes. No input, colour or other rule changes.
- **Measured on:** the static Storybooks of 4.0.0 and of Part A (20:06) in Chromium. The SCSS blocks below were put into their stories, new elements by script; those of hero, header, summary band and footer once more inside the kit's own sheets of `52d2e465`, compiled with the repository's Sass and scoped by Angular, with the same values (`tmp/092/b5/real-sheet.mjs`, `real-band.mjs`; shots in `tmp/story-shots/092/b5*`). Contrast comes from the kit's `Foundation` helper, for the 15 brand colours of `styles/band.spec.ts`. Rules are named by selector, because the lines move on the branch. "1280@200" is a 1280 px window with 200 % text (root 32 px).
- **Other engines:** WebKit 27.2 and Firefox 157 give the same: the status centred (Δ 0 to 0.5 px) or under the value (8 to 9 px), one column of figures at 360@200, the laptop and phone pair also in RTL, the highlight #b0e3ef. Both know `last baseline`, `1lh`, relative colours and `:has()`.

## 1. Approach

| AC | Decision |
|---|---|
| 76 | `expandedGroups` on `lc-sidenav-placeholder`, and one recursive group template with the sidenav's classes: groups at any depth, loading rows, and the class `--parent`, which the placeholder never set (even its collapsed rail was 1 px off in compact and 9 px in roomy) |
| 77 | Input `topHeight`: a shape of that height in the sidenav's own `.lc-sidenav__top` box. No slot, because its content would load with the first page and be drawn twice |
| 78 | Input `valueAriaLabel`, named as on `lc-bar-list`. No value slot: an `lc-money` there doesn't wrap and is cut at 200 % text (65.9 px past the band at 320 px, 25.9 px at 360 px) |
| 79 | Slot `[slot=status]` after the heading: its centre on the centre of the figures, under the value where both don't fit |
| 80 | No note is cut: only the texts change. One fix on the way: at 200 % text the names of the figures ran out of their tiles |
| 81 | All ten steps of both families take the values of `compact` below 768 px. With the two base steps alone the edge of AC-20 would jump from 17 to 30 px at 640 px |
| 86 | Input `titleHighlight` names a part of `title`; one colour per kind of ground, derived from the band, no colour hook |
| 87 | Hook `--lc-hero-title-font-size`, no `xl` step: a hook serves 46 px and every larger value, a step only one |
| 88 | Input `mediaLayout="overlap"`, CSS only, the same arrangement at every width, so no breakpoint has to agree with AC-22 |
| 91 | Input `linksAlign`, CSS only, no DOM change. Plus a gap fix for both arrangements: Part A's 40 px edge pushed the German row at 1024 px onto two rows |
| 92 | Hook `--lc-footer-bg`, read in each of the four variant rules |

**Readings of the spec.** AC-78: "a projected `lc-money` is read once" is checked in `[slot=status]` and in the default slot; for the value itself `formatMoney()` returns both strings. AC-81: the rule doesn't have to redeclare `--lc-section-gap`; it is declared on the same element and follows (22.4 px measured). AC-88: the pair is exactly two elements with `hero-media`, the laptop first. AC-91: "falls back to the `start` arrangement" means the same rows, widths and heights as with `start`; the links keep the end of their own row, because CSS can't tell that a flex row wrapped and a script would move it after the first paint.

## 2. Public API

| Kind | Name | Type | Default | JSDoc |
|---|---|---|---|---|
| input, sidenav-placeholder | `expandedGroups` | `readonly string[]` | `[]` | Ids of the open groups, at any depth, as on `lc-sidenav` (since 4.1); the groups around the current item are open anyway. One-way here. |
| input, sidenav-placeholder | `topHeight` | `string` | `''` | Height of what stands in `[sidenav-top]` of `lc-sidenav`, e.g. `'40px'` or `'2.5rem'` (since 4.1): draws a shape of that height above the rows. Empty: no room. Follows `--lc-sidenav-top`; not shown on the collapsed rail. |
| input, summary-band | `valueAriaLabel` | `string` | `''` | Spoken text of the value, for an amount or a short form (since 4.1): `€1,236` is read as "1,236 euros". The shown value is then hidden from assistive technology. `formatMoney()` returns both texts. |
| slot, summary-band | `[slot=status]` | — | empty: no box | A status beside the value (since 4.1): an `lc-badge` (`[wrap]="true"` for more than two words) or `<span slot="status"><lc-status-dot tone="success" /> On track</span>`. It goes under the value where both don't fit. |
| input, hero | `titleHighlight` | `string` | `''` | The part of `title` in a second colour (since 4.1), e.g. `for the roof.` of "More green for the roof.". If it isn't part of the title nothing is coloured; if it occurs more than once, the last one is. Colour only: the heading stays one text. |
| input, hero | `mediaLayout` | `HeroMediaLayout` = `'flow' \| 'overlap'`, exported | `'flow'` | How the elements in `[hero-media]` stand (since 4.1): `flow` one below the other; `overlap` for exactly two, a laptop and then a phone, the phone over the laptop's lower start corner. The laptop takes 90 % of the media's width, the phone 10rem, at least 27 % and at most 36 %; `--lc-device-frame-width` on a frame sets its own. |
| CSS hook, hero | `--lc-hero-title-font-size` | length | the step of `size` | Size of the title at every width (since 4.1), e.g. `clamp(1.75rem, 4.2vw, 2.875rem)`. Set it on the hero, not on the page: it is inherited. Use a `clamp()`; a fixed large size takes many lines on a phone. |
| input, header | `linksAlign` | `HeaderLinksAlign` = `'start' \| 'end'`, exported | `'start'` | Where `navItems` stand from 1024 px (since 4.1): after the brand, or with `end` at the end of the bar before the end group. The tab order stays; below 1024 px the links have a row of their own as before. |
| CSS hook, footer | `--lc-footer-bg` | `background` value | the ground of `variant` | Ground of the footer in every variant (since 4.1): a colour or gradient, on the footer or any ancestor. The text keeps the variant's colour: use `primary` or `dark` on a dark ground, `default` or `neutral` on a light ground that follows the theme. |
| measures | `--lc-gap*`, `--lc-card-padding*` | — | — | In `roomy` the values of `compact` below 768 px (since 4.1). |

On the placeholder also `collapsedSections` (b4), `groupLinks` and `reserveIcon` (b2); their JSDoc is there.

**Default rendering unchanged:** each class, span and attribute appears only with its input. The box of `[slot=status]` is always in the DOM and `:empty` takes it out, as the action's box. Exceptions in §8.

## 3. Rules per AC

### AC-76, 77 and the heading of AC-73: `sidenav-placeholder`, `sidenav/_sidenav-docked.scss`

One recursive `ng-template` as in the sidenav (context `item`, `level`, `optionalIcon`):

```html
<!-- only with topHeight, between the logo and the nav -->
<div class="lc-sidenav__top"><span class="lc-sidenav-placeholder__shape lc-sidenav-placeholder__top" [style.height]="topHeight()"></span></div>

<!-- a group -->
<div class="lc-sidenav__nav-item-row"><div class="lc-sidenav__nav-item lc-sidenav__nav-item--parent">icon, label</div></div>
<div class="lc-sidenav__nav-children">                         <!-- when open, not on the collapsed rail -->
  <!-- each child: a group → this template, else --> <div class="lc-sidenav__nav-item">icon, label</div>
  <div class="lc-sidenav__nav-loading">icon, label</div>       <!-- childrenLoading -->
</div>
```

- Open: `expandedGroups` and `currentItemParents(…)` together. A group: `isNavigationGroup(item)`. In a section the icon shape needs an `icon` (or b2's `reserveIcon`), elsewhere it always stands.
- An item's `action`, `hint` and `badge` and a section's `action` need no shape (0 px). Heading of a foldable section: b4, AC-73.

| Into `_sidenav-docked.scss` | From |
|---|---|
| mixin `top` | `.lc-sidenav__top` with `:empty`, the nav after a filled slot, transparent, both collapsed rules. The two `.lc-sidenav--drawer` rules stay in `sidenav.component.scss`, after the include. In the placeholder it stands right before `items-sm-boxes` |
| box of `.lc-sidenav__nav-loading` | `sidenav.component.scss`; its `sm` rule from `items-sm-rest` to `items-sm-boxes` |
| text sizes, so that rows grow with the text | `.lc-sidenav__nav-item` → `var(--lc-text)`; `.lc-sidenav__nav-children .lc-sidenav__nav-item` and `.lc-sidenav__nav-loading` → `var(--lc-font-size-sm)` (AC-24's rules) |
| toggle of the foldable heading | b4, AC-73 |

```scss
.lc-sidenav-placeholder__top { border-radius: var(--lc-radius-control); }
// The bar stands in the middle of one line of the row's text: rows grow with the text as the sidenav's do.
.lc-sidenav-placeholder__label { height: 10px; margin-block: calc((1lh - 10px) / 2); }
```

Measured with loose items (action, hint, badge), groups three levels deep, a loading group, sections with a group, without icons and foldable: **0.00 px** for top, height and icon start of every row, nav `scrollHeight` and host height in all 48 cases (1024, 1280 × compact, roomy × default, `sm`, transparent, collapsed × no top, 40 px, 40 px with the hook); again on Part A's rules at 1280 and 1280@200. In 4.0.0 rows were up to 323 px (default) and 465 px (roomy, transparent) off.

| Top of the first row, sidenav = placeholder, compact · roomy | no top | 40 px | 40 px, `--lc-sidenav-top: 12px` |
|---|---|---|---|
| default | 8 · 8 | 74 · 84 | 69 · 74 |
| `itemSize="sm"` | 8 · 8 | 65 · 70 | 60 · 60 |
| transparent | 48 · 48 | 74 · 84 | 69 · 74 |
| collapsed | 8 · 8 | 8 · 8 | 8 · 8 |

### AC-78, 79, 80 `summary-band`

```html
<!-- in `words` -->
<span class="lc-summary-band__value" [class.lc-summary-band__value--lg]="valueSize() === 'lg'" [attr.aria-hidden]="valueAriaLabel() ? 'true' : null">{{ value() }}</span>
@if (valueAriaLabel()) { &ngsp;<span class="lc-summary-band__spoken">{{ valueAriaLabel() }}</span> }
<!-- after the heading's @switch, before the bar; on one line, so that it is :empty -->
<div class="lc-summary-band__status" [class.lc-summary-band__status--lg]="valueSize() === 'lg'"><ng-content select="[slot=status]" /></div>
```

```scss
.lc-summary-band__status {
  --_value: var(--lc-summary-band-value-font-size, 1.5rem);   // as the value: --lg 2.25rem, from 640 px 1.75 and 2.75rem

  display: flex; align-items: center; min-width: 0; max-width: 100%; margin-block: 6px 4px;
  font-size: var(--lc-text); line-height: var(--lc-line-height-normal);

  &:empty { display: none; }
  // As tall as the figures: its lower edge is the box's last baseline, so the status is centred on them.
  &::after { content: ''; block-size: calc(0.7 * var(--_value)); }
}
.lc-summary-band__text:has(> .lc-summary-band__status:not(:empty)) {
  display: flex; flex-wrap: wrap; align-items: last baseline; column-gap: 12px;

  > :not(.lc-summary-band__heading, .lc-summary-band__status) { flex: 1 0 100%; min-width: 0; }
}
// Two columns as before; one where a name of 6.5rem no longer fits. `[data-count='1']` and the steps from 640 px stay.
.lc-summary-band__figures { grid-template-columns: repeat(auto-fit, minmax(max(min(100%, 6.5rem), calc(50% - 6px)), 1fr)); }
```

`.lc-summary-band__spoken` is written like `.lc-money__spoken` (visually hidden, `user-select: none`).

| Status, centre Δ to the figures (gap 12 px) or px under the value | 320, 360 | 768 | 1024, 1280 | 360@200 · 1024@200 · 1280@200 |
|---|---|---|---|---|
| `lg`, split, badge "Im Plan" 63×22 | beside, 0.8 | beside, 0.7 | beside, 0.2 | under, 10.2 · under, 14.8 · beside, 0 |
| `lg`, split, badge "360 € unter Oktober" 145×22 (EN "€360 below October" 145.7) | under, 8.2; 17 to the bar | under, 11; 19.8 to the bar | beside, 0.1 | under, 8.3, two lines 253×76.5 · under, 14.8 · under, 14.8 |
| `md` greeting, badge "1 Projekt verzögert" 135×22 | under, 7.1; 4 to the note | beside, 0.6 | beside, 0.1 | under, 8.3 · beside, 0 (under with a button beside the text) · beside, 0 |
| `md` greeting, dot with text | under, 6; 4 to the note | beside, 0 | beside, 0 | under, 6 · beside, 0 · beside, 0 |

Beside the value it adds no height (164.6 and 175.7 px at 1280 px, 296.8 px at 360 px, as without); under it 35 px (`lg`) or 33 px (`md`) at 360 px. RTL mirrored, forced colours the same geometry.

| Note of two German sentences (91 and 93 characters) | 320, 360 | 360@200 | 320@200 | 1024, 1280 |
|---|---|---|---|---|
| lines, height, scroll/client | 3, 58.5 px, 59/59 | 5, 195 px, 195/195 | 7 and 6, 273/273 and 234/234 | 1 or 2, 19.5 or 39 px |

Texts: `note` JSDoc and argType "Text below the value and the bar; it wraps over as many lines as it needs"; the story says "a text below" and "the default slot (a hint, below the figures)"; the class doc names `[slot=status]`.

Figures at 200 % text: names ran 6.8 px (360) to 46.9 px (320) past their tiles and amounts broke inside the number; now nothing leaves its tile. At 100 % text columns and heights are the same (16 of 16 shots identical); 125 %: two columns at 360, one at 320; from 150 % one column.

### AC-81 `styles/_measures.scss`, `_foundation.scss`

```scss
// _measures.scss: one mixin for the ten steps, used by `compact` and by `roomy` on a phone
@mixin spaces-compact {
  --lc-gap-xs: 4px; --lc-gap-sm: 7px; --lc-gap: 14px; --lc-gap-lg: 24px; --lc-gap-xl: 32px;
  --lc-card-padding-xs: 8px; --lc-card-padding-sm: 12px; --lc-card-padding: 17px; --lc-card-padding-lg: 24px; --lc-card-padding-xl: 32px;
}
// _foundation.scss, in the block for (max-width: 767.98px)
[data-lc-density='roomy'] { @include measures.spaces-compact; --lc-title: 1.6875rem; }
```

| px: gap xs · sm · base · lg · xl · `--lc-section-gap` · card padding xs · sm · base · lg · xl | 320, 360, 640, 767 | 768, 1024, 1280 |
|---|---|---|
| `compact`, unchanged | 4 · 7 · 14 · 24 · 32 · 22.4 · 8 · 12 · 17 · 24 · 32 | the same |
| `roomy` 4.0.0 | 6 · 10 · 20 · 28 · 40 · 32 · 10 · 14 · 22 · 30 · 40 | the same |
| `roomy` 4.1 | as `compact` | as 4.0.0 |

A roomy part of a compact page equals a roomy page, and the other way round. Below 768 px the densities differ only in `--lc-heading` (17, 16), `--lc-title` (27, 23) and `--lc-cell-padding` (8, 5), which belong to neither family.

**Lines of `design.md` this replaces, roomy below 768 px only:**

| Line | Was | Now |
|---|---|---|
| 57, JSDoc of `--lc-content-padding-inline` (also in `container`, `header`, `sizes-motion.mdx`) | roomy 22 / 30 / 40 from 0 / 640 / 1024 px | roomy 17 / 24 / 30 / 40 from 0 / 640 / 768 / 1024 px |
| 163 (320, 360) · 164 (767) | 17 (22) all · 24 (30) all | 17 (17) all · 24 (24) all |
| 165, 166 (768 · 1024, 1280) | 24 (30) · 32 (40) | the same |
| 190, 191, 193, column roomy at 360 px | 23 · 23, 31, 23 | 18 · 18, 26, 18 (192 stays 9; 1280 px stays) |
| 348, 354, 358 (AC-20, 33, 37) | 18 (23) px | 18 (18) below 768 px, 18 (23) from there |

Texts that name roomy distances: `docs/spacing.mdx` (both tables, paragraph "Density"), `docs/sizes-motion.mdx` l. 51, `docs/full-height-layouts.mdx` l. 173, `docs/moving-to-4.mdx` l. 267 (30 px from 768 px); JSDoc of `app-page` l. 64, 117 · `container` l. 30 · `header` l. 133 · `page-header` l. 35, 224; stories `app-shell` l. 165, 180 · `container` l. 46, 190 · `footer` l. 523 · `checkbox-group` l. 47 · `radio-group` l. 36 · `stack` l. 24 · `next-step-card` l. 684 · `card` `DENSITY_PADDINGS` (prints 30 / 22 / 14 / 10) and its text (lines at d652e88b).

### AC-86, 87, 88 `hero`

```html
@if (titleParts(); as t) {
  @switch (headingLevel()) { … the six cases, each with #titleEl and {{ t.before }}<span class="hero__title-highlight">{{ t.part }}</span>{{ t.after }} … }
} @else { … the @switch of 4.0.0 … }
```

`titleParts` is `null` when the text isn't found (`lastIndexOf`). The branch stands outside the headings: two checks of `check-angular-majors.mjs` read the title directly between the tags, so no comment node may stand there. No white space between the parts.

```scss
.hero { --_highlight: oklch(from var(--lc-band-2) calc(0.885 + 0.35 * max(0, c - 0.12)) min(c, 0.055) h); }
:host(.lc-band--bright) .hero { --_highlight: oklch(from var(--lc-band-2) 0.34 min(c, 0.12) h); }
.hero--light { --_highlight: oklch(from var(--_tint) 0.44 c h); }
.hero__title-highlight { color: var(--_highlight); }
// R-H1, right after the rule of the 56 px tiles, whose weight is the same. A slim title is 18 px bold below
// 640 px, no large text: on the grid's lines the highlight falls under 4.5:1.
@media (max-width: 639.98px) {
  .hero--slim.hero--grid:has(.hero__title-highlight)::before { display: none; }
}

.hero__title { font-size: var(--lc-hero-title-font-size, var(--_title)); }

.hero--media-overlap .hero__media:not(:empty) { display: grid; grid-template-columns: minmax(0, 1fr); }
.hero--media-overlap .hero__media > ::ng-deep * { grid-area: 1 / 1; }
.hero--media-overlap .hero__media > ::ng-deep :first-child { justify-self: end; align-self: start; margin-block-end: 8%; }
.hero--media-overlap .hero__media > ::ng-deep :nth-child(2) { justify-self: start; align-self: end; margin-block-start: 14%; }
// Specificity 0: a frame's own `--lc-device-frame-width` wins.
:where(.hero--media-overlap .hero__media) > ::ng-deep :where(:first-child) { --lc-device-frame-width: 90%; }
:where(.hero--media-overlap .hero__media) > ::ng-deep :where(:nth-child(2)) { --lc-device-frame-width: clamp(27%, 10rem, 36%); }
```

| Title size (px at 320, 360, 768, 1024, 1280, 1920) | |
|---|---|
| unset, `md` | 28 · 28 · 36 · 44 · 44 · 44 |
| `clamp(1.75rem, 4.2vw, 2.875rem)`, the 46 px of the request | 28 · 28 · 32.3 · 43 · 46 · 46 (56 at 200 % text) |
| `clamp(2.25rem, 6vw, 4.5rem)`, larger than `lg` | 36 · 36 · 46.1 · 61.4 · 72 · 72 |

"Dachbegrünungsförderprogramme für Wohnungsgesellschaften." hyphenates and nothing overflows in 52 cases (320 … 1920, both text sizes, start and centred).

```
360 px                         from 1024 px, right column
┌──────────────────────────┐   ┌───────────────────────────────┐
│   ┌────────────────────┐ │   │    ┌────────────────────────┐ │
│   │ laptop 90 %        │ │   │    │ laptop 90 %, at the end│ │
│ ┌─┴───┐                │ │   │ ┌──┴───┐                    │ │  14 % of the width
│ │phone├────────────────┘ │   │ │phone ├────────────────────┘ │
│ │     │                  │   │ │      │                      │  at least 8 % below
│ └─────┘                  │   │ └──────┘                      │
└──────────────────────────┘   └───────────────────────────────┘
```

The phone covers the laptop by its own width less a tenth of the media box.

| Case | Media box | Laptop | Phone | Overlap | Phone's top | Below the laptop |
|---|---|---|---|---|---|---|
| 320 · 360 | 248 · 288 | 223.2 · 259.2 | 89.3 · 103.7 | 64.5 · 74.9 | 34.7 · 40.3 | 88.6 · 102.9 |
| 768 … 1920, default 23rem | 368 | 331.2×205 | 132.5×285 | 95.7 | 51.5 | 131.5 |
| 1280, `--lc-hero-media-width: 37rem` | 592 | 532.8×331 | 160×344.7 | 100.8 | 82.9 | 96.5 |
| 1440, 1920, 40rem | 640 | 576×358 | 172.8×372.4 | 108.8 | 89.6 | 104 |
| centred 360 · from 1024 | 320 · 368 | 288 · 331.2 | 115.2 · 132.5 | 83.2 · 95.7 | 44.8 · 51.5 | 114.4 · 131.5 |
| 360@200 · 1280@200 | 216 · 615 | 194.4 · 553.5 | 77.8 · 221.4 | 56.1 · 159.9 | 30.2 · 86.1 | 77.2 · 219.9 |

Together with the highlight, a `clamp()` title, a fluid media width and AC-22's rule (17 cases): ±0.1 px, both frames inside, overflow 0, RTL mirrored, centred Δ 0; a phone with its own 176 px wins. Docs: `size="sm"` for the phone.

**Alert in the centred body** (answer to point 2 "For the designer" in [build-a.md](build-a.md)). It takes the place of the form after sending, so Part A's zero-weight rule for forms covers it; `lc-alert` itself doesn't change and nothing moves outside the hero:

```scss
:where(.hero--align-center .hero__body) ::ng-deep :where(form, fieldset, .lc-alert--with-icon) { text-align: start; }
```

In the demo's closing hero the title then starts beside the icon: x 439 instead of 619.7 at 1280 px, 113 instead of 159.7 at 360 px, mirrored in RTL, the same at 200 % text. No box moves, and a class of the app on the alert wins. An alert without an icon stays centred.

### AC-91 `header.component.scss`, inside `@media (min-width: 1024px)`

```scss
// Gives its second gap back. After `flex: 1`, which `header.large-text.spec.ts` pins as the first declaration.
.lc-header--has-nav .lc-header__spacer { flex: 1; margin-inline-start: calc(-1 * var(--_lc-header-gap)); }

.lc-header--links-end {
  .lc-header__nav--inline { flex: 1 1 auto; justify-content: flex-end; }
  .lc-header__nav--inline .lc-header__nav-list { justify-content: flex-end; }
  .lc-header__spacer { flex: 0 0 0; }   // after the rule above, the same weight
}
```

**Gap fix.** The zero-width spacer cost a second gap. On Part A the German row of `one-row-at-1024-de` needs 951.2 of 944 px and takes two rows (109 px). With the fix it needs 931.2 px: one 57 px row, 12.8 px free as in 4.0.0 (rows B and C 52.8 and 68.4). In `compact` 68.9 px stay free, 2 fewer than in 4.0.0. This answers point 1 in `build-a.md`, which proposes the same rule, and the question c8c2a2f7 left open. Where a row fits nothing moves: 14 of 14 shots of the stories with `navItems` identical at 1024 and 1280 px.

| `end`, five German links, end group 333.8 px | roomy 1024 · 1280 · 1920 | compact 1024 · 1280 · 1920 |
|---|---|---|
| links | 189.2…630.2 · 445.2…886.2 · 1085.2…1526.2 | 231.3…672.3 · 487.3…928.3 · 1127.3…1568.3 |
| end group | 650.2…984 · 906.2…1240 · 1546.2…1880 | 686.3…992 · 942.3…1248 · 1582.3…1888 |

One gap (20, 14 px) before the end group, one 57 px row, overflow 0, the end group's edge on AC-20's edge (40, 32 px, Δ 0), RTL mirrored.

| Other cases | `end` |
|---|---|
| larger text | the rows of `start`: 1024@125 two rows, 109 px; 1024@200 203 px; 1280@200 147 px; 1920@200 one row, 89 px. A wrapped row of links ends above the end group |
| `[slot=middle]` | links, middle, end group, one gap each (1280, 1920). `lc-tabs` there share the free room with the links and keep their width |
| no brand (also AC-23's `showLogoOnDesktop="false"`) | the same positions as with a brand |
| no `navItems`, e.g. while they load | nothing changes, with or without a brand (32 stories × 360, 1024, 1280 px) |
| `contentWidth="xl"` | the end group ends on the page column: 992, 1248, 1568 |
| shell with `navPlacement="full-height"`, 36 px account button | links 509…950 · 765…1206 · 1405…1846, end group …1000 · …1256 · …1896, one 64 px row. At 1024 px the bar is 760 px wide: five German links fit beside an end group of up to about 150 px, with a wider one they take a second row, as with `start` |

Texts, replacing those of c8c2a2f7 (a second row up to 1031 px, 33 and 48 px free): story `one-row-at-1024-de`: A "needs 931 of the 944 px that a 1024 px window leaves it (since 4.1 the sides are 40 px in `roomy`), so 13 px are free", B and C "leaves 53 and 68 px free", each one 57 px row; class JSDoc: "needs 891 instead of 931 of the 944 px it has in a 1024 px window", without the sentence on the second row; the spacer's comment: from 1024 px with links it gives one of its two gaps back.

### AC-92 `footer.component.scss`

```scss
// `--lc-footer-bg` (since 4.1) replaces the ground in every variant. Read here, never declared, so it works from an ancestor.
&--default { background: var(--lc-footer-bg, none); }
&--primary { background: var(--lc-footer-bg, linear-gradient(112deg, var(--lc-band-1), var(--lc-band-2))); }
&--dark { --lc-band-color: var(--lc-ground-0); background: var(--lc-footer-bg, var(--lc-ground-0)); }
&--neutral { background: var(--lc-footer-bg, var(--lc-sunken)); }
```

`default` gets a rule of its own: `component-pairs.spec` rates a rule that sets text and ground together. Unset: 56 of 56 shots of the 14 footer stories identical.

## 4. Theming (computed; no new token)

**Status on the band** (light = dark, lowest of both ends and the glow):

| | default brand | 15 brands |
|---|---|---|
| text beside a dot · label, note | 6.7 · 5.86 | 5.98 · 5.23 |
| badge text: success · warning · danger · info · pending · neutral · primary | 7.32 · 7.34 · 7.35 · 7.35 · 7.33 · 8.49 · 5.26 | 6.8 · 6.82 · 6.82 · 6.82 · 6.81 · 7.88 · 5.22 |
| dot (3:1): the same tones | 4.37 · 3.91 · 4.07 · 4.36 · 4.42 · 4.34 · 6.7 | 3.9 · 3.49 · 3.63 · 3.89 · 3.94 · 3.87 · 5.98 |

**`titleHighlight`**, 4.5:1 at every size on the ground itself; only on the lines of `showGrid` the 3:1 of large text (from 24 px, or 18.66 px bold):

| Ground | Cases | Lowest |
|---|---|---|
| dark bands: both ends and the glow | 15 brands and 11 hero colours | 4.65 (magenta, glow) |
| bright bands: `warning`, accents 2 and 4 | 5 | 4.71 (accent 2); painted on `aurora` 4.63, between its ends |
| light hero, tints of 6 to 20 % | 31 | 4.71 (black, 20 %) |
| `showGrid`, a line at full strength on the glow | 15 brands and both values of the accents | 3.91; 3.24 in the pixels where two lines cross (painted the same). A slim title below 640 px isn't large text, so it stands without the grid (§3), on the band as in the first row |

So the texts promise "at least 4.5:1 on every colour of the hero; on the thin lines of `showGrid` at least 3:1, because the title is large text there".

Rendered, the same in both themes: primary, aurora #b0e3ef · success #c5e3c2 · info #cae2ff · neutral #c8dde8 · warning #5a2a00 · accents 1 … 6 #b0e4ee #671700 #ddd8ff #5a2a00 #c6e0ff #fed1e0. Light hero: primary #015d6c, neutral #45555e, success #266221, info #004cae, warning #784500. Beside the ink it is a quiet second colour (1.25 to 1.47:1), so nothing may depend on it.

**Footer grounds of the story**, `ink` (titles, hover, current) · `ink-2` (text, links, copyright):

| Variant and ground, set on an ancestor | Light | Dark | Lowest of 15 brands |
|---|---|---|---|
| `dark`, `var(--lc-frame)` | 13.3 · 11.64 | 16.04 · 14.04 | 12.43 · 10.88 |
| `primary`, `linear-gradient(112deg, #12353d, #1f3d2b)` | 11.92 · 10.44 | the same | the same |
| `default`, `var(--lc-selected)` | 15.04 · 6.63 | 8.19 · 5.59 | 8.18 · 5.58 |
| `neutral`, `light-dark(#e7f1ea, #1f3f3a)` | 15.14 · 6.67 | 10.32 · 7.05 | the same |

Focus ring at least 4.56. The wrong pair falls to 1.0–2.1:1, so the docs name the variants. `--lc-band-1` and `-2` exist only on a band, not on an ancestor. With `data-lc-frame="light"` `--lc-frame` is a light tint in the light theme: `default` goes with it (15.22 · 6.7).

## 5. States, accessibility, texts

| Point | |
|---|---|
| Forced colours | badge with a system border, dot with its word; highlight and title both the system's text colour; every footer ground becomes the system's and a gradient is dropped (titles 21:1, links ≥ 13.99). A picture as ground stays, so the docs recommend a colour or gradient |
| Names | heading "Im November übrig 12.360 Euro", the status is read after it and isn't part of it; hero heading = `title`, read once; header `aria-current` and `navAriaLabel` as before |
| Keyboard | no new stop: the placeholder stays `inert` and `aria-hidden`; the header's DOM and tab order don't change |
| Motion, server | none added; everything is CSS or a class in the prerendered HTML |
| Long content | status wraps with `[wrap]`, an unknown `titleHighlight` colours nothing, a third element in `overlap` isn't supported |
| Texts | no new built-in string. Samples EN / DE: "On track" / „Im Plan“, "€360 below October" / „360 € unter Oktober“, "1,236 euros" / „1.236 Euro“, "Everything that keeps your projects running. Connected and at a glance." / „Alles, was eure Projekte am Laufen hält. Verbunden und auf einen Blick.“ |

## 6. Stories

| ID | Shows |
|---|---|
| `navigation-sidenav-placeholder--open-groups` | 76: beside the real one, groups three levels deep, a loading group, a group in a section; args `density`, `itemSize`, `variant`, `collapsed` |
| `navigation-sidenav-placeholder--top-slot` | 77: 40 px search trigger, with and without `--lc-sidenav-top` |
| `navigation-sidenav-placeholder--swap` | 76, 77: `@defer (on timer(1500ms))` with open groups and top content |
| `data-display-summary-band--status-beside-the-value`, `--status-beside-the-value-de`, `--status-narrow-de` (328 px) | 79: badge short and long, dot with text, `lg` and `md` |
| `data-display-summary-band--spoken-value` | 78: a string and `formatMoney()`; an `lc-money` in the default slot |
| `data-display-summary-band--long-note-de` (328 px, arg `textSize`) | 80, and the figures at 200 % text |
| `design-tokens-density--measures`, `--side-by-side` (text: below 768 px) | 81 |
| `layout-hero--title-highlight-de`, `--title-highlight-on-every-band` | 86: every `color` and accent, bright bands, light hero, and last a slim `aurora` hero with `showGrid` (R-H1: no lines below 640 px) |
| `layout-hero--title-size-of-your-own-de` | 87: 46 px and 72 px, a long word |
| `layout-hero--media-overlap-de`, `--media-overlap-centered`, `--media-overlap-rtl` | 88 |
| `navigation-header--links-at-the-end-de` (args `linksAlign`, `density`), `--links-at-the-end-rtl` | 91: five links, "English", "Frühzugang anfragen" |
| `layout-app-shell--header-links-at-the-end` | 91 with `navPlacement="full-height"` |
| `layout-footer--ground-of-your-own` | 92: the four rows of §4, each with the reason for its variant |

The stand-in screenshots of `device-frame.stories.ts` (`shot()`, `HOME`, `DESKTOP` …) move to `src/testing/stand-in-shots.ts`; both stories files import them. `tsconfig.lib.json` already leaves `src/testing/` out of the library build.

**Demo:** (a) `shell/public-shell.ts`: `linksAlign="end"`. (b) `start-page.html`: `titleHighlight` "for the roof." / „fürs Dach.“ (a key in `sample.ts` beside `startLine`). (c) `overview-page.html`: `<lc-badge slot="status" tone="warning">` "1 project delayed" / „1 Projekt verzögert“ beside the greeting, and the note without that part ("Tuesday, 17 November 2026 · 1 invoice is overdue." / „Dienstag, 17. November 2026 · 1 Rechnung ist überfällig.“). (d) The public pages are `roomy` and follow AC-81 by themselves. `Demo: none` for the placeholder (excluded in `coverage.ts`), `valueAriaLabel` (no amount as a value), `overlap` (the start page shows a live preview of the workspace; a second one would repeat it), the title's size and the footer's ground (hooks). The coverage rows exist. Check: `story-shots.mjs --demo --routes=/,/overview --langs=en,de --widths=360,1024,1280 --axe`.

## 7. Verification

| AC | How | Expected |
|---|---|---|
| 73, 76 | U: open set, same rows as the sidenav, loading row; S `--open-groups`, `--swap` × 1024, 1280, both densities, `sm`, transparent, collapsed; 1280@200 | Δ 0 px for every row's top and height, icon start, nav `scrollHeight`, host height; the six old stories identical |
| 77 | U: box only with `topHeight`, host `aria-hidden` and `inert`, nothing focusable; S `--top-slot` in the same cases; prerendered HTML | table in §3, ±0 px |
| 78 | U and AX tree of `--spoken-value` | "Left in November 1,236 euros", "€1,236" not read; without it the elements, attributes and text of 4.0.0 |
| 79 | S × 320, 360, 768, 1024, 1280, 360@200, 1280@200, EN, DE, RTL, forced colours; U empty slot; C `band.spec.ts` | centre Δ ≤ 1 px and 12 px gap beside, else under; inside the text box; overflow 0; the four old stories identical |
| 80 | S `--long-note-de` × 320, 360, 360@200; D | `scrollHeight` = `clientHeight`; no figure text past its tile |
| 81 | U `foundation.spec.ts`: ten steps on a phone; S `design-tokens-density--measures`, `layout-container--one-edge` × 320, 360, 767, 768, 1024, 1280 | tables in §3; edge 17 · 17 · 24 · 30 · 40 · 40 |
| 86 | U: split, last occurrence, not found, heading level; C: `band.spec.ts` reads the three formulas from the sheet and rates them for all brands and hero colours and the light tints up to 20 % | ≥ 4.5:1; heading text = `title` |
| 86, R-H1 | U: the rule of §3 stands after the one of the grid; C: `band.spec.ts` rates the highlight on `--lc-band-tile` over the three grounds; S the slim band of `--title-highlight-on-every-band` × 360, 639, 640 px, light and dark | C ≥ 3:1 (lowest 3.91); `::before` has `display` none · none · block; `aurora-slim`, `aurora-grid` and `curved-edge-colors` stay hash-equal |
| 87 | S × 320 … 1920, 360@200; hash of the old hero stories | §3; overflow 0; identical |
| 88 | S × 360, 1024, 1280, 1920, 360@200, 1280@200; compat: class in the prerendered HTML | table ±1 px; both frames inside the media box |
| 21 (A) | Demo `/`, closing hero after sending × 360, 1280, RTL, 360@200 | alert's title and text start at its text box; forms as before |
| 91 | U: class only with `end`, DOM order; S × 360, 1024, 1280, 1920, RTL, 1024@125, 1280@200, no `navItems` | table ±0.5 px; edge Δ 0; `one-row-at-1024-de` one 57 px row at 1024 px |
| 92 | U: hook read, never declared; S × light, dark, forced colours; C §4 | the ground in all four variants; old stories identical |

## 8. Assertions, exceptions to AC-6, *Resolution*, backlog

- **Assertions that change:** `sidenav-placeholder.component.spec.ts` (`boxes()` no longer ignores `--parent`, its class list gains `top`, `nav-loading`, `section-title--foldable`, `section-toggle`); `hero.heading-focus.spec.ts` (the title's `font-size` reads the hook); `header.phone-end-slot.spec.ts` (the row's gap is used five times instead of four, because the spacer gives one back). None in footer, summary band, and none for AC-81 (`foundation.spec.ts` gains one).
- **Exceptions, each for *Changed* or *Fixed*:** (1) roomy below 768 px: `design-tokens-density--side-by-side`, `--part-of-a-page`, `--measures`, `components-card--page-card-large-text`, `--density-paddings-large-text`, `form-assignment--roomy-density`, `feedback-next-step-card--field-large-text`, `layout-toolbar--density-cascade`, and with AC-20 every roomy header, container and footer; identical at 1280 px. (2) A header with links has the room of 4.0.0 in `roomy` and 2 px less in `compact` (the sides take 20 and 16 px, the gap gives 20 and 14 back); in `lc-app-shell`, whose sides stay, it gains the gap. (3) The placeholder's groups, collapsed rail and rows at larger text have the sidenav's boxes. (4) The figures stand one below the other from 150 % text at 360 px.
- **Changelog draft in `build-a.md`, sentences that change:** side edge "(roomy 17, 24, 30 and 40 px from 0, 640, 768 and 1024 px)" · table edge "18 px (roomy 23 from 768 px)" · *Compatibility* "by up to 8 px (roomy 13)", because a roomy footer goes from 30 to 17 px on a phone · header with `navItems`: "has 2 px less room from 1024 px in `compact` and as much as before in `roomy`", without the second row and the hooks.
- **For *Resolution* (spec-writer's file):** AC-80: "No note is cut in 4.0.0: two German notes of 91 and 93 characters take 3 lines, 58.5 px (59/59) at 360 px and 5 lines, 195 px (195/195) at 200 % text; only the texts said 'one line'." AC-88: "Without the option two frames in `[hero-media]` stand one below the other at the same start, 0 px apart: laptop 288×178 and phone 200×431.3 at 360 px, laptop 368×228 and phone 200×431.3 at 1024, 1280 and 1920 px, no overflow." And in AC-106 "20 px at roomy" holds at 1280 px only; at 360 px it is 14 px with AC-81.
- **Backlog:** in RTL a plain amount in `value` or a figure takes the page's direction ("€ 12.360"; `<bdi>` inside would be the way, `dir="auto"` on the block flips its alignment) · at 200 % text the value breaks as "12.360 | €", not cut · `valueAriaLabel` for a figure of the band · the placeholder has no room for `railItems`, `[sidenav-rail-top]` and `[sidenav-bottom]` · `lc-alert` with an icon in a centred parent of the app: title in the middle, as in 4.0.0 · **should-fix, as in 4.0.0:** in an `lc-alert` from 256 to about 300 px wide a word longer than its line leaves the text box (a German word of 29 letters by 32.7 px at 276 px, 14.7 px past the outline; an address by 11 px in the demo at 360 px). `overflow-wrap: break-word` on `.lc-alert__body` holds both and changes nothing where the words fit.

## 9. Files

- **With b2's package "frame"** (main tree, after AC-22 … 26): `sidenav/_sidenav-docked.scss`, `sidenav/sidenav.component.scss`, then `sidenav-placeholder` with b4's heading · `hero` · `header`. The placeholder loads first: report its size change.
- **Alone:** `summary-band` · `footer` · density (`styles/_measures.scss`, `_foundation.scss`, `foundation.spec.ts` and the texts in AC-81; best in the main tree, because it touches texts of many components).
- **New:** `src/testing/stand-in-shots.ts` (with `device-frame.stories.ts`). No new token, folder, stub or tool.

| Where it meets another design | |
|---|---|
| hero | b2 AC-22 switches the columns, `overlap` has no breakpoint: either order, measured together. A AC-21 (`align="center"`) stays as it is |
| header | A AC-20 gives the edge the gap fix is for; b2 AC-23 removes the brand's box, `end` works without it |
| sidenav mixins | A AC-24 (sizes, gaps) → b2 AC-25, 26 → b4 AC-73 → AC-76, 77; the class `--parent` stays on a linked group, because the tree rule reads it |
| placeholder | `currentItemParents()` and `navigationLinks()` as b2 changes them; `expandedGroups` is added to their result. One template for `groupLinks`, `reserveIcon`, `collapsedSections` and these two |
| `design.md`, `build-a.md` | the lines in AC-81; `build-a.md` records the roomy figures of Part A as built. Its points 1 and 2 "For the designer" are answered in AC-91 and AC-88, its changelog draft in §8; points 3 to 8 stay for the review of Part A |
| roomy distances on a phone | AC-81 moves every distance that reads the two families. b6 AC-106: parts with `--lc-card-body-gap: var(--lc-gap)` stand 14 px apart in roomy at 360 px, 20 px from 768 px · b1 AC-31: the row "Off, roomy" holds from 768 px, below it the compact row · K4-23 (item 15 of `request.md`): the text column of 174 px at 320 px and 200 % text becomes 190 px (computed: 17 px padding, 14 px gap), still under the 200 it asks for |
| also touched by others | `styles/band.spec.ts`, `foundation.spec.ts`, `CHANGELOG.md`, `docs/spacing.mdx`, `docs/sizes-motion.mdx`, `app-shell.stories.ts` |

- **Demo:** `shell/public-shell.ts`, `pages/start/start-page.html`, `pages/overview/overview-page.html`, `data/sample.ts`, `i18n/en.ts`, `i18n/de.ts`.
