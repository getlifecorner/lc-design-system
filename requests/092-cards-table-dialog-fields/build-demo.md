# Build 092, part "demo": nothing is cut on a phone at 200 % text

- **Task:** backlog row 6 of [build-frame.md](build-frame.md), and all routes of the demo measured the same way once.
- **Branch:** `feat/4.1-part-demo`. **Joined:** `627ae9a9..fd9c0123` (1 commit, 01:35, no conflict).
- **Changed:** ten style sheets of `apps/demo/src` (+64 −21). No kit file, no page text, no template.
- **Open, not from this part:** *Hydration* (must-fix, with the fourth developer since 01:43) and *Findings in the kit* (rows 1 to 7 at least should-fix).

## Built

| File below `apps/demo/src/app` | Change |
|---|---|
| `pages/start/start-page.scss` | Faces and words, facts, work and people wrap when the text needs the room; the faces are at most 16 % of the window |
| `pages/overview/…`, `projects/…`, `project-detail/project-overview.scss` | Project cards one below the other; the names of a bar list take 50 or 60 % at most |
| `pages/visits/…`, `reports/…` | In a card narrower than 14rem: a smaller name column · the value below its name |
| `pages/settings/settings-page.scss` | Head and profile wrap, a long word breaks at a syllable |
| `pages/components/components-page.scss` | A long selector takes a second line and no longer ends in an ellipsis |
| `shell/app-layout.scss` | The brand shows its name whole or not at all; the link keeps its `aria-label` |
| `../styles.scss` | Lines of a list on a phone: words from 14 letters break at a syllable |

## Measured (Chromium with touch, on `fd9c0123`)

| Check | Before | After |
|---|---|---|
| 16 routes × 320, 360 px × English, German, root size 32 px (64 runs): pages wider than the window | 18: `/` +125, +85 · `/overview` +20 to +60 · `/projects` +20, +60 · `/visits` +37 to +77 · `/settings` +13, +53 · `/costs` +10 to +50 | 4, all from the kit: `/costs` +25, +50, +10, `/settings` +18 |
| The same runs: texts cut · past their own box | 306 · 90, on 15 routes | 94 · 26, each in an element of the kit (below); **none by the demo's own CSS** |
| All routes with the browser's own font size at 32 px | – | the same, no other hit |
| 100 %: 16 routes × six widths × two languages, 192 pairs | – | start page pixel by pixel the same; differences only at the brand (320 px), the two-line selectors, and up to 6 of 255 levels in a few pixels |
| axe (WCAG 2.2 AA), 8 changed pages, 360 and 1280 px, light and dark, and 360 px at 200 % | – | 40 runs, 0 violations |

Gates on `fd9c0123`: demo build exit 0, 16 routes · `demo:guard` exit 0, 121 of 123 components, 2 excluded, 180 placements · types exit 0. No library gate, because no library file changed.

## Hydration (must-fix, since `3ec99d49`)

- **Seen:** 14 of 16 routes throw `NG0509` when they load, at 360 and 1280 px. A click on "Tasks" stays on the page, and the drawer has 3 rows instead of 14. `f3461e53` was clean. Build, guard, axe, layout and Jest don't show it.
- **Cause:** in `sidenav.component.html:596`, `@let reserveInside = …` stands first in the block of an open group. Angular then looks for the block's first element by its path from the host, and by then `cdkTrapFocus` has inserted its anchors, which the server doesn't write.
- **Tested on the built library:** the `@let` as the first line inside the `div` → 0 errors on all 16 routes, links work, 14 rows. `sidenav-placeholder.component.html:63` is written the same way; no error seen.
- **Check to keep:** every demo route with `story-shots.mjs --demo --net`, no console error.

## Findings in the kit (200 % text, 320 and 360 px)

