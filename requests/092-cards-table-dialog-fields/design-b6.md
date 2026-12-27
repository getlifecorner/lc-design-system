# Design 092 b6: list total, status words, hidden column heads, body gap, narrow labels, empty state, plain icon, square legend marks

- **Spec:** [spec.md](spec.md) WP10 — AC-94 … 97, 99, 100, 102 … 110, each with AC-1 … 9. (FI4-3 and K4-22 are in [design-b1.md](design-b1.md).)
- **Measured on:** the static Storybook of 4.0.0 in Chromium, with the rules below compiled inside the sheet of the branch they are built on (`tmp/092/b6/`, shots in `tmp/story-shots/092/b6/`). Rules are named by selector or comment, because lines move.
- **A section is frozen once its row says final.** Later changes get a dated note here:
  - 2026-12-26 22:44, section 6: a sorted column is read "Approved sorted ascending". The arrow keeps its `aria-label`; the "Approved ↑" measured before came from a prototype arrow without it. No rule changes. The column *Built in* shows the state of 22:47.
  - 2026-12-26 23:25, section 4, after the review of the package "rows" (nit in [review-b2-rows.md](review-b2-rows.md)): the project lead in `status-dot-only` is Ben Ito, in both lists. Nora Castellan is the accountant in `sample-data.mdx`. No rule changes.

