# Design 093 records: `secondary` on tinted rows, lists that end a card, records on phones and at 200 % text

- **Status:** ready; all fifteen rows of this share are decided and can be built.
- **Spec:** [spec.md](spec.md), block *Design first*: AC-113, AC-95 to AC-101, AC-110, AC-111, AC-112, AC-114, and of item 3 AC-127, AC-132, AC-134; each with AC-1 to AC-9. AC-93, 94, 102 to 109, 124, 125, 128 and 136 are in [design-frame.md](design-frame.md).
- **Packages:** WP1b = table, description-list, empty-state, timeline; WP1 = the other folders of the old WP1. Folders no package owns and that get one line here (`section`, `chat`) are built by WP5.
- **Measured on:** the frozen Storybook of 4.1.0 with the rules below injected, Chromium 1248 unless another engine is named; "before" is 4.1.0. Scripts and raw numbers in `tmp/story-shots/093/records/`. Paths without a root are below `libs/angular-ui-kit/src/lib/`. "360@32" is a 360 px window with a 32 px root (200 % text).
- **Changed defaults:** the section *AC-6 list* at the end; no other story may change.

## AC-113 `secondary` on a tinted row (WP5, WP1b, WP1, WP6)

**Decision:** on a row with a tint of its own the button loses its tint and stands on the plain surface; in a band `secondary` with a tone stands on that tone's soft ground, as `lc-badge` does. Text colour, the lines of hover (30 %) and press (60 %) and every button on an untinted ground stay.

```scss
// button.component.scss (WP5). In .btn-secondary, instead of today's background-color:
background-color: var(--lc-button-secondary-bg, var(--_lc-plate, color-mix(in oklab, var(--_ink) 10%, transparent)));
// after the tones:
.lc-band .btn-secondary:is(.btn-tone-success, .btn-tone-warning, .btn-tone-danger, .btn-tone-info):not(.lc-band :is(.lc-surface, lc-card, lc-next-step-card) *) {
  background-color: var(--lc-button-secondary-bg, var(--_soft));
}
// A surface of its own inside a tinted row or section: the tint again.
:where(.lc-surface, .card, .lc-next-step-card, .lc-list, .lc-table, .lc-alert, .lc-accordion--outlined, .lc-accordion-group--outlined, .lc-chat, .lc-toolbar--bg-surface, .lc-band) { --_lc-plate: initial; }
```

`--_lc-plate: var(--lc-surface);` (private, inherited) is added **in** each of these rules, beside its ground, so the conditions (`:not(…--disabled)`, `--busy`) stay the same:

| Package | Sheet: rules |
|---|---|
| WP1b | `table`: hover of `--hoverable`/`--clickable` rows (l. 158), `.lc-table__row--selected`, `.lc-table > tfoot > tr`, `tr:has(.lc-table__row-link):hover` · `timeline`: one new rule `.timeline__item--selected, .timeline__item:has(.timeline__button:hover)` (the tint lies on the button's `::before`) |
| WP1 | `list`: the hover, active and selected rules of `.lc-list__item` and `.lc-list__item--link` (l. 336 to 368, 452, 461) |
| WP5 | `card`: `-clickable`/`-linked` `:hover` and `:active`, `-selected` · `next-step-card`: `--soft` · `section`: `:host(.section-bg-selected)` · `chat`: the user's bubble |

**Public:** CSS hook `--lc-button-secondary-bg` (default: 10 % of the label colour), for a row an app tints itself: `--lc-button-secondary-bg: var(--lc-surface)`. In `button.component.ts`, `button-link.component.ts` and both argTypes the sentence "On a selected or a hovered row take `outline` or `ghost`: …" becomes: "On a selected or a hovered row of the kit `secondary` stands on the plain surface; a row an app tints itself sets `--lc-button-secondary-bg: var(--lc-surface)`." The hook goes into the hook list at the head of the sheet, and the comment above `.btn-secondary` names the plate.

| Lowest contrast of the label, 15 brands × 6 accents (default brand) | 4.1.0 | 4.2.0 |
|---|---|---|
| page light, selected / soft grounds | 4.30 (4.73) / 4.14 (4.58) | 5.69 (6.30) |
| page dark, hovered / selected / soft grounds | 4.19 (4.92) / 3.87 (4.17) / 3.78 (4.09) | 5.53 (6.20) |
| brand frame light / light frame light, selected | 3.88 (4.08) / 4.08 | 6.88 (7.36) / 5.57 (5.87) |
| band: a tone at rest / hovered / selected | 4.15 / 3.69 / 3.38 | 6.80 in all three |
| bright band: a tone at rest / hovered / selected | 3.78 / 3.44 / 3.21 | 9.63 in all three |
| band / bright band: no tone or `neutral`, selected | 4.28 / passes | 6.95 / 7.71 |

118 of 330 ground × label pairs were below 4.5:1, afterwards none. Tried and dropped: an opaque 10 % tint (4.41 in a band, and gone on a selected row), no ground at all (4.38 on dark soft grounds), a stronger label (a colour of its own for one place). The rules were tried in Chromium, WebKit and Firefox with 17 nestings (`sec-final.mjs`).

- **Stories:** new `components-button--on-tinted-rows` and `…-de`: a hoverable `lc-table` with a selected row, a total row and a `secondary` row action; a selected `lc-list` row with a `secondary` button; `lc-next-step-card variant="soft"` with a link in each tone; a selected `lc-card` with a card inside; `lc-section background="selected"`; a band and a bright band with `tone="danger"`; a row tinted by the page itself with the hook. No story of 4.1.0 changes at rest (all 1,709 read). **Demo:** none, no page has `secondary` on a tinted ground.
- **Tests:** WP6, `role-contrast.spec.ts` and `band.spec.ts`: `mark`, `ink` and the text tones on `--lc-surface` in both frames, `mark` and `ink` on it in both bands, the tones on their soft ground in both bands. Each package in its own spec: the listed rules set `--_lc-plate` (`valuesOf`). WP5: the sheet's three rules above. Browser: computed ground of a row action before, on hover, selected; a popover in a selected row has the tint again.

## AC-127 a list or a total that ends its card (WP1b `description-list`, WP1 `list`, WP5 `card` and `popover`)

**Decision:** a second boolean, `flushEnd`. It includes `flush`. The element of the page around the list closes the card, not the list: it is the last child of the body, takes the rest of the card and its lower corners, exactly what `parts.on-surface` does for a part directly in the body. So the list may stand at any depth, the component around it needs no `display` of its own, and a card higher than its content stays right.

| Input | Type, default | JSDoc |
|---|---|---|
| `flushEnd` (`lc-list`) | `boolean`, `false` | "The list is the last part of its card or popover (since 4.2): as `flush`, and the last row also reaches the lower edge and closes the corners. Works at any depth; the element of your own around the list has to be the last one in the card's body and has no padding. In a card with a footer, a drawer or a modal it is `flush` only." |
| `flushEnd` (`lc-description-list`) | `boolean`, `false` | the same with "the ground of the `total` also reaches the lower edge"; "Directly in the body of a card the total does so by itself. Without effect without a `total`." |

- **Host classes:** `flush() || flushEnd()` wherever `flush()` stands in the host bindings today; new class `lc-ends-card`: list `onCard() && flushEnd()`, description list `endsWithTotal() && flushEnd()`.
- **List directly in the body** (`list.component.scss`; the description list has the same rule for its total already): `.card__body:last-child > :host(.lc-ends-card:last-child), .popover__panel > :host(.lc-ends-card:last-child) { flex-grow: 1; overflow: clip; margin-block-end: calc(-1 * var(--_lc-surface-in, 0px)); border-end-start-radius: inherit; border-end-end-radius: inherit; }`
- **The element around it** (once in `card.component.scss`, once in `popover.component.scss` with `.popover__panel >`):

```scss
// The nearest card only: a list that ends a card in this card is left out.
.card__body:last-child > ::ng-deep :last-child:has(.lc-ends-card):not(:has(:is(.card, .popover__panel, .lc-drawer__panel, .lc-modal) .lc-ends-card)) {
  flex-grow: 1;
  inline-size: auto;
  max-inline-size: none;
  margin-block: -4px calc(-1 * var(--_lc-surface-in, 0px)); // 4 px for the ring of its first part
  margin-inline: calc(-1 * var(--_lc-surface-in, 0px));
  padding: 4px var(--_lc-surface-in, 0px) 0;
  overflow: clip;
  border-end-start-radius: inherit;
  border-end-end-radius: inherit;
}
```

| Room between the last row and the outer edge of the card (1 px is its line) | 4.1.0 with `flush` | `flushEnd` | directly in the body |
|---|---|---|---|
| total, 360 and 1280 px; list, 360 and 1280 px | 18 px, square corners | 1 px, corners closed | 1 px |
| a card of 420 px, higher than its content | – | the element around it ends 1 px above the edge, white between, corners the card's | the same |
| two levels deeper, below a text of the component | – | 1 px | – |

Nested and direct shots differ by at most 2 of 255 levels in 11 to 72 pixels at 1280 px and not at all at 360 px, light and dark. The same geometry in WebKit and Firefox, in RTL and in a popover; a card in a card closes only the inner one (`ends.mjs`, `ends-more.mjs`). Dropped: `flush: 'sides' | 'all'` (no input of the kit mixes a boolean with words), a mixin for the consumer's sheet (the kit publishes no SCSS), a flex column through every wrapper (overrides the consumer's `display`).

