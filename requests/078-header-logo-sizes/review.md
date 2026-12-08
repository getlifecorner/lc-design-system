# Review 078: logo sizes for custom logo sources (lc-header, lc-sidenav) and F-1

## Round 1 — 2026-12-08, commit c118e5b (libs/tools = fa159c5)

Storybook build 09:48 (no `libs/angular-ui-kit/src` file newer); developer shots `tmp/story-shots/078/{build-m1,build-m2,build-m3,cmp-1..3,cmp-r}` all taken on it (09:50–09:54). Mine: `r1-reset`, `r1-reset2`, `r1-proto` (logs in `tmp/078/r1-*.log`). Opened 7 shots: header new story 360 L / 1280 D, sidenav new story 1280 L / 360 D, *Sidebar-First Layout* 1280 L / 360 L, *Prominent Brand* 360 D.

| AC | Result | Evidence |
|---|---|---|
| AC-1 | pass | 4 header + 6 sidenav inputs, `input<number \| undefined, number \| string \| null \| undefined>` + `toIntrinsicSize`, JSDoc per §2 with `@default undefined`; `test:tools` 23/23 |
| AC-2 … AC-4, AC-6 | pass | `header.logo-size.spec.ts` (33 tests, build.md); M1 attrs `400/80`, `64/64` on the rendered imgs |
| AC-5 | **fail** (F-R1) | DOM and 356/364 shots identical (8 F-1 by design, 12 raster: e.g. *Collapsed vs Expanded* 360 L 2 px Δ 1, *Sidebar-First Collapsed* 360 L 2 px Δ 1 at x 358, my pixel diff); but default rendering changes under a consumer `img` reset, see F-R1 |
| AC-7 | pass | M1 (`build-m1.log`) 360/1280 L/D: with pair pending = loaded for hdr, logo, title, end; control without pair: logo w 0, title x 28 → 76 (360) |
| AC-8 | pass | A 120 × 24, end slot inside the 56 px row (y 5.5 / 3.25); B 48 × 48, title x = logo x + 60; M2 xs…xl 120×24 … 480×96 |
| AC-9 | pass | compat 22: `ok header logo: your own emblem files carry their 100 × 100 before JS`, `ok sidenav: the natural brand image carries its 485 × 100 before JS` |
| AC-10 | pass | axe 0 in 32 shots (M1 8 + M3 24); existing header axe/decorative specs untouched |
| AC-11 | pass | no new built-in text |
| AC-12, AC-15 | pass | changelog draft (build.md: Added/Fixed/Migration/Compatibility, T026, measured shifts, ratio rule); header `logo` JSDoc + argType + both `@example`s per §2 |
| AC-13, AC-14 | pass | M1-S: lockup 160 × 32, emblem 32 × 32, wordmark 96 × 24 pending = loaded, name x 137 (control 41) |
| AC-16 (F-1) | pass (values) | M3 (`build-m3.log`): docked 165 × 48 / 181 × 64, drawn 34.0 / 37.3; drawer 196 × 48 / 64, drawn 40.4; `clearT` / `clearC` 12; hit true; img right < rail right; collapsed 32 unchanged; shots: lockup clear of chevron and close button in L and D |

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| F-R1 | must-fix | `logo.component.scss` (D-8a, **design error**, design.md corrected r1) | defaults render as in 3.56 in every setup: no `max-width` on `.lc-logo`, so a consumer's global `img { max-width: 100% }` (Tailwind preflight and similar) still applies; the shrink only in the sidenav brand row | `.lc-logo { max-width: var(--_lc-logo-max-width, none) }` (0,2,0) beats the reset: standalone `components-logo--full` host in a 100 px box with the reset injected: **232.8 px, `none`** (3.56 behaviour, rule removed in place: **100 px, `100%`**; `r1-reset2.log`). No known consumer has the reset (life-os checked), but it changes default rendering in a minor. Fix per design.md D-8 / §2 r1: drop the declaration and its comment from `logo.component.scss`; in `sidenav.component.scss` keep `min-width: 0` on `.lc-sidenav__logo-link lc-logo` and add `.lc-sidenav__logo-link lc-logo ::ng-deep .lc-logo { max-width: 100%; }`; update the pins in `sidenav.logo-size.spec.ts` l. 166–178 (no `--_lc-logo-max-width` anywhere; logo scss without `max-width`). Prototype in place (`r1-proto.log`): F-1 values identical (165/181/196, clear 12) and 6/6 shots identical to `build-m3` |
| F-R2 | nit | `sidenav.component.ts` `showLogo`, `logoSize` JSDoc (rewritten in this request) | `@default false` / `@default 'md'` (CLAUDE.md: every input has `@default`) | no `@default` (pre-existing; argTypes have defaults) |

Changelog for the release-manager: the *Compatibility* sentence "new internal entry `internal/image`" stays; no `max-width` note is needed once F-R1 is fixed.

**Verdict:** changes requested (F-R1). Round 2 needs only: the 3 F-1 stories + new sidenav story with M3 (360/1280, L/D), `r1-reset2` measure re-run (expect 100, `100%`), and a compare of the header/logo stories against `baseline`.

## Round 2 — 2026-12-08, commit 51cb7b1 (libs/tools = 863697e)

Storybook build 10:08 (no `libs/angular-ui-kit/src` file newer). Opened 0 shots: the 3 r2-m3 shots that differ from `build-m3` are raster at the right viewport edge (pixel diff, `076/r3-pxdiff.mjs`: *Sidebar-First Layout* 1280 L 8 px x 1278–1279, *Prominent Brand* 1024 L 4 px x 1022–1023, 360 L 2 px x 358; Δ 1 each), outside the logo row (x 16–198).

| AC / finding | Result | Evidence |
|---|---|---|
| F-R1 → AC-5 | **pass** | `logo.component.scss` byte-identical to 3.56 (`git diff 84ef214` empty); no `--_lc-logo-max-width` in `src/lib` outside the negative pins; sidenav rules l. 174–180 as D-8a r1. Reset re-run by me (`tmp/078/r2-review.log`): logo *Full* in 100 px box under `img{max-width:100%}` → **100, `100%`** (= 3.56); dev `r2-reset.log` same. Header + logo vs `baseline`: 188/188 identical (`r2-cmp-{1,2,3}`, summary lines checked) |
| AC-16 (F-1) | pass | M3 values in `r2-m3.log` equal `build-m3.log` in all 24 shots (diffed), axe 0 in 24; under the consumer reset the sidenav lockup still caps: 165 px, `100%`, clear 12 to the chevron (`r2-review.log`) |
| F-R2 | pass (closed) | `showLogo` `@default false`, `logoSize` `@default 'md'`; `test:tools` 23/23 |
| Pins | pass | `sidenav.logo-size.spec.ts` l. 162–183: both D-8a rules, no private property, logo scss without `max-width`, placeholder untouched |
| Other AC | unchanged | Round 1 stands; `git diff --quiet 863697e -- libs tools` holds |

No new findings; nothing outside this request.

**Verdict:** approved. Changelog: no `max-width` note needed (see round 1).
