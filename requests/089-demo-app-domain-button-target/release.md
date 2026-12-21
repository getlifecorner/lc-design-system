# Release 089: @lifecorner/angular-ui-kit 3.64.0

- **Version:** 3.64.0 (minor, previous 3.63.1; npm lists up to 3.63.0, the tags up to v3.63.1, so 3.64.0 is free)
- **Release commit:** `release: 3.64.0 — …` on `feat/3.64-demo-app-domain-button-target`, on top of the feature commit `3a907af` (the hash is in `git log`; the tag points at it)
- **Order this time:** push `main` → *CI* green → *Deploy Docs* green and the new host answers (build.md → "For the release-manager") → only then the tag `v3.64.0`. The push changes live infrastructure for the first time (certificate stack, second distribution, 301 on the old host).

## Gates

| Gate | Result |
|---|---|
| Unit tests (`--ci`) | developer's run on `d2ea21f`: 486 suites, 8,902 passed, 8 skipped. After the release edits `neutral-content.spec.ts` was red (see *Release run*); on `3a907af` it passes 37 of 37 and the rating spec 22 of 22. Nothing else changed in `libs` since `d2ea21f` but two JSDoc line breaks |
| Lint | 0 errors, 159 warnings (developer, unchanged) |
| Production build | green, 10.9 s; `dist/libs/angular-ui-kit/package.json` says 3.64.0 |
| Tool tests | 40 of 40 on `6e069de` (infra 12 → 14); `git diff 6e069de -- tools .github` is empty |
| Storybook build, manifest | green; 127 components, 1,607 inputs (developer) |
| Consumer check Angular 21.0 · 21 · 22.0 · 22 | PASS on all four, run here (the developer ran 22 only; the new rows match CSS and attribute serialisation): 21.0 (core 21.0.9), 21 (21.2.28), 22.0 (22.0.8), 22 (22.3.4) |
| Demo | `demo:build` green (initial 518.90 kB raw, 124.79 kB transfer), `demo:guard` ok (121 of 124 components) |
| Package contents (`npm pack --dry-run`) | 454 files (= 3.63.1), 1.77 MB packed / 8.57 MB unpacked (3.63.1: 1.76 MB / 8.47 MB); no `*.spec.ts` or stories; assets (41), styles and `icon-names.json` in |

## Release run

| Step | Result |
|---|---|
| `git diff --stat d2ea21f -- libs tools apps scripts ':!tools/infra'` | empty before the release edits |
| Changelog guard | the new section's own lines were reworded (`rows 26` read as a finding row); two JSDoc lines in `rating.component.ts` began with `3.64)` and counted as a bare version: `web-developer` reflowed them (`3a907af`). `neutral-content.spec.ts` 37 of 37 |
| Rebuild on `3a907af` | build 23 s, dist 3.64.0; pack 454 files, 1,773,437 B packed / 8,574,285 B unpacked; `git diff --stat 3a907af -- libs tools apps scripts .github` shows only `CHANGELOG.md` and `package.json` (the release); `git ls-remote --tags origin refs/tags/v3.64.0` prints nothing |

## Open items

| ID | Finding | Source | Route |
|---|---|---|---|
| A-16 | Changelog wording "or is cut off" for the date-range panel | review r5 | closed here: the entry says "so it doesn't scroll sideways", and B-15 is under *Known* |
| 089-s1 (B-13) | `lc-rich-text-editor` `disabled`: the three mode buttons stay tab stops and switch the mode by keyboard, faded to 0.6 (axe color-contrast: 5 texts light, 1 dark) | review r4, B-13 | queue |
| 089-s2 (B-15) | `lc-date-range-picker` in a short dialog: the panel is part of the scrolling body, which shows 113 of its 396 px (349 before 3.64 and from 1024 px). Open it in an overlay as `lc-datepicker` does; replaces the A-14 code | review r5, B-15 | queue |
| B-1 | `lc-stepper` horizontal at 360 px: circles cover titles, descriptions overlap (must-fix, older) | review r3, list B | queue, already in the inbox (2026-12-21 12:28) |
| B-4 | `lc-chip` split `sm`: the × fails axe `target-size` (2.5.8) | review r3, list B | queue, already in the inbox |
| B-5 | `lc-page-layout` `scrollBody`: the body can't be reached by keyboard (2.1.1) | review r3, list B | queue, already in the inbox |
| B-8 | `lc-scatter-plot`, `lc-heatmap`: fixed width (516, 377 px), the page scrolls sideways at 360 | review r3, list B | queue, already in the inbox |
| B-9 | tabs 39, menu items 34, filter-bar 37, list rows 37, accordion `sm` 40, sidenav × 40, stage-list 20, clickable chips 24–32 under 44 px below 1024 px | review r3, list B | queue, already in the inbox |
| 089-n1 | B-10, K-1: built-in texts without an input (gauge, diff-viewer, markdown, document-viewer, error-display) | review r3, r2 | backlog |
| 089-n2 | B-11: custom toolbar `image` button does nothing in the rich mode | review r3 | backlog |
| 089-n3 | B-12: sample markup in stories (icons without name, selects without label, three stories wider than 360) | review r3 | backlog |
| 089-n4 | B-14: ANSI black fails axe color-contrast in the `terminal` log viewer, one line | review r4 | backlog |
| 089-n5 | Known limit: header logo can't hide from 1024 px with `navPlacement="full-height"` | review r1, nit 11 | backlog |
| 089-n6 | Known limits: radar labels, calendar week titles at 360, events under 24 min | review r2, K-1 | backlog |

Not open: review r1 nit 10 (German hyphenation in *Long Labels DE* is expected Chromium behaviour, no change). The 088 backlog rows were folded by this request. `089-s1` and `089-s2` are the only new queue items; B-1, B-4, B-5, B-8 and B-9 are in the inbox already.

## Release through the pipeline

1. `git switch main && git merge --ff-only feat/3.64-demo-app-domain-button-target`, `git push origin main`, wait for *CI* and *Deploy Docs*
2. Check the new host (build.md → "For the release-manager"), then the annotated tag `v3.64.0` on the release commit, pushed alone: starts `publish-npm.yml`
3. Public once the npm stage is approved with 2FA (`npm stage approve <id>`)

## For the requester

- **Install:** `npm install @lifecorner/angular-ui-kit@3.64.0` (public after the owner's approval)
- **Closes:** 087-s1 (*All Statuses* pipeline labels 2 → at least 20 px apart at 360 px), 087-s2 (chat history scrolls to its end padding), fragen-2026-12-15 row 20 (`hitArea="touch"` on `lc-button`); the demo app and the docs on `design.lifecorner.de`.
- **Use it:**

```html
<lc-button variant="outline" size="sm" hitArea="touch" (click)="open(task)">Open task</lc-button>
<a lcButton variant="outline" size="sm" hitArea="touch" href="/projects">Projects</a>
<lc-rating [ngModel]="4.5" [allowHalf]="true" [showValue]="true" label="Bewertung"
           locale="de-DE" starAriaLabel="{value} von {max} Sternen" />
```

- **Stories:** `components-button--hit-area-touch`, `components-button-link--hit-area-touch`, `components-chat--message-footer-touch-de`, `components-pipeline--long-labels-de`, `form-date-range-picker--labels-de`, `form-rating--half-stars` on https://design.lifecorner.de; demo: https://design.lifecorner.de/demo/
