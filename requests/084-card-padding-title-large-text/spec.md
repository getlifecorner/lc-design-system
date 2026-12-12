# Spec 084: lc-card padding and lc-container gutter at 200 % text on narrow screens

- **Status:** ready
- **Type:** bug fix (layout at large text; bundle of two items, one root)
- **Affected:** `lib/card/card.component.scss` (padding sizes), `lib/container/container.component.scss` (gutter), `lib/page-header/page-header.component.scss` (title wrap, only if still needed), stories, CHANGELOG, a11y/docs note
- **Semver impact:** patch — no API change; at 100 % text the rendered values stay identical (24 px / 16 px); only enlarged text (200 %) changes, and only below 481 px. If the designer adds a public hook, minor.

## Need

Consumer: life-os website waitlist pages (spec 007), e.g. "Nachricht gesendet", "Warteliste geschlossen", "check your inbox", `lc-next-step-card`.

| Gap | Where it fails | Measured by requester |
|---|---|---|
| G-WP6 (item 1) | 320 px, 200 % text, WebKit (iPhone 15): `lc-page-header size="title"` H1 in `lc-card padding="lg"` overhangs the card by 13 px; WebKit hyphenates to "Nach-" (172 px) where the card leaves 94 px. Chromium fits. | DE |
| G-WP7 (item 2) | 360 px, 200 % text: text column of `lc-card padding="lg"` in `lc-container size="sm"` is about 134 px (gutter 1.5 rem + padding 2 rem, both grow with text; 320 px: about 96 px). Titles break into syllables, a natural-width button breaks per letter, the next-step-card field shows a few characters. | DE |

Root: both insets are rem-based, so they double with the text while the screen stays narrow. The requester's mail layout uses 24 px on the phone. Workarounds are forbidden locally (kit first). Related: request 083 (G-WP1 full-width button removes the letter breaks; G-WP3).

## What the kit has today

- `lc-card` padding classes use `var(--lc-density-padding-*, var(--spacing-N))`; `--lc-density-padding-lg` is 24 px at `_density.scss` default (verify unit: if rem, it scales with text).
- `lc-container` host `padding-inline`: `--lc-density-padding-md` (1rem) / `-lg` (1.5rem from 640 px) / `-xl` (2rem from 1024 px). Below 481 px it is 1rem.
- `lc-page-header__title`: `hyphens: auto; overflow-wrap: anywhere` (3.11, AS-30). Chromium honours it; WebKit's hyphenated first fragment is wider than the box, so it overhangs. No hook fixes the card inset.

Nothing existing solves it: a consumer can only override `--lc-density-padding-*` globally, which is a local rebuild.

## Scope

- In: below 481 px the `lc-card` padding (all sizes xs-lg, decision for the designer whether all or only md/lg) and the `lc-container` gutter are fixed in px, so they do not grow with text size; the title of `lc-page-header` fits its box in WebKit at 200 % text (fix at the cause if the inset change is not enough on 320 px, e.g. `overflow-wrap`/`word-break` fallback for WebKit); stories that reproduce both cases; changelog entry with the measured column widths.
- Not in: new inputs, a card padding API, changing the 481 px and wider layout, density-token values at 100 % text, `lc-button` natural width (G-WP1 done in 083), the life-os e2e `test.fixme` removal (consumer's job).

## Acceptance criteria

Test pages: `lc-container size="sm"` > `lc-card padding="lg"` > `lc-page-header size="title"` "Nachricht gesendet" + a paragraph + an `lc-button`, and `lc-next-step-card`. 200 % text means root font-size 32 px (browser text zoom or `html{font-size:200%}`), `lang="de"`.

| ID | Criterion | Verified by |
|---|---|---|
| AC-1 | At 360 px and 200 % text the card's text column (card content width) is at least 200 px (was about 134 px). | story + `--measure` of the content box |
| AC-2 | At 320 px and 200 % text the text column is at least 160 px (was about 96 px) and the card's content has no horizontal overflow (`scrollWidth <= clientWidth`). | story + `--measure` |
| AC-3 | G-WP6: the H1 "Nachricht gesendet" at 320 px, 200 % text lies fully inside the card in WebKit (right edge of the text <= card content edge), and in Chromium. | WebKit story-shot + measurement; Chromium measurement. If WebKit is not available in `story-shots`, record the WebKit check as a manual step in `build.md` and add a CSS-level assertion (computed padding in px) as the unit check |
| AC-4 | Below 481 px the computed card padding and container `padding-inline` are in px and identical at 100 % and 200 % text; the text-size change does not alter them. | spec test (computed style, both root sizes) or `--measure` |
| AC-5 | Unchanged defaults: at 100 % text and 360 px the card padding (lg 24 px, md 16 px) and the container gutter (16 px) equal the values before; at 481 px, 1024 px, 1280 px nothing changes at any text size (rem insets kept). | `--measure` before/after table in `build.md` |
| AC-6 | `data-density` ancestors (compact, comfortable, spacious) still rescale the card padding at 100 % text on desktop widths; on the narrow px path the density step is still honoured (designer states how). | story with each density + measure |
| AC-7 | Light and dark unchanged (no colour change); 400 % text at 360 px shows no horizontal page scroll caused by the card or container (WCAG 1.4.10 reflow). | story-shots both themes; measure `documentElement.scrollWidth` |
| AC-8 | Focus ring of a card with `clickable`, and the title focus ring from 083, are not clipped by the changed padding; keyboard and screen reader behaviour unchanged. | story + keyboard check |
| AC-9 | EN and DE strings both checked ("Message sent" / "Nachricht gesendet", "Warteliste geschlossen"). | stories with both locales |
| AC-10 | Prerendered HTML: the px insets are plain CSS (no JS, no `@container` dependency that needs layout JS); layout holds before hydration. | compat prerender check, markup + CSS inspection |
| AC-11 | Stories added for both gaps at 320 and 360 px in 200 % text (a story class or decorator setting root font-size), with argType descriptions if any input/hook is added. | Storybook build |
| AC-12 | Existing specs for card, container and page-header stay unchanged and green; one new spec asserts AC-4. | `npx nx run angular-ui-kit:test` |
| AC-13 | Changelog entry names G-WP6, G-WP7, the measured widths, and states no API break. | CHANGELOG review |

Backlog: no rows for card, container or page-header at intake (checked `requests/BACKLOG.md`).

## Constraints

- Peer range `^21.0.0 || ^22.0.0` unchanged, no new runtime dependency, no API break.
- Use tokens where one exists (spacing tokens in px); no raw colours. Both themes, `forced-colors`, `prefers-reduced-motion` unaffected.
- Breakpoint 481 px matches `fullWidth="mobile"` (083).

## Assumptions

- Assumption: the two items share one root, so one fix for card padding and container gutter closes both; the title fit (G-WP6) is verified after the inset change and only gets its own CSS if AC-3 still fails.
- Assumption: all card padding sizes switch to px below 481 px (consistency); the designer may narrow this to md/lg if the xs/sm density values must keep scaling.
- Assumption: the requester quotes the card lg padding as 2 rem (32 px) while `_density.scss` says 24 px; the developer measures the real 100 % value first and keeps it. Targets: 24 px (card lg) and 16 px (gutter) are the targets, as in the requester's mail; the kit's current 100 % values, so nothing moves at 100 % text.
- Assumption: changing rem-based insets to px below 481 px is a fix, not an API break, because it only differs when the user enlarges text.
- Assumption: fixing insets in px follows the requester's own proposal and does not weaken WCAG 1.4.4 (text itself still scales).

## Open questions

None.
