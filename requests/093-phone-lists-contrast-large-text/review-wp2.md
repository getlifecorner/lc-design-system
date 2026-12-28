# Review 093, WP2: frame and navigation

**Verdict: approved** (round 2). All rows of both rounds, all deviations and the additions to the AC-6 list are accepted; R-2-1, R-2-3 and R-2-4 are closed here, R-2-2 in `review-wp6.md`. One nit is left (R-2-5, backlog).

## Round 2 — 2026-12-28, `a6364f97`…`5998e9d9`

- **Reviewed:** `tmp/093/storybook-wp2-r2` against `tmp/093/storybook-4.1.0`, the diff `c4d984a4..5998e9d9` of hero, bottom nav, side navigation and placeholder, `build-wp2.md`. The gates were not repeated.
- **How:** own measurements in Chromium, 320 to 1280 px, text at 100 to 200 %, LTR and RTL; every box of the 215 stories of the five folders at 360 and 1280 px compared with 4.1.0; nine pictures. Scripts, logs, pictures: `tmp/story-shots/093/review/wp2/r2/`.

| Row | Verdict | Evidence |
|---|---|---|
| AC-94 drawer from the first step | pass | 30 stories, 320 and 360 px, roots 16 to 32 px, LTR and RTL, 7,936 texts: 0 cut from 105 % on (at 100 % as before), the × over no brand, width 280 px to 24 px text at 320 px, page +0 |
| AC-100 text in the hero | pass | Every hero story at 320, 360, 768, 1280 px and 360@32: centred texts in lines of similar length (`centered`: "The team and its customers / follow every project in one place."), at 100 % no paragraph with a line more or fewer, page +0 |
| AC-102 placeholder | pass | 12 stories, 84 cases, 100, 125 and 200 %: entries, icons, bottom slot, both tops 0.0 px beside `lc-sidenav`, the arrow of plain, linked and foldable groups at the same place. API as designed: `railItems`, `railTopHeight`, `bottomHeight`, with JSDoc, defaults, argTypes and stories |
| AC-103 bottom bar | pass | Stories, 270 cases: no bar higher, 36 lower, wrapped labels 298 → 254, type size as before, no badge past the bar. Eleven label sets of my own (long, one letter, Russian, Japanese, capitals), two more fonts and the text spacing of WCAG 1.4.12, 396 cases: 0 labels cut or over each other, least column 44.3 px, bar and page +0 |
| R-2-1 gaps in px | closed | 58 stories, 1280@32 LTR and RTL, 1280@20: 0 of 511 names cut; narrowest 91 · 116 · 76 · 120 px, at most 6 lines, as in the table of round 1 |
| R-2-3 corner of the pill | closed | `transparent-on-the-page` 1280@32: the corner stands free of a name of two lines |
| R-2-4, `$&` in a badge | closed | JSDoc and argType say "one line at 100 %, whole from 125 %"; both badge texts go in through a function |

**R-2-5, nit (backlog):** English names on the docked rail break without a hyphen at 200 % text ("Dashbo / ard", "Document / s"): Chromium doesn't hyphenate a word with a capital letter. AC-93 has a rule for it, but `design-frame.md` doesn't name the navigation among its places, so this is a gap of the design, not of the build. **Fix (tried):** `@include mix.hyphenate-capital;` in the label of `large-text-rows` (`_sidenav-docked.scss`). 1280@32, 15 stories: breaks inside a word without a hyphen 25 → 17 of 56, the names together as high as before, 0 cut, page +0. The rest are lines with no room for the hyphen ("nungs" in 91 px) and words without a syllable that fits. Nothing changes at 100 %.

**Deviations, all accepted**
- **AC-103, five labels at 320 px:** true for the docked bar; a floating one has 22 px less and holds from 324 px on (measured: one line each from a bar of 304 px on); below it two labels take two lines, as they did in 4.1.0. No kit text promises more, and the story says "docked". The corner of the bar stays: at 200 % the badge ends at the bar's edge, inside it (picture `badges-rtl` 360@32).
- **AC-102:** the rail entries take `lc-sidenav`'s own order, `sortRailNavigationItems`. Right: a placeholder with another order would jump.
- **R-2-1:** the step per level and the icon gap of the transparent rail stay in rem, as asked in round 1.
- **Changed assertions:** each follows from its row.

**Additions to the AC-6 list: all confirmed**, box by box. The `layout-app-shell` stories in the report: columns of the bottom bar; `--bottom-bar-de` is 12 px lower. `header--app-shell-phone`, `--middle-slot-and-menu-entries`: AC-125. `hero--focus-title`, `--primary-action-focus`: line breaks. `sidenav-placeholder--swap`, `--top-slot`: the arrow. Not in the report and no change to see: in eleven more shell stories at 360 px the box of a short label is 37 px wide instead of 44.5, its text on the same pixel. From other packages: `hero--fill` is up to 93 px higher at 320 px because the list in the card beside it is (its text is 15 px on touch), `hero--controls-on-the-band` by its switches and date field (WP4).

## Round 1 — 2026-12-28, `caad2d6a`…`7eb950de`, `b11fd514`

`tmp/093/storybook-wp2-joined` against 4.1.0, 320 to 1920 px, LTR and RTL, 100, 125 and 200 % ("1280@32" = 1280 px, root 32 px); PDFs in A4 landscape; eleven pictures. Scripts and logs: `tmp/story-shots/093/review/wp2/`.

