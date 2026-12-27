# Design 092 b1: cards, small dialog form, toast, colour and contrast

- **Status:** ready and frozen for the build since the handoff in log.md
- **Spec:** [spec.md](spec.md) — AC-13 … 19, 31, 32, 59, 60, 61, 83 (K4-10), 84 (K4-11), 85 (K4-15), 98 (FI4-3), the case list of 101 (K4-22), 111 … 114 (K4-23) and 116 (found with K4-23), each with AC-1 … 9. Follows Part A of [design.md](design.md) and contradicts none of it.
- **Change notes:** 2026-12-27, fourth note (review-b1.md, R-B1-4): in AC-31 the head of a dialog without lines gets `z-index: 1`, marked "corrected". The target of its × reaches 6 px below its slot, the head ends after 4, and the body lay over the last 2 px (44 × 42 px to touch). · 2026-12-26, third note (review-b1.md, R-B1-1): in AC-15 the two `max-width` lines marked "corrected" leave 0.1 px of the line free. A control as wide as its line gave the spacer no room, so it stood 0.4 px under the title and 1.4 px above the body. The table there and §7 name the new case; §4 has the painted 3.56 instead of 3.59. · 2026-12-26, second note: AC-116 (a projected button with `fullWidth`) has a section of its own after AC-111 … 114 and rows in §1, §2 and §6 to §8; it was a follow-up in §7. **For a build of K4-23 that has begun:** the two `fullWidth` rules of `below` and their test go, because the rule of AC-116 covers `below` too, and in the class JSDoc the sentence on `fullWidth` moves to `[slot='actions']`. · 2026-12-26: K4-23 (AC-111 … 114) added, with a section of its own before AC-19 and its rows in §1, §2 and §6 to §8; nothing else changed. AC-31: with AC-81 of [design-b5.md](design-b5.md) the row "Off, roomy" holds from a 768 px window; below it the compact row counts.
- **Reading:** the build needs §2, §3 and §6 to §8. §4 is the record of the measured values.
- **Measured on:** the static Storybook of 4.0.0 with the rules below injected ("before" is 4.0.0). Scripts in `tmp/092/b1/` of the main working copy, shots in `tmp/story-shots/092/b1/`. `card-final.scss` there is the card's sheet of 4.0.0 with every card rule of this file in its place; `diff` it with `card-4.0.0.scss`. Folders without a path are below `libs/angular-ui-kit/src/lib/`. "360@32" is a 360 px window with a 32 px root (200 % text).

## 1. Approach

| AC | Decision |
|---|---|
| 13 | `footerLayout="equal-inline"`: the buttons' side padding goes from 8 to 2 px |
| 14 | `truncateTitle`: up to two lines while the enlarged-text switch is on (from a 20 px root) |
| 15 | A head with an action wraps when the longest word of its title has no room beside it |
| 16, 17, 18 | `lc-next-step-card`: a hook for the smallest height, an input that shows the reason of a disabled button as a line, a slot for a line under the buttons |
| 19 | `lc-card`: input `highlighted`, border only |
| 31 | `lc-modal`: input `showDividers` (the name `lc-list` has), a hook for the title size |
| 32 | No inverse look: it contradicts the light toast of 4.0, and the action already has the accent colour. One line of CSS keeps the × at the edge when the toast wraps |
| 59 | A 1 px line on the edge of the empty track; the soft track stays |
| 60 | Correct as it is (§4) |
| 61 | The listed items pass. The pressed ground of `outline` and `ghost` with a tone failed and is fixed with AC-85 |
| 83 | In a muted card an icon that belongs to another part keeps that part's colour |
| 84 | Slot `[card-header-start]`; filled, it replaces the built-in `icon` |
| 85 | Reproduced. The ground of the selected entry moves one step towards the frame, so in the light theme it gets **lighter**, not darker: the label is darker than the ground |
| 98 | `provideSurface` is exported from the card's entry as it is; the rest is documentation and a spec |
| 101 | No design: the cases to measure stand at the end of AC-16 … 18 |
| 111 … 114 | `lc-next-step-card`: the value `below` of `actionsLayout`, for a card with a form. The buttons stand under the body at every width; in a narrow card only the title stays beside the tile |
| 116 | `lc-next-step-card`: a projected button with `fullWidth` fills a line of its own again, as up to 3.65. Another action keeps its own width and stands on the line before or after it |

## 2. Public API

| Kind | Name | Type | Default | JSDoc |
|---|---|---|---|---|
| input, card | `highlighted` | `boolean` | `false` | Draws the border in the accent colour, for the one card of a page that asks for something (since 4.1). Only the border changes: it is not `selected`, so there is no tint and nothing is announced. Ignored on `variant="muted"`. |
| slot, card | `[card-header-start]` | — | — | A small picture before the title, such as an `lc-icon-tile` (since 4.1). It stands where the built-in `icon` stands and replaces it. In a collapsible or a link card it belongs to the click area; a button or link in it stays clickable. Shows only with `title`. |
| function, entry `card` | `provideSurface()` | `ValueProvider` | — | For the `providers` of a component of your own around `lc-card`, `lc-drawer`, `lc-modal` or `lc-popover` (public since 4.1): what a page projects through it then stands in the card, so lists, tables and charts leave their own frame out. Without one of the four in it, its content would have no frame at all. `framed` on a part decides for that part. |
| input, next-step-card | `showDisabledReason` | `boolean` | `false` | Shows `primaryDisabledReason` and `secondaryDisabledReason` as a line under the buttons while the button is disabled, instead of as its tooltip (since 4.1). The line is tied to its button by `aria-describedby` and read once. |
| slot, next-step-card | `[slot='actions-note']` | — | — | A line under the buttons that starts where they start, in every layout (since 4.1). For a hint that belongs to the action, or for the reason of a projected disabled button. Shows only with actions. |
| CSS hook, next-step-card | `--lc-next-step-card-min-height` | length | unset (`layout="row"` from 44rem: `5rem`) | Smallest height of the card in every layout, so a text that changes its length doesn't move the page (since 4.1). The card still grows with larger text. |
| value of `actionsLayout`, next-step-card | `below` | `'inline' \| 'stacked' \| 'below'` | `'inline'` stays | Always under the body, each action at its own width, the primary first (since 4.1). For a card with a form, whose button follows the field it submits. Below 480 px card width only the title stands beside the icon tile; message, body, blockers, meta and actions have the full width. |
| input, modal | `showDividers` | `boolean` | `true` | Draws the lines under the head and above the footer (since 4.1). Without them a short question or a small form reads as one piece, and title and buttons stand closer to the text. Keep them where the body scrolls. |
| CSS hook, modal | `--lc-modal-title-font-size` | length | `--lc-font-size-lg` | Size of the title (since 4.1). |

Classes and lines appear only for values other than the default. Sentences to add to existing JSDoc and argTypes:

