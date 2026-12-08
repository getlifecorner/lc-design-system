# Build 078: logo sizes for custom logo sources (lc-header, lc-sidenav) and F-1

- **Branch:** `feat/3.57-header-logo-sizes` (from main 10fb402)
- **Commit:** `feat(header,sidenav,logo): request 078 — logo size inputs, sidenav lockup fits its brand row` (one commit)

## Files changed

| File | Change |
|---|---|
| `internal/image/ng-package.json`, `src/lib/internal/image/{index,intrinsic-size}.ts` | New internal entry (D-4): `toIntrinsicSize`, `intrinsicPair` (was `pair`), `IntrinsicSize`, moved unchanged from `logo.component.ts` |
| `logo/logo.component.ts` | Imports the helpers. *(r2, F-R1)* `logo.component.scss` unchanged from 3.56 (the r1 `max-width` rule removed) |
| `header/header.component.{ts,html}` | 4 inputs (D-1, D-5) + bindings; `logo` JSDoc, Features bullet, `@example` fixed + second example (D-7) |
| `sidenav/sidenav.component.{ts,html,scss}` | 4 + 2 inputs (D-2, D-3), `brandLogoSize`, natural-img `[attr.width/height]`; `showLogo`/`logoSize` JSDoc (*r2, F-R2:* `@default false` / `'md'`), 3.57 bullet; F-1 rules (D-8a r1: `lc-logo { min-width: 0 }` + `lc-logo ::ng-deep .lc-logo { max-width: 100% }`, D-8b) |
| `header.logo-size.spec.ts`, `sidenav.logo-size.spec.ts` | New: 33 + 24 tests |
| `header.stories.ts`, `sidenav.stories.ts` | Story *Custom Logo With Sizes* in each, argTypes (6 + `logo`), F-1 sentence in `logoSize` argType and both *Sidebar-First* descriptions |
| `entries.spec.ts`, `tools/compat/check-entries.mjs` | 6 → 7 internal entries / 128 → 129 subpaths |
| `tools/compat/template/src/app/probe-357.ts`, `home.{ts,html}`, `check-angular-majors.mjs` | AC-9 probe + 2 `EXPECT_IN_HTML` rows |
| `tools/components-manifest/extract-props.test.mjs` | AC-1: the 6 inputs reach get-documentation with lc-logo's type, `@default undefined` |

## Acceptance criteria

| AC | Covered by |
|---|---|
| AC-1 | `header.logo-size` (defaults, 9 coercion rows), `extract-props.test.mjs` (type = `lc-logo.srcWidth`, default `undefined`, JSDoc, transform) |
| AC-2 / AC-3 / AC-4 | `header.logo-size`: auto 2 imgs 400 × 80, dark/light 1 img, strings coerced; emblem 64 × 64; 5 one-value/invalid rows → no attrs |
| AC-5 | `header.logo-size` literal markup pins (built-in emblem, custom light, custom light + dark); temp spec old vs new template, 11 header/sidenav configs identical incl. comments (`tmp/078/zz-078-default-dom.spec.ts.txt`, `tmp/078/old-new.txt`); compare 364 baseline shots (below); full suite green |
| AC-6 | `header.logo-size`: built-in lockup 485 × 100, emblem md 48 / xs 24 with all pairs set |
| AC-7 | M1 (`tmp/078/build-m1.log`), 360/1280 L/D: with pair `pending = loaded` for logo, hdr, title, end (Δ 0); control without pair: pending logo w 0 (A) / 0 (B) |
| AC-8 | M1: A 120 × 24, end slot y 5.5 / 3.25 inside the 56 px row; B 48 × 48, title x = logo x + 60 (76 / 84). M2 (`build-m2.log`): xs…xl 120×24, 160×32, 240×48, 320×64, 480×96. `header.large-text`, `header.phone-end-slot` green |
| AC-9 | compat 22: `ok header logo: your own emblem files carry their 100 × 100 …`, `ok sidenav: the natural brand image carries its 485 × 100 …` |
| AC-10 | `header.axe`, `header.logo-decorative` unchanged and green; new axe test in `header.logo-size`; `--axe` on both new stories: 0 violations (8 shots) |
| AC-11 | No new built-in text; story texts English; German titles untouched |
| AC-12 / AC-15 | Changelog draft below; header JSDoc/stories per design §2 |
| AC-13 / AC-14 | `sidenav.logo-size`: expanded lockup pair, collapsed emblem pair, one value, defaults, built-in ignores; natural + pair, natural without (3.56 markup pin), tile + pair, rail. M1-S: lockup 160 × 32, emblem 32 × 32, wordmark 96 × 24 pending = loaded (control 0) |
| AC-16 (F-1) | M3 (`build-m3.log`, 360/1024/1280 L/D, `--axe` 24 shots, 0 violations): docked 165 × 48 (drawn 34.0) / 181 × 64 (37.3), drawer 196 × 48 / 64 (40.4); clearT 12, clearC 12, hitT/hitC true; img right 182 / 198 / 212 < rail 241 / 257 / 280; *Sidebar-First Collapsed* and the new story's sm lockup (160) unchanged. Rule pins in `sidenav.logo-size` (r2: both D-8a rules, no `--_lc-logo-max-width`, logo scss without `max-width`). *r2:* M3 (`r2-m3.log`) values identical to `build-m3` in all 24 shots, axe 0; reset check (`r2-reset.log`): logo *Full* in a 100 px box under `img{max-width:100%}` → **100 px, `100%`** (r1 build: 232.8, `none`) |

