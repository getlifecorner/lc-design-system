# Spec 083: focus methods, chevrons, switch side, sm link height, description-list muted line, responsive full-width button, horizon ring, 082 follow-ups

- **Status:** ready
- **Type:** bundle (9 items): 5 extensions, 2 bug fixes, 1 global style fix, 1 docs/stories + token-colour cleanup
- **Affected:** `lc-timeline`, `lc-page-header`, `lc-card`, `lc-list`, `lc-switch`, `lc-button` / `a[lcButton]`, `lc-description-list`, `styles/_horizon.scss`, `lc-hero` band ink (`hero.component.scss`, select panel, switch, datepicker, combobox, number-input, search-input), stories with raw colours, `CHANGELOG.md`, MCP manifest descriptions
- **Semver impact:** minor (3.60.0). Only optional inputs and methods are added, and every default renders as before. Exceptions to check: B3 (switch label side) and B8 (horizon height) change rendering, see Assumptions.

Backlog rows 082-n1 and 082-n2 are no longer in `requests/BACKLOG.md` (the dispatcher took them into the bundle); their content is AC-1 to AC-3 (source: `requests/082-footer-row-transitions-focus-backlog/build.md`, O2a, deviation 12).

## Need

Eight consumer pages and the owner's follow-ups. Each item below names its requester, gap ID and the failing page. Defaults stay as they are; only the two defects (B3, B8) and the wrap bug (B2) change today's rendering.

## What the kit has today

| Item | Today |
|---|---|
| B1 | On `lc-hero` bands only input, textarea, select field, checkbox and radio take the band ink. Select panel, switch, datepicker, combobox, number-input, search-input keep the page palette. 22 raw colours remain in stories. |
| B2 | `.card-header-wrap` (`card.component.scss` ~583): the head wraps, but action and chevron are separate flex items, so the chevron can wrap alone. |
| B3 | `.lc-switch-wrapper--label-right { flex-direction: row-reverse }` with the label after the button in the template puts the label on the left. |
| B4 | `lc-timeline` has no focus method. `lc-list.focusItem(id, part)` (3.34) and `lc-card.focusTitle()` (3.54) exist. |
| B5 | `lc-page-header` has no focus method. |
| B6 | `lc-card.focusTitle()` returns at once without a `title`, also for a clickable card that is the button. |
| B7 | `showChevron` only draws the chevron on clickable or linked rows. Plain template rows have no end room. |
| B8 | `.btn-link.btn-flush:not(.btn-icon-only,.btn-inline)` always has `min-height: var(--size-min-touch-height)` (44 px). |
| B9 | `DescriptionListItem` has `valueSuffix`, `values` (lines) but no muted line under the term. |
| B10 | `fullWidth` is a static boolean on `lc-button`. |
| B11 | `.lc-horizon` min-height is land + r + 22 px; the sun's outer ring has radius r + 46 px. |

## Scope

- In: all items B1 to B11 below.
- Not in: dark mode for the waitlist pages, any new component, any new runtime dependency, look changes to defaults.

## Acceptance criteria

### B1 · owner, 082-n1 / 082-n2

| ID | Criterion | Verified by |
|---|---|---|
| AC-1 | On an `lc-hero` band, the `lc-select` panel, `lc-switch`, `lc-datepicker`, `lc-combobox`, `lc-number-input` and `lc-search-input` take the band ink as the 082 fields do: text at least 4.5:1, borders and focus rings at least 3:1, in light and dark, on aurora and pastel bands, at 360 and 1280 px. | `hero.band-ink.spec` extended, story `fields-on-the-band` extended, computed contrast |
| AC-2 | The same six components outside a hero are pixel-identical to 3.59.0 (reach band vs card). `forced-colors` shows system colours. | spec + `--compare` shots |
| AC-3 | The 22 raw colours in stories (13 named white/black, 1 `#fafafa`, 8 coloured demo borders) use tokens; no raw colour is left in `*.stories.ts` except where a story demonstrates a user-supplied colour (named in a comment). | grep over stories, lint |

### B2 · finligence datenlandkarte-prove row 1 (`lc-card`)

