# Build 076: lc-hero aurora and curved edge, lc-steps, lc-note, lc-device-frame-notes, two Edu poses; round 2: P-2, lazy header menu; round 3: D-21, D-22; round 4: D-21 with Alt (F-4)

- **Branch:** `feat/3.55-hero-steps-note-character`, one commit `feat(hero,steps,note,header,character): request 076 …` (round 1 was 5a606b4; rounds 2–4 amended into it; round 3 code: 119afbe; round 4 code: see *Gates*)

## Files changed (paths under `libs/angular-ui-kit/src/` unless stated)

| File | Change |
|---|---|
| `lib/hero/*` | round 1: aurora, grid, curved edge, D-13 (unchanged in round 2) |
| `lib/steps/*`, `lib/note/*` (+ `ng-package.json` stubs), `lib/device-frame/device-frame-notes.*`, `styles/_theme-light.scss`, `assets/character/*`, `lib/character*`, `scripts/generate-character-assets.mjs`, `src/index.ts`, `lib/entries.spec.ts`, `src/testing/theme-tokens.ts`, READMEs | round 1 (see review.md round 1) |
| `lib/{accordion,alert,button,callout,card,chat,confirm-dialog,error-display,notification-center,page-header}/*.component.ts` | D-14: host `'[attr.title]': 'null'`, `title` JSDoc (+ `@default`) |
| `lib/title-host.spec.ts` (new) | D-14: 11 hosts without `title`, text kept, button's inner `title` (22 tests) |
| `lib/header/header.component.{ts,html,scss}` | D-14 host; D-15 … D-20: `@defer (when userMenuWanted())`, `@placeholder`/`@error` look-alike (`ng-template`), `menuReady`, idle/online scheduling, focus hand-over, cancel rules, `import type { MenuItem }`; 4 rules (`-box`, `-trigger`, `--pending`, `--unavailable`); JSDoc (class, `showUserMenu`, `userMenuItems`, `toggleDropdown`) |
| `lib/header/header.lazy-menu.spec.ts` (new) | AC-24 source scan + negative control; AC-26 … 28 with `DeferBlockBehavior.Manual` (19 tests) |
| `src/testing/defer.ts` (new, test-only) | `renderDeferBlocks(fixture)`: every `@defer` block `Complete` |
| 7 header specs | setup only (below) |
| `lib/header/header.stories.ts`, `docs/bundle-size.mdx` | §B7 texts; *App Shell Phone* and *Avatar Person Fallback* play: `findByRole('menu')` (waits for the chunk) |
| `tools/compat/check-entries.mjs`, `tools/compat/entries/{angular.json,src/app/shell.header.ts,src/app/app.routes.header.ts}` | 076 AC-23/24/26 checks, `header` configuration, `--header-before=<v>` |
| `tools/compat/check-angular-majors.mjs` | rows: look-alike in `tt/index.html` (AC-26/29); D-14 on all 6 pages |
| **r3** `lib/header/header.component.{ts,html}` | D-21: the pending-only effect adds a capture `keydown` listener on `document` next to `pointerdown` (`Tab` without Ctrl/Meta, Shift and Alt allowed (**r4**, F-4; r3 also excluded Alt), or Escape → `closeDropdown()`, no `preventDefault`); `(keydown.escape)` and `onLookAlikeEscape()` removed; class JSDoc sentence (§C2); **r4:** effect comment (macOS Option+Tab) |
| **r3** `lib/header/header.lazy-menu.spec.ts` | D-21: 9 tests (Tab, Shift+Tab, Tab on `body` after a click without focus, Alt/Ctrl/Meta+Tab keep it ×3, other keys keep it, loaded menu untouched, keydown listener only while pending, capture) → 28 tests. **r4 (F-4):** Alt+Tab and Alt+Shift+Tab join the cancel cases; negative controls only Ctrl/Meta+Tab (Alt case removed: design change note 4 reverses it) → **29 tests** |
| **r3** `lib/header/header.stories.ts`, `docs/bundle-size.mdx` | §C2 sentence (docs bullet; replaces "moving away before that cancels it") |
| **r3** `.storybook/preview.ts` | D-22: `provideRouter([], withRouterConfig({ resolveNavigationPromiseOnError: true }))` with a comment |

