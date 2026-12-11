# Release 083: @lifecorner/angular-ui-kit 3.60.0

- **Version:** 3.60.0 (minor, previous 3.59.0)
- **Release commit:** see the tag `v3.60.0` (on `feat/3.60-focus-methods-chevrons-button-horizon`, fast-forwarded to `main`)

## Gates

| Gate | Result |
|---|---|
| Unit tests (`--ci`) | 448 suites, 8378 passed, 8 skipped (developer, r2, commit `eeef40c`; libs and tools unchanged since) |
| Lint | 0 errors, 159 warnings (baseline 159) (same) |
| Production build | green, 73 s with a cold cache; `dist/.../package.json` = 3.60.0 |
| Tool tests | 23 / 23 (same) |
| Storybook build | green (same) |
| Consumer check Angular 21.0 · 21 · 22.0 · 22 | PASS on all four (21.0.9, 21.2.27, 22.0.8, 22.3.3), run on the final tree (`tmp/083/compat.log`) |
| Package contents (`npm pack --dry-run`) | 461 files, 1.7 MB packed / 8.4 MB unpacked (3.59.0: 461 files, 8.37 MB); no component specs or stories; 10 `src/styles/*.spec.ts` as before; assets, styles and `icon-names.json` present |

## Open items

None. Review round 2 approved with no open finding; F-1…F-4 of round 1 were fixed in this version (owner rule). No row for `requests/BACKLOG.md`.

| ID | Finding | Source | Route |
|---|---|---|---|
| none | | | |

## Release through the pipeline

1. `git switch main && git merge --ff-only <branch>`, then `git push origin main` (also carries `aff0f38`, the 082 log commit), and wait for CI
2. The annotated tag `v3.60.0` on the release commit, pushed alone: starts `publish-npm.yml`
3. Public once the npm stage is approved with 2FA (`npm stage approve <id>`)

## For the requester

- **Install:** `npm install @lifecorner/angular-ui-kit@3.60.0` (public after the owner's approval)
- **Closes:** life-os G-WP1, G-WP3; finance-intelligence regeln/app-shell/cockpit/services/datenlandkarte-build 2026-12-1x; finligence datenlandkarte-prove / services-prove 2026-12-10; 082-n1, 082-n2; time-de story placement. Check the baselines of labelled `lc-switch`es (label now after the track by default; `labelPosition="left"` keeps the 3.59 look).
- **Use it:**

```html
<lc-button fullWidth="mobile">Join the waitlist</lc-button>
<lc-list [items]="rows" showChevron reserveChevron />
<lc-switch label="Notify me" labelPosition="right" />
```

```ts
timeline().focusItem(0);   // after "Show more"
pageHeader().focusTitle(); // after "Try again"
```

- **Stories:** `components-button--flush-link-height`, `layout-hero--controls-on-the-band`, `form-datepicker--time-de` and the 10 new stories of design §8 (timeline, page header, card, switch, list, button, description list).
