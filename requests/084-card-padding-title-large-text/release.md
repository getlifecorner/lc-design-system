# Release 084: @lifecorner/angular-ui-kit 3.60.1

- **Version:** 3.60.1 (patch, previous 3.60.0)
- **Release commit:** see `git log` (`release: 3.60.1 — …`) on `fix/3.60.1-card-padding-title-large-text`, then fast-forwarded to `main`

## Gates

The code (`libs`, `tools`) is unchanged since `21c0dbf`, so the gates of `build.md` → *Gates* (round 5) stand; this step ran the build and the pack check again with the new version.

| Gate | Result |
|---|---|
| Unit tests (`--ci`) | 449 suites, 8418 passed, 8 skipped, 0 failed (on `21c0dbf`) |
| Lint | 0 errors, 159 warnings (unchanged) |
| Production build | green; `dist/libs/angular-ui-kit/package.json` says 3.60.1 (this step) |
| Tool tests | 23 of 23 |
| Storybook build | green |
| Consumer check Angular 21.0 · 21 · 22.0 · 22 | Angular 22.3.3 PASS, 172 checks, on `21c0dbf` (the compat run of round 5, `--only=22`); the full matrix runs in CI on `main` before the tag |
| Package contents (`npm pack --dry-run`) | 462 files, 1.8 MB packed, 8.4 MB unpacked (3.60.0: 461 files, 1.7 MB, 8.4 MB); assets, styles and `icon-names.json` in; no component specs or stories; style specs `src/styles/*.spec.ts` are in, as before (B3) |

## Open items

| ID | Finding | Source | Route |
|---|---|---|---|
| B-1 | `lcTooltip` on the first `--on-icons` button at 360 px, 200 % text ends 3.1 px past the screen edge; text whole | review round 5 | backlog (084-B1) |
| B-2 | `lc-empty-state iconTone="primary"` at 200 %: circle doubles, icon stays 24 px; decorative | review round 5 | backlog (084-B2) |
| B-3 | 11 style specs, 21 kB new, ship in the package | release pack check | backlog (084-B3) |

No `queue` item: no `must-fix` or `should-fix` is open (F-1 to F-17 closed).

## Release through the pipeline

1. `git switch main && git merge --ff-only <branch>`, then `git push origin main` (also carries the 083 log commit `7c93721`), and wait for CI
2. The annotated tag `v3.60.1` on the release commit, pushed alone: starts `publish-npm.yml`
3. Public once the npm stage is approved with 2FA (`npm stage approve <id>`)

## For the owner

1. Some demo stories look different at 100 % text (review round 3): stories were corrected (dead `iconLeft`, `iconBefore`, `variant="outlined"` attributes, tooltip and empty-state rows now wrap), so their shots changed. The components render as before at 100 % text.
2. `lc-empty-state` was fixed although outside the spec's scope (review round 4, F-14: a long heading or e-mail address ran 155 and 175 px past the component at 200 % text, a WCAG 1.4.4 failure older than this request). It met the condition of no change at 100 % text: 0 of 3,840 old/new pairs moved.

## For the requester

- **Install:** `npm install @lifecorner/angular-ui-kit@3.60.1` (public after the owner's approval)
- **Closes:** life-os G-WP6, G-WP7
- **Use it:** nothing to change. At 200 % text on a phone an `lc-card padding="lg"` in an `lc-container` now has a 246 px text column at 360 px (was 134) and 206 px at 320 px (was 94):

```html
<lc-container>
  <lc-card padding="lg" title="Nachricht gesendet">…</lc-card>
</lc-container>
```

- **Stories:** `components-card--page-card-large-text`, `components-card--density-paddings-large-text`, `feedback-next-step-card--field-large-text`, `components-card--heads-large-text`, `charts-stat-trend--large-text`, `feedback-empty-state--state-page-large-text`
