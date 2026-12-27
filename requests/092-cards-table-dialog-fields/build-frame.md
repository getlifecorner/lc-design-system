# Build 092, package "frame": hero, header, right to left, narrow labels, hidden column heads, wide tables

- **AC:** 22, 86, 87, 88 with the alert rule of AC-21 (hero) · 23, 91 (header) · 38 (right to left) · 109, 110 (bottom navigation) · 104, 105 (table) · finding **R-A2** of `review-a.md` (table). Designs: `design-b2.md`, `design-b5.md`, `design-b6.md` §3 and §6.
- **Branch:** `feat/4.1-part-frame`, from `c76b37b0`; working copy `/private/tmp/claude-501/s/848252033318/scratchpad/wt/frame`
- **Commits before the rebase:** `0a28c46f` hero → `b1ed4a2f` spec → `b75afb45` header → `da76989b` right to left → `70c3ebbc` bottom navigation → `f5677396` column heads → `33e035cf` R-A2 → `7e72bd63` two texts
- **Joined** as `a265d463..f3461e53` (9 commits, 2026-12-27 00:08); the new hashes are under *Join*
- **Storybook for the review:** `/private/tmp/claude-501/s/848252033318/scratchpad/wt/frame/dist/storybook/angular-ui-kit`, the joined state `f3461e53`; it stays there until it is copied
- **CHANGELOG.md, the version and the READMEs are unchanged.** The entries are at the end of this file.

All criteria of the package are built. No API break, no new dependency.

## Files changed

Below `libs/angular-ui-kit/src/`, each with its specs and stories.

| Files | Change |
|---|---|
| `lib/hero` | AC-22: columns with enlarged text · AC-86: `titleHighlight` · AC-87: `--lc-hero-title-font-size` · AC-88: `mediaLayout`, `HeroMediaLayout` · an alert with an icon in the centred hero |
| `lib/header` | AC-91: `linksAlign`, `HeaderLinksAlign`, the spacer's gap · AC-23: `showLogoOnDesktop` · the roomy side edge in the JSDoc (AC-81) |
| `lib/app-shell/app-shell.component.scss` | AC-38: the notch in RTL · JSDoc of `navPlacement` names `showLogoOnDesktop` |
| `lib/bottom-nav` | AC-38: the badge's edge · AC-109, 110: the reach of a label, `data-beside` (internal) |
| `lib/table` | AC-38: `.lc-table-wrapper--stack` is gone · AC-104, 105: `TableColumn.labelHidden` · R-A2: the wrapper is a grid |

No line in the sidenav stylesheets was needed for AC-38.

## Stories for the review

16 new, one changed:

| Story | AC | Look at |
|---|---|---|
| `layout-hero--with-media-large-text` | 22 | 1024 and 1280 px, `textSize` 200 % and 100 % |
| `layout-hero--title-highlight-de`, `--title-highlight-on-every-band` | 86 | both themes, forced colours |
| `layout-hero--title-size-of-your-own-de` | 87 | 360 px and 200 % text: the long word |
| `layout-hero--media-overlap-de`, `--media-overlap-centered`, `--media-overlap-rtl` | 88 | 360, 1024, 1280, 1920 px, 200 % text |
| `navigation-header--links-at-the-end-de`, `--links-at-the-end-rtl` | 91 | 1023, 1024, 1280, 1920 px; `density` |
| `layout-app-shell--header-links-at-the-end` | 91 in a full-height shell | 1024 px: one 64 px row |
| `layout-app-shell--header-logo-on-phones-only` | 23 | 1023 and 1024 px |
| `layout-app-shell--full-height-nav-rtl`, `navigation-bottom-nav--badges-rtl`, `data-display-table--phone-list-rtl` | 38 | 360 and 1280 px |
| `navigation-bottom-nav--long-label-de` | 109, 110 | 320, 360, 390 px |
| `data-display-table--hidden-column-heads` | 104, 105 | 360 (phone list) and 1280 px |
| `data-display-table--scroll-region-de` (**changed**) | R-A2 | stands in a plain CSS grid now; 360 px |

## Acceptance criteria

Measured on the Storybook build in Chromium, R-A2 also in WebKit and Firefox; no screen reader was used.

