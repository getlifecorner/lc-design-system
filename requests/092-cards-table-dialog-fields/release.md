# Release 092: @lifecorner/angular-ui-kit 4.1.0

- **Version:** 4.1.0 (minor, previous 4.0.0; npm lists up to 4.0.0 and the newest tag is `v4.0.0`, so 4.1.0 is free). No API break, no new dependency, peer range unchanged. The owner decided one version for the whole bundle (`log.md`).
- **Release commit:** the commit `release: 4.1.0` on `feat/4.1-cards-table-dialog-fields` (114 commits after `origin/main`, which is its ancestor, and the release commit as the 115th; linear). The hash is in the tag and in `git log`.
- **Prepared** 2026-12-27: `CHANGELOG.md` (`## [4.1.0] - 2026-12-27`, the draft as it stood plus one *Known* entry for R-J3 and one sentence for the "…" of a cut placeholder of `lc-select`, at the first developer's hint of 08:20), `package.json`, the README of the library. The root README needs nothing (no new component, no "New in" line since 4.0).
- **Pipeline files:** `.github/workflows/ci.yml` gains a step `angular-ui-kit:typecheck` (`2288cd9f`, AC-71); `publish-npm.yml` is unchanged. The push of `main` carries the workflow change (the `gh` token has the `workflow` scope).
- **Changelog check:** `neutral-content.spec` on the final text: 39 of 39. The draft did not change after R-T3 (its words were in it), so the entry is the draft as it stood.

## Gates

All gates ran once on the final code commit `a3f8a972` (third developer, own copy; details in `build.md` *Once per version*). They count here: `git diff --quiet a3f8a972 -- libs/angular-ui-kit/src tools apps` holds, and the release commit changes only the changelog, the version, the library README and documents. The build and the pack ran again in the main tree with version 4.1.0.

| Gate | Result |
|---|---|
| Unit tests (`--ci`) | 606 suites, 10,673 tests, 8 skipped as before (two suites ran again alone after a worker crash under load) |
| Lint, with the type check of the specs | 0 errors, 162 warnings (as in 4.0.0) |
| Production build, `dist/.../package.json` says 4.1.0 | exit 0 in 25 s without cache; version 4.1.0 in `dist` |
| Tool tests | 133 of 133 |
| Storybook build, manifest | 1,709 stories; 125 components, 1,875 inputs |
| Demo build, manifest, guard | 16 routes; 121 of 123 components (2 excluded with a reason); 128 of 128 views without a console error, axe 0; 64 of 64 pages at 200 % text as wide as the window |
| Consumer check Angular 22.0 · 22 | 191 of 191 on 22.0.8 · 192 of 192 on 22.3.4; Trusted Types 194 of 194; entries 33 of 33 |
| Stories against 4.0.0, tables in WebKit | every difference of the 1,563 older stories named (`build-compare.md`); sticky tables 22 of 22 |
| `neutral-content.spec` on the final changelog and README | 39 of 39 |
| Package contents (`npm pack --dry-run`) | 435 files, 2.2 MB packed, 10.2 MB unpacked (4.0.0: 429 files, 2.1 / 9.7 MB); no spec or story file in it; `icon-names.json`, the assets and the styles are |

## Open items

`queue`: the dispatcher puts these into the inbox as one item (every row is in 4.0.0 too; none is new in 4.1.0). `backlog`: appended to `requests/BACKLOG.md` as **092-n1 … n42** (table below). Source of all rows: `open-items.md`, `review.md`.

| ID | Finding | Source | Route |
|---|---|---|---|
| R-J3 | `lc-list`: beside a badge of 107 px the text keeps 83 to 90 px (dialog or card at 360 px, drawer at 320 px, German): the block that puts a badge below a text under 7rem holds only at enlarged text; rule and sheet in the review. In the changelog under *Known* | review.md R-J3 | queue |
| R-J2 (break) | An English word with a capital letter ("Constructi / on") isn't hyphenated in Chromium and Firefox, as in 4.0.0; one decision together with 092-n28 (LT-b3). The text of the changelog is corrected | review.md R-J2 | queue |
| R-F10 | `lc-table` phone list: a word longer than its line is cut at 200 % text (30 of 290 px) | open-items.md | queue |
| R-S9 | docked `lc-sidenav` in RTL: the column is 1 px too high (`margin-inline: 0`) | open-items.md | queue |
| LI-1, LI-2 | `lc-tree-view`: 33 file types give a 404 and a "?" · Storybook "All Icons" asks about 5,000 files at once | open-items.md | queue |
| Q5 to Q8 | `lc-log-viewer` can't leave the end by wheel and Page Up in Safari's engine · `lc-progress-ring` text wider than the smallest ring at 200 % · legends of `lc-state-strip`, `lc-month-grid`, `lc-dependency-viewer` (a word of 29 letters) · horizontal `lc-bar-chart` at 200 % | open-items.md | queue |
| R-B4-7 | should-fix (WCAG 1.4.3): values on a colour below 4.5:1 in `lc-heatmap` (down to 2.64) and `lc-stacked-bar-chart` `showValues` in light (3.83) | open-items.md | queue |
| LT-Q1 to Q7, LT-a, LT-c | text at 200 %: reduced motion in Firefox; `lc-notification-center` (× over the title, long number); `lc-list` `clampDescription`; `lc-chip`; demo `/reports`, `/costs`, `/settings` in German; docked `lc-sidenav` in px; `lc-calendar` day view; `lc-rich-text-editor` list | open-items.md | queue |
| B1-Q | `secondary` on a row with a tint of its own stays under 4.5:1 (3.78 to 4.46) | open-items.md | queue |
| R-T2-Q1, Q2 | `lc-input` and `lc-datepicker` collapse beside a text without a width, the same line for every field · `lc-filter-bar` beside such a text in a row of 600 px | open-items.md | queue |

Backlog rows, in the order of `open-items.md` *Backlog* (A-3 first), then the findings of `review.md`: n1 A-3, A-6 · n2 A-5 · n3 A-b1…b5 · n4 R-B1-5, R-B1-6 · n5 B1-n, B1-d · n6 R-B3-5 · n7 B3-n · n8 X-1 · n9 X-2, X-3 · n10 X-4 · n11 R-D1, R-D3…D5 · n12 D-1, D-2 · n13 R-H3, R-H4 · n14 R-F4…F9 · n15 F-1…F-4 · n16 R-S3…S6 · n17 R-S10, RF-1 · n18 B-b4a · n19 B-b4b, c · n20 B-b4d · n21 B-b4e, f · n22 B-b4g, h · n23 B-b4i, j · n24 B-b4k, l · n25 B2R-1, 2 · n26 LT-b1 · n27 LT-b2 · n28 LT-b3 · n29 LT-b4 · n30 R-T2-b1…b4 · n31 LI-3 · n32 G-1 rest · n33 G-2 · **n34 to n40: R-J4 to R-J10** (forced-colours list lines, cards at 768 px, "Spent" on three lines, theme button 39.5 px, waterfall chart in prerendered HTML, docs ground, number input 46 px) · **n41, n42:** the story `navigation-menu--account-menu-swatches` makes a page 458 px wide at 200 % text; `lc-menu` at 320 px and 200 % ends a word 8.8 px past its panel (`build-large-text.md`, same values in 4.0.0).

**Not routed:** C-5, one row for `CLAUDE.md` (`npx nx run angular-ui-kit:typecheck`, AC-71): the owner's file, a question to the owner. DP-5 and DP-21 left the kit with 4.0 (handed to the LifeCorner repository, `log.md` 2026-12-26 20:28).

## Release through the pipeline

1. `git switch main && git merge --ff-only feat/4.1-cards-table-dialog-fields`, then `git push origin main`, and wait for CI
2. The annotated tag `v4.1.0` on the release commit, pushed alone: starts `publish-npm.yml` (tests, build, `npm stage publish` with OIDC and provenance)
3. Public once the npm stage is approved with 2FA (`npm stage approve <id>`)

## For the requester

- **Install** (all three): `npm install @lifecorner/angular-ui-kit@4.1.0` (public after the owner's approval). No migration: 4.0.0 to 4.1.0 has no API break; baselines that move are listed in the changelog under *Compatibility*.
- **Read first:** the changelog, *Compatibility* (visual baselines; the top layer for dialogs, `data-lc-top-layer="off"`); demo: https://design.lifecorner.de/demo/

**life-os** (K4-1…23, CC-4…16, DP-1…22 except DP-5 and DP-21, G-BA-avatar-size, G-CC-icons). New: `lc-description-list` with an action, an avatar and a chevron per row; `lc-table` with `rowHeaderKey`, `labelHidden` and `regionLabel`; `lc-card` with `highlighted`, `[card-header-start]` and `--lc-card-body-gap`; `lc-next-step-card` with `actionsLayout="below"`, `showDisabledReason`, `[slot='actions-note']` and `--lc-next-step-card-min-height`; `lc-modal [showDividers]`; `lc-sidenav groupLinks` and `reserveIcon`; `lc-hero align="center"`, `titleHighlight`, `mediaLayout="overlap"`; `lc-header linksAlign` and `[showLogoOnDesktop]`; `--lc-content-padding-inline`; `--lc-avatar-size`; `lc-radio-group controlled`; `lc-file-upload reset()`. Dialogs stand in the top layer. **DP-5 and DP-21 are not in the kit any more** (the horizon is in the LifeCorner repository).

```html
<lc-description-list [items]="[{ term: 'Project lead', value: 'Team Rotkessel', avatar: 'RT', action: 'Change' }]"
  showChevron statusEmphasis="dot" (actionClick)="edit($event.item)" />
<lc-table [columns]="columns" [data]="rows" rowHeaderKey="name" regionLabel="Projects" />
```

**finance-intelligence** (quellen rows 3 and 4, desktop rows 6…17, FI4-1…10). New: `lc-assignment` shows a short text for an empty slot (`invalidSlots` with `true`, `labels.missing`) and offers the free items plus the held one; its slot texts stay whole at 360 px; the total of `lc-description-list` looks like the total row of `lc-table`; `lc-empty-state align="start"`; `provideSurface()` from `@lifecorner/angular-ui-kit/card`; `lc-stat-trend iconVariant="plain"`; `--lc-chart-legend-radius`; `statusEmphasis="dot"`; `labelHidden`; `--lc-card-body-gap`; `lc-pipeline` and `lc-bottom-nav` without a lone letter. Rows 6 to 17 were checked in the browser and are answered in `spec.md` *Resolution*.

```html
<lc-assignment [slots]="slots" [items]="items" [invalidSlots]="{ lead: true }" />
```

**owner** (090-s1, 091-n1…n12, 089-n1, 089-n5, 090-n1…n5). Closed: the date picker's focus in forced colours (answered in `spec.md` *Resolution*), the words of every chart name as inputs (`chartLabel` and more; a German page reads wholly German), `lc-bar-chart` that follows the text size, the logo of `lc-header` hidden from 1024 px (`[showLogoOnDesktop]`), RTL for the notch and the badge, `lc-hero` at a large root size, the type check of the specs (`lint` runs it; its row in `CLAUDE.md` waits for you).

```html
<lc-line-chart chartLabel="Liniendiagramm" unnamedSeriesLabel="Reihe {n}" rangeLabel="{min} bis {max}" noValueLabel="ohne Wert" [series]="series" />
```

- **Stories:** the new ones stand under their components on design.lifecorner.de (the count of `index.json` is in `build.md`); demo: https://design.lifecorner.de/demo/