| ID | Criterion | Verified by |
|---|---|---|
| AC-4 | A collapsible card with `headerActionWrap`: the chevron never stands alone on a line. Either action and chevron stay on the title line, or both move to the line under the title with the chevron at the inline-end edge. Titles of 8 to 24 characters, actions of 60 to 220 px, at 360 and 390 px. | story with 3 German cases, `--measure` of the chevron's row vs the action's row |
| AC-5 | The head stays one toggle at least 44 px high; `[card-header-action]` stays its own control; wide cards and cards without an action look as before; CSS only, so it holds in prerendered HTML. | measure, axe, prerender check |

### B3 · finligence services-prove row 1 (`lc-switch`)

| ID | Criterion | Verified by |
|---|---|---|
| AC-6 | `labelPosition="right"` (default) draws the label to the inline-end of the track, `"left"` to the inline-start, with and without `helpText`, in LTR and RTL. The label still toggles; with a label the row is at least 44 px high; the label hit area unchanged; axe passes. DOM order stays logical (left: label before button, right: after). | unit test (DOM order), story both positions at 360 px, bounding boxes |

### B4 to B6 · focus methods (ADR-0009, function only, no look change)

| ID | Criterion | Verified by |
|---|---|---|
| AC-7 | `lc-timeline.focusItem(idOrIndex: string \| number)` focuses the item's title heading after the next render (heading gets `tabindex="-1"`, no own tab stop); in a `selectable` timeline it focuses the item's button; an item without a title, or an unknown id or index, does nothing and throws nothing. `id` falls back to the index like rendering does. | unit tests: id, index, selectable, untitled item (focus the button if selectable, else nothing), unknown |
| AC-8 | Story: German timeline with "Mehr anzeigen"; after it the first new entry's title has the focus (visible focus ring, not a tab stop afterwards). axe passes; a screen reader announces the title with its level. | story + play/measure of `document.activeElement` |
| AC-9 | `lc-page-header.focusTitle()` gives the title heading `tabindex="-1"` and focuses it at heading levels 1, 2 and 3; without a title it does nothing; no own tab stop is added; the heading keeps its level and name. | unit tests per level + no-title |
| AC-10 | Story: German page "Kosten" whose title gets the focus after "Erneut versuchen". axe passes. | story, axe |
| AC-11 | `lc-card.focusTitle()` also focuses a clickable card that is itself the button (`clickable`, `clickTarget="card"`) when it has no title (its `ariaLabel` is announced, focus ring shows). A card without title that is not clickable, or whose target is the heading, still does nothing and activates nothing. Behaviour with a title is unchanged. | unit tests (4 cases), no click event fired |
| AC-12 | Story: German row of quotas around `lc-progress-ring`; the second card gets the focus back. axe passes. | story, axe |
| AC-13 | JSDoc of each new method documents timing (call after render, `afterNextRender` snippet) like `lc-card.focusTitle()`; MCP manifest shows them. | `npm run test:tools`, manifest grep |

### B7 · finance-intelligence services row 1 (`lc-list`)

| ID | Criterion | Verified by |
|---|---|---|
| AC-14 | New input `reserveChevron` (boolean, default `false`, JSDoc `@default`). With `showChevron` and `reserveChevron`, a row that has no chevron (plain, not clickable, no href) keeps the chevron's room empty at its end, so all `lcListItem` template rows end at one right edge. The room is not focusable, has no text, adds nothing to the accessible name (`aria-hidden`/pseudo-element). | unit test (spacer present and hidden), story |
| AC-15 | German story with mixed href and plain template rows ending in an amount: all amounts share one right edge at 360 and 1280 px (measured `getBoundingClientRect().right`, difference 0). Without `reserveChevron` the DOM and look equal 3.59.0 (existing specs unchanged). axe passes. | story + `--measure`, existing spec green |

### B8 · finligence services-prove row 2 (`lc-button` flush)

