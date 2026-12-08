# Log 080: focus ring of a primary button on an lc-hero band

## Owner decisions

2026-12-08 (from the requester's file): fix in the kit ("kit first"), as the next version after 3.56.0; blocking the life-os go-live of 2026-12-10. If it is not released by 2026-12-09 evening, life-os ships with `variant="inverse"` on the hero CTA (no local override).

## Handoffs

Times come from `date '+%Y-%m-%d %H:%M'` when the row is written, never estimated.

| Time | From → to | Status | Reason | Task |
|---|---|---|---|---|
| 2026-12-08 11:35 | spec-writer → ui-ux-designer | done | The spec is ready; the design step (ring construction, measurements) comes next, and the deadline is the go-live on 2026-12-10. | Design the fix for AC-1…11 in spec.md. Choose the ring construction for a primary button inside lc-hero (the inverse two-tone ring via `--_lc-hero-ring-gap` is the obvious candidate) and the selector. Compute contrast per band, and keep it small: the release is needed by 2026-12-09 evening. |
| 2026-12-08 11:47 | ui-ux-designer → web-developer | done | The design is fixed and prototyped in the browser, the contrast is computed per band, and the baselines are captured; it is ready to build. | Implement design.md: the three rules in button.component.scss (§2), the specs for AC-2…AC-5 (§9), the story `layout-hero--primary-action-focus` (§8) and the CHANGELOG entry (Fixed, Compatibility, limits L-1…L-3). Release target 3.58.1, needed by 2026-12-09 evening. |
| 2026-12-08 12:06 | web-developer → ui-ux-designer | done | The design is implemented with all gates green, and the new story needs the design review before the 3.58.1 release (deadline 2026-12-09 evening). | Review request 080 (story layout-hero--primary-action-focus at 360/1280 light/dark: shots in tmp/story-shots/080/build, build-m with the loading CTA focused, build-fc for forced colours; measures in tmp/080/shots-m.log). Gates ran on 2fdddcd, compare 328/328 identical, so no rerun is needed. |
| 2026-12-08 12:10 | ui-ux-designer → release-manager | done | The review is approved with every AC passing and no must-fix; the gates are green on 2fdddcd and still valid on 405cf24. | Prepare the release for request 080 (3.58.1, needed by 2026-12-09 evening); route the review's findings 1–3 (should-fix) to `queue` and finding 4 (nit) to `backlog` in release.md → Open items. |
| 2026-12-08 12:23 | release-manager → none | done | Release commit, CI and the publish run are green and the package is staged; only the owner's 2FA approval is left. | Owner: approve the npm stage for 3.58.1 (`npm stage approve d70e0d99-f47e-4d9f-867b-921979bea009`, publish run 48048537750). Dispatcher: put the queue items 080-s1, 080-s2 and 080-s3 into the inbox as one follow-up (done: tmp/lc-request/inbox/20261208-122320-080-followups.md). |
