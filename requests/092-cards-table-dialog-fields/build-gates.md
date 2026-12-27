# Build report 092, part "gates": the gates that run once per version, three passes

- **Branch:** `feat/4.1-part-gates`, made from the feature branch at `3fd226e6`, moved on to `88819c76` and `fd9c0123` as other parts joined. In it: Part A, b1, b2 (cards, rows), b3, b4 (charts), density, frame, sidenav, fixes and the demo at 200 % text.
- **Joined:** `fd9c0123..ddf9f927`: `cd126f89` and `ddf9f927`, joined at 01:51, both only in `tools/compat`. Second pass: `1e3cf970..a5e8b7cc` (G-1), joined at 06:01, one file in `tools/compat`
- **Result:** the first pass found one error between two parts and one faulty row, both in the expected HTML of the consumer check, none in the kit. Both are fixed. The second pass, on the joined state `1e3cf970`, found nothing red, **and neither did the third and last one, on the final commit `a3f8a972`.**
- **Not in these passes:** all stories against the baseline of 4.0.0 ([build-compare](build-compare.md)).

## First pass

| # | Gate | Commit | Result | Duration |
|---|---|---|---|---|
| 1 | `npm run test:tools` | `3fd226e6` | all 133 tests pass. In the copy 115 of 117: only `deploy-workflow.test` and `new-host.test` fail, because it has no `tools/infra/node_modules`; in the main tree at the same commit these two files pass with 18 of 18 | 4 s |
| 2 | Library, production build | `3fd226e6`, `ddf9f927` | exit 0; the build changes no file, so the generated tokens in the repository are current | 49 s, 47 s |
| 2 | Static Storybook, manifest | `3fd226e6` | exit 0; 125 components, 1,228 snippets, 1,875 inputs, 47 models. No story, docs page or component class changed up to `ddf9f927` | 158 s, 6 s |
| 2 | Demo build, `demo:guard` | `3fd226e6`, `ddf9f927` | exit 0, 16 routes prerendered; 121 of 123 components placed, 2 excluded with a reason, 180 placements | 26 s + 7 s, 36 s + 8 s |
| 3 | Consumer check, Angular 22.0.8 and 22.3.4 | `88819c76` | **red on both, the same two rows missing** (189 of 191; 190 of 192 with the CSP build); installation, AOT build and prerender ok | 169 s |
| 3 | The same with the two fixes | `ddf9f927` | green on both: 191 of 191 and 192 of 192 rows | 267 s |
| 3 | Trusted types on Angular 22 (beside it in CI) | `88819c76` | 194 of 194 | 16 s |
| 3 | `check-entries.mjs` (beside it in CI) | `88819c76` | 33 of 33; 133 subpaths, no CDK overlay behind modal, drawer and toast | 528 s |
| 4 | Type check of the specs, lint | `e170b655` | exit 0, 0 errors, 162 warnings, as many as before | 288 s |
| 4 | Full Jest, three workers | `e170b655` | green: 598 suites, 10,419 tests, 8 skipped as in Part A. In the run itself three suites were red, see below | 887 s |
| 4 | Specs of what changed after it (gantt chart, `src/styles`, i18n, neutral content, touch targets) | `ddf9f927` | 36 suites, 1,251 tests, all green | 69 s |

`e170b655` is `ddf9f927` before the rebase, without the gantt chart's `627ae9a9` and the demo's `fd9c0123`. The load was 30 to 118 on 12 cores, so the durations say little about CI. Checked besides: all 89 inputs that are new since 4.0.0 (40 files) are in the MCP manifest with a description that names 4.1; no input was removed.

## What was red in the first pass

