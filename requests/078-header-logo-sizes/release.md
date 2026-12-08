# Release 078: @lifecorner/angular-ui-kit 3.57.0

- **Version:** 3.57.0 (minor, previous 3.56.0)
- **Release commit:** on `feat/3.57-header-logo-sizes`, fast-forwarded to `main` (hash in the commit log)

## Gates

Code unchanged since the gate tree `863697e` (`git diff --quiet 863697e -- libs tools` holds), so the results are from build.md.

| Gate | Result |
|---|---|
| Unit tests (`--ci`) | 430 suites, 8077 passed, 8 skipped (build.md; round 2 affected suites green); CI and the publish job run them again |
| Lint | 0 errors (build.md) |
| Production build | green, rerun here: 24.5 s, `dist/.../package.json` = 3.57.0 |
| Tool tests | 23/23 (build.md) |
| Storybook build | green (build.md) |
| Consumer check Angular 22 | PASS, 162 checks (build.md, round 1; round 2 was CSS only). 21 not run here; CI runs the full matrix on `main` |
| Package contents (`npm pack --dry-run`) | 457 files, 1.7 MB packed, 8.3 MB unpacked (3.56.0: 454 / 1.7 / 8.3); +3 files = the `internal/image` entry (fesm, map, types); no component specs or stories; the 8 `src/styles/*.spec.ts` files are the known glob leftovers; assets, styles, `icon-names.json` present |

## Open items

None. review.md (approved, round 2): F-R1 and F-R2 are closed; no open finding in review.md, design.md or build.md.

| ID | Finding | Source | Route |
|---|---|---|---|
| none | | | |

## Release through the pipeline

1. `git switch main && git merge --ff-only feat/3.57-header-logo-sizes`, `git push origin main` (this also pushes the 077 log commit 10fb402), wait for CI
2. The annotated tag `v3.57.0` on the release commit, pushed alone: starts `publish-npm.yml`
3. Public once the npm stage is approved with 2FA (`npm stage approve <id>`)

## For the requester

- **Install:** `npm install @lifecorner/angular-ui-kit@3.57.0` (public after the owner's approval)
- **Closes:** life-os T026 (logo sizes for custom logo sources); also fixes the sidenav lockup overflowing its rail (F-1)
- **Use it:**

```html
<lc-header logo="full" logoSrc="/brand/logo.svg" logoDarkSrc="/brand/logo-dark.svg"
           logoSrcWidth="400" logoSrcHeight="80" logoAlt="Acme" />
<lc-sidenav brandName="Acme" brandLogoSrc="/brand/logo.svg" brandLogoFit="natural"
            brandLogoSrcWidth="485" brandLogoSrcHeight="100" />
```

- **Stories:** `navigation-header--custom-logo-with-sizes`, `navigation-sidenav--custom-logo-with-sizes`; changed: `navigation-sidenav--sidebar-first-layout`, `navigation-sidenav--sidebar-first-prominent-brand`
