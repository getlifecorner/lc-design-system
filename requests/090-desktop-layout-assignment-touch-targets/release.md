# Release 090: @lifecorner/angular-ui-kit 3.65.0

- **Version:** 3.65.0 (minor, previous 3.64.0; npm lists up to 3.64.0, the tags up to v3.64.0, `git ls-remote` shows no `v3.65*`, so 3.65.0 is free)
- **Release commit:** `release: 3.65.0 — …` on `feat/3.65-desktop-layout-assignment-touch-targets`, on top of the feature commit `bf1a545` (the hash is in `git log`; the tag points at it)
- **This release also changes live infrastructure:** `deploy-docs.yml` has no old-host job any more (jobs `build` and `new-host` only). After the push: *Deploy Docs* runs green without it, and `/`, `/demo/` and `/mcp` on `design.lifecorner.de` answer. The owner removes the old host's resources afterwards with `tmp/090/owner-steps-old-host.md`.

## Gates

All of them rerun here on `bf1a545` plus the release edits (`git diff --quiet bf1a545 -- libs/angular-ui-kit/src tools apps` is empty). Logs in `tmp/090/logs/release/`.

| Gate | Result |
|---|---|
| Unit tests (`--ci`) | 504 suites, 9,302 passed, 8 skipped (as in `build.md`). Three earlier runs at machine load 40–60 each lost one suite: `calendar.component` and `table.align` to a jest worker SIGSEGV, `tokens.integration` to its `< 1 ms` timing assertion (46 ms). Each passes alone (calendar 17 of 17); the repeat with `--maxWorkers=4` is clean |
| `neutral-content.spec.ts` | 37 of 37 with the new section in `CHANGELOG.md` |
| Lint | 0 errors, 159 warnings (as 089 and `build.md`) |
| Production build | green, 16.1 s; `dist/libs/angular-ui-kit/package.json` says 3.65.0 |
| Tool tests | 53 of 53 |
| Storybook build, manifest | green; 130 components, 1,049 snippets, 1,664 inputs |
| Consumer check Angular 21.0 · 21 · 22.0 · 22 | PASS on all four: 21.0 (core 21.0.9), 21 (21.2.28), 22.0 (22.0.8), 22 (22.3.4); prerendered HTML rows ok, the bar chart row checks the German name |
| Demo | `demo:build` green (initial 525.23 kB raw, 126.49 kB transfer; 11 prerendered routes), `demo:guard` ok (124 of 127 components, 152 placements, 11 pages) |
| Package contents (`npm pack --dry-run`) | 463 files (3.64.0: 454; the new entries `assignment`, `target-bar`, `term-band` and their types), 1.87 MB packed / 9.02 MB unpacked (3.64.0: 1.77 / 8.57 MB); no `*.spec.ts` or stories; assets (41), styles (17) and `icon-names.json` in |

## Release run

