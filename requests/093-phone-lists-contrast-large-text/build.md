# Build 093: Lists on phones, contrast on colour, text at 200 % and fields beside a text (4.2.0)

- **Branch:** `feat/4.2-phone-lists-contrast-large-text`, 202 commits on `v4.1.0`, linear. Six packages worked side by side, so there is one commit per point instead of one per request.
- **Commit:** `e986331f`. The last round joined `838422b4..e986331f`: `838422b4` figure of a cost card (demo) · `d905a5e1` short row action of `lc-list` 44 × 44 px · `76efa453` R-1b-4 `lc-table` · `e986331f` R-4-7 `lc-combobox showArrow`.
- "360@32" = 360 px wide, text at 200 %.
- **Changelog draft:** `changelog-draft.md` (heading `## [4.2.0] - DATE`: the release-manager sets the date).

## Files changed

470 files in `libs`, `apps` and `tools` (+15,684, −2,065): 95 component folders and `lib/internal`, the foundation (`src/styles/`, 6 sheets and 13 specs), 10 files of `src/docs`, the demo (16 files), `tools/agents` and `tools/compat`. No new dependency, peer range unchanged, no version bump, `CHANGELOG.md` untouched.

## Acceptance criteria

Each row is in the report of its package, with file, spec and measured values; WP1, WP2, WP3, WP5 and WP6 are approved; WP1b and WP4 are approved apart from R-1b-4 and R-4-7, which this round fixed.

| Package | Report | Review |
|---|---|---|
| WP1 lists, description list, calendar, avatar, rating, assignment | `build-wp1.md` | `review-wp1.md`, round 2 |
| WP1b table, timeline, empty state | `build-wp1b.md` | `review-wp1b.md`, round 3; R-1b-4 below |
| WP2 frame: header, sidenav, shell, bottom nav, hero | `build-wp2.md` | `review-wp2.md`, round 2 |
| WP3 charts, stat trend, log viewer, pipeline | `build-wp3.md` | `review-wp3.md`, round 2 |
| WP4 fields and forms | `build-wp4.md` | `review-wp4.md`, round 2; R-4-7 below |
| WP5 overlays, card, gallery, alert, toast | `build-wp5.md` | `review-wp5.md`, round 2 |
| WP6 foundation, accordion, page header, print, docs, tools, demo | `build-wp6.md` | `review-wp6.md`, round 2 |

**This round:**

| Point | Result | Covered by |
|---|---|---|
| R-1b-4 | of three numbers in a phone row the first two start at 50 px, the last ends on the row's edge (270 px at 320@32, 326 at 360); one and two numbers, the sums and the page (+0) as before; three engines | `table.phone-list.spec` (new case; the old assertion let every number go to the edge) |
| R-4-7 | an emptied field shows its choice again when the focus leaves it, the × clears for good; three engines, 360 and 1280 px. Without `showArrow` nothing changes | `combobox.arrow.spec` (assertion on the emptied field turned round: a form would save a choice the field no longer shows) |
| Row action of `lc-list` | at least 44 × 44 px on touch (360, 360@32, 768 px), no point taken from a neighbour, page +0; with a mouse as before | `list.row-actions.spec` |
| Demo `/costs` | the figure ends at 276 px (de) and 266 (en) of a card of 16 to 304 px at 320@32; the amounts end on the edge of their sum; page +0 | measured in three engines, de and en |

## Gates

All on commit `e986331f986c5306ce8a5d624e4d302cfee20e98` (later agents skip a gate while `git diff --quiet e986331f -- libs tools apps` holds).

| Gate | Result |
|---|---|
| Jest, 6 shards | 657 suites (110 + 110 + 110 + 109 + 109 + 109), 11,600 tests passed, 8 skipped, 0 failed. **Crashed worker (SIGSEGV), passed alone:** `sidenav/sidenav.brand.spec.ts`, `notification-center/notification-center.component.spec.ts` (75 tests) |
| lint · typecheck | 0 errors, 165 warnings (as before) · green |
| `test:tools` · production build · Storybook · manifest | 140 of 140 · green · 1,771 stories (4.1.0: 1,709; none gone, 62 new) · green |
| Consumer check | green on Angular 22.0 (core 22.0.8, CDK 22.0.7) and the newest 22 (core 22.3.4, CDK 22.3.5), TypeScript 6.0.3: install, AOT build, prerender, expected HTML |
| axe on all stories | 0 violations in 7,084 views (1,771 stories, 360 and 1280 px, light and dark) |
| Changelog draft | `neutral-content` spec 39 of 39 with the draft pasted into `CHANGELOG.md` (file restored) |

**Demo:** `demo:build` 16 prerendered pages, `demo:guard` green (121 of 123 components placed, 2 excluded with a reason). In the browser 128 views (16 pages, 360 and 1280 px, light and dark, en and de): sideways overflow 0, console and network errors 0, axe 0. **Frozen for the review:** `tmp/093/storybook-final`, `tmp/093/demo-final/browser`; shots in `tmp/story-shots/093/final` and `tmp/story-shots/093/demo-final`.