| Gate | Row or test | Cause | Fix |
|---|---|---|---|
| 3 | "table end column: `lc-table__cell--end` on the th and the td" (021 AC-16) | Between two parts: `9516910f` (a column can hide its label) puts the label into a condition, so the server writes a comment before it. That part changed `table.align.spec.ts` for this reason, but not this row | `cd126f89`: the row allows comments before the label. The table is right |
| 3 | "hero `mediaLayout="overlap"` and `titleHighlight`" (092 AC-86, AC-88) | New in part frame. Where nothing follows the highlight, Angular's server marks the empty text with `<!--ngetn-->`; the row expected the end of the heading at once | `ddf9f927`: the row allows that comment. The hero is right |
| 4 | `command-palette.active-id` and `table.load-on-scroll`, one axe test each | The 5 s limit under load (the suites took 46 and 74 s) | none; alone 8 of 8 and 11 of 11, about 2 s each |
| 4 | `radio-group.required-error` | A Jest worker crashed (SIGSEGV) before the suite ran | none; alone 4 of 4 |

The fixed rows were tried on the prerendered pages of both versions: ten broken copies are all caught (table: class gone on the th or the td, label missing or only hidden; hero: text after the highlight, no highlight, lost space, no class, one frame, no rule).

## Second pass, on `1e3cf970`

| Gate | Result | Duration |
|---|---|---|
| `npm run test:tools`, on `a5e8b7cc` | 133 of 133 | 2 s |
| Manifest · `demo:guard` | 125 components, 1,235 snippets, 1,875 inputs · 121 of 123 components, 180 placements, 16 prerendered pages | 1 s each |
| Consumer check with G-1, Angular 22.0.8 and 22.3.4 | 191 of 191 and 192 of 192 rows | 54 s |
| Sticky columns in WebKit 27.2: seven stories, mouse and touch, LTR and RTL | 22 of 22 | 30 s |
| Demo in the browser: 16 routes × 360, 1280 px × light, dark × English, German | 128 of 128 pages: no console error, no failed request, none to another host, axe 0. `/not-found` answers 404, as it should | 124 s |
| Not asked for, beside it in CI: Trusted Types · `check-entries.mjs` | 194 of 194 · 33 of 33 | 14 s, 109 s |

No new builds: library, Storybook and demo are the first developer's. That library is older (05:04) than the commit (05:31), so it was compared with the sources: all 324 TypeScript sources are equal, and all 94 plain style declarations added since `67bfe3ac` are in it.

## Third and last pass, on `a3f8a972`

All green, 07:43 to 07:50, with fresh builds of the library, the Storybook and the demo; the numbers stand in the table of [build.md](build.md). Since the second pass 13 files changed (`a5e8b7cc..a3f8a972`), with 11 more tests.

- **Run again alone:** `sidenav.row-states` (20 of 20) and `sidenav.bottom-slot` (6 of 6). Their Jest workers had crashed (SIGSEGV) before a test ran. No test failed, and none reached the 5 s limit (the slowest took 3.7 s).
- **`npm run test:tools`:** 133 of 133 in the main tree; in the copy 115 of 117, the two known files without `tools/infra/node_modules`.
- **Durations:** library 24 s · type check and lint 39 s · Jest with six workers 140 s · Storybook 112 s · manifest 2 s · demo build 21 s · guard 1 s · consumer check 143 s · Trusted Types 13 s · `check-entries.mjs` 80 s · sticky columns 30 s · demo in the browser 151 s · page widths at 200 % text 89 s · tool tests and changelog check 2 s each.

## Findings

| ID | Severity | Finding |
|---|---|---|
| G-1 | nit, tools | **Fixed in `a5e8b7cc`.** 117 patterns in `check-angular-majors.mjs` described a comment as `<!--[^]*?-->`: a text added behind the column's label stayed green, and a broken row could run without an end (no answer in 12 s). They read `<!--[^>]*-->` now. Eleven broken copies are caught on both versions, that text among them, and the broken cell is reported in 32 ms. **Next bundle:** four more places of the old form in one row of `check-entries.mjs` (l. 482), as in 4.0.0 |
| G-2 | nit, tools | Under load the axe tests hit the 5 s limit, each time others (Part A: `footer.row`; now two). A higher `testTimeout` in the Jest configuration would save these second runs |

**Shared files:** `tools/compat/check-angular-majors.mjs`, the two rows above and the pattern of G-1. **Changelog:** nothing, the changes are in the kit's own checks. **Screenshots:** none.
