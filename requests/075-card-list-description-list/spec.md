# Spec 075: lc-card focusTitle, lc-list chevron for template rows, lc-description-list badge icon

- **Status:** ready
- **Type:** extension of `lc-card`, `lc-list`, `lc-description-list`
- **Affected:** `libs/angular-ui-kit/src/lib/card/` (ts, html, spec, stories), `list/` (html, ts JSDoc, spec, stories), `description-list/` (ts, html, spec, stories), `CHANGELOG.md`. No backlog rows exist for these components (grep of `requests/BACKLOG.md`).
- **Semver impact:** minor: three optional additions (a method, an input that now also acts on template rows, an item field). Defaults render as before (see AC-9).

## Need

Requester: finance-intelligence (`designsprache-2-prove-2026-12-07`, rows 1-3; kit 3.53.0 installed).

- **Item 1, row 1 (card):** after an action replaces a card's content (monthly snapshot released, gap closed) the page must move focus to the card title (WCAG 2.4.3). `lc-card` renders the title itself and has no way to focus it, so pages query kit markup (`section[aria-labelledby] h2`), which breaks with any release.
- **Item 1, row 2 (list):** `showChevron` (3.36) ends `clickable` and `href` rows with the kit chevron, but not rows drawn by an `lcListItem` template. Their rows need a template (status dot with word, two lines, a potential), so every list draws its own `lc-icon chevron-right` and alignment.
- **Item 2, row 3 (description list):** an item's `badge` renders an `lc-badge`, which has `icon` since 3.44, but `DescriptionListItem` can't pass one. The receipt row "Herkunft" shows the snapshot seal ("Freigegeben" with `rosette-discount-check`, "Entwurf" with `pencil`) as a badge and loses the symbol there.

## What the kit has today

- `lc-next-step-card.focusTitle()` (3.33) does exactly row 1 for that component (`tabindex="-1"` set, then `focus()`; no-op without title). `lc-card` has no equivalent.
- `lc-list.showChevron` exists, but the chevron sits in the non-template `@else` branch of `rowContent` (`list.component.html` l.68-71) and its JSDoc says template rows get none.
- `lc-badge.icon` exists (3.44); `DescriptionListItem.badge` and `badgeVariant` exist, the `lc-badge` is rendered in `description-list.component.html` (l.49-56, and further branches with the same badge, grep `lc-badge`).

## Scope

- In:
  - **Item 1 / row 1:** public `focusTitle(): void` on `LcCard`: sets `tabindex="-1"` on the rendered title heading (`.card__title`, any `headingLevel`, also when the title holds a link or the collapse toggle) and focuses it. No title: does nothing.
  - **Item 1 / row 2:** with `showChevron`, a `clickable` or `href` row drawn by an `lcListItem` template ends with the same chevron as a plain row, after the template content, centred on the row.
  - **Item 2 / row 3:** `DescriptionListItem.badgeIcon?: string`, passed to the rendered `lc-badge` as `icon`; ignored without `badge`.
