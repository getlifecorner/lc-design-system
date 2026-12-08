# Release 077: @lifecorner/angular-ui-kit 3.56.0

- **Version:** 3.56.0 (minor, previous 3.55.0)
- **Release commit:** see `git log` (`release: 3.56.0`) on `feat/3.56-button-short-label`

## Gates

Developer gates from build.md (libs/tools tree 071eea1; S-2 on ce70114 = JSDoc, `//` comments and one spec assertion, so compiled CSS and templates are unchanged). `git diff --stat ce70114 -- libs tools` is empty apart from the version and changelog of this release. Build and pack rerun here.

| Gate | Result |
|---|---|
| Unit tests (`--ci`) | 428 suites, 8020 passed, 8 skipped (build.md; `verification-code-input` 35/35 alone, known worker SIGSEGV); S-2: overflow-wrap 10/10, hero 121 |
| Lint | 0 errors |
| Production build | OK (17.7 s, Node 24.21), `dist` version 3.56.0 |
| Tool tests | 22/22 |
| Storybook build | OK |
| Consumer check Angular 21.0 · 21 · 22.0 · 22 | PASS on 21.0.9, 21.2.27, 22.0.8 (159 checks each) and 22.3.2 (160) |
| Package contents (`npm pack --dry-run`) | 454 files, 1.7 MB packed / 8.3 MB unpacked (3.55.0: 454, 1.7 / 8.2 MB); no stories or component specs; `icon-names.json` present |

## Open items

None: S-1, E-1, S-2, N-1, N-2 are fixed in this release. Known limit, already in the changelog: at 320 px or 200 % text the header end group still takes a second row (AS-31).

| ID | Finding | Source | Route |
|---|---|---|---|

## Release through the pipeline

1. Release commit, `git switch main && git merge --ff-only`, `git push origin main` (also pushes the 076 log commit cbbd354), wait for CI
2. Annotated tag `v3.56.0` on the release commit, pushed alone
3. Public once the npm stage is approved with 2FA (`npm stage approve <id>`)

## For the requester

- **Install:** `npm install @lifecorner/angular-ui-kit@3.56.0` (public after the owner's approval)
- **Closes:** G-OP17, G-OP19, G-OP22 (part 1, the lazy header menu, shipped in 3.55.0)
- **Use it:**

```html
<lc-header>
  <div slot="end">
    <a lcButton variant="inverse-ghost" size="sm" href="/en"
       shortLabel="EN" aria-label="Open this page in English, EN">English</a>
    <a lcButton variant="inverse" shortLabel="Warteliste" href="#waitlist">Auf die Warteliste</a>
  </div>
</lc-header>
```

German row at 1024 px: `lc-header { --lc-header-nav-link-padding-x: var(--spacing-2); }`.

- **Stories:** `components-button--short-label`, `components-button-link--short-label`, `components-button--inverse-ghost`, `components-button-link--inverse-ghost`, `layout-hero--text-link-on-every-band`, `navigation-header--public-site-with-short-labels`, `navigation-header--on-a-dark-band`, `navigation-header--one-row-at-1024-de`
