# Release 088: @lifecorner/angular-ui-kit 3.63.1

- **Version:** 3.63.1 (patch, previous 3.63.0; neither the registry nor the tags have 3.63.1)
- **Release commit:** see `git log` (`release: 3.63.1 — …`) on `fix/3.63.1-neutral-sample-content`, on top of the content commit `38c9eb7`; `origin/main` (a6cb636) is an ancestor of the branch, so no rebase. Local `main` is two commits ahead of `origin/main` (`6ff8dfb` log 087, `9afa40a` the rule in CLAUDE.md), both ancestors of the branch; the fast-forward pushes them too

## Gates

The code (`libs`, `tools`) is unchanged since the developer's gate commit `c9068c1`: `git diff --stat c9068c1 -- libs tools` is empty before the release edits, and afterwards shows only `CHANGELOG.md` and `package.json`, the release itself. So the gates of `build.md` stand. This step ran the guard spec again (the changelog got its new section), the build and the pack check.

| Gate | Result |
|---|---|
| Unit tests (`--ci`) | 482 suites, 8,775 passed, 8 skipped (on `c9068c1`; the guard `neutral-content.spec.ts` adds 29; *select.groups* and *tooltip.description* lost a worker to SIGSEGV in the full run and pass alone, 20 tests). This step: `neutral-content.spec.ts` green with the 3.63.1 section (`tmp/088/guard-release.log`) |
| Lint | 0 errors, 159 warnings (= 3.63.0) |
| Production build | green; `dist/libs/angular-ui-kit/package.json` says 3.63.1 (this step, `tmp/088/build.log`, 12.8 s) |
| Tool tests | 26 of 26 (on `c9068c1`) |
| Storybook build | green, 1,595 entries, only `sample-company--docs` is new (on `c9068c1`) |
| Consumer check Angular 21.0 · 21 · 22.0 · 22 | Not run here: no rendered output changed (build.md AC-15: 186 files identical without comments, 38 templates with every comment emptied). CI runs the matrix on `main` before the tag |
| Package scan | `tmp/story-shots/088/r2/package-scan.mjs` on this build: 0 hits in the package, 0 in the source maps (this step) |
| Package contents (`npm pack --dry-run`) | 454 files (= 3.63.0), 1.76 MB packed (1,755,035 bytes), 8.47 MB unpacked (3.63.0: 8.48 MB; `tmp/088/pack.json`). 0 `.spec.ts` and stories; 41 asset files, 17 style files and `icon-names.json` in; no entry added or gone |

## Open items

No open `must-fix` or `should-fix`. `review.md` round 3 approved; its findings 10 to 12 are nits and go to `requests/BACKLOG.md`. Nothing is routed `queue`.

| ID | Finding | Source | Route |
|---|---|---|---|
| 088-n1 | Sample content: the founder pushes commits and the landscape architect merges a pull request in the `tabs`, `notification-center`, `kanban-board` and `timeline` stories; the roles of the team don't fit it | review.md finding 10 | backlog |
| 088-n2 | `CHANGELOG.md`, 3.16.0 intro: "a page that connects accounts", the last trace of that flow; neutral wording is given in the review | review.md finding 11 | backlog |
| 088-n3 | `combobox.component.html:3` cites "(compat probe-330)" in a comment that ships; `neutral-content.spec.ts:7` has one comment line of about 115 characters | review.md finding 12 | backlog |

`design.md` and `build.md` have no open finding of their own: the eight deviations of `build.md` were confirmed in `review.md` round 1.

## Release through the pipeline

1. `git switch main && git merge --ff-only fix/3.63.1-neutral-sample-content`, then `git push origin main`, and wait for CI
2. The annotated tag `v3.63.1` on the release commit, pushed alone: starts `publish-npm.yml` (tests, build, `npm stage publish` with OIDC and provenance)
3. Public once the npm stage is approved with 2FA (`npm stage approve <id>`)

## For the requester (owner)

- **Install:** `npm install @lifecorner/angular-ui-kit@3.63.1` (public after your approval)
- **Closes:** the owner decision of 2026-12-20 (*Neutral examples*, CLAUDE.md); no gap IDs
- **What changes for you:** the stories, the docs pages, the JSDoc in the typings and the MCP, both READMEs and the changelog name no consuming project and show one invented company, Farnholm (German and English). Where a text says where a feature comes from, it gives only the version ("since 3.40"). The new page *Sample Company* holds the names. A later demo app can take its content from that page.
- **Use it:**

```html
<lc-avatar name="Marlene Lindqvist"></lc-avatar>
<lc-avatar name="Ben Ito"></lc-avatar>
```

- **Stories:** `sample-company--docs` (new, the page *Sample Company*); every other story ID is unchanged
- **Note:** the guard `neutral-content.spec.ts` fails a story, a JSDoc comment, a style file, a template comment or a changelog line that names a consuming project (`path:line [key] text`), so the next requests keep the rule. The 087 follow-up in the inbox writes its stories with the names from the new page.
