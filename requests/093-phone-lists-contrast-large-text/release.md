# Release 093: @lifecorner/angular-ui-kit 4.2.0

- **Version:** 4.2.0 (minor, previous 4.1.0; no API break, no new dependency, peer range `^22.0.0`)
- **Release commit:** `46236f2f` (`release: 4.2.0`, on `main`), then `91f17e51` (the fix below) and a docs commit with this file. The tag `v4.2.0` stands on the head of `main` that CI was green on; the code is that of `91f17e51`.

## The red run

| Run | Result | Cause | Fix |
|---|---|---|---|
| CI 52298361124 on `46236f2f` | red: *Consumer app on Angular 22*, step *Check the secondary entries and the bundle split* (`tools/compat/check-entries.mjs`, `076 AC-24`, 32 of 33); build-and-test, Demo app and Angular 22.0 green | `b11fd514` (WP2) put `late-focus-trap.ts` (`@angular/cdk/a11y`) into the `internal/a11y` barrel, so the static closure of the header FESM (and 41 other entries) reached the CDK; no CDK module in an initial chunk (AC-23 held), so the fault was the contract of 076, not a size. Not covered by the developer's gates: the check runs only in CI | `91f17e51`: own internal entry `internal/focus-trap`, read only by drawer, modal, sidenav; `check-entries.mjs` now compares the CDK of every entry with 4.1.0 (34 of 34), `entries.spec` keeps the CDK out of `internal/a11y`. No tag was pushed for the red run; 4.2.0 is not spent |

## Gates

| Gate | Result |
|---|---|
| Unit tests (`--ci`) | on `e986331f` (`build.md`): 657 suites, 11,600 tests passed, 8 skipped, 0 failed; two crashed workers (SIGSEGV) pass alone. Release: `neutral-content.spec` 39 of 39 with the final changelog |
| Lint · typecheck | 0 errors, 165 warnings (as before) · green |
| Production build | 12.8 s on `46236f2f`, 12.1 s on `91f17e51`; `dist/libs/angular-ui-kit/package.json` says 4.2.0 |
| Tool tests | 140 of 140 (again on the release files) |
| Storybook build | green, 1,771 stories (4.1.0: 1,709; none gone); axe 0 violations in 7,084 views |
| Consumer check Angular 22.0 · 22 | green on core 22.0.8 and 22.3.4 (install, AOT, prerender, expected HTML) on `e986331f` and again `--only=22` and `--only=22.0` on `91f17e51`; `check-entries.mjs` 34 of 34, `check-trusted-types.mjs` 194 of 194 on `91f17e51` (`build.md`, *After the release commit*) |
| Demo | `demo:build` 16 pages, `demo:guard` green; 128 browser views: overflow 0, errors 0, axe 0 |
| Package contents (`npm pack --dry-run`) | on `91f17e51`: 438 files (4.1.0: 435; +3 = the entry `internal/focus-trap`: FESM, map, types, and its `exports` line), 2.24 MB packed, 10.53 MB unpacked (4.1.0: 10.21 MB); no spec or story file; `icon-names.json`, styles and assets in; the header's static closure (11 files) holds no `@angular/cdk` |

## Open items

No `must-fix` and no `should-fix` is open: nothing goes to the queue. 27 nits and known limits are `backlog`, in `requests/BACKLOG.md` as 093-n1 to 093-n27:

