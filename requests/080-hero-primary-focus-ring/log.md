# Log 080: focus ring of a primary button on an lc-hero band

## Owner decisions

2026-12-08 (from the requester's file): fix in the kit ("kit first"), as the next version after 3.56.0; blocking the life-os go-live of 2026-12-10. If it is not released by 2026-12-09 evening, life-os ships with `variant="inverse"` on the hero CTA (no local override).

## Handoffs

Times come from `date '+%Y-%m-%d %H:%M'` when the row is written, never estimated.

| Time | From → to | Status | Reason | Task |
|---|---|---|---|---|
| 2026-12-08 11:35 | spec-writer → ui-ux-designer | done | The spec is ready; the design step (ring construction, measurements) comes next, and the deadline is the go-live on 2026-12-10. | Design the fix for AC-1…11 in spec.md. Choose the ring construction for a primary button inside lc-hero (the inverse two-tone ring via `--_lc-hero-ring-gap` is the obvious candidate) and the selector. Compute contrast per band, and keep it small: the release is needed by 2026-12-09 evening. |
| 2026-12-08 11:47 | ui-ux-designer → web-developer | done | The design is fixed and prototyped in the browser, the contrast is computed per band, and the baselines are captured; it is ready to build. | Implement design.md: the three rules in button.component.scss (§2), the specs for AC-2…AC-5 (§9), the story `layout-hero--primary-action-focus` (§8) and the CHANGELOG entry (Fixed, Compatibility, limits L-1…L-3). Release target 3.58.1, needed by 2026-12-09 evening. |