## Comparison of all stories with 4.1.0

Full-page shots at 360 and 1280 px, light and dark: 6,836 against those of `v4.1.0` by hash, 248 of the 62 new stories without a counterpart. **1,164 of 1,709 stories are equal, 545 differ, none without a cause.** 80 of the 545 differ only by raster (same size; at most 8 of 255 levels, or at most 24 pixels). The other 465 (457 at 360 px, 173 at 1280 px; 8 have two causes):

| Cause | Stories | 360 | 1280 |
|---|---|---|---|
| 15 px text below 1024 px, AC-118 to 125 (chat at 1280 px: only the clock) | 185 | 185 | 15 |
| Fields and their track lines, AC-64, 107, 121, 136 | 100 | 100 | 18 |
| Charts: legends, plot top, gauge line, AC-104, 107, 124 · ink of values, AC-41 | 37 · 5 | 37 · 5 | 29 · 5 |
| Sidenav, placeholder, bottom nav, AC-102, 103, 125 · AC-28, 30 RTL · AC-29 | 25 · 1 · 1 | 25 · 1 · 1 | 14 · 1 · 1 |
| Line breaks in hero and empty state, AC-100 | 17 | 8 | 13 |
| `lc-list`: link rows, AC-139 and R-1-2 · `variant="card"`, R-5-2 | 9 · 3 | 9 · 3 | 8 · 3 |
| `lc-table`: tree column, AC-115 · numbers, AC-11 · caption, AC-19, 24 · target bar, AC-107 | 9 · 4 · 4 · 2 | 9 · 4 · 4 · 0 | 9 · 2 · 0 · 2 |
| Rating, AC-99 · header with `navItems`, AC-34 | 11 · 11 | 11 · 11 | 0 · 11 |
| Reduced motion, AC-79 · hyphenation and enlarged text, AC-93 | 12 · 9 | 10 · 7 | 12 · 4 |
| Description list, AC-137 · picture avatar, AC-98 | 8 · 6 | 8 · 6 | 8 · 6 |
| Assignment, AC-117, 134 · one story each: AC-22, AC-23, AC-73, AC-96, R-2-2 | 2 · 5 | 1 · 5 | 1 · 4 |
| Clock of the log viewer (no change of the kit) | 7 | 7 | 7 |

The causes are the *AC-6 list* of `spec.md`; its last *(added)* row names the stories found here in addition.

## Deviations from the design

This round: none. The packages: section *Deviations* of each `build-wp*.md`; all accepted in the reviews. Changed assertions are listed there with their reason.

## Open points

- **R-1b-4** waits for the reviewer's measurement (`r3c.mjs` on `tmp/093/storybook-final`); `review-wp1b.md` still says *changes requested*. R-4-7 needs no further review (`log.md`, 12:09). No other must-fix or should-fix is open.
- **For the backlog (release-manager):** the nits and known limits named in the last rounds of `review-wp1.md` to `review-wp6.md`, and the *Open points* of `build-wp*.md`.
- Not measured: printing in Safari (only its print media), and the colour of selected text of a dark page in a normal Chrome window (`review-wp4.md`: not the kit).

## After the release commit

CI of `46236f2f` was red in one check that no gate above covers: `check-entries.mjs`, 076 AC-24.

- **Cause:** `b11fd514` put `late-focus-trap.ts` into `internal/a11y`. It reads `@angular/cdk/a11y`, so 41 entries that read a helper there, `lc-header` among them, brought it along.
- **Fix, `91f17e51`** (branch `feat/4.2-final`, one commit on `46236f2f`): the trap has its own entry `internal/focus-trap`, read only by drawer, modal and sidenav. Entries of 4.1.0 that read more of the CDK than there: 42 → 0. Nothing rendered changes, no changelog entry.
- **Guards:** `check-entries.mjs` compares the CDK of all 133 entries with 4.1.0; `entries.spec` keeps the CDK out of `internal/a11y`, so Jest shows the fault before CI (tried with the fault: red).

| Gate on `91f17e51` | Result |
|---|---|
| lint · typecheck · library build | 0 errors, 165 warnings · green · green |
| Jest: drawer, modal, sidenav, `internal/a11y`, `internal/focus-trap`, `entries`, hydration | 48 suites, 676 tests passed (the full suite is the one on `e986331f`) |
| `check-entries.mjs` | 34 of 34; header-only app: no CDK in an initial chunk |
| `check-trusted-types.mjs` (also not run before) | 194 of 194 |
| Consumer check, `--only=22` and `--only=22.0` | green · green |
| `test:tools` · `demo:build` · `guard.mjs --html` · manifest · `demo:guard` | 140 of 140 · 16 pages · green · green · green (Storybook of `e986331f`) |

With these, every step of `ci.yml` has run locally.
