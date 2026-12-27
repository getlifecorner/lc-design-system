# Build 092: what the move to 4.0 left open (cards, table, dialogs, fields, navigation, charts)

- **Branch:** `feat/4.1-cards-table-dialog-fields`, 4.1.0 (minor). **Joined:** `70d8b2aa` (4.0.0) `..a3f8a972`, 113 commits, linear; the release commit follows.
- **Size:** `libs` 476 files (+24,421 −2,255), `apps` 35, `tools` 15. No new dependency, no change of the peer range, no API break.
- **Stories:** 1,709, of which 146 are new; none of the 1,563 of 4.0.0 is gone.
- **Changelog:** [changelog-draft.md](changelog-draft.md) is in `CHANGELOG.md` as 4.1.0 (plus *Known*, R-J3); the version and the README of the library are set in the release commit.

This page joins the parts. Files, evidence per criterion, stories and assertions stand in the report of each part.

## The parts (AC-10 to 116, each once; AC-1 to 9 in every part)

| Part | Criteria | Joined | Report · review | Specs of the part, all green | Stories: new · older ones that change |
|---|---|---|---|---|---|
| A | 10–12, 20, 21, 24, 28–30, 33–37, 45, 52, 101 | `70d8b2aa..c76b37b0` (11) | [build-a](build-a.md) · [review-a](review-a.md) | **all of Jest** on `52d2e465`: 556 of 557 suites, 9,576 tests; the last one, a timeout, alone | 23 · 101 |
| b3 fields | 46–51, 53–58, 89, 90 | `c76b37b0..073502eb` (8) | [build-b3](build-b3.md) · [review-b3](review-b3.md), accepted | `7ba49166`: 123 suites, 2,920 tests | 29 · 2 |
| b2 rows | 39–44, 94, 95, 102, 103 | `073502eb..688d0119` (11), round 2 in `66235b7e` | [build-b2-rows](build-b2-rows.md) · [review-b2-rows](review-b2-rows.md), approved | `688d0119`: 103 suites, 2,148 tests | 13 · 6 |
| density | 78–81, 92, 115 | `688d0119..a265d463` (7) | [build-density](build-density.md) · [review-density](review-density.md), approved | `a265d463`: 97 suites, 2,213 tests | 6 · 9, only at 360 px |
| frame | 22, 23, 38, 86–88, 91, 104, 105, 109, 110, R-A2 | `a265d463..f3461e53` (9) | [build-frame](build-frame.md) · [review-frame-hero](review-frame-hero.md), [review-frame](review-frame.md), approved | `f3461e53`: 108 suites, 2,260 tests | 16 · 2 |
| b4 charts | 62–72, 74, 75, 82, 93, 99, 100, 108; 73 for the log viewer; 3 (row 4), R-B4-1 to 4, 6 | `f3461e53..638fa05c` (12), `88819c76`, `627ae9a9`, `8134e204..e85b5f34` (3) | [build-b4](build-b4.md) · [review-b4](review-b4.md), approved (round 2) | `aa9b8e6c`: 321 suites, 6,202 tests; `e85b5f34`: 120 suites, 2,966 tests | 14 · 15 |
| b1 actions | 13–19, 31, 32, 59–61, 83–85, 98, 106, 107, 111–114, 116 | `638fa05c..f1409f38` (13) | [build-b1](build-b1.md) · [review-b1](review-b1.md), approved | `f1409f38`: 135 suites, 2,762 tests | 25 · 24 |
| fixes | 96, 97, R-A1, R-B3-1 to 4 | `f1409f38..59edd79b` (4) | [build-fixes](build-fixes.md) · [review-fixes](review-fixes.md), approved | `59edd79b`: 78 suites, 1,793 tests | 3 · 3 |
| sidenav | 25–27, 76, 77; 73 for the placeholder | `59edd79b..3fd226e6` (5) | [build-sidenav](build-sidenav.md) · [review-sidenav](review-sidenav.md), approved (round 3) | `3fd226e6`: 105 suites, 2,435 tests | 10 · 0 |
| demo | 200 % text (backlog row 6) | `627ae9a9..fd9c0123` (1) | [build-demo](build-demo.md) · accepted in [design-large-text](design-large-text.md) | `fd9c0123`: demo build, guard and types | – |
| gates | – (first and second pass of the last table) | `fd9c0123..ddf9f927` (2), `a5e8b7cc` | [build-gates](build-gates.md) | two rows of the consumer check, `tools/compat` only | – |
| review fixes | R-S1, R-S2, R-H1, R-H2 | `ddf9f927..309d71c6` (3) | [build-review-fixes](build-review-fixes.md) · in the reviews of frame and sidenav | `309d71c6`: 77 suites, 2,069 tests | 0 · 1, in windows up to 800 px high |
| findings | R-X1, R-F1 to R-F3 | `309d71c6..fe6f1e19` (3) | [build-findings](build-findings.md) · in the reviews of frame and fixes, approved | `fe6f1e19`: 54 suites, 1,562 tests | 1 · 1 |
| large text | 3 (200 % text: rows 1, 2, 3, 5, 7, 11 to 13), R-B4-5, R-T1 | `fe6f1e19..67bfe3ac` (5), `61518eff`, `1e3cf970`, `21134db6`, `a3f8a972` | [build-large-text](build-large-text.md) · [review-large-text](review-large-text.md), all rows approved; R-T1 built as round 3 decided, R-T3 closed on `a3f8a972` | **all of Jest** on `1e3cf970`: 606 suites, 10,662 tests; `21134db6`: 50 suites, 1,622 tests; `a3f8a972`: 36 suites, 1,442 tests | 4 · 1, on touch screens 10 more |
| lists | 3 (row 10), R-S7, R-S8, glyphs of Markdown and SVG files | `67bfe3ac..555fa610` (3) | [build-lists](build-lists.md) · R-S7, R-S8 closed; row 10 and the glyphs approved in [review-large-text](review-large-text.md) | `555fa610`: 158 suites, 3,777 tests | 1 · 2 |
| drawer | 3 (row 6), R-X2, R-X3 | `61518eff..b68885d4` (2) | [build-drawer](build-drawer.md) · row 6 approved in [review-large-text](review-large-text.md) | `b68885d4`: 68 suites, 1,856 tests | 1 · 0 |
| compare | 6; 50, 57 (accordion and select beside a text without a width) | `b68885d4..8134e204` (2), `09c6976d` | [build-compare](build-compare.md) · closed (C-1, C-2 of open-items.md; R-T2 in `review-large-text.md`) | `8134e204`: 84 suites, 2,135 tests; `09c6976d`: 69 suites, 1,849 tests | 0 · 2, only at 360 px |

