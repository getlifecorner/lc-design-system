# Review 092, part "sidenav": groups with a page of their own, icon column, bottom slot, and the placeholder

**Verdict: approved** (round 3, 2026-12-27, commit `555fa610`). Nothing is open for 4.1.0. R-S9 (a second scroll bar in RTL, in 4.0.0 too) goes to `queue`; R-S3 to R-S6 and R-S10 are nits for the backlog.

## Round 1 — 2026-12-27, commit `3fd226e6`

- **Reviewed:** the frozen Storybook `tmp/092/storybook-sidenav` (`59edd79b..3fd226e6`) against [design-b5.md](design-b5.md) (AC-73 folding, 76, 77), [design-b2.md](design-b2.md) (AC-25, 26, 27) and [build-sidenav.md](build-sidenav.md). Measured in Chromium; keys, hit areas, rail menu, columns, bottom slot, placeholder and swap again in Firefox 157 and WebKit 27.2, with the same results. No file of sidenav, placeholder or app shell has changed between `3fd226e6` and `ddf9f927`.
- **For R-S1** also two demo builds, because a Storybook never starts on prerendered HTML: `ddf9f927`, and the one of the fix `b10385ae` (02:12).
- **Shots:** `tmp/story-shots/092/sidenav/`; 5 contact sheets opened, the rest measured. Scripts and logs: `tmp/092/rs/`. axe: 0 violations in 90 shots of the ten new stories (320, 360, 1024, 1280 px, light and dark, 360 px with touch), no page wider than the window.
- "@200" is 200 % text.

### Results

| AC | Result | Evidence |
|---|---|---|
| 25 | **pass, but it broke prerendered pages → R-S1, fixed** | 55 cases (320, 360, 1280 px; default and `sm`; mouse and touch; LTR and RTL; 100 and 200 %; German). Rows 42 px (tree 36), `sm` 36, touch 44, @200 58. Arrow and row action are 44 px wide each, touch and never overlap, in a nested row too. Tab: link (`aria-current="page"`), action, "Subpages of Projects" (`aria-expanded`), children; Space and Enter fold, focus and page stay; the link opens its page and its group; folded by hand it stays folded. The arrow has the colour of its label: light 9.99:1 at rest and 6.31 at the lowest (current row, pointer on the arrow), disabled 4.58; dark ≥ 7.46, disabled 5.17; forced colours 21, disabled 14 |
| 25, rail | pass | 66 px, icons only. Menu: the group's page first, a line below it, a nested linked group first in its section; ↓ ↑ Home End Escape Enter Space → work and the focus returns; rows 36 px, to touch 44. A group without a page keeps its head. Without `railItems` the icon is the link |
| 26 | pass | All labels of a section at 55 px, in a group at 78 (without the input 23 and 50); `sm`, RTL, 360 px, drawer the same, @200 67 and 104. The collapsed rail is equal with and without the input, box by box |
| 27 | **the panel passes, the page scrolls → R-S2** | The slot ends at the window's edge with 3 and with 13 items, at 900, 600 and 400 px height, 1024 and 1280 px width. At 600 px with 13 items: panel 536/536, list 571/443, `sm` 484/475, @200 787/397 |
| 73 (folding), 76, 77 | pass | 250 pairs of placeholder and sidenav (default, `sm`, `transparent`, collapsed; 360, 1024, 1280 px; both densities; touch, @200, RTL; also with the items of 12 older sidenav stories): **0 px** for place and height of every row, icon, heading, toggle, top room and list. First row as in the table of design-b5 §3. Placeholder: `aria-hidden`, `inert`, no tab stop, no text, no id |
| Swap | pass | Frame by frame in 14 settings, slowed CPU included: nothing moves, no layout shift |
| 6 | pass, see *Notes* | 57 older stories, 228 shots: 176 equal to 4.0.0; the other 52, in 18 stories, differ through K4-6 and K4-7 of Part A (on the list). Against the state before this package no picture changes |

**API against the designs:** names, types, defaults, JSDoc and argTypes of the eight new inputs agree. **The six deviations are right:** the story of AC-27 contains the shell, so its place doesn't matter; the arrow's muted, busy and disabled states were missing in design-b2; design-b4 was wrong with a `div` inside an `h2`; rows of an open group on the collapsed rail, and the boxes of `action`, `iconUrl` and `loading`, are as in `lc-sidenav`; "(since 4.1)" belongs there. **Of the two notes** the first is R-S2, the second R-S3.

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| R-S1 | **must-fix**, a regression against 4.0.0, found by the first web-developer (log 01:13) and reproduced here. **Fixed in `b10385ae`** on `feat/4.1-part-review`, checked, not joined yet | `sidenav.component.html` l. 596, `sidenav-placeholder.component.html` l. 63: `@let reserveInside` stands before the `<div>` | A prerendered page with an open group works after the start | `NG0509` on 14 of 14 demo pages with a sidenav. 1280 px: the first click on "Tasks" stays on `/overview`; "Subpages of Projects" says folded, but its 5 rows stay. 360 px: the drawer has 2 rows instead of 13, one without a text |
| R-S2 | should-fix (AC-27, "only the list scrolls"; in 4.0.0 too) | `app-shell.component.scss` l. 241, `.lc-app-shell__nav` from 1024 px; story `bottom-slot-below-header` with `entries: 13` | At 1280 × 600 the document is 600 px high | 728 px: beside the list the page scrolls 128 px of empty ground, @200 390 px. While the grid sizes its row, a height in % counts as `auto`, so the whole navigation counts |

