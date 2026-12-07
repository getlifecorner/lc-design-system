# Release 075: @lifecorner/angular-ui-kit 3.54.0

- **Version:** 3.54.0 (minor, previous 3.53.0)
- **Release commit:** see `git log` (`release: 3.54.0 — …`) on `feat/3.54-card-list-description-list`, then fast-forwarded to `main`

## Gates

Code unchanged since the developer's gate commit `19d9d68` (`git diff --stat 19d9d68 -- libs tools` is empty), so only build and pack ran again (Node 24.21.0). The rest comes from build.md.

| Gate | Result |
|---|---|
| Unit tests (`--ci`) | 418 suites, 7867 passed, 8 skipped (build.md, `19d9d68`) |
| Lint | 0 errors (build.md) |
| Production build | green, 127 entry points per build.md; rerun 18.1 s, `dist` version 3.54.0 (`tmp/075/build.log`) |
| Tool tests | 22/22 (build.md; `tools/` unchanged) |
| Storybook build | green (build.md) |
| Consumer check Angular 21.0 · 21 · 22.0 · 22 | 22.3.2 PASS (147 checks), 21.0 PASS (146) per build.md; CI runs the matrix again on `main` |
| Package contents (`npm pack --dry-run`) | 444 files, 1.7 MB packed / 8.1 MB unpacked (3.53.0: 444, 1.7 / 8.1); no stories or lib specs; the 9 known `src/styles/*.spec.ts` are packed as before; `icon-names.json` present (`tmp/075/pack.log`) |

## Open items

None. Review round 2 is approved; F-1 is fixed and DV-1 / DV-2 are agreed. No open finding in review.md, design.md or build.md, so there is no `queue` item and no `BACKLOG.md` row. The 5 life-os inbox items (G-OP1, G-OP4, G-OP8, G-OP11, G-OP12) are not part of 075 and stay in `tmp/lc-request/inbox/` for 3.55.0.

## Release through the pipeline

1. `git switch main && git merge --ff-only feat/3.54-card-list-description-list`, then `git push origin main` (also pushes the 074 log commit `eae8e4d`), and wait for CI
2. The annotated tag `v3.54.0` on the release commit, pushed alone: starts `publish-npm.yml`
3. Public once the npm stage is approved with 2FA (`npm stage approve <id>`)

## For the requester

- **Install:** `npm install @lifecorner/angular-ui-kit@3.54.0` (public after the owner's approval)
- **Closes:** finance-intelligence designsprache-2-prove-2026-12-07 rows 1–3 (card `focusTitle()`, template-row chevron, `badgeIcon`)
- **Use it:**

```ts
// Row 1: after the snapshot was released and the card content changed
afterNextRender(() => this.card().focusTitle(), { injector: this.injector });
```

```html
<!-- Row 2: template rows end with the kit chevron; drop your own chevron -->
<lc-list [items]="rows" [clickable]="true" [showChevron]="true">
  <ng-template lcListItem let-item>…</ng-template>
</lc-list>
```

```ts
// Row 3: a symbol in the badge (register the icon as for any lc-icon)
{ term: 'Herkunft', badge: 'Freigegeben', badgeVariant: 'success', badgeIcon: 'rosette-discount-check' }
```

- **Stories:** `Components/Card` *Focus Title After Action*, `Data Display/List` *Template Chevron Rows*, `Components/Description List` *Badge Icons (DE)* (ids as in design.md §8).
