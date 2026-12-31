# Design 094: print form, selection and tap, the plain combobox, pipeline and list on narrow places

Status per part: **WP1 final** · **AC-35 final** · **AC-20/22 final** · **AC-17 final** · **AC-26 closed** · **AC-27 final** · **AC-28 closed**. Each part is final as soon as it says so here.
Tried by injecting the rules into the frozen 4.2.0 build; the trial sheets lie in `tmp/094/design/` (`print.scss` is close to what WP1 writes).

## 1. Approach

| Part | Decision | Why |
|---|---|---|
| Print (WP1) | Extend. In print, `.lc-band` and `.lc-frame` declare the light roles again and paint white with a line; small fills behind text lose the fill, small shapes with a meaning keep it (`exact`) | One rule in the foundation turns all roles inside, so components need only what they paint themselves |
| Selection (WP1) | One rule in the foundation with existing roles; **no new role** | `--lc-mark` with `--lc-on-tone` is already the kit's pair for a filled mark in both themes |
| Tap (WP1) | One new role `--lc-tap` | It replaces the browser's light blue, and an app can change it in one place |
| Combobox (WP3) | Extend: input `startAtChoice` for (a), (b) and (c), implied by `showArrow`. The plain field stays as in 4.2.0 (corrected in review WP3, R-3-1) | §3.4 |
| Pipeline (WP2) | Extend: the upright line gets a second step below 7rem of its own width, label under the node; `orientation="auto"` as a third value of the existing input | A value of `orientation` can't contradict it, an extra boolean could (`vertical` and fit) |
| List (WP2) | Extend: an end part with several parts grows only when it is alone on its line | The row's own wrap decides; §3.6 |
| Assignment (WP2) | Equal tile boxes in the touch row at large text; headings stay (closed) | §3.7, §3.8 |
| Avatar group (WP2) | Closed, the limit goes into the JSDoc | §3.9 |

| Package | Builds from this design | Sections |
|---|---|---|
| WP1 | AC-9 to 11, 14, 15; the five `@property` lines for WP2; print rules of `logo`, `summary-band`, `footer`, `pagination`, `chip` (**five folders more**) | 3.1 to 3.3, first lines of 3.5 *`auto`* |
| WP2 | AC-17, 20, 22, 27; JSDoc for AC-28; nothing for AC-26; print rules of pipeline, calendar and the list's member initials | 3.1 (rows with WP2), 3.5 to 3.9 |
| WP3 | AC-35 | 3.4 |
| WP4 | No design row; the print rule of the gallery's active filter | 3.1 (*Also found*) |

Work packages as in `spec.md` → *Scope*; nobody owned the five folders of WP1's last point (one print rule each).

## 2. Public API

### WP1

| Name | Kind | Default | Sentence for the docs |
|---|---|---|---|
| `--lc-tap` | role | `color-mix(in oklab, var(--lc-mark) 10%, transparent)` | Tint that a phone lays over a link, a button or a row while it is tapped. |

No new input, no new hook. `--lc-badge-bg/-fg`, `--lc-avatar-bg/-fg`, `--lc-footer-bg` and the button's fills are not read on paper (an app's pair may be light text on a dark fill).

### WP3 · `lc-combobox`

| Input | Type | Default | JSDoc |
|---|---|---|---|
| `startAtChoice` | `boolean` (`booleanAttribute`) | `false` | Opens the list at the choice, as `lc-select` does (since 4.3): the list shows every option until the user types, with the choice marked, the arrow keys start at it, and typing replaces its text instead of adding to it. For a single choice from a given list. When the focus leaves the field, the text of the choice comes back, also in an emptied field, and text without a choice goes; the × is what clears the value. `queryChange` doesn't report that: a page that filters `options` itself passes all of them again on `touch`. `showArrow` includes it. No effect with `multiple`. |

`queryChange` stays what the user types, JSDoc: "The text the user types. Not emitted when an option is chosen, the × clears the field or the text of the choice comes back." The JSDoc of `value` stays as in 4.2.0. No other name or type changes. (Corrected in review WP3, R-3-1.)