- **Stories (new, the old ones stay):** `components-description-list--total-ends-its-card` and `data-display-list--ends-its-card`: in the body, in a component with `flushEnd`, and in the higher one of two cards side by side; the description list also in a popover. Project budgets and tasks as in `total-in-your-own-component` and `flush-in-a-card`. **Demo:** none, both kinds stand directly in their cards there.
- **Tests:** host classes for `flush`, `flushEnd`, both, without a total and outside a surface; the sheets' rules; browser: the table above. Without the input hash-equal.

## AC-95 file types in an app without the icon folder (WP1 `icon`, `tree-view`)

**Decision:** option a, no new glyph in any bundle. `lc-icon` gets a public `fallback`; the tree view names one for each file and folder row.

| Input | Type, default | JSDoc |
|---|---|---|
| `fallback` (`lc-icon`) | `string`, `''` | "Name of the glyph to show when `name` can't be fetched (since 4.2): the app serves no Tabler folder, the file is missing, or the answer is not an icon. Name a glyph of the kit's inline set or one you registered; it is never fetched itself. Size, colour, `variant` and accessible name stay those of the icon. In development a name the kit doesn't know still shows the `?` box, so a typo is seen. Without a fallback: the `?` box." |

- **`icon.component.ts`:** the first effect reads `fallback()` beside `name()` and `variant()`. Where a fetch ends in the placeholder today (`non-svg`, `dropped`, `failed`, `error`) it takes, with a fallback: the registered glyph (name as written, then its alias target), else the inline one through `resolveUnregistered`; `solid` without a filled form takes `outline`; a fallback that is neither gives the `?` box and one warning ("The fallback "x" is not one of the kit's glyphs and not registered; it is never fetched."). The warnings of today stay, once per name; their last sentence becomes `Rendering "file" instead.` Unknown and malformed names keep the `?` box.
- **An answer that is final:** `isNotFound` becomes "4xx, except 408, 425 and 429". A host with a private bucket answers 403 for a file that isn't there; that is asked three times today and again for every row that opens later.
- **`tree-view`:** `FlattenedNode.fallback` = `file` for `type: 'file'`, `folder`/`folder-open` for a folder, `''` for other types, and `[fallback]="node.fallback"` in the template, also with an explicit `node.icon`. `TreeNode.icon` gets the sentence "In a file or folder row a glyph that can't be fetched becomes the plain file or folder glyph (since 4.2)." The comments of `file-icons.ts` and `file-icons.spec.ts` that promise a `?` box follow.

| Story *File Types*, 15 files, 9 fetched glyphs | 4.1.0 without the folder | 4.2.0 without the folder | with the folder |
|---|---|---|---|
| rows with a `?` box | 9 | 0 | 0 |
| requests when the host answers 404 / `index.html` / 403 | 9 / 9 / 27 | 9 / 9 / 9 | 9, unchanged |
| glyph | 20 × 20 px, dashed box | 20 × 20 px, the glyph and colour of `unknown.xyz` (`rgb(71, 85, 92)` light) | unchanged |