| Row | Verdict | Evidence |
|---|---|---|
| AC-27 docked rail at 200 % | pass, better with R-2-1 | 1280@32, 11 stories: 0 of 140 visible names cut. Placeholder against navigation, 9 stories, LTR and RTL: 0.0 px at 200 %; at 100 % 0.0 px but for the grey bar of a heading (90 px wide, as in 4.1.0) |
| AC-28 RTL, height of the rail | pass | Five shell stories at 1024 and 1280 px: 536 in 536 and 600 in 600; with scroll bars of 15 px no bar, rail 264 px (collapsed 66), page +0 |
| AC-29 loading row | pass | Spinner 50 / text 78 px, LTR and RTL; 66 / 104 at 200 % |
| AC-30, 31 RTL mark, notch | pass | `inset -2px` in RTL, `2px` in LTR. Notch 44 px: footer 0 px at the inner, 44 at the outer side in five stories, both directions |
| AC-32 theme button | pass | 44 × 44 beside the avatar's 44 × 44 at 320, 360, 768 px, LTR, RTL, also at 200 %; boxes 36 px, 4 px apart |
| AC-33, 34 header links, height | pass | Text to edge 0.0 px at 1024 and 1280 px, 100 to 200 %, LTR, RTL; the focus ring stays in the window; 56 px (`sm`) |
| AC-35 title and footer | pass | 16 / 16, 288 / 288, 288 / 288, 304 / 304 px at 360, 1024, 1280, 1920 |
| AC-36 focus trap | pass | `modal`, `drawer`, `sidenav`: 0 of 36 steps outside, focus back on the opener |
| AC-38 drawer at 200 % | pass | Five stories at 360 and 320@32: 0 names cut, brand and × 4 px apart, never over each other |
| AC-37, 39, 40 docs | pass | Texts as the rows say; two older sentences → R-2-4 |
| AC-116 print | pass, goes on in R-2-2 | No dark strip in LTR, light and dark: the left 3 % of the sheet has the page's own ground, as the rest. RTL and collapsed: the developer's PDFs and the selector in the code |
| AC-119 tabs | pass | 14 stories: label 15 px below 1024, 14 from 1024 px with a mouse; tab 44 px. **Distance to the content as in 4.1.0** (strip to panel 14 px, to its text 31). At 320 px two strips of three tabs now scroll by 6 and 7 px; every label stays whole, 360 px fits |

| ID | Severity | Finding | State |
|---|---|---|---|
| **R-2-1** | should-fix, 4.1.0 cut the names there | At enlarged text the gaps of a row grow too and leave the names 52 to 84 px: words break in the middle of a syllable | built, table below |
| **R-2-2** | should-fix, also in 4.1.0 | The dark theme prints its texts at 2.6:1 on white paper | built by WP6 (`59b717cf`) |
| **R-2-3** | nit | The corner of a transparent pill of many lines cuts into its text | built |
| **R-2-4** | nit | JSDoc of `lcSidenavLabel` and `brandSubtitle` no longer holds from 125 % text on | built |

| R-2-1, 1280@32 | Round 1 | With the rule, `min(space, px)` in the shared mixins |
|---|---|---|
| Narrowest name: `group-links-german` · `deep-tree` · `counts-and-context-menu` · `hints-and-reasons-german` | 63 · 80 · 52 · 84 px | 91 · 116 · 76 · 120 px |
| Most lines of a name, `group-links-german` · `deep-tree` | 9 · 8 | 6 · 6 |
| Lines of all names, five stories | 105 | 83, 0 cut |

**R-2-2: the dark theme prints light.** Browsers print without background graphics by default: the dark ground is missing, and Chromium darkens light text only to rgb(158,161,162).

| `today-desktop`, dark theme, PDF | Built (as 4.1.0) | With the rule |
|---|---|---|
| Text on the sheet, without background graphics | 2.6:1 | 17.5:1 |
| With background graphics | 12.8:1 on 22,46,58 | 16.5:1 on 246,249,249, as the light theme |

**Fix (tried), `_foundation.scss`, last in the layer:** `@media print { :root, :root.system, .lc-theme-dark { --_lc-scheme: light; } }`. `lc-logo`, `lc-picture` and `lc-provider-button` pick a dark variant by the root's class and follow in the same commit. Built and reviewed in WP6, with the places found beside them.

**Deviations of round 1, all accepted:** AC-116 dark sheet (R-2-2 solves it for all components) · AC-31 in both placements · AC-29 on a transparent rail · AC-27 for every docked rail (a style can't see the unit of a width) · AC-38 with 68 px (the × stands free) · the changed assertions.

**For the backlog, not in this version:** R-2-5 · Texts on fills that are dark in both themes (`lc-band`, avatar, solid badge and button) print at 2.6:1 without background graphics, in the light theme too. `print-color-adjust: exact` would keep the fill, at the cost of ink; that needs a decision per component.

## For the memory

- A rule for the theme in print reaches only what reads the roles. `:host-context(:root.dark)` and drawings made by script need a look of their own.
- Print has two states: `page.pdf` with and without `printBackground`. Without it Chromium darkens light text only to about 2.6:1. `sips -s format png` renders a PDF for pixel checks.
- A row in a rail with a width in px: gaps in px as well, or 200 % text loses the room twice. The step between levels may stay in rem.
- Half of the least height as `border-radius` (instead of `full`) keeps the pill of one line and spares the text of many lines.
- A label that decides its column's width: test it with label sets of your own, another font and WCAG text spacing; stories show only labels that fit.
- Two builds compared by the boxes of each element name the cause of a changed picture at once (`r2/boxes.mjs`); a stretched neighbour in a grid explains a height nobody touched.
