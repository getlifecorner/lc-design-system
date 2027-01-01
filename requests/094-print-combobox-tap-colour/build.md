# Build 094: Print, a combobox that starts at its choice, the tap colour, text at 200 % (4.3.0)

- **Branch:** `feat/4.3-print-combobox-tap-colour`, on `v4.2.0`, linear. Four packages worked side by side, so there is one commit per point instead of one per request.
- **Commit:** `90bcf01a`, all four parts joined. After it `c0a5a7e1`: one row of the docs page *Colors* (below), no code.
- "360@32" = 360 px wide, text at 200 %.
- **Changelog draft:** `tmp/094/changelog-draft.md` (heading `## [4.3.0] - DATE`: the release-manager sets the date).

## Files changed

138 files in `libs` (+4,147, −247; `apps` and `tools` untouched): 52 component folders and `lib/internal`, the foundation (`src/styles/`, 4 sheets and 8 specs), two pages of `src/docs`, `src/testing/foundation-tokens.ts`, `.storybook/preview-head.html`. No new dependency, peer range unchanged, no version bump, `CHANGELOG.md` untouched.

## Acceptance criteria

Each row is in the report of its package, with commit, spec and measured values.

| Package | AC | Report | Review |
|---|---|---|---|
| WP1 foundation and print | 9 to 16, boxes to tick | `build-wp1.md` | approved, round 2 (`fce93150`) |
| WP2 lists, charts, records | 17 to 33 | `build-wp2.md` | approved, round 2 with R-2-4 (`0d242c64`) |
| WP3 fields | 34 to 40 | `build-wp3.md` | approved, round 2 (`8e55cf4f`) |
| WP4 frame and overlays | 41 to 50 | `build-wp4.md` | approved on the joined state (R-4-1 and R-4-2 in `6cb10097`) |

**On the joined state:** the names in *Colors → On paper* and *Typography → Hyphenation* were compared with the styles. All are right and no sentence stands twice, so WP4's note on short labels needs no line of its own. One row was wrong: in `lc-list` only initials in a member's colour get a ring on paper, not all (`c0a5a7e1`).

## Gates

On `90bcf01a`, run by the dispatcher (first eight rows) and by me. A later agent skips a gate while `git diff --quiet 90bcf01a -- libs tools apps ':!libs/angular-ui-kit/src/docs/colors.mdx'` holds.

| Gate | Result |
|---|---|
| Jest | 669 suites, 11,964 tests passed, 8 skipped. That run was on the commit before; one assertion of `gallery.print.spec.ts` failed there, `90bcf01a` corrects it and changes nothing else, green alone. **Crashed worker (SIGSEGV) in two earlier runs, passed alone:** `entries.spec.ts`, `month-grid.component.spec.ts` |
| lint · typecheck | 0 errors · green |
| `test:tools` · production build · manifest | 140 of 140 · green · green |
| Storybook | 1,792 stories (4.2.0: 1,771; none gone, 21 new), frozen in `tmp/094/storybook-joined` |
| `demo:guard` · `guard --html` | green · 16 prerendered pages |
| `check-entries.mjs` | 34 of 34 |
| Consumer check, `--only=22` | green (core 22.3.4, CDK 22.3.6, TypeScript 6.0.3) |
| `check-trusted-types.mjs` | 194 of 194 |
| axe | 0 violations in 388 views: 97 stories (the 21 new ones, the 62 below without the icon overview, 14 whose code or component changed), 360 and 1280 px, light and dark (`tmp/094/axe`). Not run over the other stories: their pictures are equal to 4.2.0's |
| Changelog draft, docs row | `neutral-content` 39 of 39 with the draft pasted into `CHANGELOG.md` (file restored; with a request number added it fails, so it does read it); `bundle-size` 3 of 3 |

**Not run:** the consumer check on Angular 22.0 (`--only=22.0`), the demo in the browser.

## Comparison of all stories with 4.2.0 (AC-6)

Full-page shots at 360 and 1280 px, light and dark (`tmp/story-shots/094/all`): 7,168, by hash against those of 4.2.0 (`tmp/story-shots/093/final`). 6,897 are equal, 187 differ, 84 belong to the 21 new stories. **1,708 of 1,771 stories are equal, 63 differ, none without a cause; no story is gone.** All 187 were compared pixel by pixel; of every cause but the raster and AC-29 at least one was also looked at. 43 of the 63 are no change of the kit:

