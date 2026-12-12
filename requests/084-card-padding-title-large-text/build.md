# Build 084: card padding and container gutter at 200 % text on narrow screens

- **Branch:** `fix/3.60.1-card-padding-title-large-text`
- **Commit:** the one `fix(card): request 084 — …` commit on the branch (gates of the last round on `21c0dbf`, see Gates)

## Files changed

| D | Files (`libs/angular-ui-kit/src/…`) | Change |
|---|---|---|
| D-1…3 | `styles/_mixins.scss`, `styles/_density.scss` | `capped($rem)` → `min(<rem>, <px>)`; the five padding steps × 4 selectors in one `(max-width: 480.98px)` block at the end of the file |
| D-4 | `lib/page-header/`, `lib/toolbar/`, `lib/next-step-card/` `*.component.scss` | the steps they set in rem, capped below 481 px |
| D-5 | `lib/header/`, `lib/modal/` `*.component.scss` | `--spacing-3` / `--spacing-2` capped on the context row, nav row and × |
| D-7 | `lib/card/card.component.scss` | `truncateTitle`: the badge wraps under the title at large text |
| §2 | `lib/card/card.component.ts`, `lib/container/container.component.ts`, `docs/spacing.mdx`, `docs/density.stories.ts` | JSDoc and docs wording; comfortable `padding-sm` 20 → 16 px in the overview table |
| D-8 (r2) | `lib/toolbar/toolbar.component.{scss,ts}` | start and end group wrap inside the toolbar; JSDoc of `wrap` |
| D-9 (r2) | `lib/button/button.component.scss`, one line in `docs/spacing.mdx` | `padding-inline` of the four sizes capped below 481 px |
| D-10 (r2) | `lib/card/card.component.scss` | the title breaks at large text, the empty action slot costs no gap |
| D-11 (r2) | `lib/next-step-card/next-step-card.component.scss` | `[slot=meta]` breaks a word wider than its line |
| D-13 (r3) | `styles/_density.scss`, `styles/_mixins.scss` | the switch `--_lc-text-enlarged` (registered, on `body`) and the mixin `enlarged-text` |
| D-14 (r3) | `lib/card/card.component.{scss,ts}` | the head wraps at enlarged text; JSDoc of `headerActionWrap` |
| D-15 (r3) | `lib/stat-trend/stat-trend.component.{scss,ts}` | the change wraps under the value at enlarged text; class doc |
| D-16, §11.4 (r3) | `lib/card/`, `lib/stat-trend/` `*.stories.ts` | two new stories, the markup of three, the text of *Card Titles at 200 % Text*, argType of `headerActionWrap` |
| D-17…19 (r4) | `lib/card/`, `lib/tooltip/`, `lib/empty-state/` `*.stories.ts`, `docs/typography.mdx` | real icon slots and `variant="outline"` / `"body1"` instead of attributes and values that don't exist, names for four icon buttons, wrapping demo rows, body text that follows the root size |
| D-20 (r5) | `lib/empty-state/empty-state.component.{scss,ts}` | heading and message take the component's width and break a longer word; the heading hyphenates at enlarged text; class doc |
| D-21, §13.1 (r5) | `lib/tooltip/`, `lib/empty-state/` `*.stories.ts` | four wrapping rows, the size grid, the new story *State Page at 200 % Text (phone)* |
| §8, §10.2 | `lib/card/`, `lib/next-step-card/`, `lib/toolbar/` `*.stories.ts` | five stories, argType descriptions; r2: six demo grids, captions, `hyphens`, `&nbsp;` |
| tests | `styles/density.large-text.spec.ts` (new, 40 tests; 5 in r2, 12 in r3, 3 in r5) | below |
| tools | `tools/compat/check-angular-majors.mjs` | one `EXPECT_IN_HTML` row (AC-10), in r3 with the switch and the card's style query; no template change |

`card` padding rules and `container.component.scss` are untouched (D-1). One existing spec changed: `button.short-label.spec.ts` counts the stylesheet's width queries, and D-9 adds one (both lists extended, reason in the comment; foreseen in design D-9). In r3 a second one: `card.header-wrap.spec.ts`, "only a collapsible wrapping head gets the margins", reads the CSS before `@container style(`, because it guards the 100 % layout (design §11.5). `split()` in the new spec now sets the enlarged-text block apart, so the older assertions keep checking the same CSS. In r5 its test of who reads the switch names `lc-empty-state` as the third reader (design §13.1); `empty-state.tone.spec.ts` is unchanged.

