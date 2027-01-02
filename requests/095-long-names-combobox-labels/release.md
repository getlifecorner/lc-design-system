# Release 095: @lifecorner/angular-ui-kit 4.3.1

- **Version:** 4.3.1 (patch, previous 4.3.0; no API break, no new dependency, peer range `^22.0.0`)
- **Release commit:** `release: 4.3.1` on `fix/4.3.1-long-names-combobox-labels`, then `main`; code `0586011f`

## Gates

| Gate | Result |
|---|---|
| Unit tests (`--ci`, with the changelog) | 672 of 674 suites, 12,070 passed, 8 skipped; 2 suites lost their Jest worker (SIGSEGV), run alone 13 of 13 and 24 of 24 passed |
| Lint · typecheck | 0 errors · green (`build.md`, `0586011f`) |
| Production build | green; `dist/libs/angular-ui-kit/package.json` says 4.3.1 |
| Tool tests | 140 of 140 (`build.md`) |
| Storybook build · axe | green, 1,795 stories · 0 violations in 152 chart views (`build.md`) |
| Demo | `demo:build`, `demo:guard`, `guard --html` green (`build.md`) |
| Consumer check Angular 22.0 · 22 | green · green (22.0.8 in this run; 22.3.4 in `build.md`) |
| `check-entries.mjs` · `check-trusted-types.mjs` | 34 of 34 · 194 of 194 (`build.md`) |
| Package contents (`npm pack --dry-run`) | 438 files, 2.3 MB packed, 10.6 MB unpacked (4.3.0: the same); no spec or story file; `icon-names.json`, styles and assets in |

Both READMEs are unchanged: no new component and no "New in" line.

## Open items

No `must-fix` is open and none of the code of this version. The two `queue` rows are older faults, rarer than in 4.3.0.

| ID | Finding | Source | Route |
|---|---|---|---|
| R-4-1 | `lc-bar-chart`: the value of a high first column lies on a number of the y axis (19 of 1,440 random views; 4.3.0: 52); `valueOnTick` is asked only for crowded or enlarged text | review.md round 4 | queue (should-fix) |
| R-4-2 | `lc-stacked-bar-chart`, mostly `variant="plain"`: the first or last total passes the side edge, up to 21 px ("1.180.833 €"); in `lc-card padding="none"` at 440 px 4.3 px are cut. Cure: an outer total moves in until it ends at the edge | review.md round 4 | queue (should-fix) |
| R-4-3 | Values of the step keep only 1 px beside each other at the same height (backlog 095-n1) | review.md round 4 | backlog |
| R-4-4 | Docs page of `lc-table` paints after 18 to 35 s (backlog 095-n2) | review.md round 4 | backlog |

Closed without a route: an added value 3.4 px beside a bold total, and a total 0 to 1 px under the top edge over its own column (`review.md`, round 4, accepted). 094-n7 ends as an engine limit of WebKit (AC-15), named in its story.

## Release through the pipeline

1. `git switch main && git merge --ff-only fix/4.3.1-long-names-combobox-labels`, `git push origin main`, wait for CI
2. The annotated tag `v4.3.1` on the release commit, pushed alone: starts `publish-npm.yml` (tests, build, `npm stage publish` with OIDC and provenance)
3. Public once the npm stage is approved with 2FA (`npm stage approve <id>`)

Run IDs and the stage ID come after the push, so they are in the release-manager's reply, not in this commit.

## For the requester (owner: backlog 094-n1 to 094-n7 and the follow-up of 094 AC-19)

- **Install:** `npm install @lifecorner/angular-ui-kit@4.3.1` (public after the owner's approval)
- **Use now:** long names under `lc-bar-chart` no longer touch; field labels break at 200 % text; a closed `lc-combobox` takes nothing unseen; the collapse button of `lc-sidenav` stays in its rail; docs tables scroll in their own box. Nothing has to change in an app.
- **Closes:** 094-n1 to 094-n6, 094-n7 (as a known limit), the bar chart follow-up of 094 AC-19. No gap IDs of a consumer.

```html
<lc-bar-chart ariaLabel="Hours by project" [data]="hours" />
<lc-bar-chart ariaLabel="Hours by project" orientation="horizontal" [data]="hours" /> <!-- many long names -->
```

- **Stories:** `charts-bar-chart--many-long-names`, `charts-bar-chart--many-long-names-de`, `charts-stacked-bar-chart--twelve-months`; demo: https://design.lifecorner.de/demo/
