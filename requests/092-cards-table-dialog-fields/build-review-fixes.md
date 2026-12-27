# Build 092, findings of the reviews of "sidenav" and "frame"

Branch `feat/4.1-part-review`, working copy `wt/cards`. **Joined on 27 Dec, 02:24, as `ddf9f927..309d71c6`** (3 commits, fast-forward). R-F1 to R-F3 are not in this part.

| Finding | Commit | Built | Measured |
|---|---|---|---|
| R-S1 (must-fix, log 01:13, [review-sidenav.md](review-sidenav.md)) | `b10385ae` | A page with an open group starts on its prerendered HTML again; new check `hydration.spec.ts` | *R-S1* |
| R-S2 (should-fix, [review-sidenav.md](review-sidenav.md)) | `309d71c6` | The three lines of the review in `app-shell.component.scss`, the assertion, the line in `changelog-draft.md` (*Fixed*) and its place among the baselines | *R-S2* |
| R-H1 (should-fix, [review-frame-hero.md](review-frame-hero.md)) | `3501b675` | The rule of design-b5 §3 right after the 56 px tiles in `hero.component.scss`: below 640 px a slim hero with a `titleHighlight` draws no lines. A slim `aurora` band with `showGrid` is the last one of `title-highlight-on-every-band`. One sentence each in the JSDoc and the argType of `showGrid` | *R-H1* |
| R-H2 (nit, taken along) | `3501b675`, `changelog-draft.md` | "at least 4.65:1" replaced by the designer's sentence (4.5:1 on the ground, 3:1 on the lines) in the changelog draft and in the story's text; the comment above the tests of the highlight in `band.spec.ts` | text only |

## R-S1, hydration of `lc-sidenav` with an open group

| | |
|---|---|
| Cause | `@let reserveInside` stood first in the block of an open group (since `3ec99d49`, my commit). Angular finds the node after an `@let` by a path; at the top of a block that path starts at the component's host, and by then the anchor of `cdkTrapFocus` stands in front of the `<aside>`. The server doesn't send that anchor |
| Fix | The `@let` is the first line inside `<div class="lc-sidenav__nav-children">`. The placeholder has no focus trap and wasn't broken; it is written the same way, so that the two stay alike |
| DOM, changelog | unchanged; no entry, the fault was never released |

**The same trap elsewhere.** All 129 templates of the kit, read with Angular's own parser, each `@let` and `<ng-content>` in a block without an element of that block above it:

| Where | Result |
|---|---|
| `combobox:100`, `file-upload:99`, `pipeline:3`, `waterfall-chart:40` | An `@let` at the top of a loop, in 4.0.0 too. Not at risk: nothing puts a node in front of theirs (no focus trap, no `insertBefore`). The element itself reads the value, so the `@let` can't move inside |
| The other four with `cdkTrapFocus`: modal, drawer, gallery, date range picker | No such place |
| Templates an app puts into the sidenav, `lcSidenavLabel` (since 3.47) and `lcSidenavRail` (3.51) | **The same limit, in 4.0.0 too:** an `@let` in front of the element, read by an inner block, gives NG0502. The JSDoc of both now says where it belongs |

**The check:** `lib/hydration.spec.ts` with `testing/hydrate.ts`, 17 tests, 5 to 8 s, in the normal Jest run and in CI, without a build or a browser. Without the fix 7 fail: six pages with NG0502, and the rule.

| It catches | It doesn't catch |
|---|---|
| A hydration error, or an element drawn anew, on eleven pages: sidenav docked, as links, on the rail, as an open drawer, in the app shell, with an app's label template; the placeholder; open modal, drawer and confirm dialog; pipeline and waterfall chart | The other components (about 100), the templates of apps, the demo's own pages |
| By a rule on the source, in every template with `cdkTrapFocus`: an `@let` or `<ng-content>` at the top of a block, also in parts no page draws | Other directives that insert nodes; what depends on layout or a breakpoint (jsdom has neither); `@defer` and event replay |

So every demo route in the browser stays a gate. **Demo builds, 16 routes at 1280 and 360 px:**

| | `ddf9f927` | `309d71c6` |
|---|---|---|
| Pages with NG0509 | 28 of 32 | 0 |
| "Tasks" opens its page without a reload | 14 of 28, none in the drawer | 28 of 28 |
| Links in the drawer at 360 px | 3 | 14 |