### WP2 · `lc-pipeline`

| API | Change | JSDoc |
|---|---|---|
| `PipelineOrientation` | `'horizontal' \| 'vertical' \| 'auto'` (one value more) | – |
| `orientation` | default stays `'horizontal'` | Layout direction. A horizontal line needs the room of its nodes and gaps: five `md` steps 172 px, five `sm` steps 116 px. In a narrower place, such as two cards side by side on a phone, it widens the page: put the cards below each other, or use `vertical`, or `auto` (since 4.3): horizontal, and upright where a step has less than 2.75rem, so five steps below 252 px (`md`) or 236 px (`sm`). Below 7rem `auto` puts the labels under the nodes, which `vertical` doesn't. With `auto` a line in a place that gives it no width asks for 16rem. With `activeStep` a horizontal line stands upright below 16rem anyway, and `auto` does the same. |

## 3. Anatomy and layout

### 3.1 What prints how (AC-9 to AC-12, 24, 25)

The sheet is the same with and without background graphics and from the light and the dark page.

| Part | On paper | Rule (all inside `@media print`) |
|---|---|---|
| `.lc-band`, `.lc-band--bright`, `.lc-frame`, frame parts of `lc-app-shell` | White ground, light roles for everything inside, 1 px line `--lc-field-line` (4.25:1 on white) | Foundation, below |
| `lc-hero` on a band | The same, the line follows the hero's own corners; grid and curve are left out; a highlighted word in `--lc-mark` | Host `outline: 0`; `.hero`: `background: var(--lc-band-1); --_highlight: var(--lc-mark); outline: 1px solid var(--lc-field-line); outline-offset: -1px`; `.hero--grid::before`, `.hero--edge-curve::after`: `display: none`. The light hero is unchanged |
| `lc-summary-band` | The line on the box, inner lines hairline | Host `outline: 0`; `__box` `border-color: var(--lc-field-line)`; `__figure` `border-color: var(--lc-hairline)` |
| `lc-footer` `primary`, `dark` | White with the line of the foundation | `background: var(--lc-band-1)` (also over `--lc-footer-bg`; `dark` paints `--lc-ground-0` itself, 31 % ink without this) |
| `lc-logo` `theme="auto"` in a band or frame | The logo for light grounds | Put the `.lc-band` and frame selectors of `on-dark` into the existing `@media screen` block. An explicit `theme="dark"` stays the page's choice |
| `lc-button` `primary`, all tones, also `lc-button-link`, `lc-split-button` | No fill, border and label in the tone's ink, like `outline` | After the tones, at least as heavy as `.btn-tone-*`: `.btn-primary { --_fill: transparent; --_fill-hover: transparent; --_fill-active: transparent; --_on-fill: var(--_ink, var(--lc-mark)); border-color: currentColor }`. Other variants and disabled unchanged |
| `lc-avatar` with initials or an icon | No fill, `--lc-ink`, a ring | `.lc-avatar:not(:has(> .lc-avatar__image))`: `box-sizing: border-box; background: var(--lc-surface); print-color-adjust: exact; color: var(--lc-ink); border: 1px solid var(--_ring, var(--lc-field-line))` (white, so it covers its neighbour in a stack); `.lc-avatar--member-n { --_ring: var(--lc-member-n) }`; `__status` `print-color-adjust: exact` |
| `lc-badge` | No fill, text and the existing `currentColor` border in the tone | `background-color: transparent; color: var(--_tone)`; `__dot` `exact` |
| `lc-progress-bar`, `lc-icon-tile`, `lc-gantt-chart` | As on the light page | `print-color-adjust: exact` on `.progress-bar__track`, `.progress-bar__fill`, the tile's host, `.lc-gantt__bar`, `.lc-gantt__bar-progress`, `.lc-gantt__today` |
| `lc-pipeline`, `lc-calendar` (WP2) | As on the light page | `exact` on `.lc-pipeline__node`, `.lc-pipeline__connector`; on the calendar's entries, dots and the mark of today, whose number keeps its light-page pair |