**R-S1, the fix:** the `@let` now stands as the first line inside the element, in both templates, so the rendered page and everything measured above stay the same. It works on the demo build of the fix; round 2 has the figures of the joined state.

**R-S2, the fix** of this round (`height: 0`, the wanted height as `min-height`) is built in `309d71c6`. **It is wrong beside a footer: R-S7 in round 2 replaces the rule, its assertion and its changelog sentence.**

### Notes

- **For the spec, AC-6:** (1) foldable headings, the collapsed rail with groups and rows at larger text in `lc-sidenav-placeholder` now have the sidenav's boxes; the changelog draft names it, the list doesn't, and no older story shows it. (2) R-S2, when it is built.
- **For `design-large-text.md`** (row 6 of `build-demo.md`, names in the drawer): @200 a name beside a badge and an arrow keeps 44 to 69 px and on the fourth level 0, docked too, as in 4.0.0. If names wrap there, the placeholder's rows have to wrap with them, or AC-76 fails @200.
- **Not looked at:** a screen reader (only the accessibility tree) and real devices.

**Verdict of round 1:** changes requested (R-S2; R-S1 is fixed and has to be joined)

## Round 2 — 2026-12-27, commit `309d71c6`

- **Reviewed:** R-S1 and R-S2 on the frozen Storybook `tmp/092/storybook-r1` and the frozen demo `tmp/092/demo-r1`, with [build-review-fixes.md](build-review-fixes.md). "Before" is `tmp/092/storybook-sidenav`, where the navigation has the height rule of 4.0.0. The commits after `309d71c6` (to `fe6f1e19`) touch no file of app shell or sidenav. No picture opened. Scripts and data: `tmp/092/r1/`.

| # | Result | Evidence |
|---|---|---|
| R-S1 | **closed** | The code is the one checked in round 1. The joined demo: 14 of 14 pages with a sidenav start without an Angular error; at 1280 px "Tasks", "Projects" and "Reports" open with one click inside the app, the arrow takes the rows from 13 to 8; at 360 px the drawer has 13 rows. `hydration.spec.ts` guards it |
| R-S2 | **fulfilled without a footer** (AC-27); with one → R-S7 | 13 items at 1280 × 600: page 600 px (before 728), list 571/443. The wheel beside the list moves nothing, over it only the list. Tab: header, list, slot, page; every stop is visible, and the page stays where it is while the focus is in the navigation. The same in RTL and @200 (before 990 px) |

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| R-S7 | **must-fix**, new in 4.1, so the cut-off doesn't cover it. **The fault is in my rule of round 1; the build follows it exactly** | `app-shell.component.scss`, `.lc-app-shell__nav` from 1024 px, in the default place (`below-header`) with a `[shell-footer]`, no closing block and a page shorter than the window | As in 4.0.0 the navigation is as high as its content needs, at most the window below the header | It gets only what the footer leaves over |

Visible height of the list with 13 items (571 px), before → now, beside the three forms of `lc-footer`:

| Window | `compact` (53 px) | `layout="row"` (79 px) | default, `columns` (279 px) |
|---|---|---|---|
| 1280 × 600 | 443 → 390 | 443 → 364 | 443 → **164** |
| 1280 × 720 | 563 → 510 | 563 → 484 | 563 → **284** |
| 1280 × 900 | 571, the same | 571, the same | 571 → 464 |

@200 with the default footer 397 → 118, 517 → 238 and 697 → 418. **On the Storybook of 4.0.0 itself**, `layout-app-shell--today-desktop` with 13 rows and a footer of 279 px: at 600, 720 and 900 px the navigation ends at 600, 720 and 840 px, now at 480, 480 and 621, with the fix at 600, 720 and 840 again.

`height: 0` takes the navigation out of the height of its row, so the footer's height comes out of the navigation. No story and no page of the demo has this combination; round 1 tried the rule only in stories that exist.

**The fix**, built in `555fa610`: the height of 4.0.0 (`min(100%, …)`) comes back, and a `max-height` of the window below the header keeps a navigation taller than the window from making the page higher.

- **Tested as if built** (the rule replaced in the delivered bundle), 1,200 cases in Chromium, Firefox and WebKit: 13 and 3 items, windows of 400 to 900 px, LTR, RTL, @200, short and long page, with and without a closing block, five footer heights. Navigation, panel, list and slot are as in 4.0.0 in 1,200 of 1,200 (as built in `309d71c6`: 423 of the 480 in Chromium); no page is higher than before.
- R-S2 stays fulfilled: 600 px without a footer. With the default footer the page is 879 px high (before 1,007) and scrolls only as far as the footer needs.

### Notes