Every part that changes the library ended, on its joined state, with lint at 0 errors and 162 warnings, as in 4.0.0, and with a production build.

## Open before the release

| | What | Where |
|---|---|---|
| 1 | Closed: R-T1 part 2 on `21134db6`; the seven days with a dot became R-T3 and are closed on `a3f8a972` | review-large-text.md, R-T3 |
| 2 | – (the charts are approved since round 2; R-B4-7 goes to the queue) | review-b4.md, *Round 2* |
| 3 | Closed: `lc-accordion` and `lc-select` pass; R-T2 (the four fields keep `min(8rem, 37vw)`) is built as `09c6976d` and closed | open-items.md C-1, C-2; review-large-text.md *The fields* |
| 4 | Closed: the AC-6 list is in `spec.md`; the sentences are in the changelog draft | spec.md, changelog-draft.md |
| 5 | One row for `CLAUDE.md` (`typecheck`, AC-71). It is the owner's file, so no agent has written it; a question to the owner, not part of the release | build-b4.md, *Open* |
| 6 | Closed: the last table, on `a3f8a972`, below | below |

**Deviations from a design:** all are accepted, those of the charts in round 2 of `review-b4.md`, the points of the demo in `design-large-text.md`. Nothing is left to build.

## Shared assertions that changed

Each reason stands in the report of the part. More than one part, or the whole kit, reads these:

