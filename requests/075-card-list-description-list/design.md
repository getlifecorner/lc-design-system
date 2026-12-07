# Design 075: lc-card focusTitle, lc-list chevron for template rows, lc-description-list badge icon

- **Status:** ready
- **Spec:** [spec.md](spec.md) — AC-1 … AC-12 · target 3.54.0 (minor) · measured on main `eae8e4d` (3.53.0)
- **Prototypes:** `tmp/story-shots/075/design/` (list chevron, dl badge icon, card ring, receipt row). **Baselines:** `tmp/story-shots/075/baseline/`
- **Change note (review r1, 2026-12-07):** D-4's mechanism was wrong. Angular 22 renders one comment anchor **per `@if` branch**, so a third branch adds an anchor to every row and breaks AC-7. The chevron is now drawn by a kit-internal structural directive on the same `lc-icon` element (build.md DV-1, agreed). Element, classes, place and CSS are unchanged. D-4, §2 and the risks below are updated.
- **Change note (review r1, owner decision 2026-12-07 14:54):** D-7 is added. It fixes F-1, the 6 px indent of a badge that wraps onto its own line, which has existed since 3.36.
- **Change note (review r2):** §9 F-1 also names the icon-row pin `icon.spec` l.207 that D-7 changes (build.md DV-2, agreed).

## 1. Approach

Three extensions, each copying a pattern the kit already ships:

| # | Decision | Pattern and reason |
|---|---|---|
| D-1 | `CardComponent.focusTitle()` gives the rendered heading `tabindex="-1"` and focuses **the heading**, not the link, heading button or toggle inside it. | `lc-next-step-card.focusTitle()` (3.33). Nothing is activated, and Tab from the heading reaches the control inside it next. Each of the 15 heading branches gets `#titleEl`, read by `viewChild`. Template refs don't render, so the DOM stays as it is (AC-9). Don't use `querySelector('.card__title')`: on a card without a title it would find a nested card's title in the body. |
| D-2 | A `clickable` card whose button is the card (`clickTarget="card"`, `role="button"`) focuses **the card element itself**. The heading gets no tabindex. | The JSDoc of `clickTarget` already says the heading "is lost inside `role="button"`". A focusable heading inside the button would be a nested focusable (axe `nested-interactive`). The card is already the tab stop and has its ring (`.card-clickable`). The Tab order doesn't change (AC-2). Ref `#cardEl` goes on the root div. With no `title`, nothing happens in every mode (spec "no title: nothing"). |
| D-3 | Ring: `.card__title:focus-visible` gets a 2 px `--color-primary-500` outline, offset 2 px, `--border-radius-sm` (10 px), and `Highlight` in forced colours. | The ring of the next-step card's title. It is an outline, so nothing shifts. It is only `:focus-visible`, so it never shows on a heading that nobody focused. |
| D-4 | The template-row chevron is the **same element** as the plain row's (`<lc-icon name="chevron-right" class="lc-list__chevron" size="sm" [decorative]="true" />`). ~~It sits in a new first branch of the one `@if` chain~~ (r1: it is the host template of a kit-internal structural directive `*lcListRowTemplate` that replaces the template branch's `ngTemplateOutlet`, renders the consumer's template and then, with `chevron`, the `lc-icon`). `.lc-list__chevron` gains `margin-inline-start: auto`. | Moving the `@if` out of the `@else` would add a comment anchor to every template row, also without `showChevron`, and AC-7 forbids that. ~~A chain branch shares the chain's single anchor~~ (r1: wrong, each branch has its own anchor). The directive holds one anchor, as the outlet did, so the default DOM stays byte-identical. The auto margin keeps the chevron at the plain row's end when a template does not fill the row (List B, §8). In plain rows `.lc-list__content` is `flex: 1`, so the margin computes to **0 px**. With the rule injected, the 5 chevron stories (*Chevron Rows*, *German Labels*, *Jump Marks*, *Busy Rows*, *Tooltips And Reasons*) were 20 / 20 identical to the baseline, with 0 non-zero margins (`design/proto-automargin`). |
| D-5 | `DescriptionListItem.badgeIcon` is bound as `[icon]="item.badgeIcon"` on **both** `lc-badge` sites: the icon-row branch (l.49) and the badge branch (l.80). | `lc-badge.icon` (3.44) draws the icon unchanged: 1em, `--lc-badge-gap` 0.4em, label ink. The tone and lines branches never render a badge (`badge` wins over the tone, and `values` replaces the value). |
| D-6 | A badge with an icon gets the class `lc-dl__badge--icon` → `vertical-align: top`. | **Measured (prototype):** with an icon first, `lc-badge`'s baseline is the bottom of the icon's box (synthesized), which is 2 px below the word's baseline, so the badge rises 2 px in the line. The md row then grows 38.5 → 39.5, the sm row 27 → 29, and the word rises about 2 px above the value text ("1 [Freigegeben]"). The badge's existing `margin-block` makes its margin box exactly 1lh. Aligned to the top of the line, it fills the line: rows are 38 (md) and 27 (sm), and the word sits on the value's baseline (±0.5 px). This holds in every font. Badges without an icon keep their baseline alignment, so their hashes don't change. |
| D-7 (r1, F-1) | The 6 px between a value and its badge becomes a **collapsible space**. Each badge site gets an empty `<span class="lc-dl__badge-space"></span>` as the last node inside its existing `@if (badgeShowsValue(item)) { … }` block, which adds no new anchor. The rule is `.lc-dl__badge-space::before { content: ' '; font-size: 0; word-spacing: var(--spacing-1-5); }`, and the `margin-inline-start` of `.lc-dl__badge--after-value` is removed. The class itself stays on the host. | A margin travels with the badge to its new line. A space hangs at the end of the value's line instead, so a wrapped badge starts flush: stacked in LTR, and rows in RTL (rows use `text-align: right`, which is the start side in RTL). The space is 0 px wide plus 6 px of word spacing, so it gives exactly 6 px in every font and size. Measured on the prototype: 80/80 baseline hashes are identical, the same-line gap is 6, and the wrapped offset goes from 6 to 0 in LTR and RTL. It sits outside the value, so a link's ring and hover underline don't grow. It is empty, so `textContent` keeps its single spaces (`single-space` spec). Generated whitespace doesn't change any accessible name. |