| ID | Finding | Source | Route |
|---|---|---|---|
| 093-n1, n17 | `lc-list`: badge over action in a stacked end part; the divider under the last row of a column group | review-wp1 R-1-5, build-wp1 | backlog |
| 093-n2, n24 | `lc-sidenav` rail names and `lc-stepper` row labels break without a hyphen (capital letters; 608 to 800 px) | review-wp2 R-2-5, review-wp4 | backlog |
| 093-n3, n4, n5 | `lc-gauge` huge values, `lc-stacked-bar-chart` many long names, `lc-pipeline` in columns | review-wp3 R-3-5, R-3-6, R-3-8, R-3-9 | backlog |
| 093-n6 | print form for what is dark in both themes (`.lc-band`, avatar, badge, button, Gantt, pipeline); Safari print not measured | review-wp2, review-wp3 R-3-7, review-wp6 | backlog |
| 093-n7, n8, n26, n27 | `lc-combobox`: plain field after a choice, cut placeholder, ArrowUp; selected text in a dark page in a normal Chrome window | review-wp4 R-4-1, R-4-7, *Round 2* | backlog |
| 093-n9, n10, n23 | `lc-gallery` focus on the last picture; `lc-popover` one click closes two layers; `lc-menu` at the window edge | review-wp5 R-5-8, R-5-9, build-wp5 | backlog |
| 093-n11, n19, n21, n22 | 320 px at 200 %: bottom nav hyphen, demo header, story markup; `showCollapseToggle` in the placeholder; dead rule in `lc-header` | review-wp6, build-wp1b, build-wp2 | backlog |
| 093-n12 | Firefox leaves 11 to 15 px of a field below the edge after an accordion section opened in a scrolling dialog | build-wp6, review-wp6 | backlog |
| 093-n13 to n16, n18, n25 | story `list--settings-menu` without an accessible name for "›"; card and assignment edges on a phone; tiles in a touch row; avatar group beside one long word; calendar hit area at 768 px; `lc-file-upload` beside a long text | review-wp1, build-wp1, build-wp4 | backlog |
| 093-n20 | `lc-table` in a box of its content's width: a caption word wider than all columns makes the table narrower (`min-inline-size: 16rem` cures it; named in the changelog) | review-wp1b *Round 2* | backlog |

Not taken: `build-wp6.md` says "`modal` belongs to no part" under *Backlog* without saying what it means; the print row 093-n6 holds the rest of that line.

## Release through the pipeline

Written after the tag (2026-12-28), so not in the commit the tag stands on.

| Step | Run | Result |
|---|---|---|
| CI on `46236f2f` (release commit) | 52298361124 | red, see *The red run*; no tag |
| Deploy Docs on `46236f2f` | 52298361039 | green |
| CI on `dd64ea03` (`91f17e51` + docs) | 52300986314 | green, about 8 min: Demo app, Angular 22.0, Angular 22 (entries check 34 of 34), build-and-test |
| Deploy Docs on `dd64ea03` | 52300986306 | green; `index.json` lists `form-combobox--with-arrow`, `data-display-list--ends-its-card`, `form-switch--semibold-labels`; `/demo/` 200; `/mcp` answers `tools/list` |
| Tag `v4.2.0` (annotated, `v4.2.0 – lists that read well on a phone, …`) | pushed alone | on `dd64ea03` (`git fetch --tags` confirms); job *tag* of the run skipped, as on a tag run |
| Publish to npm | 52302805221 | green, 6 min 23 s (tests, build, `npm stage publish` with provenance) |

**npm stage ID: `6a7e39d6-93a1-4841-b593-a770d6024513`** (from the run log; `npm stage list` needs a login on this machine). Public once the owner approves it with 2FA: `npm stage approve 6a7e39d6-93a1-4841-b593-a770d6024513`. Then `npm view @lifecorner/angular-ui-kit@4.2.0 version dist.attestations --json` shows the provenance.

## For the requester

