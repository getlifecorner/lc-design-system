# Spec 080: focus ring of a primary button on an lc-hero band

- **Status:** ready
- **Type:** bug fix (WCAG 1.4.11 failure), styles only
- **Affected:** `lib/button/button.component.scss` (primary variant, focus), `lib/hero/hero.component.scss` (band context), their specs and stories; CHANGELOG
- **Semver impact:** patch. No new input, no default changes outside a hero band; only the focus ring of a primary button inside `lc-hero` changes (a fix of a measured AA failure).

## Need

life-os website one-pager (`/de/`, `/en/`): the hero's main CTA is `a[lcButton] variant="primary" size="lg"` inside `lc-hero color="aurora"` (`grid`, `edge="curve"`). Its `:focus-visible` ring is rgb(32,132,151) (primary-500). Measured at 360 and 1280 px, light and dark: ring vs the band next to it 1.8 (right), 2.3 (top), 2.9 (left); ring vs button fill rgb(26,106,121) about 1.6. WCAG 1.4.11 needs 3:1 for both. UX review P1, blocks the go-live 2026-12-10. Fine today: `inverse-ghost`, the header CTA, primary buttons on light surfaces. Owner (2026-12-08): fix in the kit; fallback if not released by 2026-12-09 evening: life-os ships `variant="inverse"` and switches back later (no local override).

## What the kit has today

- `.btn-inverse`, `-inverse-outline`, `-inverse-ghost` use a two-tone ring: white outline plus `0 0 0 2px $color-neutral-900` gap (C40), at least 4.58:1 on all bands. Primary has no such ring.
- `lc-hero` sets the kit-internal `--_lc-hero-ring-gap` (neutral-900, swapped in the light variant) on the band root; it already serves chips and the title ring (`.hero__title:focus-visible`). It inherits to slotted descendants.
- `variant="inverse"` solves it by choice of variant, but changes the look (white pill) and is not what the page wants. Not a resolution.

## Scope

- In: `lc-button` and `a[lcButton]`, variant `primary`, any size, also `loading` state, when a descendant of `lc-hero` (all colours, `aurora` and `primary` at least; light variant too). The ring becomes a two-tone ring (or an equivalent measured construction; the designer chooses) with at least 3:1 against the band and against the fill.
- Not in: other variants (secondary, outline, ghost, danger, tone) inside a hero, other components inside a hero (chip, area-map keep their rings), changing the ring outside a hero, new public inputs or public CSS hooks, `lc-header`.
- Not in: a re-audit of all non-primary variants on a band. Assumption: the requester measured only primary; the designer notes in `design.md` if another variant on a band fails, and it goes to the BACKLOG.

## Acceptance criteria

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-1 | A focused `variant="primary"` `lc-button` and `a[lcButton]` in `lc-hero color="aurora"` has a ring with ≥ 3:1 against the band pixels next to it (all sides, incl. the lightest glow area) and ≥ 3:1 against the button fill, at all sizes (sm, md, lg) | story at 360 and 1280 px, light and dark, `--measure` with computed contrast |
| AC-2 | Same as AC-1 for every other hero colour (all `$hero-colors` and the light variant); minimum contrast per band listed in `design.md` | computed table, unit/spec on the SCSS (like the 056 two-tone ring) |
| AC-3 | Loading primary button (`loading`) in a hero keeps the AC-1 ring on focus (specificity as for `.btn.btn-inverse.btn-loading:focus-visible`) | unit test on the SCSS and story |
| AC-4 | Defaults unchanged: a primary button outside `lc-hero` has the same focus ring as in 3.58.0 (outline, offset, colour, no box-shadow), at rest nothing changes inside a hero either (pixel hash equal when not focused), light and dark | spec asserting the unchanged rules, `--compare` hashes of existing button and hero stories |
| AC-5 | Forced colours: the ring in a hero is `Highlight` (no `box-shadow` reliance) | spec on the `@media (forced-colors: active)` block |
| AC-6 | Keyboard: Tab to the CTA in the hero shows the ring; the ring is not clipped by the hero's `overflow: hidden` or the curved edge at 360 px and 1280 px (2 + 2 px stays clear, as in 3.55 edge note) | story with focus, screenshot at both widths, with `edge="curve"` and `grid` |
| AC-7 | EN and DE CTA text (a long German label) wrapping at 360 px does not change the ring (follows the border box) | story at 360 px with DE text |
| AC-8 | Prerendered HTML: the ring is pure CSS from the class and the hero ancestor; no JavaScript or new class is needed in the server HTML | check of the CSS selectors (no runtime dependency); `check-angular-majors.mjs` unchanged and green |
| AC-9 | A story "Hero/Primary action focus" shows the focused primary CTA on aurora and primary bands, light and dark, with descriptions | story present, MCP manifest builds (`npm run test:tools`) |
| AC-10 | No API change: no new input or public hook; `design.md` records the exact selector (`lc-hero` descendant) and how it reaches `a[lcButton]` | review of the diff |
| AC-11 | CHANGELOG entry (Fixed, Compatibility) names kit-gap-hero-focus-ring, the life-os page, measured values before and after, and that life-os can drop `variant="inverse"` | changelog section |

Always covered: 360 px and 1280 px (1920 px not needed: no page layout) · light and dark · keyboard · EN and DE · prerendered HTML · unchanged defaults. Screen reader: no change (no markup), so no AC.

## Constraints

- Peer range `^21.0.0 || ^22.0.0` unchanged, no new runtime dependency, no API break.
- Time: the result must be releasable by 2026-12-09 evening; keep the change small (styles, spec, story, changelog).
- Tokens only, no raw colours except where `.btn-inverse` already uses kit constants.

## Assumptions

- Assumption: patch release (a fix, no new feature), next version after 3.58.0 is 3.58.1 unless the bundle makes it higher.
- Assumption: the fix lives in the kit styles via the hero context (descendant selector or the existing `--_lc-hero-ring-gap` contract); how exactly is the designer's call.
- Assumption: no BACKLOG rows touch `lc-hero` or `lc-button` (grep found none), so nothing is folded in.
- Assumption: "every colour" means the existing hero colours incl. `aurora` and the light variant; the life-os acceptance only needs aurora.

## Open questions

None.