Pins that change on purpose (both use `showChevron: true`, so they are outside AC-9's default path): `list.chevron.spec.ts` l.110 (*"an lcListItem template draws its own row: no chevron added"*) is reversed by AC-4. The l.132 style regex gains `margin-inline-start: auto;` (D-4), and the `lc-list__chevron` count stays 2. Every other existing assertion stays as it is.

## 2. Public API

| Kind | Name | Type | Default | Description (JSDoc) |
|---|---|---|---|---|
| method | `CardComponent.focusTitle()` | `(): void` | — | Moves focus to the card's title (3.54, finance-intelligence designsprache-2 row 1), e.g. after an action replaced the card's content, so focus doesn't fall back to the page (WCAG 2.4.3). It gives the title's heading `tabindex="-1"` first, so the heading stays out of the Tab order and a screen reader reads it with its level. A link, heading-button or toggle title keeps its control: the heading gets focus, nothing is activated, and Tab reaches the control next. A `clickable` card that is itself the button (`clickTarget="card"`) is focused itself. Call it after the new content has rendered, e.g. `afterNextRender(() => this.card().focusTitle(), { injector })` with `card = viewChild.required(CardComponent)`. Does nothing without a `title`. |
| input (JSDoc only) | `ListComponent.showChevron` | `boolean` | `false` | Ends every row that opens something, a `clickable` row or an `href` row, with the kit's `chevron-right` (20 px, `--color-text-tertiary`). The chevron sits at the row's end, after its badge, metadata and action, or after the content of an `lcListItem` template (3.54). It is centred on the row, at the row's end padding (`sm` 12, `md` 16, `lg` 20 px). Decorative: hidden from screen readers. Plain rows get none. A template that draws its own chevron must drop it when it sets `showChevron`, or the row shows two. Row height, target size, focus ring, badge and `actionClick` don't change. `@default false` |
| item field | `DescriptionListItem.badgeIcon?` | `string` | `undefined` | Kit icon name (`lc-icon`'s `name`), drawn before the `badge`'s word as `lc-badge`'s `icon` (3.54, finance-intelligence designsprache-2 row 3): 1em square in the badge's ink, with `--lc-badge-gap` (0.4em) before the word, in every layout and size. Decorative, so the word must name the state (read „Herkunft, Freigegeben“). Ignored without `badge`. Register it as for any `lc-icon`. `@default undefined` |
| internal | `protected hasChevron(item)` (r1, was `chevronTemplate(item)`) | `boolean` | — | `showChevron() && (clickable() \|\| !!item.href)`, the plain rows' condition, also bound to the directive's `chevron`. |
| internal | `ListRowTemplateDirective` `[lcListRowTemplate]` (r1) | — | — | Not exported. Inputs: the template, `item` and `chevron` (`@default false`). |
| internal | class `lc-dl__badge--icon` | — | — | Bound as `[class.lc-dl__badge--icon]="!!item.badgeIcon"` on both `lc-badge` sites. |

No new CSS hook, type or output. The class overviews (card, list, dl JSDoc) each get a 3.54 line.

**The default rendering stays unchanged:** refs (`#titleEl`, `#cardEl`) don't render. The `rowContent` chain keeps one anchor, and without `showChevron` (or on a plain template row) the template branch renders the same nodes as 3.53.0. In the 3.53.0 Storybook a *Link Rows* row is `LC-AVATAR SPAN SPAN` + 4 comments. `[icon]="undefined"` and a false class binding add nothing (no `ng-reflect` since Angular 20). The new rules only match the new state (`:focus-visible` on a heading that has a tabindex, `.lc-dl__badge--icon`), or compute 0 px (the auto margin).

## 3. Anatomy and layout

### 360 px (story canvas 328, padding 16)

```
A  Card, outlined md (x 16, w 328; padding 16 + border 1 → title x 33, column 278)
   ┌──────────────────────────────────────────┐
   │ ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓       │  ring = h2 box + 4 (offset 2 + line 2), r 10,
   │ ┃ Monatsstand Oktober 2026         ┃       │  x 29 … 315, primary-500; a 2-line title is
   │ ┃ freigegeben                      ┃       │  ringed at its full column width (h2 46.8)
   │ ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛       │  h2 18/600, lh 1.3
   │ Fassung 1 · schreibgeschützt               │  13 px, text-tertiary (as before)
   │──────────────────────────────────────────│  divider
   │ Änderungen brauchen eine neue Fassung.     │
   │ [ Neue Fassung anlegen ]                   │  [card-footer], lc-button outline
   └──────────────────────────────────────────┘

B  List row, template + chevron, md (padding 12/16, gap 12)
   ┌16┬──────────────────────────────┬12┬────────────┬12┬────┬16┐
   │  │ ● offen                      │  │ 12.400,00 €│  │ >  │  │  chevron 20 × 20, centred (±0.5),
   │  │ Rechenzentrumsbetrieb        │  │ (nowrap)   │  │    │  │  right edge = row − 16 (sm −12, lg −20),
   │  │ template column, flex 1      │  │            │  │    │  │  margin-inline-start auto (0 here)
   └──┴──────────────────────────────┴──┴────────────┴──┴────┴──┘

C  DL row, rows md, list 262 (receipt in a 312 card)
   Herkunft ········  Monatsstand: Oktober   dd 171.6, end-aligned, value 2 lines,
                          2026 · Fassung 1   row 80 (80.5 without icon)
                      [⊛ Freigegeben]        badge 120.2 × 24 (100.6), icon 14, gap 5.6,
                                             word 14/500, ends at the dd end
```

### From 1024 px (1280 identical; story wrappers max 480 px)

```
Card: one-line title, column 430 (446 − gap 16 to the empty header action), ring hugs it.
List: template rows on one line; the chevron stays 16 px from the row end (sm 12), centred; a template
      that does not grow (List B) leaves free space before the chevron (margin-inline-start > 0).
DL:   value and badge on one line where they fit; badge sm 24 high (xs 20 in an sm list).
```

| Element | Spacing / size | Type | Token |
|---|---|---|---|
| Card title ring | outline 2 px, offset 2 px, radius 10 px | — | `--color-primary-500`, `--border-radius-sm` |
| Card title | unchanged: x = padding + border (17 in md) | 18/600, lh 1.3 | `--lc-card-title-size` |
| Template chevron | 20 × 20, `margin-inline-start: auto`, row gap 8/12/16, end padding 12/16/20 (sm/md/lg; card variant 16) | — | `--color-text-tertiary` |
| DL badge icon, md list | badge `sm`: 24 high, padding 4/8, icon 14 × 14, gap 5.6, +19.6 px wide | 14/500 | `--lc-badge-gap` (0.4em) |
| DL badge icon, sm list | badge `xs`: 20 high, padding 2/6, icon 12 × 12, gap 4.8, +16.8 px wide | 12/500 | same |
| DL row with an icon badge | md 38 (no icon 38.5), sm 27 (27), stacked md 62 (62.5) | — | `vertical-align: top` |

## 4. States

| Part | State | Behaviour |
|---|---|---|
| Card title | default / never called | No tabindex, no ring, DOM as in 3.53.0. |
| | focused after a keyboard action | The ring from D-3 shows, and the heading is read with its level. The card's role and name (`article`, `ariaLabel`) don't change. |
| | focused after a pointer action | No ring: the browser's `:focus-visible` heuristic, as in the next-step card. |
| | link / heading-button / collapsible title | The ring sits on the heading. The card ring (link focused) or head ring (toggle focused) appears only after the next Tab. The two rings never show together. |
| | `role="button"` card | The card is focused and its own ring shows (2 px, offset 2). |
| | long German title, `truncateTitle`, collapsed | The ring wraps the heading box: a wrapped title at its full column width, a truncated one at the cut box. A collapsed card is focused like an open one. |
| | hover / active / disabled / loading / empty / error | Not applicable to a heading. With no `title` the call is a no-op. |
| Template chevron | hover, active, focus-visible, selected | Row rules as before. The chevron keeps its colour, as in plain rows. |
| | disabled (incl. a disabled `href` row → a plain row with a chevron) | Dims with the row (0.5), as in plain rows. |
| | `showChevron` false, or a template row that is neither `clickable` nor `href` | No chevron, and the nodes are as in 3.53.0. |
| | long German content | The template wraps beside the chevron, which stays 20 px wide (prototype: row 210 high at 360, offset 16). |
| | template that already draws a chevron | Shows two. This is documented in the JSDoc, the changelog and the Migration line. It is not guarded. |
| | RTL | The chevron is mirrored (`:dir(rtl)`), and the auto margin pushes it to the left end. |
| DL badge icon | default, clickable hover/focus | The row button overlay is unchanged. The icon is inside the badge and decorative. |
| | narrow (sm list at 360) | A badge that no longer fits beside its value moves below it, as any wider badge does ("Teilweise", sm, 27 → 45). No overflow: dd `scrollWidth = clientWidth`, page 0. |
| | `badgeIcon` without `badge` | Ignored: no `lc-badge`, no `lc-icon`, and the dd is as in 3.53.0. |
| DL badge after a value (D-7) | on the value's line / wrapped onto its own line | The gap is 6 px, as before. A wrapped badge starts flush (offset 0, was 6). In LTR this shows in stacked; in RTL it shows in rows. Rows that are end-aligned are unchanged. |
| | unregistered icon name | Follows `lc-icon`'s rule (the app's `unregistered` mode), as in a standalone badge. |

## 5. Theming (computed, WCAG formula in `--measure`; light / dark)

| Element | Light | Dark | Contrast (computed) |
|---|---|---|---|
| Title ring `--color-primary-500` | `rgb(32,132,151)` | `rgb(132,199,212)` | vs surface 4.37 / 9.13 · surface-2 (elevated gradient top) 4.18 / 7.58 · selected 3.76 / 6.88 · hover over surface 3.97 / 8.16, over surface-2 3.97 / 6.69 · muted tile 4.13 / 9.31 · page 4.37 / 9.95 → **min 3.76 / 6.69 ≥ 3:1** |
| Template chevron `--color-text-tertiary` | `rgb(92,102,114)` | `rgb(147,164,173)` | vs list surface 5.84 / 6.71 · hover 5.30 / 5.99 · selected 5.02 / 5.05 · surface-2 5.58 / 5.56 (decorative; same as plain rows) |
| DL badge icon (= badge ink, `currentColor`) | per variant | per variant | ink on fill, unchanged by the icon: success 4.85 / 6.25 · default 6.87 / 9.97 · warning 5.52 / 5.55 · error 10.98 / 8.38 · primary 8.49 / 7.64 · info 9.08 / 8.99 |
| Forced colours | ring `Highlight` (explicit rule); chevron and badge icon follow the text colour (`currentColor`) | | |

No new token.

## 6. Accessibility

- **Semantics:** the heading stays `h2`–`h6`. `tabindex="-1"` only makes it programmatically focusable. Name = the heading's content (title, or the inner control's name). The `role="button"` card keeps its name. The chevron (`lc-icon` decorative, `aria-hidden`) and the badge icon are not in any name: `rowAriaLabel`, the content name and the dl row button (`aria-labelledby` term + value) all stay as before.
- **Keyboard and focus order:** `focusTitle()` adds no Tab stop. From the focused heading, Tab reaches the link, heading button or toggle inside it, or else the next control. The chevron is never focusable. 44 px targets don't change: the chevron adds no target, and the badge is not interactive.
- **Announcements:** moving the focus makes the screen reader read the new title with its level. No live region is needed. `focus()` scrolls the heading into view instantly (no smooth scroll, so `prefers-reduced-motion` is not affected). No motion is added.
- **SSR (AC-12):** the method only touches the DOM when it is called, and `afterNextRender` never runs on the server. Prerendered HTML is unchanged except the new template chevron and the badge icon markup.