## Acceptance criteria

| AC | Covered by |
|---|---|
| 1–22, D-13 | round 1 (review.md: pass); Part A files unchanged in round 2 |
| D-14 | `title-host.spec.ts`; compat 6 rows; shots: host titles 0 in 560 (`titleHosts` in `r2-*.log`; review F-1 sweep: 288) |
| 23 | check-entries `header` app: initial kit = avatar badge button header icon icons internal/a11y logo theme, no `@angular/cdk`; `menu` lazy. Initial 510.2 → **407.5 kB raw**, 148.1 → **125.0 kB gzip** (CLI transfer 127.57 → 110.25 kB; round 4 run); lazy 113.0 kB raw / 27.9 kB gzip for the menu (+ 66.3 / 13.7 icon set, as on 3.54) |
| 24 | (a) Jest source scan: on 3.54.0 sources `["value import from /menu: MenuComponent, MenuItem", "<lc-menu> outside a @defer main block"]` (`tmp/076/b/t-ac24-old.log`), now `[]`; (b) check-entries: closure of `header.mjs` 10 kit files, forbidden `[]`, `import("…/menu")` ×2; on 3.54.0: 14 files, 7 forbidden (cdk bidi/overlay/portal/scrolling, internal/overlay, menu, tooltip). CI runs it (`ci.yml` step) |
| 25 | header `d.ts` vs 3.54.0: only private/protected members added (`tmp/076/b/header-dts.diff`); 0 assertions changed |
| 26 | 342 header/app-shell shots: trigger and header rects equal to `baseline-hdr.log` in all 342; pixels below; compat row + check-entries row (prerendered look-alike, no `lc-menu`) |
| 27 | lazy-menu spec: focused click → pending, no menu, `aria-expanded="false"`; `Complete` → real trigger focused, first `menuitem`, `aria-expanded="true"`, Escape → trigger; click without focus → first item; idle swap keeps focus; no focus taken when elsewhere |
| 28 | spec: `requestIdleCallback` once, `setTimeout(0)` fallback, offline → wanted only after `online`, cancelled on destroy; `Error` → `aria-disabled`, `--unavailable`, pending open cancelled, focus kept, click inert, `ErrorHandler` not called |
| 29, 30 | JSDoc, header docs, `bundle-size.mdx` *Header*; compat prerender without error or placeholder text; full suite incl. the 11 menu suites; changelog draft below |
| D-21 | lazy-menu spec (§C3 cases incl. change note 4: Tab, Shift+Tab, Alt+Tab, Alt+Shift+Tab cancel; Ctrl/Meta+Tab keep; all green; old D-19 tests unchanged). Texts: §C2 sentence in the class JSDoc (wrapped after "Escape or a"), the header docs bullet, `bundle-size.mdx` and the changelog draft (4 hits); "moving away" and "leaving first" 0 in `libs/`. Built FESM: `addEventListener("keydown", cancelOnKey, true)`; header-only app for `r2-app.mjs` / `r3-app.mjs` (round 4): **`tmp/076/d/entries/app-next/dist/header/browser`** (D-21 code in `main-IJQA4ZN3.js`: `key==="Tab"&&!o.ctrlKey&&!o.metaKey`) |
| D-22 | `navigation-bottom-nav--default` (no own router), click on *Household* (`routerLink` `/household`, no route): `errors: []`, `location.href` unchanged (`tmp/076/c/d22.log`, measure `tmp/076/c/measure/d22.mjs`). The URL before the click is `/`: the router's history restore after the failed initial navigation, the same with or without the option (`NavigationError` is emitted either way, `_router-chunk.mjs` l. 4080–4090) |

