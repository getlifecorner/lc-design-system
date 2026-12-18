# Review 086: markdown lists, solid floating alert, chat and aside padding, labelled dl icon

## Round 1 — 2026-12-17, commit 3a72daa (code = gates commit 417d66d, `git diff --quiet` holds)

Screenshots: `tmp/story-shots/086/r1` (8 stories × 360/1024/1280 × L/D, `r1-a.log`), `r1-shell` (3 shell stories × 360/1024/1280/1440/1920 × L/D, `r1-shell.log`); unchanged stories: developer's `after`/`after-shell` vs `baseline`/`baseline-shell` (same build), chat diffs pixel-checked (below). 12 shots opened.

| AC | Result | Evidence |
|---|---|---|
| AC-1…5 | pass | unit specs (build.md); r1: every card `P UL OL P P UL P UL`, 0 `br`/non-`li`/`p ul`/`p:empty` in all 4 cards, 360/1024/1280 L/D, EN/DE |
| AC-6 | pass | r1 gaps: default `P16,UL16,P16,P16`, chat `P6,UL6,P6,P6`, without = with blank lines at every width; no overflow (`ov` = viewport); DE compound hyphenates at 360 (shot) |
| AC-7 | pass | `surface = input<AlertSurface>('tint')`, JSDoc `@default 'tint'`, host class `lc-alert--solid` in `hostClasses()`; `AlertSurface` exported via `alert/index.ts`; argType inline-radio, default `tint` |
| AC-8 | pass | build.md `solid.log`/`float.log` (hashes equal on black/white/stripes and at scroll 0/400/1000); shots 1280 L/D: solid panels look identical, *Stripes, tint* shows through |
| AC-9 | pass | r1 computed: bg `rgb(255,255,255)` L / `rgb(20,34,46)` D + gradient of the variant tint; shadow `rgba(13,53,61,.28) 0 10px 30px -10px` L, `rgba(0,0,0,.6) 0 14px 36px -12px` D; tint alerts `none` |
| AC-10 | pass | r1 contrast on the composite (WCAG formula in the measure), L / D: text info 14.13/13.01, success 16.00/12.25, warning 15.95/11.63, error 13.66/14.63; icon 8.09/8.73, 4.78/6.49, 5.42/5.61, 9.69/8.02 = design §5 minima (text 11.63, icon 4.78); floating story button text 14.13/13.01 |
| AC-11 | pass | Hooks panel: translucent hook opaque over the surface (shot), opaque `--color-surface-sunken` as set (text 16.12 L / 16.60 D, icon 9.23/11.15); forced colours `fc.log` (image none, Canvas, CanvasText border) |
| AC-12 | pass | `after` vs `baseline`: 21 alert stories × 6 identical; solid rules set only `background-*` and `box-shadow` (no geometry); floating story 328×149 at 360, 560×97.5 from 1024 |
| AC-13 | pass | r1 *Padding Hooks DE*: default 12/12 + input area 12; on element and on ancestor 16/16 + 16, 360/1024/1280 L/D |
| AC-14 | pass | r1 *Status Without Avatars DE*: `lc-chat--no-avatars`, every marker `::before` `none`, `role="alert"` 1; with avatars (*Padding Hooks*) `block`; chat diffs vs baseline only timestamps (below) |
| AC-15 | pass | r1-shell *Aside Padding DE*: padding 24/16/40/16 (1280), 40/16 (1440), 80/16 (1920); unset (*Aside Fill With Chat DE*) 40/40; aside `none` at 360/1024; `after-shell` 270/280 identical, 10 known noise |
| AC-16 | pass | focused full-width button `:focus-visible`, ring ends 12/12 px inside the aside (1280/1440/1920 L/D); JSDoc names the 4 px |
| AC-17 | pass | r1-shell *Docked Agent Window DE*: h2 text 16, first message 16/16, composer 16/16 at 1280/1440/1920 L/D; `sw = cw` 359/399/459 |
| AC-18…20 | pass | template binds `role`/`aria-label`/`aria-hidden` by attribute only (no new `@if`); JSDoc `@default undefined`; specs + compat row (build.md) |
| AC-19 | pass | build.md `name.log`: button „Abweichung zum Plan von der KI berechnet +12.345,00 €“ |
| AC-21 | pass | r1: 16 icons, 16 `role="img"` „von der KI berechnet“, 0 under `aria-hidden`, 0 `aria-hidden` icons; shots 360 L / 1280 D unchanged look; hashes with/without label equal (`dl.log`) |
| AC-22 | pass | JSDoc for `surface`, `iconLabel`, `--lc-alert-shadow` (class JSDoc), `--lc-app-page-aside-padding-inline` (CSS hooks list), 10 chat hooks with defaults; argTypes with description + default; tools 26/26 (build.md) |
| AC-23 | pass | gates on 417d66d (build.md); not re-run |