## 7. Texts

No built-in string is added. Story texts are in German, set in `lang="de"` wrappers and checked at 360:

| Use | DE |
|---|---|
| Card, state A | „Monatsstand Oktober 2026“ · „Fassung 1 · alle Prüfungen bestanden“ · „Nach der Freigabe ist die Fassung schreibgeschützt.“ · button „Freigeben“ |
| Card, state B | „Monatsstand Oktober 2026 freigegeben“ · „Fassung 1 · schreibgeschützt“ · „Änderungen brauchen eine neue Fassung.“ · button „Neue Fassung anlegen“ |
| List rows | „Rechenzentrumsbetrieb“ ● offen 12.400,00 € · „Lizenzen Arbeitsplatz“ ● in Prüfung 8.150,00 € · „Instandhaltungsrücklagenverwaltung Rechenzentrumsinfrastruktur“ ● offen 1.250.000,00 € · links „Monatsstand September 2026“ / „Fassung 2 · freigegeben“, „Monatsstand August 2026“ / „gesperrt“ (disabled) |
| DL items | „Herkunft“ = „Monatsstand: Oktober 2026 · Fassung 1“ [`rosette-discount-check` Freigegeben, success] · „Vorheriger Stand“ = „Monatsstand: September 2026 · Fassung 2“ [`history` Ersetzt] · „Nächster Stand“ = „Monatsstand: November 2026 · Fassung 1“ [`pencil` Entwurf, warning] · „Prüfung“ = „Freigegeben“ [icon + badge only] · „Letzte Änderung“ = „heute 06:00“ (`icon` clock, `datetime`) [`pencil` Entwurf, warning] · „Ohne Symbol“ (no `badgeIcon`) · „Ohne Badge“ (`badgeIcon` only: ignored) |