- **Stories (new):** `components-icon--fallback` (three brand names with `fallback="file"`, `"photo"` and none, `LC_ICON_BASE_PATH` on a folder that isn't there) and `components-tree-view--without-the-icon-folder` (the files of *File Types*, same provider). Older stories stay. `bundle-size.mdx` (WP6) gets one sentence: an app without the folder names a `fallback`. **Demo:** none, no new look.
- **Tests:** 404, 403, `index.html`, a dropped SVG and a network error with and without `fallback`; one request per path for two icons with 403; 500 still retried; `fallback` changed after the failure; both `unregistered` modes; no request for the fallback; the tree's rows for a file, an explicit icon, a folder and a custom type.

## AC-96 the day view of `lc-calendar` at large text (WP1 `calendar`)

**Decision:** from 125 % text a calendar of at most 15rem shows its day as the **list of its events**, as a week does below 40rem already: every name whole, its time below. The time scale doesn't move. The names in the cells of a month and in the all-day row wrap at enlarged text, and the row grows with them.

- **`agenda()`** returns the one day for `view="day"` too. Template for that view: the head stands there only for a day without events and holds only `noEvents` (the title above names the date; `min-block-size: 44px`, centred on its line); `aria-live` stays `null`; a click on the free area of the list emits `dateClick` as the column of the grid does.
- **Sheet**, in the 40rem container: `.lc-calendar__time-grid--day ~ .lc-calendar__agenda { display: none; }`. In the enlarged block:

```scss
@container lc-calendar (max-width: 15rem) {
  .lc-calendar__time-grid--day { display: none; & ~ .lc-calendar__agenda { display: block; border-block-start: none; } }
}
.lc-calendar__entry-title { hyphens: auto; }
.lc-calendar__event-dot .lc-calendar__event-title { display: block; white-space: normal; overflow-wrap: break-word; hyphens: auto; }
```

- **The clamp of a block in the time grid stays** and goes on the list of AC-91 with this reason: a block is as high as its time, `--_lines` counts the lines that fit, the name is whole in `title` and `aria-label`, and where a one-hour event has no room for it the list stands instead. Letting the hour grow needs 201 px per hour for four lines and the time (eleven hours = 2,211 px, today 1,320).
- **The day's title** breaks inside a number today ("November 2 / 4, 2026"; at 320 px also at 100 %: "202 / 6"). New markup, same text: `<bdi>weekday + ", "<span class="lc-calendar__title-date">` each part with its nbsp, then `<wbr>` `</span></bdi>` and `.lc-calendar__title-date { display: inline-block; }`. It breaks after the weekday first, then between the words. Without `<bdi>` an English title turns round in RTL; plain spaces instead of nbsp shift glyphs by up to 60 levels.
- **JSDoc of `view`**, one more sentence: "Since 4.2 a day in a calendar of at most 15rem is the list of its events when the text is enlarged (from 125 %)."

| `data-display-calendar--day-view` | 4.1.0 | 4.2.0 |
|---|---|---|
| 320@32, calendar 256 px: "Crane on site" / "Sign off the waterproofing" | 110 of 147 px / 2 of 4 lines, no block shows its time | whole / whole, four times shown (rows 108 to 153 px) |
| height of the calendar at 320@32 / with long German names / 360@24 | 1,733 px | 950 / 1,130 / 594 px |
| 320@20 / 412@32, last name | 174 of 192 px / 200 of 290 px | whole |
| 412@24 (15.2rem), 360@20 (16rem), 600@32, 768@32, 1280@32 | grid, names whole | grid, unchanged |
| month at 1440@32 / 900@20: cut names, height | 3 / 6, 1,285 / 848 px | 0 / 0, 1,376 / 988 px |

Page +0 in every case, RTL the same; at 100 % 0 px differ at 360 and 1280 px, title included.

- **Stories (new):** `data-display-calendar--large-text-day` ("Day at 200 % Text (phone)", `textSize` as in `large-text`, the day of `day-view`) and `…-day-de`. `large-text` stays equal. **Demo:** none new, `/visits` has the calendar with its view switch.
- **Tests:** list or grid by width and text size; an empty day; `dateClick` from the list, not from an event; title text unchanged (`textContent`), three breaks at 320@32; browser: names and times whole at 320@32, 360@32, 320@20, 412@32, RTL and German; no two blocks of the grid overlap that did not at 100 %.

## AC-97 where the date of a day starts in a narrow calendar (WP1 `calendar`)

**Decision:** the texts stay where they are, because they already stand on one line; the overhang of the button gets a fixed size, so it no longer reaches the edge of the calendar at large text. No default changes at 100 %.

Start of each part, px from the outer edge of the calendar (`narrow-week`, `narrow-month`; the same in RTL):

| | title | date (text) | dot | "No events" (own line) | date button and pill of today | focus ring |
|---|---|---|---|---|---|---|
| 360@16, 320@16 | 18 | 18 | 18 | – | 10 | 7, whole |
| 360@32, 4.1.0 | 18 | 18 | 18 | 18 | 2 | -1, cut by `overflow: clip` |
| 360@32 and 320@32, 4.2.0 | 18 | 18 | 18 | 18 | 10 | 7, whole |

The 8 px of the report are the button's hit area, which hangs out to the start on purpose (WCAG 2.5.8, 44 px): moving its text to the button's edge would take the pill of today off its padding. What is wrong is the size of the overhang: 0.5rem are 16 px at 200 %, the card's padding stays 17 px.

- **Rule:** `mix.capped(0.5rem)` (8 px at every text size) instead of `0.5rem` in `.lc-calendar__agenda-head` (`padding-inline`), `.lc-calendar__agenda-date` (`padding-inline`), new `.lc-calendar__agenda-date .lc-calendar__date { padding-inline: #{mix.capped(0.5rem)}; }`, and `.lc-calendar__agenda-empty` in the enlarged block.
- **After:** the pill of today at 360@32 231 × 56 px (247 × 56 before); the target 88 px high at 200 %, 44 px at 100 %, inside the window; page +0; at 360@16 pixel-equal.
- **Stories (new):** `data-display-calendar--large-text-week` ("Week at 200 % Text (phone)", the week with today in it). **Demo:** none.
- **Tests:** the four values in the sheet; browser: the row 360@32 of the table in LTR and RTL, the ring of the first date inside the calendar.

## AC-98 links in a value, and a group of avatars at 200 % text (WP1b `description-list`, WP1 `avatar-group`)

**Decision (c):** 44 px with touch. A link that is a value (also with an icon, a badge, a suffix or `external`) gets its height from padding of its inline box, which moves neither text nor line; its row in `rows` is at least 44 px high, as the rows with an action or a chevron already are. Beside a mouse nothing changes. The inline exception of WCAG does not fit: the link is the whole value, not a word in a sentence.

```scss
@media (pointer: coarse) {
  .lc-dl__row:not(.lc-dl__row--link) .lc-dl__link { padding-block: max(0px, calc((44px - 1.1em) / 2)); }
  .lc-dl--rows > .lc-dl__row:has(> .lc-dl__value .lc-dl__link) { box-sizing: border-box; min-block-size: 44px; align-content: center; }
}
```

| With touch, 360 px | 4.1.0: link / row | 4.2.0: link / row |
|---|---|---|
| `rows` `md` / `sm`, one line | 17.5 / 38 px; 15.5 / 27 px | 45.6 / 44 px; 45.8 / 44 px |
| `rows`, a value on two or three lines | 38 to 59 / 59 to 80 px | 66 to 88 / unchanged |
| `stacked` `md` | 17.5 / 62 px | 45.6 / unchanged |
| 360@32, `md` / `sm` | 34 / 117 px; 30 / 105 px | 46.2 / 45.6, rows unchanged |

Term and link keep one baseline (13 px below the row's edge both); the same in WebKit and Firefox. The focus ring follows the 44 px box, as the ring of a chevron row does. `DescriptionListItem.href` gets the sentence "44 px high to touch (since 4.2)."

**Decision (e):** the group wraps at enlarged text, with the same overlap in each line. Px sizes or a tighter overlap would keep one line but shrink or cover the initials, the only text that names a person there (WCAG 1.4.4); `--lc-avatar-size` in px stays for a place that can't grow.

```scss
@include mix.enlarged-text { // last in avatar-group.component.scss
  .avatar-group {
    flex-wrap: wrap; row-gap: 0.25rem; max-inline-size: 100%;
    padding-inline-start: var(--lc-avatar-group-overlap, var(--_overlap)); // every line starts at the group's edge
    > .avatar-group__item:first-child { margin-inline-start: calc(-1 * var(--lc-avatar-group-overlap, var(--_overlap))); }
  }
}
```

| Six (`default`) / five (`large`) circles | 4.1.0 | 4.2.0 |
|---|---|---|
| 360@32 | 440 / 432 px in 296 px, page +112 / +104 | two lines of 3 / 3 + 2, 0 px past, page +0 |
| 320@32 | past the edge | 3 + 3 / 2 + 2 + 1, page +0 |
| 1280@32, and groups that fit (`small`, `no-overflow`, `member-row`) | one line | one line, same boxes |

- **With it, RTL:** the count has `direction: ltr`, so its overlap lands on the wrong side: it stands 6 px outside the group and beside the last face instead of over it. Rule: `&__overflow:dir(rtl) { margin-inline: 0 calc(-1 * var(--lc-avatar-group-overlap, var(--_overlap))); }` (measured: 108–148 → 114–154 px, the group begins at 114).
- **JSDoc** of `avatars`: "At enlarged text (from 125 %) a group wider than its place takes a second line (since 4.2)."
- **Stories (new):** `data-display-avatar-group--large-text` (`textSize` as in the other large-text stories; five people and "+2", `md` and `sm` with ring). Links: `components-description-list--link-and-primary-values` and `--external-links` show it with touch. **Demo:** none; the start page sets its own avatar size.
- **Tests:** both sheets' rules; browser with touch: link box and hit area ≥ 44 px, rows as above, `showChevron` rows unchanged, without touch hash-equal; groups at 360@32 and 320@32, LTR and RTL.

## AC-99 the stars of `lc-rating` under their label (WP1 `rating`)

**Decision:** in a rating with a label and up to five stars, the star itself stands on the edge of label, value and help text; its 44 px target hangs out to the start. Only below 1024 px and only while it can be rated, the place where the 44 px boxes are.

```scss
// In the block below 1024 px. (glyph - 44px) / 2 for sm, md, lg; the glyphs are in px at every text size.
.rating:not(.rating--readonly):not(.rating--disabled):not(.rating--many) > .rating__label + .rating__field > .rating__stars {
  margin-inline-start: calc((var(--_glyph) - 44px) / 2);
}
```

`--_glyph` stands on `.rating` (`24px`), `.rating--sm` (`20px`) and `.rating--lg` (`32px`).

| px from the label's edge (box of the glyph) | 4.1.0 | 4.2.0 |
|---|---|---|
| `md`, label above (360@32) / `lg`, label above (360@16) | 10 / 6 | 0 / 0 |
| `md`, label beside: from the label's end to the glyph | 18 | 8, the designed gap |
| target, pitch | 44 × 44, 44 | unchanged; starts 10 (`md`), 12 (`sm`), 6 (`lg`) px before the label |
| `lg`, value below | value 0, glyph 6 | both 0 |

The painted star starts 2.4 to 3.8 px inside its glyph box. The edge stays the box, not the paint: with 12.8 or 14.4 px of overhang the focus ring of the first star would be cut at a 16 px page gutter; with 10 and 12 px it ends 4 and 2 px inside the window. RTL the same, page +0 at 320 and 360 px.

**Left as they are, with the reason:**
- **More than five stars:** they share the row, so the first box has no fixed overhang (glyph 2.4 px after the label with `md` in 288 px, 6.4 px with `sm` in 328 px), and the sheet doesn't know their number.
- **Without a label:** there the rating often stands in a row beside another control, and an overhang of up to 12 px would lie on it.
- **Read-only, disabled, from 1024 px:** no 44 px box; the glyph starts 1 to 3 px after the edge.

- **Stories:** no new one; `form-rating--default`, `--large`, `--half-stars`, `--required`, `--signal-form`, `--with-help-and-error` and the first rating of `--in-a-narrow-column` change at 360 px (*AC-6 list*). **Demo:** none, its rating is read-only.
- **Tests:** the three values and the selector in `rating.narrow.spec.ts` (labelled only, not `--many`); browser at 360@16, 360@32 and RTL: glyph, label, value and help text within 0.5 px, target 44 × 44, first ring inside the window.

## AC-100 · No last line of one word (`empty-state` WP1b, `hero` WP2)

**Decision:** one principle for both components: **a centred text is balanced, a text that starts at the start edge is `pretty`.** No input.

| Sheet | Rule |
|---|---|
| `empty-state.component.scss` | `&__message { text-wrap: balance; }` · in `&--start`: `.empty-state__message { text-wrap: pretty; }` |
| `hero.component.scss` | `.hero__body { text-wrap: pretty; }` · in `.hero--align-center .hero__body`: `text-wrap: balance;` · in the existing `:where(form, fieldset, .lc-alert--with-icon)` rule: `text-wrap: initial;` (a field's help text starts at the start) |

`text-wrap` is inherited, so it reaches the app's own paragraphs in the hero's body, and a rule of the app on its paragraph wins.

| Text (last line, before → after) | 360 px | 1280 px |
|---|---|---|
| `empty-state--align-start` (en) | "soon as one is ordered." → same | "ordered." (55 px) → "is ordered." |
| `empty-state--no-results` | 2 lines → 2, balanced | "for." (21 px) → "to find what you are looking for." |
| `empty-state--no-projects` | "work." (35 px) → "start organizing your work." | one line |
| `hero--centered-with-media-de` | "Supportanfragen." → "Rechnungen und Supportanfragen." | the same change |
| `hero--centered-with-form-de` | "und grüne Innenhöfe." → "Dachgärten und …" | "Innenhöfe." → "Dachgärten und grüne Innenhöfe." |
| `hero--default` (starts at the start) | "week." (42 px) → "same week." | same |
| Demo, start page, closing hero | en "account." → "and you get an account." · de "bekommt einen Zugang." → "ihr bekommt …" | same |

- **Why not `pretty` for all:** at 360 px Chromium leaves "Supportanfragen." alone (127 of 305 px counts as long enough), and Firefox (the version of our runs) has no `pretty`; `balance` works in all three engines. **Why not `balance` for all:** a text at the start edge would become 210 px wide beside 150 px of empty room (`align-start`, 1280 px) and every hero in use would break elsewhere; `pretty` moves 3 of the 32 start-aligned hero stories measured.
- **Heights:** no text gets a line more or fewer, and no hero or empty state changes its height, in 41 measured stories at 360 and 1280 px and in the demo at 320, 360, 768 and 1280 px.
- **Known limit:** in Firefox a text at the start edge keeps today's break ("ordered." at 1280 px). No script for it.
- **Developer checks:** a sheet test per component (the declarations above, fails on 4.1.0); compare run for the stories of the *AC-6 list*; the closing hero of the demo at 360 px.
- **Demo:** the start page shows it, no change there.

## AC-101 · Summary band: amounts in RTL and at 200 %, figures in words (WP1)

**Decision:** (a) every shown value stands in a `<bdi>`; (b) at enlarged text the large value is bound to the band's width; (c) a figure takes an optional spoken text.

| Part | Rule |
|---|---|
| (a) `summary-band.component.html` | value: `<span class="lc-summary-band__value" …><bdi>{{ value() }}</bdi></span>` · figure: `<dd><bdi>{{ figure.value }}</bdi></dd>`. Label and note stay plain: they are sentences in the page's language |
| (b) `.scss`, last block of the sheet | `@include mix.enlarged-text { @container lc-summary-band (max-width: 639.98px) { … } }` with `--_fit: min(var(--lc-summary-band-value-font-size, 2.25rem), max(36px, (100cqi - 2.4 * var(--lc-card-padding)) / 5))` as `font-size` of `.lc-summary-band__value--lg` and as `--_value` of `.lc-summary-band__status--lg` (written out in both, `cqi` needs the place of use) |
| (c) type | `SummaryBandFigure.valueAriaLabel?: string` · JSDoc "Spoken text of the value (since 4.2): `€3,420` is read as "3,420 euros". The shown value is then hidden from assistive technology. `formatMoney()` returns both texts." |
| (c) template | with the text: `<dd><bdi aria-hidden="true">{{ figure.value }}</bdi><span class="lc-summary-band__spoken">{{ figure.valueAriaLabel }}</span></dd>`, else as in (a). An empty string counts as none |

| Measured (Chromium) | Before | After |
|---|---|---|
| "12.360 €" in RTL, 360 and 1280 px (the figures too) | "€ 12.360" | "12.360 €", still at the start edge (0 px); an amount without a strong letter resolves to `ltr`, a sentence in Arabic to `rtl` |
| 360 px, 24 px root | 54 px, 227 of 269 px | the same |
| 360 px, 32 px root | 72 px, "12.360 \| €" | 51 px, one line, 215 of 253 px |
| 320 px, 32 px root | 72 px, "12.36 \| 0 €": the number itself breaks | 43 px, one line, 182 of 213 px |
| 1280 px, 32 px root (`budget-de`) | 88 px, one line | the same |
| LTR at 100 %, `budget-de` and `status-beside-the-value` | | 0 px differ between a `<span>` and a `<bdi>` around the value |

- **Why a limit and not `nowrap`:** at 72 px the amount needs 306 px and the band has 253: `nowrap` would be cut by the box's `overflow: hidden`. A fifth of the room holds nine characters ("123.456 €" is 4.9 em). A longer amount still breaks, at its space first; the value is never smaller than its 36 px at 100 % text. `md` (a sentence) and the figures (36 px, 154 of 183 px) stay as they are.
- **No default change at 100 % text.** At 150 to 200 % text on a phone the large value is smaller than twice its size (51 and 43 px instead of 72), so that the number stays one number; it stays the largest text of the band.
- **Stories:** `data-display-summary-band--budget-rtl` (new: `dir="rtl"`, label and note in Arabic, value and figures "12.360 €", "34.200 €", "21.840 €"), `data-display-summary-band--spoken-figures` (new: two figures from `formatMoney()` with both texts). `--long-note-de` with `args=textSize:200%25` shows (b).
- **Developer checks:** spec: `bdi` in value and `dd`, `aria-hidden` and the spoken text only with `valueAriaLabel`, both fail on 4.1.0; AX tree of `--spoken-figures` reads "Budget 34,200 euros"; 320 and 360 px at 200 %: the value has one line; the status keeps its centre on the value (`--status-narrow-de` at 200 %).
- **Demo:** `/overview` (the band there): give the figures that are amounts their `spoken` text. No new coverage row.

## AC-110 · A popover or menu at the edge of a scrolling dialog (WP5)

**Decision:** **by default, without an input:** an open panel that a clipping or scrolling parent would cut is raised to the browser's top layer **where it is in the DOM** (`popover="manual"`), at the same place and size. A panel that nobody cuts stays `position: absolute` as in 4.1.0. Not the CDK overlay: the panel's inherited roles and hooks, `host.contains()` (click outside, focus back, dialog's focus trap) and the ARIA ids keep working only in place.

| Step (`popover` in `place()`, `menu` beside `keepInWindow()`, both after the render that opens the panel, before the first paint) | Rule |
|---|---|
| 1. Would it be cut? | New internal helper `internal/overlay/clipping-parent.ts`: `clippingParent(panel: HTMLElement, box: { left; top; right; bottom }): HTMLElement \| null` walks from `panel.parentElement` up to `<body>` (not `body` and `html`) and returns the first element whose `overflow-x` or `overflow-y` is not `visible` (`clip`, as `flushEnd` of AC-127 sets it, counts like `auto`) and whose padding box the panel passes by more than 1 px on that axis. It stops after an element that is `position: fixed` or `:popover-open`. `box` is the layout box without the entrance's scale |
| 2. Side | Popover: as today (flip against the window). Menu at its own trigger: only when raised, below ↔ above where the wanted side has no room in the window (8 px) and the other has; `maxHeight="room"` and side positions keep their own rule |
| 3. Raise | `TopLayerService.raise(panel)` (toasts stay above it, `data-lc-top-layer="off"` and a browser without `showPopover()` keep today's panel); class `…--raised` and `--_x`, `--_y`, `--_w` (the panel's width in place, so no line breaks elsewhere) as inline properties |
| 4. Follow | While raised, a `scroll` listener on `document` (capture, passive, one placement per frame) and the existing resize paths place it again from the trigger. A trigger that has left the visible part of the clipping parent closes the panel, the focus goes back with `preventScroll` |
| 5. Close | the function `raise()` returned, then as today |

```scss
// last rule of both sheets, for .popover__panel and .lc-menu__dropdown
&--raised[popover] {          // repeat the class: it must win over `--bottom.--align-start`
  position: fixed; inset: auto; margin: 0; transform: none; overflow: visible;
  color: var(--lc-ink); left: var(--_x); top: var(--_y); width: var(--_w);
  transition-property: none;  // see below
}
```

A panel above its trigger is held by `bottom: calc(100% - var(--_y-end))` instead of `top`, so it grows away from the trigger.

| Measured (dialog of `feedback-modal--panels-in-a-dialog-de`, body 190 px high, triggers in the last row) | In place | Raised |
|---|---|---|
| Popover, 1280 × 700 | box 438 to 504, body ends at 447: none of the four corners can be hit | the same box, 4 of 4 corners |
| Menu, 360 × 640 | 353 to 499, body ends at 413: 2 of 4 corners | the same box, 4 of 4 |
| Scroll height of the body with the menu open, 360 px | 374 px (296 closed) | 296 px |
| Focus while raising · Escape | | stays · closes the panel only, the dialog stays, the focus is on the trigger |
| Chromium, LTR and RTL, 360 and 1280 px · WebKit, Firefox at 360 px | | same boxes (0 px) |
| Look on a plain page, light, dark, forced colours (popover, menu, capped menu) | | same box, colours within 4 of 255 (raster of the layer) |

- **Trap found:** the foundation's `transition-duration: 0.01ms !important` with reduced motion keeps `left` and `top` at their old values for one frame (popover at 648 instead of 353 px). `transition-property: none` cures it; without it `getBoundingClientRect()` after the raise is wrong too.
- **No default change** without a cutting parent; closed panels render nothing new. Swept with the open panel (up to three triggers per story): 73 stories with an in-place popover or menu (menu, popover, split button, header, sidenav, app shell, table, card) at 360 and 1280 px: none is cut today, so none changes.
- **Stories:** `feedback-modal--panels-at-the-last-row-de` (new: a dialog of 420 px with a scrolling body, "Zufahrt" (popover) and "Vorlage" (menu) in the last row); `feedback-popover--in-a-scrolling-list` (new: a card with `[flushEnd]` and a list of 200 px height, one popover per row).
- **Docs:** JSDoc of both components, "Since 4.2 a panel that a scrolling parent would cut opens above it."; the menu's advice to use `[anchor]` in a scrolling table stays for one shared menu per table.
- **Developer checks:** specs with a stubbed `getBoundingClientRect` (cut → `popover` attribute and class, not cut → neither; a second opening starts fresh; `off` → neither), both failing on 4.1.0; browser: the table above at 320, 360 and 1280 px, scroll while open, keyboard only (Enter, Tab into the panel, Escape), a dialog over a dialog, a toast above the raised panel.
- **Demo:** the filter popover of `/costs` is the ordinary case; nothing to add.

## AC-112 · Toast with an action on a phone (WP5 `toast`)

**Decision:** the action goes **under the message, at the end of the line, together with the ×**, wherever the message would keep less than 7rem beside them, at every text size: the look 4.1 already has from 125 % text. No input. A toast without an action keeps its rules.

```scss
// After `.lc-toast__close`, before the enlarged block (which stays: it holds for toasts without an action).
.lc-toast__container:has(> .lc-toast__action) {
  flex-wrap: wrap;
  justify-content: flex-end;

  > .lc-toast__message { flex-basis: min(7rem, 100% - 36px - var(--lc-space-3)); }   // 36 px: the icon's box
}
.lc-toast__action { max-width: 100%; overflow-wrap: anywhere; hyphens: auto; }
// Action and × wrap as one unit (as action and chevron in `lc-card`): the action keeps the room of the ×.
.lc-toast__action:has(+ .lc-toast__close) {
  max-width: calc(100% - var(--lc-space-3) - 20px);
  margin-inline-end: calc(var(--lc-space-3) + 20px);
}
.lc-toast__action + .lc-toast__close { margin-inline-start: calc((20px - var(--lc-touch)) / 2 - var(--lc-space-3) - 20px); }
```

Without the unit the × stands alone on a second line and the action stays beside the text (tried: 360 px, "Rückgängig").

| `with-action`: message width · toast height | 4.1.0 | New |
|---|---|---|
| "Rückgängig", 320 px | 70.5 px, 6 lines · 150 px | 210 px, 2 lines · 107 px |
| "Rückgängig", 360 px (LTR = RTL) | 110.5 px, 3 lines · 87 px | 250 px, 2 lines · 107 px |
| "Rückgängig", 1280 px | 182.5 px, beside · 66 px | unchanged |
| "Undo", 320 · 360 · 1280 px | 114 · 154 · 226 px, beside · 60 px | unchanged |
| 125 % text at 360 px, "Undo" · "Rückgängig" | 118 px · 100 px with the × alone below, 82.5 · 170 px | 232 px both, 117.3 · 133.8 px |
| 200 % text at 320, 360, 1280 px (`action-large-text-de`) | 170 · 210 · 282 px | unchanged |

- Chromium, WebKit and Firefox: same values (at most 0.1 px apart). Action and × keep 44 × 44 px boxes and the order message, action, ×. Toasts without an action: 0 px changed at 320, 360 px and 320@32 (nine toasts of three stories).
- **Default change:** `feedback-toast--with-action` at 360 px (second toast). No other baseline.
- **Story:** the argument `action` of `with-action` says "Since 4.2 the action goes below the message where the message would keep less than 7rem." No new story. **Demo:** `/projects`, archiving a project: at 360 px "Undo" stays beside the message, "Rückgängig" goes below it. Nothing to add.
- **Developer checks:** a spec on the compiled sheet (rule without the enlarged query; the unit's three lines), failing on 4.1.0; browser: the table; CC-7 of 092 at 125, 150 and 200 %; a toast in the outlet above a dialog.

## AC-111 · Card head: a 44 px control, and the toggle above a wrapped action (WP5 `card`)

**Decision, distance:** the default stays; a new hook `--lc-card-header-gap` (default `6px`, `headerSize="sm"` `4px`) lets a card with a **framed** control in its head move the body down. **Decision, toggle:** its layer starts up to 12 px higher, in the card's own padding, when the head has an action.

| Control beside the title, distance to the body | 4.1.0 | With `--lc-card-header-gap: 12px` |
|---|---|---|
| 32 px (from 1024 px) | 7.4 px | 13.4 px |
| 44 px (768 px, `search-in-head-de`, plain) | 1.4 px | 7.4 px |
| 44 px, collapsible | 9.5 px | 15.5 px |
| Wrapped below the title, 360 px | 13.4 px | 19.4 px |

Why no new default: (1) CSS can't tell a control beside the title from one that wrapped below it, so 6 px more by default would break the 13.4 px of AC-15 of 092 (19.4 px). (2) A taller box for the action moves the title down (44 px control: +5.6 px) against the titles of the cards beside it, which 4.0 rules out. (3) Swept at 360 px: 0 of 273 `components-*` stories have a control closer than 7 px to the body; on the demo's pages three heads have one (`/costs`, `/overview`, `/reports`), all without a frame (text button, info icon), whose visible glyph ends 13 px or more above the body.

```scss
.card__header { margin-bottom: var(--lc-card-header-gap, 6px); }
.card-header-sm .card__header { margin-bottom: var(--lc-card-header-gap, 4px); }

// The two rules below 1024 px hold with a coarse pointer too.
@media (max-width: 1023.98px), (pointer: coarse) {
  .card__toggle::after { inset-block: min(0px, calc((100% - 44px) / 2)); }        // as today

  // An action that wrapped below covers the lower part of the layer: it starts higher, inside the card's padding.
  .card-collapsible .card__header:has(> .card__header-action:not(:empty)) .card__toggle::after {
    inset-block-start: min(max(-12px, -1 * var(--_lc-surface-in, 0px)), calc((100% - 44px) / 2));
  }
}
```

| Toggle to touch (hit test) | 4.1.0 | New |
|---|---|---|
| Above the wrapped action, 360 and 320 px (`header-action-wrap`, `search-in-head-de`) | 32.5 px | 44.5 px |
| The same with `headerSize="sm"` | 38.5 px | 44.5 px |
| Beside the action, 1280 px with touch | 43.5 px | 55.5 px |
| Heads without an action | 44.5 px or more | unchanged |

- In a card with `padding="xs"` the layer has 8 px of padding: 40.5 px (2.5.8 asks for 24). With `padding="none"` it ends at the card's edge, as today. Nothing visible changes: 0 px and no default change in any story; the focus ring stays on the head.
- **JSDoc** of the component, hooks: "`--lc-card-header-gap` (since 4.2; default `6px`, `4px` with `headerSize=\"sm\"`): the distance below the head. `12px` for a head with a framed control, such as a select, that is 44 px high on a phone."
- **Story:** `components-card--header-gap-hook-de` (two cards side by side from 600 px, "Einsatzplan" with a `secondary` button beside a short title and a list below: default and 12 px). **Demo:** none, no framed control stands in a head there.
- **Developer checks:** the closed head and the head without body still win (`margin-bottom: 0`); spec on both hook defaults and on the layer's rule; hit test of the table with touch emulation; `header-action-wrap-chevron` and `focus-clickable-card-after-close` hash-equal.

## AC-114 · An alert with an icon in a centred parent (WP5 `alert`)

**Decision:** an alert **with its icon** starts its text at the start edge, wherever it stands; a rule of zero weight, so a class of the app on the alert wins. An alert without an icon still follows its parent.

```scss
// The icon stands at the start, and so does the text beside it (since 4.2), also in a centred parent.
:where(.lc-alert--with-icon) { text-align: start; }
```

| In a parent with `text-align: center`: title's x · text's x | 4.1.0 | New |
|---|---|---|
| `success`, 360 px (the icon's box ends at x 70) | 135.6 · 84.7 px | 82 · 82 px |
| `success`, 1280 px | 595.6 · 441.5 px (526 px right of the icon) | 82 · 82 px |
| The same in RTL, 360 px · 1280 px (right edge) | 224.4 · 684.4 px | 278 · 1198 px |
| `dismissible`, 1280 px | 594.6 · 355.5 px | 82 · 82 px |
| Without an icon (`without-icon`, `stacked-actions`) | centred | unchanged |

- No box moves (heights 78, 99 and 120 px as before). The hero's rule (`form, fieldset, .lc-alert--with-icon`) and the state page of the app shell give the same result as today; the hero keeps its rule, which also holds for forms.
- **Default change:** only an alert with an icon in a centred parent of an app. No story of the kit has one outside the hero (swept: 26 alert stories, 44 of the hero, 4 state pages; 0 with an icon and centred text), so no baseline changes.
- **JSDoc** of `showIcon`: "With the icon, title and text begin beside it, also in a centred parent (since 4.2)."
- **Story:** `feedback-alert--in-a-centred-parent-de` (a centred column "Anfrage gesendet": an alert with an icon, one without, 360 and 1280 px). **Demo:** none, the closing hero of `/` shows the same picture already.
- **Developer checks:** a spec that the sheet has the zero-weight rule (failing on 4.1.0); browser: the table, and `layout-hero--centered-with-form-de` hash-equal.

## AC-132 · A quiet icon for a small empty state (WP1b `empty-state`)

**Decision:** opt-in input `iconVariant`, as in `lc-stat-trend`; the default keeps the 48 px tile at every size.

| API | |
|---|---|
| Type | `export type EmptyStateIconVariant = 'tile' \| 'plain';` (exported from the entry `empty-state`, JSDoc "Look of `lc-empty-state`'s icon (since 4.2).") |
| Input | `iconVariant = input<EmptyStateIconVariant>('tile')` |
| JSDoc | "Look of `icon` (since 4.2): `'tile'` on a 48 px tile; `'plain'` the glyph alone, 24 px or with `size=\"sm\"` 20 px, 8 px from the text, for a narrow card beside a figure. It grows with the text; `iconTone` colours it in both. @default 'tile'" |
| Class | `empty-state--icon-plain`, only with `'plain'` |

```scss
// `.empty-state__icon` and `--start` read the two private values with today's numbers as fallback:
&__icon { width: var(--_es-icon, 48px); height: var(--_es-icon, 48px); }
&--start:has(> .empty-state__icon) { --_es-room: calc(var(--_es-icon, 48px) + var(--_es-gap, var(--lc-gap))); min-block-size: var(--_es-icon, 48px); }

&--icon-plain {
  --_es-icon: 1.5rem;
  --_es-gap: var(--lc-space-2);
  &.empty-state--sm { --_es-icon: 1.25rem; }
  .empty-state__icon { border-radius: 0; background: none; }
  .empty-state__icon > lc-icon { --lc-icon-size: var(--_es-icon); }        // the hook doesn't inherit: on the icon itself
  &:not(.empty-state--message-md) > .empty-state__icon { margin-block-end: calc(var(--_es-gap) - 1.25rem); }
}
```

`.empty-state__icon--primary` sets only the colour in the plain form (`background: none` must win).

| Card of 160 px, window of 360 px, `size="sm"` | Tile (default) | `plain` |
|---|---|---|
| Icon beside a message of two lines (42 px) | 48 px | 20 px |
| Icon to text, centred · `align="start"` | 20 · 14 px | 8 · 8 px |
| Height without a title, centred · start | 126 · 104 px | 86 · 70 px |
| Height with a title, centred · start | 168.5 · 130.5 px | 128.5 · 96.5 px |
| 200 % text: icon beside a message of four lines (168 px) | 48 px | 40 px |

- **Must hold:** without the input 0 px changed at every size (the fallbacks are today's values); `md`, `lg` and the state page too. Checked light, dark and at 200 % text.
- **Story:** `feedback-empty-state--small-in-a-narrow-card-de` ("Noch keine Messwerte" and "Keine Termine" in cards of 160 px beside a figure, `tile` and `plain`, centred and `align="start"`), argTypes entry for `iconVariant`. **Demo:** none, no empty state there stands in a narrow card; the tile stays right for a table and a page.
- **Developer checks:** spec for the class and the default, spec on the sheet's fallbacks; hash compare of all 12 empty-state stories; the table above.


## AC-134 `lc-assignment`: one action column for all groups (WP1)

**Decision:** from 36rem all groups share one grid (subgrid), so the widest action of any group sets one column. Below 36rem there is no action column: the action stands at the end of the label's line and every field has the full width. Only assignments with an `lcAssignmentAction` template are touched, by a new class; the 4.0 look stays (no colour, size or distance inside a row changes from 36rem on). No script measures anything, so the prerendered page is right before JavaScript runs.

Template: `.lc-assignment__groups` gets `[class.lc-assignment__groups--action]="action()"`. The order in the DOM stays label, field, action, so drag, Tab and screen reader are as before. The two old column rules of `.lc-assignment__slots--action` (`… auto`, one outside and one inside `width >= 36rem`) go.

```scss
@container lc-assignment (width >= 36rem) {
  .lc-assignment__groups--action {
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr) auto;
    > .lc-assignment__group { display: grid; grid-column: 1 / -1; grid-template: auto 1fr / subgrid; }
    .lc-assignment__title--group { grid-column: 1 / -1; }
    .lc-assignment__slots { grid-area: 2 / 1 / auto / -1; grid-template-columns: subgrid; }
  }
}
@container lc-assignment (width >= 60rem) {
  .lc-assignment__groups--split.lc-assignment__groups--action {
    grid-template-columns: repeat(2, minmax(0, 1fr) minmax(0, 2fr) auto);
    > .lc-assignment__group { grid-column: auto / span 3; }
    > .lc-assignment__group:nth-child(even) { margin-inline-start: -1px; } // the line takes no width from the labels
  }
}
@container lc-assignment (width < 36rem) {
  .lc-assignment__slots--action {
    > .lc-assignment__slot { display: flex; flex-wrap: wrap; align-items: flex-start; }
    .lc-assignment__slot-text { flex: 1 1 min(7rem, 100%); }
    .lc-assignment__slot:has(> .lc-assignment__action:not(:empty)) > .lc-assignment__slot-text { margin-block-start: 2px; }
    .lc-assignment__drop { order: 2; flex: 1 0 100%; }
    .lc-assignment__action { order: 1; max-inline-size: 100%; margin-inline-start: auto;
      margin-block: calc(0.625rem + 2px - var(--_field) / 2) -6px; } // its centre on the first line of the label
    .lc-assignment__action:empty { display: none; }
  }
}
```

| Measured by injection, action (44 px, from 1024 px 32 px) in the first of two groups | Before: fields of group 1 / 2 | After |
|---|---|---|
| 360 px | 250 / 294 px | 302 / 302 px, action in the label's line (centres 0 px apart), 0 to 10 px above the field |
| 320 px | 210 / 254 px | 262 / 262 px |
| 320 px at 200 % | not comparable (170 / 214 px with the action in the second group) | 230 / 230 px; the action has its own line below the label |
| 1024 px, component 880 px wide (stacked) | 298.7 to 830 / 309.3 to 862 | 298.7 to 830 in both |
| 1024 px (side by side) | 276 / 296.7 px | 286.7 / 286.7 px; the middle line moves 512 → 528 px |
| 1280 px (side by side) | 361.3 / 382 px | 372 / 372 px; the middle line moves 640 → 656 px |
| text button „Regel bearbeiten“ (149 px): 360 px · 1024 px | 145 / 294 · 198 / 297 px | 302 / 302 · 248 / 248 px |

- **Side by side "the same x" means the same width and the same place inside the half** (both halves share the `fr`); the line between the halves moves by half the width of the action column. The half without an action keeps the 16 px column gap at its end, as today.
- **Action in every group:** stacked 0 px changed (880 px). Side by side the fields differ by at most 0.7 px (275.3 → 276 px) and the line by 1 px, no row is higher. Without the `-1px` a description at 1024 px got a third line (258 → 274 px). A strict hash comparison fails there for a group with an action in both halves; no story of 4.1.0 shows that. No action at all: the class is missing, hash-equal.
- **RTL, WebKit, Firefox:** same widths mirrored; the engines differ by less than 1 px (nested subgrid works in all three).
- **Tab order below 36rem:** label, field, action, as today, although the action now stands above the field. It belongs to the same row, and changing the DOM order would change it at every width.
- **Together with AC-117** (`align-content: start` on `.lc-assignment__slots`, same package): the rule stays on the slots grid; the row `1fr` above fills the group.
- **JSDoc** of the `lcAssignmentAction` directive, one more sentence: "All groups keep one column for the action; where the component is narrower than 36rem it stands in the line of the slot's label."
- **Default change:** `form-assignment--trailing-action` at 360 px (fields 250 → 302 px, component 810 → 820 px high). At 1280 px hash-equal.
- **Stories:** new `form-assignment--action-in-one-group-de` (two groups, "Pflichtangaben" with an icon-only menu button per slot, "Weitere Angaben" without; German labels from the sample company's import). **Demo:** none; the assignment on `/import` has no action and needs none (its coverage row stays).
- **Test:** unit: the class only with a template, DOM order label, field, action. In the browser: the table above at 360, 320, 360 at 200 %, 1024 and 1280 px, LTR and RTL; one single slot with an action; `sizes`, `many-items` and `dragging` as before; `:empty` holds for a template whose `@if` renders nothing.

## AC-6 list

Default changes of this share, for the block *AC-6* of `spec.md`. Every other story is hash-equal to `tmp/story-shots/093/baseline` (360 and 1280 px, light and dark), except where another row of the spec names it. New stories are not in the table.

| AC | Cause | What changes | Stories of 4.1.0 that show it |
|---|---|---|---|
| AC-113 | a `secondary` button on a hovered or current row stands on the plain surface | its ground and its label's contrast; no size | none at rest; with the mouse on the row `data-display-table--row-action-loading`, `--current-row-de` |
| AC-96 | below a calendar width of about 304 px (window 336 px) at 100 % the day title breaks between words, not inside the year | line break only, same height (147.5 px) | none at 360 and 1280 px; `data-display-calendar--day-view` at 320 px |
| AC-98 | value links in `rows` are 44 px high with `pointer: coarse` | row with a link 38 → 44 px (`md`), 27 → 44 px (`sm`) | only with touch emulation: `components-description-list--link-and-primary-values`, `--external-links` |
| AC-98 | RTL: the "+n" of an avatar group lies over the last face | the "+n" moves 6 px | only with `dir="rtl"` |
| AC-99 | below 1024 px the stars start on the text's edge | the row of stars moves to the start: `sm` 12, `md` 10, `lg` 6 px | 360 px: `form-rating--default`, `--large`, `--half-stars`, `--required`, `--signal-form`, `--with-help-and-error`, first rating of `--in-a-narrow-column` |
| AC-100 | `text-wrap: balance` for centred, `pretty` for start-edge text of the empty state | line breaks only | `feedback-empty-state--no-results`, `--no-notifications`, `--error-state`, `--in-card` 360 and 1280 px; `--no-projects`, `--primary-tone`, `--page-not-found` 360 px; `--align-start`, `--state-page`, `--state-page-large-text` 1280 px |
| AC-100 | the same in the hero | line breaks only | `layout-hero--centered`, `--centered-with-media-de`, `--centered-with-form-de`, `--media-overlap-centered` 360 and 1280 px; `--default`, `--with-label` 360 px; `--title-highlight-de` 1280 px; every other story and demo page with a hero or an empty state in it: line breaks only, listed by the developer from the compare run |
| AC-112 | an action that leaves the message less than 7rem goes below it, together with the × | second toast 87 → 107 px high, message 110.5 → 250 px wide | `feedback-toast--with-action` 360 px |
| AC-134 | below 36rem the action of a slot stands in the label's line, the field has the full width | fields 250 → 302 px, component 810 → 820 px high | `form-assignment--trailing-action` 360 px |
| AC-134 | an action in some groups only: the fields of all groups are equally wide; side by side the line between the halves moves by half the action column | 1024 px: 276 / 296.7 → 286.7 / 286.7 px | none |
| AC-127, AC-95, AC-97, AC-101, AC-110, AC-111, AC-114, AC-132 | – | nothing at 100 % text (AC-111: the toggle's invisible hit layer reaches up to 12 px higher in a head with an action; AC-114: only an alert with an icon in a centred parent of an app) | none |

## Open after this share

- `lc-assignment`: from 36rem the action stands at the start of its row (`align-self: start`), the field in the middle. In a row whose description takes three lines the action stands 14 px above the field (1024 px, side by side), as in 4.1.0. Part of the 4.0 look, not changed here (nit).
- `text-wrap: pretty` is missing in Firefox: a start-edge text there may end with one word (AC-100, known limit).
