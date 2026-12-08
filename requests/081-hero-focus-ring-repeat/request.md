# Request 081: focus ring of a primary button on an lc-hero band (repeat of 080)

- **From:** life-os
- **Received:** 2026-12-08
- **Gap IDs:** kit-gap-hero-focus-ring (UX review P1 of the one-pager; concept `docs/ux/concepts/website-one-pager.md` §11)
- **Referenced files:** /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/website-relaunch/specs/website-relaunch/kit-gap-hero-focus-ring.md
- **Kit version at intake:** 3.58.1

## Requirement (verbatim)

Arguments: `/Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/website-relaunch/specs/website-relaunch/kit-gap-hero-focus-ring.md --from life-os Blocking go-live 2026-12-10: focus ring of a primary button on an lc-hero band is 1.8:1 (needs 3:1). Owner 2026-12-08: kit first, next version after 3.56.0; details in the file. --headless`

Contents of the file:

# Kit gap: focus ring of a primary button on an `lc-hero` band

From life-os (LifeCorner), 2026-12-08. **Blocking the go-live of 2026-12-10.** Owner decision: fix in the kit ("kit first"), as the next version after 3.56.0; if it is not released by 2026-12-09 evening, the site ships with `variant="inverse"` on the hero CTA and switches back after the release (D-OP4 B: no local override). Kit version at writing: 3.56.0.

Found by the UX review (P1) of the one-pager; concept `docs/ux/concepts/website-one-pager.md` §11 (focus visible, WCAG 2.2 AA).

## What we measured

`a[lcButton] variant="primary" size="lg"` as the hero's main action inside `lc-hero color="aurora"` (`grid`, `edge="curve"`), light and dark theme, 360 and 1280 px:

| Pair | Contrast | Needed (WCAG 1.4.11) |
|---|---|---|
| focus ring rgb(32,132,151) vs the band next to it (rgb 13,56,64 … 21,88,100) | 1.8 (right), 2.3 (top), 2.9 (left) | 3:1 |
| focus ring vs the button fill rgb(26,106,121) | ~1.6 | 3:1 |

Fine today: `inverse-ghost` (white two-tone ring), the header CTA on the dark header (ring rgb 132,199,212), any primary button on a light surface.

## What we need

A primary button (`lc-button` and `a[lcButton]`) inside an `lc-hero` band (every colour, at least aurora and primary) shows a focus ring with at least 3:1 against both the band and the button fill, in light and dark, like the inverse two-tone ring. Defaults outside a hero band unchanged. Forced colours: `Highlight`.

## Acceptance (in life-os)

On the one-pager hero (`/de/`, `/en/`) at 360 and 1280 px, light and dark, the CTA's `:focus-visible` ring measures ≥ 3:1 against the adjacent band pixels and the button fill; `band-contrast.spec` gains a focus check.

## Timing

`--now`: blocking; the go-live is 2026-12-10.