## 8. Stories

| Story | Expected ID | Args | Shows |
|---|---|---|---|
| Card *Focus Title After Action* (`FocusTitleAfterAction`) | `components-card--focus-title-after-action` | none (demo component `lc-card-focus-demo`, docs source = snippet) | An outlined card, `headingLevel` 2, in a wrapper (`lang="de"`, max-width 480). The footer button sits in `@if/@else`, so it is destroyed. `next()` switches the state and calls `afterNextRender(() => this.card().focusTitle(), { injector })`. Play: `button.focus()`, `userEvent.keyboard('{Enter}')`, then `waitFor` until the active element is the h2 „Monatsstand Oktober 2026 freigegeben“. The ring is visible in the shot. |
| List *Template Chevron Rows* (`TemplateChevronRows`) | `data-display-list--template-chevron-rows` | `showChevron: true` (controls: `showChevron`) | `lang="de"`, max-width 480, four lists, `showDividers`. **A:** `clickable` md, a growing template: a column span with `flex: 1; min-width: 0; hyphens: auto; overflow-wrap: anywhere` (an `lc-status-dot` and its word, then the name), plus an amount span (`nowrap`, 600). It holds the long German row. **B:** `href` rows `sm`, a template that does **not** grow (a two-line span with no flex), and one disabled `href` row. **C:** plain template rows (no `clickable`, no `href`): no chevron. **D:** the same items as A as kit-drawn `clickable` rows (label, subtitle, metadata), the reference for x and centring. |
| DL *Badge Icons (DE)* (`BadgeIconsDe`) | `components-description-list--badge-icons-de` | `items: badgeIconItems` (controls: `items`) | `lang="de"`. First a 312 px card („Beleg · Telefon“, outlined lg → list 262, rows md) with the receipt rows. Then a grid (`minmax(280px, 1fr)`) of rows·md, stacked·md, rows·sm (xs badge) and rows·md·clickable (rows 1, 3, 5). Every branch: plain, item `icon`, value shown (rows 1–3, 5) and not shown (row 4), xs, ignored (last row). |

