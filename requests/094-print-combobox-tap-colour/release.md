# Release 094: @lifecorner/angular-ui-kit 4.3.0

- **Version:** 4.3.0 (minor, previous 4.2.0; no API break, no new dependency, peer range `^22.0.0`)
- **Release commit:** `release: 4.3.0` on `feat/4.3-print-combobox-tap-colour`, then `main`

## Gates

| Gate | Result |
|---|---|
| Unit tests | 668 of 669 suites, 11,925 passed, 8 skipped; the 669th (`stepper.component.spec.ts`) was a crashed Jest worker (SIGSEGV), 40 of 40 passed alone |
| Lint · typecheck | 0 errors · green (`build.md`, `90bcf01a`; only `colors.mdx` changed after it) |
| Production build | 12.2 s with the new version; `dist/libs/angular-ui-kit/package.json` says 4.3.0 |
| Tool tests | 140 of 140 (`build.md`) |
| Storybook build | green, 1,792 stories (4.2.0: 1,771; 21 new, none gone); 63 differ from 4.2.0, each with a cause (`build.md`) |
| axe, stories | 388 views in `build.md` and 1,252 more (313 stories of the changed components): 0 violations |
| Demo | `demo:guard` green (`build.md`); 128 browser views: sideways overflow 0, axe 0, no foreign or failed request, console empty |
| Consumer check Angular 22.0 · 22 | green: 22.0.8 (before the version bump, same code) · 22.3.4 (`build.md`) |
| `check-entries.mjs` · `check-trusted-types.mjs` | 34 of 34 · 194 of 194 (`build.md`) |
| Release files | with the final changelog: `neutral-content` 39 of 39, `bundle-size` 3 of 3, `entries` 8 of 8 |
| Package contents (`npm pack --dry-run`) | 438 files (4.2.0: 438), 2.3 MB packed, 10.6 MB unpacked (4.2.0: 2.24 / 10.53 MB); no spec or story file; `icon-names.json`, styles and assets in |

## Open items

No `must-fix` and no `should-fix` of the reviews is open. The touching names in `lc-bar-chart` (`review-wp2.md`) already lie in the inbox (`20270101-004843-bar-chart-long-names`).

| ID | Finding | Source | Route |
|---|---|---|---|
| 094-n1 | Docs page *Surfaces* 67 px too wide at 360 px | review-wp1.md R-1-8 | backlog |
| 094-n2 | Long field labels at 200 % text reach into the next column | review-wp3.md R-3-5 | backlog |
| 094-n3 | `loadOptions` list after leaving a `startAtChoice` or `showArrow` combobox | review-wp3.md R-3-6 | backlog |
| 094-n4 | Closed combobox: arrows move an unseen highlight | review-wp3.md R-3-7 | backlog |
| 094-n5 | Collapse button 88 px on a 66 px rail at 200 % | review-wp4.md R-4-3 | backlog |
| 094-n6 | Comment of `PipelineOrientation` | build.md | backlog |
| 094-n7 | `lc-pipeline` `narrow-de` 12 px out in WebKit, as in 4.2.0 | build-wp2.md | backlog |

## Release through the pipeline

1. `git switch main && git merge --ff-only feat/4.3-print-combobox-tap-colour`, `git push origin main`, wait for CI
2. The annotated tag `v4.3.0` on the release commit, pushed alone: starts `publish-npm.yml` (tests, build, `npm stage publish` with OIDC and provenance)
3. Public once the npm stage is approved with 2FA (`npm stage approve <id>`)

## For the requester

**Install:** `npm install @lifecorner/angular-ui-kit@4.3.0` (public after the owner's approval). The changelog of 4.3.0 (`get_changelog`) names every change that looks different without a change of yours under *Changed* and *Fixed*.

### For finance-intelligence (FI-18)

- A tap on a phone shows 10 % of your own colour instead of the browser's blue or grey, on interactive cards and linked rows too. Nothing to set; `--lc-tap` changes the tint.
- **Closes:** FI-18. Docs: the token pages on https://design.lifecorner.de; demo: https://design.lifecorner.de/demo/

```scss
:root { --lc-tap: color-mix(in srgb, var(--lc-mark) 14%, transparent); }  /* only if the default doesn't suit */
```

### For the owner (the 27 rows of the backlog of 4.2.0)

- Paper reads the same with and without background graphics; a combobox can start at its choice; `lc-pipeline` finds its direction; a click beside an open list closes only the list; more parts hold at 200 % text.

```html
<lc-combobox label="Cost centre" [options]="costCentres" [(value)]="costCentre" startAtChoice />
<lc-pipeline orientation="auto" [steps]="steps" />
<lc-sidenav-placeholder showCollapseToggle />   <!-- as on lc-sidenav -->
```

- **Closes:** FI-18 and backlog 093-n1 to 093-n27.
- **Stories:** `form-combobox--start-at-choice-de`, `components-pipeline--auto-in-columns`, `navigation-sidenav-placeholder--collapse-toggle`.

## Outcome (written after the tag, so not in the release commit)

| Step | Run | Result |
|---|---|---|
| CI on `d1bb2969` | 53063496258 | green, about 8 min |
| Deploy Docs on `d1bb2969` | 53063496212 | green; `index.json` lists the three story IDs, `/demo/` 200, `/mcp` answers `tools/list` |
| Tag `v4.3.0` on `d1bb2969` | pushed alone | confirmed by `git fetch --tags` |
| Publish to npm | 53064495882 | green, about 6 min |

**npm stage ID: `6a691006-1f28-4028-bf46-aa3c748defc6`** (from the run log). Public once the owner approves it: `npm stage approve 6a691006-1f28-4028-bf46-aa3c748defc6`.