## Gates

All gates ran on the libs/tools content of `fa159c53a74a81f2bd159d446901ec92efd9d8ec` (WIP, amended into the final commit; `git diff --quiet fa159c5 -- libs tools` holds).

| Gate | Result |
|---|---|
| `test` (`--maxWorkers=4`) | 430 suites, 8077 passed, 8 skipped. Both full runs lost 2 random suites to the known worker SIGSEGV (list.columns, empty-state.tone / markdown, alert); each passes alone (5, 8, 38, 39). +2 suites, +57 tests vs 3.56 |
| `lint` | 0 errors (`--quiet`); 0 warnings in the 10 changed source/spec/story files (scoped run) |
| `build` | green, 130 `Built @lifecorner` lines (+ `internal/image`) |
| `npm run test:tools` | 23/23 (+1) |
| `build-storybook` | green, no `Failed to build the preview` |
| Story shots | compare vs `tmp/story-shots/078/baseline`, 91 stories × 360/1280 × L/D (`tmp/story-shots/078/cmp-{1,2,3}`): 344 identical, 8 F-1 shots different by design (*Sidebar-First Layout*, *… (Prominent Brand)*), 12 raster noise (≤ 9 px, channel Δ ≤ 29, they move between runs, `cmp-r`): no sidenav logo row in any of them except *Sidebar-First Collapsed* 360 (2 px at x 358, Δ 1, identical on rerun); *Above Sidenav*'s header logo keeps `max-width: none` and shows the same 9-px pattern (x 17–20, y 112–155) as *Drawer Mode* and *With Badges*, which have no logo (`tmp/078/noise.log`). New: `build-m1/`, `build-m2/`, `build-m3/` |
| `check-angular-majors --only=22` | PASS, 162 checks (+2) |
| `check-entries.mjs` (CI step) | PASS, 31 of 31; 129 subpaths (122 public, 7 internal); header only 410.4 kB raw / 125.7 kB gzip (3.56: 407.5 / 125.0, + `internal/image` and the inputs) |

**Round 2 (F-R1, F-R2)** on the libs/tools content of `863697e558dd197dc06a83954c3a261880a89166` (`git diff --quiet 863697e -- libs tools` holds). Changed: `logo.component.scss`, `sidenav.component.{scss,ts}`, `sidenav.logo-size.spec.ts` (2 tests rewritten, count unchanged, so the full-suite figures above stand).