| | Component, page | Measured | Cause | Rule tried, as injected CSS |
|---|---|---|---|---|
| 1 | `lc-toggle-group fullWidth`, **only on touch screens**: `/costs`, `/reports`, `/settings` | Words run up to 23 px out of their option and 35 px into the next ("Kostenstellen", "Rechnungen"). At 100 % too: "Kostenstellen und Budgets" at 360 px, 16 px | `min-inline-size: 44px` for a coarse pointer (`styles/_parts.scss:432`) replaces the automatic minimum, so `flex: 1 1 0` goes below the words and nothing wraps. With a mouse it takes 2 or 3 rows as designed (DP-15) | `min-inline-size: min-content` on these options: 2 or 3 rows, nothing over. A one-letter option then needs its 44 px from elsewhere |
| 2 | `lc-calendar`, `/visits` | "Week" and "Month" stand at 279…450 px in a calendar that ends at 303: not reachable by touch. Weekday names are 52 px wide in columns of 39; "Keine Termine" is cut | The view switch doesn't wrap, the calendar clips; the names have no shorter form | Switch: `flex-wrap: wrap; max-inline-size: 100%`, options `min-content`: 3 rows, all inside. The names need the designer |
| 3 | `lc-rich-text-editor`, `/settings` | The modes stand at 51…428 px in a box that ends at 285: "Split" can't be reached by touch | The same: the switch doesn't wrap, the box clips | As in 2: 2 rows, 51…269 |
| 4 | `lc-stacked-bar-chart`, `/costs` | A legend value ends at 345 of 320 px, page +10 to +50. Not in *AC-3, open* of build-b4.md | A legend entry doesn't wrap | `flex-wrap: wrap; max-inline-size: 100%` on the entry: page +0 |
| 5 | `lc-checkbox`, `/settings` | "Wöchentliche Zusammenfassung" ends at 338 of 320 px, page +18 | The label neither shrinks nor breaks | `min-inline-size: 0; overflow-wrap: anywhere; hyphens: auto` on the text: page +0 |
| 6 | `lc-sidenav`, drawer | Names end in an ellipsis ("Morgenbucht" 85 of 167 px); the × covers the last 50 px of `[sidenav-top]` | One line per name; the × doesn't take part in the row | not tried, needs the designer |
| 7 | `lc-list`, initials | 3 px cut on each side ("JW" 38 px in a circle of 32) | Circle in px, letters in rem | letters at most 0.44 of the circle |
| 8 | `lc-select`, value and placeholder; `lc-assignment`, sample | End in an ellipsis ("4711 Garden care" 152 of 241 px) | One line on purpose | – (designer; backlog) |
| 9 | `lc-bar-list` | The value never wraps, so a fixed label width leaves no room for the bar | – | solved in the demo with % (backlog) |

Rows 1 to 7 stand in 4.0.0 as well: the rules behind them are unchanged since then. The rules of 1 to 5 and 7 stand in `tmp/092/dev/demo/cand.css`. With them `/`, `/costs`, `/reports`, `/settings` and `/visits` have no page overflow in 20 of 20 runs; what stays is row 8, the weekday names and "Keine Termine". At 100 % (320, 360, 1280 px, 15 runs) nothing new appears. **Measure enlarged text with `--touch`:** with a mouse, row 1 looks right.

Backlog: `lc-tree-view` asks for the icon `markdown`, which the kit doesn't have (`tree-view/file-icons.ts:87`): one 404 on each project page, in 4.0.0 too.

## For the designer

1. At 320 px and 100 % the header of the workspace shows the mark alone instead of "Farnh…", and so does the drawer at 200 % text on a phone.
2. On `/components` a long selector stands on two lines at 360 and 414 px.
3. `/visits` in German at 360 px and 200 %: "Mor-gen-bucht" takes three lines, because the number beside it never wraps (row 9).
4. **Two open points of other parts**, English and German, 360 and 1280 px, page = window in all eight views. *Visits* with the project Rotkessel (build-fixes): the icon of the empty card starts on the edge of the card's title (34.0 and 961.3 px). The settings dialog without lines (build-b1): 324 and 400 px wide, no line at head or body, × 44 × 44 px, the focus on the first digit.

Pictures: `tmp/092/dev/demo/sheets/{1-start,2-workspace,3-workspace}.png` (360 px, German, 200 %) and `4-points.png` (point 4). Demo builds in the working copy `wt/frame`: `dist/demo` is `fd9c0123` as it is; `dist/demo-hydr` is the same demo on a library with the tried fix for the sidenav, and the measurements ran on it.