| Where | Sentence |
|---|---|
| card `truncateTitle` | From 125 % text size it shows up to two lines (since 4.1). |
| card `headerActionWrap` | Without it the action moves below the title only where the title's longest word has no room beside it (since 4.1). |
| card `variant`, `muted` | its own icons in `--lc-ink-3`; since 4.1 an icon tile, a button or a badge in it keeps its colours |
| card `icon` | For another picture use the slot `[card-header-start]` (since 4.1). |
| card, class | In a component of your own around the card, add `providers: [provideSurface()]` (since 4.1, same entry), so that what a page projects through it has no second frame; see *Design Tokens/Surfaces*. |
| next-step-card `primaryDisabledReason`, `secondaryDisabledReason` | With `showDisabledReason` a line under the buttons instead of the tooltip (since 4.1). |
| next-step-card, class, "Narrow layout" (replaces the whole point, which still describes 3.x) | below 480 px of card width (a CSS container query on the host) message, body, blockers and meta stay in the column beside the icon tile, and the actions have a line of their own under it, aligned with the text. With `actionsLayout="below"` (since 4.1) only the title stands beside the tile, everything else has the full width. |
| next-step-card, class, `[slot='actions']` | A button or button link with `fullWidth` fills a line of its own at every card width, with `"mobile"` below 481 px of window width; only in a row (`layout="row"` from 44rem) it stays as wide as its label. |
| next-step-card, class, `[slot='body']` | For a form set `actionsLayout="below"`, so the button follows the field (since 4.1). |
| next-step-card `layout`, type and input | No effect with `actionsLayout="below"`. |
| next-step-card `actionsStyle` (type and input), `secondaryLabel` | Where they name `stacked` with the primary first, they name `below` too. |
| story `NarrowOnPhone`, comment (describes 3.x) | The text stays beside the icon tile, the action has a line of its own under it, at its own width. |
| button and button link `variant` | On a selected or a hovered row take `outline` or `ghost`: the tint of `secondary` comes on top of the row's. |

## 3. Rules per AC

### AC-13 (`card.component.scss`, equal-inline footer)

`padding-inline: 8px` becomes `2px` (adapt the comment above the rule). The label is centred, so the space beside it is `max(2px, (box − label) / 2)`: at least 8 px wherever the label fits with 8 px. Measure that visible space (a `Range` round the label), not the computed padding.

| „Stimmt“ / „Kein Vertrag“ | 4.0.0 | 4.1 |
|---|---|---|
| 320 px, DejaVu Sans | „Kein Vertrag“ on two lines | one line each, 4.3 px beside it, both 48 px high |
| 360 px, DejaVu Sans | one line, 14.3 px | the same |
| 320 / 360 px, system font | one line, 14.2 / 24.2 px | the same |

In a narrow card three short answers now share one row (4.2 px beside „Vielleicht“ at 320 px) instead of the third standing alone.

### AC-14 (`card.component.*`)

Inside the existing `mix.enlarged-text` block, after its rule `.card-truncate-title .card__title`. At 100 % text the `nowrap` rules stay, and the badge keeps `flex-shrink: 0`.

```scss
.card-truncate-title .card__title:not(:has(> :is(.card__link, .card__toggle))),
.card-truncate-title .card__title > a.card__link,
.card-truncate-title .card__title-text {
  display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; white-space: normal;
}
.card-truncate-title .card__title:has(> :is(.card__link, .card__toggle)),
.card-truncate-title .card__title > button:is(.card__link, .card__toggle) { white-space: normal; }
```

Template: the two buttons (`.card__toggle` in `#cardToggle`, `.card__link--button` in `#cardLink`) hold the title in `<span class="card__title-text">{{ title() }}</span>`, because WebKit doesn't clamp a `<button>`; the `<a>` stays without. The heading's `title` attribute stays.

Chromium, WebKit and Firefox at 360 px, plain, link, heading button and toggle: one line at root 16 as before; exactly two lines with an ellipsis at root 24 and 32; the badge keeps its size (34 × 20, 49 × 30, 65 × 40 px); the whole card still takes the click; overflow 0.

### AC-15 (`card.component.scss`, before the block "Head that wraps (3.50, `headerActionWrap`)")

```scss
.card__header:where(:has(> .card__header-action:not(:empty))) {
  --_lc-card-head-top: 0px;
  flex-wrap: wrap;
  row-gap: calc(var(--lc-space-3) + var(--_lc-card-head-top));

  // Gets width, and by its ratio height, only on the line of a dropped action: beside the title all free
  // room goes to the title column. The height keeps it off the body.
  &::after {
    content: ''; flex: 1 1 0; min-inline-size: 0; max-inline-size: 0.1px;
    margin-inline-start: calc(-1 * var(--lc-gap)); aspect-ratio: 1 / 1000;
    max-block-size: calc(1.3 * var(--lc-card-title-font-size, var(--lc-heading)) + 24px - var(--_lc-card-head-top));
  }
}
// A subtitle aligns the head at the top, where the action reaches 12 px above its line.
.card:where(:not(.card-collapsible)) > .card__header:where(:has(.card__subtitle)):where(:has(> .card__header-action:not(:empty))) { --_lc-card-head-top: 12px; }
:where(.card__header:has(> .card__header-action:not(:empty))) > .card__header-left { flex: 1000000 1 min-content; }
.card-truncate-title .card__header-left { flex-basis: 0; } // cut, not covered: as in 4.0.0
.card__header-action:where(:not(:empty)) { flex: 1 1 auto; min-width: 0; max-width: calc(100% - 0.1px); } // corrected: 0.1 px stays free for the spacer
// Collapsible: action and chevron as one unit, as `headerActionWrap` does. A heavier rule would beat the
// large-text rules (roomy phone: 40 instead of 36 px).
:where(.card-collapsible) .card__header-action:where(:not(:empty)) { max-width: calc(100% - var(--lc-gap) - 20.1px); margin-inline-end: calc(var(--lc-gap) + 20px); } // corrected, the same
:where(.card-collapsible .card__header-action:not(:empty)) + .card__chevron { margin-inline-start: calc(-1 * (var(--lc-gap) + 20px)); }

// in the block of headerActionWrap:
.card-header-wrap .card__header::after { content: none; }
// in the enlarged-text block, in `.card__header`, after its declarations (the compat check reads the first rule):
&::after { content: none; }
```

Keep the `:where()` forms: they let the existing rules win, and `styles/density.large-text.spec.ts` stays as it is.

| 360 px, head 278 px wide (Chromium, WebKit, Firefox) | Under the title | Above the body |
|---|---|---|
| Before: 220 px search, „Objekttypen“ with a badge | covers the title | 1.4 px |
| 220 px search, 44 px high, plain · with a subtitle | 12.8–14.2 · 12.4 px | 13.4 px |
| Control 36 px high, plain · with a subtitle | 16.8–18.2 · 16.4 px | 17.4 px |
| Control as wide as its line or wider (220 to 280 px at 320 to 390 px, plain and collapsible), corrected | 12.4–14.2 px | 13.4 px |

Where the title fits, the action stays beside it: „Offene Lieferscheine“ with 160 px, „Leistungsverrechnung“ (hyphenated) with 120 px. With `truncateTitle` nothing changes at 100 % text.

### AC-16, 17, 18 (`next-step-card`)

The slot, the built-in buttons and the link get one new wrapper; the lines stand below it. `--empty` stays on `__actions`.

```html
<div class="lc-next-step-card__actions">
  <div class="lc-next-step-card__buttons"><!-- actions-slot, built-in buttons, link --></div>
  <p class="lc-next-step-card__reason" [id]="…"><!-- one per shown reason --></p>
  <div class="lc-next-step-card__note"><ng-content select="[slot='actions-note']" /></div>
</div>
```

```scss
.lc-next-step-card { align-content: space-between; min-block-size: var(--lc-next-step-card-min-height, auto); }
.lc-next-step-card--row { min-block-size: var(--lc-next-step-card-min-height, 5rem); } // in the 44rem query
.lc-next-step-card__actions { display: flex; flex: 0 0 auto; flex-direction: column; gap: 0.5rem; margin-inline-start: auto; }
.lc-next-step-card__buttons { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 0.5rem; }
.lc-next-step-card__actions:has(> .lc-next-step-card__reason, > .lc-next-step-card__note:not(:empty)) > .lc-next-step-card__buttons { justify-content: flex-start; }
.lc-next-step-card__reason, .lc-next-step-card__note {
  min-inline-size: 100%; max-inline-size: 16rem; margin: 0;
  font-size: var(--lc-text-sm); line-height: var(--lc-line-height-normal); color: var(--lc-ink-2);
  overflow-wrap: break-word; hyphens: auto;
}
.lc-next-step-card__note:empty { display: none; }
```