| Spec | Change | Part |
|---|---|---|
| `styles/density.large-text` | the list of components with rules for enlarged text, twenty-two now | A, b2, frame, b4, fixes, findings, large text, lists, drawer |
| `styles/touch-targets` · `toggle-group.touch-target` | hit areas of 44 px instead of `--lc-touch`, which grows with the text | large text |
| `styles/field-spacing` · `styles/calculated-sizes` | the box of `lc-select`, with a hidden copy of its choice · names of the stacked bars and the heatmap | b3, compare · b4 |
| `styles/only-roles` · `focus-indicators` · `role-contrast` · `projected-hyphens` | hooks read by the avatar, the chip's exception gone, text of gauge and donut in units of the drawing · table wrapper and link row in `NO_RING` · tint shares of AC-85 · the note's selector | b2, b3, b4 · A, b2 · b1 · b3 |
| `kit-icons` · `icons` · `entries` · `check-entries.mjs` | `variant="link"` isn't an icon · 204 glyphs · 11 internal entries, 133 in all | b2, lists · b4 |
| `internal/surface/surface` | the edge hook stands in front | A |
| `check-angular-majors.mjs` | collapsible card (AC-84), note (AC-89) and the new rows | b1, b3, A, frame, b4 |
| 28 spec files | types only, since `lint` checks them too (AC-71) | b4 |

## Once per version, on the joined state

Third and last pass, on `a3f8a972`, the final commit: **every gate is green.** The results count while `git diff --quiet a3f8a972 -- libs/angular-ui-kit/src tools apps` holds; the release commit itself changes the changelog, the version and documents, which lie outside these folders. Durations and the two passes before (`3fd226e6` to `ddf9f927`, then `1e3cf970`): [build-gates](build-gates.md).

| Gate | First pass | Commit | Result |
|---|---|---|---|
| `npx nx run angular-ui-kit:test`, all | 598 suites, 10,419 tests | `a3f8a972` | 606 suites, 10,673 tests, 8 skipped as before; two suites ran again alone, because their workers had crashed |
| `npx nx run angular-ui-kit:lint`, with the type check of the specs | 0 errors, 162 warnings | `a3f8a972` | 0 errors, 162 warnings |
| `npx nx run angular-ui-kit:build` | exit 0 | `a3f8a972` | exit 0 |
| `npm run test:tools` | 133 tests | `a3f8a972` | 133 tests, all pass, with the changelog and the version of 4.1.0 in the tree |
| `npx nx run angular-ui-kit:build-storybook` and the manifest | 125 components, 1,875 inputs | `a3f8a972` | 1,709 stories; 125 components, 1,875 inputs |
| All 1,563 stories of 4.0.0 against `tmp/story-shots/092/baseline`, each difference explained (AC-6) | on `3fd226e6` 198 stories differ, all explained ([build-compare](build-compare.md)); the parts joined since compared their own | `09c6976d` | not run again: every difference named, story by story (build-compare.md §2, §5). After it only `a3f8a972` changes the kit, a `fullWidth` switch with seven options or more on a touch screen: 0 of 2,430 boxes differ from the measured values in three engines (review-large-text.md, R-T3). The first developer compared the 41 stories with a switch on it (log 08:20, `build-large-text.md`): only the changed one moves, 152 of 156 mouse shots of the 39 older ones are identical, the other four are the "…" of a cut placeholder (named in the changelog); no fault that is new in 4.1.0 |
| Tables with sticky columns in WebKit, LTR and RTL (R-F1) | 22 of 22 checks (review-frame.md) | `a3f8a972` | 22 of 22 checks, WebKit 27.2, with mouse and touch |
| `npx nx run demo:build`, then `npx nx run demo:guard` | 16 routes; 121 of 123 components | `a3f8a972` | 16 routes; 121 of 123 components, 2 excluded with a reason; at 200 % text 64 of 64 pages as wide as the window |
| Every demo route in the browser: `story-shots.mjs --demo --net --axe`, no console error (the only check that sees a failed hydration) | 14 of 16 failed, fixed in `b10385ae`; the 404 on five pages is gone since `3bed229e` (build-lists.md) | `a3f8a972` | 16 routes × 360, 1280 px × light, dark × English, German: 128 of 128 pages without a console error or a failed request, axe 0 |
| `node tools/compat/check-angular-majors.mjs`, 22.0 and the newest 22 | 191 and 192 rows | `a3f8a972` | 191 of 191 on 22.0.8, 192 of 192 on 22.3.4; beside it in CI: Trusted Types 194 of 194, `check-entries.mjs` 33 of 33 |
| `changelog-draft.md` in `CHANGELOG.md` against `neutral-content.spec`, with the sentences still to come | 39 of 39 | `a3f8a972` | 39 of 39 with the finished draft, and again with the changelog, the README and the version prepared for the release |