| AC | Covered by | Measured |
|---|---|---|
| 22 | `hero.title-media.spec`, `density.large-text.spec`; `with-media-large-text` | title at 200 % text: 1024 px window 736 px, 2 lines (4.0.0: 168 px, 11 lines) · 1280 px 992 px, 2 lines (265, 6) · 1920 px 1632 px, 1 line (784, 2). `slim` at 1280 px 1024 px, 1 line; `lg` at 1920 px 960 px, 2 lines. Same boxes as in 4.0.0 at 640, 1024, 1280 px with 100 % text, 360@200, 1280@125, 1536@150 and 2048@200 |
| 86 | `hero.title-media.spec`, `band.spec`, `hero.heading-focus.spec`; the two stories | contrast, computed for 15 brand colours and every colour of the hero: ≥ 4.65:1 on dark bands, ≥ 4.71:1 on bright ones; painted colours = design in both themes. The heading's name is the whole title, once. Forced colours: both parts in the system's text colour |
| 87 | `hero.title-media.spec`; `title-size-of-your-own-de` | at 320, 360, 768, 1024, 1280, 1920 px 28 · 28 · 32.3 · 43 · 46 · 46 and 36 · 36 · 46.1 · 61.4 · 72 · 72 px; unset 28 · 28 · 36 · 44 · 44 · 44. Page +0, also at 200 % text |
| 88 | `hero.title-media.spec`, compat row; the three stories | next table. Both frames always inside the media box, page +0; RTL mirrored; centred 0 px off the middle. A frame's own `--lc-device-frame-width` wins (15rem and 6rem: 240 and 96 px at every width) |
| 21, alert | `hero.align.spec` | the demo's closing hero after sending: icon 391…427 and texts from 439 px at 1280 px, texts from 311 at 1024 and 103 at 360 px (113 in the design, before AC-81 took 5 px off each roomy side on a phone); at 320 px and at 360 px with 200 % text the narrow layout of the alert, at the start too. RTL mirrored, a class of the app on the alert wins, page +0 |
| 91 | `header.desktop-row.spec`, compat row; the three stories | `roomy` links 189.2…630.2 · 445.2…886.2 · 1085.2…1526.2 and end group from 650.2 · 906.2 · 1546.2 at 1024, 1280, 1920 px (gap 20); `compact` 231.3…672.3 · 487.3…928.3 · 1127.3…1568.3 (gap 14). One 57 px row, RTL mirrored, page +0. In the full-height shell one 64 px row at all three widths. With enlarged text the actions take rows as with `start`: 109 px high at 1024@125, 203 at 1024@200, 147 at 1280@200, one row at 1920@200. **Gap fix:** the German row of `one-row-at-1024-de` stands on one 57 px row at 1024 px, 12.8 px free |
| 23 | `header.desktop-row.spec`; `header-logo-on-phones-only` | from 1024 px no logo box and no tab stop, title at 288 px (nav 264 + 24); at 1023 px logo 24…56, title from 68; at 360 px 16…48 and 60 |
| 38 | `app-shell.rtl-insets.spec`, `app-shell.bottom-bar.spec`, `bottom-nav.badge-edge.spec`, `table.phone-list.spec`; the three RTL stories | insets of 40 px left and 24 px right set by hand: RTL 1280 px nav keeps 24 at its right, header and page 40 at their left; RTL 640 × 360 bottom bar 40…616; LTR as before. Badge RTL "3" 152.3…174 over an icon at 180, "99+" 9…46.4; LTR 186…207.7 and 313.6…351, as before. Phone list RTL: rows 17…343, texts end at 326 |
| 109, 110 | `bottom-nav.narrow-label.spec`, `bottom-nav.component.spec`, compat row; `long-label-de` | `long-label-de` in RTL and LTR: bar 74 px at 360, 375, 390 and 412 px (4.0.0: 86 at 360), "Rechnungen" on one line, 1.1 px past its column at 360 px and 2.3 at 375, nearest label 8.9 and 7.5 px away; every item 64 px high and as wide as its column. At 320 px the word wraps and the bar is 86 px, as before. At 150 and 200 % text the words wrap inside their columns (bar 102 and 150 px at 360 px) and none touches the next one |
| 104, 105 | `table.label-hidden.spec` (16 tests); `hidden-column-heads` | columns 56, 72 and 128 px, head 42 px (48 to touch) like its neighbours, `↕` and `↑` 5 px from the end, page +0 at 320, 360, 1024, 1280 px, 100 and 200 % text, LTR and RTL. Names "Attachment sorted ascending", "Document", "Approve"; in the phone list the label is in the text once and not visible |
| R-A2 | `table.scroll-region.spec` (2 tests); `scroll-region-de` | WebKit, Firefox, Chromium: 8 kinds of parent (block, three grids, flex row and column, `fit-content`, `inline-block`), directly and with an element between, LTR and RTL, at 360 px and in 600 px at 1280 px: **192 of 192** as wide as the parent, page +0, named region, last column reached. Narrow table 146.4 px as before. `focus-a-plain-row` at 360 px and 200 %: page +0 (before +52), area 378/294, region "Tasks". In a wrapper of 820 px rows of 42 px (48 and 51 at 360 px). More than 160 rows on A4: the same 9 pages, rows and repeated heads as with a block |