| Step | Result |
|---|---|
| READMEs | root list and "New in 3.65" were current; the line now says the old host is *retired* (as the changelog). Two rows in `libs/angular-ui-kit/README.md` were wrong against the source and are fixed: *Target Bar* (it has `forecast` and one `target`, no "limit" and no "below 0 and above the scale" wording) and *Term Band* ("optional extension", "steps" don't exist; it has open ends, an arrow, markers, today) |
| Changelog | the draft of `build.md`, reworded where it did not hold: `labelLayout="thin"` says the text size is read when the chart is first drawn (finding 13) and gives the two measured widths (328 px: Jan, Mar, May …; 900 px: all twelve) instead of "from 360 px on all of them", which is not what the story shows at a 360 px window (6 of 12); the old host is *retired* and its redirect and `/mcp` stop "once its resources are removed", because they still answer until the owner's steps are done; *Known* has the forced-colours focus of the range picker (finding 12) |
| Public-repository check | the release diff and the new memory file hold no account ID, zone ID, ARN or distribution hostname (the one 12-digit hit is AWS's documentation placeholder `123456789012` in a web-developer memory line; the old distribution hostname is removed from the spec-writer's memory) |

## Open items

| ID | Finding | Source | Route |
|---|---|---|---|
| 090-s1 | `lc-date-range-picker` trigger in forced colours has no visible focus: the ring is a `box-shadow`, which forced colours drop (WCAG 2.4.7, older than 3.65). Add `outline: 2px solid Highlight` on the focused field there; the only button affected in 741 Tab stops. Owner decision 2026-12-22 17:49: not in 3.65.0 | review r3, finding 12 | queue |
| 090-n1 | `lc-bar-chart` `labelLayout="thin"` reads the text size once, when first drawn: a size changed on the open page leaves 2.3 px between months at 360 px until a reload. The changelog says so; reading it again on resize is the fix | review r3, finding 13 | backlog |
| 090-n2 | `lc-bar-chart` at 200 % text, 320/360 px: a long last label runs past the edge (`'thin'` up to 20 px, `'axis'` up to 45 px), drawn in full | review r3, finding 14 | backlog |
| 090-n3 | The 12 other charts (area, donut, funnel, gauge, heatmap, line, pie, radar, scatter, sparkline, stacked bar, waterfall) keep `ariaLabel` for a translated name: they need one designed label set | review r3, *Please confirm* 1 | backlog |
| 090-n4 | Known limits: `[sidenav-bottom]` below a header follows the items; range panel in RTL at 320 px can start at x 0; SVG value labels of a bar chart overlap at 200 % text and 360 px | `build.md`, review r1 | backlog |
| 090-n5 | Known limit: controls still under 44 px at 360 px (`md`/`sm` buttons without `hitArea="touch"`, toggle-group `sm`, notification titles, chat attachments, sidenav row action, tree chevron, sortable head `sm`, links in description lists and footers) | `build.md` | backlog |

Closed in this release and not open: review r1 findings 1–8, r2 findings 9–11 and the crowded axis labels, r3 points. `requests/BACKLOG.md` got rows `090-n1…n5`; rows 089-n2 and 089-n3 were folded and deleted by the spec (AC-47, AC-48). The only new queue item is `090-s1`.

## Release through the pipeline

1. `git switch main && git merge --ff-only feat/3.65-desktop-layout-assignment-touch-targets`, `git push origin main`, wait for *CI* and *Deploy Docs*
2. `design.lifecorner.de` answers (index.json, `/demo/`, `/mcp`), then the annotated tag `v3.65.0` on the release commit, pushed alone: starts `publish-npm.yml` (tests, build, `npm stage publish` with OIDC and provenance)
3. Public once the npm stage is approved with 2FA (`npm stage approve <id>`)

## For the requester

- **Install:** `npm install @lifecorner/angular-ui-kit@3.65.0` (public after the owner's approval)
- **Closes, per requester:**
  - life-os (desktop redesign): DG-1 (`[sidenav-bottom]`, `[sidenav-rail-bottom]`, `lc-sidenav`), DG-2 (`lc-next-step-card layout="row"`), DG-3 (`lc-app-shell horizonPlacement="top"`), DG-4 (`lc-app-page columns`), DG-5 (`lc-page-header size="title-compact"`); CC-3 (`lc-card footerLayout="equal-inline"`).
  - finligence: V11-1 (`lc-table` `sticky: 'start'`), V11-2 (`lc-assignment`); desktop-2026-12-22 rows 1–5 (`itemSize="sm"` on the sidenav, `lc-target-bar`, `target` and `noValue` on `lc-bar-chart`, `bar` and `lcTableHead` in `lc-table`, `lc-term-band` and `lc-term-scale`).
  - owner: B-1 (stepper), B-4 (chip ×), B-5 (page-layout body), B-8 (scatter plot, heatmap), B-9 (44 px targets), 089-s1 (disabled rich-text editor), 089-s2 (range panel in the overlay layer); the old docs host is retired.
- **Use it:**

```html
<lc-assignment
  [slots]="[{ key: 'title', label: 'Title', required: true }, { key: 'owner', label: 'Owner' }]"
  [items]="[{ key: 'c1', label: 'Task name', sample: 'Resurface the gutter' }, { key: 'c2', label: 'Assigned to' }]"
  [(value)]="mapping" />

<lc-table [columns]="[{ key: 'name', label: 'Name', sticky: 'start', width: '12rem' }, …]" [data]="rows" />

<lc-bar-chart [data]="months" labelLayout="thin" chartLabel="Balkendiagramm" />
```

- **Stories:** `form-assignment--default`, `form-assignment--de`, `data-display-table--sticky-first-column-de`, `data-display-table--variance-table`, `charts-target-bar--default`, `charts-bar-chart--actuals-and-plan`, `components-card--equal-inline-footer`; 74 new stories in all (IDs in `tmp/090/ids-new.txt`); demo: https://design.lifecorner.de/demo/
- **For the owner:** the old host's resources are removed with `tmp/090/owner-steps-old-host.md`, after *Deploy Docs* has run without the old-host job.