| ID | Criterion | Verified by |
|---|---|---|
| AC-16 | Opt-in way to let a `flush` link be as high as its size: public hook `--lc-btn-flush-min-height` (documented default = today's `var(--size-min-touch-height, 2.75rem)`). Set to `0` or the button height, a flush `sm` link at 1280 px is as high as an `sm` button (measured equal), label still starts at the edge, focus ring not clipped. | story at 360 and 1280 px, `--measure` |
| AC-17 | Without the hook every flush link keeps 44 px at all widths (no change). Both themes, German label, axe passes. | existing spec + story |

### B9 · finligence datenlandkarte-build row 1 (`lc-description-list`)

| ID | Criterion | Verified by |
|---|---|---|
| AC-18 | `DescriptionListItem` gets optional `termLines?: readonly string[]` (JSDoc, `@default` none). Each line renders muted (the muted text token, at least 4.5:1 in both themes) under the term inside the term column, in `rows` and `stacked`, sizes `md` and `sm`, with one to three lines. | unit test + story |
| AC-19 | The lines sit inside the `dt` (or are tied to it) so a screen reader reads name, lines, value in that order; the value stays right-aligned on the first line, `<time datetime>` intact. 60-character German lines wrap inside the term column at 360 px and from 1024 px; no horizontal overflow. | unit test (DOM order, `time[datetime]`), story at 360 and 1024, scrollWidth = width |
| AC-20 | Items without `termLines` render exactly as in 3.59.0 (no extra comment anchor if avoidable; existing specs unchanged). Leaders, `clickable`, `total` still work with term lines. | existing specs, story |

### B10 · life-os G-WP1 (`lc-button`)

| ID | Criterion | Verified by |
|---|---|---|
| AC-21 | `fullWidth` additionally accepts `'mobile'` (type `boolean \| 'mobile'`): full width below 481 px, natural width from 481 px up (the mail rule). `true`/`false` behave as before. CSS only (media query, not a JS breakpoint), so the prerendered HTML is right before JavaScript. Also works on `a[lcButton]`. | unit test (class), story at 360, 480, 481, 1280; measured width = container at 480, natural at 481 |
| AC-22 | `loading`, `iconOnly`, `inline` keep their precedence as documented for `fullWidth`; German label; both themes; axe passes. Unchanged default (`false`). | story, existing specs |

### B11 · life-os G-WP3 (`.lc-horizon`)

| ID | Criterion | Verified by |
|---|---|---|
| AC-23 | The sun's outer ring shows whole at the top on every `.lc-horizon` page: the min-height is at least land + r + 46 px + 1 (or an equivalent that clears the ring), at 360 and 1280 px, light and dark. | story `--measure`: ring top at or below the horizon's top edge |
| AC-24 | Pages whose content is taller than the min-height are unchanged; the figure min-height variants (`figure-min-height`) are not made smaller; no horizontal overflow. | story shots compared, spec |

### Whole bundle

| ID | Criterion | Verified by |
|---|---|---|
| AC-25 | 360 px and 1024/1280 px, light and dark, EN and DE checked for every new story; keyboard focus visible; `prefers-reduced-motion` and `forced-colors` unaffected; CHANGELOG 3.60.0 entry per item (gap ID, page, measured values, "no API break"); both READMEs and MCP descriptions updated where they list inputs. | review, `test:tools`, compat check (Angular 21 and 22, strictTemplates) |
| AC-26 | Prerendered HTML: B2, B7, B9, B10, B11 hold their layout before JavaScript (compat `EXPECT_IN_HTML` extended where an attribute or class proves it, e.g. `termLines` text, the full-width class). | `check-angular-majors.mjs` |

## Constraints

- Peer range `^21.0.0 || ^22.0.0` unchanged, no new runtime dependency, no API break. New inputs and methods are optional.
- Methods are functions, not looks (ADR-0009). Tokens only, no raw colours.

## Assumptions

- Assumption: B3 is a bug fix, not an API break: the docs and the input name define `'right'` as label right. A consumer that depended on the reversed side can set `labelPosition="left"`. Changelog gets a Compatibility note and a Migration line. Owner is not asked because the owner prefers fixing defects in the same version and the reverse look contradicts the JSDoc. If the developer finds in-repo stories or specs that pin the old look, they change them with the reason stated.
- Assumption: B2 prefers "action and chevron stay as one unit". The designer chooses between "both stay on the title line" and "both on the second line"; either meets AC-4.
- Assumption: B8 uses a CSS hook (the requester's first option), because a size-follows rule would change defaults.
- Assumption: B10 extends `fullWidth` to `boolean | 'mobile'` rather than adding an input; the designer may pick a separate input (`fullWidthMobile`) if the type widening hurts the MCP manifest. Either needs the same ACs.
- Assumption: B11 raises min-height only; it makes pages with a short body at most 24 px taller. The designer checks the `lc-page-ending` and figure variants.
- Assumption: B9 uses `termLines` (the requester's first name).
- Assumption: B1 stays on the band-ink mechanism of 082 (same declarations as rules 6 to 12); the designer names which parts of the six components carry the ink.
- Assumption: B4 `idOrIndex` is `string | number`; an index outside the range does nothing.

## Open questions

None for the owner.