## Acceptance criteria

Measured on the built stories, 200 % root text, `comfortable`, unless stated. Scripts: `tmp/story-shots/084/webkit-fit.mjs`, `tmp/084/measure.mjs`, `tmp/084/focus.mjs`.

| AC | Covered by / measured |
|---|---|
| AC-1 | 360 px: column **246** px (cosy 278, compact 302); before 134 / 198 / 246 (design §3) |
| AC-2 | 320 px: column **206** px (cosy 238, compact 262), field card 219; card `scroll` 0, page scroll 0 |
| AC-3 | 320 px "Nachricht gesendet": WebKit ends 9.2 px inside the column, 42.2 inside the border; Chromium 7.2 / 40.2. "Warteliste geschlossen" WebKit 0.6 px past the column, 32.4 inside the border (as designed) |
| AC-4 | new spec (4 selectors × 5 steps at 16, 32 and 12 px root); 360 px, 100 % and 200 %: card 32 px, gutter 24 px at both |
| AC-5 | baseline comparison below; 481 px at 200 % text: card 64 px, gutter 48 px, as before |
| AC-6 | `density-paddings-large-text`, card lg / md / sm / xs: compact 16 / 12 / 8 / 4, cosy 24 / 16 / 12 / 8, comfortable 32 / 24 / 16 / 12 at 360 px 100 % and 200 % and at 1280 px 100 % |
| AC-7 | 400 % at 360 px: Chromium page scroll 0 in both card stories; WebKit 107 px on the page card (engine limit, design §4) and 0 on the field card; no colour rule touched |
| AC-8 | 360 px, 200 %, cosy and compact: the 4 px ring of the clickable card has 28 px, the title ring at least 41 px to the next clipping edge; three cards = three tab stops |
| AC-9 | both languages in two of the three stories (the paddings story shows token names only) |
| AC-10 | compat row green; the app's built `styles.css` holds the media block; CSS only |
| AC-11 | `components-card--page-card-large-text`, `--density-paddings-large-text`, `feedback-next-step-card--field-large-text` |
| AC-12 | full Jest run, no existing spec changed |
| AC-13 | changelog draft below |
| D-4 | page header compact 12, comfortable 40, toolbar compact 8 / 6, soft card 24 px at 100 % and 200 % |
| D-5 | page scroll 0 in the three header stories and the dialog, all densities; cosy: context button x 4–356, nav link from 4, texts and brand at 16; the × ends 5 / 9 / 15 px inside the panel (compact / cosy / comfortable) |
| D-7 | `clickable-heading` at 360 px, 200 %: title 182 / 142 / 94 px (compact / cosy / comfortable), badge below; 100 %: 212 / 188 / 156 px, badge 8 px beside it; same in WebKit |

### Round 2 (F-1 to F-7, design §10)

200 % root text, default density, Chromium and WebKit alike unless stated. Jobs `tmp/084/r2-jobs.mjs` (with `tmp/story-shots/084/page.mjs`), output `tmp/084/r2-measure.txt`.

| # | Measured |
|---|---|
| F-1, D-8 | `--default`, `--compact`, `--inside-card`, new story at 320 and 360 px: page scroll 0, every control ends at the toolbar's padding edge (past it 0 px); `--inside-card` at 360 px: "Cancel" and "Save" on one line, "Save" whole |
| F-2, D-9 | side padding 24 px. 360 px: button 246 × 140 (two lines, was three), 320 px: „Eintragen“ on one line, 219 × 95 |
| F-3, D-10 | page scroll 0; titles end ≥ 21.5 px inside the card (WebKit: 11.9 in the third card of `--collapsible`, the known limit); „Direkte Zuordnung“ ends 32 px before the chevron at 360 px, 18 at 320. `--clickable-heading`: title 174 px at 360 px (D-7: 142), badge below |
| F-4, D-11 | page scroll 0, the e-mail address ends 24.6 px inside the card (320 px: 29.3) |
| F-5 | the six grids: page scroll 0 at 320 and 360 px, 100 % text |
| F-6, D-12 | number and unit together in all 12 captions; toolbar `--density-cascade` page scroll 0 |
| F-7 | note corrected (below) |