**Also found** by a census of all 1,771 stories with these rules (`tmp/094/design/print-census.mjs`): the same light text on a fill, in parts the AC don't name. Same form: no fill, ink of the light page, line in the ink.

| Part | On paper | Package |
|---|---|---|
| `lc-pagination` current page · `lc-chip` `emphasis` | `background: transparent; color: var(--lc-mark); border-color: currentColor`: 6.31:1. In the chip by its own names: `--_tone-soft: transparent; --_tone: var(--lc-mark); --_tone-line: currentColor` | WP1 |
| `lc-gallery` active filter | the same | WP4 |
| `lc-list` initials in a member colour | `.lc-list__avatar--member-n`: `background: none; box-shadow: inset 0 0 0 1px var(--lc-member-n)`; its `.lc-list__avatar-initials`: `color: var(--lc-ink)` | WP2 |
| Every floating part: `--lc-shadow-float` | `0 0 transparent` wherever the roles are declared; the hairline stays. A blurred shadow is a solid grey block in macOS' renderer | WP1 (review R-1-1) |
| Check box, radio, switch, stepper, timeline, the icon tiles of card, next-step card, alert and toast, and the small marks of eight more | `print-color-adjust: exact`; the list is in `review-wp1.md`, B | WP1 (R-1-2) |
| `lc-slider` · send button of `lc-chat` · count of `lc-avatar-group` | The value as a bar on a 1 px line · an outline like `lc-button` · a ring | WP1 (R-1-3, R-1-4) |
| Left as they are | Tooltips, the skip link, a picked or dragged item (never there in a print at rest); the dark `lc-provider-button` (a brand's own colours); disabled texts | – |

**Why fills go and shapes stay:** a button's, badge's or avatar's fill says nothing the label doesn't; a bar's length, a tile's tone and a node's state are only in the colour. `exact` on the bands was rejected: 46 % ink, and it takes the choice from the reader.

Foundation, at the end of the layer beside the print rule of 4.2 (new mixin `roles.on-paper`):

```scss
.lc-band, .lc-band--bright, #{$frame} {
  color: var(--lc-ink);
  @include roles.roles;
  @include roles.frame-light;               // the frame's own names, light
  --lc-frame: var(--lc-surface);
  --lc-band-1: var(--lc-surface); --lc-band-2: var(--lc-surface); --lc-band-glow: var(--lc-surface);
  --lc-band-tile: transparent;
  --_lc-tone-ground: var(--lc-surface);
}
.lc-band.lc-band, :root:not([data-lc-frame='light']) :is(#{$frame}) { color-scheme: light; }
.lc-band, .lc-frame { outline: 1px solid var(--lc-field-line); outline-offset: -1px; }  // not the shell's nav and header
```

The ground keeps its rule and takes white from `--lc-band-1/2`: white, not transparent, so graphics on or off is the same sheet. `outline`, not `border`: no box changes its size.

**Keeping a dark band on paper** (for `docs/colors.mdx`, replaces "a band and `.lc-frame` keep their colours"):

```css
@media print {
  .lc-band {
    print-color-adjust: exact; /* also without the background graphics */
    color-scheme: dark;
    --lc-surface: #0d2e3c; /* the ground of the band */
  }
}
```

**Changed 2027-01-01 (review of WP1):** the snippet above is the developer's, shorter and with every role inside; new are the rows for shadows, small marks, slider, send button and count, and the white ground of the avatar. The selector `.lc-band.lc-band` in the block above is built as `.lc-band`: the order in the layer is enough.

### 3.2 Selected text (AC-14)

```scss
@media (forced-colors: none) {
  // dark page; the system's dark page the same inside `@media (prefers-color-scheme: dark)` with `:root.system:not(.light)`
  :is(:root:not(.light, .system), .lc-theme-dark, .lc-band:not(.lc-band--bright), :root:not([data-lc-frame='light']) :is(#{$frame})) {
    &::selection, & *::selection { background-color: color-mix(in srgb, var(--lc-mark) 99%, transparent); color: var(--lc-on-tone); }
  }
}
```

- In the foundation layer: an app's own `::selection` wins. A light page and `.lc-band--bright` keep the reader's own colour. A light card inside a dark part takes the pair in its light values.
- **99 %, not opaque:** Chrome and WebKit blend an opaque selection colour with the ground themselves (WebKit 5.1 to 7.0:1 instead of 9.7); a colour with alpha is painted as given.
- **Not `Highlight`/`HighlightText`:** the pair differs per engine and system, can't be pinned by a spec, and stands out from the ground by only 1.6 to 2.1:1 in WebKit and Firefox.

### 3.3 Tap (AC-15)

`--lc-tap` stands in `roles.roles` and again in the mixin `frame` (a `var()` inside a role is resolved where it is declared). `-webkit-tap-highlight-color: var(--lc-tap)` on `:root` and again on `.lc-theme-light, .lc-theme-dark, .lc-band, $frame, $surfaces`, because the property inherits as a finished colour. In the layer, so an app's own rule wins. `lc-bottom-nav` and `lc-provider-button` keep `transparent` (they show their own pressed state). An own part switches it off with `-webkit-tap-highlight-color: transparent`.

### 3.4 Combobox (AC-35)

| Case (single choice) | 4.2.0 plain | 4.3 plain | `startAtChoice` or `showArrow` |
|---|---|---|---|
| Open with a value | List filtered by the label, nothing marked | same | Every option, choice marked, scrolled to it |
| Click, tap, ArrowDown or `focus()` that opens | Caret in the text, typing appends | same | Text of the choice selected, typing replaces it |
| First ArrowDown / ArrowUp | First / last option (AC-40) | same | The choice |
| Click into a field that has the focus and a closed list | Opens only with `openOnFocus` off | same | Opens |
| Leave with other or no text, value set and its option known | Text stays | same | Label of the choice comes back, **no `queryChange`** (as `showArrow` in 4.2) |
| Leave, value set, option not known (loader) | Text stays | same | Text goes (as `showArrow` in 4.2) |
| Leave, no value | Text stays | same | Text goes (as `showArrow` in 4.2) |
| × | Clears for good | same | same |

**Change note (review WP3, 2026-12-29).** The first version put the label back in every single-choice field and emitted `queryChange` with it. That was wrong, and the build only followed it:
- **Plain field.** "Free-text input with suggestions" is what the class documents. A page that takes a street from the list and lets the user add " b" reads the text from `queryChange`; it works in 4.2.0 and lost the text in the first version, with no input to get it back (tried `[value]="null"` with `controlled` too). AC-35 says "Off: … unchanged", and an assertion did pin the text (`combobox.arrow.spec.ts`). A field for a choice from a given list sets `startAtChoice`, one attribute.
- **No event when the label comes back.** The label as a query leaves a page that filters `options` itself with a list of one, or of none where its server doesn't know the composed label (`showArrow` in 4.2.0: all options after emptying). `''` means "the user emptied the field" and makes a page that clears its value on it lose the choice. Choosing an option emits no `queryChange` either, so such a page needs `(touch)` to put its options back in both cases. Measured in `review-wp3.md`.

**Build notes:** split `arrow()`: a new computed `startsAtChoice = (startAtChoice() || showArrow()) && !multiple()` takes its place in `showsChoice`, `chosenIndex`, scrolling, `onFrameClick`, `selectChoiceText`; `arrow()` keeps only the button and the class. `settleText()` runs for `startsAtChoice()` after the 200 ms, sets the label back and emits nothing. `focus()` calls `selectChoiceText()` too. When only the window changes, nothing is put back (as now).

### 3.5 Pipeline (AC-20, AC-22)

```
upright, label beside (≥ 7rem)     upright, label below (< 7rem: 112 px at 100 %, 224 px at 200 %)
(✓)  Choose                        (✓)
 |                                 Choose            label = whole column
(•)  Read                           |                stub 16 px, 4 px from the text and from the node
                                   (•)
                                   Read
```

| Part | Below 7rem |
|---|---|
| Condition | `@container lc-pipeline (width < 7rem)`, after the 16rem block. Beside the node a label has 7rem − 2.5rem = 72 px there, about nine letters; less breaks words letter by letter. A size of the container, so 104 px behave the same at 100 % and at 200 % |
| `__step` (and `__hit`) | `inline-size: 100%; flex-direction: column; gap: var(--lc-space-1); padding-bottom: var(--lc-space-5)`; the last step `padding-bottom: 0` |
| `__connector` | `top: auto; bottom: var(--lc-space-1); height: calc(var(--lc-space-5) - 2 * var(--lc-space-1))`; x, weight and colour as in the 16rem block (RTL too). It never runs through a label |
| `__text` | `padding-top: 0; inline-size: 100%` |

**`auto`** (no script, no list of step counts):

```scss
// host: `lc-pipeline-host--auto` when orientation is 'auto' and there is no activeStep; the list keeps `lc-pipeline--horizontal`
:host(.lc-pipeline-host--auto) { /* grid as in `measured`, but */ > .lc-pipeline-frame { container: lc-pipeline-auto / inline-size; } }   // stands before the two rules with `measured`, so they win
.lc-pipeline--auto {            // [style.--_n]="steps().length", so it is in the prerendered HTML
  flex-wrap: wrap; row-gap: 0;
  --_lc-pipeline-over: clamp(0px, (var(--_n) * max(var(--lc-pipeline-node-size), 2.75rem) + (var(--_n) - 1) * var(--lc-pipeline-gap) - 100cqi) * 1000, 1px);
}
@container style(--_lc-pipeline-over: 1px) { /* the upright rules of the 16rem block as a mixin, but `__step { flex: 0 0 100% }` instead of a column direction on the list */ }
@container style(--_lc-pipeline-over: 1px) { @container lc-pipeline-auto (width < 7rem) { /* label below */ } }
```

- **Changed in the review of WP2 (R-2-1):** a step counts with at least 2.75rem, not with its node alone. In 172 px the nodes just fitted and a label had 28 px (DE 18 breaks inside words). Five `md` steps turn below 252 px, close to the 16rem of a progress line. The upright `auto` line keeps the small label below 480 px (tried: 14 px breaks more German words).
- The other container name keeps the 16rem rule away at normal text. With enlarged text the 4.2 rule applies (`lc-pipeline`, 16rem), with `auto` too.
- `@property --_lc-pipeline-over { syntax: '<length>'; inherits: true; initial-value: 0px }` is needed for the style query. It goes beside `--_lc-text-enlarged` in `styles/_typography.scss`: **WP1 adds these five lines**, WP2 asks for nothing else there.
- The 16rem block, the two `auto` blocks and the 7rem block share two mixins (`upright`, `label-below`).

Measured with the trial sheet, the same in Chromium, Firefox and WebKit:

| Place | 4.2.0 | New |
|---|---|---|
| `progress-in-columns` 360@32, column 104 px | Label 24 × 260 px, line 958 px high | Label 104 × 42 px, line 544 px, page +0 |
| `progress-in-columns` 360 and 1280 at 100 % (120, 580 px), `narrow-de`, `long-labels-de` | – | Same boxes |
| Five steps in two cards at 360 | page +84 | `auto`: 122 × 254 px, page +0 |
| Five steps in four columns of 70 px at 360 | page +392 | `auto`: label below, 70 × 421 px, page +0 |
| Five steps in four columns at 768 (172 px), DE | horizontal, label 28 px | `auto`: upright, 172 × 233 px, 0 breaks |
| One card at 360 (292 px), two cards at 768 (324 px), four columns at 1280 (300 px) | horizontal | `auto`: horizontal, same boxes |

### 3.6 List, end part (AC-17)

The end part of a row with two or three parts (badge, metadata, action) asks beside the text for its widest part only, so they stack as now. Alone on its line it takes the whole line, and the parts stand side by side at the end edge. No threshold and no script: the row's own wrap decides.

```scss
// Inside the existing block `.lc-list--vertical .lc-list__item:has(> .lc-list__trailing:not(:empty))`, at least its weight
&:has(> .lc-list__trailing > :nth-child(2)) {
  > .lc-list__content { flex-grow: 1e12; }      // 1. the text takes the free room up to its own width
  &::after {                                    // 2. what is left goes here, so the end part doesn't grow beside the text
    content: ''; order: 1; flex: 1e6 0 0; margin-inline-start: calc(-1 * var(--_lc-list-gap));
  }
  > .lc-list__trailing {                        // 3. grows only when it is alone on its line
    order: 2; flex: 1 0 min-content; flex-flow: row wrap; justify-content: flex-end; align-items: center;
    column-gap: var(--lc-space-2);              // row-gap 4 px as now
  }
  > .lc-list__chevron { order: 3; }
}
```

`order` moves nothing on the screen: DOM, Tab and reading order stay. The row has no pseudo-element today. Rows with one end part don't match and keep their rules. If the parts don't fit side by side, they wrap at the end edge.

| All list stories with two end parts, boxes old against new | Result (Chromium, Firefox and WebKit the same) |
|---|---|
| `link-rows-with-action-de` 360, row *Dachgarten Morgenbucht* | 137 → 109 px: text 44, gap 4, one line 44 (the button is a 44 px target below 1024 px, so not the 96 px the AC estimates), padding and line 17. The text keeps 183.8 px |
| Every other row at 360, 700 and 1280 px, 100 % text | Same boxes (±0.1 px) |
| 320 and 360@32 | Rows whose part had wrapped are 43 to 48 px less high; text room the same, page +0 |
| 1280@32 | Same boxes |

### 3.7 Assignment: headings (AC-26, closed)

`form-assignment--groups` at 360 px, x of heading and group title / slot label, tile and field:

| Form | x | Cost |
|---|---|---|
| 4.2.0 | 29 / 29 px | 5 px beside the title of *another* card above or below it |
| Headings with `--lc-card-padding` | 34 / 29 px | The step moves into the card: the heading stands 5 px beside its own hint, tiles, labels and fields, again at every group, and at the end edge the count ends 5 px before the field |
| Everything with `--lc-card-padding` | 34 / 34 px | Fields 302 → 292 px, two tiles beside each other 147 → 142 px, card 5 to 11 px higher: less room for tiles, which the AC excludes |

One line inside a card is worth more than one line across two cards, so it stays as in 4.0. `lc-card` is unchanged too.

### 3.8 Assignment: tile row on touch (AC-27)

Equal tile boxes, only with enlarged text. In the existing `mix.enlarged-text` block, `@container lc-assignment (width < 36rem)`, `@media (pointer: coarse)`:

```scss
.lc-assignment__item { block-size: 100%; }   // the entries already stretch; the text stays in the middle of its tile
```

| `form-assignment--de`, touch | 4.2.0: first tile, tallest, empty below | New |
|---|---|---|
| 320@32 | 76, 148, 72 px | all 148 px, 0 |
| 360@32 | 76, 112, 36 px | all 112 px, 0 |
| 360 at 100 % | 44, 60, 16 px | unchanged (the AC's limit; the pool ends at 14rem there, so taller tiles would all stand on its edge) |

Rejected: wider tiles (at 85 % the next tile just shows, wider hides that the row goes on), two rows (needs the height the pool saves on a phone). Widths, row height (156, 120 px) and the other stories stay the same; Chromium, Firefox and WebKit alike.

Seen beside it (4.2.0, 360 px, 100 % text, touch), **built in WP2 with the rule of review WP2, R-2-2** (only the default changes; a page's value counts as before): the pool's limit of 14rem leaves no room under a tile with two lines (`de`, 0 of 13 px) and lets the row reach 4 px out of the pool under a long heading (`long-pool-label-de`).

### 3.9 Avatar group beside a text (AC-28, closed)

No rule in the kit meets the three conditions. The group can't see its neighbour's longest word: in a flex row both give way in proportion to their widths, so a group that may fall to one face does so beside **every** long text, also where the text could break. What is left is a limit on the row's width. Measured in a flex row, six faces, root 32 px:

| Form | 320 px, long text | 320 px, one long word (307 px) | 360 px, long text |
|---|---|---|---|
| 4.2.0 | `md` 2+2+1+1, text 124 px, page +0 | page +259 | 2+2+1+1, text 164 px |
| Least width of one face below 9.2rem of row | **`md` and `sm` 1+1+1+1+1+1**, page +0: the tower that 4.2 removed, beside any text | page +187; a word of 185 px still 9 px too wide (`md` leaves 176) | as 4.2.0 |
| 4.2.0, the text has `overflow-wrap: anywhere` | 2+2+1+1, page +0 | **page +0** | as 4.2.0 |

The text belongs to the page, and one declaration on it solves the case at every width. A hook on the group would be one declaration too, with a worse result. So: **no rule, and the limit in the docs.** JSDoc of `AvatarGroupComponent` (and the same sentence in the description of `data-display-avatar-group--large-text`): "With enlarged text at least two faces stay in a line. Beside a text in one row, let the text break (`min-width: 0; overflow-wrap: anywhere`): a single long word makes the row wider than a phone of 320 px otherwise."

## 4. States

| Part | State | Look |
|---|---|---|
| Print | hover, focus, selected | Not on paper; disabled as on the screen |
| Tap | `:active` on touch | Tint `--lc-tap` over the part, besides the part's own pressed state |
| Combobox | open, filtered, empty, loading, disabled | Unchanged; the marked choice looks as with `showArrow` |
| Pipeline | done, active, error, clickable, focus | Unchanged at every width; the focus ring is around node and label |
| List row | hover, selected, busy, disabled, focus | Unchanged; they belong to the row. A long badge and action wrap at the end edge |
| Tile | picked, used, dragged, focus | Unchanged, on the taller box |

## 5. Theming

| Pair | Values (computed, WCAG) |
|---|---|
| Line of a band on paper | `--lc-field-line` #6f7d84 on white 4.25:1; text on a printed band is the light page's (`ink` 17.5:1, `ink-2` 7.7:1) |
| Selection, text on it / it on its ground, default brand | Dark field 9.7 / 8.2:1 · dark paragraph 9.7 / 6.8:1 · band 15.7 / 7.6:1 (from the pixels in Chrome 159 visible, WebKit 27.2, Firefox 157; ±0.1 between them). 4.2.0 in Chrome: 1.32, 1.29, 1.46:1 |
| Selection, lowest over nine brand colours | Dark page 8.2 / 5.8:1 · band and frame 16.0 / 7.2:1 · light card inside a dark part 5.9:1 |
| Tap at 10 %, lowest over nine brand colours | `ink`/`ink-2` on the tinted ground: light surface 13.9 / 6.1, light sheet 12.4 / 5.5, dark surface 8.1 / 5.5, band 5.4 / 4.7, frame 6.4 / 4.8 on a selected row; selected row light 10.4 / 4.56, dark 6.6 / 4.51. `ink-3` 4.6 on a surface, 4.15 on the light sheet: a flash of a moment, no resting state |

10 % and not the 12 % of the proposal: at 12 % `ink-2` on a selected row falls to 4.38:1 in both themes.

## 6. Accessibility

- List: `order` follows the visual order that was there, so reading, Tab and screen agree. The action keeps its 44 px below 1024 px.
- Combobox: the marked choice has `aria-selected="true"` and the check as with `showArrow`; Escape, Tab and Enter as now. The label coming back is not announced: the focus is elsewhere.
- Pipeline: order, names and `aria-current` unchanged; only the place of the label changes. A `clickable` step stays one button around node and label.
- WP1: no semantics change. Forced colours: no selection rule there, print unchanged. The tap tint is never the only feedback (`:active` and the action itself stay).

## 7. Texts

No new built-in text in any package. German is checked in the `-de` stories at 360 px and at 200 % text.

## 8. Stories

| Package | Story | Shows |
|---|---|---|
| WP1 | none new; the print rules, the selection and the tap change no rendering at rest. `docs/colors.mdx`: the table "what prints how", the dark band on paper, one paragraph each for selected text and the tap, with a small `.lc-band` sample to select in | review by PDF and by selecting |
| WP3 | `form-combobox--starts-with-a-choice` sets `startAtChoice` (existing, named in the AC) | opening, marking, replacing |
| WP3 | new `form-combobox--start-at-choice-de`: two fields side by side, „Kostenstelle“ with and without `startAtChoice`, value `4713 Bauleitung`, eight options; description says what to type | the difference: left the label comes back on leaving, right the text stays |
| WP2 | `components-pipeline--progress-in-columns` (existing) | label below at 360@32 |
| WP2 | new `components-pipeline--auto-in-columns` and `--auto-in-columns-de`: five steps (the DE set of `long-labels-de`) with `orientation="auto"` in two cards, in four columns and in one wide card | upright only where the line doesn't fit |
| WP2 | `data-display-list--link-rows-with-action-de` (existing): first row wrapped, second beside, third with one part; `--contact-list`, `--rich-items`, `--notification-list` at 360@32. One sentence in the description of `--link-rows-with-action`: where badge and action stand | the three cases side by side |
| WP2 | `form-assignment--de` on touch at 320 and 360@32 (existing) | equal tiles |
| WP2 | `data-display-avatar-group--large-text` (existing): the sentence of §3.9 in the description | the limit |

**Demo:** WP2 none for the pipeline (its page has the room). WP3 none (the settings page uses `showArrow`). WP1 none (no new part; the start page is one of the PDFs).

## 9. Verification

| AC | How |
|---|---|
| AC-9 | PDFs (`pdf.mjs`, `pdfcmp.py`; ids: the five hero stories of the AC, `layout-hero--aurora-band`, `layout-footer--dark`, `navigation-header--on-a-dark-band`, `components-card--band-tiles`, `data-display-summary-band--budget-de`, `navigation-tabs--muted-tabs`, `layout-app-shell--print`, demo start page): strongest text ≥ 16:1 (trial 16.5 to 17.5), dark ink 0 to 2 %, dark page against light page 0 px, with against without graphics no visible difference |
| AC-10 | PDFs of `components-button--primary` and all tones, `data-display-avatar--*` with initials and member colours, `components-badge--*`: text ≥ 4.5:1 (4.2.0: 2.3:1 without graphics) |
| AC-11 | PDFs of the progress bar, icon tile and Gantt stories without graphics: shapes there, as on the light page |
| AC-12 | Specs read the sheets: every selector of 3.1 stands in `@media print`; none sets `exact` on a band |
| AC-13 | Computed values equal in the three engines with print media emulated |
| AC-14 | `tmp/094/design/sel.mjs --engine=chrome\|webkit\|firefox`; spec computes both ratios for the brand colours of `role-contrast.spec.ts` and lists the dark parts |
| AC-15 | Computed `-webkit-tap-highlight-color` on the six elements of the AC; pairs in `role-contrast.spec.ts` |
| AC-35 | Specs: each row of the table in 3.4, typed `Sa` over „4713 Construction“ gives `Sa`; emptied with Backspace and left, with `startAtChoice` and with `showArrow`: label back, value unchanged, no `queryChange`; plain field: text stays, no event; `multiple`: nothing. Existing specs stay green, `combobox.arrow.spec.ts` unchanged |
| AC-20 | `progress-in-columns` 360@32: values of 3.5; the other pipeline stories hash-equal at 360, 1280 and 360@32; clickable steps and RTL looked at once |
| AC-22 | The two new stories at 360, 768, 1280: values of 3.5; spec: `auto` sets the class and `--_n`, `horizontal` neither, `auto` with `activeStep` is the progress line; prerendered HTML has both |
| AC-17 | `tmp/094/design/list.mjs` (boxes of every part, old against new) or the shots: values of 3.6; 1 of 40 stories differs at 360, none at 1280 (before AC-29). From right to left tried at 360: mirrored. The AC's "about 96 px" is 109 px, because the action is 44 px high there |
| AC-26 | Closed, 3.7: `form-assignment--*` hash-equal at 360 and 1280 |
| AC-27 | `tmp/094/design/tile.mjs`: values of 3.8; every assignment story hash-equal at 100 % and with a mouse |
| AC-28 | Closed, 3.9: avatar and avatar-group stories hash-equal at every width; the JSDoc sentence is in the manifest |