**Install:** `npm install @lifecorner/angular-ui-kit@4.2.0` (public after the owner's approval). The changelog of 4.2.0 (`get_changelog`) names every change that looks different without a change of yours under *Changed* and *Fixed*.

### For the owner (the 23 follow-ups of the 4.1.0 review and the 42 rows of the backlog)

- **Lists on phones are not squeezed (R-J3):** an end part (badge, date, action) goes below its text where the text would keep less than 112 px; link rows are as high as plain rows; the amounts of a phone table end on one edge; the short row action takes 44 × 44 px taps. `lc-assignment` keeps its 4.0 look.
- **Contrast on colour:** values on a colour in the heatmap and the stacked bar 4.5:1 at least; `secondary` buttons on tinted rows 5.53:1; the track of slider, target bar, gauge and compact stepper has a line (about 4:1); a dark page prints in the light theme (2.6:1 → 17.5:1).
- **Text at 200 %:** the sidenav, calendar, gallery, close buttons, charts and fields keep their words and stay inside the window; running text is 15 px below 1024 px in the whole kit.
- **Fields beside a long text** keep 128 px; `controlled` on six more fields; a form's refused value shows in 18 fields.
- The row for `CLAUDE.md` (092 open-items C-5) stays with the owner. The remaining nits are the 27 rows above.

### For finance-intelligence (FI-1 to FI-17)

| FI | You can use now | Input or default | Story (`design.lifecorner.de`) |
|---|---|---|---|
| FI-1 | a landscape print of `lc-app-shell` has no dark strip behind the left part | changed default (print only) | – |
| FI-2 | `lc-list` row with `href` shows its `action` beside the link, own Tab stop | changed: the action was dropped before | `data-display-list--link-rows-with-action` (`-de`) |
| FI-3 | a list or description list that ends its card from your own component | `flushEnd` (new, off) | `data-display-list--ends-its-card`, `components-description-list--total-ends-its-card` |
| FI-4 | the arrow and behaviour of `lc-select` in a single `lc-combobox` | `showArrow` (new, off) | `form-combobox--with-arrow`, `--arrow-beside-a-select-de` |
| FI-5 | a number field as wide as its column | `fullWidth` (new, off) | `form-number-input--full-width` (`-de`, `--full-width-without-steppers-de`) |
| FI-6 | cells that stay on one line | `TableColumn.nowrap` (new, off) | `data-display-table--nowrap-columns-de` |
| FI-7 | an amount with its change on one line in half a card | `valueNowrap` (new, off) | `components-description-list--value-nowrap-de` |
| FI-8 | an icon without a tile in a small empty state | `iconVariant="plain"` (new, default `tile`) | `feedback-empty-state--small-in-a-narrow-card-de` |
| FI-9 | switch labels as the titles of their rows | `labelWeight="semibold"` (new, default `medium`) | `form-switch--semibold-labels` |
| FI-10 | the rows of the shorter group keep their own height | changed default | `form-assignment--groups-of-different-length` |
| FI-11 | one action column for all groups; "Show all n" on the heading's edge | changed default | `form-assignment--action-in-one-group-de`, `--long-pool-label-de` |
| FI-12 | the compact stepper shows the description of the current step | changed default | `navigation-stepper--compact-line-de` |
| FI-13 | a link in a tree column has a 24 px target beside the toggle | changed default | `data-display-table--tree-row-links`, `--tree-link-names-de` |
| FI-14 | running text 15 px below 1024 px, on touch and in `roomy`; chart legends 13 px | changed default | the stories of the components in the changelog, at 360 px |
| FI-15 | plain description-list rows wrap later (16 px between term and value) | changed default | `components-description-list--narrow-column` |
| FI-16 | a field in a section that has just been opened takes the focus | fix (`afterNextRender` then `focus()`) | `components-accordion--first-wrong-field` |
| FI-17 | a one-line link row is as high as a plain row (42 px, 48 on touch) | changed default | `data-display-list--link-rows` |

```html
<lc-combobox label="Cost centre" [options]="costCentres" [(value)]="costCentre" showArrow />
<lc-switch fullWidth labelWeight="semibold" label="Show the plan to the customer" />
<lc-list [items]="tasks" flushEnd />   <!-- also in your own component around the list -->
```

```ts
columns: TableColumn[] = [{ key: 'invoice', label: 'Invoice', nowrap: true }];
```

- **Closes:** FI-1 to FI-17; the queue of 092 (R-J3, R-J2, R-F10, R-S9, R-B4-7, R-T2-Q1, R-T2-Q2, LI-1, LI-2, Q5 to Q8, LT-Q1 to LT-Q7, LT-a, LT-c, B1-Q) and backlog 092-n1 to n42.
- **Stories:** the IDs above; the demo shows them in use: https://design.lifecorner.de/demo/