Docs updates, no render change: the list meta argType `showChevron` and the *Chevron Rows* text (template rows now get the chevron too), the dl meta `items` (+3.54 `badgeIcon`), and the card docs (`focusTitle()`). Every other story of the three components stays hash-identical.

## 9. Verification

| AC | How | Expected value |
|---|---|---|
| AC-1 | Unit test `card.focus-title.spec.ts`: `headingLevel` 2–6 × plain, `href`, `route`, `clickTarget="heading"`, `collapsible`. | `activeElement` = `.card__title` (H2–H6), `tabindex="-1"`, text = title. The inner `a`, button or toggle is not focused, and `cardClick`, `expandedChange` and navigation don't fire. |
| AC-2 | Unit test. | The heading's attribute names are unchanged before the call. The list of tabbables (`a[href], button, [tabindex]:not([tabindex="-1"])`) is equal before and after. With no title (plain, link card, clickable) the call doesn't throw and focus stays where it was. `role="button"` card (D-2): `activeElement` = `.card`, and the heading has no `tabindex`. |
| AC-3 | Story `…focus-title-after-action`, 360 / 1280, light / dark, `--measure`. | The h2 is active, `:focus-visible` true, outline `solid 2px`, offset `2px`, colour primary-500. Contrast vs the card: 4.37 L / 9.13 D. At 360 there are 2 lines (column 278); at 1280 there is 1 line. The article's role and name are the same before and after. *After a click:* the CSS pin (the ring rule is only `:focus-visible`, and there is no `.card__title:focus` rule) plus the browser heuristic. Story-shots can't send trusted pointer input: synthetic pointer events leave `:focus-visible` true (probe `075/design/fv-probe`). |
| AC-4 | Unit test (template × `clickable`, `href`, disabled `href`, plain) plus measure. | One `lc-icon.lc-list__chevron[name=chevron-right][size=sm]` is the row's `lastElementChild` with `aria-hidden`. Plain template rows have none. Measured 20 × 20, colour as in §5. |
| AC-5 | Measure on the new story, 360 / 1280. | `row.right − chevron.right` = 16 (A, D) / 12 (B). Centre offset ≤ 0.5. Width and height 20. Gap to the previous box ≥ 12 / 8. A equals D. B's margin-inline-start > 0 at 1280. The long row wraps with the chevron still 20. |
| AC-6 | Unit tests (itemClick, linkClick, actionClick, `rowAriaLabel`, `tabindex`) plus `--axe` on the new story. | Behaviour as before. The chevron is not focusable and not in the names. Rows ≥ 44. axe 0 violations. |
| AC-7 | Unit test written **before** the template change, so it records the 3.53.0 output. JSDoc check. | The template row's `childNodes` sequence (comments kept) is equal with `showChevron` unset, set to `false`, and on plain template rows. The JSDoc contains the double-chevron sentence and no longer says "neither do rows drawn by an `lcListItem` template". |
| AC-8 | Unit tests per branch: plain, item `icon`, value shown and not shown, `size="sm"` → `xs`, no `badge`. | `lc-badge` carries `.lc-badge--has-icon` and `lc-icon.lc-badge__icon[name]`, and the host has `lc-dl__badge--icon`. The clickable row's name is the same as without the field. With no `badge` there is no `lc-badge` and no `lc-icon` in the dd. |
| AC-9 | Full suite, plus `--compare=tmp/story-shots/075/baseline` (81 stories: card 31, dl 20, list 30; 360 / 1280 L/D `--full`, 324 shots). | 324 / 324 identical. The baseline is stable: a second capture was 324 / 324 identical (`design/stab-{a,b}`), so any difference is real. The two list pins from §1 are the only assertions edited. |
| AC-10 | Measure on `…badge-icons-de`, 360, light / dark. | Page overflow 0. Every dd has `scrollWidth = clientWidth`. Icon 14 / 12 with gap 5.6 / 4.8, centre offset 0. Badges are 19.6 / 16.8 px wider. Rows 38 (md, one line) / 27 (sm). Receipt row in the 262 list: rows 80, stacked 83, the badge ends at the dd end (rows). Ink contrast as in §5. |
| F-1 (D-7) | Unit tests: the space sits before the badge in both sites and every value kind (plain, `time`, link, icon row) exactly when `--after-value` is set; it is empty; there is a CSS pin. Measure *Badge Icons (DE)* at 360/1280 L/D, LTR and runtime `dir="rtl"`, plus `--compare` of the 80 dl baseline shots. | Wrapped: stacked LTR badge start − dd start = 0, rows RTL dd right − badge right = 0. Same line: gap 6. Stacked rows 83 / 83.5. 80/80 identical. The 3.53 pins `description-list.icon.spec.ts` l.84 (dd literal) and l.207 (icon-row children: value, space, badge; its `textContent` pin stays) gain the span (reason F-1; r2: l.207 was missing here, build.md DV-2). |
| AC-11 | Story review, argTypes, changelog. | 3 new stories, each argType with `description` and `table.defaultValue`. Changelog: Added (rows 1–3, the finance-intelligence pages) and Migration (drop own chevrons). |
| AC-12 | `check-angular-majors.mjs`; a new `probe-354.ts` with `afterNextRender(() => card.focusTitle())`, an `lcListItem` list with `showChevron`, and a dl with `badgeIcon`. | Angular 21 and 22 pass. The prerendered HTML holds the template chevron and `lc-dl__badge--icon`. |

Risks (from earlier rounds):
- ~~Angular 21's linker compiles the chain, so keep `as` off the `@else if`.~~ (r1: no `@else if` was added; compat 21.0 passed with the directive.)
- The dl rule goes into the appended badge section, before `.lc-dl__sep` (`wrap.spec` selector list).
- Story ids follow the export names.
- Use `&ngsp;` between the status dot word and the name in the template for axe's text joining.
