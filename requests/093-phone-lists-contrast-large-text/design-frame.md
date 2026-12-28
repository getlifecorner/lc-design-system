# Design 093, frame: AC-93, 94, 102 to 109, 124, 125, 128, 136

- **Spec:** `spec.md` (block *Design first* and rows FI-4, FI-12, FI-14) · **Other half:** `design-records.md`
- **Order:** AC-93, AC-125, AC-124 (applied by every package in round 2), then the rest by number.
- **Measured** in the frozen Storybook of 4.1.0 (`tmp/093/storybook-4.1.0`) and a demo build of 27 December, with the rule injected; Chromium 156, Firefox 157, WebKit 27.2 where three engines are named. `360@32` = 360 px wide, root 32 px (200 % text). Scripts: `tmp/story-shots/093/design-frame/`.
- **Everything here is additive:** no renamed or removed API, no new dependency. Default changes: *AC-6 list* at the end.

## AC-93 Hyphenation: one limit for enlarged text (WP6 form, then every package)

**Decision.** At 100 % text nothing changes (`12 4 3`, hero `10 4 3`, the sites without a limit as today). From the 20 px root of `mix.enlarged-text` every hyphenated text of the kit has the limit **`6 3 3`**: a word from 6 letters, at least 3 letters before and 3 after the hyphen. All three engines read `hyphenate-limit-chars` (the note that Safari ignores it is out of date).

| 1,709 stories at 360@32, hyphenated texts | `12 4 3` (now) | **`6 3 3`** | `7 3 3` | `8 3 3` | `8 4 3` |
|---|---|---|---|---|---|
| words that leave 1 or 2 letters on a line | 230 of 722 | **124 of 726** | 151 | 164 | 142 |
| of these not an English word with a capital | 172 | **66** | 93 | 106 | 84 |
| sum of the page heights / pages wider | 0 / 0 | −653 px / 0 | −655 / 0 | −613 / 0 | −973 / 0 |

**All rules of this section together** (same sweep): words that leave 1 or 2 letters 232 of 721 → **98 of 681** (without English capitals 172 → **57**), heights −1,169 px, no page wider, 30 stories with another height. Taller are only `hero--title-size-of-your-own-de` (+161), `description-list--item-icons` (+84), `alert--close-target` (+84) and `hero--aurora-light` (+63): a real syllable takes the line that a lost letter had saved.

**Shared form (WP6, first commit of round 2).** One mixin, one private property that the foundation sets once. The property is inherited, so the unlayered component rules read it and no cascade layer is in the way.

```scss
// styles/_mixins.scss
// Hyphens in the kit's own titles and labels. `$limit` is the shortest word and the least letters before and after the
// hyphen at normal text; `inherit` keeps the limit of the text around it. Enlarged text has 6 3 3 (`_typography.scss`).
@mixin hyphenate($limit: 12 4 3, $hyphens: auto) {
  hyphens: $hyphens;
  hyphenate-limit-chars: var(--_lc-hyphenate-limit, #{$limit});
}
// Chromium and Firefox don't hyphenate an English word with a capital letter. Chromium does when its first letter is
// a box of its own, so the first word of a label gets its hyphen; no width changes.
@mixin hyphenate-capital { &:lang(en)::first-letter { color: inherit; } }
// styles/_typography.scss, below `body { … }`
@include mix.enlarged-text { body > * { --_lc-hyphenate-limit: 6 3 3; } }
```

| Site today | Becomes |
|---|---|
| `hyphens: auto; hyphenate-limit-chars: 12 4 3` (30 declarations in the sheets, `_parts.scss` l. 499 among them) | `@include mix.hyphenate;` (`overflow-wrap` stays where it is) |
| `lc-hero` l. 298, `10 4 3` | `@include mix.hyphenate(10 4 3);` |
| `hyphens: auto` without a limit: next-step-card 170, calendar 346, pipeline 157, sidenav 673 and 1561, alert 340, datepicker 428, gantt-chart 64 and 92, assignment 454, bar-list 112, list 638, stat-trend 208, timeline 227 | `@include mix.hyphenate(inherit);` (`inherit`, not `auto`: the property inherits, and `auto` would reset it). `bottom-nav` 174 stays plain `hyphens: auto`: its columns need the two-letter syllables („Auf-ga-ben“), see AC-103 |
| `markdown` 20, `page-header` 162 (public hook for `hyphens`) | `@include mix.hyphenate(inherit, var(--lc-markdown-hyphens, auto));`, the same with `--lc-page-header-title-hyphens` |

**Places where the limit alone does not help** (the column is too narrow for a syllable, or the word is English with a capital):

| Place | Rule | Before → after |
|---|---|---|
| `lc-list` `lg` (WP1): „Integratio / n“, 154 px | the side padding of `lg` is the only one of the list in rem. Its four `row-padding(var(--lc-space-5))` (`--_lc-list-pad`, row, heading, the `lg` row of `$_list-row-padding`) become `row-padding(mix.capped(1.25rem))`: 20 px at every text size, as the density tokens | 360@32: text 154 → 194 px, `rich-items` 1,434 → 1,155 px, `member-avatars` 1,161 → 900, words that leave 1 or 2 letters 3 → 0 and 4 → 0 (WebKit and Firefox the same) |
| `lc-pipeline`, horizontal (WP3): „Pla-nun-g“, 46 px | at enlarged text a line narrower than 16rem stands upright, the rule `progress` has since 4.1 (block below) | 360@32, all seven stories, three engines, LTR and RTL: broken words 6/3/3/7/8/15 → **0**; heights 235 → 527 (`horizontal`), 194 → 487, 138 → 440, 333 → 457, 269 → 402, 328 → 458; the line stays centred on the marks (0.0 px); from a host of 512 px (1280@32) in a row as before |
| `lc-pipeline`, an English word from 8 letters, every text size (WP3) | class `lc-pipeline__word--long` (one word, 8 letters or more): `@include mix.hyphenate-capital;` and in Firefox even halves: `@supports (-moz-appearance: none) { …:lang(en) { word-break: break-all; text-wrap: balance; } }`, both only in `--horizontal` | demo *Morgenbucht*, en: 360 px Construc\|tion → Con-struction, 390 px Constructi\|on → Construc-tion, 430 px Constructio\|n → Construc-tion; Firefox Constr\|uction; Safari hyphenates by itself. All seven stories equal by hash at 360 and 1280 px |
| `lc-datepicker` month grid (WP4): „Jan\|uar\|y“, 65 px; at 320@32 letter by letter | at enlarged text the cell shows the short name (block below); its name stays „January 2026“ (`aria-label`) | three engines, 360@32: 12 broken → 0, grid 556 (WebKit 514) → 376 px high; 320@32 766 (640) → 376; 360@20 3 → 0; 360@16 as before |
| `lc-bar-list` label (WP1), `lc-gantt-chart` `.lc-gantt__label-text` (WP3), `lc-hero` title (WP2) | `@include mix.enlarged-text { … { @include mix.hyphenate-capital; } }` | Plannin\|g → Plan-ning, Integrati\|on → Integra-tion, Everythin\|g → Every-thing (Chromium); Firefox as before |
| `lc-bottom-nav` „Task / s“ | the bar needs room, not a hyphen: AC-103 | |

```scss
// pipeline.component.scss — host class `lc-pipeline-host--horizontal` beside `--progress`
@include mix.enlarged-text {
  :host(.lc-pipeline-host--horizontal) {
    container: lc-pipeline / inline-size;
    // A container has no width of its own: in a flex row or `width: fit-content` it asks for this one.
    contain-intrinsic-inline-size: min(16rem, 80vw); min-inline-size: 0; max-inline-size: 100%;
  }
}
// the block `@container lc-pipeline (width < 16rem)`: `.lc-pipeline--horizontal` instead of `.lc-pipeline--progress.lc-pipeline--horizontal`,
// and in it `.lc-pipeline__hit { flex-direction: row; align-items: flex-start; gap: var(--lc-space-3); }` (steps that are links or buttons)

// datepicker.component.scss — cell: `<div … [attr.data-short]="cell.short"><span class="lc-datepicker-month__name">{{ cell.name }}</span></div>`,
// `short` = `toLocaleDateString(lang, { month: 'short' })` without a final dot
@include mix.enlarged-text {
  .lc-datepicker-months, .lc-datepicker-month-row { gap: mix.capped(0.5rem); }
  .lc-datepicker-month { padding-inline: 0; &::after { content: attr(data-short); } }
  .lc-datepicker-month__name { display: none; }
}
```