- Not in: new look for any existing state; a chevron on plain (non-clickable, non-href) template rows; a `focusTitle` option on other components; icon registration (stays the consumer's, as for any `lc-icon`).

## Acceptance criteria

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-1 | `LcCard.focusTitle()` exists and is public. With a `title`, after the call `document.activeElement` is the title heading, for each `headingLevel` 2-6, for a plain title, a `href`/`clickable='heading'` link title and a `collapsible` toggle title. | unit test |
| AC-2 | The title gets `tabindex="-1"` only: no permanent Tab stop (Tab order of the card identical before and after the call). Without a `title` (also link card without title) the call does nothing and throws nothing. | unit test |
| AC-3 | Story "Card / focus title after an action" (German texts) presses a button with the keyboard, then focuses the title: the heading is the screen-reader name of the region as before, the focus ring is visible after keyboard action (2 px, contrast >= 3:1 light and dark, measured) and absent after a click; same at 360 and 1280 px. | story + `--measure`, light/dark |
| AC-4 | `lc-list` with `showChevron` and an `lcListItem` template: each `clickable` row and each `href` row gets one `lc-icon chevron-right`, `size="sm"` (20 px), `--color-text-tertiary`, `aria-hidden`, as the last visible element of the row. Plain template rows (neither `clickable` nor `href`) get none. | unit test + measured size/colour |
| AC-5 | The chevron of a template row is vertically centred on the row and its box equals that of a plain row (same measured x offset from the row end, same row padding) at 360 and 1280 px, with a long German template content (wraps, chevron not squeezed: no shrink, stays 20 px). | story + `--measure` |
| AC-6 | Template rows with the chevron: row height (>= 44 px target), focus ring, `itemClick`, `linkClick` and `actionClick` are unchanged; chevron is not focusable and not in the accessible name (`rowAriaLabel`); axe passes. | unit tests + story axe |
| AC-7 | `showChevron` default (`false`) renders template rows byte-identically to 3.53.0 (no extra comment anchor in prerendered HTML). The input's JSDoc no longer says template rows get none, and states that a template which draws its own chevron should drop it when setting `showChevron`. | unit test (DOM equality) + JSDoc |
| AC-8 | `DescriptionListItem.badgeIcon` (JSDoc with `@default undefined`): the item's badge draws the icon before its word exactly as a standalone `lc-badge` `sm` with `icon` (same gap `--lc-badge-gap`, size, colour per `badgeVariant`), in every layout branch that renders the badge (plain, with `icon`, `badgeShowsValue` true and false, `size="sm"` -> `xs` badge). Decorative: accessible text stays "term, badge word"; without `badge` the field is ignored. | unit tests per branch + story "Monatsstand: Oktober 2026 - Fassung 1 [check Freigegeben]" |
| AC-9 | Items without `badgeIcon`, lists without `showChevron`, and cards never calling `focusTitle()` render the same DOM as 3.53.0 (existing specs pass unchanged; no assertion edited). | full unit suite |
| AC-10 | `badgeIcon` row: 360 px with German "Freigegeben"/"Entwurf" in `stacked` and row layouts: the badge wraps/breaks as without the icon (no new overflow, no horizontal scroll, measured), light and dark; badge text contrast unchanged (4.5:1). | story + `--measure`, light/dark |
| AC-11 | Stories for each new item (focus title, template chevron with `href` and `clickable` rows, badge icon) with argType descriptions and `table.defaultValue`; component READMEs/lists need no change (no new component); CHANGELOG entry (Added) naming rows 1-3 and the finance-intelligence pages. | story review, changelog |
| AC-12 | Consumer check on Angular 21 and 22 passes (AOT, strictTemplates, prerender); keyboard focus move works in prerendered then hydrated page (the method is client-side only, no SSR crash when called during `afterNextRender`). | compat script |

Always covered: 360 px and desktop widths (AC-3/5/10) · light and dark · keyboard and screen reader (AC-1/2/6/8) · EN and DE lengths · unchanged defaults (AC-7/9). Prerendered HTML: only AC-7/12 (no layout change before JS).

## Constraints

- Peer range `^21.0.0 || ^22.0.0` unchanged, no new runtime dependency, no API break.

## Assumptions

- Assumption: `focusTitle()` focuses the heading element itself (not the inner link/button of a link or toggle title), so a screen reader reads the title and the click target is not triggered; matches `lc-next-step-card.focusTitle()`.
- Assumption: a template that already draws its own chevron and sets `showChevron` will show two; that is opt-in by the consumer and documented in the JSDoc and changelog (Migration note), not guarded.
- Assumption: `badgeIcon` is a kit icon name registered by the consumer, as for `DescriptionListItem.icon`; the badge's icon is decorative as in `lc-badge`.
- Assumption: the chevron for template rows is placed by the same markup as for plain rows (moved out of the non-template branch), so layout rules for `.lc-list__chevron` apply unchanged.

## Open questions

None.