### Round 3 (F-8, Q-1, Q-2, F-9, design §11)

From 125 % text these values replace the D-7 and F-3 rows above, which now hold only for browsers without style queries.

On the built stories, no prototype. Sweep `q12.mjs` as in design §11.5 (70 stories with a titled card or a stat trend; logs `tmp/084/r3/q-*.txt`; "was" from design §11.5), geometry and switch `tmp/084/r3-jobs.mjs` → `tmp/084/r3/measure.txt`.

| D | Measured |
|---|---|
| D-13 | Chromium, WebKit, Firefox: 0 px and `nowrap` at 62.5, 87.5, 100, 112.5 and 124 % text, 1 px and `wrap` at 125 and 200 % |
| D-14, D-15 | stories with a part past its box or an overlap, 200 %, Chromium: **0 of 70** at 360 (was 19), 320 (26), 320 `comfortable` (31), 320 `compact` (25), 481 (15) and 1280 px (9). WebKit and Firefox: 0 at 360 (18 / 19) and 320 px `comfortable` (32 / 31) |
| new stories | the two and *Card Titles*, three engines, 320 to 1280 px, three densities, 125, 150 and 200 %: 0 past, 0 overlaps, page scroll 0 |
| F-8 | `--collapsible`, `--link-cards`, 320 px `comfortable`: page scroll 0 (was 29 / 5), title off the chevron in all engines |
| chevron | `--collapsible` 242–262 of 262, on the title's line (cards 1, 2) and the action's (card 3); `--header-action-wrap` „Feldgruppen“ 226–246 of 246 on the search's line |
| D-7 | `--clickable-heading`, 360 px: title 175.7 px (cosy) / 159.7 (`comfortable`) on its own line, badge beside it |
| D-16 | page scroll 0 in all 70 stories in every case above |
| 100 % text | 280 shots against `r2-base`: 0 differ by this change (see Gates) |

### Round 4 (F-10 to F-13, design §12)

Stories and one docs page only. Built stories, jobs `tmp/084/r4-jobs.mjs` → `tmp/084/r4/measure.txt`; every value of §12.2 is met.

| D | Measured |
|---|---|
| scans | `story-attrs.mjs`: no `lc-button` row (was 9); `story-values.mjs`: no row (was 15) |
| D-17 `--with-header-action` | 100 %: 360 px "New project" x 187.7, "Edit" 165.7 on the text's line; 320 px "Edit" and "Delete" under the text; 1280 px "Edit" 437.7. 200 %, 320 and 360 px, `cosy` and `comfortable`, Chromium and WebKit: page scroll 0, 0 px past the padding edge |
| D-17 `--section-cards` | 100 %, 360 px: "Invite" x 231.8, "New project" 187.7; 200 % at 320, 360, 1280 px: page scroll 0, 0 px past |
| D-18 | `--on-icons`: four 30 × 30 px buttons with border, icon and the names Edit, Delete, Share, Download; `--positions` page scroll 0 at 360 px (was 78) and 320 |
| D-19 | body text 28 px at 200 %, page scroll 0; at 320 and 360 px `comfortable` it ends at least 3.2 px inside the padding edge in the titles story and 6.8 in the heads story (Chromium, WebKit, Firefox) |
| axe, 360 px, both themes | 0 violations in the ten changed stories (`--on-icons` had `button-name` × 4) |

### Round 5 (F-14 to F-16, design §13)

Built stories, no prototype CSS. Jobs `tmp/084/r5-jobs.mjs` → `tmp/084/r5/measure.txt` (51 measurements: page scroll 0 in all, no text past its component); every value of §13.2 is met.