| Section | Points | State | Built in |
|---|---|---|---|
| [1 Description list: total](#1-description-list-total-fi4-1) | FI4-1 (AC-94, 95) | **final since 21:03** | built and joined, `4ff7402f` |
| [2 Pipeline](#2-pipeline-fi4-9) | FI4-9 (AC-108) | **final since 21:31** | open: `feat/4.1-part-charts` |
| [3 Bottom navigation](#3-bottom-navigation-fi4-10) | FI4-10 (AC-109, 110) | **final since 21:54** | built 22:34 on `feat/4.1-part-frame` |
| [4 Description list: only the dot](#4-description-list-only-the-dot-fi4-6) | FI4-6 (AC-102, 103) | **final since 21:55** | built and joined, `98bf622e` |
| [5 Card: gap in the body](#5-card-gap-in-the-body-fi4-8) | FI4-8 (AC-106, 107) | **final since 22:00** | built 22:39 on `feat/4.1-part-actions` |
| [6 Table: hidden column heads](#6-table-hidden-column-heads-fi4-7) | FI4-7 (AC-104, 105) | **final since 22:05** | in work on `feat/4.1-part-frame` |
| [7 Empty state](#7-empty-state-fi4-2) | FI4-2 (AC-96, 97) | **final since 22:18** | open: the next free developer |
| [8 Stat trend: plain icon](#8-stat-trend-plain-icon-fi4-4) | FI4-4 (AC-99) | **final since 22:31** | open: `feat/4.1-part-charts` |
| [9 Charts: square legend marks](#9-charts-square-legend-marks-fi4-5) | FI4-5 (AC-100) | **final since 22:43** | open: `feat/4.1-part-charts` |

## 1 Description list: total (FI4-1)

### AC-94, 95

**Decision.** The total is the table's `footerRow` in a list: a 2 px line in `--lc-mark` above, the `--lc-selected` ground, semibold with tabular figures, no line below. No option for the old look (correction, AC-6 list). In a card its ground runs as far as the table's; the texts don't move.

| Where the list stands | Ground of the total |
|---|---|
| directly in the body of a card, drawer, modal or popover | to the side edges, by itself; as the last row of the last part of a card or popover it also closes the lower corners, as the table does |
| deeper in it: a component of its own, a section, a column, an accordion | 8 px beyond the texts, as the rows of `lc-list` (`--_lc-surface-rows`), so lists side by side don't meet |
| the same, with the new input `flush` | to the side edges, at any depth (the K4-8 case) |
| on the page | as wide as the list, the texts at its edge |

**API.** `flush = input<boolean>(false)`, with the word, type and meaning of `flush` on `lc-list` (AC-39, same release). An input, not a hook: it reads the padding of whatever surface is around it, and the MCP shows it.
JSDoc: *The ground of a `total` runs to the side edges of the card, drawer, modal or popover around the list; its texts stay in line with the other rows (since 4.1). Directly in such a body it does so by itself; set it for a list in a component of your own. Without effect outside such a surface and without a `total`. `@default false`*

**Host classes.** `lc-dl-host--sum`: `!!items().at(-1)?.total` · `lc-dl-host--flush`: `flush()`. No template change, so what is read stays (`totalAriaLabel` before the term).

**Place.** The block replaces the sheet from `// ── total item (3.36)` up to, not including, `// 3.49: the separator of a`; the 3.48 lines drawn with `::before` and `::after` go. In b2's block *lines in the stacked layout (4.1)* the two rules `&.lc-dl__row--total { margin-block-start: -1px; }` and `&.lc-dl__row--total.lc-dl__row--clickable { margin-block: 0 3px; }` go too: `:is(.lc-dl--sep-line, .lc-dl--sep-divider)` below covers both layouts. Everything else of b2 stays.

```scss
.lc-dl .lc-dl__row--total {
  --_in: var(--_lc-dl-edge, var(--_lc-surface-rows, 0px)); // how far the ground stands out from the text
  position: relative; // over the separator of a clickable row above
  margin-inline: calc(-1 * var(--_in));
  padding-inline: var(--_in);
  border-top: 2px solid var(--lc-mark);
  border-radius: 0;
  background-color: var(--lc-selected);
}

.lc-dl:is(.lc-dl--sep-line, .lc-dl--sep-divider) > .lc-dl__row.lc-dl__row--total {
  border-bottom: 0;

  &:not(:first-child) { margin-block-start: -1px; } // on the line of the row above
}

.lc-dl--sm > .lc-dl__row.lc-dl__row--total { padding-block: var(--lc-space-2); } // md has it already

.lc-dl__row--total .lc-dl__term {
  position: relative; // the containing block of the hidden prefix
  color: var(--lc-ink);
  font-weight: var(--lc-font-weight-semibold);
  font-variant-numeric: tabular-nums;
}

.lc-dl--chevrons.lc-dl--rows > .lc-dl__row.lc-dl__row--total,
.lc-dl--chevrons.lc-dl--stacked > .lc-dl__row.lc-dl__row--total:has(> .lc-dl__chevron) {
  padding-inline-end: calc(var(--_in) + 20px + var(--lc-space-2));
}

.lc-dl__row--total > .lc-dl__chevron { inset-inline-end: var(--_in); }

// The ring stands inside the ground, on the page around it as on the other rows.
.lc-dl__row--total .lc-dl__action,
.lc-dl__row--total.lc-dl__row--link .lc-dl__link::after {
  border-radius: var(--lc-radius-control);
  outline-offset: max(-6px, 2px - var(--_in));
}

// The ring of the row above stays on top of the ground.
.lc-dl:has(> .lc-dl__row--total) { isolation: isolate; }
.lc-dl__row--clickable:focus-within { z-index: 1; }

@include parts.in-body(':host') { --_lc-dl-edge: var(--_lc-surface-in, 0px); }
:host(.lc-dl-host--flush) { --_lc-dl-edge: var(--_lc-surface-in, 0px); }

// The last part of a card or popover: the ground closes the corners, as the table's.
.card__body:last-child > :host(.lc-dl-host--sum:last-child),
.popover__panel > :host(.lc-dl-host--sum:last-child) {
  flex-grow: 1;
  overflow: clip;
  margin-inline: calc(-1 * var(--_lc-surface-in, 0px));
  margin-block-end: calc(-1 * var(--_lc-surface-in, 0px));
  padding-inline: var(--_lc-surface-in, 0px);
  border-end-start-radius: inherit;
  border-end-end-radius: inherit;
}

// 4 px above the first row for its ring, which the clip would cut.
.card__body:last-child > :host(.lc-dl-host--sum:last-child:has(> .lc-dl > :is(.lc-dl__row--clickable, .lc-dl__row--with-action):first-child)),
.popover__panel > :host(.lc-dl-host--sum:last-child:has(> .lc-dl > :is(.lc-dl__row--clickable, .lc-dl__row--with-action):first-child)) {
  position: relative;
  inset-block-start: -4px;
  margin-block-end: calc(-1 * var(--_lc-surface-in, 0px) - 4px);
  padding-block-start: 4px;
}
```

`parts.in-body` is new in `styles/_parts.scss`: the list of bodies `on-surface` has today, so it stays in one place. `on-surface` calls it for its first rule; its CSS stays the same.

```scss
// Directly in the padding element of a card, a drawer, a dialog or a popover.
@mixin in-body($part) {
  .card__body > #{$part},
  .lc-drawer__body > #{$part},
  .lc-modal__body > #{$part},
  .lc-modal__body > [slot='body'] > #{$part},
  .popover__panel > #{$part} {
    @content;
  }
}
```

- **Ring:** 6 px inside the ground in a surface (radius 12, so the card's corner doesn't cut it), 2 px outside on the page. The ring of the row above stays on top (`z-index`, `isolation`); 4 px of room above the first row, because the host clips. Not `overflow-clip-margin`: Safari lacks it.
- **Hover** of a clickable total: the ground stays, as on the table's footer row and on selected rows.
- **A total as the first row** keeps its whole 2 px line (no −1 px).
- **Known limit, as with `lc-list`:** a scroll box without padding inside a surface gets 8 px of sideways scroll.

**Measured** (360 and 1280 px, light and dark; the table is `data-display-table--in-card`):

| | Table's footer row | Total: `rows` · `stacked` · `sm` · on the page |
|---|---|---|
| line above / below | 2 px solid mark / 0 | the same |
| ground | light `oklab(0.948 -0.006 -0.004)`, dark `oklab(0.399 -0.033 -0.037)` | the same |
| weight, figures | 600, `tabular-nums` | the same, term and value |
| x at 360 px (card 16 … 344) | 17 … 343 | direct and `flush` 17 … 343 · own component 33 … 327 · page 16 … 344 |
| height | 47 | 39 · 72 · 36 · 39; clickable 46 |

Texts of the total and of the other rows start and end on the same x (±0) in 18 variants at 360 px (light at 200 % text, dark in RTL) and 1280 px, in modal, drawer, popover, accordion, `padding="none"`, `radius="none"` and a stretched card; no page gets wider. The 17 list stories without a total have the same hash.

| Contrast on `--lc-selected` | light | dark |
|---|---|---|
| term, value (`ink`) | 15.04 | 8.20 |
| small terms of `values` (`ink-2`) | 6.63 | 5.60 |
| term lines, suffix (`ink-3`) | 5.03 | 4.72 |
| 2 px line, link, ring (`mark`) | 5.42 | 5.59 |

Forced colours: the line is a border (2 px, `CanvasText`), the ground falls back to `Canvas`, the ring stays.

**Stories** (`components-description-list--…`, sample company):

| ID | Shows |
|---|---|
| `total-beside-a-table` | two cards: a list and an `lc-table` with `footerRow`, both with the five project budgets and "Budget gesamt 308.600,00 €" (German) |
| `total-in-your-own-component` | the same list in a component of its own, without and with `flush` (English) |
| `clickable-total` | `clickable` with `showChevron` in `rows`, `stacked` and `sm` in cards, and once on the page |

Demo: none. No list of the demo has a sum, and `flush` is an option of a list it already shows (rows `detail` and `import`).

**Texts to change.** JSDoc of `total` (*"a rule above and a double rule below"* → *"the look of the table's `footerRow`: a 2 px line above and the selected ground"*), of `values` (*"under the item's rules"*) and of the class (*"with ledger rules"*); the stories' feature list, `total-row` and `total-with-value-lines-de`; the table's `footerRow` text may point to it.

**Assertions that change, reason FI4-1:** `badge-total` (the lines), `total-clickable` (whole file: no drawn lines, the ring's place), `external` and `badge-icon` (their anchors in the sheet), `wrap` (allowed selectors). `lines-tone` keeps its own.

**Checks.** AC-94: in `total-beside-a-table` compare `border-top`, `border-bottom-width`, `background-color`, `font-weight` of `.lc-dl__row--total` and `tfoot tr` at 360 and 1280 px, both themes; `clickable-total` with Tab and in forced colours; unit test: text and accessible name of the total as in 4.0.0. AC-95: ground = card − 1 px a side, `dt` x equal in all rows, also `dir="rtl"`; `total-in-your-own-component` 8 px, then the edge. AC-1: stories without a total by hash.

**Release note.** *Changed:* the `total` of a description list looks like the total row of a table: one 2 px line in the mark colour and a tinted ground instead of a thin line above and a double line below. In a card the ground runs to the edges. *Added:* `flush` for a list with a total in a component of your own.

## 2 Pipeline (FI4-9)

### AC-108

**Decision.** A word wider than its step breaks at a syllable with a hyphen, in the language of the page: "Freigege-|ben" instead of "Freigegebe|n". A word that fits stays whole. Horizontal only; no option (fault, AC-6 list).

**Difference to 5046b74d.** Until 3.65 the labels had hyphens and 12 px less room, so words that fit the step were cut ("Septem-ber"). 5046b74d took both away. The text keeps the whole step; the hyphen comes back and now reaches only a word that is wider than the step.

**Place.** In `&--horizontal`, the rule after `.lc-pipeline__text`; the phone rule for five steps and more keeps only its `font-size`.

```scss
    // A word wider than its step breaks at a syllable with a hyphen (4.1), in
    // the language of the page (`lang`); one that fits stays whole. `anywhere`
    // is the way out for a word without syllables and keeps the text out of the
    // step's minimum width (3.64).
    .lc-pipeline__label,
    .lc-pipeline__caption {
      overflow-wrap: anywhere;
      hyphens: auto;
    }

    // Without a `lang` there are no syllables: a text of one word breaks into
    // even halves instead (Chromium, Firefox; Safari has no rule for it).
    .lc-pipeline__word:not([lang] *) {
      word-break: break-all;
      text-wrap: balance;
    }
```

**Template and class.** `[class.lc-pipeline__word]="oneWord(step.label)"` on the label, the same with `step.caption` on the caption; `protected oneWord(text: string): boolean { return !/[\s\u00AD-]/.test(text.trim()); }` (a text with its own hyphen or soft hyphen breaks there). No measuring, so the prerendered HTML is final. No API.

**Measured** (three engines; host 240 … 400 px in steps of 8, four to six steps, with and without captions, status and `activeStep`; 2394 texts per run):

| Texts with a line of one letter, `lang="de"` · without `lang` | 4.0.0 | 4.1 |
|---|---|---|
| Chromium, window 400 px | 179 · 313 (`activeStep` 154 · 270) | **0 · 0** |
| Firefox, window 400 px | 183 · 317 | **0 · 0** |
| Safari, window 400 px | 179 · 313 | **0 · 313** |
| a fitting text cut, a line wider than its step | 0 | 0 |
| four steps at 292 px (67 px a step, `sm` 70): caption, label | "Freigegebe\|n", "Pflanzun\|g" | "Freigege-\|ben" 55 + 21 px, "Pflan-\|zung"; height the same (110.4, `sm` 82.4) |

Of 64 pictures (8 stories, 320 … 1280 px, both themes) only `months-de-compact` at 320 px changes, as wanted; at 360 px "Freigegeben" (70.7 in 83 px) stays whole.

**Known limits,** for the docs: `lang` must name the language of the words (German words under `lang="en"` find no syllables, as today). Safari without `lang` breaks as today. In a text of several words Firefox and Safari may also hyphenate a word that would fit the next line ("Wartet\|auf Ant-\|wort"), as in every hyphenated text of the kit. Six `md` steps in less than 290 px in a window over 480 px (33 … 41 px a step at 14 px type) have no room for a syllable with its hyphen: use `size="sm"`.

**Rejected:** room up to the next step (two "Freigegeben" stand 3 to 4 px apart and read as one text, `sm` has a 4 px gap) · `hyphenate-limit-chars` (brings the single letters back for words under the limit) · a `span` per word (tests by text fail, VoiceOver stops at each) · measuring in JavaScript (moves the row after render).

**Story** `components-pipeline--narrow-de` (export `NarrowDe`, name *Narrow DE (292 px)*): `<div lang="de" style="inline-size: 292px; max-inline-size: 100%">`, the room of a card on a 360 px page. `md`: Angebot, Planung, Pflanzung, Abnahme with Genehmigt, Freigegeben, Freigegeben, Offen; `sm`: August, September, Oktober, November with Freigegeben, Freigegeben, Genehmigt, In Prüfung. Demo: none (a correction; the project page has a pipeline in a card).

**Texts to change.** Story `long-labels-de`: *"(no hyphens; since 4.0 the text uses the full step)"* → *"at a syllable, with a hyphen, since 4.1"*. `typography.mdx` → *Hyphenation*, new paragraph after the second one:

> A horizontal `lc-pipeline` hyphenates only a word that is wider than its step (since 4.1); the others stay whole. `lang` has to be the language of the words. Without `lang` a single word breaks into even halves, in Safari where the step ends.

**Assertions that change, reason FI4-9** (`pipeline.wrap.spec.ts`): test 1 (`overflow-wrap: anywhere; hyphens: auto;`, its name) and test 4 (`hyphens: auto` still once, now in the general rule; the phone rule has only `font-size`). New: the rule for `:not([lang] *)` stands before `.lc-pipeline--vertical`; the class is on "Freigegeben", not on "In Prüfung" and "Soll-Ist".

**Checks.** `narrow-de` at 360 and 1280 px: no line of one letter (Range rects; take the **last** client rect of a letter, the first after a hyphen has two), "Angebot", "Genehmigt", "September" on one line; 200 % text; the eight stories by hash except `months-de-compact` at 320 px.

**Release note.** *Fixed:* in a horizontal `lc-pipeline` a word wider than its step breaks at a syllable with a hyphen ("Freigege-ben"); it left a single letter on the next line. It needs the `lang` of the page. Words that fit stay whole.

## 3 Bottom navigation (FI4-10)

### AC-109, 110

**Decision.** A label may reach up to 4 px past its column on each side, but only by the room the words beside it leave. The sheet learns those words from two unseen copies in the label (`data-beside`) and takes their width off the reach. CSS alone: the prerendered bar has its final height. A fault, no option (AC-6 list).

| One-line width of the longer neighbour | Reach at 100 % text |
|---|---|
| up to the column less 16 px (48 px at 360 px) | 4 px a side |
| between 16 and 12 px less than the column | 4 to 0 px, so ≥ 4 px always stay between the two words |
| more, so also two long labels side by side | none, they wrap as in 3.62 |

It replaces `.lc-bottom-nav__label` and its comment; the `@container` rule below 67 px stays.

```scss
// One line of a label is as wide as its column. Where the words beside it are
// short it may reach up to 4 px past the column on each side (4.1): on a 360 px
// phone „Rechnungen“ (66.7 px) then stands on one line in its 64 px column and
// the bar stays 74 px high. `::before` and `::after` hold the neighbours'
// words, unseen: up to the column less 16 px they cost nothing, above that they
// take back what they need. So a label that reaches keeps ≥ 4 px to the next
// one, and two long labels wrap as before (3.62: a fixed reach let them
// overlap). The reach ends with larger text: 0 from 133 %, and from 150 % a
// label is 2 px narrower than its column on each side (AS-31). Nothing is
// measured in JavaScript. A current label is as wide as the others (its
// emphasis is painted). (11 px rule at the end of this file.)
.lc-bottom-nav__label {
  --_reach: clamp(-4px, 32px - 1.5rem, 8px);
  --_side: calc(max(var(--_reach), 0px) / 2);
  // 100cqi is the column (the entry is the container).
  --_room: calc(100cqi - 8px - 2 * var(--_side));

  display: flex;
  justify-content: center;
  max-width: calc(100% + var(--_reach));
  margin-inline: calc(var(--_reach) / -2);
  font-size: var(--lc-font-size-xs);
  line-height: 1rem;
  font-weight: var(--lc-font-weight-medium);
  text-align: center;
  // (the comment on wrapping stays)
  overflow-wrap: anywhere;
  hyphens: auto;

  &::before,
  &::after {
    content: attr(data-beside);
    flex: none;
    box-sizing: border-box;
    min-width: var(--_room);
    max-width: calc(var(--_room) + var(--_side));
    height: 0;
    margin-inline-start: calc(-1 * var(--_room));
    overflow: hidden;
    white-space: pre;
    visibility: hidden;
  }
}
```

**Template and class.** `[attr.data-beside]="entry.beside"` on the label. `BottomNavEntry.beside: string` = the labels of the entry before and after, joined by `\n`, "More" included; `entries()` adds it to its finished list. No API.

**Measured,** the same in Chromium, Firefox and WebKit (±0.1 px), left to right and right to left. The requester's words are "Cockpit", "Services", "Kosten", "Maßnahmen", "Mehr"; the story's are neutral and 0.9 px stricter: "Übersicht", "Aufgaben", "Projekte", "Rechnungen", "Mehr".

| Window (`fixed`, floating) | Column, type | Bar 4.0.0 → 4.1 | Story: reach a side, nearest word | Requester: reach, nearest word |
|---|---|---|---|---|
| 320 | 56.4, 11 px | 86 → 86 | wraps "Rechnun-\|gen" | wraps "Maßnah-\|men" |
| 360 | 64.4, 11 px | 86 → **74** | 1.1, 8.9 | 0.7, 13.0 |
| 375 | 67.4, 12 px | 86 → **74** | 2.3, 7.5 | 1.9, 11.9 |
| 390 | 70.4, 12 px | 86 → **74** | 0.8, 10.5 | 0.4, 14.9 |
| 412 | 74.8, 12 px | 74 → 74 | 0 | 0 |

- 1148 bars (164 word orders, bars of 300 to 410 px) in seven settings (`de`, no `lang`, RTL, root 17.6, 20, 24, 32 px) and three engines: none taller, none wider than the page, smallest distance beside a reaching label 4.4 px, a label that fits today keeps its x. Root 24 and 32 px: identical.
- Link: its box stays the column (67.4 × 64 at 375 px). The letters outside it, at most 4 × 16 px, mostly answer for their own word; the neighbour keeps ≥ 56 px. Names in the accessibility tree unchanged, the copies are not in it.
- Look: on a current item the outer letters stand on the edge of the tinted field and the focus ring touches them, as at 412 px today. Forced colours: underline under the word only (Chromium, Firefox).

**Stories by picture** (16 × 320, 360, 390, 1280 px × both themes): only `more-badge` and `more-badge-three-characters` at 320 px change, as wanted ("Document\|s" → "Documents", bar 12 px lower). Take both pictures from fresh pages; a repainted corner differs by 1 of 255.

**Known limits.** A neighbour of several words counts with its one-line width. At 320 px five such words still wrap. A label that needs two lines anyway may break a few letters later beside short words. **Rejected:** a fixed reach (3.61, overlaps) · smaller type (changes every bar) · columns by content (moves the targets) · counting letters or measuring in TypeScript (depends on the font, or moves the bar after render).

**Story** `navigation-bottom-nav--long-label-de` (export `LongLabelDe`, name *Long Label Beside Short Ones (DE, fixed)*, fullscreen, built as `floating-large-text` without its text size): the words above, "Mehr" by `showMore` with `moreLabel`, `variant="floating"`, `fixed`, invoices current. Its text names the measured widths (66.7 and 72.0 px) and the columns. Demo: none (a correction; its five labels fit).

**Texts to change.** JSDoc *Label budget* and the same sentences in `five-destinations`:

> Label budget: on a 360 px phone five columns are 64 px wide with 11 px labels (in columns under 67 px), so „Dokumente“ (61.3 px, 9 characters) fits beside any label. A longer word may reach up to 4 px past its column on each side where the labels beside it are short („Rechnungen“, 66.7 px, between „Projekte“ and „Mehr“; since 4.1), and keeps at least 4 px to them. Otherwise it wraps (hyphenated by the page `lang`) and every item grows from 74 to 86 px. A current label is as wide as before (its emphasis is painted), so selecting an item never re-wraps the bar. Keep labels to one short word; give a long compound a soft hyphen at the joint (`'Bauprojekt\u00ADübersicht'`).

`sample-data.mdx`, under the navigation: *"Rechnungen" is not one of the five because it is wider (66.7 px at 11 px) than a column of a 360 px phone (64 px) and stands on one line only between two short labels. "Dokumente" (61.3 px) is the widest label that always fits.*

**Assertions that change, reason FI4-10** (`bottom-nav.narrow-label.spec.ts`): the header comment ("may reach 4 px a side beside short labels"), test 3 (`32px - 1\.5rem, 8px`, its name), test 6 (the JSDoc). New: the rule of the copies (`visibility: hidden`, `height: 0`, both bounds of the width); `data-beside` of a first, a middle and the "More" entry; the server renders it.

**Checks.** `long-label-de` at 320, 360, 375, 390, 412 px: the table above, light and dark; all bottom-nav stories by picture. b2 AC-38 (badge corner, same sheet) is untouched.

**Release note.** *Fixed:* in `lc-bottom-nav` a label a few pixels wider than its column stands on one line when the labels beside it are short, so a bar of five keeps 74 px at 360 px (it grew to 86 px). Two long labels wrap as before and never touch.

## 4 Description list: only the dot (FI4-6)

### AC-102, 103

**Decision.** An input on the list, `statusEmphasis = input<DescriptionListStatusEmphasis>('value')`, with the exported type `DescriptionListStatusEmphasis = 'value' | 'dot'`. An input and not a hook, because `dot` means "as the item without `statusTone`": ink, weight and the item's own `emphasis`. Hooks for a colour and a weight would have to repeat both and couldn't follow `emphasis`.
JSDoc: *Where the `statusTone` of an item shows: `value` on the dot and on the value (its ink, at 600), `dot` on the dot alone, so the value looks like the other values of the list, its `emphasis` included (since 4.1). Take `dot` where states also stand in a table or a list beside it as a dot and a word. `@default 'value'`*

**Template.** The tone class of the icon row is the only thing that paints the value. With `dot` it goes, the rest of the branch stays:
`<span [class]="statusEmphasis() === 'dot' ? 'lc-dl__icon-row' : 'lc-dl__icon-row lc-dl__icon-row--' + tone">`

**Beside AC-94 and 95:** no line in the stylesheet, so nothing meets the block of section 1. `total` and `badge` win in `toneOf()`, before the option is asked.

**Measured** on `status-tones-de` (`rows`, `stacked`, `sm`; 360 and 1280 px; both themes): colour and weight of every value equal its `dd` (`--lc-ink`, 500), heights and dots unchanged, the link keeps `--lc-mark` (500 as a plain link), the suffix its `--lc-ink-3` at 400. Forced colours: the dot in its colour (`forced-color-adjust: none`), the word in `CanvasText`.

| Dot against | light, lowest of the nine tones | dark |
|---|---|---|
| page `--lc-sheet` | 4.01 (neutral) | 5.41 (danger) |
| card `--lc-surface` | 4.25 (neutral) | 4.25 (danger) |
| hovered row `--lc-hover` | 3.90 (neutral) | 3.77 (danger) |

**Story** `components-description-list--status-dot-only` (export `StatusDotOnly`, name *Only the Dot Has the Tone (EN, DE)*), two cards with `statusEmphasis="dot"`: *Site facts* (`rows`: Approval "Approved" success · Review "In review" warning · Delivery "Delayed" danger, suffix "since 12 Nov" · Handover "Open" neutral · Contract "Signed" success with a link · Project lead "Ben Ito" without a tone) and the same in German, `stacked` (Freigabe "Freigegeben", Prüfung "In Prüfung", Lieferung "Verzögert" "seit 12.11.", Übergabe "Offen", Vertrag "Unterschrieben", Projektleitung). `args.statusEmphasis` drives both, so the control shows the difference. Demo: none (the demo has no list with a state).

**Texts to change.** `statusTone` on the item, at its end: *With `statusEmphasis="dot"` on the list only the dot has the tone.* The component's JSDoc line on `statusTone` and the argType get the same half sentence.

**Checks.** Unit: for each tone, `value` renders the class list as today and `dot` only `lc-dl__icon-row`, with `lc-status-dot--<tone>` in both; `badge`, `total` and `emphasis: 'strong'` with `dot`. Stories without the input: hash-equal.

**Release note.** *Added:* `statusEmphasis="dot"` on `lc-description-list` shows a state as a coloured dot and a word in the normal ink and weight, as in a table beside it.

## 5 Card: gap in the body (FI4-8)

### AC-106, 107

**Decision.** One declaration in `.card__body`, read and never declared, so it works on the card, on a wrapper or on `:root`:

```scss
// The distance between the parts of the body (4.1). `--lc-card-body-gap: var(--lc-gap)` is the usual one.
gap: var(--lc-card-body-gap, 0px);
```

JSDoc, in the list of hooks of `card.component.ts`: *Gap hook (since 4.1): `--lc-card-body-gap` (default `0`) is the distance between the parts projected into the body; `var(--lc-gap)` follows the density. Set it on the card or on any ancestor; cards inside take it too. Use it in place of a wrapper of your own around the parts: in a wrapper an `lc-table` no longer runs to the edges of the card.*

**What follows from a plain `gap`**

| Case | Result |
|---|---|
| A part with a margin of its own (a `<p>` without a reset) | margin and gap add up, so set the margin to 0 |
| An element without content (a component that shows nothing yet) | counts as a part; take it out with `@if` |
| `hidden`, `position: absolute`, comments and white space | no gap |
| Head, `[card-header]`, `[card-footer]` | outside the body: their distances stay |
| `collapsible`, closed | the body is `display: none`: no gap |

**Measured** (margin box to margin box, Chromium, LTR and RTL; AC-81's block added for roomy)

| | 360 px | 768 px | 1280 px |
|---|---|---|---|
| `var(--lc-gap)`, compact | 14 · 14 | 14 · 14 | 14 · 14 |
| `var(--lc-gap)`, roomy | 14 · 14 | 20 · 20 | 20 · 20 |
| without the hook | 0 · 0 | 0 · 0 | 0 · 0 |
| table between two parts: its sides against the card's inner edge · first and last text against the title and the padding | 0 · 0 | 0 · 0 | 0 · 0 |
| table as the last part: below it · its lower corners | 0 · 20 px, inherited | the same | the same |
| `lc-list flush` between and last: sides · text against the title | 0 · 0 | — | 0 · 0 |
| head to body · `[card-header]` to body · body to footer · closed card, each with and without the hook | equal | equal | equal |

**Reading of AC-107 for the list.** `flush` takes the sides only (AC-39, frozen in b2): as the last part the list keeps the card's bottom padding (18 px), with the hook and without. It closes no corner, because no ground of a row reaches one; for rows down to the foot `padding="none"` stays the way.

**Story** `components-card--body-gap` (export `BodyGap`, name *Gap Between the Parts*), `--lc-card-body-gap: var(--lc-gap)` once on the wrapper of all cards, from 768 px two columns: *Open invoices* (sentence, `lc-table` with `footerRow`, sentence) · *Paid this month* (sentence, `lc-table` with `footerRow` as the last part) · *Site diary*, `collapsible`, with `[card-footer]` (three sentences). After the branches are joined add *Tasks of the week* with `lc-list flush` between two sentences (`flush` is on `feat/4.1-part-cards`). Demo: none, no card there has a wrapper around a table.

**Texts to change.** `docs/spacing.mdx`, rule 1 of *Which one to take*: *Between the parts of a card: `--lc-card-body-gap: var(--lc-gap)` on the card (since 4.1).* `docs/surfaces.mdx`, end of *A card in a component of your own*, and the story text of the table's *In a card*, after "In an element of your own inside the card the cells keep their padding": *If that element is only there for the distance, set `--lc-card-body-gap` on the card instead.*

**Checks.** Unit: `.card__body` has `gap: var(--lc-card-body-gap, 0px)` and nothing declares the hook. Story at 360, 768, 1280 px in both densities with the table above. All card, table and list stories hash-equal.

**Release note.** *Added:* `--lc-card-body-gap` sets the distance between the parts of a card, so a table between two texts needs no wrapper and keeps its rows at the edges of the card.

## 6 Table: hidden column heads (FI4-7)

### AC-104, 105

**Decision.** `TableColumn.labelHidden?: boolean`, default `false`; the name is confirmed (as `showActionsLabel`, but a flag on a column has to be off when it is missing). It hides the label the way the actions head does. A `sortable` column always shows a sign: `↑` or `↓` while sorted, a quiet `↕` while not, because without a label nothing else would say that the head can be pressed.
JSDoc: *Hides the label in the head of the column (since 4.1), for a column that holds only a button, a link or an icon. The label stays the name of the column for screen readers, in the head and in the phone list. A `sortable` column shows its arrow, and `↕` while it isn't sorted. Give the column a `width`: the head no longer widens it. `@default false`*

**Template.** The label in both branches of the head cell, here the first (no white space between label and arrow, as today); the second gets the same two conditions around its own text and arrow:

```html
<span class="lc-table__sort-label">@if (column.labelHidden) {<span class="lc-table__sr-only">{{ column.label }}</span>} @else {{{ column.label }}}@if (column.sortable && getSortState(column.key)) {…as today…} @else if (column.sortable && column.labelHidden) {<span class="sort-indicator lc-table__sort-idle" aria-hidden="true">↕&#xFE0E;</span>}</span>
```

`&#xFE0E;` keeps the sign a letter where a phone would draw it as an emoji. `getHeaderClasses()` adds `lc-table__cell--label-hidden`; `[style.width]`, `scope`, `aria-sort`, `tabindex` and `title` stay.

**Styles**, after `.lc-table__actions-cell--label-hidden`:

```scss
// 4.1: a column with `labelHidden`. The head is the box of the hidden label, as the actions
// head is; `sticky` still wins. An empty label keeps its line, for the arrow and `lcTableHead`.
.lc-table__cell--label-hidden {
  position: relative;

  .lc-table__sort-label { min-height: 1lh; vertical-align: top; }
}

.lc-table thead tr th.sortable .lc-table__sort-idle { color: var(--lc-ink-3); }
```

**Phone list: no change.** The spec expected a visible `label: ` before the values. Measured: `.lc-table__phone-label` is clipped for every column since 4.0 (1 × 1 px, `clip`, at 100 and 200 % text, footer included), so a row reads "INV-2026-0408 Customer: Halmgrund Housing Amount: €38,400.00" once and shows only the values. That already is what AC-105 asks for; "keeps its visible label" has no case.

**Measured** (Chromium 100 and 200 %, Firefox, WebKit; LTR and RTL)

| | Result |
|---|---|
| Name in the accessibility tree | "Attachment", sorted "Approved sorted ascending", as with a visible label; role `columnheader` |
| `width: 56px` | 56 px in all three engines; head height unchanged, 42 px, 48 px in a phone's or tablet's row height |
| `↕` and `↑`, start column | 5 px from the end of the cell, on its middle (±0.3 px) |
| `↑`, `align: 'end'` | 7 px from the end: it stands where the label would end, on the middle (±0.3 px) |
| `lcTableHead` under a hidden label | top at 23.5 px, as with the label |
| `sticky: 'start'` | stays `sticky`; the page is not wider (360 px) |
| `hideBelow` | the head cell is `display: none`, the hidden label with it |
| `↕` in `--lc-ink-3` on card · hover | 5.85 · 5.36 light, 5.81 · 5.14 dark |

**Known limits.** With `filterable` the field in the filter row still names the column in its placeholder; set `filterable: false` on such a column. `th[lcSortableHead]` takes its text from the page, so a hidden text is the page's own `span`.

**Story** `data-display-table--hidden-column-heads` (export `HiddenColumnHeads`, name *Hidden Column Heads (EN, DE)*), two framed tables, English and German, with `labelHidden` as a control: Invoice (`phone: 'title'`) · Customer (`meta`) · Amount (`end`, `detail`) · Attachment (icon with a name, `sortable`, `width: '56px'`, `meta`) · Document (link "PDF", `detail`) · Approve (`lc-button` `sm`, `detail`). German: Rechnung, Kunde, Betrag, Anhang, Beleg ("PDF"), Freigabe ("Freigeben"). Demo: none, the demo's tables name every column or use `actions`.

**Texts to change.** `showActionsLabel`: *For a column of your own: `labelHidden` on the column.* The component's list of features gets one line.

**Checks.** Unit: without the option the head's text, class and children as today; with it the hidden `span`, the class, `computeAccessibleName` = label, axe `empty-table-header`; one test each for `sortable` (unsorted, sorted, click, Enter), `align: 'end'`, `sticky`, `hideBelow`, `lcTableHead`; the phone list's text once. Story at 360 and 1280 px, 200 % text. All table stories hash-equal.

**Release note.** *Added:* `labelHidden` on a table column hides the label of a column that holds only a button, a link or an icon. Screen readers still read it, and a sortable column shows an arrow.

## 7 Empty state (FI4-2)

### AC-96, 97

**Decision.** `align="start"` puts the tile, the title, the message and the action at the start edge. The tile stands beside the text from **30rem = 480 px** of the component's own width (960 px at 200 % text), above it below that. The number comes from the text: 48 px tile + 14 or 20 px + the message's 45 ch (397 px) fit into 480 px, so the message never gets narrower than its measure when the tile moves beside it.

| With `start` | Value | Why |
|---|---|---|
| Block padding of `size` | **none** | in a card the text starts right below the head; 8, 32 or 64 px of padding would add to the card's own |
| Tile to text, text to action | `--lc-gap` (14 · 20 px) | the kit's distance between the parts of a card, as in the next-step card |
| Title to message | 4 px | as in the alert and the next-step card |
| Title | `--lc-text` semibold (14 to 15 px), line 1.5 | at today's 18 px it is heavier than the card's title (16 px) above it on the same edge |
| `size="lg"`, `messageSize="md"` | title 20 px as today | state pages, outside a card |

**API.**

```ts
/** Where the parts of `lc-empty-state` stand (since 4.1). */
export type EmptyStateAlign = 'center' | 'start';

/**
 * `'center'`: the icon above centred text. `'start'`, for a card or a section whose other parts begin
 * at the start edge: icon, title, message and action stand there, and from 480 px (30rem) of the
 * component's own width the icon stands beside the text. With `'start'` there is no block padding and
 * the title is as large as the text; `size="lg"` and `messageSize="md"` keep their 20 px title.
 * @default 'center'
 */
readonly align = input<EmptyStateAlign>('center');
```

`hostClasses()` adds `empty-state--start` only for `'start'`. The template and the host stay as they are: no `:host` rule, no `container-type` (it would make the component 0 px wide in a grid `auto` column or a flex row). Export the type from `index.ts`.

**Styles**, last in the `.empty-state` block, after `&--message-md`:

```scss
  // ── align="start" (since 4.1) ──────────────────────────────────
  // The tile is out of the flow at the start edge and padding holds its room:
  // above the text below 30rem of the component's own width, beside it from
  // there. A percentage of padding is taken of the width the component gets, so
  // it needs no containment and stays as wide as its text in a shrinking row.
  &--start {
    position: relative;
    box-sizing: border-box;
    align-items: flex-start;
    justify-content: flex-start;
    gap: var(--lc-gap);
    padding: 0;
    text-align: start;

    // One step below a card's title, as in the alert and the next-step card.
    // `size="lg"` and `messageSize="md"` keep their 20 px.
    &:not(.empty-state--lg, .empty-state--message-md) .empty-state__heading {
      font-size: var(--lc-text);
      line-height: var(--lc-line-height-normal);
    }

    .empty-state__heading + .empty-state__message {
      margin-block-start: calc(var(--lc-space-1) - var(--lc-gap));
    }

    // messageSize="md" brings a margin of its own before the action.
    .empty-state__message:not(:last-child),
    .empty-state__heading:not(:last-child):not(:has(+ .empty-state__message)) {
      margin-block-end: 0;
    }

    > .empty-state__icon {
      position: absolute;
      inset-block-start: 0;
      inset-inline-start: 0;
    }

    &:has(> .empty-state__icon) {
      --_es-room: calc(48px + var(--lc-gap));
      --_es-above: clamp(0px, (30rem - 100%) * 9999, var(--_es-room));

      min-block-size: 48px;
      padding-block-start: var(--_es-above);
      padding-inline-start: calc(var(--_es-room) - var(--_es-above));
    }

    // One text alone stands on the tile's middle.
    > .empty-state__icon + :is(.empty-state__heading, .empty-state__message):last-child {
      margin-block: auto;
    }
  }
```

`9999` as in `lc-list`: the switch is narrower than 1/64 px, the smallest step of a width in the browsers, so no width has both paddings or none.

**Measured** (rules compiled into the sheet; in an `lc-card` of the actions branch)

| | Result |
|---|---|
| Widths 478 to 482 px in steps of 1/64 px, Chromium, Firefox, WebKit | 257 of 257 have exactly one of the two paddings; 479.98 px above, 480 px beside |
| Tile to the card title's text, 3 `size` × 2 `messageSize` × 2 `iconTone`, 360 and 1280 px | ±0 px in all 12; RTL ±0 px |
| Below the card's head at 1280 px beside a taller card | the tile at 0 px (centred: 8, 32, 64 px); all of the empty area is below the text, and it is what the taller card makes |
| Height of the card at 360 px | 258 px (centred `sm` 302, `md` 350, `lg` 417 px) |
| 320 and 360 px, 100 and 200 % text, EN and DE | nothing cut, no overlap, the page not wider |
| Grid `auto`, flex row, `fit-content`, stretched grid cell | as wide as the centred one in each; no overlap, nothing cut, three engines |
| Title alone, from 480 px | on the tile's middle (±0 px) |

No new colour: contrast and forced colours are those of the centred state.

**Known limit.** In a row that shrinks to its content the component is as wide as its text (at most 397 px), so the tile stays above; `flex: 1` or a `1fr` column gives it the room. Several actions stand below each other `--lc-gap` apart; a row element puts them side by side, as today.

**Story** `feedback-empty-state--align-start` (export `AlignStart`, name *At the Start Edge, in a Card (EN, DE)*). Per language two `lc-card` in `grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr)); gap: var(--lc-gap)`: the first with the empty state (`icon="truck"`, `[headingLevel]="4"`, an `outline` button), the second taller, an `lc-list` with six open tasks. Controls: `align`, `size`, `messageSize`, `iconTone`. Beside at 1280 px, above at 1024 and 360 px.
EN "Deliveries" · "No delivery planned" · "Deliveries for this project appear here as soon as one is ordered." · "Plan a delivery" · "Open tasks". DE „Lieferungen“ · „Keine Lieferung geplant“ · „Lieferungen zu diesem Projekt stehen hier, sobald eine bestellt ist.“ · „Lieferung planen“ · „Offene Aufgaben“.

**Demo.** Page *Visits*, card *Next visits* (`visits-page.html`, the `@else` with `nextNone`): `<lc-empty-state align="start" icon="calendar" [headingLevel]="4" …>` in place of the paragraph. It shows when the project *Rotkessel terrace* is chosen beside the calendar. EN "No visit planned" · "Plan one and it appears here."; DE „Kein Termin geplant“ · „Sobald du einen anlegst, steht er hier.“ Coverage row `feedback-empty-state`: add `visits`.

**Texts to change.** JSDoc of `size`: *Block padding of the centred state* … *; with `align="start"` only the title of `lg` differs*. The component's feature list: *Centred, or at the start edge of a card (`align="start"`)*.

**Checks.** Unit: without `align` the class list as today; with it the class; the type and `@default`; a spec reads the sheet: no `:host`, no `container`. Story at 360, 1024 and 1280 px, 200 % text at 360 px, RTL: tile = card title ±0 px, `beside` or `above` as said. All eleven empty-state stories hash-equal.

**Release note.** *Added:* `align="start"` on the empty state puts icon, title, message and action at the start edge, in line with a card's title. From 480 px of its own width the icon stands beside the text. The component then has no padding of its own above and below.

## 8 Stat trend: plain icon (FI4-4)

### AC-99

**Decision.** `iconVariant="plain"` shows the glyph alone: as large as the label's text (`--lc-text-sm`: 13 px, 14 px in roomy from 768 px), in the label's ink, no ground, no padding. The label's ink and not a quieter one: at 13 px the 1 px strokes are lighter than the semibold text beside them already, and in one colour the two read as one.

**API.**

```ts
/** Look of the header `icon` of `lc-stat-trend` (since 4.1). */
export type StatTrendIconVariant = 'tile' | 'plain';

/**
 * Look of the header `icon` (since 4.1): `'tile'` on a tinted 26 px tile; `'plain'` the glyph alone,
 * as large as the label's text and in its colour, for a row of figures whose values should lead.
 * @default 'tile'
 */
iconVariant = input<StatTrendIconVariant>('tile');
```

Host class `lc-stat-trend--icon-plain` for `'plain'` only. The template stays. Export the type from `index.ts`.

**Styles**, at the end of the sheet:

```scss
// 4.1: `iconVariant="plain"`: the glyph alone, as large as the label's text and in its
// ink. The header is as high with such an icon as without an icon.
:host(.lc-stat-trend--icon-plain) .lc-stat-trend__header-icon {
  --lc-icon-size: var(--lc-text-sm);

  inline-size: auto;
  block-size: auto;
  padding: 0;
  background: none;
  color: var(--lc-ink-2);
}

// Beside a slot the label leaves room for the glyph, which grows with the text.
:host(.lc-stat-trend--icon-plain)
  .lc-stat-trend__header:has(> [stat-trend-end])
  > .lc-stat-trend__label:has(+ .lc-stat-trend__header-icon) {
  max-inline-size: calc(100% - var(--lc-text-sm) - 0.5rem);
}
```

**Measured** (rules compiled into the sheet; `with-icon`, `card-dashboard`, `header-arrangement`, `header-rtl`, `kpi-tile`; 320, 360, 1280 px; both densities; 100 and 200 % text; 60 runs in Chromium, 40 each in Firefox and WebKit)

| | `tile` | `plain` |
|---|---|---|
| Glyph | 20 px in a 26 px tile | 13 × 13 px, 14 in roomy from 768 px, 26 or 28 at 200 % text = the label's `font-size` |
| Height of the header | 26 px, 52 at 200 % | that of the label's line: **19.5 px**, 21 in roomy from 768 px, 39 or 42 at 200 %; with a badge in the slot 22 and 44 px |
| x of label, value, change, sparkline | | ±0 px in all 140 runs; the y follows the header (−6.5 px, −5 in roomy from 768 px) |
| Middle of the glyph to the middle of the label | 0 px | 0 px |
| Six figures at 360 and 1024 px, DE | the tile beside "Termingerecht" 5 and 9 px outside the header | inside |

Contrast of the glyph (`--lc-ink-2`): 7.72 : 1 light and 6.89 : 1 dark on the card, 7.07 and 6.11 on a hovered one. Forced colours: glyph and label in the same system colour, no ground. The icon stays decorative.

**Story** `charts-stat-trend--plain-icons` (export `PlainIcons`, name *Six Figures with Plain Icons (EN, DE)*). Per language six `lc-card` in `grid-template-columns: repeat(auto-fit, minmax(min(100%, 9rem), 1fr)); gap: var(--lc-gap)`, each with a `[fullWidth]="true"` figure and `[iconVariant]="iconVariant"` as control: six in a row at 1280 px, two columns at 360 px.

| Icon | EN | DE | `direction`, `tone` |
|---|---|---|---|
| `folder` | Projects · 5 · +1 | Projekte · 5 · +1 | up, success |
| `file-text` | Open invoices · 9 · −2 | Offene Rechnungen · 9 · −2 | down, success |
| `wallet` | Budget used · 63% · +5% | Budget verbraucht · 63 % · +5 % | up, neutral |
| `clock` | Hours · 412 · +3.0% | Stunden · 412 · +3,0 % | up, neutral |
| `checklist` | Open tasks · 18 · −4 | Offene Aufgaben · 18 · −4 | down, success |
| `target` | On time · 96% · +1% | Termingerecht · 96 % · +1 % | up, success |

**Demo.** Page *Reports*, the four figures: `iconVariant="plain"` with `wallet`, `file-text`, `checklist` and `mail` (all registered). The coverage row names the page already.

**Texts to change.** The feature list of the component: *`iconVariant="plain"` shows the header icon without its tile, for a row of figures*.

**Checks.** Unit: without the input no new class; with `plain` the class; type and `@default`. Story at 360 and 1280 px in both themes: glyph = `font-size` of the label ±1 px, ground transparent, header 19.5 px ±0.5; with `iconVariant` switched to `tile` the x of value and change unchanged. The 17 stories of today hash-equal.

**Not here** (default, hash-equal): a long label beside the tile keeps 20 px free for its 26 px, so the tile can stand a few px in the card's padding or, at 200 % text, below the label. For the backlog.

**Release note.** *Added:* `iconVariant="plain"` on the stat trend shows the header icon without its tile, as large as the label's text and in its colour, so in a row of figures the values lead. The header is then as high as one without an icon.

## 9 Charts: square legend marks (FI4-5)

### AC-100

**Decision.** One hook, `--lc-chart-legend-radius`, sets the corners of the legend marks in the stacked bar, donut, bar, radar and area chart. Not set, every chart keeps its mark: the area chart's is square, the others are round. A hook and not an input per chart, because it is one decision of an app ("a square is a category, a round dot is a state"): it is set once on the page or a card, and no chart can be forgotten. A card whose legend names states puts it back with `var(--lc-radius-full)`.

**The square is `calc(var(--lc-radius-mark) / 2)`, 2 px, not `--lc-radius-mark`.** The marks keep their size, and 4 px is half of the donut's 8 px mark:

| Filled part of the mark's box (round 78.5 %, sharp square 100 %) | donut, 8 px | stacked bar, bar, radar, 10 px | area, 12 px |
|---|---|---|---|
| `var(--lc-radius-mark)`, 3.996 px | **78.6 %: a circle** | 86.3 %: looks round beside a status dot | 90.5 % |
| `calc(var(--lc-radius-mark) / 2)`, 1.998 px | 94.6 % | 96.6 % | 97.6 % |

So AC-100 is read as: the computed corner of every mark equals the value of the hook, and the story sets half of `--lc-radius-mark` (reading for the spec-writer). It follows a brand's `--lc-radius`; 0 gives sharp corners.

**Styles.** One declaration per sheet, read with today's value as the fallback:

| Sheet | Selector | Declaration |
|---|---|---|
| `internal/chart/_chart-anatomy.scss` | mixin `legend-dot` (only the stacked bar includes it) | `border-radius: var(--lc-chart-legend-radius, var(--lc-radius-full));` |
| `donut-chart.component.scss` | `.lc-donut-chart__legend-dot` | `border-radius: var(--lc-chart-legend-radius, 50%);` |
| `radar-chart.component.scss` | `.lc-radar-chart__legend-dot` | `border-radius: var(--lc-chart-legend-radius, var(--lc-radius-full));` |
| `area-chart.component.scss` | `.lc-area-chart__legend-swatch` | `border-radius: var(--lc-chart-legend-radius, var(--lc-radius-mark));` |
| `bar-chart.component.scss` | new, before `.lc-bar-chart__legend-tick`: `.lc-bar-chart__legend-swatch` | `rx: var(--lc-chart-legend-radius, 5px);` |

The bar's mark is an SVG `rect`: the property `rx` wins over its attribute `rx="5"`, which stays, and `ry` follows it. The kit uses the property already (parts of the band). No template and no class changes. The scatter plot (its mark is the shape of its points), the line chart, `lc-state-strip` and `lc-status-dot` don't read the hook.

**Measured** (the five sheets with these lines in seven stories; Chromium, Firefox and WebKit with the same result)

| | Result |
|---|---|
| Hook not set | computed corner as before, picture equal in all seven |
| Set on the page, on a card, on the chart | 1.998 px on every mark, the SVG one too; `var(--lc-radius-full)` further in makes it round again |
| Drawn shape | within 0.6 points of the table above in every engine, HTML and SVG marks alike |
| Size, colour | 8 × 8, 10 × 10, 12 × 12 px and the colours as before, so the contrast is too (≥ 3.72 : 1, `design-b4.md` AC-67) |
| Scatter plot | round with every value of the hook |
| Forced colours (Chromium) | the middle of each mark in the same colour with and without the hook; status dots keep theirs |

**Story** `charts-stacked-bar-chart--square-legend-marks` (export `SquareLegendMarks`, name *Square Legend Marks above States (EN, DE)*), in a wrapper that sets the hook; control `corner`: `square` (default) or `round` (hook not set). Per language two `lc-card variant="outlined"`:

1. *Budget by project* / *Budget nach Projekt*: `variant="band" [height]="20" legendAlign="start"`, values 128000, 84000, 46500, 31200, 18900 (sum 308,600), the share as `value` of the legend entry.
2. *Projects* / *Projekte*: `lc-table` directly in the card, status with `lc-status-dot` (`md`) and the word, tones as in the demo.

| Project | Projekt | `color` | Share | Status (`detail`) | `tone` | Due (`meta`) |
|---|---|---|---|---|---|---|
| Halmgrund green roof | Gründach Halmgrund | `--lc-area-2` | 41.5% · 41,5 % | Delayed · Verzögert | `danger` | 11.12.2026 |
| Morgenbucht roof garden | Dachgarten Morgenbucht | `--lc-area-1` | 27.2% · 27,2 % | In progress · In Umsetzung | `info` | 18.12.2026 |
| Ostkai courtyard | Innenhof Ostkai | `--lc-area-5` | 15.1% · 15,1 % | Planning · In Planung | `neutral` | 31.03.2027 |
| Talbrück reading garden | Lesegarten Talbrück | `--lc-area-3` | 10.1% · 10,1 % | Completed · Abgeschlossen | `success` | 30.09.2026 |
| Rotkessel terrace | Terrasse Rotkessel | `--lc-area-4` | 6.1% · 6,1 % | Proposal · Angebot | `neutral` | 15.04.2027 |

The project is the column with `phone: 'title'`; English dates as *11 Dec 2026*. Below, once and in the same wrapper, *The same hook in the other charts*: donut, bar, radar and area chart with the data of `with-legend`, `actuals-forecast-and-plan`, `multiple-series` and `stacked`, in `repeat(auto-fit, minmax(min(100%, 16rem), 1fr))`.

**Demo.** Page *Costs*: the card *spent* (a band of cost centres beside a card with a status dot) gets a class whose rule in `costs-page.scss` sets the hook to the square. The bands *byStatus* there and *tasks by status* on *Overview* stay round: they name states. The coverage row names the page already.

**Texts to change.** One line in the component description of the five charts (the MCP reads it): *Since 4.1: `--lc-chart-legend-radius` on the chart, a card or the page sets the corners of the legend marks. `calc(var(--lc-radius-mark) / 2)` makes them small squares, so a category doesn't look like the round dot of a state; `--lc-radius-mark` itself rounds an 8 px mark to a circle.* The comment of the mixin.

**Checks.** Unit: each of the five sheets reads the hook once with the fallback above; `scatter-plot`, `line-chart`, `state-strip` and `status-dot` don't; `only-roles.spec` green without an exception. All chart stories of today hash-equal. Story at 360 and 1280 px in both themes: corner of every mark 1.998 px (`border-radius`, on the bar's swatch `rx`), sizes 8, 10 and 12 px, every status dot round (9999 px), page not wider than the window; with `corner` on `round` the corners of today.

**Release note.** *Added:* the hook `--lc-chart-legend-radius` sets the corners of the legend marks in the stacked bar, donut, bar, radar and area chart, on one chart, a card or the whole page. With `calc(var(--lc-radius-mark) / 2)` a category has a small square and a state keeps its round dot. Not set, every chart looks as before.
