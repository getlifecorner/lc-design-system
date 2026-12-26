# Release 091: @lifecorner/angular-ui-kit 4.0.0

- **Version:** 4.0.0 (major, previous 3.65.0; npm lists up to 3.65.0 and there is no `v4*` tag, so 4.0.0 is free)
- **Release commit:** `release: 4.0.0 — …` on `feat/4.0-prototype` (the tag points at it)
- **Owner decision:** 2026-12-26, after the result was shown to the owner: upload it and stage it on npm (`log.md`)

## Gates

All of them ran on the content of `82409a32`; after it only documents changed (`git diff --quiet 82409a32 -- libs/angular-ui-kit/src tools apps`). Details in `build.md`.

| Gate | Result |
|---|---|
| Unit tests | 544 suites, 9,466 passed, 8 skipped (one worker SIGSEGV on macOS; that file passes alone) |
| `neutral-content.spec.ts` with the final changelog | 39 of 39 |
| Lint | 0 errors |
| Production build | green, `dist/libs/angular-ui-kit/package.json` says 4.0.0 |
| Tool tests | 124 of 124 |
| Storybook build | green |
| Demo | build green, 16 prerendered pages, guard ok (121 of 123 components, 179 places) |
| Consumer check Angular 22.0 · 22 | 22.0.8: 182 of 182 · 22.3.4: 183 of 183 (4.0 no longer supports Angular 21) |
| Trusted Types · entries | 194 of 194 · 30 of 30 |
| Package contents (`npm pack --dry-run`) | 429 files, 2.1 MB packed, 9.7 MB unpacked (3.65.0: 463 files, 1.87 / 9.02 MB) |

**Public-repository check:** the added lines and the messages of every commit since 3.65.0 hold no credentials, no personal data and no name of a private project.

## Open items

| ID | Finding | Source | Route |
|---|---|---|---|
| 091-n1 … n12 | Known limits and wishes, one row each in `requests/BACKLOG.md` | `build.md` | backlog |
| 091-m1 | Not tried with a real screen reader yet | `build.md`, *Not checked* | the owner, with VoiceOver, before the npm approval |

Nothing goes to the queue. What waits in the inbox was found with 3.65; check each point against 4.0 first.

## Release through the pipeline

1. `git switch main && git merge --ff-only feat/4.0-prototype`, `git push origin main`, wait for *CI* and *Deploy Docs*
2. `design.lifecorner.de` answers (`index.json`, `/demo/`, `/mcp`), then the annotated tag `v4.0.0` on the release commit, pushed alone: starts `publish-npm.yml` (tests, build, `npm stage publish` with OIDC and provenance)
3. Public once the npm stage is approved with 2FA (`npm stage approve <id>`)

## For the requester

- **Install:** `ng update @lifecorner/angular-ui-kit@4` or `nx migrate @lifecorner/angular-ui-kit@4` (public after the owner's approval). Angular 22 and 3.65.0 first; apps on Angular 21 stay on 3.x.
- **What the command leaves:** `kit-4-migration.md` in the app lists each place that needs a decision, with file and line.
- **Gone:** `lc-character` and the horizon (take the files over from the tag `v3.65.0`), `lc-area-map`, and the components that joined a larger one. The guide lists them.
- **Use it:**

```css
:root { --lc-brand: #1f6f8b; }
```

- **Read first:** *Guides/Moving to 4.0* on design.lifecorner.de; demo: https://design.lifecorner.de/demo/