- Order, flex and indent stay on `__actions`; the alignment of the buttons moves to `__buttons`: stacked `flex-direction: column; align-items: stretch`, below 30rem and dismissible below 44rem `justify-content: flex-start`. Both full-width rules of the stacked layout (`> *` and the four button places of AC-10) **must move** to `__buttons`: left on `__actions`, 56 of 60 cases fail and buttons are up to 166 px too narrow. `--lc-button-overflow-wrap` stays on `__actions`.
- With `showDisabledReason` the button gets `ariaDescribedBy` and an empty `disabledReason`, so the text is read once. No line for an enabled or absent button. Two different reasons: the primary's first. The same text shows once, with both buttons tied to it. Ids come from a creation counter, as in the card.
- A projected button: the consumer renders `<span slot="actions-note" id="…">` with `@if` under the condition that disables the button and sets the button's `ariaDescribedBy`. Removing beats hiding: a hidden element is still read through `aria-describedby`.

| Text of 1 / 2 / 3 lines | Hook unset | Hook set |
|---|---|---|
| 360 px | 140 / 159.5 / 179 px | `13rem`: 208 / 208 / 208 px |
| 1280 px, 560 px box | 80.5 / 100 / 119.5 px | `8rem`: 128 / 128 / 128 px |
| row, 992 and 720 px | 80.5 / 80.5 / 100 px | `7rem`: 112 / 112 / 112 px |

At 200 % text the card grows past the hook (416.5 / 533.5 / 611.5 px) and nothing is cut. A line in the row at 1024 px: start edge equal to the buttons, 8 px below them, card 27 px higher (gap and line), overflow 0. A long reason wraps at 256 px. 108 of 108 shots of the 27 stories stay identical with the wrapper.

