# Release 079: @lifecorner/angular-ui-kit 3.58.0

- **Version:** 3.58.0 (minor, previous 3.57.0; npm lists up to 3.56.0, 3.57.0 is staged or awaiting approval)
- **Release commit:** see `git log` on `main` (`release: 3.58.0 — …`), branch `feat/3.58-table-action-loading-focus`

## Gates

Code unchanged since gate tree `bdc6e9d` (`git diff --quiet` on `libs tools` holds), so only build and pack ran; the rest is from build.md.

| Gate | Result |
|---|---|
| Unit tests (`--ci`) | 431 suites, 8106 passed, 8 skipped (build.md, bdc6e9d) |
| Lint | 0 errors, 159 warnings (= baseline) (build.md) |
| Production build | ok, dist version 3.58.0 (`tmp/079/rel-build.log`) |
| Tool tests | 23 / 23 (build.md) |
| Storybook build | ok (build.md) |
| Consumer check Angular 22 | PASS 22.3.2, 163 checks (build.md); Angular 21 and the matrix run in CI on `main` |
| Package contents (`npm pack --dry-run`) | 457 files (= 3.57.0), 1.7 MB packed / 8.3 MB unpacked (3.57.0: same); only the known `src/styles/*.spec.ts`, no stories; `icon-names.json` present |

## Open items

None: review.md round 1 has no findings; D-1 and D-2 accepted.

## Release through the pipeline

1. `git switch main && git merge --ff-only <branch>`, push, wait for CI
2. Annotated tag `v3.58.0` on the release commit, pushed alone
3. Public once the npm stage is approved with 2FA (`npm stage approve <id>`)

## For the requester

- **Install:** `npm install @lifecorner/angular-ui-kit@3.58.0` (public after the owner's approval)
- **Closes:** finance-intelligence quellen-2026-12-08 row 1 (page „Quellen“, V9-1)
- **Use it:**

```ts
columns/actions: [{ key: 'upload', label: 'Hochladen', icon: 'upload', loading: (row) => busyIds().has(row.id) }]
```

```ts
// after the upload dialog closes (needs idKey on the table)
this.table().focusAction(row.id, 'upload');
```

- **Stories:** `data-display-table--row-action-loading`, `data-display-table--row-action-loading-icon-only`
