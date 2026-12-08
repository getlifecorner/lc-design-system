# Log 078: lc-header logo sizes for custom logo sources

## Owner decisions

2026-12-08 09:13: (from the bundle) ships as one request and one version, 3.57.0.

(Dispatcher note, as in 074–077: for every gate that needs Node 24, prefix the command with `PATH=$HOME/.nvm/versions/node/v24.21.0/bin:$PATH`; this interactive session can approve it.)

2026-12-08 09:32: F-1 of design.md (in a docked, expanded sidenav the md logo is 232.8 px wide but has 165 px; it runs under the collapse chevron and past the 240 px rail) ships in 3.57.0: design it in this request before the build.

## Handoffs

Times come from `date '+%Y-%m-%d %H:%M'` when the row is written, never estimated.

| Time | From → to | Status | Reason | Task |
|---|---|---|---|---|
| 2026-12-08 09:14 | spec-writer → ui-ux-designer | done | A small extension with no open owner questions. It needs API naming and a story design before the build. | Design the API and visuals for AC-1…12. Name and document the four lc-header logo size inputs forwarded to lc-logo. Plan a story with a custom light and dark logo that measures no layout shift at 360 and 1280 px. Check other lc-logo wrappers (sidenav, footer, app-shell) for the same gap. |
| 2026-12-08 09:29 | ui-ux-designer → web-developer | done | The API, stories, compat probe and checks are settled, and the sidenav part of the same gap is small and included; F-1 (sidenav logo overflowing its rail) is a separate, mid-sized defect that needs its own design, so it is left out of this build and goes to the queue unless the dispatcher asks the owner to add it to 3.57. | Implement design.md |
| 2026-12-08 09:32 | owner → ui-ux-designer | changes-requested | The owner wants F-1 fixed in 3.57.0, so its design comes before the build. | Design F-1 (sidenav md logo overflowing its docked, expanded rail) in design.md as an addendum, with its checks and the two stories it changes, then hand the whole design to the web-developer. |
| 2026-12-08 09:37 | ui-ux-designer → web-developer | done | The design now covers all of AC-1 to AC-16, including F-1, which the owner put into 3.57.0. The F-1 fix was prototyped in the real stories, and the baselines in tmp/story-shots/078/baseline are ready for the review. | Implement design.md, including F-1. |
| 2026-12-08 10:01 | web-developer → ui-ux-designer | done | Everything in design.md, F-1 included, is built and all gates are green on c118e5b, so the stories are ready for the design review. | Review request 078 (stories navigation-header--custom-logo-with-sizes, navigation-sidenav--custom-logo-with-sizes, and the F-1 re-baselined navigation-sidenav--sidebar-first-layout and navigation-sidenav--sidebar-first-prominent-brand); shots and measures are in tmp/story-shots/078/build-m1…m3, the compare in cmp-1…3 and cmp-r. |
| 2026-12-08 10:07 | ui-ux-designer → web-developer | changes-requested | The review found a must-fix: the new lc-logo max-width rule changes default rendering for consumers with a global img reset. The cause is a design error, now corrected in design.md. It is not an extra finding outside this request. | Fix F-R1 in review.md as described in design.md D-8 / §2 (r1). Remove the max-width declaration and its comment from logo.component.scss. In sidenav.component.scss, keep min-width: 0 on .lc-sidenav__logo-link lc-logo and add .lc-sidenav__logo-link lc-logo ::ng-deep .lc-logo { max-width: 100%; }. Update the pins in sidenav.logo-size.spec.ts l. 166–178, and add @default to the showLogo and logoSize JSDoc (F-R2). Then re-run M3 and the r1-reset2 measure (expect 100 px, 100%), and compare the header and logo stories against the baseline. |
| 2026-12-08 10:11 | web-developer → ui-ux-designer | done | The must-fix is implemented as design.md D-8 / §2 (r1) specifies, and the gates are green, so the designer closes the review. | Review request 078 round 2 (F-R1, F-R2): stories navigation-sidenav--sidebar-first-layout, --sidebar-first-prominent-brand, --sidebar-first-collapsed, --custom-logo-with-sizes (shots in tmp/story-shots/078/r2-m3) and the reset check tmp/078/r2-reset.log; results in build.md Round 2. |
| 2026-12-08 10:13 | ui-ux-designer → release-manager | done | Round 2 closes F-R1 and F-R2 with measured evidence, every AC passes, and I found nothing outside this request. | Prepare the release for request 078 (3.57.0 per the owner decision in log.md). review.md has no open items, and the changelog needs no max-width note. |
| 2026-12-08 10:25 | release-manager → none | done | Release commit, CI, tag, publish run and docs deploy are all green. Only the owner's 2FA approval is left. | The owner approves the npm stage for 3.57.0 with 2FA (npm stage approve <id>). Afterwards /lc-release --verify 3.57.0 can check provenance. |
