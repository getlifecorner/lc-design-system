# Release 080: @lifecorner/angular-ui-kit 3.58.1

- **Version:** 3.58.1 (patch, previous 3.58.0)
- **Release commit:** see `git log` on `main`, `release: 3.58.1 — focus ring of a primary button on an lc-hero band`

## Gates

| Gate | Result |
|---|---|
| Unit tests (`--ci`) | 432 suites, 8121 passed, 8 skipped (developer, gate tree 2fdddcd; `git diff --quiet 2fdddcd -- libs tools` holds) |
| Lint | 0 errors (developer) |
| Production build | green, 10.4 s, `dist/libs/angular-ui-kit/package.json` = 3.58.1 (release run) |
| Tool tests | 23 / 23 (developer) |
| Storybook build | green; 328 / 328 story shots identical to 3.58.0 (developer) |
| Consumer check Angular 21.0 · 21 · 22.0 · 22 | 22: PASS (developer, 22.3.2); 21 left to CI on `main` |
| Package contents (`npm pack --dry-run`) | 457 files, 1.7 MB packed / 8.3 MB unpacked (= 3.58.0); no specs of components or stories; `icon-names.json` present |

## Open items

| ID | Finding | Source | Route |
|---|---|---|---|
| 080-s1 | Secondary, outline, ghost, danger, warning, info and link buttons on a dark `lc-hero` band keep the primary-500 ring, 1.05–2.03:1 (WCAG 1.4.11); only documented ("use `inverse*`") | review finding 1 (design §4 L-3, pre-existing) | queue |
| 080-s2 | Primary button directly on the band inside `[hero-media]` keeps the default ring, 1.05–2.03:1 | review finding 2 (L-2, pre-existing) | queue |
| 080-s3 | Primary button on a light surface (white card) in the hero body or footer gets a white ring on white, 1:1 (new with 3.58.1; no kit story or life-os page has it) | review finding 3 (L-1) | queue |
| 080-n1 | Design §5 quotes rounded contrast values (5.21, 13.18, 14.68, 7.56, 8.87), spec, story and changelog the floored ones (5.20, 13.17, 14.67, 7.55, 8.86); minimums equal. Keep the floored ones | review finding 4 | backlog |

Findings 080-s1..s3 share one root (the band ring is chosen per variant, not per surface): bundle them in one follow-up (see review.md, after the findings table).

## Release through the pipeline

1. `git switch main && git merge --ff-only <branch>`, then `git push origin main`, and wait for CI
2. The annotated tag `v3.58.1` on the release commit, pushed alone: starts `publish-npm.yml`
3. Public once the npm stage is approved with 2FA (`npm stage approve <id>`)

Needed by 2026-12-09 evening (life-os go-live 2026-12-10), otherwise life-os ships `variant="inverse"` on the hero CTA.

## For the requester

- **Install:** `npm install @lifecorner/angular-ui-kit@3.58.1` (public after the owner's approval)
- **Closes:** life-os kit-gap-hero-focus-ring. The `variant="inverse"` fallback on the hero CTA can go; no local override is needed.
- **Use it:** no change in your template.

```html
<lc-hero color="aurora" edge="curve" grid>
  <a lcButton variant="primary" size="lg" href="/de/start">Jetzt starten</a>
</lc-hero>
```

- **Stories:** `layout-hero--primary-action-focus` on design.life-cockpit.de