| Cause | Stories |
|---|---|
| Time of day in `lc-chat` (14) and `lc-log-viewer` (7): only lines of text at most 11 px high, 42 and 62 px wide | 21 |
| The date: "today" was December 2026, the year shown; now no month is marked. `month-grid` (4), `datepicker--month`, `--month-de` | 6 |
| `icon--all-icons`: other glyphs had not been fetched yet (known since 092) | 1 |
| Raster: same size, at most 59 pixels by at most 17 of 255 levels | 15 |
| **Meant** (20 stories) | |
| AC-43, AC-44, text at 200 %: `bottom-nav--floating-large-text`, `--item-counts-large-text` · `header--signed-in-large-text`, `-german` · both in `app-shell`: `signed-in-large-text`, `-english`, `toasts-in-the-shell-large-text`, `today-large-text` | 8 |
| AC-34, "…" in place of a cut letter: `table--full-featured`, `--with-filtering`, `notification-center--touch-targets`, `--priority-on-unread-rows`, `datepicker--label-de`, `input--beside-a-long-text` (also at 1280 px), the others at 360 px | 6 |
| AC-14, selected text on a dark field: `command-palette--async-groups`, `--no-results`, dark only | 2 |
| AC-37: `stepper--in-columns-de` (two lines → one), `--checkout-flow` (letters move by less than 1 px), 1280 px | 2 |
| AC-17: `list--link-rows-with-action-de`, 360 px · AC-29: `list--headings-in-columns`, only lines of 1 px | 2 |

The *AC-6 list* of `spec.md` doesn't name the four `app-shell` stories, the two of the command palette and `table--full-featured`; they show the same changes inside another component. The labels of the bottom bar stay inside their columns there (360@32: at least 2.2 px). `combobox--in-a-narrow-column`, which the list names, is equal: its placeholder fits at normal text size.

## Deviations from the design

Section *Deviations and changed assertions* of each `build-wp*.md`; all agreed in the reviews. Added while joining: `button.overflow-wrap.spec.ts` names eight places instead of six (file upload, description list), `density.large-text.spec.ts` counts forty-six readers, `gallery.print.spec.ts` expects the fill only on the tile with the number.

## Open points

- **For the backlog:** R-1-8 (docs page *Surfaces* 67 px too wide at 360 px, as in 4.2.0), R-3-5 to R-3-7, R-4-3. New, a comment only: `PipelineOrientation` says `auto` stands upright "where the line's own nodes don't fit"; since R-2-1 it does so where a step has less than 2.75rem, as the JSDoc of `orientation` says.
- **For the inbox** (`review-wp2.md`): names of about 20 letters touch in `lc-bar-chart` (58 pairs at 360 px, 22 at 768 px); the cure of AC-19 is ready.

## For the memory

- **Print:** `sips` and PDFKit draw only page 1 of a PDF; print the pages one by one with `pageRanges`. Chromium prints white text in grey when it leaves the ground out: measure 2.6:1, not 1:1. That the screen is unchanged is proved quickest by comparing the compiled CSS without its print rules.
- **Shots:** hundreds of stories in one run can hang: chunks of 60 with a time limit, each resumable. Chat and log viewer show the time, month grid and date picker the month of today, `icon--all-icons` its loading state: a fixed clock in `story-shots.mjs` would spare 27 of the 63 differences.
- **Stories:** a snippet in the manifest comes from the template: bind texts through `props`, `${…}` shows raw and also stops `eslint`. A missing required input shows an empty page, NG0950 only in the console. A `play` that opens a list waits for `.cdk-overlay-backdrop` before it clicks beside; a failed `play` still ends in `finished`.
- **Pins:** `density.large-text.spec.ts` counts the readers of `mix.enlarged-text` (one block per sheet), `button.overflow-wrap.spec.ts` the places that break a word: parts that are joined add up.
- **CSS and focus:** `lc-header` has no view encapsulation, `::ng-deep` there makes the rule invalid while a spec that reads the sheet stays green. `flex-grow: 1e12` beside a pseudo-element with `1e6` lets an end part grow only alone on its line. Firefox scrolls a focused field only to the caret's line; `scrollIntoView` one frame later wins, two calls in a row need `behavior: 'instant'`.
- **Helpers:** a page of your own with changing inputs: `esbuild` over `dist/libs/angular-ui-kit/fesm2022` with `import '@angular/compiler'` (Angular's debug API is off in the static Storybook). `browser.sh` sets `N`; `shots.mjs` writes a relative `--out` below the main tree, not the working copy.
