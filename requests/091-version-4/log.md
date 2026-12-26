# Log 091: Version 4.0

Built in one interactive session with the owner on a branch of its own, outside the agent pipeline.

## Owner decisions

- 2026-12-23: the look (design.md), Angular 22 only, the character and the horizon leave the kit, build it locally.
- 2026-12-23: release 4.0 → yes, after all components have the 4.0 look, the demo app is redesigned, and the owner has seen the result.

- 2026-12-25: a band in `warning` and the accents 2 and 4 are amber and orange. The slate they had for a few days was a change of the build, not a decision.
- 2026-12-25: `lc-area-map` leaves the kit; no application uses it.
- 2026-12-25: names that still differ and doubled components are settled in 4.0, not later, because each of them breaks an application once.
- 2026-12-26: a second round of names after an independent review, for the same reason: flags that show something, `(clicked)` on a card and a chip, sides, the `id` of a table action, and 41 CSS hooks.
- 2026-12-26: paddings, places and arrow keys follow the reading direction. Code, digits and time stay from left to right.
- 2026-12-26: the final review measured every story for clicks, popups, forced colours and text at 200 %. What it found is fixed in 4.0, also where 3.65 had the same fault (the list of `lc-select` outside the window, marks lost in forced colours).
- 2026-12-26: the finished version was shown to the owner, who released it: upload 4.0.0 and stage it on npm.

## Handoffs

| Time | From → to | Status | Reason | Task |
|---|---|---|---|---|
| 2026-12-26 08:40 | owner session → release-manager | done | The owner released 4.0.0; all gates are green on 82409a32 and only documents changed since. | Push `main`, wait for CI and Deploy Docs, check the host, then push the tag `v4.0.0` and watch the publish run until the package is staged. |
| 2026-12-26 08:57 | release-manager → none | done | `main` pushed once (`6c493cb2`), CI (51916941388) and Deploy Docs (51916941412) green, the docs, demo and MCP answer, tag `v4.0.0` on `6c493cb2`, the publish run (51917939215) staged the package. | The owner approves the stage `e30cec1f-3551-4442-b985-d89ecac01142` with 2FA; then `/lc-release --verify 4.0.0` checks the provenance. |