- `story-shots.mjs --demo --net` over all routes (on `b10385ae`): no Angular error, no foreign request. It still ends with 1, for one 404 on the five project pages: `tabler-icons/outline/markdown.svg`, known since 4.0.0 (`build-demo.md`, *Backlog*).
- At 1280 px my click also worked without the fix; the first developer and the reviewer saw the first one stay on the page. With the fix the reviewer's clicks work too.
- For the backlog: insert the anchors of the focus trap after the first render (`afterNextRender`). Then no template, and no app, has to know this limit.

## R-S2, page height beside a long side navigation

Story `bottom-slot-below-header`, page height in px, static Storybooks of `a9396914` and of the joined head:

| Items, window | Before | Now |
|---|---|---|
| 13, 1280 × 600 · 1024 × 600 · RTL | 728 | 600 |
| 13, 1280 × 600, 200 % text | 990 | 600 |
| 13, 1280 × 400 | 728 | 400 |
| 3, 1280 × 600 · 13, 1280 × 900 | 600 · 900 | unchanged |

Nav, panel, list and slot keep their boxes (nav 64…600, list 571/443, slot 539…600). The wheel beside the list moves nothing (before: the page by 128 px), over the list it scrolls the list. Demo, 16 routes at 1280 × 600 and 900 px, at the top and the end of the page: 32 of 32 with the same boxes and page height (it uses `navPlacement="full-height"`, which never had the fault).

## R-H1, design-b5 §7

Chromium, light and dark, the same values in both.

| Check | Result |
|---|---|
| `::before` of the last band at 320, 360, 639 · 640, 1024, 1280 px | `none` · `block` with its two gradients |
| Its title | 18 px · 20, 24, 24 px, all bold; page +0 |
| Long title on `aurora-slim`, second half highlighted by script, lowest contrast in the box of its words | 414 px 3.86 → 5.32 (9 pixels under 4.5 → 0) · 414 px, shorter body 4.32 → 5.72 · 480 px 3.97 → 5.39 · 639 px 4.51 → 5.56 · 640 px 5.35, unchanged |
| Height of that hero with and without the highlight | equal at every width |
| `aurora-slim`, `aurora-grid`, `curved-edge-colors` × 360, 1280, light and dark, against 4.0.0 | 12 of 12 shots equal |
| `title-highlight-on-every-band` × 360, 1024, 1280, light and dark | axe 0 violations in 6 shots |
| `band.spec.ts`, computed for 15 brand colours and both values of the six accents | lowest on a line 3.91 (as in the design), pinned; where two lines cross at least 3 (3.22 with the lower line rounded to 8 bits; the design's 3.24 is unrounded, so the number isn't pinned) |

## Gates

| Gate | On | Result |
|---|---|---|
| Specs of app-shell, sidenav, placeholder, hero, `src/styles` and the root of `src/lib` | `309d71c6` | 77 suites, 2,069 tests, green |
| Lint with type check | `309d71c6` | 0 errors, 162 warnings as before |
| Library build (production) | `309d71c6` | green; the test helper isn't in the package |
| Demo build | `309d71c6` | green, 16 prerendered routes |
| Static Storybook | `309d71c6` | green; it stands in `wt/cards/dist/storybook/angular-ui-kit` |
| Full Jest run, demo guard, consumer check | – | after the last join |

## Changed assertions

| Where | Before | Now | Reason |
|---|---|---|---|
| `app-shell.component.spec.ts`, "fills the window below the header …" | `height: min(100%, …100dvh…)` | `height: 0` and the two `min-height` lines | R-S2; the old pattern also matched `min-height`, so it would have stayed green by chance |
| `hero.aurora-edge.spec.ts`, "draws only on the aurora …" | `::before` stands twice in the sheet | three times, and only one of them has `content` | R-H1 names the pseudo-element to hide it, as the rule for forced colours does |

## Notes

- Deviations from the design: none. `review-frame-hero.md` writes `size="slim"`; the input is `variant="slim"`.
- `build.md`: the rows on the hydration (must-fix open; "Every demo route …" red) can be closed. `changelog-draft.md`, head: R-H1 is joined, so its sentence holds.
- `build-frame.md` l. 190 keeps the old sentence, because it is the draft of another part; `changelog-draft.md` counts.