| D | Measured |
|---|---|
| D-20 new story, 200 % | Chromium, WebKit, Firefox: page scroll 0; lines heading / message `de` 3 / 5 at 320 and 360 px, `en` 3 / 5 at 320 and 2 / 5 at 360 px; no hyphen added to an address (`hyphens: manual` on the message) |
| D-20 `--state-page` | Chromium and WebKit: 200 %, 320 and 360 px page scroll 0, heading 3 lines; 100 %, 320 px heading 2 lines, 1.4 px inside |
| D-21 `--sizes` | 100 %: 320 and 360 px one column, 254 and 294 px, page scroll 0; 1280 px x 33, 457, 881, each 366 px |
| D-21 `--with-delay` | 360 px, 100 %: "No delay" 100 × 42 px, "800ms" at x 56, y 114; 1280 px unchanged; page scroll 0 at 320 and 360 px, 100 and 200 % |
| D-21 `--on-icons`, `--toolbar`, `--language` | 100 %: one row at 320, 360 and 1280 px, as before; 200 %: page scroll 0 at 320 and 360 px |
| other empty-state stories | 200 %, 320 and 360 px: page scroll 0, no text past the component |
| axe, 360 px, both themes | 0 violations, 0 incomplete in the new story and the five changed ones |
| scans | `story-attrs.mjs` and `story-values.mjs`: no row for the changed stories |

## Gates

**Round 5, on commit `21c0dbf`** (its `libs` and `tools` are those of the final commit); later agents skip a gate while `git diff --quiet 21c0dbf -- libs tools` holds. Logs: `tmp/084/r5/`.

| Gate | Result |
|---|---|
| `test` | 449 suites, 8418 passed, 8 skipped, 0 failed (round 4: 8415; 3 new) |
| `lint` | 0 errors, 159 warnings (unchanged) |
| `build`, `build-storybook` | green, green |
| `npm run test:tools` | 23 of 23 |
| compat `--only=22` | PASS, Angular 22.3.3, 172 checks; the prerendered page holds both `lc-empty-state` rules |
| Shots against `r4-after` (280) and `r4-base` (80), 360 and 1280 px, both themes | 278 and 76 identical. Different, as §13.2 lists: `--sizes` and `--with-delay` at 360 px (2 each), and `full-height-nav` 1280 light and 360 dark (21 and 20 px in nav icons, the known raster noise). The other empty-state stories match exactly, without the 1-level difference the prototype had. `tmp/story-shots/084/r5-after`, `r5-base`; the new story at 320, 360 and 1280 px, full height: `r5-new`. The 360 comparison shots were taken just before the new story's own padding changed from 16 px to `1rem`; nothing else changed after them |

**Round 4**, on commit `97cd95b`. Logs: `tmp/084/r4/`.

| Gate | Result |
|---|---|
| `test` | 449 suites, 8415 passed, 8 skipped (unchanged). Two full runs: the first exit 0, in the second `number-input.no-steppers` lost its worker to a SIGSEGV; alone 13 of 13 |
| `lint` | 0 errors, 159 warnings (unchanged) |
| `build`, `build-storybook`, `npm run test:tools` | green, green, 23 of 23 |
| compat | not repeated: since `541e2ba` only three `*.stories.ts` and one `.mdx` changed, and none of them is in the package |
| Shots against `r3-after` (280) and `r3-base` (76), 360 and 1280 px, both themes | 267 and 52 identical. Different, as §12.2 lists: `--with-header-action`, `--section-cards`, `--titles-large-text` (4 each), the five tooltip stories and `--error-state` (4 each), plus `full-height-nav` 1280 dark (21 px in a nav icon, the known raster noise). `tmp/story-shots/084/r4-after`, `r4-base`; the two large-text stories at 320, 360 and 1280 px, full height: `r4-new` |

**Round 3**, all on commit `541e2ba` (lint, the library and the Storybook build ran on the same component source just before it). Logs: `tmp/084/r3/`.

