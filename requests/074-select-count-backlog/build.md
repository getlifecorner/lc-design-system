# Build 074: lc-select count label and all backlog rows

- **Branch:** `feat/3.53-select-count-backlog`
- **Commit:** one commit on the branch (amended), `feat(select,combobox,chat,modal,description-list,…): request 074 — …`

## Files changed

| File | Change |
|---|---|
| `select`, `combobox` | `selectedCountLabel`; `required`/`requiredIndicator` (two label branches, label byte-equal), `aria-required`, `.lc-combobox__required` |
| `number-input`, `stat-trend`, `menu` (scss/JSDoc) | label ink + `:has(> label)` top; **(r2, F-1)** `.lc-stat-trend__change:dir(rtl) { direction: ltr }` + `> .lc-stat-trend__icon { order: 1 }` (was `unicode-bidi: plaintext`); `position` JSDoc, `overflow-wrap: anywhere` |
| `sidenav/sidenav-rail-tip.ts` (new, internal), `sidenav.component.{ts,scss}` | top-layer rail tip (`popover="manual"`, created on first hover/keyboard focus, native host listeners in `afterNextRender`), `[data-lc-tip]` hides the `::after`; RTL anchors `margin: 0` |
| `header`, `chat` | `logoDecorative` (`logoAltText()`); `maxLength`, `characterCountLabel`, `sendDisabled`, `sendDisabledLabel`, `focusInput()`, one outer `@if` before send; **(r2, F-3)** `.lc-chat__streaming-badge` ink `--color-on-surface-selected`, `pulse-badge` animates the tint 15 % ↔ 6 % (was opacity 1 ↔ 0.6) |
| `modal`, `confirm-dialog` (+ service) | `initialFocus` (element/selector, `cdkFocusInitial` for the opening + node-injector `afterNextRender`); `ConfirmDialogInitialFocus`, `ConfirmOptions.initialFocus` |
| `description-list`, `money` | `values`/`DescriptionListValueLine`, `statusTone` (branches inside the first `@if`); `MoneyPrecision`, `precision` |
| `progress-bar/-ring`, themes, `colors.mdx` | `…FillColor` with `neutral`; `--color-neutral-graphic` |
| `table`, `card`, 3 charts | `TableHeadStyle`/`headStyle` (**r2, F-2:** + `text-wrap: balance`; story text „two or three balanced lines“); `--lc-card-subtitle-size`; `…LegendAlign`/`legendAlign` |
| 18 `*.stories.ts` | the stories of design §8 with argTypes (description + default); tooltip padding `72px 64px`; sidenav status „Letztes Ereignis“ |
| 16 new specs | `select.count-label` 6, `combobox.required` 7, `header.logo-decorative` 6, `chat.limit-send-focus` 18, `modal.initial-focus` 9, `confirm-dialog.initial-focus` 9, `description-list.lines-tone` 16, `money.precision` 10, `sidenav.rail-tip` 13, `number-input.label-074` 2, `menu.long-word` 2, `stat-trend.rtl-sign` 2, `progress-bar.neutral` 3, `table.head-style` 3, `card.subtitle-hook` 2, `line-chart.legend-align` 9 |
| `styles/theme-contrast.spec.ts` (+1 describe), `styles/theme-modes.spec.ts` | 3.53 pairings (**r2:** + the streaming badge at rest and at the trough, floored 7.56 / 8.48 L, 7.90 / 9.65 D); token counts 175 → 176, 256 → 257 (the new token; the only changed assertion of a released spec) |
| **r2** spec updates (074's own, unreleased) | `stat-trend.rtl-sign` pins the two `direction`/`order` rules, none of `unicode-bidi`/`row-reverse` (2 → 3 tests); `table.head-style` declaration list + `text-wrap: balance` (F-2) |

Not changed: READMEs (no new component), `tools/` (compat regexes hold), entry stubs.

## Acceptance criteria

Measures: module `tmp/074/measure/m.mjs`, logs `tmp/074/{new,new-dl,changed,shell,shell-400,sidenav-rtl,rgm}.log`.

| AC | Covered by (measured) |
|---|---|
| 1, 3 | `select.count-label` (default „2/3 selected“, label for 1, placeholder for 0/null, `{n}` anywhere, no-`{n}` text, not `aria-hidden`); manifest: temp test `tmp/074/zz-074.test.mjs.txt` reads all 17 new inputs with JSDoc and `@default` |
| 2 | *Multiple (DE)* L/D: 100 %: sw = cw (270 at 360, 1190 at 1280); 160 px „12 ausgewählt“ sw 103 > cw 102 → ellipsis, trigger 40 high |
| 4 | JSDoc sentence pinned (`menu.long-word`), in the manifest |
| 5 | 44 sidenav stories × 360/1024/1280 with `dir="rtl"` set in the measure: `scrollWidth` = viewport on all 132 shots (`sidenav-rtl{,-2}.log`; designer's p9: +1 before); LTR shots identical (compare); `sidenav.rail-tip` pins the rule |
| 6 | *Long Word Label* 360/1280: label sw = cw 254, 2 lines, word end 20.3 px inside the panel edge; 88/88 menu shots identical |
| 7 | after the play: „Letztes Ereignis: Stammdaten“ / „Last event: Master data“; `itemClicked` untouched; sidenav specs green |
| 8 | *Description*: pane top 126 − button bottom 118 = 8, `lc-tooltip--bottom` at 360 and 1280 |
| 9 | **r2:** *Header RTL* 360/1024/1280 L/D (`tmp/074/r2/shots.log`, module `tmp/074/r2/m.mjs`): sign 150.6 < digit 159.6, icon 203.8 (RTL start), pill 77.7 × 23, pill y 6, row 29, host 89; the same with the text in an explicit block wrapper (strict-engine model); LTR reference unchanged (row 31.4, host 91.4); `stat-trend.rtl-sign` (3) |
| 10 | *Labels in a Form (DE)*: label top − host top 0, field top − label top 27 for select, select, combobox, number input at 360/1280; label ink 17.74 L / 17.29 D; unlabelled *No Label* shots identical |
| 11 | `combobox.required` (default label byte-equal, `*` aria-hidden glued, `aria-required`, no native `required`, indicator off, no label, CSS = `.lc-select__required`); *Required (DE)*: `*` 4 px after the label, error-600 ink |
| 12 | stat-trend specs unchanged and green |
| 13 | **not run**: no WebKit driver here (see Gates); 054-n2 stays in `BACKLOG.md` |
| 14 | full Jest, lint, build, compat (Gates); compare 1464 baseline shots (Gates); default DOM proof `tmp/074/zz-074-default-dom.spec.ts.txt` (combobox, chat, header, every dl item kind, modal + confirm open, 3 chart legends: identical to main's templates apart from comment anchors) |
| 16 | `description-list.lines-tone`; *Total With Value Lines (DE)*: every line one line box (21 md, 18 sm), right edges equal per card, rules span the row (278 at 360, 250 at 1280), page = viewport; axe 0 |
| 17 | *Collapsed Rail (DE)* at 1024/1280/1440, vh 900 and vh 400: 11/11 tips (10 items + brand) `:popover-open`, gap 8, Δcentre 0, inside the viewport, height 28; keyboard focus opens them; nav at vh 400 sh 538 > ch 400 (scrolls); `sidenav.rail-tip` (13: rest DOM, hover, flip, Escape not consumed, focus-visible, brand, aria-expanded, expanded rail, no popover API, destroy, rules); sidenav/app-shell shots identical |
| 18 | `header.logo-decorative` (6, axe); story: alts „Finance Intelligence“ ×2 → „“ ×2 with the input |
| 19 | `chat.limit-send-focus` (maxlength, counter from 400, paste 600 → 500, live text changes twice in 0…500, describedby); *Character Limit (DE)*: „420 von 500 Zeichen“ 12/18, 8 px before send, 7.23 L / 9.26 D |
| 20 | spec (focus, inside lc-modal, disabled); *Focus From Outside*: `activeElement` = the textarea after the play (CDK trap active) |
| 21 | spec (editable, button disabled + reason, Enter/Shift+Enter, off sends nothing, `disabled` locks, axe); **r2:** *Send Disabled (DE)* axe 0 at 360/1024/1280 L/D; badge in the live animation (paused at 50 %): tint alpha 0.06, opacity 1, 8.48 L / 9.66 D; at rest 7.57 / 7.91 (`theme-contrast`, floored 7.56 / 7.90); *Streaming* keeps only S-1 (`scrollable-region-focusable`) |
| 22 | `modal.initial-focus` (selector, element, both callback orders, not found/invalid/unfocusable → ×, outside ignored, reset per opening, `returnFocusTo`), `confirm-dialog.initial-focus` (cancel at center and auto, confirm, confirm + requireText → ×, service option); stories: „Abbrechen“ focused at 360 (sheet) and 1280. Chromium only |
| 23 | `money.precision` (the §4 cases, half away from zero up to 9007199254740950, sign/currency, JPY, KWD, range, DOM without the input); *Whole Units (DE)* no overflow at 360 |
| 24 | spec (precedence, read text, link, suffix, clickable name, axe); *Status Tones (DE)*: dot Δcentre 0 (sm 0.5), glyph gap 8 in rows md, stacked md, rows sm; 600; 5.30/6.03/12.59/5.84/6.21 L, 8.40/7.65/8.69/6.71/10.81 D |
| 25 | `theme-contrast` 3.53 block (neutral 4.39/4.91 on the track, 4.62/5.56 on the grounds, floored minima); fills #6b7280 / #93a4ad in both *Colors* stories |
| 26 | `table.head-style`; **r2** *Sentence Head (DE)* 1024/1280 L/D: „Plan / in €“, „Ist / in €“, „Vorjahr / in €“, „Abweichung / vom / Budget in €“, „Veränderung / zum Vorjahr / in %“, „Prognose / Dez. in €“; column widths, head 71 and wrapper 958/958 · 974/974 = the designer's prototype; 360: page = vw, the wrapper scrolls as before; head ink 7.23 / 9.26; `sortable-head` byte pin unchanged |
| 27 | *Subtitle Size Hook*: 13 px / 12 px; 120/120 card shots identical |
| 28 | the three *Legend at the Start (DE)*: first item offset 0, line 2 offset 0 (360), LTR and RTL; 88/88 line, donut and stacked-bar shots identical |
| 15 | changelog draft below; backlog rows for the release commit: delete 072-n1…n5, 073-n1…n4; keep 054-n2 with „2026-12-06: still no WebKit driver in the agents' environment“ |

## Gates

**Round 2 (review r1 F-1…F-3, N-1):** every gate below ran on the libs/tools of commit `6925edce3dc862fbc06f52dea5c185f70214cbc7` (later agents skip a gate while `git diff --quiet 6925edc -- libs tools` holds; amended afterwards with build.md only). Logs in `tmp/074/r2/`. Round 1 ran on `863239f`.

| Gate | Result |
|---|---|
| `npx nx run angular-ui-kit:test` | 412 suites, 7740 passed, 8 skipped (`--maxWorkers=4`; r1 7738: + `stat-trend.rtl-sign` 1, `theme-contrast` 1) |
| `npx nx run angular-ui-kit:lint` | 0 errors (`--quiet`); the 4 TS files touched in r2: 0 problems (scoped run). r1: 42 warnings in the touched folders, all predating 074 |
| `npx nx run angular-ui-kit:build` | green, 127 entries; the three rules are in the fesm bundles |
| `npm run test:tools` | not rerun (`tools/` unchanged since r1: 22/22) |
| `npx nx run angular-ui-kit:build-storybook` | green (no `Failed to build the preview`) |
| Story screenshots r2 | `tmp/story-shots/074/r2` (4 stories × 360/1024/1280 × L/D, `--axe`): *Header RTL*, *Sentence Head (DE)*, *Send Disabled (DE)* 0 violations; *Streaming* only S-1. Compare vs `baseline` (`r2-cmp-a`): stat-trend + table 192 shots, 184 identical, *Header RTL* 4 (expected), table *Pagination Sizes* 4 (hash only, 0 changed pixels). Chat vs `baseline` (`r2-cmp-chat`): 16 identical, 52 different = the timestamp stories of r1; the badge measured in *Streaming*/*Typing Indicator* (8.48 / 9.66 at the trough, opacity 1). New stories vs `new` (`r2-cmp-new`): *Focus From Outside* 4/4 and *Character Limit (DE)* light identical, its dark 2 ≤ 2 levels on 6/127 px (AA noise); *Send Disabled (DE)*, *Sentence Head (DE)* changed as intended. Opened 4: *Header RTL* 360 L, *Sentence Head (DE)* 1280 L, *Send Disabled (DE)* 360 L, *Streaming* 1280 D |
| Story screenshots r1 | compare vs `baseline`, `cmp-{1..4}`: 1464 shots, 1319 identical, 145 expected diffs (r1 list: number-input labels 68, *Header RTL* 4, progress colours 8, tooltip 4, rail group menu 6, chat 52 timestamps, sidenav badges 3 random); new `…/new`, changed `…/changed`, `…/shell`, `…/shell-400`, `…/sidenav-rtl` |
| `node tools/compat/check-angular-majors.mjs --only=22` | **not rerun in r2** (same Node 23 environment; the r2 rules match no `EXPECT_IN_HTML` regex: grep `head-sentence`, `text-wrap`, `streaming-badge`, `pulse-badge`; stat-trend pins are HTML only). r1: **not green here, environment**: install ok, `ng build`+prerender fails at route extraction („request for './_index-chunk.mjs' is not in cache“), twice (`tmp/074/compat.log`, `compat-node23-1.log`). The session's `node` is v23.10.0 (`/opt/homebrew/bin` first on PATH; `.nvmrc` and CI use 24; Node 24 is at `~/.nvm/versions/node/v24.21.0`, but a PATH prefix needs an approval). Known Node 23 prerender failure; the default DOM is proven by the temp spec (AC-14) and no `EXPECT_IN_HTML` regex touches a changed rule. Release manager: run it under Node 24 (CI does on `main`) |
| WebKit (AC-13, AC-22) | **not run** (the stat-trend RTL rule no longer depends on the engine, F-1): no Playwright package in `node_modules`, `npx playwright` needs an approval the headless run can't give (the WebKit binary alone can't be driven) |

## Deviations from the design

| # | Deviation | Why | Needs |
|---|---|---|---|
| X-1 | dl value lines: `rows` gives a lines value its widest line as `flex-basis` (`.lc-dl__value--lines`, one rule at (0,4,0)) | as designed, a 250 px card at 1280 broke „Plan“ above its amount (the 3.39 share gave the value ~118 px); now the term wraps or the lines move to their own line (3.39 D-8), every line one line box | agreed (r1) |
| X-2 | dl tone colours sit before `.lc-dl__icon-row` and are named `.lc-dl__icon-row--<tone>`; stacked dot margin 4 px (+ the row's 4 px gap) | `description-list.icon`/`.external` specs pin "no colour between the icon row and the separator", the `wrap` spec allow-lists appended selectors; the glyph gap is 8 in all layouts (measured) | agreed (r1) |
| X-3 | ~~stat-trend `unicode-bidi: plaintext`~~ → resolved in r2: built as decided (V2b, design §3 r1) | — | — |
| X-4 | Rail tip: listeners and the tip on the `lc-sidenav` host (not the aside); the tip box is kept 8 px inside the viewport (design: its centre) | the host survives a mode switch that re-creates the aside; events bubble the same; a 28 px tip near the top edge would otherwise reach 6 px past it | agreed (r1) |
| X-5 | dl: a total with `values` also hides its `badge`, `icon`, `href` and `valueSuffix`; *Labels in a Form (DE)* keeps its labels and adds `required` to the combobox | the design is silent on the combination; the lines replace the value | — |
| X-6 | `theme-contrast` pins floored minima (e.g. done 5.06, design 5.07; r2 badge 7.56 / 7.90 / 9.65, review 7.57 / 7.91 / 9.66) and `theme-modes` counts 176/257 | floor vs round; the new token | — |

**Found, not in scope (pre-existing WCAG failure, for the release-manager's open items):** review S-1, `scrollable-region-focusable` on `.lc-chat__messages` when the thread overflows (*Streaming*, *Typing Indicator*; still the only axe violation in r2). The streaming badge contrast is fixed (F-3).

## Changelog draft

```markdown
## [3.53.0] - 2026-12-06

The `lc-select` count text, the ten open backlog rows and six finance-intelligence gap files closed in one version. Gap IDs: 073-F1; backlog 072-n1 … 072-n5, 073-n1 … 073-n4; finance-intelligence investitionen-prove-2026-11-28 row 1, app-shell-prove-2026-11-29 rows 1–2, fragen-2026-12-04 rows 1–3, benutzer-2026-12-04 row 1, massnahmen-2026-12-04 row 1, designsprache-2-2026-12-05 rows 1–6. No API breaks.

### Added

- **`lc-select selectedCountLabel`** (073-F1): the text of a `multiple` trigger with 2 or more values, `{n}` = the count (default „{n} selected“, German „{n} ausgewählt“). One line with an ellipsis in a 160 px select.
- **`lc-combobox required` and `requiredIndicator`** (073-n3, massnahmen-2026-12-04 row 1, „Kostenstelle“): `aria-required="true"` and the kit's `*` after the label, as `lc-select`.
- **`lc-chat maxLength`, `characterCountLabel`, `sendDisabled`, `sendDisabledLabel` and `focusInput()`** (fragen-2026-12-04 rows 1–3): the field takes at most `maxLength` characters (a paste is cut), a counter „420 von 500 Zeichen“ shows from 80 % (12 px, 8 px before send, warning ink at the limit) and a polite live region speaks it only at 80 % and at the limit; `sendDisabled` blocks sending while the field stays editable, with a hidden reason; `focusInput()` puts the cursor into the field from outside, also in `lc-modal`/`lc-drawer`.
- **`lc-modal initialFocus`, `lc-confirm-dialog initialFocus` and `ConfirmOptions.initialFocus`** (benutzer-2026-12-04 row 1): start on an element or selector inside the dialog, or on `'cancel'` / `'confirm'` instead of the ×; centred and as the sheet.
- **`lc-header logoDecorative`** (app-shell-prove-2026-11-29 row 2): the logo's `alt` is empty while the title is shown, so the brand is read once.
- **`DescriptionListItem.values`** (investitionen-prove-2026-11-28 row 1): Plan and Ist as lines of a `total` item, each one line box at 360 px, read once after `totalAriaLabel`. **`DescriptionListItem.statusTone`** (designsprache-2 row 5): an 8 px status dot before the value, the value in the tone's ink at 600 (5.30–12.59:1 light, 6.71–10.81:1 dark).
- **`lc-money precision` and `formatMoney`/`formatMoneyRange` `precision: 'whole'`** (designsprache-2 row 1): „522.530 €“, half away from zero on the exact integer, a rounded zero unsigned, spoken text alike.
- **`color="neutral"` on `lc-progress-bar` and `lc-progress-ring`** (designsprache-2 row 6), token `--color-neutral-graphic` (4.39:1 on the track light, 4.91:1 dark). Types `ProgressBarFillColor`, `ProgressRingFillColor`.
- Opt-in looks (designsprache-2 rows 2–4): **`lc-table headStyle="sentence"`** (ten columns fit a 976 px card; long heads wrap to two or three balanced lines and keep the unit with its word, „Plan / in €“, „Abweichung / vom / Budget in €“), **`--lc-card-subtitle-size`** (default 13 px), **`legendAlign="start"`** on the line, donut and stacked-bar charts.

### Fixed

- `lc-sidenav`: collapsed-rail labels are in the top layer, so `lc-app-shell`'s scrolling nav column no longer clips them (app-shell-prove-2026-11-29 row 1; 8 px beside the item at 1024–1440 px, also at a 400 px high viewport); Escape dismisses them. In RTL the focus-trap anchors no longer widen the page by 1 px (072-n2).
- `lc-menu`: a single over-long word in an item label wraps instead of being clipped (072-n3); the `position` docs name the 360 px side-position limit (072-n1).
- `lc-stat-trend`: in RTL the change pill keeps its sign first („+12.5%“) with the arrow at the start, by `direction` and `order`, which hold in every engine (073-n1). The RTL value row is 29 px high (LTR stays 31.4 px): the pill text now sits on the value's baseline. `lc-number-input`: the label takes the select/combobox ink and top (073-n2, 17.74:1).
- `lc-chat`: the streaming badge („Streaming…“) meets AA: its text uses `--color-on-surface-selected` (7.57:1 light, 7.91:1 dark, was 3.62:1 light) and the pulse fades the tint instead of the whole badge (8.48:1 / 9.66:1 at the trough, was 2.04:1 light).
- Stories: rail group menu status „Letztes Ereignis“ (072-n4); *Tooltip Description* opens below (072-n5). 073-n4 closed without a kit change (the slot JSDoc already asks for `&ngsp;`).

### Compatibility

- No API breaks; every new input defaults to the 3.52 rendering (DOM identical apart from comment anchors); the look rows are opt-ins. The streaming badge's colours change for everyone (an AA fix). Known limit: the Safari/iOS focus checks (054-n2) are not verified. Tested: 7740 unit tests, 1464 story shots compared.
<!-- release-manager: add „compat check on Angular 21 and 22“ once the Node 24 run is green (review N-1). -->
```