Width of the pipeline in places without a width of their own (flex row, `fit-content`, inline block, centred): 0 px wide without `contain-intrinsic-inline-size`, 288 px with it (`progress` as well, which had the fault since 4.1).

**What stays, measured:** an English word with a capital in Chromium and Firefox where it is not the first word of its label or the label is no block (sidenav, page header), and texts of the app that the kit does not hyphenate on purpose (`hyphens: manual`: list subtitles, table cells). CSS has no other way (`text-wrap: pretty` and `balance` leave emergency breaks as they are; `-webkit-locale` takes the syllables of another language). A soft hyphen in the text works in all three engines (`API Inte&shy;gration` → Inte-gration at 154 px); that is the advice of the docs page.

**Docs (WP6), `typography.mdx` → *Hyphenation*, after the second paragraph:** "With enlarged text (from 125 %) the kit hyphenates words from six letters on and leaves at least three letters on each side; at normal text size words of up to eleven letters stay whole. Chromium and Firefox don't hyphenate an English word that starts with a capital letter. Where such a word is longer than its column, set a soft hyphen yourself: `API Inte\u00ADgration`." The last paragraph on `lc-pipeline` gets: "With enlarged text a horizontal line that is narrower than 16rem stands upright."

**Tests.** New `styles/hyphenation.spec.ts` (WP6): no sheet writes `hyphenate-limit-chars` or `hyphens: auto` outside the mixin; the property is set once, in the enlarged-text block. The 13 specs that pin `12 4 3` pin `hyphenate-limit-chars: var(--_lc-hyphenate-limit, 12 4 3)` (reason: the shared form; the value at 100 % is the same). `pipeline.wrap.spec.ts` l. 51 counts the `__word` rules: 2 more. Firefox and WebKit report `6 3 3` as `6 3`. Reviewer: the sweep of `sweep2.mjs` at 360@32 on the joined build.

## AC-125 Text sizes: what reads `--lc-text` (every package its folders, WP6 the spec)