**Setup-only spec changes (AC-25, no assertion changed):** `await renderDeferBlocks(fixture)` after `createComponent` in `beforeEach` of `header.component`, `header.trigger-name`, `header.context-placement`, `header.avatar-fallback`; in the `render()` helper of `header.axe`; per test (now `async`) in `header.app-shell` (*opens the menu from the avatar trigger*, *member menu* `beforeEach`), `header.large-text` (2 tests via `renderLoaded`), `header.middle-slot` (*renders them as menuitems…*). Reason: the menu is in a `@defer` block; these tests describe the loaded menu. **One changed assertion (D-14):** `card.footer-layout.spec` *defaults to "default" and adds no host class or attribute* pinned the host attributes of `<lc-card title="…">` as `['title']`, exactly the tooltip P-2 removes; now `[]` (comment in the spec). **Round 3, setup only:** the existing D-19 test *Escape on the pending look-alike* gets `fixture.detectChanges()` between the click and the Escape keydown (comment in the spec): the listener now comes from the pending effect, which runs in the next change detection (a browser runs it before the next key press); before, Escape was dispatched in the same task as the click. Its assertions are unchanged.

## Gates, round 4 (Node 24.21.0; on f96f917: `git diff --quiet f96f917 -- libs tools`; logs in `tmp/076/d/`)

| Gate | Result |
|---|---|
| `test` | full suite (`--maxWorkers=4`, first run, no `SIGSEGV`): 425 suites, **7986 passed**, 8 skipped (round 3: 7985; F-4: +2 Alt cancel cases, −1 Alt keep case); lazy-menu spec 29 / 29 (`r4-t-lazy.log`) |
| `lint` | 0 errors (`--quiet`); `header/` scoped: 0 problems |
| `build` | ok, 129 entries; header FESM `cancelOnKey`: `event.key === "Tab" && !event.ctrlKey && !event.metaKey \|\| event.key === "Escape"` (no `altKey`), `import("…/menu")` ×2 |
| `check-entries.mjs --keep` | PASS 31 / 31; header only **407.5 kB raw / 125.0 kB gzip / 110.25 kB CLI**, lazy 179.3 kB raw / 41.7 kB gzip in 2 files (round 3: 407.5 / 125.0 / 110.19) |
| `build-storybook` | ok, no `Failed to build the preview` (rebuilt after the mdx edit; story-shots accepts it). No shots: F-4 changes only the pending-only listener (review: no compare) |
| `test:tools`, compat `--only=22` | not rerun: `tools/` unchanged since round 2; the keydown listener is browser-only (prerendered HTML unchanged, round 3: 158 checks on 119afbe) |

Round 3 (on 119afbe, superseded): Jest 7985, lint 0, build ok, check-entries 31 (407.5 / 125.0 / 110.19), compat 158 byte-identical to round 2; logs `tmp/076/c/`. Round 2 (on 88203bc, superseded): shots `tmp/story-shots/076/r2-{a,b}/` (342 vs `baseline/`: 337 identical, the rest known races) and `r2-p2{a,b}/` (218: chat clocks only). Round 3 changes no story render (header docs text only), so no compare was rerun; §C3 lists the review's.

## Deviations (rounds 1 and 2: accepted in review.md; rounds 3 and 4: none)

