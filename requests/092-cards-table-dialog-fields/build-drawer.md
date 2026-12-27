# Build 092, part drawer: the side navigation as a drawer at 200 % text

- **Joined** on 2026-12-27, 04:17, as `61518eff..b68885d4` (2 commits, 6 files, +232/−7): `ba8f00ee` (row 6 of `design-large-text.md`) → `b68885d4` (nits R-X2, R-X3 of `review-fixes.md`). Branch `feat/4.1-part-drawer`.
- **Storybook for the review:** `/private/tmp/claude-501/s/848252033318/scratchpad/wt/fields/dist/storybook/angular-ui-kit` (1,849 entries) stays in place; frozen copy `/private/tmp/claude-501/s/848252033318/scratchpad/fields-dev/storybook-833d46cb`. Built on `555fa610` with this part; only the log viewer (`61518eff`) joined after it. The demo beside it, `wt/fields/dist/demo/browser`, is from the same state.
- Scripts in `fields-dev/drawer/` (`rows.mjs`, `all.mjs`, `demo.mjs`, `demo-docked.mjs`, `rating.mjs`, for Firefox `root-*.mjs`, `ff-textzoom.mjs`), output in `fields-dev/logs/dr-*.log`, shots in `fields-dev/shots/drawer*`.

Row 6 is built with block 6 of the design and two rules more (below). No API break, no new input, no template changed. Paths below `libs/angular-ui-kit/src/`.

## What was built

| Point | Built | Covered by |
|---|---|---|
| Block 6 | At the end of `sidenav.component.scss`, the one `mix.enlarged-text` block, everything below `.lc-sidenav--drawer` | `labels.large-text.spec` (6 new): only the drawer, wrapping, width of the panel, indent, hint, × |
| Line 2 of the row | Docked rail and `lc-sidenav-placeholder` get no rule | The first of these tests |
| Story | `navigation-sidenav--drawer-large-text-de` with `textSize`: `[sidenav-top]`, a hint, three levels, one long name; the docs page stays at 100 % | 8 shots, axe |
| JSDoc of the component | One point "Since 4.1", with the docked rail's behaviour | — |
| R-X2, R-X3 | `form-rating--beside-a-long-text`: `20rem`, `flex: none`, the half sentence. A commit of its own | Measured, below |

**Two rules more than block 6 has** (please confirm; both only at enlarged text, in the drawer):

| Rule | Why | Measured at 200 % |
|---|---|---|
| `.lc-sidenav__brand-name { -webkit-line-clamp: none; }` | Block 6 frees the name only beside a subtitle (`--one-line`). Without one the name kept its limit of two lines, which a check of the width doesn't show | "Farnholm Projektsteuerung" 80 of 200 px high at 320 px → 200 of 200; 120 of 120 at 360 |
| The hint's start inside a group (`18px + --lc-space-2-5`) and 0 for an item without an icon | Icon and gap are smaller in a group, so the hint stood 6 px off its name, and 44 px without an icon | 0 px off in all three cases, LTR and RTL, 125 and 200 % |

**Changed assertion:** `density.large-text.spec`, the list of readers has `sidenav`, the title counts twenty (was nineteen); true on the joined head.

## Measured against row 6 (touch, drawer open)

| Where | 360 px | 320 px |
|---|---|---|
| Demo `/tasks`, 200 %, German and English | Panel 0…316, × 260…300, y 32…72, nothing under it; 13 names whole on at most 2 lines; "Farnholm" is back beside its mark | Panel 0…280, × 224…264, y 32…72; at most 3 lines; the mark alone |
| The same, German, right to left | × 16…56, else mirrored | × 16…56, else mirrored |
| The same at 100 %, German and English | Panel 280, × 224…264, y 16…56, one line each, as before | The same |
| `hints-and-reasons-german` | × 260…300; 0 cut (was 5) | × 224…264; 0 cut |
| `top-slot` | × 262…306; 0 cut (was 6) | × 226…270; 0 cut |
| `bottom-slot-drawer-de` | 0 cut (was 9) | 0 names of the kit cut; the sample's own account name 194 of 214 px |
| `text-brand-drawer-german` | × 262…306 | × 226…270 |
| `drawer-large-text-de` | × 260…300; the long name on 3 lines, the hint under its name (both from 67 px) | × 224…264; 5 lines; "Farnholm" ends 27 px before the × |

- The five stories hold these values in Chromium, WebKit 27.2 and Firefox 157; `top-slot` at 360 px in Firefox also with the browser's own text size of 32 px and with a text-only scale of 200 %, each with and without reduced motion.
- × and rows answer their taps, no page scrolls sideways, no console error in any of the ten demo cases.
- All 28 stories with an open drawer at both widths and 200 %: 0 names cut, nothing past the panel or under the ×, but for that sample name.
- Docked rail in the demo, `/tasks` and `/overview`, 1280 and 1024 px, 100 and 200 %, LTR and RTL, with and without the block: 0 of 223 boxes changed.
- Start on prerendered HTML: `hydration.spec` is green (a page with an open navigation drawer is one of its cases); the part changes CSS only, no template.
- R-X2, R-X3 with the German texts, Chromium and WebKit: rows 84/84/60 px at 320 px (were 120/144/48, 3.3 px past the list), 96/96/48 at 360 as before; at 768 and 1280 px with 200 % text every value beside its stars, all on one edge (469 and 789 px).

## Gates

| Gate | Commit | Result |
|---|---|---|
| Specs of `sidenav`, `sidenav-placeholder`, `app-shell`, `rating`, `log-viewer`, all of `src/styles`, hydration, texts, touch targets, neutral content | `b68885d4` | 68 suites, 1,856 tests, all passed |
| Lint with the type check of the specs; production build; types and templates of the demo against it | `b68885d4` | 0 errors, 162 warnings as before; exit 0; exit 0 |
| Storybook and demo build | `833d46cb` (before the rebase) | exit 0 |
| The new story and `beside-a-long-text` at 320, 360, 1024, 1280 px, light and dark, touch, axe | `833d46cb` | 16 shots, 0 violations |
| **AC-6:** 124 stories of sidenav, placeholder, app shell and rating at 100 % text with a mouse, 360 and 1280 px, against `555fa610` | `833d46cb` | 238 of 248 shots identical. The other ten differ by 2 to 72 smoothed pixels; in repeated passes each also gives the picture of before |

**Stories that change against 4.0.0 through this part: none** at 100 % text; one is new. **Changelog draft:** the entry stands under *On a phone with text at 200 %*, and the drawer is out of *To come*.

**Shared files:** `styles/density.large-text.spec.ts`, `styles/labels.large-text.spec.ts`. **`queue`:** nothing new from this row; (a) of `design-large-text.md`, the docked rail with a width in px, stands. **A limit of the foundation, for the designer to route (all twenty components, not only the drawer):** in Firefox with reduced motion, a text size that changes *on the open page* switches no `enlarged-text` block on until the page loads again (20 of 20), so the layout stays that of 4.0.0. Set before the load it is right (12 of 12), and without reduced motion, in Chromium and in WebKit it follows at once. Cause, found by leaving out rules one by one: `transition-duration: 0.01ms` on every element (`_utilities.scss`), which also moves the registered switch `--_lc-text-enlarged`. With `0s` there Firefox follows on a bare page; the kit has no listener for `transitionend`, but a consumer's own would no longer fire, so I changed nothing. **`backlog`:** the account name in the sample of `bottom-slot-drawer-de` ends in "…" at 320 px with 200 % text; beside a brand picture (`logoBrand`) the row keeps 136 px for the ×, more than it needs since now (nothing is cut).