| Gate | Result |
|---|---|
| `test`, affected suites | `src/lib/sidenav` (incl. placeholder) 17 suites, 362 passed; `src/lib/logo` 2 / 61; `picture.component` (reads the logo scss) 1 / 19 |
| `lint` (sidenav, logo scoped) | 0 errors; 1 warning, pre-existing (`sidenav.component.spec.ts` 173, unchanged file) |
| `build` / `build-storybook` | green, 130 `Built` lines / no `Failed to build the preview` |
| `test:tools` (manifest reads the JSDoc) | 23/23 |
| M3 (`tmp/078/r2-m3.log`, `tmp/story-shots/078/r2-m3`) | 4 stories × 360/1024/1280 × L/D: all 24 measures equal to `build-m3`; 21 shots identical, 3 differ by 2–8 px at the right viewport edge (x ≥ 1022/358/1278, Δ 1, raster); axe 0 in 24 |
| Reset (`tmp/078/r2-reset.log`) | 100 px, `100%` (expected; r1 build 232.8, `none`) |
| Compare vs `baseline` (`tmp/story-shots/078/r2-cmp-{1,2,3}`) | 12 logo + 35 header stories × 360/1280 × L/D: 188 of 188 identical |
| compat 22 | not rerun: CSS-only change, no `EXPECT_IN_HTML` row reads it (round 1: PASS, 162) |

## Deviations from the design

None in API, markup or values. Details the design left open, recorded for the review:
- D-8b selector: `.lc-sidenav--drawer:not(.lc-sidenav--collapsed) .lc-sidenav__logo:not(.lc-sidenav__logo--brand)`: a collapsed drawer (desktop `mode="drawer"` + `collapsed`) keeps `padding: 0`; otherwise its 32 px emblem would be squeezed by the 68 px padding.
- M3 module returns `null` for a text-brand row (no `lc-logo` img) instead of throwing (the new sidenav story's third rail).

## Changelog draft

### Added
- **Logo sizes for your own logo files on `lc-header` and `lc-sidenav`** (life-os website relaunch T026): `logoSrcWidth` / `logoSrcHeight` (full lockup, light and dark) and `logoEmblemSrcWidth` / `logoEmblemSrcHeight` (emblem) on both, forwarded to `lc-logo` and written as the `<img>` `width`/`height`, also in prerendered HTML; `lc-sidenav` also `brandLogoSrcWidth` / `brandLogoSrcHeight` for `brandLogoFit="natural"`. The browser reserves the box before the file loads: no layout shift (was: the logo 0 px wide until load, then 116.39 px for an xs lockup, the nav moving 40 → 156.39 px at 1280 px; the natural brand name +96 px). `logoSize` still sets the height. A dark file must have the same ratio as its light partner; give an SVG without `width`/`height` its `viewBox` size. Numbers or numeric strings; one value alone writes nothing; the built-in logo keeps 485 × 100 / the emblem's px square.

### Fixed
- **`lc-sidenav`**: an image lockup wider than its brand row (md 232.8 px in the 165 px beside the chevron of a 240 px rail) ran under the collapse chevron or the drawer's close button and past the rail; it now scales down, keeping its ratio, to that room (165 / 181 / 196 px), 12 px clear of the control. xs/sm lockups and the collapsed rail are unchanged. No API change.
- **`lc-header` docs**: `logo` is a flag (any non-empty value shows the full lockup), not an image URL; the old example `[logo]="'/assets/logo.svg'"` showed the built-in lockup.

### Migration
- life-os: set `logo="full"` with `logoSrc` / `logoDarkSrc` and `logoSrcWidth` / `logoSrcHeight` instead of the built-in dark lockup workaround.

### Compatibility
- No API breaks; new inputs optional, defaults render byte-identical (header and sidenav DOM); of 364 header, sidenav and logo shots only the 8 with an oversized lockup change (F-1), the rest are identical or raster noise. New internal entry `internal/image` (no semver guarantee).