Unchanged chat stories (84 differing shots in `after`): pixel diff of all 14 at 1280 L vs `baseline` — boxes x 1182–1250 (right timestamps) or starting at x 51–65 (left timestamps, file chip, caret), max 1,453 px; known `new Date()` noise (project visual pitfalls).

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| 1 | should-fix (pre-existing since before 3.61, not caused by 086) | `lc-chat` plain-text messages (`{{ msg.content }}` in `.lc-chat__content`, `white-space: pre-wrap`), every chat story, e.g. *Default*, *Status Without Avatars DE* 360 | first line starts at the content edge, like the following lines | the text node is `" Und wie …"`: Angular keeps one space around the interpolation and `pre-wrap` shows it, first line indented 4 px (measured `r1-ws.log`, also in *Default*). Fix: no whitespace around the interpolation (or `ngPreserveWhitespaces` off with the text on the element's line); expect the chat baselines to change by 4 px on first lines |
| 2 | nit (pre-existing, bottom nav) | *Floating Over A Scrolling Page* 360 EN (story bar, 5 items) | labels fit their 62 px item | „Documents“ 66 px in a 62 px item (overflows 2 px into both neighbours, touches „Household“); DE wraps „Einstellun-gen“ (085 r1). Consider label wrap/shrink rules for 5 items at 360 |
| 3 | nit | *Docked Agent Window DE* 1280/1440 light | — | the head sits on the aside's fill tint, the borderless chat on its own white surface, 40 px of tint below the composer: reads as two layers. Recipe works (AC-17); a consumer may want the chat surface to match. Story text only, no API change |

**Verdict:** approved

## Round 2 — 2026-12-18, code = gates commit a3634c6 (`git diff --quiet` holds; Storybook build current)

Measured: `tmp/story-shots/086/r2-review-chat.log` (8 chat stories × 360/1280 × L/D), `r2-review-shell.log` (*Docked Agent Window DE* × 1280/1440/1920 × L/D). 9 shots opened (5 chat/shell, 2 developer option shots `tmp/086/r2/opt-C-{en,de}.png`, 2 shell).

| r1 # | Result | Evidence |
|---|---|---|
| 1 | fixed | 28 plain-text messages in *Default*, *Status Without Avatars DE*, *Padding Hooks DE*, *Streaming*, *Message Status*, *Multi User*, *With Markdown*, *With Diff Viewer*: first text node starts with a non-space (index 0) and the first glyph sits at the content edge (offset 0 px; the status `Info:` sr-prefix −1 = visually hidden span) at 360/1280 L/D; `white-space` still `pre-wrap`; no horizontal overflow. Shots: first lines flush with the following lines. Developer's `chat-ab.log` (130 messages, 3.8 → 0) agrees |
| 3 | fixed | head and chat both `rgb(255,255,255)` L / `rgb(16,28,38)` D, head padding 16/16/8, head bottom = chat top (gap 0), both flush with the column's inner edges (0/0); h2 text, first message and composer at 16 / 16 / 16; `scrollWidth = clientWidth` 359/399/459 at 1280/1440/1920 (AC-17 unchanged). Shots 1280 L, 1920 D: one window from head to composer; column tint only above (24/40/80) and below (40) |
| 2 | design decided, to build | design.md §10: 11 px label that stays inside its column (`--_reach` capped at 0, 200 % gutter kept), only in entries < 67 px (container query); label budget documented. Chosen over 2 (DE 320 still overlaps −0.6), 3 (EN mid-word at 360, bar 74 → 86) and 4 (leaves the overlap). Baselines for the build: `086/baseline-nav` (144) and `baseline-nav-shell` (120) |

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| 4 | must-fix (owner: r1 #2 in 3.62.0) | `lc-bottom-nav` label, five items at 360 (*Floating Over A Scrolling Page*) | design.md §10 rule and the values in its table (EN 360 one line, gaps 16.5 / 2.8 / 7.7 / 15.8, bar 74; no gap < 0 at 320/360/375; wide columns byte-identical) | not built yet: „Documents“ 65.8 px in a 62 px column, gap −1.9 px to „Household“ |

**Verdict:** changes requested (only #4; #1 and #3 approved, no regression in the measured stories)

## Round 3 — 2026-12-18, code = gates commit f010f00 (`git diff --quiet` holds; Storybook build current)

Developer's `tmp/086/r3/nav.log` / `nav-all.log` checked against §10, 4 developer shots opened (`nav-crops.png`, *Five Destinations* 360, *Overflow More* 360), own probes in `tmp/story-shots/086/r3-review/` (v0 = current build, v1–v8 = CSS-injection prototypes, 192 shots per sweep, light; 3 prototype crops opened). 9 shots opened.

| r2 # | Result | Evidence |
|---|---|---|
| 4 | built as specified, but §10 itself was wrong → #5 | §10 table matched value for value (EN 360 gaps 16.5 / 2.8 / 7.7 / 15.8, bar 74; DE ≥ 7.4; *Five Destinations* ≥ 5.9; *Overflow More* ≥ 7), 11 px in every column < 67, 12 px elsewhere, no label outside a narrow column. `v0.log`: own measure agrees |

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| 5 | must-fix (design error in §10, regression of this release) | `lc-bottom-nav`, current label in columns < 67 px: *Five Destinations* 320–768 and *Overflow More* (61.6 px columns), floating EN 360 | selecting an item never changes the bar | `v6.log`: with „Dokumente“/„Documents“ current, the 11 px bold label (64.0 / 63.5 px) wraps („Dokumen-te“) and the bar grows 74 → 86 px; 3.61 kept it on one line (bold 69.2 inside 62 + 8 px reach). `v7.log`: 14 bar/width cases have a state-dependent height today (also older ones: *Full Height Nav* 320 86/74, *Item Counts Large Text* 768 85/117). Fix: design.md §11 rule 2 (current label keeps the medium width, emphasis painted) |
| 6 | must-fix (owner 2026-12-18: in 3.62.0; pre-existing) | *Lazy Side Navigation (German)* bar 320 / 360 / 375 | neighbouring labels never overlap; no mid-word break in the story | „Haushaltsübersich|t“ and „Benachrichtigungs|einstellungen“ overlap by 4.0 / 4.7 / 5.4 px of ink: both wrap inside column + 8 px reach. The story has no `lang`, and Chrome's dictionary does not know either compound, so it breaks anywhere. Fix: design.md §11 rule 1 (reach 0 at 100 %) + the story's `lang="de"` and soft hyphens. Prototype `v8.log`: gaps 19.1 / 32.5 / 37.5, bar 102 |

Prototype of §11 (`v7.log`, all 48 stories with a bar × 320/360/375/768): one bar height for every choice of current item, no label outside its column, smallest gap ≥ 2.2 px (≥ 5.4 at large text); the stories' own bar heights unchanged except *Full Height Nav* 320 (86 → 74) and the lazy German story.

Accepted limits (§11, backlog): a raw compound without a soft hyphen breaks anywhere where the dictionary lacks it, and two such neighbours sit 2–4 px apart without overlapping; EN 360 Household↔Documents 2.8 px; EN 320 „Househol|d“.

**Verdict:** changes requested (#5, #6; both specified in design.md §11)

## Round 4 — 2026-12-18, code = gates commit e2af722 (= 5da3894; Storybook build current)

Developer's `tmp/086/r4/sum.txt` (192 shots, 200 bars), `lazy1024b.log`, `fc.log` checked against §11; own shots `tmp/story-shots/086/r4/` (*Five Destinations*, *Floating*, *Lazy Side Navigation (German)* × 320/360/1024 × L/D, label measure); 6 shots opened (incl. `baseline-nav` *Five Destinations* 360 for comparison).

| r3 # | Result | Evidence |
|---|---|---|
| 5 | pass | `sum.txt`: 0 bars jump for any current item, `out` max −0.2 px, min ink gap 2.8 (≥ 2.2), weight 500 + shadow on every current label. Own: *Five Destinations* 320/360/1024 bar 74, 11 px, „Dokumente“ out −0.2, gaps 22.3/14.4/7/7.2 (≥ 7); current „Finanzen“ 500, `text-shadow` ±0.33 px in `--_current-fg` (L rgb(20,79,91), D rgb(163,213,223) = ink unchanged → contrast unchanged); *Floating* 12 px, shadow ±0.36 px. Shots: painted emphasis reads as semibold in both themes, same width as before selection. FC 360 (`fc.log`): weight 700, shadow none |
| 6 | pass | Own: bar 102 at 320/360, gaps 41/19.1 and 54.3/32.4 (§11: 19.1/32.5), `lang="de"` on the shell, labels inside their column (out ≤ −5.8); shots: „Haushalts-|übersicht“, „Benachrichti-|gungs-|einstellungen“, no overlap. 1024 (`lazy1024b.log`): sidenav ellipsis, clipped, soft hyphen invisible; EN story without `lang`. The 3 `DIFF` lines in `sum.txt` compare with `v7` (story before the soft hyphens) and equal the `v8` expectation |

API/docs: no input change; label-budget sentence and „emphasised (painted, bold in forced colours)“ in component JSDoc, SCSS and stories as §11; spec assertions changed with the stated reason (build.md §Round 4).

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| 7 | nit (older, story only; backlog) | *Five Destinations* story frame at 320/360 | the bar sits inside its demo frame | the bar's right edge overhangs the bordered frame by about 14 px; identical in `baseline-nav` (before 086), component unaffected |

**Verdict:** approved. #7 → backlog. Accepted limits from §10/§11 (EN 360 Household↔Documents 2.8 px, EN 320 „Househol|d“, raw compounds without soft hyphen) stay as backlog rows.