**AC-101, cases to measure** (developer of Part A, once the wrapper above is in, because AC-10's selectors move into it; record in `build.md`):

| Axis | Values |
|---|---|
| Cards | `stacked-cases` and `stacked-cases-de` (Part A is writing them): both `actionsStyle` × short pair · long pair · link with a second action, short · the same, long · one button · one link = 12 cards per language |
| Added by this file | one stacked card with a disabled primary, `showDisabledReason`, a secondary and a note; `stacked-actions` for projected buttons |
| Width · text · direction | 320, 360, 390, 1024, 1280 px · root 16 and 32 px · `ltr` and `rtl` |
| Print per `.btn` | its width minus the content width of `__actions` (0 ± 0.5 px); the text's box lies inside the button's; lines of the label at 360 px (2 for the long pairs); page overflow 0 |

Measured for this file on Part A's build of 20:06 with the wrapper and the moved rules: 180 of 180 cases 0 px, and 80 of 80 with a reason and a note below. That covers German labels in Chromium, a link with the default style only. Still open: English labels, a link with `equal`, projected buttons, and the real build.

### AC-111 … 114 (`next-step-card`, `actionsLayout="below"`)

For a card with a form in its body: the button stands under the field it submits, at every card width, and a narrow card gives the field the full width. `lc-header` has the same word for the same choice (`contextPlacement="inline | below"`).

```text
card under 30rem              card from 30rem on, however wide
[tile] Title           ×      [tile] Title                            ×
Message                              Message
[ field                ]             [ field                         ]
Consent text                         Consent text
(Submit) (Second)                    (Submit) (Second)
Reason, note                         Reason, note
```

**Class and template.** `cardClasses()` adds `lc-next-step-card--actions-below`, and `--row` only without `below`. In the template the secondary button stands before the primary with `inline` only (`=== 'inline'`) and after it otherwise (`!== 'inline'`), as in `stacked`: the line starts at the field's edge, and when it wraps the primary is on top.

```scss
// 1. Joins the stacked rule, in front: the component spec reads `--actions-stacked .__actions {` right before `order`.
.lc-next-step-card--actions-below .lc-next-step-card__actions,
.lc-next-step-card--actions-stacked .lc-next-step-card__actions { order: 1; flex: 1 1 100%; margin-inline-start: 0; padding-inline-start: var(--_nsc-indent); }

// 2. After the stacked rules.
.lc-next-step-card--actions-below .lc-next-step-card__buttons { justify-content: flex-start; }

// 3. After the block of the dismissible card (44rem), whose indent weighs the same, and before "Wide".
// Tile, text and × lie in one grid cell. The text keeps the tile's place free in its own first
// line, so the title can move under the tile when its longest word has no room beside it.
@container lc-next-step-card (width < 30rem) {
  .lc-next-step-card--actions-below {
    display: grid;
    grid-template-columns: minmax(0, 1fr);

    .lc-next-step-card__icon, .lc-next-step-card__body, .lc-next-step-card__dismiss { grid-area: 1 / 1; }
    .lc-next-step-card__dismiss { justify-self: end; }
    .lc-next-step-card__actions { padding-inline-start: 0; }

    .lc-next-step-card__body {
      display: flex; flex-wrap: wrap; gap: var(--lc-gap-xs) var(--lc-gap);
      &::before { content: ''; inline-size: 36px; block-size: 36px; }
      > * { flex: 1 1 100%; min-inline-size: 0; }
      > .lc-next-step-card__title { flex-basis: min-content; align-self: center; overflow-wrap: break-word; }
    }
    &.lc-next-step-card--dismissible .lc-next-step-card__body > .lc-next-step-card__title { margin-inline-end: calc(20px + var(--lc-gap)); }
  }
}
```

- The title's rule **must stay** inside the body's rule: the scope attribute gives `> *` more weight than a rule that names only the title.
- `break-word`, not the `anywhere` of the base rule: `anywhere` makes the narrowest width one letter, and the title would never move.
- The body stays one box. With `display: contents` (as in 3.65) the space of the smallest height (AC-16) would spread between all lines instead of standing above the buttons.

| With | What holds |
|---|---|
| `layout="row"` | `below` wins at every width. One row from 44rem on would put the button beside the field again, and an app may set `row` for all its cards |
| `variant="soft"` | The same places, only the colours of the soft card |
| `dismissible` | The × keeps the top corner; the title keeps its 20 px and a gap free. In a narrow card the lines under the title have the full width |
| `actionsStyle="equal"`, link | Side by side at their own width, primary or link first |
| reason, note | Under the buttons, at their start |
| projected button with `fullWidth` | Fills the line (AC-116) |
| Tab order, right to left | Body, buttons, × as before; only logical properties |

Width of the field in the card of `field-large-text` with a consent text (AC-81 counted in, so `roomy` equals `compact` below 768 px; until the branches are joined `roomy` gives 230 and 270 px with `below`):

| Window · text | Card | `inline` | `below` |
|---|---|---|---|
| 320 px · 100 and 200 % | 286 px | 200 px | 250 px |
| 360 px · 100 and 200 % | 326 px | 240 px | 290 px |
| 1280 px, compact / roomy | 576 / 560 px | 361 / 311 px | 490 / 458 px |
| the request's cards, 320 px at 200 % and 360 px | 276, 316 px | 190, 230 px (4.0.0: 174, 214) | 240, 280 px |

From 30rem on the text column is the card less 86 px (`compact`) or 102 px (`roomy`), and less 34 or 40 px more with a ×; measured at 480, 560, 704, 960 and 1216 px. The buttons start 0 px from the text and stand 14 px under it (`roomy` from 768 px: 20 px). Checked with these rules: 700 cards of 20 stories (320 and 360 px at 200 % text, 360, 1024, 1280 px, both densities, both directions) in Chromium and 84 each in WebKit and Firefox; 126 titles in the three engines, never cut and never under the ×; all 32 stories without the value pixel-equal in 128 shots. What is left is older than this value: at 200 % text the 88 px target of the × reaches 17 px over the card's edge, as in 4.0.0; the page does not get wider.

**Why the default stays.** The owner accepted the text card with its message and buttons in one line beside the tile on the 360 px pictures; only a control in the body needs more room. **Why no form is detected** (`:has(input)` and the like): every existing card with a field would change (AC-6). A control of the consumer's own that draws no native input would not be found, and a field that loads late would move the card. One attribute says it plainly and holds in prerendered HTML.

**Demo:** none for this value; the demo's one next-step card (`apps/demo/src/app/pages/project-detail/project-overview.html`) holds only text.

### AC-116 (`next-step-card`, a projected button with `fullWidth`)

Since 4.0.0 the button is as wide as its label in every layout but `stacked`: the `lc-button` around it is a flex item and shrinks to it. Up to 3.65 the card had a rule against that. It comes back, written for the parts the card has now.

```text
4.0.0, card of 560 px            now, at every card width         unchanged: layout="row" from 44rem
[tile] Title          (Invite)   [tile] Title                     [tile] Title              (Invite)
       Message                          Message                          Message
                                        (        Invite        )
                                        (Later)
```

```scss
// 1. Before the block "Narrow: the actions move below the text".
// A projected button with `fullWidth`: the actions have a line of their own, and the button fills it.
@mixin full-width($button, $card: '.lc-next-step-card') {
  // `below` has its line already, and no indent in a narrow card.
  #{$card}:not(.lc-next-step-card--actions-below) .lc-next-step-card__actions:has(.lc-next-step-card__actions-slot #{$button}) {
    order: 1;
    flex: 1 1 100%;
    margin-inline-start: 0;
    padding-inline-start: var(--_nsc-indent);

    > .lc-next-step-card__buttons { justify-content: flex-start; }
  }

  // The `lc-button`, or the wrapper around it. A link with the class has its 100 % itself.
  :host ::ng-deep #{$card} .lc-next-step-card__actions-slot > :has(#{$button}) { flex: 1 1 100%; }
}

// 2. At the end of the block "With a ×" (width < 44rem).
@include full-width('.btn-full-width');

// 3. At the end of the block "Wide" (width >= 44rem). In a row the button keeps the width of its label.
@include full-width('.btn-full-width', '.lc-next-step-card:not(.lc-next-step-card--row)');

// 4. After the block "Wide". A media query as in the button itself, so prerendered HTML is right.
@media (max-width: 480.98px) { @include full-width('.btn-full-width-mobile'); }
```

- **What the rule asks:** only what stands in the actions slot, at any depth, never what the body holds (AC-113). The usual form is a wrapper, `<div slot="actions">` around the buttons, so a child selector would miss most of them. In a wrapper that is a block or a column the button fills the line; in a flex row of the page's own it keeps the width of its label, as in 3.65 and in any other row.
- **Why it stands in the two width blocks:** nothing has to be set back for the row, and `--row` stays in its own block, which `next-step-card.row-layout.spec.ts` asks for.
- **The second action:** every `fullWidth` button has a line of its own. Another action keeps the width of its label and stands on the line after or before it, in the order of the markup, at the start of the text. Two `fullWidth` buttons stand one below the other. In 3.65 both shared the line, stretched; then neither "fills its line", and an action that never asked for it changes its width. Who wants them side by side leaves `fullWidth` out; equal widths one below the other are `actionsLayout="stacked"`.

| With | What holds |
|---|---|
| `inline`, `below`; `soft`; note; smallest height (AC-16) | A line of its own under the text, at its start (`below` in a narrow card: at the edge of the card's content); the note under the buttons, the spare height above them |
| `stacked`; `layout="row"` from 44rem | Unchanged |
| `layout="row"` below 44rem | As the default card |
| `dismissible` | The × keeps the top corner; in 4.0.0 a long label pulled it into the second line of a card from 44rem |
| `fullWidth="mobile"` | Up to 480 px of window width as `true`, from 481 px as without the option |
| Tab order, right to left | The order of the markup; only logical properties |

Width of the `.btn` and height of the card in px, 4.0.0 → now, the same in light and dark:

| Story, window | Card, 100 % text | Button | Card height | Card, 200 % text | Button | Card height |
|---|---|---|---|---|---|---|
| `soft`, 360 px | 328 | 91.7 → 242 | 144 | 296 | 129.9 → 210 | 323 |
| `soft`, 560 px | 528 | 91.7 → 442 | 84 → 144 | 496 | 129.9 → 410 | 284 |
| `soft`, 1024 px | 992 | 85.5 → 906 | 80.5 → 138.5 | 960 | 121 → 874 | 125 → 194.5 |
| `soft`, 1280 px | 1248 | 85.5 → 1162 | 80.5 → 138.5 | 1216 | 121 → 1130 | 125 → 194.5 |
| `form-in-body`, 360 px | 328 | 86.5 → 242 | 197 | 296 | 121.5 → 210 | 345 |
| `form-in-body`, 560 px | 440 | 86.5 → 354 | 197 | 440 | 121.5 → 354 | 300 |
| `form-in-body`, 1024 and 1280 px | 440 | 80.4 → 354 | 183.5 | 440 | 113.1 → 354 | 283.5 |

- In a card of exactly 360, 560, 1024 and 1280 px the button has 274, 474, 938 and 1194 px, the card less 86.
- In all 64 runs it starts 0 px from the text, stands 14 px under the body and nothing overflows. Its height (48 px, from a 1024 px window 44; at 200 % text 58 and 55.5), its colours and the contrast of its label (6.21:1 in both themes) are those of 4.0.0.
- The field of `form-in-body` keeps its width (240 and 352 px, at 200 % text 208 and 352). In a card from 30rem on the text gains the width the button took beside it: a field in a 560 px card goes from 377.6 to 472 px.
- Every content of the slot (one and two buttons, a second action before and after, a link, a wrapper as block and as column, `"mobile"`, a label with a word of 35 letters) in all layouts, both densities and both directions, from 320 px with 200 % text on: 12,160 cards in Chromium and 3,200 each in WebKit and Firefox, no fault; the cards the rule must not reach are unchanged. At 200 % text the target of the × reaches 17 px over the card's edge, as in 4.0.0.
- With the hook of AC-16 the height stays with one, two and four lines of text: 240 px at 360 px (15rem), 192 px at 1024 and 1280 px (12rem).
- 30 of the 32 stories are pixel-equal at 360, 1024 and 1280 px and at 360 px with 200 % text; the other two are `soft` and `form-in-body`.
- Measured with these rules and those of `below` injected into the Storybook of `feat/4.1-part-actions` (68b1562c), not in a build.

**Demo:** none; the demo's one next-step card is a row with a built-in button.

### AC-19 (`card.component.scss`, after `&-selected`)

```scss
&-highlighted, &-highlighted:hover { border: 1px solid var(--lc-mark); @media (forced-colors: active) { border: 2px solid Highlight; } }
```

Class `card-highlighted` only with `highlighted() && variant() !== 'muted'`. Outlined, clickable and link cards keep their size; `flat` gets 1 px more per side, as with `selected`. With `selected` the tint stays.

### AC-31 (`modal`)

Class `lc-modal--no-dividers` only when off (in `modalClasses()`):

```scss
.lc-modal--no-dividers {
  // corrected (R-B1-4): the target of the × reaches 2 px into the body, which lay over it
  .lc-modal__header { z-index: 1; padding-block-end: var(--lc-space-1); border-block-end: 0; }
  .lc-modal__footer { padding-block: var(--lc-card-padding); border-block-start: 0; }
  // 4 px: the focus ring of a field at the edge of the scrolling body is not cut.
  &:not(.lc-modal--body-flush) .lc-modal__body { padding-block-start: var(--lc-space-1); }
  &:not(.lc-modal--body-flush) .lc-modal__body:has(+ .lc-modal__footer:not(:empty)) { padding-block-end: var(--lc-space-1); }
}
// the rule .lc-modal__header h1 … h6:
font-size: var(--lc-modal-title-font-size, var(--lc-font-size-lg));
```

| `size="sm"`, 360 and 1280 px | Title → text | Text → buttons | Buttons → edge (side) | Height |
|---|---|---|---|---|
| Before | 40.3 px | 30 px | 13 px (18) | 186 px, with a field 225 px |
| Off | 14.3 px | 21 px | 18 px (18) | 156 px, with a field 195 px |
| Off, roomy (card padding of 4.0.0) · 360@32 | 14.3 · 17 px | 26 · 25 px | 23 (23) · 18 px | overflow 0, title 36 px at 200 % |

**Docs:** `docs/typography.mdx`, section "Titles", a paragraph after the table: titles inside a component have their size built in; another size for one place comes from `--lc-page-header-title-font-size`, `--lc-card-title-font-size` (default `--lc-heading`) or `--lc-modal-title-font-size` (default `--lc-font-size-lg`, 18px). The same line for the hook in the class JSDoc of `ModalComponent`.

### AC-32 (`toast.component.scss`, enlarged-text block)

`.lc-toast__container { flex-wrap: wrap; justify-content: flex-end; }`. Without it the × stands alone at the start of its line (up to 280 px from the end edge). „Drei Lieferscheine sind jetzt im Archiv und nicht mehr hier.“ with „Rückgängig“ or "Undo" at 360@32 in three engines: five lines, the action below, nothing cut, × at the end edge (also RTL), overflow 0. 100 % text is unchanged.

### AC-59 (`progress-bar`, `progress-ring`, `styles/_progress.scss`)

- Bar: `.progress-bar__track { box-shadow: inset 0 0 0 1px var(--lc-field-line); }`, for `xs` (2 px) `inset 0 -1px 0 0`. The fill covers it and the layout stays. Forced colours drop the shadow and keep the outline.
- Ring: one more circle `lc-progress-ring__edge` between track and value, `r = radius + stroke / 2 − 0.5`, 1 px, `--lc-field-line`, hidden in forced colours.
- Accent fills in dark: the track's ink share goes from 15 % to 7 %. The fills had 2.50 to 2.66:1 on it, now at least 3.08:1 (light 3.15 to 4.53).
- A darker track can't work: the accent has 6.3:1 to the card, so a track of 3:1 would leave 2.1:1 for the fill.

### AC-83 (`card.component.scss`, replaces `:host ::ng-deep .card-muted lc-icon`)

```scss
// An icon of the tile's own content is quieter than its text. An icon that belongs to another part (an icon
// tile, a button, a badge) keeps that part's colour; `:not(:defined)` is any element with a component's name.
:host ::ng-deep .card-muted lc-icon:where(:not(.card-muted :is(.card__icon, :not(:defined)) lc-icon)) { color: var(--lc-ink-3); }
```

The old rule recoloured every icon in the card, also the card's own `icon`; the new one none of them. Contrast of the icon, own colour → under the old rule (light; dark): icon tile 3.83 → 1.01; 5.30 → 1.48 · button 6.21 → 1.06; 6.21 → 3.22 · badge 5.42 → 4.95; 4.95 → 4.60 · chip 5.42 → 5.03; 5.59 → 4.72 · tabs 5.86 → 5.44; 8.40 → 7.09 · alert 4.67 → 1.25; 6.58 → 1.26. An icon in a nested card or in an app's own component keeps that component's colour too. The chevron of a muted collapsible card stays `--lc-ink-3`.

### AC-84 (`card.component.*`)

First child of `.card__header`, before `.card__icon`: `<div class="card__header-start"><ng-content select="[card-header-start]" /></div>&ngsp;`

```scss
&__header-start {
  flex: none; display: flex; align-items: center;
  &:empty { display: none; }
  &:not(:empty) + .card__icon { display: none; } // the slot wins over `icon`, as [card-badge] does over `badge`
}
// A control in the slot stays clickable above the toggle; link cards already lift theirs.
:host ::ng-deep :where(.card-collapsible > .card__header > .card__header-start :is(a[href], button, input, select, textarea, summary, [tabindex])) { position: relative; z-index: 2; }
```

```
360 px, with a subtitle            without                        360@32
[##] Title of the card   [ + ]     [##] Title of the card [ + ]   [##]
[##] Subtitle            (tops)         (centres)                 Title of the card
                                                                  [ + ]
```

- 14 px (`--lc-gap`) to the title. With a subtitle the tops are equal, without one and in every collapsible head the centres. RTL mirrors it. A 38 px picture gives a head of 45 px, a 26 px one 33 px.
- A 36 px action stays beside the title; one of 200 or 220 px gets its own line (AC-15). At 360@32 the title goes 24 px below the picture with the full width, `truncateTitle` shows two lines there, the action follows below, and a chevron stays at the end edge. Equal in Chromium, WebKit and Firefox, overflow 0.
- An empty slot adds no box and no gap: with it in every head, no card story moves (360, 1280, 1024@24, 360@32, roomy).

### AC-85 (`styles/_roles.scss`, `button.component.scss`)

**Reproduced** with `lc-button variant="secondary"` (label `--lc-mark` #186978 on its own 10 % tint) on `background: var(--lc-frame-selected)` outside `.lc-frame`, light frame, light theme, default brand: 4.500 exact, 4.495 with the ground rounded, 4.456 as painted, hovered and pressed 4.362. The label alone has 5.11 there. Inside `.lc-frame` the same button has 11.6 (light frame) and 6.7 (brand frame).

```scss
// styles/_roles.scss, frame-light: one step nearer to the frame (4.0.0: 14 % and 40 %)
--lc-frame-selected: light-dark(color-mix(in oklab, var(--lc-brand) 13%, #ffffff), color-mix(in oklab, var(--lc-fill) 35%, var(--lc-ground-1)));

// button.component.scss
// .btn-secondary: hover and pressed lose their `background-color` (12 %). The tint stays 10 % in every state;
// the line of 30 % and 60 % is the sign. Adapt the comment above the rule.
// .btn-tone-primary (was --lc-hairline) and each tone (was --lc-tone-X-line): the step the neutral button has
--_soft-active: color-mix(in oklab, var(--_ink) 4%, var(--_soft));
// Pressed by key without hover: the hover label too. Before the block of the pressed toggle.
.btn-outline:active:where(:not(:disabled, .btn-loading)) { color: var(--_ink-hover); }
.btn-ghost:active:where(:not(:disabled, .btn-loading)) { color: var(--lc-button-ghost-hover-fg, var(--lc-button-ghost-fg, var(--_ink-hover))); }
// A toggle that is on, hovered (was --lc-hairline, 3.55 in a band)
background-color: var(--lc-button-pressed-hover-bg, color-mix(in oklab, var(--lc-mark) 4%, var(--lc-selected)));
```

Neutral `outline` and `ghost` keep `--lc-hover` and `--lc-selected`. Button sizes don't change.

### AC-98 (`card/index.ts`, comments in `internal/surface`, docs)

```ts
// card/index.ts
export * from './card.component';
export { provideSurface } from '@lifecorner/angular-ui-kit/internal/surface';
```

`src/index.ts` passes it on with its `export *` of the card. The token, `onSurface()` and `injectFrame()` stay internal, `internal/surface` keeps its API, and `entries.spec.ts` needs no change (package path, no new cycle). The JSDoc text of §2 goes first in the function's comment in `surface.ts`, where editors find it; the sentences for the kit's own sheets stay below it. The header of `internal/surface/index.ts` names the one exception. The MCP manifest reads descriptions, not functions: a bullet in the description of `card.stories.ts` (before "**Header Structure:**") and the story's description name `provideSurface` with its import line.

**`docs/surfaces.mdx`**, new section "A card in a component of your own" before "Corners":

> A list, a table or a chart leaves its own frame out in a card. What a page projects through a component of yours into the card can't see the card, so it draws a second frame. Put `provideSurface()` into the `providers` of that component (since 4.1):
>
> ```ts
> import { CardComponent, provideSurface } from '@lifecorner/angular-ui-kit/card';
>
> @Component({
>   selector: 'app-panel',
>   imports: [CardComponent],
>   providers: [provideSurface()],
>   template: `<lc-card variant="outlined" [title]="title()"><ng-content /></lc-card>`,
> })
> ```
>
> The same goes for a component around `lc-drawer`, `lc-modal` or `lc-popover`. What stands in the component's own template needs nothing. Leave it out where the component draws none of the four, or only sometimes: its content would have no frame at all. A part can decide for itself with `[framed]="true"`.

**The wrapper spec** (`card/card.wrapper.spec.ts`, imports by package path) projects an `lc-list`, an `lc-table` and an `lc-gantt-chart` through a wrapper into an `lc-card`. The expected classes are read from the parts' host bindings; no wrapper has run yet:

| Case | Expected host classes |
|---|---|
| wrapper with the provider | the same as directly in an `lc-card`: table `lc-table-host--bare`, not `--framed`; list `lc-list-host--bare`; gantt chart `lc-frameless lc-on-card` |
| the same wrapper without it | as in 4.0.0: table `--framed`; list without `--bare`; gantt chart with neither class |
| with the provider, `[framed]="true"` on the table | `--framed` |
| without it, a table in the wrapper's own template inside the card | `--bare` |
| with the provider and no card in it | table `--bare`: the case the docs warn of |
| import | the function of the card's entry, of the primary entry and of `internal/surface` is one |

In the story compare each part's host and first child (`border`, `border-radius`, `background-color`) with the same part directly in a card. A list has no frame on the page either, so its proof is the position: row text on the card's text, `margin-inline` −8 px.

## 4. Theming (computed, light / dark; the lower of exact and painted)

| Pair | Values |
|---|---|
| Track on page · card · soft tones, before | 1.14 / 1.69 · 1.21 / 1.33 · 1.02–1.05 / 1.05–1.08 |
| `--lc-field-line` on page · card · soft tones | 4.01 / 5.80 · 4.24 / 4.56 · at least 3.56 / 3.61 |
| Fill on the track: accent · success · warning · danger · info · neutral | 5.20 / 5.14 · 3.54 / 3.65 · 3.58 / 3.62 · 3.93 / 3.18 · 3.85 / 3.43 · 3.50 / 3.41 |
| `highlighted` border on card · page · hover | 6.31 / 6.88 · 5.96 / 8.75 · 5.78 / 6.10; forced colours 19.09 |
| Reason and note (`--lc-ink-2` on the card) · toast action | 7.72 / 6.89 · 6.31 / 6.88 |
| Icon-tile glyph on its tile, accents 0 … 6, `sm` = `md` | light 3.85 · 4.08 · 3.90 · 5.77 · 3.83 · 4.67 · 3.86, dark 5.30 · 5.50 · 5.32 · 5.36 · 5.62 · 5.31 · 5.31 |

**AC-60, correct as it is.** Success text #2f6b2a / #a9d18a: 6.44 / 6.49 on the card, 6.08 / 8.26 on the page, 5.45 / 5.14 on its soft ground. Success signal #3d8a37 / #7cbb64: 4.29 / 4.88 on the card. Against 3.65 the hue moved from 131 (olive) to 142 (green) and the chroma more than doubled (.054 to .116). The boards are not in the requester's documents, and the brand palette has no green to compare with.

**AC-61**

| Item | Values |
|---|---|
| CC-4 outline button line, neutral | 4.01 / 5.80 page, 4.24 / 4.56 card, in every state |
| CC-4 outline button line, `tone="primary"` | 5.95 / 8.74 page, 6.30 / 6.87 card |
| CC-16 text on hover, neutral · primary | 16.04 / 8.94 · 7.59 / 6.43; axe on the hovered button is clean in all eight cases |
| DP-14 warning text | 6.30 / 8.32 page, 6.67 / 6.54 card, 5.65 / 5.18 soft |
| DP-2 neutral row | ground is `--lc-surface`, line is `--lc-hairline` |
| DP-12 strip on the card: success · warning · danger · neutral | 4.29 / 4.88 · 4.34 / 4.84 · 4.76 / 4.25 · 4.24 / 4.56 |

**AC-61 and 85, `outline` and `ghost` with a tone:** hovered · pressed before → pressed 4.1, default brand (worst of the nine brands). Focus alone changes no ground.

| Ground | primary | success | warning | danger | info |
|---|---|---|---|---|---|
| Page, light | 7.60 · 6.53 → 7.21 (6.68) | 5.46 · 4.01 → 5.17 | 5.64 · 4.12 → 5.32 | 6.13 · 4.43 → 5.79 | 5.44 · 4.00 → 5.14 |
| Page, dark | 6.42 · 5.90 → 6.00 (5.00) | 5.15 · 3.56 → 4.80 | 5.19 · 3.57 → 4.84 | 4.92 · 3.46 → 4.58 | 4.95 · 3.48 → 4.63 |
| Light frame, light | 14.19 · 12.93 → 13.00 | 5.03 · 3.74 → 4.77 (4.53) | 5.20 · 3.85 → 4.90 (4.66) | 5.65 · 4.13 → 5.34 (5.07) | 5.01 · 3.74 → 4.74 (4.506 black) |
| Light frame, dark | 9.41 · 7.52 → 8.48 | 7.10 · 4.60 → 6.56 | 7.16 · 4.62 → 6.62 | 6.79 · 4.49 → 6.27 | 6.82 · 4.49 → 6.33 |
| Brand frame, light | 8.74 · 4.95 → 7.84 | 6.09 · 4.11 → 5.66 | 6.13 · 4.12 → 5.70 | 5.81 · 3.99 → 5.42 (5.36) | 5.84 · 4.02 → 5.45 |
| Brand frame, dark | 10.43 · 8.52 → 9.28 | 7.45 · 4.87 → 6.87 | 7.51 · 4.86 → 6.95 | 7.12 · 4.73 → 6.59 | 7.16 · 4.76 → 6.64 |
| Band | 5.97 · 3.64 (3.55) → 5.46 (5.44) | 7.32 · 4.52 (4.49) → 6.70 | 7.35 · 4.52 → 6.76 | 7.35 · 4.54 → 6.76 | 7.35 · 4.54 (4.48) → 6.76 |
| Bright band | 6.80 · 4.42 (3.60 red) → 6.35 (5.10) | 9.71 · 6.45 → 9.05 | 9.64 · 6.42 → 8.96 | 9.65 · 6.43 → 8.96 | 9.63 · 6.46 → 9.00 |

**`secondary` on `--lc-frame-selected`, light frame, painted:** before at rest / hovered → 4.1 in every state.

| | no tone | success | warning | danger | info |
|---|---|---|---|---|---|
| light | 4.46 / 4.36 → 4.54 | 4.56 / 4.45 → 4.64 | 4.68 / 4.59 → 4.77 | 5.01 / 4.88 → 5.10 | 4.50 / 4.40 → 4.58 |
| dark | 5.20 / 4.90 → 5.36 | 5.04 / 4.75 → 5.19 | 5.17 / 4.87 → 5.32 | 4.96 / 4.67 → 5.11 | 4.83 / 4.55 → 4.97 |

Without a tone all nine brands pass (lowest 4.54 light, 4.58 dark with magenta, before 4.42). **Labels directly on it**, before → 4.1, default (worst of nine): light `frame-ink` 14.19 → 14.42, `frame-ink-2` 6.25 → 6.35 (5.60), `on-selected` 5.11 → 5.21, tones 5.19 … 5.93 → 5.28 … 6.03 (4.65); dark 9.41 → 9.81, 6.43 → 6.70, 6.40 → 6.67 (5.54), 5.79 … 6.11 → 6.03 … 6.36. **The entry against the frame:** #e0e9eb → #e2ebed on #f1f6f7, 1.13 → 1.11; dark #134553 → #124250 on #022936, 1.46 → 1.40.

## 5. States, accessibility, texts

- Reason and note are plain text, not live regions. The disabled button stays natively disabled. `highlighted` announces nothing.
- The slot sets no `aria-hidden`: `lc-icon-tile` hides itself, and a picture with a meaning brings its own name.
- No new built-in text. Right to left: only logical properties.

## 6. Stories

| Expected ID | Shows |
|---|---|
| `components-card--truncated-titles-large-text` | AC-14: plain, link and collapsible title with a badge at 150 % and 200 % text (pattern: `bottom-nav.stories.ts`, `data-lc-story-text`) |
| `components-card--search-in-head-de` | AC-15: „Objekttypen“ with a 220 px search, plain and collapsible, without `headerActionWrap` |
| `components-card--highlighted` | AC-19: one highlighted card among others: plain, clickable, link |
| `components-card--muted-with-icon-tile` | AC-83: a muted card with an icon tile before the title, a bare icon, a button and a badge with an icon |
| `components-card--header-start`, `--header-start-de` | AC-84: „Bewässerung“ with and „Beleuchtung“ without a subtitle, `md` and `sm` tile, with an action, collapsible, link; the English one also a card in `dir="rtl"` and one with a button in the slot |
| `components-card--in-a-wrapper` | AC-98: a list, a table and a gantt chart (content of `parts-in-a-card`) directly in a card, and the same through a component of the story file with `provideSurface()`; both look the same |
| `feedback-next-step-card--min-height-de` | AC-16: „Lieferscheine importieren“, a button switches between texts of one, two and three lines |
| `feedback-next-step-card--disabled-reason`, `--disabled-reason-de` | AC-17: built-in and projected button, and the stacked card of AC-101 with a note; „Ordne zuerst 2 Lieferscheine zu.“ / "Match 2 delivery notes first." |
| `feedback-next-step-card--actions-note`, `--actions-note-de` | AC-18: row and card layout; „Die Freigabe geht an den Einkauf.“ / "The approval goes to purchasing."; the English one also in `dir="rtl"` |
| `feedback-next-step-card--actions-below`, `--actions-below-de` | AC-111 … 113: a form card in `lc-container size="sm"`. „Besichtigung anfragen“ / "Ask for a site visit", icon `calendar`, „Wir rufen dich an und finden einen Termin.“ / "We will call you and find a date."; in the body an `lc-stack gap="sm"` with the field „Telefonnummer“ / "Phone number" (`type="tel"`, `size="lg"`) and a line in `--lc-text-sm`, „Mit dem Absenden willigst du ein, dass wir dich zu deiner Anfrage anrufen.“ / "By sending this you agree that we call you about your request."; button „Anfrage senden“ / "Send request", `size="lg"` |
| `feedback-next-step-card--actions-below-large-text` | AC-112, 114: the same card at 200 % text in `roomy` (controls of `field-large-text`), German and English, and one in `lang="zxx"` with the title „Dachbegrünungsgenehmigungsverfahren“: no hyphenation there, so it moves under the tile |
| `feedback-next-step-card--actions-below-cases` | AC-111, 114: `layout="row"` in an 800 px box, the same in `dir="rtl"`, `soft` with a projected `fullWidth="mobile"` button, `dismissible` with a link, `equal` with a reason and a note |
| `feedback-next-step-card--full-width-action` | AC-116, `[fullWidth]="true"`, `size="lg"`, cards in a column: (1) "Approve the planting plan", "Aylin Demir has sent it for the Morgenbucht roof garden.", icon `clipboard-document-check`, button "Approve"; (2) the same, `soft`, with a second action "Ask a question" (`outline`, without `fullWidth`); (3) both with `fullWidth` in a wrapper `<div slot="actions">` (a flex column, `gap: var(--lc-gap-sm)`); (4) `dismissible`, with an `a[lcButton]` "Open the plan" and the note "You can change it until Friday."; (5) `lang="de"`, „Pflege für den Dachgarten“, „Der Vertrag für das nächste Jahr liegt bereit.“, button „Dachgartenpflegedienstleistungsvereinbarung ansehen“; (6) card 2 in `dir="rtl"`. The description says how a second action stands and what to take instead |
| `feedback-next-step-card--full-width-on-mobile` | AC-116: cards 1 and 2 with `fullWidth="mobile"` |
| `feedback-next-step-card--row-layout-full-width` | AC-116: `rowBoxes(card, [992, 720, 560])` with a projected `[fullWidth]="true"` button, then the same three without `fullWidth` |
| `feedback-next-step-card--min-height-de` (AC-16) | gets a third card with `below`, hook `13rem`, from 35rem `12rem` |
| `feedback-modal--small-without-dividers`, `--small-without-dividers-de` | AC-31: a small form with one field („Projekt umbenennen“ / "Rename project"), and a short question with `--lc-modal-title-font-size: var(--lc-heading)` |
| `feedback-toast--action-large-text-de` | AC-32: the sentence above with „Rückgängig“ at 200 % text |
| `feedback-progress-bar--on-every-ground`, `charts-progress-ring--on-every-ground` | AC-59: page, card and every soft tone |

German stories set `lang="de"`. Hooks get argType rows as in `button.stories.ts` (`'--lc-button-inline-text-decoration'`), slots a bullet in the component description. AC-13 is shown by `components-card--equal-inline-footer-de`; AC-85 needs no story.

**Demo:** the code dialog of the settings page (`apps/demo/src/app/pages/settings/settings-page.html`, one field, no footer) gets `[showDividers]="false"`. Nothing else: no card head there carries a picture, one accented card would be louder than the look the owner chose, and the only next-step card has no disabled action. No new coverage row.

## 7. Verification

| AC | How | Expected |
|---|---|---|
| 13 | `equal-inline-footer-de` at 320 and 360 px, DejaVu Sans injected | one line per label, at least 2 px beside it |
| 14 | `truncated-titles-large-text` at 360 px; the same card at root 16 | at most two lines, then an ellipsis; badge as wide as without `truncateTitle`; overflow 0; root 16 one line, `nowrap` |
| 15 | `search-in-head-de` at 320 and 360 px, boxes of title text and search, both cards | no overlap, at least 12 px between them, 13 px above the body |
| 16 | `min-height-de` at 360 and 1280 px, all three texts | host height changes by 0 px |
| 17 | spec: line only while disabled, `aria-describedby` points to it, no `title`; story at 360 and 1024 px | text read once, axe clean |
| 18 | `actions-note-de` at 1024 px | top at or below the buttons' bottom, start edges equal, no overflow |
| 19 | `highlighted` at 360 and 1280 px, hovered, `--forced-colors` | 1 px `--lc-mark`, same height as its neighbours, 2 px `Highlight`, no ARIA state |
| 31 | `small-without-dividers-de` at 360 and 1280 px | `border-block` 0, title 18 px, distances of the table ± 1 px |
| 32 | `action-large-text-de` at 360 px | text and action whole, × at the end edge, overflow 0 |
| 59 | `role-contrast.spec.ts`: accent fills 0 to 6 on the accent track, and `field-line` on the soft tones | at least 3:1 for all brands and both themes |
| 60, 61 | existing `role-contrast` and `component-pairs` | stay green |
| 83 | `muted-with-icon-tile`, computed colours in both themes | glyph `--lc-on-area`, bare icon `--lc-ink-3`, the others as outside the card |
| 84 | `header-start(-de)` at 360, 1280 and 360@32; spec: click on the picture, on a button in the slot | distances of AC-84; the picture toggles or opens, the button only does its own click; axe clean |
| 85 | new pairs in `role-contrast.spec.ts`, all brands and themes: `mark` on 10 % of itself on `--lc-frame-selected` (page scope, light frame); tone on 4 % of itself over its `-soft`, and `mark-hover` on 4 % of `mark` over `selected`, on the page, in both frames, in a band and a bright band | at least 4.5:1 (lowest 4.50, unrounded 4.506); with the values of 4.0.0 340 of 864 pressed pairs fail |
| 98 | `card.wrapper.spec.ts`; `in-a-wrapper` at 360 and 1280 px | the table in §3; frame values and text positions equal ± 0 px; `entries.spec` and `package-assets.spec` green |
| 101 | the cases in §3 | 0 ± 0.5 px, nothing cut |
| 111 | `actions-below(-de)`, `actions-below-cases` at 360, 1024, 1280 px | buttons 14 px (`roomy` from 768 px: 20) under the body, start edges equal ± 0 px, each `.btn` as wide as its content; text column from 30rem on = card − 86 px (`roomy` − 102); order body, buttons, × |
| 112 | `actions-below-de` and `actions-below-large-text` at 320 and 360 px, the first also at 1280 px: width of the field | 250, 290 and 490 px (a card of 276 or 316 px: 240 or 280); title whole, beside the tile or under it; overflow 0 |
| 113 | every existing story of the card by hash at 360, 1024, 1280 px, but `soft` and `form-in-body` (AC-116); spec reads the sheet | equal (rules above: 128 of 128 shots); no `:has()` on what the body holds |
| 114 | `min-height-de`, all three texts at 360 and 1280 px; `next-step-card.stacked.spec.ts` and `next-step-card.reason-note.spec.ts` | third card 208 and 192 px, change 0 px; both specs unchanged and green; axe clean in the form stories, targets 44 px |
| 116 | `soft`, `form-in-body` at 360, 560, 1024 and 1280 px, root 16 and 32 (set at the start of `--measure`), both themes; `full-width-action` at 360 and 1024 px, also at root 32 | the table in §3; `.btn` as wide as `.lc-next-step-card__buttons` ± 0 px (`__actions` has the indent as its padding), 14 px under the body (`roomy` from 768 px: 20), start edge 0 px from the text, overflow 0; second action at its own width |
| 116 | `full-width-on-mobile` at 360 and 1024 px | 360: 242 px, a line of its own; 1024: as wide as the label, beside the text |
| 116 | `row-layout-full-width` at 1280 px | the 992 and 720 px cards equal their twins without `fullWidth` (± 0 px); at 560 px the button has 474 px on its own line |

- **New spec `next-step-card.below.spec.ts`:** the class only with `below`, no `--row` beside it; the primary before the secondary, the body before the actions; the rules above through `valuesOf` (30rem block included); the full-width rules of `stacked` reach no button of a `below` card.
- **New spec `next-step-card.full-width.spec.ts` (AC-116):** the rule in both 44rem blocks and, for `-mobile`, only in `@media (max-width: 480.98px)`; on a rendered card it reaches an `lc-button`, an `a[lcButton]` and a button in a wrapper, but no button without `fullWidth` and no `fullWidth` button in `[slot='body']`. In `next-step-card.below.spec.ts` the test of the two rules that left goes, and the list of allowed `:has()` arguments gets the two of AC-116. The specs `row-layout`, `stacked` and `reason-note` stay as they are.
- **Assertions that change:** `card.collapsible.spec.ts` (default HTML, two strings) and `card.link.spec.ts` (`titled`, `withSpaces`): the empty `card__header-start` and one space in the head · `card.component.spec.ts`: eight text nodes instead of seven (the new one between slot and title), muted icons (l. 542) · `next-step-card.stacked.spec.ts` (`AREA`, `SELECTOR`) and `next-step-card.component.spec.ts` (stacked rule) name `__buttons` · `next-step-card.row-layout.spec.ts`: the hook in front of `5rem` · `button.tone.spec.ts` ("presses to the hairline of the primary tone") · `button.pressed.spec.ts` (hover fill) · `role-contrast.spec.ts` (tint shares `[10, 12]` → `[10]` and its comment) · `tools/compat/check-angular-majors.mjs` "collapsible card … (AC-24)" allows the span round „Direkte Zuordnung“. The story text of `PressedLook` names the old hover ground.
- **Baselines that differ:** `equal-inline-footer-cases` at 1280 px (AC-13), every story with a bar or a ring (AC-59). Only the raster (at most 14 of 255, nothing moves): `equal-inline-footer`, `equal-inline-footer-de`, `section-cards`, `collapsible`, `with-header-action`.
- **AC-6, for *Changed* in the changelog:** CC-13 · CC-15 (one more than the spec lists) · 091-n2 (such a head's narrowest width is its widest part, so a card that shrinks to its content can get narrower) · CC-5 (every bar and ring, also in `lc-summary-band` and `lc-file-upload`) · K4-10 (also the built-in `icon` and icons in other components) · K4-15 (selected entry of the light frame, pressed buttons with a tone, `secondary` hovered and pressed, a hovered toggle that is on). Answers without a change: CC-8 (success tones, §4), CC-7 (no inverse toast, §1).
- **Follow-up, should-fix, next bundle:** `secondary` on a row that has a tint of its own stays below 4.5:1, as in 4.0.0. Default brand with a tone: dark page selected 4.18 to 4.46; brand frame, light, selected 4.05 to 4.30; band hovered 4.17 to 4.24, selected 3.78 to 3.85; bright band hovered 4.12 to 4.34, selected 3.88 to 4.09. Without a tone on the dark page: red, magenta and violet hovered 4.20 to 4.37, selected 3.87 to 4.10, blue selected 4.48. With a red, magenta or violet brand the tones fail on a bright band at rest too (3.77 to 4.15); with a blue or black brand on the selected entry of the light frame (4.08 to 4.47). Until then the JSDoc names `outline` and `ghost`.
- **Backlog:** other parts on `--lc-track` (slider, gauge, target-bar, stepper) have the same faint track; a `selected` clickable card loses its accent line on hover; `lc-confirm-dialog` has no `showDividers`; at 100 % text and 360 px „Rückgängig“ leaves a toast message 110.5 px; three 100 px buttons in a card head run 38 px past it at 360 px (before 52 px).

## 8. Files

- **Component folders:** `card` (also `index.ts`), `next-step-card`, `modal`, `toast`, `progress-bar`, `progress-ring`, `button`, `internal/surface` (comments only).
- **Shared:** `styles/_progress.scss`, `styles/_roles.scss` (one line), `styles/role-contrast.spec.ts`, `docs/typography.mdx` (section "Titles"; b4 edits "Weight, line height, font"), `docs/surfaces.mdx` (new section; Part A edits "Order of the layers"), `tools/compat/check-angular-majors.mjs` (one expectation; b3 and b4 add to the same file), `CHANGELOG.md`, `apps/demo` (one line of the settings page; b2 edits another). No schematics.
- **AC-111 … 114:** `next-step-card`, and `docs/moving-to-4.mdx`, section 5, one line: "In a narrow `lc-next-step-card` message, body and buttons line up beside the icon tile; in 3.x only the title stood there. For a card with a form set `actionsLayout="below"` (since 4.1)."
- **AC-116:** `next-step-card`. Changelog, *Fixed*: a projected button with `fullWidth` fills a line of its own again, as up to 3.65; in 4.0.0 it was as wide as its label. Two of them stand one below the other, where 3.65 let them share a line. That second sentence also goes into `docs/moving-to-4.mdx`, section 5, behind the line above.
- **Order:** after Part A (AC-10, AC-28 … 30 are in the same sheets).