| Gate | Result |
|---|---|
| `test` | 449 suites, 8415 passed, 8 skipped, 0 failed (round 2: 8403; 12 new). A first run had two failed suites (`stepper.axe` by timeout while the machine was suspended for half an hour, `header.large-text` by a worker SIGSEGV); the full rerun is clean |
| `lint` | 0 errors, 159 warnings (unchanged) |
| `build` | green |
| `npm run test:tools` | 23 of 23 |
| `build-storybook` | green |
| Shots against `r2-base` (280: 70 stories, 360 and 1280 px, both themes) | 276 identical. Different: `components-card--titles-large-text` at 360 px (2, sets 200 % itself; identical at 1280 px) and `layout-app-shell--full-height-nav` at 1280 px (2): 21 px in two nav icons, outside every card, the known raster noise (in two reshoots the dark shot is identical, the light one differs again). `tmp/story-shots/084/r3-after` |
| New stories | `tmp/story-shots/084/r3-new/` (`components-card--heads-large-text`, `charts-stat-trend--large-text`, `components-card--titles-large-text`; 320, 360, 1280 px, both themes, full height) |
| axe, 360 px, both themes | 0 violations (the three stories above, `--header-action-wrap`, `--section-cards`) |
| compat `--only=22` | PASS, Angular 22.3.3, 172 checks (the AC-10 row now also finds the registered switch, its value on `body` and the card's style query) |
| Round 2 | 1,100 shots against `baseline` and 180 against `r1-base`: only stories that set 200 % text, the six grids and raster noise differ (confirmed in review round 2) |

## Deviations from the design

Rounds 1 and 2 (D-5 selector, D-10 `clamp`): confirmed in the reviews. Round 3: the SCSS is the one of design §11.2, without a change. Rounds 4 and 5: none.

1. **Plus icon of „Einladen“ / "Invite" in *Card Heads at 200 % Text*:** built with `<lc-icon slot="icon-before" name="plus" size="xs">`. Design §11.4 says `iconLeft="plus"`, but `lc-button` has no such input: the attribute does nothing, so no icon showed. Confirmed in review round 3.

**For the review:**

- *State Page at 200 % Text*: the story's own padding is `1rem`, not the 16 px of the KPI story, so its column is the one of `--state-page` (256 and 296 px at 200 %), on which §13.2 gives the line counts and the 155 px. With 16 px the column is 32 px wider and the lines differ (`de` 2 / 5 at 360 px).
- `--state-page` at 320 px, 100 % text breaks the heading as „Zugriffsberechtigungsverwaltu / ng“, without a hyphen, because hyphens start at 125 % (D-20). It ended 10 px past the component before.
- axe with a transparent page reports `color-contrast` for the outline buttons in the dark theme, because it assumes a white page. With the page in `--color-background`, as `story-shots.mjs` and an app paint it: 0.
- `components-card--titles-large-text` doesn't change at 1280 px (§11.5 expected a difference at 360 and 1280).
- `components-button-link--overlong-word`: with 16 px more label room the break moves from „Datenschutz/erklärung“ to „Datenschutzerk/lärung“, two lines as before.
- 400 % text (beyond AC and WCAG 1.4.4): the page scrolls by 4 / 44 px in the new toolbar story and 73 / 113 px in the new title story (360 / 320 px); page card 0.
- `layout-toolbar--compact`: round 1 said "`wrap` off" here. Wrong: `wrap` is on (the default); it wrapped the three groups, but a group itself neither wrapped nor shrank. Fixed by D-8.

## Changelog draft

```md
## [3.60.1] - <date>

Cards, gutters, page headers and buttons keep their width for the text on a phone with large text, and toolbar actions, card titles, badges, header actions, KPI changes and the text of empty states stay inside their component. Gap IDs: life-os G-WP6, G-WP7. No API breaks; nothing changes at 100 % text except where something ran out of its component.

### Fixed

- **Padding at large text on a phone** (life-os G-WP6 and G-WP7, website waitlist pages): below 481 px the `--lc-density-padding-*` steps stop at their px value (`min(1.5rem, 24px)`), so `lc-card` padding, the `lc-container` gutter and every other inset on these tokens no longer double at 200 % text. Gaps keep following the text. Text column of an `lc-card padding="lg"` in an `lc-container` at 200 % text:

  | Density | 360 px | 320 px |
  |---|---|---|
  | `comfortable` | 246 px (was 134) | 206 px (was 94) |
  | `cosy` (default) | 278 px (was 198) | 238 px (was 158) |

  An `lc-page-header size="title"` heading such as „Nachricht gesendet“ now stays inside the card in WebKit at 320 px (it ended 13 px past it), and a field in an `lc-next-step-card` is 259 px wide at 360 px (was 163). `lc-page-header` `compact`, `secondary` and `comfortable`, the `lc-toolbar` `density` steps and the soft `lc-next-step-card` stop at their px value too. CSS only, so it holds in prerendered HTML.
- **`lc-card truncateTitle` with a badge** (WCAG 1.4.4): at 200 % text on a phone the badge left the title 24 px, or nothing in `comfortable`. The title now takes its own line under the icon and keeps 176 / 160 px beside the badge at 360 px; a badge that doesn't fit wraps under it.
- **Side padding of `lc-button` and `a[lcButton]`** (G-WP7): below 481 px it stops at 8 / 12 / 16 / 24 px (`xs` to `lg`). At 200 % text an `lg` button had 96 px of padding and broke „Startseit / e“; „Zur Startseite“ now takes two lines at 360 px (was three) and „Eintragen“ one at 320 px. The height keeps following the text; `iconOnly`, `inline`, `flush`, `row` and the split button are unchanged.
- **`lc-toolbar` with `wrap`** (the default; WCAG 1.4.4): the start and end groups wrap inside the toolbar too. At 200 % text on a 360 px phone two actions ended up to 123 px past it and scrolled the page by 91 px, and a footer inside a card cut "Save" by 41 px; now every control stays inside.
- **`lc-card` title** (WCAG 1.4.4): at large text a word wider than its line breaks inside the card, from 12 letters with a hyphen in the page's `lang`. At 200 % text on a 360 px phone "Service management" ended 40 px past a link card, and „Zuordnung“ lay on the chevron of a collapsible one; both words now stay whole there, because the title takes the line under the icon.
- **`lc-card` head with a badge, a header action or the chevron** (WCAG 1.4.4): from 125 % text size (a 20 px root) and at every width, icon, title, action and chevron wrap inside the head where they don't fit on one line, and the badge wraps under the title. At 200 % text on a 360 px phone a badge ended up to 188 px past the card and an action lay up to 52 px over the title; on a 1280 px page a badge still ended 75 px past it. The chevron stays at the end of the title's line, or of the action's line if there is one. No input needed; `headerActionWrap` keeps doing this at every text size.
- **`lc-stat-trend`** (WCAG 1.4.4): from 125 % text size the change moves under the value where both don't fit, a long change wraps inside its pill, and a long label hyphenates in the page's `lang`. At 200 % text value or change ended up to 143 px past a card at 360 px and 115 px at 1280 px. A value wider than its tile breaks between two digits as a last resort, so use a compact value (`48,2 Mio. €`) for long numbers.
- **`lc-empty-state`** (WCAG 1.4.4): a word wider than the component breaks inside it, and from 125 % text size a long heading hyphenates in the page's `lang`. At 200 % text on a 360 px phone „Zugriffsberechtigungsverwaltung“ ended 155 px past it and scrolled the page by 123 px; an e-mail address in the message ended 175 px past it. The address breaks without a hyphen.
- **`lc-next-step-card` `[slot=meta]`**: an e-mail address wider than the line breaks; it ended 48 px past the card at 360 px and 200 % text.
- **`lc-header` context and nav rows, `lc-modal` ×**: their bleed stops with the padding, so the context row no longer scrolls the page by 8 px at 360 px and 200 % text and the × stays inside the dialog in `compact`.
- Docs: `--lc-density-padding-sm` is 16 px in `comfortable` (the density overview said 20).
- Docs: the card, tooltip and empty-state stories, and the snippets the MCP serves from them, used `iconLeft`, `iconBefore` and `variant="outlined"`, which `lc-button` doesn't have. If you copied one: an icon goes into `slot="icon-before"` or `slot="icon-after"` (`<lc-icon slot="icon-before" name="plus" size="xs" [decorative]="true" />`), and the bordered button is `variant="outline"`.

### Compatibility

- Padding and button changes show only below 481 px with a root text size above 100 %, card title changes also at every width from 125 %; check visual baselines taken that way. The toolbar groups and the next-step card's meta line wrap at every width, but only where they ran out of their component before. `[wrap]="false"` on `lc-toolbar` is unchanged. A `--lc-density-padding-*` value of your own is used as it is.
- The card head and `lc-stat-trend` changes apply only from a 20 px root font size (125 % text); up to there every head and tile renders exactly as before. An app whose own root is 20 px or more gets the wrapping at its normal size. They use a CSS style query (Chrome and Edge 111, Safari 18, Firefox 151); an older browser keeps the one-line head and value row.
- `lc-empty-state` at 100 % text: only a word that ran out of the component before moves (that heading at 320 px, by 10 px).
- If a one-word `lc-button` label is wider than its label room at 200 % text, set the existing hook `--lc-btn-overflow-wrap: anywhere` on its block, with `hyphens: auto` beside it, so the break gets a hyphen in the page's `lang`.
```