- **For the spec, AC-6** (R-S2 with R-S7): of 45 stories with the shell, at 1280 × 900, 1280 × 600 and 1024 × 600, one page is lower, `layout-app-shell--today-large-text` at 1024 × 600 (818 → 600 px); every other box stays. The baselines in `changelog-draft.md` name it already.

**Verdict of round 2:** changes requested (R-S7)

## Round 3 — 2026-12-27, commit `555fa610`

- **Reviewed:** R-S7, R-S8, R-S2 and `layout-app-shell--today-large-text` on the frozen Storybook `tmp/092/storybook-lists`, with [build-lists.md](build-lists.md) §3, in Chromium. 7 pictures opened (`tmp/story-shots/092/sidenav-r3/`), the rest measured. Scripts and data: `tmp/092/r1/`.
- **Not part of this verdict:** row 10 and the two glyphs (another review), and the names in the drawer (`ba8f00ee`, joined later). The rules of that commit all stand below `.lc-sidenav--drawer`, so they don't touch what is measured here.

| # | Result | Evidence |
|---|---|---|
| R-S7 | **closed** | The rule is the one tested in round 2, word for word, in the built bundle too. 360 cases (3 and 13 items; windows of 600, 720 and 900 px; LTR, RTL, @200; short and long page; with and without a closing block; five footers): navigation, panel, list and slot as with the rule of 4.0.0 in 360 of 360; the page is lower in 70 and higher in none. With the default footer (279 px) the list is 443, 563 and 571 px high, @200 397, 517 and 697 |
| R-S8 | **closed** | `layout-app-shell--long-nav-with-footer`, a story of its own in the shell, is better than the argument I asked for. 12 cases (360 to 1920 px; light, dark, RTL, @200): the navigation keeps its place and height to the end of the page (64 to 600 px at 1280 × 600, page 855), its last row is reached inside it, nothing runs out sideways. Without the footer the page doesn't scroll. The story text says what happens |
| R-S2 | **holds** | 13 items without a footer: the page is as high as the window (600, 720, 900 px) in LTR, RTL and @200 |
| Wheel, keys | pass | Over the navigation only it scrolls, beside it only the page. Tab: header, navigation, footer; every stop is visible, and the page stands still while the focus is in the navigation |
| `today-large-text` at 1024 px | **right**, it is R-S2 | Page 818 → 800 px in a window of 800, 818 → 600 in one of 600. Of 70 boxes one differs, the height of the page area itself; its content ends at 592 px, so nothing is cut. The last entry is reached inside the navigation. At 1024 × 900, 1280 × 800 and 360 × 780 the page is as high as in 4.0.0 |

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| R-S9 | should-fix, in 4.0.0 too → **`queue`**, not for 4.1.0 | `sidenav.component.scss` l. 1414, `.cdk-focus-trap-anchor:dir(rtl)`; a docked navigation in `lc-app-shell`, RTL, from 1024 px | The navigation column scrolls only when its entries need it | It is always 1 px too high (537 in 536): `margin: 0` moves the closing focus anchor below the column. Where scroll bars take room, as on Windows (simulated, 15 px), an empty bar stands beside the rail, and the rail is 249 px wide instead of 264 |

**R-S9, the fix:** `margin-inline: 0` instead of `margin: 0`, also in the assertion of `sidenav.rail-tip.spec.ts` l. 238. Tested in three stories at 1024 and 1280 px: 536 in 536, and the page gets no wider, which is what the rule is there for. With visible bars (`today-desktop`) there is none, and the rail is 264 px wide.

### Notes

- **For the spec, AC-6:** `today-large-text` at 1024 px as above; round 2 named only the window of 600 px. At 1280 px the same story differs through the initials of `lc-list` (`37b7e27c`, 47 → 30 px wide), because it sets text at 200 % itself.

**Verdict:** approved

### For the backlog (nits)

| # | Where | What | Fix |
|---|---|---|---|
| R-S3 | Loading row of an open group, both components, as in 4.0.0 | Spinner 3 px and text 5 px right of the other rows, @200 7 and 3 px left | In the mixin `loading` of `_sidenav-docked.scss` after `@include item`: `gap` and `padding-inline: var(--lc-space-2-5)`. Tested in both, RTL and @200: 50 and 78 px (66 and 104). Changes older stories such as `lazy-children` |
| R-S4 | Story text of `rail-group-links` | Says `aria-current="page"` for the entry in the menu too; `lc-menu` writes `"true"` | "The current page is marked in the menu and on the rail." |
| R-S5 | Collapsed rail, item without an icon, as in 4.0.0 | An empty tile, also for the current page | JSDoc of `collapsed`: "Give every item of the first level an icon." |
| R-S6 | `lc-sidenav-placeholder` | No room for `railItems`, `[sidenav-rail-top]`, `[sidenav-bottom]`; an arrow at a foldable heading, but none at a group | Inputs when a page needs them; the same for both arrows |
| R-S10 | Story `long-nav-with-footer` | The page title starts at 332 px and the first column of the footer at 288 (1280 px; 660 and 304 at 1920), because the page column is centred | `<lc-app-page paddingX="header" contentMaxWidth="none">`. With these values set as CSS both start at 288, at 1920 px at 304, at 360 px at 16 |