**Rule.** What a component says at its default size (names, values, sentences, labels of rows and buttons) reads `--lc-text`. What a person types or copies in a field reads `--lc-field-text` (16 px on touch, so Safari on iOS doesn't zoom). A base size (`--lc-font-size-*` up to `base`) stands only for one of the reasons below. **Small text stays `--lc-font-size-xs`, 12 px** (help, error, counter, time, hint, badge): `--lc-text-sm` is 13 px at 1280 px, a visible change, and doesn't grow on touch either.

82 reads of `--lc-font-size-sm`: 15 are build rows (AC-118 to AC-123), 5 are legends (AC-124), **32 move here**, 30 stay.

| Part | Sheet → rule (line): `var(--lc-font-size-sm)` → **`var(--lc-text)`**, or → **`var(--lc-field-text)`** where named |
|---|---|
| WP1 | rating `__value` 108 |
| WP1b | table phone list `__cell--phone-detail` 1538 |
| WP2 | header `.lc-menu__header` 774, `__menu-user-name` 805 |
| WP3 | none (legends: AC-124) |
| WP4 | combobox `__empty` 255 · command-palette `__label` 195, `__message` 257, `__empty` 269 · file-upload `__hint` 80 · select `__empty` 457 · slider `__value` 19, `__range` 143 · tag-input `__suggestion` 190 · **field:** color-picker `__hex-input` 153, rich-text-editor `__textarea` 232 |
| WP5 | gallery `__lightbox-caption` 299 |
| WP6 (folders without a package) | chat `__title` 59, `__bubble` 321 (the default of the hook `--lc-chat-bubble-font-size`), system bubble 350 · choice-prompt `__option` 30, `__custom-toggle` 113, `__secondary` 140 · document-viewer `__loading` 160, `__error` 172, `__unsupported-msg` 274, `__download-btn` 290 · page-header subtitle 375 and 391 (the default of `--lc-page-header-subtitle-font-size`) · pagination `__info` 172 · spinner `__message` 18 · steps `__description` 88 · **field:** copy-field `__input` 51 |

| Stays at `--lc-font-size-sm`, by reason | Sheet → rule (line) |
|---|---|
| mark in a fixed shape | chip 114, 167 · tag-input `__tag` 83, `__tag-remove` 112 · list `__avatar-initials` 238 · stat-trend `__change` 65 · progress-ring `__text` 33 · gallery `__filter-btn` 22, `__lightbox-counter` 177 |
| calendar cell | datepicker 276, 423 · `_parts.scss` 228 |
| data grid, its own `size` input | table 196, 533, 684 · markdown `--chat` table 248 |
| one line in a bar | header `__nav-link` 132, `__subtitle` from 1024 px 401, 541 (`margin-block`), `__context-name` 593 |
| one level down | `_sidenav-docked.scss` 364, 414 |
| drawing, or columns of 46 px | pipeline `__label` 101 · month-grid `__month` 70 · dependency-viewer `__direction-label` 80 · device-frame `__screen` 99 |
| step the page chose | breadcrumbs 21, 143 · markdown `--compact` 184, 191 (and `lc-dl--sm`, `xs`: AC-118 leaves it) |
| text file · tooltip | document-viewer `__text` 246 · `tooltip.directive.ts` 40 |

**One rule more (WP4), hex field at 320@32:** `#DDDDDD` needs 135 px at 16 px text, the field has 126. `.color-picker__field { gap: min(var(--lc-space-2), 10px); padding-inline: min(var(--lc-space-1-5), 7.5px) min(var(--lc-space-2), 10px); }` → 143 px; unchanged up to a root of 20 px.

**Measured** with all 32 moves injected, 392 stories, 133 with a moved text:

| | 360@16 | 320@32 | 768 touch | 1280 compact | 1280 `roomy` |
|---|---|---|---|---|---|
| pages wider / new "…" / letters past their box | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 |
| sum of the page heights | +66 px | +1,455 px | +7 px | 0, equal by hash | +9 px |

**Spec (WP6, after the parts are joined): `styles/text-sizes.spec.ts`,** built like `only-roles.spec.ts` (comments stripped, line numbers in the message, walks `../lib` with the `styles` of `.ts`, and `_parts.scss`, `_prose.scss`). It finds every *read* of `var(--lc-font-size-(3xs|2xs|xs|sm|base))`, in a mixin argument, a hook default and a `calc` too; `lg` and larger are titles and free.
1. `sm`: each read has an entry `{ sheet, rule, reason }`, the 30 of the table above. Anything else fails: "`text of a component reads --lc-text (15 px on touch); a field --lc-field-text`".
2. `3xs`, `2xs`, `xs`, `base`: an entry `{ sheet, step, reason }`, with the reasons *small line* (help, error, counter, time, description), *mark* (badge, initials, key cap), *drawing* (ticks and values of charts, month and day cells), *size step* (`--sm`, `--lg`), *title* (assignment, sidenav brand, table caption, steps, header at 400 px), *lead text* (hero, page header `auth`), *field* (chat, textarea, time field), *code*. The first list is what the census prints (`node tmp/story-shots/093/design-frame/census.mjs 'font-size-(3xs|2xs|xs|base)'`, 180 lines).
3. An entry that matches nothing fails, so the list can't outlive its reason.
4. `var(--lc-text)` is read by: list label, `lc-dl--md`, note title, empty-state message, switch label, alert title, toast message, tab, stepper title.

**Other files (WP6):** `chat.component.ts` l. 155 to 160, the hook is named `--lc-chat-bubble-font-size`, default `var(--lc-text)`; `chat.padding-hooks.spec.ts` l. 31 pins the new default (reason: this row); `page-header.stories.ts` l. 671 "at 14 px" → "at `--lc-text`"; `typography.mdx` l. 17 to 18: `--lc-text` "Body text, the text of controls, rows and messages", `--lc-text-sm` "Second lines and chart legends", and below the table: "Help, errors, counters and times are 12px (`--lc-font-size-xs`) at every width."

## AC-124 One size for the legends of the charts (WP3; `term-band` joins WP3)

**Decision.** Every legend of the category *Charts* reads **`--lc-text-sm`**: 13 px compact and on touch, 14 px in `roomy` with a mouse. That is the shared look the anatomy describes since 4.0 (*bar, stacked, radar*, and the scale of the heatmap); four charts and the term band had stayed at 14 px. `--lc-text` would make a legend as large as the text around it, and give a name less room on a phone.

One place: `internal/chart/_chart-anatomy.scss` gets `$legend-size: var(--lc-text-sm);` ("The size of every chart legend."), read by its `legend-item` and as `font-size: anatomy.$legend-size` by the rules below. Only the size changes; dots, gaps, alignment and the wrap rules (`legend-with-values`, `overflow-wrap`) stay.

| Legend | Stories | Now, 360 touch · 1280 mouse | New |
|---|---|---|---|
| `.lc-area-chart__legend-item` 18, `.lc-line-chart__legend-item` 54, `.lc-donut-chart__legend-item` 60, `.lc-scatter-plot__legend-item` 127, `.lc-term-band__legend` 68 | 17 | 14 · 14 px | 13 · 13 px |
| `.lc-bar-chart__legend-item`, `.lc-stacked-bar-chart__legend-item`, `.lc-radar-chart__legend-item` 45, `.lc-heatmap__scale` | 26 | 13 · 13 px | equal by hash |

Measured in 423 stories: heights of pages and legends +0, except `stacked-bar-chart--square-legend-marks` −6 px at 360 px (its donut legend); no entry passes its legend. **Not in this group,** because they are no legends of the category *Charts* and have the size of the text in their own drawing: `lc-state-strip` legend and ends 12 px, `lc-month-grid` legend 12 px, `lc-dependency-viewer` legend 11 px. `lc-funnel-chart` has no legend (its row names read `--lc-text`).

**Tests:** `internal/chart/legend-size.spec.ts` compiles the nine sheets and finds `font-size: var(--lc-text-sm)` in each legend rule; fails on 4.1.0 for five. Measure at 360 touch and 1280 px, light and dark: one computed `font-size` in `area-chart--multiple-series`, `line-chart--multiple-series`, `donut-chart--with-legend`, `scatter-plot--multiple-series`, `term-band--legend`, `bar-chart`, `stacked-bar-chart` and `radar-chart` with a legend.

## AC-94 Enlarged text in the drawer from 105 % on (WP2, `sidenav.component.scss`)

**Decision: the drawer alone.** A lower switch for the whole kit would give the 22 readers of `mix.enlarged-text` their other layout at 110 and 120 % too, where nothing is wrong with them. The drawer is 280 px wide at every text size below 125 %, so it is the one place that has no room left as soon as the text grows.

```scss
// The drawer is 280 px wide up to 125 % text, so its rows and its head take the layout of enlarged
// text from the first step above 100 % on. A style query reads this at the parent: it counts for
// everything inside the drawer, its own width still follows the switch on `body`.
.lc-sidenav--drawer {
  --_lc-text-enlarged: clamp(0px, (1rem - 16.5px) * 1000 + 1px, 1px);
}
```

| Drawer, 360 and 320 px, touch | Now | With the rule |
|---|---|---|
| 105 % (16.8 px) · 110 % (17.6) | 1 · 2 names cut | 0 · 0 |
| 115 % (18.4) | 3 cut, × 3 × 51 px over the brand | 0, × over nothing |
| 120 % (19.2) `drawer-large-text-de` | 3 cut („Projektteammitgliederverwaltung“, „Dachgarten Morgenbucht“, „Desktop-App“), × 5 × 42 px over the link home | 0, × over nothing, 40 px |
| 120 % `text-brand-drawer-german` | 1 cut („Farnholm Projektsteuerung“), × 5 × 53 px over the brand | 0, × over nothing, 44 px |
| navigation of `drawer-large-text-de` | 405 px high | 451 px (names on two lines) |
| 100 %, six drawer stories | | equal by hash |

Chromium, WebKit and Firefox give the same picture; page +0, width 280 px. **Tests:** `sidenav.component.spec.ts` compiles the sheet: the property stands once, on `.lc-sidenav--drawer`, with 16.5 px. Measure `drawer-large-text-de`, `text-brand-drawer-german` and `bottom-slot-drawer-de` at 360 and 320 px with a root of 17.6 and 19.2 px: 0 names with `scrollWidth > clientWidth`, no overlap of `.lc-sidenav__close` with the brand. `density.large-text.spec.ts` stays (it reads `styles/index.scss` only).

## AC-102 The placeholder of the sidenav keeps the room of the rail and the bottom slot (WP2)

**API, `lc-sidenav-placeholder`:**

| Input | Type, default | JSDoc |
|---|---|---|
| `railItems` | `NavigationItem[] \| null`, `null` | "What the collapsed rail draws instead of `items`, as on `lc-sidenav` (since 4.2): one icon per entry. Not used while expanded. `null`: the rail draws `items`." |
| `railTopHeight` | `string`, `''` | "Height of what stands in `[sidenav-rail-top]` of `lc-sidenav`, e.g. `'44px'` (since 4.2): draws a shape of that height, 44 px wide, above the icons of the collapsed rail. Empty: no room. Not shown while expanded." |
| `bottomHeight` | `string`, `''` | "Height of what stands at the bottom edge of `lc-sidenav`, e.g. `'44px'` for an account button (since 4.2): `[sidenav-bottom]`, on the collapsed rail `[sidenav-rail-bottom]` where the app fills it. Empty: no room." |

A length of several things includes the 8 px between them, as `topHeight` says already.

**Anatomy.** The same classes as in `lc-sidenav`, so the boxes are equal by construction. The box rules of `.lc-sidenav__rail-top` and of `.lc-sidenav__bottom` (with `:has(> .lc-sidenav__bottom:not(:empty)) > .lc-sidenav__nav`, the collapsed and the `~` rules) move into `_sidenav-docked.scss` as mixins `rail-top` and `bottom`, included by both sheets; the `::ng-deep > *` rules stay in the sidenav.
- After `__top`, if `collapsed() && railTopHeight()`: `<div class="lc-sidenav__rail-top"><span class="…__shape …__top …__top--rail" [style.height]></span></div>`; `--rail` is `inline-size: var(--lc-touch)`.
- `collapsed() && railItems()`: the `<div class="lc-sidenav__nav lc-sidenav__nav--docked">` holds one `__nav-item-row` with the `box` template per entry, sorted with `sortNavigationItems`; `children`, `isSection` and `action` are ignored. `[]` draws an empty navigation, as the sidenav does.
- After `__content`, if `bottomHeight()`: `<div class="lc-sidenav__bottom"><span class="…__shape …__top" [style.height]></span></div>`, `--rail` on it while `collapsed()`.
- **Arrow:** every group gets the shape of the foldable heading: last in the item, `<span class="lc-sidenav__nav-chevron lc-sidenav-placeholder__shape lc-sidenav-placeholder__chevron">` (not on the collapsed rail). It replaces the `__more` arrow of AC-27 for a group without a page. A linked group keeps its `__more` disclosure as the room at enlarged text; its shape is taken out of the flow at the same place (`position: absolute; inset-inline-end: var(--_row-end)`), so no name gets less room than in `lc-sidenav`.

| Measured, prototype | Result |
|---|---|
| content of the four slots replaced by a shape of its height, `collapsed-rail-with-top-slot`, `bottom-slot`, `bottom-slot-collapsed` (both rails), `bottom-slot-below-header`, `top-slot` | rows moved 0 px, height of the rail +0; rail top 52 px (8 + 44), bottom 60 px (8 + 44 + 8), on the rail with two parts 112 px |
| without `railTopHeight` (4.1.0) | the icons move down by 52 px when the navigation comes |
| shape at a group against the real arrow, `open-groups`, `sections-groups-and-logo`, `item-size-sm`, `group-links-and-reserved-icons` | same place in all 9 (24 px from the edge, 21 px inside a group), 16 × 16 px; rows moved 0 |

**Stories:** new `sidenav-placeholder--rail-with-its-own-items` (pair, `collapsed`, `railItems` Overview, Projects, Calendar, Invoices, `railTopHeight="44px"`, `bottomHeight="44px"`; the sidenav with an icon button at the top and an avatar at the bottom) and `sidenav-placeholder--bottom-slot` (pair, expanded, German, 44 px account row, 14 items in 480 px so that the list scrolls). In the docs text the line "It leaves no room for `railItems` …" goes; new: "Give `railItems` the same value; `railTopHeight` and `bottomHeight` are the heights of those slots." **Unchanged:** every story without a group, by hash. Demo: none (the demo loads its navigation eagerly).

**Tests:** the spec that compares both DOM skeletons gets the four parts, collapsed and expanded, and "no input, no element". Measure both new stories at 100 and 200 %: every `.lc-sidenav__nav-item` and `.lc-sidenav__bottom` of the pair at the same y ± 0.5 px, every arrow at the same x and y; fails on 4.1.0.

## AC-103 `lc-bottom-nav`: a column grows with its label (WP2)

**Decision:** the reach of 4.1.0 (a label past its column, less the words beside it) goes. A column is as wide as its own label needs, the others share the rest, and a neighbour no longer counts. An entry carries its label twice, unseen: on one line, and word by word. Each copy is switched on only when the sum of all labels fits the bar (an estimate from the class) and is capped by its own estimate, so the row can't pass the bar with any font. No fit: equal columns as in 4.0. Prerendered as hydrated (CSS and attributes only).

```scss
.lc-bottom-nav__list { container-type: inline-size; } // further as today
.lc-bottom-nav__entry { // instead of `display: flex; min-width: 0; container: …`
  flex: 1 1 0; min-width: auto; display: grid;
  --_gutter: clamp(3px, 1.5rem - 27px, 4px);
  // 11 px in columns under 67 px, else 12 px (replaces the container rule at the end of the file).
  --_size: clamp(var(--lc-font-size-2xs), ((100cqi - var(--_pad, 0px)) / var(--_count) - 67px) * 1000 + var(--lc-font-size-xs), var(--lc-font-size-xs));
  &::before, &::after {
    grid-area: 1 / 1; box-sizing: border-box; height: 0; padding-inline: calc(var(--_gutter) / 2);
    font-size: var(--_size); font-weight: var(--lc-font-weight-medium); white-space: pre; overflow: clip; visibility: hidden;
  }
  &::before { content: attr(data-label); max-width: clamp(0px, (100cqi - var(--_labels) * 1em) * 1000, var(--_label) * 1em); }
  &::after { content: attr(data-words); max-width: clamp(0px, (100cqi - var(--_words) * 1em) * 1000, var(--_word) * 1em); }
}
.lc-bottom-nav__item { grid-area: 1 / 1; min-width: 0; } // further as today
.lc-bottom-nav__pill { width: min(56px, 100%); }          // no max-width
.lc-bottom-nav__label { font-size: var(--_size); max-width: 100%; } // no --_reach, --_side, --_room, margin-inline, ::before, ::after
@include mix.enlarged-text {
  .lc-bottom-nav__list { padding-inline: 0; --_pad: 16px; }
  .lc-bottom-nav__label { max-width: calc(100% - var(--_gutter)); }
}
```

`--_size` stands as a property, not as `font-size` on the entry: there it raised the badge by 4 px. Class: `BottomNavEntry.beside` becomes `words: string` (the label split at spaces and soft hyphens, one part a line, a `-` after a part that ended with a soft hyphen), `labelEm: number`, `wordEm: number`; template: `[attr.data-label]`, `[attr.data-words]`, `[style.--_label]`, `[style.--_word]` on the `li`, `[style.--_count]`, `[style.--_labels]`, `[style.--_words]` (the sums) on the `ul`. Estimate, in the component's own file (not `internal/chart`: it would enter the first load): `Math.max(4, sum + 0.28)`, rounded to 2 decimals, per letter `ijlI.,:;'|!()` 0.28 · `frt-/` and space 0.4 · `mwMW@%&` 1 · capitals and digits 0.72 · above U+024F 1 · soft hyphen 0 · else 0.6. At 11 px in three engines over 68 words −0.01 to +0.7 em, mean +0.16; the floor 4 keeps every column at 44 px or more.

| Measured, 4.1.0 → new | Value |
|---|---|
| 462 bars of 3 to 5 real words, bar 300 to 410 px, 100 % (Chromium; Firefox and RTL 322 each) | taller 0, lower 85 (74 instead of 86 px), wrapped labels 219 → 99, past the bar 0, least column 48.7 px; Firefox taller 0, lower 60 |
| the same at 110 / 125 / 150 / 200 % | taller 2 / 2 / 0 / 0, lower 86 / 98 / 93 / 72; labels under 3 px apart 10 → 8 / 12 → 0 / 0 / 0 |
| WebKit, 210 bars, 100 % | taller 1, lower 21 |
| „Übersicht, Aufgaben, Projekte, Rechnungen, Mehr“ at 320 px · „…, Dokumente, Rechnungen, Mehr“ at 320 and 360 px | 86 → 74 px |
| 320@32 „Tasks“ | „Task / s“ → whole (55.2 in 55.6 px) |
| 360@32 | „Auf-ga-ben“ → „Auf-gaben“, „Do-ku-men-te“ → „Doku-mente“, „Docu-ment-s“ → „Docu-ments“, bar 181 → 117 px (`badges-rtl`), 149 → 117 (`more-badge`) |

**Not taken:** hyphenation of English capitals (`mix.hyphenate-capital`): „Custo / mers“ became „Cus- / tomer / s“ and 19 of 210 bars grew. **Several words** (n15a): a label that fits on one line gets that line; where the sum does not fit, the second copy gives each label its longest word, so no word breaks beside a wrapped neighbour.

**Texts:** the *Label budget* point of the JSDoc: „a column is at least 44 px wide and grows with its label, so five labels stand on one line as long as they fit the bar together („Übersicht“, „Projekte“, „Dokumente“, „Rechnungen“ and „Mehr“ on a 320 px phone). Otherwise the columns are equal and a long label wraps (hyphenated by the page `lang`): every item grows from 74 to 86 px. …“ (rest as today). **Stories:** new `navigation-bottom-nav--five-labels-de` (the five words above, floating, 320 px); changed → AC-6 list. **Test:** spec `narrow-label` rewritten (stated reason: the column grows, nothing reaches): the two copies and their caps, no `margin-inline` on the label; `data-words` of „Material\u00ADübersicht“ is `Material-⏎übersicht`; the sums follow `items`, `maxItems`, `moreLabel`; a table test that the estimate of the 20 words of the stories is at least their width at 11 px (numbers in the test). In the browser: 320, 360, 390 px @16, 320 and 360 px @32, LTR and RTL, three engines: bar +0, no overlap, badge at the same place as before.

## AC-104 Values and names inside the chart at 100 % text (WP3)

**Decision.** A band only where a text needs it, the vertical twin of `valueBand()` that the horizontal bar chart has. A plot whose texts fit keeps its numbers, so its picture is hash-equal. The gauge puts the ends of its scale at the edges of the drawing; `lc-waterfall-chart` asked for columns shows rows where two amounts would touch.

| Component | Rule |
|---|---|
| `lc-bar-chart` vertical (`axis`, `thin`, `wrap`) | top of the plot = `max(top of today, topBand)`. `topBand` = the maximum over all values ≥ 0 of `ceil((need − (1 − f) × (height − paddingBottom)) / f)`, `need = 6 + 0.73 × valueFontPx()` (15.5 px at 100 %), `f` = the share `(value − min) / (max − min)`, `f > 0`; none with `showValues` off. A value that moved past its target needs nothing more (that plot starts at 18) |
| `lc-bar-chart` horizontal, `valueBand()`; `lc-stacked-bar-chart` `totalBand()` | the values have tabular figures, where a 1 is as wide as a 0 (0.652 em measured, 0.47 in the table): estimate `text.replace(/1/g, '0')`. That is the whole cause of „141“ |
| `lc-stacked-bar-chart` vertical, also `plain` | the same `topBand` over the positive ends of the stacks at 100 %; `withTotal()` at enlarged text stays |
| `lc-stacked-bar-chart` horizontal | `bands()` takes the names and totals into account at every text size (today only enlarged): return early only `if (vertical && !textGrowth())`; a name over 40 % of the width ends in „…“ at 100 % as well (today it ran out of the box) and gets the `<title>` of AC-52 |
| `lc-gauge` scale | `x="0" text-anchor="start"` and `[attr.x]="svgSize()" text-anchor="end"`; `y = cy + 14`, in `sm` `cy + 15.5` (the figures of a wide value in the middle end at `cy + 8`) |
| `lc-waterfall-chart` | `inRows()`: `layout="columns"` at 100 % text returns `valuesTouch()` instead of `false`. A cut name alone still keeps the columns |

| Prototype in the bundle, 54 stories of the four charts at 360@16, 1280@16, 360@24, 1280@32 | 4.1.0 → new |
|---|---|
| texts outside their chart (Chromium, WebKit; Firefox the same but the tick „100“ of `stacked --horizontal` at 360@16, 1.8 px before and after: its drawing is scaled there, not a text of this row) | up to 5.4 px above, 4.2 beside, 8.3 (16.6 at 200 %) at the gauge → **0**; texts over each other 5 → 0; page +0 |
| top of the plot, `custom-format`, `wide`, `stacked --negative-values` | 10 → 16 px (360@24: 16.3 → 21; 1280@32: 22.6 → 25; stacked at enlarged text equal) |
| `single-color` | 10 → 12 px (360@24: 16.3 → 17; 1280@32 equal) |
| end of the plot, `actuals-and-plan-horizontal` at 360@16 · @24 | 315 → 310 · 285 → 277 px, 1280 equal |
| start of the plot, `stacked --horizontal`, 100 % | 40 → 47 px |
| gauge | „0%“ 1 px, „100%“ 6 px further in; `sm` 2 and 8 px |
| `waterfall --german-cause-names` at 360@16 | columns 250 px high with five pairs of amounts over each other → rows, 395.5 px; from 564 px columns as before |
| every other story of the four charts | DOM equal at all four sizes |

**JSDoc:** `layout` of the waterfall: „`'columns'`: columns from left to right; where two amounts would touch, on a phone or with enlarged text, the chart shows rows all the same, because amounts over each other can't be read.“ The sentence in `moving-to-4.mdx` l. 289 („keeps the columns“) gets „as long as two amounts don't touch“ (WP6); the story text of *German Cause Names* too. `height` stays the height of the SVG. **Test:** `topBand` at `f` = 1, 0.975 and 0.5 (10 px) with and without `showValues`; the end band for `141` and for `888` is the same; stacked horizontal names „Team 1“ → 47; gauge anchors per size; `inRows` with `columns` at 328 and 564 px; the measure *0 px outside* for the named stories.

## AC-105 `lc-stat-trend`: the summary of the sparkline in the page's language (WP3)

**Decision.** Two inputs; the tile fills the marks itself and hands the result to the sparkline as `ariaLabel`. `sparklineAriaLabel` still wins.

| Input | Type, default | JSDoc |
|---|---|---|
| `sparklineSummaryLabel` | `string`, `'Sparkline: {n} points, min {min}, max {max}, last {last}'` | „Generated name and tooltip of the sparkline (since 4.2). `{n}` is the number of points, `{min}`, `{max}` and `{last}` are values in the form of `sparklineFormatValue`. German „Verlauf: {n} Punkte, min. {min}, max. {max}, zuletzt {last}“. Not used with `sparklineAriaLabel`.“ |
| `sparklineFormatValue` | `ChartValueFormatter`, `formatChartValue` | „Formats the values in the generated name of the sparkline (since 4.2), for example with a decimal comma. Default: float-safe `String(value)`.“ |

`sparklineName = computed(() => sparklineAriaLabel() || fillLabel(sparklineSummaryLabel(), { n, min, max, last }))` with `toFinite` on each value, as `lc-sparkline` does; template `[ariaLabel]="sparklineName()"`. One string is enough: the sparkline appears from two points on, so the plural always fits. The default gives the text of 4.1.0 letter by letter („Sparkline: 6 points, min 2, max 4, last 4“, `i18n-labels.spec.ts` l. 338), so no story changes. JSDoc of `sparklineAriaLabel`: „Empty: the generated summary, see `sparklineSummaryLabel`.“

**Story:** `charts-stat-trend--sparkline-summary-de` (`lang="de"`, „Kosten (Monat)“, „48,2 Mio. €“, the ten values of *Costs*, `toLocaleString('de-DE')`): „Verlauf: 10 Punkte, min. 44,1, max. 48,2, zuletzt 48,2“ on `svg[aria-label]` and in `<title>`. **Test:** that string; without the inputs the string above; `sparklineAriaLabel` before both. **Docs (WP6):** the row in `internationalization.mdx` l. 145 → `sparklineSummaryLabel` with its default, `labels` (the words of the `tone` text; `sentiment` is the name before 4.0). The demo names its lines with `sparklineAriaLabel` already and stays.

## AC-106 `lc-waterfall-chart`: the prerendered HTML has the form the page ends with (WP3)

**Decision.** In the kit. As long as the chart has not measured itself, it renders both forms and CSS picks one by the width of the chart; after the first measurement only one form is in the DOM, as today. `layout="rows"` on the five pages is no way out: at 768 px (chart 466 px wide) and at 1280 px (385 px) the card shows columns and has to keep them. The switch depends on the content (English names from 362 px, German ones from 281 px), so no fixed width fits either. The demo needs no change.

While `_containerWidth() === 0` (server and first render, so hydration finds the same DOM) and `layout` is `auto`, or `columns` with `valuesTouch()` of AC-104:

```html
<div class="lc-waterfall-chart__unmeasured" [style.--_columns-from]="columnsFrom()">   <!-- '22.625rem' -->
  <div class="lc-waterfall-chart__columns"> … the svg with role="img" and its name … </div>
  <div class="lc-waterfall-chart__rows" aria-hidden="true"> … </div>   <!-- no role, no aria-label here -->
</div>
```
```scss
// Both forms are in the prerendered HTML; the width of the chart shows one, before a script runs.
.lc-waterfall-chart__unmeasured { container-type: inline-size; --_from: calc(var(--_columns-from) - 0.01px); }
.lc-waterfall-chart__unmeasured > * { overflow: hidden; }
.lc-waterfall-chart__unmeasured > .lc-waterfall-chart__columns { max-block-size: max(0px, (100cqi - var(--_from)) * 9999); }
.lc-waterfall-chart__unmeasured > .lc-waterfall-chart__rows { max-block-size: max(0px, (var(--_from) - 100cqi) * 9999); }
```

`columnsFrom` = the smallest width at which the columns hold (no cut name, no two amounts touching), by a binary search from 160 to 1200 px over the rule of `inRows()` written as a pure function of the width; ÷ 16 as `rem`, so it doubles with 200 % text. Holds from 160 px → columns alone; does not hold at 1200 px or `layout="rows"` → rows alone; neither gets the wrapper. 400 random data sets of 3 to 11 bars: the rule changes sides once in every one, 4 ms per search under load, run on the server and once before the first measurement.

| Card *Costs*, `/projects/morgenbucht-roof-garden` (the four other pages the same) | HTML 4.1.0 | HTML new | hydrated |
|---|---|---|---|
| 320@16 · 360@16 | 445.3 · 445.3 | **413.3 · 413.3** | 413.3 · 413.3 |
| 768@16 · 1280@16 | 315.3 · 341.9 | 315.3 · 341.9 | 315.3 · 341.9 |
| 360@32 · 1280@32 | 630.3 · 778.1 | **710.3 · 1031.6** | 710.3 · 1031.6 |

Accessibility tree: one image „Costs: …“ in every case; page +0. With enlarged text the HTML now has the height of the page as well, which AC-126 of 092 left open; the DOM after a change of the text size is untouched (measured by then).

**Test:** `chart-prerendered.spec.ts`: a chart with `auto` sends both forms, the rows `aria-hidden`, one `role="img"`, `--_columns-from` in rem, `errors` and `lost` empty; the case with `layout="columns"` (l. 58–63) stays as it is, its amounts do not touch. Unit: after `_containerWidth.set(300)` and `(700)` no wrapper and one form. Demo: height of the card with JavaScript off = on ± 1 px at 360, 768, 1280 px. No story changes (hydrated DOM equal). **Beside it, for WP6:** `project-overview.scss` l. 10 gives the card two columns by the width of the window; at 1280@32 the chart keeps 46 px and is 878 px high. `grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr))` in place of the media query keeps the two columns at 100 % and stacks them there; the developer checks the widths 768 and 1280.

## AC-107 The empty part of slider, gauge, target bar and stepper (WP3 gauge; WP4 slider, target bar, stepper)

**Decision.** The line of the progress bar, 1 px `--lc-field-line` around the empty part, for all four: slider (its number can be switched off, and a control needs its boundary), gauge (`showValue` too), target bar (it is read as a share of the whole) and the segments of the stepper's compact line (each is a button). The lines between the steps of the wide stepper stay `--lc-hairline`: the state stands in the marker (check, ring, number at 4.5:1), the line carries nothing. The fill keeps its colour and length. No input, no hook.

| Component | Rule |
|---|---|
| `lc-target-bar` | `.lc-target-bar__track { box-shadow: inset 0 0 0 1px var(--lc-field-line) }`. The forecast covers it: `.lc-target-bar__tint { fill: color-mix(in srgb, currentColor 30%, var(--lc-track)) }` in place of `fill-opacity: 0.3` (the same colour, opaque); forced colours `… 30%, Canvas` |
| `lc-stepper`, compact line | `.lc-stepper--horizontal .lc-stepper__step--pending::after { box-shadow: inset 0 0 0 1px var(--lc-field-line) }`; `box-shadow: none` in the forced colours block (it has a border there and would get two lines) |
| `lc-slider`, Chromium and WebKit | three layers in place of one: `background: linear-gradient(var(--_towards, to right), var(--lc-mark) var(--fill-percent, 0%), transparent var(--fill-percent, 0%)), linear-gradient(var(--lc-field-line), var(--lc-field-line)) var(--_end, right) / 1px 100% no-repeat, linear-gradient(var(--lc-field-line) 1px, var(--lc-track) 1px calc(100% - 1px), var(--lc-field-line) calc(100% - 1px))`; `&:dir(rtl) { --_end: left }`. The block for forced colours stays (one `background-image`) |
| `lc-slider`, Firefox | `&::-moz-range-track { box-shadow: inset 0 0 0 1px var(--lc-field-line) }`; the progress part covers it |
| `lc-slider` below 1024 px | `border-radius: 2px / 22px` in place of `--lc-radius-full`. Found on the way: with the 20 px borders the full radius is 22 px along the track, so in Chromium and WebKit both ends run to a point over 22 px (Firefox right). The line would end there too |
| `lc-gauge` | a third path under the value: `@if (restD())` `<path [attr.d]="restD()" [attr.stroke-width]="strokeW()" fill="none" stroke-linecap="round" class="lc-gauge__edge" />` **before** the track, and the track gets `strokeW() - 2`. `restD()` = the arc from the value's end to the end of the scale (`''` at 100 %), so no edge shows beside the fill. `.lc-gauge__edge { stroke: var(--lc-field-line) }`. New in forced colours, where the gauge kept its theme colours: edge `GrayText`, track `Canvas`, value arc `Highlight` |

| Contrast (computed) | light | dark |
|---|---|---|
| line on card · page · sunken | 4.25 · 4.01 · 3.95 | 4.57 · 5.81 · 5.57 |
| line on the soft grounds of the tones (success, warning, danger, info), lowest | 3.56 | 3.62 |
| track on card, before (stays inside the line) | 1.21 | 1.34 |
| fill on the track (unchanged) | 5.21 | 5.15 |

Measured in the frozen Storybook with these rules at 360 and 1280 px, light and dark: pixels inside the fill differ by at most 1 of 255 (rounding of the mix; 8 on single pixels of the stripes), no box changes its size; slider in three engines and RTL: line on the empty side, both ends round.

**Test:** the rules in the three sheets (as `stepper.component.spec.ts` l. 318 does); gauge: `restD()` at 0, 72 and 100, the edge stands before the track, track 4/6/10 px. Story measure: colour of the line at the empty end ≥ 3:1 in both themes, `lc-gauge` in forced colours. **Stories that change:** the AC-6 list.

## AC-108 Fields in a narrow column of a wide window with enlarged text (WP4)

**Decision.** The columns win: the line of the fields stops at 160 px. And so that the text does not pay for it, everything of the frame that is `rem` today (paddings, icons, ×, gaps) stops at its value of 100 % text, as the search field does since AC-59 and as the height of the fields (36 px) always did. **The room for the text in a column is then the same at 100, 150 and 200 % text.** No input, no hook; 100 % text unchanged.

A cap of 160 px alone (measured) leaves the date field 30.9 px for its text and the search field with × 4 px, and the select still passes by 50 px, with × by 110 px: its frame alone is 98 px, with × 158 px.

| Where | Rule |
|---|---|
| `styles/_mixins.scss` `least-width` (read by fields only; WP4 changes this line) | `inline-size: min(8rem, 37vw, 160px)` |
| `styles/_measures.scss` (read by input, date field and select only; WP4) | `--lc-control-padding-xs: 0 min(0.5rem, 8px)`, `-sm: 0 min(0.75rem, 12px)`, `-lg: 0 min(1.25rem, 20px)` |
| `styles/_parts.scss` `field-clear` (WP4) | box, margin and padding with `mix.capped(1.5rem / 0.125rem)`; the glyph with it |
| input | read-only line `calc(min(8rem, 37vw, 160px) - min(2rem, 32px))`; filter bar `min-width: min(8rem, 37vw, 160px)` |
| select | end paddings `min(var(--lc-space-8), 32px)`, `-9` 36, `-10` 40, `-12` 48; the two sums with × get `min(var(--lc-space-3), 12px)`, `mix.capped(1.25rem)`, `min(var(--lc-space-1), 4px)`, `mix.capped(1.5rem)`; icon box, chevron and × the same; line `min(3.5rem, 22vw, 90px)`, `&:has(.lc-select__clear)::after` `min(3.5rem, 22vw, 62px)` |
| date field | end paddings `min(var(--lc-space-10), 40px)`, `-12` 48, `-14` 56, `-16` 64; icon box `min(var(--lc-space-3), 12px)`, gap 4 px, icons `mix.capped(1.25rem)` (xs 1rem); **date and time:** `.lc-datepicker-time-wrapper { min-width: min(7rem, 100%) }` (7rem passed the column by 64 px) |
| combobox, tag input | `--_inset` of xs, sm, lg `mix.capped(…)`, gap, × and its margins `mix.capped(…)`; the line comes from the mixin or gets `160px` too |
| colour picker | gap 8 px, paddings 6 / 8 px, swatch 24 px, all `mix.capped(…)` (at 200 % the swatch is higher than its field today: 48 in 36 px) |

| Field in a `1fr` column of **160 px**, 1280@32 | width before | text before | width | **text** (= 1280@16) |
|---|---|---|---|---|
| input xs, sm, md, lg | 160 (256 with the line of AC-56) | 126, 110, 128, 78 | 160 | **142, 134, 128, 118** |
| date field xs, sm, md, lg | 160, lg 170 (256 with AC-56) | 62, 38, 31, 0 | 160 | **110, 98, 87, 74** |
| select xs, sm, md, lg | 194, 210, 209, 250 | 112 | 160 | **118, 110, 103, 90** |
| select lg with × | 270 | 112 | 160 | **62** |
| combobox xs, sm, md, lg · md with × | 256 | 222, 206, 224, 174 · 176 | 160 | **142, 134, 128, 118 · 104** |
| tag input · search md, lg, md with × | 256 | 224 · 170, 154, 114 | 160 | **128 · 106, 98, 78** |
| colour picker | 256 | 162 | 160 | **112** |

In a column of 208 px every value is 48 px more. Beside a text without a width a field takes 160 px at 200 % (before 256; select 132 to 160, before 194 to 250), at 100 % 128 px as in AC-56. 1280@24: 0 columns passed (before 32 px, select with × 48 px). 320@32 and 360@32: `37vw` is the smaller value there, the room for the text grows by the capped frame (date field md 27.5 → 83.5 px, search with × 10 → 70). Chromium, WebKit and Firefox: the same widths. 1280@16: every number of the table as in 4.1.0.

**Test:** `field-spacing.spec.ts` l. 106, 123, 138 and 182 pin the four lines; new per sheet: no bare `rem` in the paddings, gaps and icons named above. Story measure: every field in a grid cell of 160 and 208 px at 1280@32, passed by 0, room for the text as in the table. **Stories:** at 16 px root all hash-equal.

## AC-136 The compact line of the stepper with the description (WP4)

**Decision.** The description of the current step stands in a second line under „Step n of m **label**“, by default and without an input. In the wide form the kit shows every description; below 36rem it drops them all, so at 1280 px and 400 % zoom (320 px) a text the app wrote for the step it is in is gone (WCAG 1.4.10). Only steppers with a description change, and only below 36rem. Who does not want the line leaves the description out.

| | Rule |
|---|---|
| Template, after `__summary-current` in the same `@if` | `@if (current.description) { &ngsp;<span class="lc-stepper__summary-description">{{ current.description }}</span> }` (the line stays `aria-hidden`; the button's name has the description already) |
| Style | `&__summary-description { display: block; margin-block-start: 0.125rem; font-size: var(--lc-text-sm); overflow-wrap: break-word; }` with the hyphenation of AC-93; colour `--lc-ink-2` from the line, as the description of the wide form |
| JSDoc | `StepperStep.description`: "A second line under the label. In the compact form (below 36rem of the stepper's width) the description of the current step stands under its label (since 4.2)." · `progressLabel`: "…, with the current label after it and its description below" |

Tried in the bundle, second line against same line (both whole, page +0):

| Height of the compact line | without (4.1.0) | **second line** | same line |
|---|---|---|---|
| 360@16 „Set up your profile“ | 21 | **42.5** | 21 |
| 360@16 „Warten auf die Freigabe der Kostenstellenverantwortlichen“ | 21 | **62** (2 lines) | 42 |
| 320@32, the same text | 84 | **244** (4 lines) | 252 |

The same line is shorter while the description is short, but a longer one begins behind the label and goes on under the count, so label and state read as one sentence. The optional mark stays in the button's name only (a step without a description stays equal).

**Found on the way, same sheet:** the vertical form passes the page by 27 px at 320@32 (`navigation-stepper--localized`, „Zahlungsmethode“; only the horizontal labels may break). `.lc-stepper--vertical .lc-stepper__label { overflow-wrap: anywhere }` with the hyphenation of AC-93: 27 → **0**, `--vertical` equal.

**Test:** the line holds the description of the current step, follows `activeStep`, has none for a step without one, and stays `aria-hidden`. **Stories:** new `CompactLineDe` (`navigation-stepper--compact-line-de`, box of 328 px, step 2 of 4 „Freigabe“ with „Wartet auf die Kostenstellenverantwortlichen“); changed ones in the AC-6 list. **Demo:** `/projects` has no descriptions, nothing changes.

## AC-128 The arrow of a single combobox (WP4)

**Decision.** Opt-in. A combobox is typed into; its missing arrow says „type here“, and it is right for a search with a loader. Where it stands beside an `lc-select` for a given list, the page sets `showArrow`, and the closed field is the picture of the select. With it the field also behaves like one: the whole field opens the list, the arrow closes it again.

`readonly showArrow = input(false, { transform: booleanAttribute });` · JSDoc: "Shows the arrow of `lc-select` at the end of the field (since 4.2), for a single choice from a given list that stands beside other selects. The arrow turns while the list is open and closes it; a click on the field opens it, also with `openOnFocus` off or when the field has the focus already. The list then shows every option until the user types. No effect with `multiple`. @default false" · argType row the same.

| Part | Rule (`arrow = computed(() => showArrow() && !multiple())`, class `lc-combobox--arrow`) |
|---|---|
| Template | last in the frame, after spinner or ×: `<span class="lc-combobox__arrow" aria-hidden="true">` with the svg of `lc-select__chevron`. The × draws the select's svg (16 px) instead of `lc-icon`; not rendered while `disabled`, as in the select. No new text: the keyboard has ArrowDown and Escape |
| Frame | `flex-wrap: nowrap; gap: 0; padding-inline-end: 12px` · input `min-width: 0; text-overflow: ellipsis; margin-inline-end:` xs 0, sm 4, md 8, lg 16 px, beside × or spinner 0 |
| × | colour `--lc-ink-2`; `margin-inline: 4px 2px`, at `lg` and at `md` below 1024 px `10px` with `::before { inset: min(0px, (100% - 44px) / 2) }` |
| Arrow | 20 × 20 px, `--lc-ink-2`, turned as in the select (`--lc-duration`, `--lc-ease`; nothing moves with reduced motion). `::before`: as high as the field, −12 px on both sides, start 0 beside × or spinner |
| All of these | written with `mix.capped(…)` as in AC-108 |
| `onFrameClick` | arrow and list open → close, keep the focus; else focus the input and `openIfAny()` if `!openOnFocus() \|\| arrow()`. `onFrameMousedown` stays (no blur) |
| `visibleOptions` | with `arrow()` no filter while there is a choice and `query() === selectedLabel()`; else a chosen „Juli 2026“ would open a list of one |

**Compared with `lc-select`** in the frozen build with these rules, field 240 px, xs to lg, with placeholder, short text, long text, and long text with ×, 360 (touch) and 1280 px, light and dark: **56 of 64 pictures have no differing pixel** (max 1 of 255). The other 8 are `sm` at 1280 px: box, arrow and × equal, the text one pixel off (6.25 px round differently in an `input`, as in every `lc-input` beside a select).

| Measured | 360 px touch | 1280 px |
|---|---|---|
| Arrow opens, closes, opens again with the focus in the field; list | yes, 12 of 12 options | same |
| Type a letter · back to the label · Escape | 0 options · 12 · closed, arrow back | same |
| Target of the arrow, alone · beside the × | 44 × 44 · 32 × 44 (the × has its 44 × 44) | 44 × 36 · 32 × 36 |
| Field of 128 px (line of AC-56), text beside × and arrow, sm, md, lg | 38, 31.5, 30 | 52, 49, 44 |

32 px beside the × is the select's own measure; the target that opens is the whole field. RTL (arrow at the left end) and forced colours looked at: right.

**Test:** no arrow by default and with `multiple`; click opens, closes, opens with the focus inside; `openOnFocus` off; all options until typed; `aria-hidden`, input keeps the role and name; no × while disabled. **Stories:** `WithArrow` (`form-combobox--with-arrow`), `ArrowBesideASelectDe` (`--arrow-beside-a-select-de`: select and combobox in a two-column grid, sm, md, lg, „Verantwortlich“ from the sample staff; the story measure compares box, text start and arrow). All older combobox stories hash-equal. **Demo:** `/settings`, the field of the lead stands beside the select of the cost centre: `showArrow` there (WP6).

## AC-109 A field whose value the page or the form sets back (WP4)

**Measured first** (Jest on 4.1.0; the old value is written back in the same turn). The spec's sentence „in a form every field follows already“ does not hold: **only `lc-radio-group` does.** An amount that a form caps at 100 shows 1000 after the user typed it, while the form holds and sends 100.

| Old value comes back through | native `<input>` | `lc-radio-group` | the 18 other fields | **with this design** |
|---|---|---|---|---|
| `[formControl]`, `setValue(old, { emitEvent: false })` in `valueChanges` | follows | follows | **show the user's value, the control holds the old one** | **follow** |
| `[formField]`, an `effect` writes the model back | shows the user's | follows | **show the user's value** | **follow** |
| `[value]` / `[(value)]` without a form | shows the user's | with `controlled` | show the user's | the same; the choice fields follow with `controlled` |
| `[ngModel]` one way; a control with `updateOn: 'blur'`; a debounced field | shows the user's | same | same | same (the form has taken the value) |

**Decision 1, a fix without an input: in a form a field shows what the form holds.** All 18: checkbox, checkbox-group, switch, slider, rating, select, combobox, input, textarea, password-input, email-input, verification-code-input, number-input, tag-input, colour picker, date field, rich-text editor, date-range-picker. One helper, `internal/forms/follow-written.ts`, exported by its `index.ts` (what the radio group does today, taken out):

- `followWritten<T>(value: ModelSignal<T>, name: string, controlled?: Signal<boolean>)` returns `{ noted(changes: SimpleChanges): void; chosen(): void }`, called in the injection context as a field of the class.
- `noted`, called from `ngOnChanges`: `changes[name]` → keep `written = value()`; `changes['touched'] && changes['errors'] && changes['invalid']` → the field is in a form (Angular writes the three together, first pass, all three APIs).
- `chosen`, called right after each `value.set(…)` of the user (checkbox and switch `checked.set`, date field `entry.set` in l. 1281): outside a form and without `controlled` nothing; else `afterNextRender`: if something was written, it is not the chosen value, and the field still holds the chosen one → `signalSetFn(value[SIGNAL], written)`. No `valueChange`, as for each value the page writes. The render in between lets every `[value]`, `[checked]` and label binding notice the way back.
- **Not `inject(NgControl)`** as in the radio group: an app that has one field and no form would load 11.4 kB more (3.5 kB gzip, linked and tree-shaken as by the CLI). The three inputs cost nothing.

Built this way in a copy, three lines per field: 17 fields measured, all follow, one event each; the two waiting cases and every case without a form as in 4.1.0 (`date-range-picker` has the same mechanism, not measured). Known limit, Angular's own: a model set back by plain code right after the event, before anything read the form, leaves the form's control value at the user's value (`linkedSignal` sees no change; measured: once the value was read in between, the field follows). The page sets back in an `effect` or in `valueChanges`, as in the specs.

**Decision 2, `controlled` for the fields where one tap is one decision:** checkbox, checkbox-group, switch, toggle-group, select, combobox. `readonly controlled = input<boolean>(false);`, JSDoc: "The field shows `value` alone (since 4.2): when the page keeps or writes back the old value after `valueChange`, the old choice shows again. Off, the user's choice stays until `value` changes. In a form the field always follows the form. @default false" (checkbox and switch: `checked`, `checkedChange`; checkbox: „and `indeterminate`“, a second helper with `controlled` only; „no effect inside an `lc-checkbox-group`, where the group decides“; toggle-group, which is no form field: last sentence „Set it in a form too.“). Measured in the copy: one way and two way, all six follow with one event, an accepted choice stays, and without the input nothing changes.

**No `controlled` for the rest**, with the reason: **slider**, a drag emits on each step and the thumb would jump back under the finger (`min`, `max` are the limits); **typed text** (input family, number, tags, date, colour, editor), a native input keeps it too, taking a letter back moves the caret and breaks input methods, and a wrong text is answered by `error`, not by removing it (WCAG 3.3.1); **search-input** is no form field.

**Test:** `fields-in-forms.spec.ts`, a table over the 18 fields: `[formControl]` set back and `[formField]` set back by an `effect` (fail on 4.1.0; native value, look and form agree, one event), refused value entered a second time, `updateOn: 'blur'` and debounce keep it, `[value]` one way keeps it, the three inputs arrive together. Per field with `controlled` the cases of `radio-group.controlled.spec.ts` l. 159 to 225. `lc-radio-group` may move to the helper; its 15 tests stay as they are. **Stories:** `Controlled` in each of the six (`form-checkbox--controlled`, `form-checkbox-group--…`, `form-switch--…`, `form-toggle-group--…`, `form-select--…`, `form-combobox--…`) after the pattern of `form-radio-group--controlled`: the page refuses „4718 Lighting“ (no budget left) and says so in `error` (toggle-group has no `error`: in a line with `role="status"` below it); checkbox and switch „Release the order“ while a delivery is missing. Older stories hash-equal. **Demo:** none (a behaviour, not a look).

## AC-6 list

What these decisions change without a new input. A story that is not named here is equal by hash to 4.1.0 at 360 and 1280 px, both themes, 16 px root (stories that are not stable by themselves aside). 360 = touch, 1280 = mouse, compact.

| Cause | AC | What changes | Older stories that show it |
|---|---|---|---|
| Hyphen limit `6 3 3` from a 20 px root | 93 | At 100 % text nothing, except a long word in `lc-pipeline`: English words break from 8 letters. With enlarged text words from 6 letters may break; list `lg`, pipeline and month grid take their other layout | They enlarge their own root. 360: `components-card--page-card-large-text`, `--heads-large-text`, `data-display-chip--wrap-large-text`, `feedback-alert--narrow-container`, `--narrow-layout`, `feedback-next-step-card--equal-answers-at-200-text`, `navigation-sidenav--drawer-large-text-de`, `layout-app-shell--signed-in-large-text`, `--today-large-text`, `--toasts-in-the-shell-large-text`. 1280: `components-card--titles-large-text`, `data-display-chip--wrap-large-text`, `feedback-alert--narrow-container`, `feedback-next-step-card--large-text`, `navigation-sidenav--drawer-large-text-de`, `layout-app-shell--today-large-text`, `layout-hero--with-media-large-text` |
| Text of components reads `--lc-text` | 125 | 14 → 15 px on touch and in `roomy`, the two typed fields 16 px on touch. Compact at 1280 px: nothing | Every story below 1024 px or in `roomy` with a part of the first table of AC-125 (133 stories). A page grows in four at 360: `form-file-upload--image-grounds-white-logo` +12 px, `data-display-table--in-card` +11, `--load-on-scroll-de` +37, `--row-header-de` +6 |
| One size for chart legends | 124 | Legend 14 → 13 px at both widths | `charts-area-chart--stacked`, `--multiple-series`, `--legend-at-the-start`; `charts-donut-chart--with-legend`, `--custom-colors`, `--large`, `--pie`, `--legend-at-the-start-de`; `charts-line-chart--multiple-series`, `--gaps-and-forecast`, `--gaps-and-forecast-de`, `--legend-at-the-start-de`; `charts-scatter-plot--multiple-series`; `charts-stacked-bar-chart--square-legend-marks` (−6 px high at 360); `charts-term-band--legend`, `--de` |
| Drawer from 105 % text on | 94 | Nothing at 100 %; between 105 and 125 % the drawer takes the layout it has at 125 % | none at 16 px |
| Arrow beside the groups of the placeholder | 102 | A group shows the bar of its arrow, as the sidenav does | `navigation-sidenav-placeholder--open-groups`, `--sections-groups-and-logo`, `--group-links-and-reserved-icons`, `--item-size-sm` |
| Column of the bottom nav grows with its label | 103 | Labels and icons move sideways by up to 3.3 px at 360; type, height and targets stay | `navigation-bottom-nav--five-destinations`, `--overflow-more`, `--more-badge`, `--more-badge-three-characters`, `--badges-rtl` (second bar), `--long-label-de`, `--floating-large-text`, `--item-counts-large-text` |
| Band for texts that left the drawing | 104 | Plot starts 6 px lower: `charts-bar-chart--custom-format`, `--wide`, `charts-stacked-bar-chart--negative-values`; 2 px lower: `charts-bar-chart--single-color`. Plot 5 px narrower at 360: `charts-bar-chart--actuals-and-plan-horizontal`; 7 px: `charts-stacked-bar-chart--horizontal`. The ends of the gauge's scale move 1 to 8 px inwards. Columns whose amounts touch become rows | the named ones; every `charts-gauge--*` with a scale; `charts-waterfall-chart--german-cause-names` at 360 (columns 250 px high → rows 395.5 px) |
| Sparkline text, form before JavaScript | 105, 106 | Pictures: nothing. The prerendered HTML of `lc-waterfall-chart` with `layout="auto"` holds both forms until the chart has measured itself | none |
| 1 px line around the empty part | 107 | A line of 4 : 1 around the empty track; the ends of the slider are round below 1024 px. No box changes its size | `form-slider--*` (8), `charts-gauge--*` (9), `charts-target-bar--*` (8); stepper in the compact line: `navigation-stepper--narrow-container` at each width, and at 360 `--default`, `--at-first-step`, `--with-optional-step`, `--horizontal-de`, `--checkout-flow` |
| Description under the compact line | 136 | One more line, +21.5 px for a short description | the stepper stories of the row above, except `--with-optional-step` (no description on its current step) |
| Fields in a narrow column | 108 | Nothing at 100 %. With enlarged text the frames of input, select, date field, combobox, colour picker and tag input stop growing, and a field beside a text is 160 px at least, not more | none at 16 px |
| A field follows its form | 109 | Behaviour only: a field in a form that sets the value back shows the old value again | none |
| `showArrow`, `controlled` | 128, 109 | New inputs, off by default | none |

**Folders of these decisions that no package lists** (for the plan of the join): only the sweep of AC-93 and AC-125 touches breadcrumbs, chat, choice-prompt, copy-field, document-viewer, page-header, pagination, spinner, steps and accordion → **WP6**. `term-band` (AC-124) → **WP3**. `internal/forms` and the fields textarea, password-input, email-input, verification-code-input, date-range-picker (AC-109) → **WP4**; the three lines of `rating` (AC-109) → **WP4**, after WP1 is joined. The single lines of `_mixins.scss`, `_measures.scss` and `_parts.scss` in AC-108 → **WP4**, WP6 leaves them alone.
