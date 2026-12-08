# Review 076: lc-hero aurora and curved edge, lc-steps, lc-note, lc-device-frame-notes, two Edu poses

## Round 1 — 2026-12-07, commit 5a606b4

Storybook build 19:28 (no `libs/angular-ui-kit/src` file newer). Shots: developer `tmp/story-shots/076/` (126 new) and `cmp-{a,b,c}/` (372 compare); mine `r1/` (36 new-story shots, dev measure `/zz-076/m.mjs`: **36/36 hash-identical** with the developer's, so their measure log `tmp/076/new.log` stands), `r1-ft/` (Focus Title). `diff -rq cmp-* baseline`: only the 5 shots build.md names. Opened 7 shots (In The Hero 1280 L / 360 D, Steps Orientations 1280 D, Curved Edge Colors 1280 D, Note Example 360 D, Website Poses 1280 L, Aurora Light 360 L).

| AC | Result | Evidence |
|---|---|---|
| AC-1 | pass | `.hero--aurora` after the loop, band equal in L and D (shots); 9 other colours identical (156 hero(-hosting) shots) |
| AC-2 | pass | *Aurora Grid* 1280 D: `background-size 56px 56px`, `pointer-events none`, `z-index -1`, host `isolation: isolate` (r1.log) |
| AC-3 | pass | `hero.contrast.spec`: white ≥ 6.21, on a grid line 5.20, emphasis chip 11.66; pastel 10.78 / 5.40 / 4.72 |
| AC-4, AC-5 | pass | aurora spec (FC rule hides `::before`/`::after`, no `url(`, no animation); compat row 2 |
| AC-6 | pass | *Aurora*, *Aurora Band*, *Aurora Slim* 360/1280: no clipping, white text |
| AC-7, AC-8 | pass | *Curved Edge* (DE): height with = without curve 446.84 @360, 464.48 @1280; arc depth 32 / 56, 8 px above the arc at every width; arc colour = page (`rgb(255,255,255)` L, `rgb(10,18,27)` D) |
| AC-9 | pass | *Curved Edge Colors* L/D all gaps 8; straight heroes hash-identical with the baseline |
| AC-10 | pass | steps spec (roles, number once, 0 button / tabindex, axe 0) |
| AC-11 | pass | *German*: vertical @360 (li 60.19/81.19, label x+64, `sw` = `cw` 328), horizontal @1280 (4 × 294); *Orientations* hook row horizontal in 32rem |
| AC-12 | pass | contrast spec, worst of 5 surfaces (deviation 2, accepted) |
| AC-13, AC-14 | pass | note spec; *On A Band* notes `rgb(255,255,255)` in L and D; chip „Beispiel“ |
| AC-15, AC-16 | pass | frame notes: note ∩ screen 0 in every case, gap 2.00 beside (phone sm/md, laptop sm/md), stacked at 360 at host x and full width (328), `scrollWidth` = host; `lc-device-frame` baselines identical |
| AC-17 … 19 | pass | 32 assets, `cmp` equal to life-os; *Website Poses* dark files on the band at 168/120; brand check design §1 (deviation 1: one raised brow on *peeks*, as drawn: accepted) |
| AC-20 | pass | 367/372 identical; *All Poses* ×4 on purpose; *Focus Title* see below |
| AC-21, AC-22 | pass | argTypes with description and default (grid, edge, steps, note, side); compat 151 checks incl. 4 new rows |
| D-13 | pass | `lc-hero[title]` 0 in all 126 + 372 shots and in r1 (`titleHosts` 0) |
| P-2 | **fail** | F-1 |

**Deviations (build.md):** 1 brows pin (peeks has one raised brow in the brand file, copied unchanged): accepted. 2 steps contrast over 5 surfaces (stricter than §5): accepted, values ≥ 4.5 / 3. 3 count changes (entries 122/128, assets 32, poses 16, minified `:before`): accepted.

**Focus Title 1-pixel difference:** raster noise, accepted. My re-shoot: 1024 D now identical, 1280 D differs at the same pixel (60,104), Δ 11, on the ring's left edge; the developer's run had it the other way round. Not a rendering change.

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| F-1 | must-fix (owner decision 16:27, P-2) | 11 components with a `title` input | No static `title` on the host (as `lc-hero`, D-13) | A static `title="…"` stays on the host as a browser tooltip over the whole component. Sweep (`baseline-p2*.log`, `baseline-hdr.log`, 1280 L): `lc-card` 91 hosts in 33 stories, `lc-accordion` 51 / 14, `lc-header` 50 / 39 (all 25 app-shell stories), `lc-alert` 41 / 12, `lc-page-header` 27 / 11, `lc-chat` 19 / 19, `lc-error-display` 4 / 2, `lc-callout` 3 / 3, `lc-confirm-dialog` 2 / 2; `lc-button` and `lc-notification-center` have no story with a static title but no host binding either (same Angular rule). Compat `home.html`: 9 hosts. Fix: design.md D-14 |

Item 6 (AC-23 … 30) is designed in design.md Part B (D-15 … D-20); it is not reviewable yet.

**Verdict:** changes requested (F-1, item 6).

## Round 2 — 2026-12-08, commit d0f2027 (libs/tools = 88203bc)

Storybook rebuilt once (story-shots refused the build: `card.footer-layout.spec.ts` newer). Developer shots `r2-{a,b,p2a,p2b,cd,chat,fhn,fhn2}/` checked by `diff -rq` and rect logs (no `libs` change since). Mine: `r2-look-{a,b}/` (342 shots with the **real `@placeholder`**: `requestIdleCallback` stubbed, story remounted, measure `r2-look-measure.js`), `r2-look-ctl/` (control), `r2-keys.log` (CDP keys/touch on *Default*, docs pages), `r2-app.log` (check-entries' production header-only app from 88203bc: prerender with JS off, lazy chunks delayed 3 s or 404). No shot opened.

| AC | Result | Evidence |
|---|---|---|
| D-14 | pass | 11 hosts `'[attr.title]': 'null'` + JSDoc (button: inner `title` kept); `title-host.spec` 22 tests; host titles **0** in 560 developer shots and 342 of mine (F-1 sweep was 288); `baseline-p2/` 202/218 identical, the 16 others: 15 chat clock column only (x 1181–1250 / 51–55, two whole-frame diffs gone in `r2-chat`), confirm-dialog identical in `r2-cd`; prerendered `<lc-header>` has no `title` |
| AC-23 | pass | check-entries (`entries.log`): initial kit without menu, tooltip, internal/overlay, CDK; **510.2 → 407.6 kB raw, 148.1 → 125.0 kB gzip**; menu in a lazy chunk (`r2-app`: 2 non-initial chunks, loaded after idle) |
| AC-24 | pass | Jest scan fails on 3.54 sources (2 violations, `t-ac24-old.log`), FESM closure 10 files / 0 forbidden vs 3.54.0 14 / 7; `ci.yml` l. 85 |
| AC-25 | pass | `header.component.d.ts` diff: 12 private/protected members only; 7 header specs change setup only (`renderDeferBlocks`, `async`), read in the diff |
| AC-26 | pass | Loaded: header + trigger rects = `baseline-hdr.log` in 342/342, hashes 337 + 5 known flakes (*Full Height Nav*, *Toasts* dark; each fhn shot identical in one dev run). **Look-alike** (372 triggers): rects 342/342, all `aria-haspopup="menu"`, `aria-expanded="false"`, no `lc-menu`; 300 identical, 42 explained: 18 theme-toggle icon after a remount in light (6 stories; control run without the stub byte-identical), 8 lazy sidenav (same in control), 16 raster Δ ≤ 5 on ≤ 38 px or known flakes. Real app: header clip with JS off = after the swap (hash `bf31c977…` @360, `2629e629…` @1280), trigger 48 × 48 unchanged |
| AC-27 | pass | *Default*, real keys: Tab logo → trigger; Enter → focus „Profile“ menuitem, `aria-expanded="true"`; Escape → trigger; Space same. Look-alike: Enter, Space and a touch tap (360) swap, open and focus item 1; Escape → real trigger. Real app, chunk 3 s: Enter → `--pending`, `cursor: progress`, `aria-expanded="false"`, focus stays → menu opens on arrival with item 1 focused; Shift+Tab or a click outside while pending → stays closed (X1, X2) |
| AC-28 | pass | idle load without interaction (390/390 story menus after 800 ms; app within 2.5 s); 404 chunk: `aria-disabled="true"`, `--unavailable`, `not-allowed`, Enter inert, focus kept, also from a pending open (E2); 0 console errors or exceptions; offline guard by Jest |
| AC-29 | pass | header docs page renders the „Lazy user menu (3.55)“ bullet; *Bundle Size › Header* h2, 5 bullets, the measured sizes, the `lc-sidenav` note; JSDoc (class, `showUserMenu`, `userMenuItems`) |
| AC-30 | pass | changelog draft (Changed, Fixed, Compatibility, kit-gap-header-menu, sizes, no API break); compat 158 checks incl. the look-alike row, AS-33 unchanged |

**Deviations (round 2):** 1 `#userMenuButton` / `#userMenuLookAlike` (internal; avoids shadowing the input): accepted. 2 focus tracked by `(focus)`/`(focusout)`, focus-out to nowhere kept while removed: accepted, the real swap keeps focus (K, B, C, E2). 3 two story plays use `findByRole`: accepted (stories only). **Changed card assertion** (`card.footer-layout.spec`, `['title']` → `[]`): accepted, it pinned exactly the P-2 tooltip the owner removed.

**F-1** (round 1): closed by D-14.

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| F-2 | nit (known limit, backlog) | `lc-header` pending open, D-19; `bundle-size.mdx` and changelog wording | D-19's aim: a late chunk never opens a menu the user has left | Enter on the look-alike, then Tab past the **last** tab stop (focus to the browser UI; headless: `body`, `relatedTarget` null): no cancel, the menu opens 3 s later with item 1 focused (`r2-app.log` X3). Same as a window switch, which D-19 keeps on purpose; on real pages content follows the header, so Tab lands on an element and cancels (X1). Docs say "moving away before that cancels it", changelog "leaving first cancels": write "moving to another element, Escape or a press outside cancels it" (release-manager: changelog; backlog: mdx) |
| F-3 | nit (backlog) | Storybook preview (`.storybook/preview.ts` `provideRouter([])`) | no console error on a story | `NG04002: 'iframe.html'` logged on *Default* and the header docs page in every session (pre-existing, not 076); e.g. `withDisabledInitialNavigation()` |

**Verdict:** approved. Open: F-2, F-3 (nits).

**Owner decision 2026-12-08 01:11:** F-2 and F-3 ship in 3.55.0; specified as D-21 and D-22 in design.md Part C. Round 3 checks them (design.md §C3).

## Round 3 — 2026-12-08, commit 91e1204 (libs/tools = 119afbe)

Developer's Storybook build (01:19, not stale) and header-only app `tmp/076/c/entries/app-next/dist/header/browser` (D-21 in `main-4GPLPL62.js`). Mine: `r3-app.mjs` → `r3-app.log` (round-2 cases plus X4 Escape, X5 Ctrl+Tab, X6 Alt+Tab, X7 script click then Tab), `r3-keys.mjs` → `r3-keys.log` (A–F plus G: real click on *Household*), compares `r3-hdr/` (342, rect + title measure, `r3-rects.mjs`) and `r3-p2/` (218), pixel diffs `r3-pxdiff.mjs`, re-shoots `r3-probe/`, `r3-cd/`. No shot opened.

| AC | Result | Evidence |
|---|---|---|
| D-21 code | pass, except Alt (F-4) | `cancelOnKey` capture listener only while pending, no `preventDefault`; `onLookAlikeEscape` gone from the `d.ts` (AC-25 still private/protected only); 28 lazy-menu tests green (`tmp/076/c/t-lazy.log`) |
| D-21 app | **fail (F-4)** | X3 Tab past the last stop: `left`/`after` menu false, `exp` "false", focus `body`, `lcMenu` true (fixed). X4 Escape: closed, focus look-alike → real trigger after the swap. X5 Ctrl+Tab: focus stays, menu opens on item 1 (as designed). X7 script click (no focus) + Tab: focus logo, stays closed. **X6 Alt+Tab: focus moved past the last stop (`body`), menu opened 3 s later with item 1 focused, `exp` "true".** K, X1, X2, E1, E2, P/L 360/1280 as in round 2 (prerender = loaded hashes `bf31c977…`, `2629e629…`), `errors: []` in all 13 sessions |
| D-21 texts | pass | C2 sentence in class JSDoc (l. 153–154), `header.stories.ts` l. 214, `bundle-size.mdx` l. 162–164, changelog draft: 4 hits; rendered on both docs pages (`r3-keys` F: `cancel` true, `old` false); "moving away"/"leaving first" 0 in `libs/` |
| D-22 | pass | `errors: []` in all 8 `r3-keys` sessions (A–E *Default*, header docs, *Bundle Size*, G) where round 2 logged `NG04002` in each; G (*Bottom Nav › Default*, 360, real mouse click on *Household*): `location.href` unchanged, `aria-current` still „Today“; router lines 4080–4090 / 4655–4662 read |
| AC-26, D-14 | pass | `r3-hdr`: 334/342 identical, header + trigger rects 342/342 = `baseline-hdr.log`, 390/390 triggers loaded after 800 ms, title hosts 0 in 560 shots. The 8: *Full Height Nav* ×4 and *Toasts* 1280 D (known flakes; Toasts = `r2-a` shot, fhn 360 D = `r2-look-a`), *Wide Page* and *Wide Page With Right Column* 360 D (1 px Δ 5 at 334,875, = `r2-look-a`), *Above Sidenav* 360 D (9 px Δ ≤ 29 on the active sidenav pill's 12 px corners; re-shoot identical to baseline) |
| P-2 | pass | `r3-p2`: 202/218 identical; 15 chat stories differ only in the clock column (x 1182–1250); *Confirm Dialog › Initial Focus Cancel DE* = `r2-p2b` shot (800 ms measure delay), re-shoot without measure identical to `baseline-p2` |

**Deviations (round 3):** none in build.md. The one setup change (`detectChanges()` before the Escape keydown in the D-19 test) is accepted: the listener exists from the next change detection, as in a browser.

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| F-4 | must-fix (design error, D-21; owner decision 01:11 ships F-2 in 3.55.0) | `header.component.ts` `cancelOnKey` (l. 525–528) and its comment (l. 512–516); `header.lazy-menu.spec.ts` l. 360 | Alt/Option+Tab and Alt+Shift+Tab cancel a pending open like Tab; Ctrl/Cmd+Tab keep it (design.md change note 4) | `!event.altKey` keeps the open. X6 (Chromium, real keys): Alt+Tab moves the focus past the last stop and the late menu takes it back to item 1. On macOS no OS takes Option+Tab: it is how Safari (default) and Chrome reach every button and link, so the F-2 hole stays open for exactly the Safari keyboard user. My design's premise ("the OS swallows Alt+Tab") was wrong |
| F-5 | nit | build.md changelog draft, `bundle-size.mdx` l. 156 | sizes of the last check-entries run | draft and mdx say 407.6 kB raw / CLI 110.22 kB; round 3 measured 407.5 / 110.19 (gzip 125.0 unchanged). Take the round-4 numbers |

**Verdict:** changes requested (F-4). Round 4 checks: `r3-app.mjs` on the rebuilt header-only app (X6 `after` as X3; X5 still opens), the spec's Alt cases, F-5 numbers. No story compare: the change is inside the pending-only listener.

## Round 4 — 2026-12-08, commit 334b26d (libs/tools = f96f917)

`git diff --quiet f96f917 -- libs tools` holds; f96f917 vs 91e1204 changes only `header.component.ts` (condition + comment), `header.lazy-menu.spec.ts` and `bundle-size.mdx` l. 156. Header-only app `tmp/076/d/entries/app-next/dist/header/browser` (`main-IJQA4ZN3.js`: `key==="Tab"&&!o.ctrlKey&&!o.metaKey||o.key==="Escape"`). Mine: `r4-app.mjs` (= `r3-app.mjs`, own OUT `r4-app/`, plus X8 Alt+Shift+Tab, X9 Meta+Tab) → `r4-app.log`, 15 sessions. No story compare, no shot opened.

| AC | Result | Evidence |
|---|---|---|
| D-21 app (F-4) | pass | X6 Alt+Tab: `left` focus `body`, `exp` "false", menu false; `after` (3.5 s, chunk arrived, `lcMenu` true) focus `body`, `exp` "false", menu false = X3 `after`. X5 Ctrl+Tab and X9 Meta+Tab: focus stays on the pending look-alike, `after` focus item 1 (`menuitem`), `exp` "true" (kept, as designed). X8 Alt+Shift+Tab: focus logo, stays closed. K, X1–X4, X7, E1, E2 as in round 3; P/L 360/1280 hashes `bf31c977…`, `2629e629…` (prerender = loaded); `errors: []` in all sessions |
| D-21 code + spec | pass | `cancelOnKey` l. 528 `Tab && !ctrlKey && !metaKey`, comment l. 512–518 = change note 4; spec l. 327–348 `it.each` Tab / Shift+Tab / Alt+Tab / Alt+Shift+Tab cancel (not prevented, late menu closed, no item focused), l. 364 Ctrl/Meta keep with item 1 focused = §C3; 29 / 29 (`tmp/076/r4-t-lazy.log`) |
| D-21 texts | pass | §C2 unchanged (Alt not named, correct): JSDoc, changelog draft "Tab, Shift+Tab, Escape or a press outside … a switch to another window doesn't" |
| AC-23 (F-5) | pass | `tmp/076/d/check-entries.log` l. 50: 407.5 kB raw / 125.0 kB gzip / 110.25 kB CLI; `bundle-size.mdx` l. 156 "510.2 kB to 407.5 kB raw", 125.0 gzip; build.md AC-23 row and changelog draft "127.57 → 110.25 kB"; 407.6 / 110.22 / 110.19 0 in `libs/` and the draft |

**F-4, F-5** (round 3): closed.

### Findings

None.

**Verdict:** approved. No open findings from this review (F-1 … F-5 closed; F-2 and F-3 shipped as D-21/D-22).
