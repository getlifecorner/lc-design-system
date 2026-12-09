# Build 082: footer row, transitions on load, header tab order, hero band rings, backlog

- **Branch:** `feat/3.59-footer-row-transitions-focus-backlog` (from `a41402c`)
- **Commit:** one commit `feat(footer): request 082 — …` (amended); round 1 (A–F, O-1) as recorded in git, this file covers round 2 (M-1, M-2, O-2, N-1, G) round 3 (O2a, N-2, rows marked r3), round 4 (T-1, N-3, rows marked r4) and round 5 (O9, rows marked r5) and round 6 (N-4, obs. 10, rows marked r6), round 7 (obs. 11), round 8 (O13, X-1, N-5, rows marked r8) round 9 (deviation 16, rows marked r9) and round 10 (N-6, rows marked r10)

## Files changed

| File | Change |
| `footer/footer.component.{ts,html,scss}` | A: `layout: FooterLayout` (`'columns' \| 'row'`), `footer--row` (no `footer--compact` then), row branch, `&--row` rules (design §3 A) |
| `hero/hero.component.{scss,ts}` | D: band / warning / surface rings + loading + forced colours (§3 D), JSDoc for `[hero-surface]` |
| `header/header.component.{html,scss}` | C: nav twice (`--inline`, `--row` after the end group, shared `#navListTpl`), `display` per width, context-below `order: 3` |
| 12 SCSS files (input … notification-center) | O-1: 27 `transition: all` → property lists (§1 O-1) |
| `button/button.component.scss`, `button.hero-ring.spec.ts` | E: comments floored (13.17; “floored since request 082”) |
| `docs/sizes-animation.mdx` | O-1 example without `all`; B § “Transitions on load” |
| stories: footer (4), header (1), hero (3) + 080 story text | §8, ids as designed |
| specs new: `footer.row`, `hero.surface-ring`, `header.nav-row`, `styles/transition-lists` | see AC table |
| specs changed (reason in each): `header.{large-text,middle-slot,phone-end-slot,public-site}`, `hero.slot-fill`, `chip.on-band` | nav exists twice (AC-13); `opacity: 1` doesn't dim; hero now reads `--_lc-hero-ink` once, only under `:focus-visible` |
| `tools/agents/webkit-check.mjs` (new), `tools/compat/` (`probe-359.ts`, home, 3 `EXPECT_IN_HTML` rows) | F; AC-7/12/19 before JS |
|---|---|
| `footer/footer.component.scss`, `footer.row.spec`, story `RowGutter` | M-1: `&--row` inline padding `--lc-density-padding-md` up to 768 px (§3 A r1); story wrapper adds `--lc-density-padding-md: 20px`, text "the header's gutter" |
| `header/header.component.{html,scss,ts}` | M-2 (§3 C2): context content in `#contextContentTpl`, row copy `button.lc-header__context-info--row` after `.lc-header__end` (`contextBelow()` only), the two CSS rules, `focusContext()` inline then row copy, JSDoc |
| `hero/hero.component.{scss,ts}`, `styles/_theme-light.scss` | O-2 rules 1–7 (§3 O2) at the hero sheet's end and an own `lc-hero lc-input` block; hero JSDoc paragraph |
| `hero/hero.stories.ts` | `TextOnTheBand` (new), N-1 sentence in `FocusRingOnEveryVariant` |
| `disclosure/` (new entry: stub, `index.ts`, 2 components, html, 2 scss, spec, stories), `src/index.ts` | G (§3 G): `lc-disclosure`, `lc-disclosure-group`, 7 stories |
| specs new: `hero.band-ink` (14), `disclosure.component` (24) | O-2, G |
| specs changed (reason in each) | `header.context-placement` (2 tests: one button → inline + row copy, WCAG 2.4.3, owner 2026-12-08); `chip.on-band` (hero now reads ink/glass/gap for page-ink content, O-2); `hero.surface-ring` (ring-rule scan ends where the O-2 rules start); `entries.spec` 122 → 123 public |
| `tools/agents/webkit-check.mjs` | `--check=details` (JS off; click, Enter, Space per `details.lc-disclosure`) |
| `tools/compat/` | `probe-359.ts` disclosure group; `EXPECT_IN_HTML` disclosure row; 052 context row extended to the row copy; `check-entries` 129 → 130 |
| `README.md`, `libs/angular-ui-kit/README.md` | disclosure rows |
| r3 `hero/hero.component.scss`, `styles/_theme-light.scss` | O2a (§3 O2a): rule 6's list + 19 field/group text classes (8); `*` rules (9); checked border (10); box/radio ring + forced colours (11); rule 7 widened to `lc-hero :is(lc-input, lc-textarea, lc-select, lc-checkbox, lc-radio)N` (12) |
| r3 `hero/hero.{component.ts,stories.ts}` | JSDoc and `TextOnTheBand` text without „other fields keep the page palette“; new `FieldsOnTheBand` |
| r3 `hero.band-ink.spec` (14 → 22) | rules 8–12, FC, weights vs the component rules, reach (band vs card), white fill 4.58; `FIELD` pin → widened selector (reason in the spec: O2a, same declarations) |
| r3 specs changed (reason in each) | `chip.on-band` 6 → 8 hero rules read the ink (rules 10, 11); `hero.surface-ring` FC block located after the surface rule instead of the sheet's last one (O2a adds one at the end); assertions unchanged |
| r3 `disclosure.component.{scss,spec}` | N-2: `.lc-disclosure__body` `hyphens: auto; hyphenate-limit-chars: 12 4 3` (as the heading) + pin |
| r4 `textarea/textarea.component.{html,scss}` | N-3: footer class `lc-textarea-footer--with-count` when `showCharacterCount`; `.lc-textarea-footer--with-count > .lc-textarea-messages { font-size: var(--font-size-xs) }` (the column's strut was the inherited size) |
| r4 `textarea.footer-align.spec` (new, 6), story `HelperAndCounterDe` | N-3: class with helper / error / counter alone, default class without a counter, SCSS pin; story (DE): helper, wrapped helper, error beside the counter, helper alone |
| r5 `textarea/textarea.component.{html,scss}`, story text | O9 (§3 O9): `font-size: var(--font-size-xs)` on `.lc-textarea-messages` itself; the r4 rule and the `[class.lc-textarea-footer--with-count]` binding removed (unreleased); comment 082 N-3, obs. 9; *Helper and Counter (DE)* text: the last field (no counter) now changes too |
| r5 `textarea.footer-align.spec` (6 → 6) | O9: computed `font-size` of the message column = `var(--font-size-xs)` with helper / error, with and without a counter, and the counter alone (compiled SCSS in `head`); footer class is `lc-textarea-footer` in all five; SCSS pin: one `.lc-textarea-messages` rule, no `--with-count`. Class assertions replaced (stated reason: obs. 9 makes the rule unconditional, design §3 O9 row 4) |
| r6 `textarea/textarea.component.scss` | N-4: `.lc-textarea-wrapper` without `gap`; `.lc-textarea-label` `margin-block-end: var(--lc-density-gap-sm, var(--spacing-2))` (label → field 8 as before); `.lc-textarea-footer` `margin-block-start: var(--lc-density-gap-xs, var(--spacing-1))` (field → footer 8 → 4, `lc-input`'s wrapper gap) |
| r6 `textarea.footer-align.spec` (6 → 11) | N-4: computed footer margin, label margin, no wrapper gap with helper / error / counter / both; SCSS pin incl. `lc-input`'s `gap-xs`. Existing assertions unchanged |
| r6 `textarea.stories.ts` | obs. 10: *Feedback Form* intro `color: #666` → `var(--color-text-secondary)` (the token of 99 story paragraphs; 2 use tertiary) |
| r7 19 `*.stories.ts` (avatar, badge, breadcrumbs, button, chip, container, email-input, page-header, pagination, password-input, progress-ring, radio, section, spacer, split-pane, stack, switch, toggle-group, verification-code-input) | obs. 11: all 73 story `color: #666` → `var(--color-text-secondary)` (every one is text; none is a border or icon). Same case, raw grey text: `#555` ×6 (section headings in button/badge) → `--color-text-secondary`, `#999` ×6 (spacer size labels, chip "Add tag…") → `--color-text-tertiary`, `#111` ×2 (page-header current crumb) → `--color-text-primary` (`tmp/082/r7/replace.mjs`, 87 in all) |
| r7 axe follow-through (same stories, `fix-axe*.mjs`) | the raw light fills behind that text fail in dark: container `#f5f5f5` / `white` cards → `--color-surface-sunken` / `--color-surface`; spacer *Fixed Size Comparison* `#f0f0f0` ×6, split-pane panes `#fafafa` ×3 (incl. *Persistent Width*), pagination table head `#f8f8f8` → `--color-surface-sunken`; spacer *Card Layout* button `#4f8ef7`/white → `--color-primary-fill` / `--color-on-primary`; switch rows `ariaLabel` = the row's text (8); verification *Two-Factor* icon `[decorative]="true"`, "Resend" `--color-link` + underline |
| r4 `tools/agents/story-shots.mjs` | T-1: `--full` grows the viewport to the content height, waits fonts + 2 frames + 150 ms, then a plain capture (no `captureBeyondViewport`), clipped to the content height as before; header doc |
| r8 `avatar/avatar.component.{ts,html}` | O13 (§3 O13): `AvatarStatusLabels`, `DEFAULT_AVATAR_STATUS_LABELS`, input `statusLabels` (`{}`), protected `accessibleName` (`ariaLabel()` + ", word" with a `status`) on the box; dot `aria-hidden="true"`, no `aria-label`; `status` JSDoc (shapes, name, `decorative`, `@default undefined`) |
| r8 `avatar/avatar.component.scss` | X-1 rows 1–8: `--with-status { overflow: visible }`, dot sizes 8/10/12/14/18 px, `--_lc-avatar-dot` / `--_lc-avatar-dot-gap`, `background` per status, forced-colours block after the modifiers |
| r8 `avatar.component.spec` (+10), `avatar.status-dot.spec` (new, 18), `styles/theme-contrast.spec` (+3, block „3.59 (request 082 X-1)“) | O13 row 6; X-1 row 10 + DOM per status + default DOM pin (no status = 3.58.1). Existing assertions unchanged |
| r8 `avatar.stories.ts` | `StatusLabelsDe`, `StatusSizes` (§8), `status` argType text + default, new `statusLabels` argType |
| r8 24 `*.stories.ts` (N-5) | 76 raw grey borders → `var(--color-border)` (`tmp/082/r8/n5.mjs`, list in `n5.log`); the 8 coloured demo borders stay |
| r9 `table.stories.ts`, `modal.stories.ts` | deviation 16 (owner 2026-12-09): *Enterprise Users* `trendColor` `#047857` / `#b91c1c` → `var(--color-text-success)` / `var(--color-text-error)`; same case found by the grep: modal *Destructive Confirmation* heading `color: #991b1b` → `var(--color-text-error)` (failed in dark). Left: raw hues that are component data or icon demos, not text (kanban column `color`, stage-list `color`, icon `color` in *Solid* / *Variants*) |
| r10 `avatar/avatar.component.ts`, `state-strip/state-strip.component.ts` | N-6 (owner 2026-12-09): `accessibleName` / `words` take a given word only when it is a non-blank string, else the English default (was a spread merge: `{ away: undefined }` → „…, undefined“, `''` → „…, “); valid words are used as given; JSDoc of `statusLabels` / `stateLabels` says so. No markup change |
| r10 `avatar.component.spec` (+3), `state-strip.component.spec` (+1) | N-6: `undefined`, `''`, `'   '` → English word, a given word beside it still used. Existing assertions unchanged |

## Acceptance criteria

| Item | Covered by (measured, `tmp/082/r1/`) |
| AC | Covered by (measured) |
| AC-1 | `footer.row.spec` (1 nav, 1 `ul`, 0 headings, 4 links in order, compact ignored, axe 0) |
| AC-2/3 | `m-footer.log`: 360 → links 3 + 1, © x 24, top = last link bottom + 8, height 147; 768/1280/1600 → 1 row, © top = row top + 13, right = width − 24, height 77; 320 → 2 rows |
| AC-4 | `m-rings-footer.log`: 2 px solid #208497 (L) / #84c7d4 (D) on all 4 variants, links 44 px; `rel="me"`, `_blank`, hint, icon (spec + measure) |
| AC-5 | r1 (M-1): see M-1 below; round 1 measured 24 at every width |
| AC-6 | footer compare 80/80 identical; default DOM identical (6 footer configs, `tmp/082/old-new.txt`); existing footer specs unchanged |
| AC-7 | compat row “footer row” ok; `row-large-text` scrollWidth 320/360 = width |
| AC-8/9/10 | `webkit-check --check=load`: 0 transitions, WebKit 27.2 + Chromium 156, 360/1280 L/D; hover control 1 (`background-color`, 0.15s); life-os `/de/` prerendered 0 in both (`wk-load-lifeos.log`); `_utilities.scss` untouched |
| AC-11 | mdx section + changelog draft; no API |
| AC-12 | `m-tab.log`: 0 out-of-order at 360/640/768/1023/1280 for nav + end headers (both stories); `header.nav-row.spec`; r1: M-2 below |
| AC-13 | `header.nav-row.spec` (same labels/links/`aria-current`, middle order); 4 header specs changed with reason (design §9) |
| AC-14 | header compare 288/288 identical; default DOM identical (4 header configs) |
| AC-15–17 | `hero.surface-ring.spec` (rules, weights, reach per surface, §5 values floored); `m-hero.log`: band = ink + 3 px white, warning = white + 3 px #111827, media/card/surface = #111827 + 3 px white, inverse unchanged, 360/1280 L/D |
| AC-18 | hero + button + button-link compare 312/312 identical; `button.hero-ring.spec` unchanged except comments |
| AC-19 | `m-hero-fc.log` forced colours: `Highlight`, `box-shadow: none`; compat row “hero … [hero-surface]” ok |
| AC-20 | grep of 5.21/13.18/14.68/7.56/8.87 in button/hero code, stories, 3.58.1 entry: none (7.56 elsewhere in CHANGELOG is other colours; `hero.contrast.spec` 13.18 is a correct pastel value) |
| AC-21 | `webkit-check --check=focus`: WebKit 27.2 (2370) 54/54 pass, Chromium 54/54: modal return-focus 20, modal initial-focus 12, confirm return-focus 10, confirm initial-focus-cancel-de 12 (click 1280, tap 360, × / Escape / backdrop / every footer button; initial = „Abbrechen“) |
| AC-22 | script header documents use and prerequisites; exit 1 on fail, 2 on missing browser; `test:tools` 23/23; `package.json` unchanged |
| O-1 | `transition-lists.spec` 29 tests; (a) 98 changed lines, 0 without `transition`; (b) 12/12 compiled files identical without `transition*`; at rest 60/60 identical; late CSS (`o1-after.log`): only list longhands (e.g. input-container 14 → 6), 0 radius/width/margin/padding/font/outline |
|---|---|
| M-1 / AC-5 | `m-gutter.log`: `row-gutter` link text x = © x = logo x: 20/20 at 360 and 768, 40/40 at 769 and 1280; `row` 16 at 320/360/768, 24 at 769/1280; heights 147 / 77, 320 px 3 + 1, scrollWidth = width; new spec pin |
| M-2 / AC-12 | `m-tab.log`: `context-below`, `context-badge`, `tab-order-on-two-rows` at 360/640/641/1280: 0 out of order, 0 hidden stops (360: row copy at 4/56, as the prototype); header compare 288/288 identical (one 68-px AA noise shot, rerun identical); `focusContext` row-copy spec |
| O-2 | `hero.band-ink.spec` (rules, `N`, reach, §5 grid: 4.58 / 6.21 / 10.57, glass 6.41 / 12.55, hover 17.73 / 14.67, pressed 7.85 / 6.71 / 3.94 / 4.47, field 4.38 / 3.48 / 4.62 / 4.17); `m-o2.log` L and D, 360/1280: aurora outline 8.17, ghost/link/label/helper/error/counter 6.21, field 5.94, pressed 7.85; light band 13.30 / 12.03; hover (`m-o2-hover.log`) outline 17.73 / 14.67, ghost 8.17 / 13.30, link 6.21 / 12.03 underlined; surfaces unchanged |
| O-2 unchanged | `cmp-o2g` 64/64 and `focus-ring-on-surfaces` 6/6 identical to `baseline-o2`; hero + button + button-link 312/312, footer 80/80 identical to `baseline`; changed as designed: `focus-ring-on-every-variant`, `settled-on-load` (12 shots) |
| N-1 | story text |
| AC-23 | spec (details/summary, no ARIA state, no event binding); compat row; `wk-details.log`: 12/12 WebKit, 12/12 Chromium with JS off |
| AC-24 | spec h1–h6 + summary text; axe 0 in jsdom and in 48 shots (`new.log`, 7 stories + `text-on-the-band`, 360/1024/1280 L/D) |
| AC-25 | spec `open=""` / none; compat row (second item `open`, bare or `=""`: release fix below) |
| AC-26 | `m-disc.log`: chevron `matrix(-1, 0, 0, -1, 0, 0)` open, `none` closed; transition only under `no-preference` (spec); `wk-load.log` 0 transitions WebKit 27.2 + Chromium 156 on `open`, `faq-group`, `text-on-the-band` (24/24) |
| AC-27 | `m-disc.log`: summary height sm 45.5, md 50.5, lg 61.5, width = item inner width, `display: block`; focus ring 2 px solid #208497 / #84c7d4, offset −2 (plain 0, radius 10); forced colours shots `fc/` |
| AC-28 | `faq-group` 360/1024/1280: dividers 0,1,1,1,1,1 px, radius 18; click on item 1 → items 1 and 2 open |
| AC-29 | scrollWidth = width in all 42 measures, no heading/body overflow; contrast spec (§5): 17.73 / 7.55 / 4.36 light, 15.85 / 11.15 / 9.12 dark, hover 16.11 / 6.86 / 3.96 |
| AC-30 | accordion folder untouched; manifest lists both with `@default`s; README rows; changelog draft |
| r3 O2a rules | `hero.band-ink.spec` 22: rules 8–12 + FC text, `N` on each, weights above each component rule incl. checked + error (0,5,1 > 0,5,0) and box ring (0,6,0 > 0,5,0), disabled + checked exempt; reach band vs card for all six components |
| r3 O2a story | `tmp/082/r3/m-o2a.log` (`fields-on-the-band`, 360/1280 L/D, same in both themes): texts and `*` (incl. checkbox `::after`) 6.21 aurora / 12.03 pastel; textarea fill 6.21, select fill 5.94 on aurora; border 3.96 on pastel; checked border 6.21 / 12.03, fill `#1a6a79`; rings ink 2 px offset 2 (6.21 / 12.03), card ring primary-500 (page); checked + error (click) border ink 6.21 / 12.03; card label/box page palette; `scrollWidth` = width; axe 0 in 4 (`new.log`); `m-o2a-fc.log`: band rings `Highlight` |
| r3 unchanged | `cmp-o2a` 64/64 identical to `baseline-o2a`; `cmp-o2g` 64/64 + `cmp-surf` 6/6 identical to `baseline-o2`; `text-on-the-band` 6/6 identical to `r2/cmp-o2n` (same settings: viewport, 800 ms); disclosure 40/42 vs `r2/new`, the 2 different = `long-german-words` 360 (N-2, hyphenated „Haushaltsbuchkatego-rienverwaltungseinstellungen“) |
| r4 N-3 | `tmp/082/r4/m-{before,after}.log` (text tops by Range): helper − counter 2 → 0 px (hero 360), 6 → 0 (hero 1280), 5 → 0 on the page (helper injected in *With Character Count* / *Feedback Form*); footer 22.39 / 28.8 / 24 → 19.19 / 19.19 / 18; helper alone 157 = 157, font 16 px unchanged. New story `r4/new.log`: Δ 0 in 4 fields × 360/1280 L/D, wrapped helper 2 × 18 px, axe 0 in 4 |
| r4 N-3 unchanged | `r4/cmp` vs fresh `r4/baseline` (24 stories: 20 textarea, `fields-on-the-band`, 3 input stories with textareas; 360/1280 L/D): 88/96 identical; the 8 = `fields-on-the-band` and `focus-on-open` (its dialog field has helper + counter: Δ 0, dialog 6 px shorter, `m-focus.log`) |
| r4 T-1 | `text-on-the-band --full` (360/1024/1280 L/D) 5 runs: 30/30 identical to `story-shots/082/r2/new` and to each other (`r4/full{1..5}.log`; before: 1024/1280 differed between runs, review r3 obs. 6) |
| r5 O9 (§9 O9) | `tmp/082/r5/all.jsonl` (`measure/m.mjs`, Range text tops; 27 stories × 360/1280 L/D): every textarea message text 1 px below its footer top (lc-input 1); counter-less footers 18, host 153 (*Feedback Form*, *Filled States* 151; *Error Without Alert Role* 177) = design 153 / 151; with counter 18, text and counter both 1 px; hero (`fields-on-the-band`, with counter) 19.19 / text 2 px / host 155.58 as r4; message column 12 px everywhere, footer class `lc-textarea-footer` only |
| r5 unchanged | `r5/hashcmp.log` vs the r4 build (`r4/cmp`, `r4/new`): 68/100 identical, the 32 = exactly the 8 stories with a counter-less message (textarea *With Helper Text*, *With Error*, *Error Without Alert Role*, *Feedback Form*, *Filled States*, *Helper and Counter (DE)*; input *Error State on Hover*, *Error Summary*); every with-counter story (*With Character Count*, *Focus on Open*, `fields-on-the-band` …) identical. Vs `r4/baseline` (`cmp{1,2,3}.log`): 60/96 identical, the 36 = r4's 8 (`fields-on-the-band`, *Focus on Open*) + 28 counter-less shots (*Helper and Counter (DE)* and input *With Error* / *With Helper* have no baseline). axe 0 in 106 of 108 shots, *Helper and Counter (DE)* 0; *Feedback Form* dark: `color-contrast` on the story's own `<p style="color: #666">` (observation 10) |

| r6 N-4 | `tmp/082/r6/m-{before,after}` (`measure/m.mjs`: label → field, field → footer, text tops, host; `sum.mjs`). Field → footer before / after: textarea 8 → 4 everywhere (page with helper, error, counter, helper + counter; hero `fields-on-the-band` 360/1280); `lc-input` 4 = 4 (page with helper, error, counter; hero `text-on-the-band` with and without counter). Label → field 8 = 8 in both. Text 1 px below the footer top (hero 2) and footer heights unchanged (18, 36 wrapped, 19.19 hero). Host −4: 153 → 149, 151 → 147, 171 → 167, 177 → 173, hero 155.58 → 151.58; without a footer 127 etc. unchanged |
| r6 unchanged | `r6/cmp{1,2,3}` vs the r5 shots (`r6/base` = `r5/cmp*` + `text-on-the-band` light from `r6/before`), 360/1280 L/D, measure + axe: 66/110 identical + 2 without baseline (`text-on-the-band` dark), the 44 different = exactly the 11 stories with a textarea footer (textarea *With Helper Text*, *With Error*, *With Character Count*, *Error Without Alert Role*, *Feedback Form*, *Filled States*, *Focus on Open*, *Helper and Counter (DE)*; input *Error State on Hover*, *Error Summary*; `fields-on-the-band`); every textarea story without a footer and every input-only story identical |
| r7 obs. 11 contrast | `r7/contrast.log`, on the page background light / dark: `#666` 5.74 / **3.28** → secondary 7.56 / 12.17; `#555` 7.46 / **2.53** → 7.56 / 12.17; `#999` **2.85** / 6.61 → tertiary 5.84 / 7.31; `#111` 18.88 / **1.00** → primary 17.74 / 17.29 |
| r7 obs. 11 axe | 36 stories × 360/1280 × light/dark = 144 shots (`r7/shots1–3` first build; `shots4` the 10 stories with fill/label fixes, `shots5` *Two-Factor*; newest per shot in `r7/final.json`): **136 / 144 axe 0**. Before the follow-through the first build had 34 violating shots: 26 story-caused (raw fills, unlabelled switches, link, icon), all now 0; the 8 left = observation 13 (kit code) |
| r6 obs. 10 | axe 0 in all 112 shots, *Feedback Form* dark 360/1280 included (was `color-contrast` on the intro); shot `r6/cmp1/form-textarea--feedback-form--360-dark.png` |
| r8 O13 (§9) | `story-shots/082/r8/o13` vs `baseline-o13` (21 stories, 360/1280 L/D, measure `tmp/082/r8/measure/m.mjs`): **68/84 identical**; the 16 = *Online Status*, *Busy Status*, *Status Variants*, *Team List*, each pixel cluster ≤ the dot (1 or 4 clusters, ≤ 14 × 14 px, `r8/clusters.mjs`). Name lines: status avatars `img` / „<name>, <word>“, dot `null/true`; every other line = baseline (`o13-{base,new}.jsonl`). axe 0 in 84 (baseline: `aria-prohibited-attr` in those 16). *Status Labels (DE)*: „Jonas Weber, abwesend“, „Aylin Demir, beschäftigt“, axe 0 |
| r8 X-1 pins | `avatar.status-dot.spec` 18/18; contrast block: light 5.29 / 6.02 / 8.39 / 5.83 on the ring and the page (online / away / busy / offline), dark 8.40 / 7.65 / 8.68 / 6.70 on the ring, 9.16 / 8.34 / 9.47 / 7.31 on the page = design §5 |
| r8 X-1 stories | `r8/x1` (5 stories, 360/1280 L/D, axe 0 in 20): widths xs–xl 8/10/12/14/18, right/bottom 0, box `visible`; inks L `#5f7150` / `#855a22` / `#9d0e0e` / `#5c6672`, D `#a9bb93` / `#e1a040` / `#f7a1a1` / `#93a4ad`; ring `rgb(255,255,255)` L / `rgb(16,28,38)` D (= `--color-surface`). `r8/fc` status-sizes 360 L/D forced colours: four white shapes on black, axe 0 |
| r8 X-1 changed | `r8/x1cmp` vs `baseline-x1` (6 stories, 360/1024/1280 L/D): 36/36 differ, each only at its dots (clusters = number of status avatars, ≤ dot size; `x1-clusters.log`) |
| r8 N-5 | grep of the §3 N-5 hexes on border declarations in `*.stories.ts`: 76 → **0**; `r8/n5` *In Card Layout* and *In Table Context* 1280 D: 1 px lines in the border tone, axe 0 |
| r9 deviation 16 | `story-shots/082/r9/table` *Enterprise Users* 360/1280 L/D: trend ink L `rgb(95,113,80)` / `rgb(107,9,9)`, D `rgb(169,187,147)` / `rgb(247,161,161)`, **axe 0 in 4** (was `color-contrast` in the 3 dark shots); `r9/modal` *Destructive Confirmation* opened, heading L `rgb(107,9,9)` / D `rgb(247,161,161)`, axe 0 in 4. Grep of the stories for raw status reds/greens on text: 0 left |
| r10 N-6 | the 4 new tests; the existing label tests (German, partial) pass unchanged, so valid labels render as before |

## Gates

**Release fix (after CI on `a399dd4` failed, 2026-12-09).** The compat disclosure row demanded `open=""`; Angular 21.0 (21.0.9), 21 (21.2.27) and 22.0 (22.0.8) prerender a bare `open`, only 22 (22.3.2) writes `open=""` (checked in each app's `dist/compat/browser/index.html`). The row now accepts both, `/\sopen(?:="")?(?=[\s>])/`, and the closed first item is checked with the same pattern. Only `tools/compat/check-angular-majors.mjs` changed; `git diff --quiet a399dd4 -- libs` holds. Logs in `tmp/082/compat-fix/`.

| Gate (release fix) | Result |
|---|---|
| compat, full matrix (dist of `a399dd4`) | **PASS on 21.0, 21, 22.0, 22**: 166 / 166 / 166 / 167 checks (22 adds the CSP entry), 0 missing; disclosure row ok on all four |
| test:tools | 23 passed, 0 failed |
| test, lint, build, build-storybook | not rerun: `libs/` unchanged since `a399dd4` (r10 results hold) |

Round 10 ran on the libs/tools tree of `aa50ae5` (`git diff --quiet aa50ae5 -- libs tools`); logs in `tmp/082/r10/`. **Final gate tree of 3.59.0 for the release-manager.** `git diff ad4f8df aa50ae5 -- libs tools` = the 2 r9 story files + 4 r10 files (2 components, 2 specs); no template, style or `EXPECT_IN_HTML` row changed, so the r8 Storybook, shots and compat 22 results hold.

| Gate (r10) | Result |
|---|---|
| test | **440 suites, 8282 passed, 8 skipped** (`--maxWorkers=4`; `checkbox.readonly` lost to the known worker SIGSEGV, 17/17 alone, counted in) |
| lint | 0 errors, 159 warnings (baseline 159) |
| build | ok, 132 `Built` lines (131 entry points) |
| test:tools, build-storybook, compat 22 | not rerun: `tools/` unchanged, no markup change; r8 results hold |

Round 9 (stories only) ran on the libs/tools tree of `a05ffb6` (`git diff --quiet a05ffb6 -- libs tools`); logs in `tmp/082/r9/`. **For the release-manager:** the r8 rows below stay valid for this tree: `git diff ad4f8df a05ffb6 -- libs tools` is exactly the 2 story files, and no spec, tool or `EXPECT_IN_HTML` row reads them (grep of `*.spec.ts`), so test, build, test:tools and compat 22 need no rerun.

| Gate (r9) | Result |
|---|---|
| lint | 0 errors, 159 warnings (baseline 159) |
| build-storybook + shots | ok; `r9/{table,modal}` 8 shots, axe 0 in 8 |
| test, build, test:tools, compat 22 | not rerun (above); r8 results hold |

Round 8 ran on the libs/tools tree of `ad4f8df` (`git diff --quiet ad4f8df -- libs tools`); logs in `tmp/082/r8/`. **Full gate set of 3.59.0** (the release-manager need not rerun any row while that diff holds).

| Gate (r8) | Result |
|---|---|
| test | **440 suites, 8278 passed, 8 skipped** (`--maxWorkers=4`, no crash; r7 439 / 8247: + status-dot 18, avatar 10, contrast 3) |
| lint | 0 errors, 159 warnings (baseline 159) |
| build | ok, 132 `Built` lines (131 entry points) |
| test:tools | 23/23 |
| build-storybook + shots | ok; `r8/{o13,x1,x1cmp,fc,n5}` (144 shots), axe 0 except observation 16 (3 shots, pre-existing story code) |
| compat 22 | PASS, 167 checks, 0 missing (`tmp/082/r8/compat.log`; no row reads the avatar) |

Round 7 (stories only) ran on the libs/tools tree of `d38388c` (`git diff --quiet d38388c -- libs tools`); logs in `tmp/082/r7/`.

| Gate (r7) | Result |
|---|---|
| lint | 0 errors, 159 warnings (baseline 159) |
| build-storybook + shots | ok (3 builds, last after the link fix); 144 shots with axe, 136 clean (above) |
| test, build, test:tools, compat 22 | not rerun: no spec, tool or `EXPECT_IN_HTML` row reads a story file (`grep` of `*.spec.ts`); `src` outside `*.stories.ts` unchanged since r6 |

Round 6 ran on the libs/tools tree of `b24e9b9` (`git diff --quiet b24e9b9 -- libs tools`); logs in `tmp/082/r6/`.

| Gate (r6) | Result |
|---|---|
| test | 439 suites, 8247 passed, 8 skipped (`--maxWorkers=4`, no crash; textarea 8 suites / 97; `footer-align` 6 → 11) |
| lint | 0 errors, 159 warnings (baseline 159) |
| build | ok, 132 `Built` lines as r5 |
| build-storybook + shots | ok; `tmp/082/r6/cmp{1,2,3}` (112 shots, measure + axe + compare; job 2 wrote all 32 shots and lines, then crashed removing its temp profile, `ENOTEMPTY`: summary counted from its lines) |
| test:tools, compat 22 | not rerun: `tools/` unchanged; no `EXPECT_IN_HTML` row reads the textarea footer |

Round 5 ran on the libs/tools tree of `23c19e3` (`git diff --quiet 23c19e3 -- libs tools`); logs in `tmp/082/r5/`.

| Gate (r5) | Result |
|---|---|
| test | 439 suites, 8242 passed, 8 skipped (`--maxWorkers=4`, no crash; textarea 8 suites / 92; `footer-align` 6 → 6) |
| lint | 0 errors, 159 warnings (baseline 159) |
| build | ok, 132 `Built` lines as r4 |
| build-storybook + shots | ok (rebuilt after the story text); `tmp/082/r5/cmp{1,2,3}` (108 shots, measure + axe + compare) |
| test:tools, compat 22 | not rerun: `tools/` unchanged; no `EXPECT_IN_HTML` row reads the textarea footer |

Round 4 ran on the libs/tools tree of `360aa80` (`git diff --quiet 360aa80 -- libs tools`); logs in `tmp/082/r4/`.

| Gate (r4) | Result |
|---|---|
| test | 439 suites, 8242 passed, 8 skipped (`--maxWorkers=4`, no crash; textarea 8 suites / 92) |
| lint | 0 errors (`--quiet`); textarea folder 0 warnings |
| build | 131 entry points |
| test:tools | 23/23 (`tools/` changed) |
| build-storybook + shots | ok; `tmp/082/r4/{baseline,cmp,new,full1..5,m-*}` |
| compat 22 | PASS, 0 missing rows (footer class renders on the server; no row reads it) |

Round 3 ran on the libs/tools tree of `daf034d` (`git diff --quiet daf034d -- libs tools`); round 2 rows below on `cc36d3f`.

| Gate (r3) | Result |
|---|---|
| test | 438 suites, 8236 passed, 8 skipped (`--maxWorkers=4`, `tmp/082/r3/test.log`) |
| lint | 0 errors, 159 warnings (baseline 159) |
| build | 131 entry points |
| build-storybook + shots | ok; `tmp/story-shots/082/r3/{new,new-full,cmp-o2a,cmp-o2g,cmp-surf,cmp-new,cmp-full*}` |
| compat 22 | PASS, 0 missing rows (`tmp/082/r3/compat.log`) |
| test:tools | not rerun (`tools/` unchanged) |

| Gate | Result |
|---|---|
| test | 438 suites, 8228 passed, 8 skipped (`--maxWorkers=4`, no crash) |
| lint | 0 errors, 159 warnings (baseline 159) |
| build | 131 entry points built (130 subpaths + primary, + `disclosure`) |
| test:tools | 23/23 |
| build-storybook | ok, rebuilt after the last spec edit |
| shots | `tmp/story-shots/082/r2/{new,row,fc,cmp,cmp-o2,cmp-o2n}` (axe 0 in 72 shots) |
| compat 22 | PASS, 167 checks (166 + disclosure row; 052 context row extended), `tmp/082/r1/compat.log` |
| webkit details | `--check=details` on the prerendered compat home, JS off: WebKit 27.2 12/12, Chromium 156 12/12 (2 items × click/Enter/Space × 360/1280), `wk-details.log` |

## Deviations from the design

Round 1 (review decisions): 1 theme-class paragraph accepted; 2 AC-5 ≤ 768 px fixed by M-1; 3 context-below order fixed by M-2. Round 2 (review r2: all three accepted):

1. **O-2 rule 6, required `*`:** `:host ::ng-deep lc-input .input-label N .required-indicator` (0,4,1) instead of (0,4,0): the input's own `.input-label .required-indicator` is also (0,4,0) and its sheet is inserted after the hero's, so the tie went to the input. Same look as designed (white `*` in the shots).
2. **`--check=details`:** the summary is focused with `focus()` and then proven tabbable (Shift+Tab, Tab returns to it) before Enter/Space, instead of a Tab walk from the page start (the compat home page has hundreds of stops).
3. Note, no change: under the global reduced-motion rule a summary (no own `transition-property`) animates its focus outline for one 0.01 ms frame; a measure read right after Tab sees `3px currentColor`. Not visible; measures wait 150 ms.

Round 3 (designer to confirm):

4. **O2a rule 10 at (0,5,1)** instead of (0,5,0): `lc-checkbox` / `lc-radio` inside the `:is()`. The components' `.checkbox-label.checkbox-error .checkbox-box` and `.radio-label.radio-error .radio-circle` are (0,5,0) with `[_ngcontent]` and their sheet can follow the hero's, so a checked box with an error would keep its red border (1.02). Same look as designed; measured ink after checking the error box.
5. Story: `lc-select` gets `placeholder="Thema wählen"` (the default „Select an option“ in a German story).
6. Observation, not O2a: `text-on-the-band` with `--full` differs between runs of one build at 1024/1280 (the inline link sometimes captures at 14 px; computed 18 px = the paragraph in every load); viewport shots are stable and identical to round 2.

Round 4 (designer to confirm):

7. **Story `HelperAndCounterDe`** (*Helper and Counter (DE)*), not in design.md: no kit story showed a helper beside the counter outside a hero, and the owner asked for that check. Existing stories unchanged.
8. **N-3 values:** the review's 4 / 8 px compared the helper's inline box with the counter's block box; the text tops (Range rects) were 2 / 6 px apart in the hero and 5 px on the page. Comments, story text and changelog use the text tops.
9. Observation 9 (helper or error without a counter on the inherited strut): built in round 5 (owner 2026-12-08 21:22, design §3 O9).

Round 5: none from the design. 10. Observation, not changed (story code, not kit; outside O9): *Form/Textarea › Feedback Form* has an intro `<p style="font-size: 13px; color: #666">`; axe `color-contrast` in the dark theme at 360 and 1280 (pre-existing, the paragraph is unchanged since before 082; r4 shots ran without axe). Built in round 6 (owner 2026-12-08 22:45).

Round 6: none from the design (N-4 has no design.md section; built as review r4 N-4 states: 4 px, `--lc-density-gap-xs`). 11. Observation, not changed (story code, outside the request): 74 more inline `#666` in other stories (e.g. `pagination`, `section`); not measured with axe. Built in round 7 (owner 2026-12-09 00:14).

Round 7 (designer to confirm):

12. **Beyond `#666`** (owner: "only if clearly the same case"): 14 other raw grey text colours (`#555`, `#999`, `#111`, table in Files) and, to make the recoloured stories pass axe in dark, the raw fills, switch names, icon and link listed there. All story code, existing tokens and inputs. Left as is (decoration, no text contrast, axe 0): 58 raw grey borders (`#eee` 32, `#ddd` 14, `#ccc` 7, `#e2e2e2` 3, `#f0f0f0` 2), 1 `#fafafa` fill, 13 named `white`/`black` fills or colours.
13. Observation, not changed (kit code; this round is stories only): `lc-avatar` puts `aria-label` on the status `<span>` without a role (`avatar.component.html:36`), axe `aria-prohibited-attr` in *Status Variants* and *Team List* (8 shots; untouched since 071). The status is likely not announced: a WCAG 4.1.2 candidate for the queue.

Round 8 (designer to confirm):

14. **`StatusSizes` member row** also sets `--lc-avatar-color: var(--color-on-member)` beside the designed `--lc-avatar-bg: var(--color-member-3)`: the neutral initials ink (`--color-text-secondary`) on violet fails 4.5:1 (axe). The look is that of `color="member-3"`.
15. Measures, no change: the offline dot's `backgroundColor` is `rgba(0,0,0,0)` (its ink is in the gradient, row 7), so build.md reads the ink from `--_lc-avatar-dot`; `sm`'s 1.5 px ring computes to 1 px in Chromium at 1× (as in 3.58.1).
16. Fixed in round 9 (owner 2026-12-09), was an observation: table *Enterprise Users* dark, axe `color-contrast` on the trend column (`trendColor`: raw `#047857` / `#b91c1c` on the dark surface), 360/1024/1280; the avatar cells pass. Same case as observation 11.

## Changelog draft

A legal footer in one row, a FAQ disclosure without JavaScript, readable text and focus rings on `lc-hero` bands, a header tab order that follows its rows, avatars that announce and show their status, and property lists instead of `transition: all`. Gap IDs: life-os kit-gap-footer-row, G-OP28, life-os UX review 2026-12-08 (header), 080-s1…s3, 054-n2, 080-n1, review 082 O-2, O2a, N-2, N-3, N-4, N-5, N-6, X-1, observations 9 and 13, T-1. No API breaks.

### Added
- **`lc-footer layout="row"`** (`FooterLayout`; life-os kit-gap-footer-row, one-pager footer): the links of all sections in one wrapping row, without titles, inside the labelled `<nav>`; the copyright at the end of the row from 768 px, below the links on narrower screens. Four German links: 77 px high from 768 to 1600 px, at 360 px three links + LinkedIn + copyright (147 px); 44 px targets, `rel`, `current` and the external hint as in the columns; inline padding is the header's gutter (`--lc-density-padding-md` up to 768 px, `--lc-density-padding-lg` from 769 px), so the first link and the copyright start at the logo's x at every width (16 / 24 px; with the hooks at 20 / 40 px: 20 at 360 and 768, 40 at 769 and 1280). CSS only, so prerendered HTML is final; no sideways scroll at 320 / 360 px and 200 % text. `compact` doesn't apply to the row.
- **`lc-disclosure` and `lc-disclosure-group`** (`@lifecorner/angular-ui-kit/disclosure`; life-os G-OP28, website FAQ): a question and its answer on a native `<details>` / `<summary>` that open and close without JavaScript, also in prerendered HTML (click, Enter and Space in WebKit 27.2 and Chromium 156 with JavaScript off). Inputs `summary` (required), `headingLevel` (`3`: the question is an `h1`–`h6` inside the summary, its accessible name), `open` (`false`, renders `<details open>`), `variant` (`'outlined'` | `'plain'`), `size` (`'sm'` | `'md'` | `'lg'`); the group (`variant`) draws one card with 1 px dividers, items stay independent. The look of `lc-accordion`: summary 45.5 / 50.5 / 61.5 px high (≥ 44), question 17.73:1 light / 15.85 dark, answer and chevron 7.55 / 11.15, focus ring 4.36 / 9.12, forced colours `Highlight`; the chevron turns in CSS, no transition on load or with reduced motion; long German words wrap at 360 px and hyphenate with `lang` (question and answer). Hook `--lc-disclosure-border`. `lc-accordion` is unchanged.
- **`[hero-surface]`** on an element in `lc-hero` that paints its own surface: its buttons get the surface ring (below).
- `tools/agents/webkit-check.mjs` (repository only): focus and load checks in WebKit and Chromium.
- `tools/agents/story-shots.mjs --full` (repository only, review 082 T-1): the viewport grows to the content height before a plain capture; full-page shots are identical between runs (30 of 30), `captureBeyondViewport` sometimes painted text at a stale size.

### Fixed
- **Focus rings in `lc-hero`** (080-s1…s3, WCAG 2.4.7 / 1.4.11): on the band (body, `[hero-footer]`) every non-inverse variant now gets the 3.58.1 band ring (band ink over a 3 px white gap: white ≥ 4.58:1 on the dark bands, neutral-800 ≥ 10.57 on the pastels, gap ≥ 4.61 on the fills); `warning` a white outline over #111827 (7.85 on the fill); in `[hero-media]`, `lc-card`, `lc-next-step-card` and `[hero-surface]` a two-tone ring #111827 over white (17.73 on a white card, white ≥ 15 on the dark card, ≥ 4.58 on the band). Before: 1.05–2.03:1, and 1:1 for a primary button on a white card. Forced colours: `Highlight`.
- **`lc-header` tab order with `navItems` below 1024 px** (life-os UX review, WCAG 2.4.3): logo, end slot, then the nav row, as shown (was logo, nav, end). The nav is rendered twice and CSS shows one per width; the hidden copy is out of the tab order and the accessibility tree. From 1024 px unchanged; `[slot=middle]` stays on row 1 before the end group below 1024 px.

- **Text and fields on `lc-hero` bands** (review 082 O-2 and O2a, WCAG 1.4.3 / 1.4.11): outline, ghost and link buttons and the label, helper, error and counter of `lc-input` take the band's ink (white on the dark bands, neutral-800 on `variant="light"`), in both themes: on aurora outline 8.17:1 (on the band's glass), ghost, link and texts 6.21, at least 4.58 on the dark bands and 12.03 on the pastels; hover: outline as an inverted pill (17.73 / 14.67), ghost on the glass, link underlined; pressed outline and ghost take the light pressed look (7.85); an `lc-input` on a band takes the light field (fill at least 4.38 on the dark bands, border at least 3.48 on the pastels). Before: 1.00–2.85:1. `lc-textarea`, `lc-select`, `lc-checkbox`, `lc-radio`, `lc-checkbox-group` and `lc-radio-group` too: labels, legends, help, errors, the counter and the required `*` in the ink (6.21 on aurora, at least 4.58 on the dark bands, 12.03 on the pastels), the fields and boxes in the light palette (white fill 6.21 on aurora, `lc-select` 5.94; border 3.96 on the pastel band), a checked box or radio with an ink border, also with an error, and its focus ring in the ink (6.21 / 12.03; forced colours `Highlight`). Before: 1.00–1.08:1 on the dark bands in the light theme, up to 4.22 in the dark theme. Inside `[hero-media]`, `[hero-surface]`, `lc-card` and `lc-next-step-card` nothing changes; `--lc-button-*` hooks still win. The `lc-select` panel and other controls (`lc-switch`, `lc-datepicker`, `lc-combobox`, `lc-number-input`, `lc-search-input` …) keep the page palette: give them a surface on a band.
- **`lc-textarea` helper text and error** (review 082 N-3, N-4 and observation 9, pre-existing): the text now sits 1 px below the footer top in every `lc-textarea`, as in `lc-input`. Beside the character counter it starts on the counter's top (it sat 5 px lower on a 16 px page and 2 / 6 px lower inside an `lc-hero` at 360 / 1280 px); without a counter it sat 6 px below the footer top. The footer row is as high as the counter's line, 18 px on the page and 19.19 in a hero (was 24, 22.39 and 28.8), so a textarea with a helper or error is 6 px shorter on a 16 px page (up to 9.6 px in a hero). The footer (helper, error, counter) now sits 4 px below the field, as in `lc-input` (was 8); the label keeps its 8 px. Colours, ids, `role="alert"` and `aria-describedby` are unchanged; no new class.
- **`lc-header contextPlacement="below"` focus order up to 640 px** (pre-existing since 3.33, WCAG 2.4.3): title, account menu, then the context row, as shown (was title, context, account menu). The context button is rendered twice and CSS shows one; `focusContext()` focuses the visible one. From 641 px unchanged.
- **`lc-avatar` status in the accessible name** (review 082 observation 13, WCAG 1.3.1 / 4.1.2): an avatar with a `status` is now named „David Park, online“. The dot carried its own label inside the `role="img"` box, so the status was never announced (axe `aria-prohibited-attr`); the dot is now `aria-hidden`. New input `statusLabels` (`Partial<AvatarStatusLabels>`, default `{}` over `DEFAULT_AVATAR_STATUS_LABELS`: online, offline, away, busy); German `{ online: 'online', offline: 'offline', away: 'abwesend', busy: 'beschäftigt' }`. With `decorative` the avatar stays hidden: put the status into the control's own name. `ariaLabel()` still returns the name alone. A word left out of `statusLabels` or given as `undefined`, `''` or only spaces keeps the English default; the same now holds for `lc-state-strip` `stateLabels` (review 082 N-6; before, „…, undefined“ or „…, “ was announced).
- **`lc-avatar` status dot** (review 082 X-1, WCAG 1.4.1 / 1.4.11): the dot now shows whole (the disc clipped it, at lg to a 4.5 px sliver), is a little larger (xs–xl 8 / 10 / 12 / 14 / 18 px, was 6 / 8 / 10 / 12 / 16) and has a shape per status: online solid, away crescent, busy a bar, offline hollow, also in forced colours. Against its ring (`--color-surface`): light online 5.29:1 (was 2.72), away 6.02 (was 2.25), busy 8.39, offline 5.83; dark 8.40 / 7.65 / 8.68 / 6.70.

### Changed
- **No `transition: all` in the kit** (27 rules: input, textarea, password, verification code, select, datepicker, date-range picker, checkbox, radio, gallery filters, stepper, notification-center filters): colours, borders, shadows (and the check mark / panel fade and slide) keep their durations; focus outlines, size switches, font weight and `autoResize` height are now instant, as on `.btn` since 3.11.2. CSS that arrives late can no longer animate sizes and spacing.
- Docs: *Sizes & Animation › Transitions on load*: 0 transitions on load measured in WebKit and Chromium (story and life-os prerendered page); a dev server with component-style HMR or a theme class set after the first render causes them.
- Docs: 76 story borders in raw greys (`#eee`, `#ddd`, `#ccc` …) use `--color-border` (review 082 N-5), so the dark previews show no near-white lines.

### Compatibility
- No API break: one optional input, one optional attribute, CSS. Default footer, header without nav and every hero/button at rest render as in 3.58.1 (680 of 680 compared shots identical, 60 of 60 for the O-1 components; after the follow-ups 288 header, 80 footer, 312 hero/button, 70 band and 64 field shots identical again). DOM change: a header with `navItems` now holds two `<nav>` elements (one hidden by CSS); tests that query `nav.lc-header__nav` should take the visible one (`--inline` from 1024 px, `--row` below). With `contextPlacement="below"` there are two `.lc-header__context-info` buttons (the row copy `--row` shows up to 640 px). Layout change: every `lc-textarea` with a footer is 4 px shorter (field → footer 8 → 4 px), and one with a helper text or an error 6 px more on a 16 px page, 10 px in all (md, 3 rows: 153 → 149 with a counter, 159 → 149 with a helper; Fixed, above); a textarea without helper, error or counter is unchanged. Check visual baselines of forms that use one.
- `lc-avatar` with a `status` (review 082 O13, X-1): a visual change, no API break. The dot is larger, whole over the disc's edge (`.lc-avatar--with-status` no longer clips), darker in light for online and away, and shaped per status; the box's `aria-label` ends in ", <status word>" and the dot has `aria-hidden="true"` instead of an `aria-label`. Tests that read the name of a status avatar should expect the word. Avatars without a `status` render as in 3.58.1 (68 of 84 avatar, avatar-group, list and header shots identical; the 16 others are the status stories). Check visual baselines of screens with status avatars.
- WebKit (054-n2): focus return and initial focus of `lc-modal` / `lc-confirm-dialog` pass in WebKit 2370, click and tap.