Round 2, accepted: (1) refs `#userMenuButton` / `#userMenuLookAlike` (design's `userMenuTrigger` shadows the input); (2) look-alike focus tracked by `(focus)`/`(focusout)`, a focus-out to nowhere forgotten only while the button is connected and unfocused; (3) two story plays wait for the menu (`findByRole`).

## Changelog draft (3.55.0)

The life-os website one-pager (concept `website-one-pager.md` §7) built from the kit, and the cockpit's header back under its bundle budget. Gap IDs: life-os G-OP1, G-OP4, G-OP8, G-OP11, G-OP12, kit-gap-header-menu; P-1, P-2 of request 076. No API breaks.

### Added
- **`lc-hero color="aurora"` and `grid`** (G-OP1): two radial glows over #0f3e47 → #082328, pure CSS, no images or animation. White text ≥ 6.21:1 at the brightest point, 5.20 over a grid line; with `variant="light"` a pastel aurora (10.78 / 5.40 / 4.72). `grid` adds a decorative 56 px line grid faded towards the top end, behind the content, hidden in forced colours.
- **`lc-hero edge="curve"`** (G-OP4): the bottom edge becomes a wide arc in `--lc-hero-edge-color` (default `--color-background`; set it to the next section's colour). It is cut from the bottom padding, so the hero keeps its height (DE story: 446.84 px at 360, 464.48 at 1024/1280) and 8 px stay between content and arc. Depth below 640 / from 640 / from 1024 px: sm 16/24/32, md 24/32/40, lg 32/40/56, slim 8/12/16.
- **`lc-steps`** (`@lifecorner/angular-ui-kit/steps`, G-OP8): a static numbered `ol` from `steps: StepsItem[]`, vertical below `--lc-steps-breakpoint` (48rem of its own width) and horizontal above, already in prerendered HTML; `orientation` forces one, `headingLevel` makes labels headings. No buttons or Tab stops. Contrast (worst of 5 surfaces): number 8.48 / D 6.35, circle 4.15 / D 7.57, label 16.88 / 13.15, description 7.19 / 9.25.
- **`lc-note`** (`@lifecorner/angular-ui-kit/note`, G-OP11): title, optional `detail`, optional „Example“ chip (`example`, `exampleLabel`), `headingLevel`, content slot; white inside `lc-hero` in both themes (17.73 / 7.55 / 8.48). Hooks `--lc-note-radius`, `--lc-note-bg`, `--lc-note-shadow`.
- **`lc-device-frame-notes`** (G-OP11 placement, in `/device-frame`): puts `[frame-notes]` beside an `lc-device-frame`, over the bezel only (0 px over the screen, 2 px gap), or under the frame at full width when there is no room (360 px: no horizontal scroll); `side="start"`. Pure CSS.
- **`lc-character` poses `looks-ahead` and `peeks-around-corner`** (G-OP12), light and dark, as component, string entry and files: 16 poses.

### Changed
- **`lc-header` loads its user menu lazily** (kit-gap-header-menu, life-os cockpit 195 kB gzip > 180 kB budget): `lc-menu`, the CDK overlay and `lc-tooltip` are a chunk of their own (about 28 kB gzip), loaded when the browser is first idle after the header renders (offline: at the next `online` event) or at once on the first use of the trigger. A header-only app: initial JS 510.2 → 407.5 kB raw, 148.1 → 125.0 kB gzip (CLI estimate 127.57 → 110.25 kB). Until then, and in prerendered HTML, a look-alike trigger with the same box, name, `aria-haspopup="menu"` and `aria-expanded="false"` stands in (trigger and header rects unchanged in 342 shots); its first click, tap, Enter or Space opens the menu when it arrived and focuses the first item. Tab, Shift+Tab, Escape or a press outside before then cancels it; a switch to another window doesn't. A failed load leaves the trigger with `aria-disabled="true"` until a reload, without an error.

### Fixed
- **No static `title` attribute on the host** of `lc-accordion`, `lc-alert`, `lc-button`, `lc-callout`, `lc-card`, `lc-chat`, `lc-confirm-dialog`, `lc-error-display`, `lc-header`, `lc-notification-center`, `lc-page-header` (P-2) and `lc-hero` (P-1): `title="…"` showed a browser tooltip over the whole component (288 + 65 hosts in the kit's stories, now 0). Visible titles unchanged; `lc-button`'s inner button keeps `title` as its tooltip.

### Compatibility
- No API breaks; `HeroColor`, `CharacterPose` gain members. `lc-header`: inputs, outputs, `toggleDropdown()`, `closeDropdown()`, `isDropdownOpen()` unchanged; `lc-menu` is in the DOM only after the chunk loaded, so a unit test that opens the menu right after creating the header renders the block first (`for (const b of await fixture.getDeferBlocks()) await b.render(DeferBlockState.Complete)`). An app that renders `lc-sidenav` eagerly still bundles `lc-menu` (defer it, *Bundle Size › Side navigation*). An own `[attr.title]` on these 12 hosts no longer applies. Tested: 7986 unit tests, Angular 22 consumer build and prerender (158 checks), check-entries 31 checks. (Docs site only, no changelog line: the Storybook preview router resolves an unmatched navigation instead of logging `NG04002`, D-22.)
