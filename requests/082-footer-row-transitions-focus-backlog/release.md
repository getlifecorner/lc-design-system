# Release 082: @lifecorner/angular-ui-kit 3.59.0

- **Version:** 3.59.0 (minor, previous 3.58.1)
- **Release commit:** see `git log` (`release: 3.59.0 — …`) on `feat/3.59-footer-row-transitions-focus-backlog`, fast-forwarded to `main`

## Gates

`git diff --stat aa50ae5 -- libs tools` is empty: the gates of build.md round 10 (and r8 for the rest) hold; only the release files changed.

| Gate | Result |
|---|---|
| Unit tests (`--ci`) | 440 suites, 8282 passed, 8 skipped (build.md r10; `checkbox.readonly` worker SIGSEGV, 17/17 alone) |
| Lint | 0 errors, 159 warnings (baseline 159) |
| Production build | ok after the version bump (release run, 10.5 s); `dist` says 3.59.0 |
| Tool tests | 23/23 (r8, `tools/` unchanged since) |
| Storybook build | ok (r8, 144 shots, axe 0 except obs. 16, fixed in r9: axe 0 in 8) |
| Consumer check Angular 22 | PASS, 167 checks, 0 missing (r8). 21.0, 21 and 22.0 not run: run by CI on `main` |
| Package contents (`npm pack --dry-run`) | 461 files, 1.7 MB packed, 8.4 MB unpacked (3.58.1: 457 files, 8.29 MB unpacked; +4 = `disclosure` entry, +1 styles spec glob accident); no stories or component specs; assets, styles, `icon-names.json` present |

## Open items

| ID | Finding | Source | Route |
|---|---|---|---|
| 082-n1 | On an `lc-hero` band the `lc-select` panel, `lc-switch`, `lc-datepicker`, `lc-combobox`, `lc-number-input`, `lc-search-input` keep the page palette (listed as Known in the changelog) | build.md O2a | queue (inbox 20261209-132129, owner: next bundle) |
| 082-n2 | Raw colours left in stories (13 named white/black, 1 `#fafafa`, 8 coloured demo borders; axe 0, decoration) | build.md deviation 12, review r6 N-5 | queue (inbox 20261209-132129, owner: next bundle) |

Everything else named in review.md, design.md and build.md (T-1, N-1 to N-6, O-2, O2a, O9, O13, X-1, observations 9–16, 054-n2, 080-n1) is fixed in this release. 054-n2 and 080-n1 were deleted from `requests/BACKLOG.md` by the spec-writer. No `queue` items.

## Release through the pipeline

1. `git switch main && git merge --ff-only <branch>`, then `git push origin main` (also pushes the log commits for 080 and 081), and wait for CI
2. The annotated tag `v3.59.0` on the release commit, pushed alone: starts `publish-npm.yml`
3. Public once the npm stage is approved with 2FA (`npm stage approve <id>`)

## For the requester

- **Install:** `npm install @lifecorner/angular-ui-kit@3.59.0` (public after the owner's approval)
- **Closes (life-os):** kit-gap-footer-row, G-OP28 (FAQ disclosure), UX review 2026-12-08 header tab order, 080-s1…s3 (hero focus rings), hero band text contrast (O-2, O2a).
- **Use it:**

```html
<lc-footer layout="row" [sections]="sections" copyright="© 2026 LifeCorner" />

<lc-disclosure-group variant="outlined">
  <lc-disclosure summary="Is my data safe?" headingLevel="3">Yes. Everything stays in the EU.</lc-disclosure>
</lc-disclosure-group>

<lc-avatar name="David Park" status="online" [statusLabels]="{ online: 'online' }" />
```

  `import { FooterComponent } from '@lifecorner/angular-ui-kit/footer'`, `DisclosureComponent, DisclosureGroupComponent` from `…/disclosure`. Header: nothing to change. Tests that query `nav.lc-header__nav` take the visible one. Check visual baselines of forms with `lc-textarea` and of status avatars.
- **Stories:** `layout-footer--row`, `--row-variants`, `--row-gutter`, `--row-large-text`, the disclosure stories (`components-disclosure--*`, 7), `layout-hero--text-on-the-band`, `layout-hero--fields-on-the-band`, `layout-hero--focus-ring-on-every-variant`, `form-textarea--helper-and-counter-de`, avatar *Status Labels (DE)* and *Status Sizes* on design.life-cockpit.de.

## Runs (recorded by the dispatcher)

| Step | Result |
|---|---|
| CI on release commit `a399dd4` | run 48240940994: failure (compat 21.0, 21, 22.0: the lc-disclosure row expected `open=""`) |
| Fix `e0852b7` (tools/compat only, libs identical) | compat 21.0/21/22.0 = 166, 22 = 167 checks, PASS; test:tools 23/23 |
| CI on `e0852b7` | run 48311994737: success |
| Tag `v3.59.0` on `e0852b7` (owner: "Fix, dann 3.59.0 taggen") | publish run 48313135418: success, package staged; Deploy Docs 48311994766 and 48313135184: success |
| npm stage | waiting for the owner: `npm stage list @lifecorner/angular-ui-kit`, then `npm stage approve <id>` (2FA) |