**AC-88, px** (media box · laptop · phone · phone over the laptop · its top below the laptop's · it ends below the laptop):

| Window | Media | Laptop | Phone | Over | Top | Below |
|---|---|---|---|---|---|---|
| 360; centred too | 320 | 288 × 178 | 115.2 × 247.6 | 83.2 | 44.8 | 114.4 |
| 768; centred from there | 368 | 331.2 × 205 | 132.5 × 285 | 95.7 | 51.5 | 131.5 |
| 1024 | 471 | 423.9 × 262.9 | 160 × 344.7 | 112.9 | 65.9 | 147.7 |
| 1280 | 588.8 | 529.9 × 329.2 | 160 × 344.7 | 101.1 | 82.4 | 97.9 |
| 1440, 1920 | 640 | 576 × 358 | 172.8 × 372.4 | 108.8 | 89.6 | 104 |
| 360 at 200 % | 280 | 252 × 153.5 | 100.8 × 214.4 | 72.8 | 39.2 | 100.1 |
| 1280 at 200 % | 736 | 662.4 × 410 | 265 × 570.1 | 191.3 | 103 | 263.1 |

## Gates

On the joined state `f3461e53`:

| Gate | Result |
|---|---|
| Specs of hero, header, app shell, bottom navigation, table and device frame, of `src/styles`, and all specs directly in `src` and `src/lib` (texts, touch targets, icons, neutral content, entries) | 108 suites, 2,260 tests passed. A worker crashed under load (SIGSEGV) in `hero.slot-fill.spec`; that suite passed alone (6 tests) |
| Lint | exit 0, 0 errors, 162 warnings |
| Types of the library · of the stories · of the demo with its templates | exit 0 · exit 0 · exit 0 |
| Library, production · demo, production · Storybook | exit 0 · exit 0 · exit 0, 1,650 stories |
| The 16 new stories and the changed one, 360, 1024, 1280 px, light and dark, axe | 102 shots, 0 violations. 93 are identical to those from before the join; `links-at-the-end-de` and `-rtl` differ at 360 px (AC-81: the bar's sides are 17 px instead of 22), the other five are noise (at most 31 pixels by at most 2 of 255) |
| R-A2 again, with all four lines | Chromium 64 of 64 cases; the printed pages as in a block; the 59 older table stories, 236 shots, all identical to Part A |
| Demo, `/` and `/overview`, en and de, 360, 1024, 1280 px, light and dark, axe | 24 shots, 0 violations |
| All specs against the type check that part charts brings | no error in a spec of this part (69 others in 28 files, which that part fixes) |

Before the join, against the pictures of Part A (`c76b37b0`):

| Stories | Result |
|---|---|
| 202 older ones of hero, header, app shell, bottom navigation, table and device frame, 360 and 1280 px, light and dark | 808 shots: 789 identical, 2 changed on purpose (next section), 17 noise (8 to 99 pixels by at most 4 of 255) |

**Demo, design-b5 §6 (a) and (b):** the public header is one row of 65 px at 1024, 1280 and 1920 px in both languages, the links end 20 px before the buttons (1024 px, de: 373.5…678.8 and 698.8…984), page +0; 101 px high at 360 px, 109 at 768 and 1023. The second part of the title is painted in `oklch(0.885 0.055 213.356)` ("for the roof.", "fürs Dach.").

**Open until the joined state of the version:** the full Jest run, `test:tools`, the demo guard, the consumer check (its new rows are checked for syntax only) and all stories against 4.0.0.

## Older stories that change

| Story | Reason |
|---|---|
| `layout-app-shell--workspace-menu`, 360 px, both themes | the intended effect of AC-109: "Cost centres" in its bottom bar stands on one line, so the bar is 74 px high instead of 86 |
| `data-display-table--scroll-region-de` | its new place in a plain CSS grid and one sentence of text; the pictures are the same pixels as in Part A at 360, 1024 and 1280 px, both themes |

## Deviations from the design

One line more than the review names, and two points that the designs' own check lists don't have:

- **R-A2 has `align-items: start` too**, beside the three lines of `review-a.md`. Without it the rows on the last two pages of a long printed table are about 1.7 px higher than in a block; with it the pages are the same. On the screen it changes nothing (59 stories, see *Gates*). A comment and the spec say why.
- `header.phone-end-slot.spec.ts` counts the uses of the row's gap, and the spacer is a fifth one, so the number in the assertion had to change (design-b5 §8 says "None in header").
- R-A2: the story that lost its workaround is `scroll-region-de`. The workaround was the story's own `minmax(0, 1fr)`; three older stories keep theirs.

## For the designer

1. **Phone list, a cell after an `align: 'end'` column** (a fault of 4.0.0, not touched here). The rule `.lc-table > * > tr > .lc-table__cell--end + :not(…)` gives such a cell 22 px at its start and is stronger than the `padding: 0` of the phone list. In `phone-de` the line "Hinweis: …" starts at 55 px instead of 33 (320, 360 and 390 px); in `hidden-column-heads` the icon at 190 instead of 168. Tested by injection inside `@container lc-table (width < 560px)`: `.lc-table--phone-list > * > tr > .lc-table__cell--end + :is(.lc-table__cell--phone-title, .lc-table__cell--phone-detail, .lc-table__cell--phone-meta) { padding-inline-start: 0; }`. All lines start at 33 px, at 320 px the row is 188.2 px high instead of 207.7, nothing else moves. It changes a picture of 4.0.0, so it needs your word and a place on the AC-6 list.

## Changed assertions

| Spec | Reason |
|---|---|
| `hero.heading-focus.spec` | AC-86: the heading holds the parts of the title, its text is the same |
| `hero.align.spec` | the rule for forms also names an alert with an icon (decision in design-b5) |
| `header.phone-end-slot.spec`, uses of the gap 4 → 5 | AC-91: the spacer takes one gap back from 1024 px |
| `app-shell.bottom-bar.spec`, sides of the bar | AC-38: `left` and `right` instead of the inline pair, because a notch has a physical side |
| `bottom-nav.badge-edge.spec`, three rules | AC-38: the unseen spacer replaces the turned `direction` |
| `bottom-nav.narrow-label.spec`, `bottom-nav.component.spec`, upper bound of the reach and the sentence in the JSDoc | AC-110: a label that fits in one line may use up to 4 px a side. The second file pins the same line and isn't in the design's list |
| `table.align.spec`, the sort label | AC-104: compares the rendered nodes, because the condition puts a comment anchor before the text. Not in the design's list |

New: `hero.title-media.spec`, `header.desktop-row.spec`, `app-shell.rtl-insets.spec`, `table.label-hidden.spec`, and cases in `band.spec`, `table.scroll-region.spec`, `table.phone-list.spec`, `bottom-nav.narrow-label.spec`.

## Shared files

| File | Changed here | With |
|---|---|---|
| `styles/density.large-text.spec.ts` | `hero` among the readers of the switch, the count in the title | rows, density |
| `styles/band.spec.ts` | contrast of the highlighted title | density (AC-79) |
| `lib/app-shell/app-shell.stories.ts` | three new stories; the DOM of `full-height-nav` is the same | sidenav, density |
| `testing/stand-in-shots.ts` (new), `lib/device-frame/device-frame.stories.ts` | the two stand-in screenshots, moved, because the hero's stories show them too; the entry of `lc-device-frame` in the MCP manifest is the same as in Part A | – |
| `docs/sample-data.mdx` | the sentence on "Rechnungen" as a label | – |
| `tools/compat/check-angular-majors.mjs`, `template/src/app/probe-410-layout.ts` | rows for the pair, the header and the words beside a label | all parts |
| `apps/demo`: `data/sample.ts`, `pages/start/start-page.html`, `shell/public-shell.ts` | the start page's title in two colours, the links of the public header at the end (points (a) and (b) of design-b5 §6) | density |

## Join

Rebased on `a265d463` (part density) without a conflict; `git range-diff` shows seven of the eight commits unchanged, the first differs only in the lines around its change in `density.large-text.spec.ts`.

| Before | As joined | |
|---|---|---|
| `0a28c46f` | `499ca857` | hero: AC-22, 86, 87, 88, the alert |
| `b1ed4a2f` | `23a6f32f` | spec of the highlighted title |
| `b75afb45` | `f3fea28e` | header: AC-23, 91 |
| `da76989b` | `349b8ce8` | right to left: AC-38 |
| `70c3ebbc` | `331cbe88` | bottom navigation: AC-109, 110 |
| `f5677396` | `9516910f` | column heads: AC-104, 105 |
| `33e035cf` | `80aa86b5` | R-A2 |
| `7e72bd63` | `3477a7b9` | texts of the header and of two shell stories |
| – | `f3461e53` | "twelve components" in the title of `density.large-text.spec.ts` |

- **Stories that both sides change:** `navigation-header--one-row-at-1024-de` stands at 360, 768 and 1023 px as in the build of density and at 1024 px as in this part. `layout-app-shell--workspace-menu` has the same pixels as before the join.
- **Next parts,** tried with `git merge-tree` on `f3461e53` at 00:23: `-charts` (`638fa05c`), `-actions` (`ed393724`) and `-sidenav` (`19fad4cc`) without a conflict. `-fixes` (`058d224d`) conflicts only in the number in the title of `density.large-text.spec.ts`: the list below it merges by itself, and the title has to be the length of that list (12 now, 13 with `log-viewer` from charts, 12 again when `rating` leaves with fixes).

## For the backlog

| | Finding |
|---|---|
| 1 | `lc-alert` with an icon in a centred parent of the app, outside the hero, keeps its centred title as in 4.0.0 (also in `build-density.md`) |
| 2 | `lc-bottom-nav`: a neighbour of several words counts with its one-line width, so at 320 px five such words still wrap, and a label that needs two lines anyway may break a few letters later beside short ones |
| 3 | `lc-table`, `labelHidden`: with `filterable` the placeholder of the filter field still names the column (set `filterable: false`); `th[lcSortableHead]` takes its text from the page |
| 4 | `lc-table` with `phone` or `hideBelow` is a size container, so in a box that shrinks to its content it has no width of its own, as in 4.0.0 |
| 5 | `lc-sidenav` with a letter tile (`brandLetter`) and a `brandAriaLabel`: axe's rule `label-content-name-mismatch` counts the hidden letter as visible text ("F Farnholm") and reports the link. The rule is experimental; the name itself (`aria-label`) is right |
| 6 | **Demo, before this part too, at least should-fix:** at 200 % text on a phone the start page loses text. The German page is 85 px wider than 360 px (Part A's demo: 90), because long words in `.people p` don't break, and `.crew` in the hero doesn't wrap, so "Acht Menschen im Team" stands outside the window and is cut, in English too. Likely fix, not tested: `overflow-wrap: anywhere` and `flex-wrap: wrap` in `apps/demo/src/app/pages/start/start-page.scss` |

## For the resolution

- AC-88 and AC-80: already in `spec.md`.
- **Sentences of `build-a.md` that change with this part** (the ones of AC-81 are in `build-density.md`):

| Where | Has to be |
|---|---|
| *Added*, `lc-hero align="center"`: "… while its labels and errors stay at their fields" | "… while its labels and errors stay at their fields, and an `lc-alert` with an icon keeps its text beside the icon" |
| *Compatibility*, the whole point "A header with `navItems` has 16 px (roomy 20) less room …" | "A header with `navItems` has 2 px less room from 1024 px in `compact` and as much as before in `roomy`; in `lc-app-shell`, where its sides don't move, it has 14 px (roomy 20) more." |

## Changelog entries

The text passes `neutral-content.spec` in `CHANGELOG.md` under `## [4.1.0]`; the file is restored.

### Added

- **`lc-hero titleHighlight`**: gives one part of the title a second colour, for example `titleHighlight="for the roof."` in "More green for the roof.". The hero computes the colour from its band, a light one on a dark band and a dark one on a bright band, with at least 4.65:1 on every colour of the hero, light and dark, also with a brand colour of your own. The heading stays one text and is read once. In forced colours both parts look the same, so let nothing depend on the colour.
- **`lc-hero`, a title in a size of your own**: `--lc-hero-title-font-size` on the hero sets the size at every width, whatever `size` is. `clamp(1.75rem, 4.2vw, 2.875rem)` gives 28 px on a phone and 46 px from 1096 px; `clamp(2.25rem, 6vw, 4.5rem)` gives 72 px from 1200 px, larger than `size="lg"` (56 px). Set it on the hero, not on the page, because it is inherited, and take a `clamp()`: a fixed large size takes many lines on a phone.
- **`lc-hero mediaLayout="overlap"`**: shows a laptop and a phone as one picture. Put two `lc-device-frame` into `[hero-media]`, the laptop first, then the phone with `size="sm"`: it lies over the lower start corner of the laptop. The laptop takes 90 % of the width of the media, the phone 10rem, at least 27 % and at most 36 %, so both stay inside the hero from 320 px, at 200 % text, in RTL and with `align="center"`. `--lc-device-frame-width` on a frame sets its own width. With `flow`, the default, the elements stand one below the other as before.
- **`lc-header linksAlign="end"`**: from 1024 px the links stand at the end of the row, one gap before the buttons and the account (14 px, roomy 20), and the brand stands alone at the start. Below 1024 px the links keep a row of their own, and the order for the keyboard and for screen readers is the same. The default is `start`.
- **`lc-header [showLogoOnDesktop]="false"`**: hides the logo from 1024 px, where a side navigation at full height shows the brand (`lc-app-shell navPlacement="full-height"`), and keeps it on phones. Hidden means no tab stop and not read out; the title stays and moves to the start of the row.
- **`lc-table`, `labelHidden` on a column**: hides the label of a column that holds only a button, a link or an icon. Screen readers still read it, in the head and in the list on phones, and a sortable column shows an arrow. Give such a column a `width`, because its label no longer widens it.

### Fixed

- **`lc-table` in a CSS grid, a flex row or a box that shrinks to its content** scrolls in its own area, with a name and a tab stop like any other table, instead of widening the page. On a 360 px phone a table of 655 px in a plain grid made the page 311 px too wide.
- **`lc-hero` with media and large text**: from 125 % text the media stands beside the text only while the hero has 54rem for both, and below it otherwise. At 200 % text in a window of 1024 px the title has 736 px and takes 2 lines; before, it had 168 px and took 11. At normal text size nothing changes.
- **`lc-bottom-nav`**: a label a few pixels wider than its column stands on one line when the labels beside it are short, so a bar of five keeps 74 px at 360 px (it grew to 86 px). Two long labels wrap as before and never touch.
- **Right to left**: in landscape `lc-app-shell` keeps the side of the notch free for the side navigation, the page and `[shell-bottom-bar]` (before, the opposite side). A badge in `lc-bottom-nav` stands at the end of its icon, on the left, and "99+" on the last entry ends at the entry's edge.

### Compatibility

- No API breaks and no new dependency: every new input and hook is optional. Visual baselines move for a hero with media from 125 % text, for a bottom navigation with a label up to 4 px a side wider than its column, for tables that made their page too wide, and for pages in RTL.
- A header with `navItems` has 2 px less room from 1024 px in `compact` and as much as before in `roomy`; in `lc-app-shell`, where its sides don't move, it has 14 px (roomy 20) more.
- The styles of the class `lc-table-wrapper--stack` are gone. No input ever set it; the list on phones is `phone` on the columns.
- For tests that read the DOM: a label of `lc-bottom-nav` has a new attribute, `data-beside`, with the labels beside it. Its text and its name are the same.
