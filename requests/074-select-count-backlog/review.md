# Review 074: lc-select count label and all backlog rows

## Round 1 — 2026-12-06, commit 727d139 (libs/tools = gate commit 863239f)

Screenshots: `tmp/story-shots/074/` — developer `new/`, `changed/`, `cmp-1…4` (360 · 1280, L · D); review `r1-1024/` (20 stories at 1024, L · D, `--axe`), `r1-dl/` (rest compare), `review/{stat,thead,badge-proto,tip,fc}` (prototypes, forced colours). 12 shots opened.

| AC | Result | Evidence |
|---|---|---|
| AC-1, 3 | pass | `select.count-label` (6), argType + `@default`, manifest temp test (build.md) |
| AC-2 | pass | sw = cw 270 (360) / 934 (1024) / 1190 (1280); 160 px „12 ausgewählt“ sw 103 > cw 102 → ellipsis, h 40; shot 360 L |
| AC-4 | pass | JSDoc pinned (`menu.long-word`) |
| AC-5 | pass | dev logs re-read: RTL page = vw on 44/44 sidenav stories at 360, 1024 and 1280 |
| AC-6 | pass | 2 lines, sw = cw 254, word end 20.3 px inside the panel at 360/1024/1280; shot 360 L |
| AC-7 | pass | `rgm.log`: „Letztes Ereignis: Stammdaten“ |
| AC-8 | pass | gap 8, `lc-tooltip--bottom` on 4/4 shots |
| AC-9 | **fail** → F-1 | Chromium: sign 150.6 < digit 159.6. With an explicit block flex item (the CSS 2.1 anonymous-box model, where `unicode-bidi` is not inherited) the sign moves back behind the digits (sign 192.7, digit 150.5), the 3.52 bug (`review/stat.log`) |
| AC-10 | pass | label − host 0, field − label 27 for all 4 fields at 1024 L/D; ink 17.74 L / 17.29 D |
| AC-11 | pass | `*` 4 px after the label, rgb(157,14,14) L / rgb(247,161,161) D, `aria-required` on 4/4, no `*` without a label or with the indicator off; shot 360 L |
| AC-12 | pass | stat-trend specs unchanged (build.md) |
| AC-13 | open | no WebKit here; 054-n2 stays in BACKLOG with the dated note (owner 2026-11-24) |
| AC-14 | pass, 1 gate open | rest compare: dl 72/72 identical on the current build (`r1-dl`; the dev's dl compare ran before the X-1 rule); no other src file changed after the dev folders. FC: tip CanvasText on Canvas with a 1 px border, bar `Highlight`, dl value CanvasText (the dot drops out as designed). axe at 1024: 0 violations apart from F-3. **Compat 22 still open** (Node 23 here; the release manager runs it on Node 24) |
| AC-15 | pending | draft in build.md; add F-1…F-3 (N-1) |
| AC-16 | pass | lines h 21 (md) / 18 (sm), right edges equal per card (311/647/983 at 1024), rules 270 wide; shots 360/1280 L (X-1) |
| AC-17 | pass | 11/11 tips open, gap 8, dy 0 at 1024 L/D; dev 1280/1440 and vh 400 (nav sh 538 > ch 400); shot 1280 L: tip beside the 56 px column, not clipped |
| AC-18 | pass | alts „Finance Intelligence“ ×2 → „“ ×2, title shown |
| AC-19 | pass | „420 von 500 Zeichen“ 12/18, 8 px before send, 7.23 L / 9.26 D, `maxlength` 500, describedby = counter; shot 360 L |
| AC-20 | pass | `activeElement` = the textarea after the play at 360/1024/1280 |
| AC-21 | **fail** → F-3 | behaviour ok (send disabled, describedby = reason), but axe `color-contrast` on `.lc-chat__streaming-badge` in the story (light, 3.62:1) |
| AC-22 | pass (Chromium) | „Abbrechen“ focused, sheet at 360, centred at 1024/1280; WebKit noted in build.md; shot 360 L |
| AC-23 | pass | the §4 values in the 360 shot, page = vw |
| AC-24 | pass | dot dy 0 (sm 0.5), glyph gap 8 in all 3 layouts, 5.30/6.03/12.59/5.84/6.21 L, 8.40/7.65/8.69/6.71/10.81 D; shot 360 D |
| AC-25 | pass | fills #6b7280 / #93a4ad; bar FC `Highlight` (the ring keeps its stroke in FC, as every ring colour does) |
| AC-26 | **fail** → F-2 | fits (974/974 at 1280, 958/958 at 1024), inks 7.23 / 9.26, but 5 of 10 heads leave the unit alone on the last line („Plan in / €“, „Vorjahr in / €“); shot 1280 L |
| AC-27 | pass | 13 px / 12 px |
| AC-28 | pass | first-item and line-2 offset 0, LTR and RTL, at 360/1024/1280; shot 360 L |

**Deviations:** X-1 agreed (the term wraps, every line stays one line box). X-2 agreed (glyph gap 8 everywhere). **X-3: switch to V2b (F-1).** X-4 agreed (clamping the box, not the centre, is what §3 meant). X-5 agreed (the `values` JSDoc names it). X-6 agreed. design.md has the change note.

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| F-1 | must-fix | stat-trend SCSS, *Header RTL* | X-3 decided: replace `unicode-bidi: plaintext` with `.lc-stat-trend__change:dir(rtl) { direction: ltr }` + `.lc-stat-trend__change:dir(rtl) > .lc-stat-trend__icon { order: 1 }`. `direction` inherits into the anonymous flex item, so this holds in every engine. Prototype at 360: sign 150.6 < digit 159.6, icon 203.8 (as now), pill 77.7 × 23; also holds with an explicit wrapper. RTL pill y 6, row **29**, host 89 (were 31.4 / 91.4; the pill text now sits on the value's baseline). `order` gives the same baseline in every engine, `row-reverse` does not. Update `stat-trend.rtl-sign` and the changelog line | plaintext reaches the text only through Chromium's anonymous item |
| F-2 | must-fix | table `.lc-table--head-sentence thead tr th`, *Sentence Head (DE)* | add `text-wrap: balance`. Prototype at 1024/1280: „Plan / in €“, „Ist / in €“, „Vorjahr / in €“, „Abweichung / vom / Budget in €“, „Veränderung / zum Vorjahr / in %“; column widths, head height 71 and wrapper 974/974 unchanged (`review/thead.log`; `pretty` does not fix the 2-line heads). Story description: „two lines“ → „two or three lines“ | „Plan in / €“, „Ist in / €“, „Vorjahr in / €“, „…Budget in / €“, „…Vorjahr in / %“ |
| F-3 | must-fix | chat `.lc-chat__streaming-badge`, *Send Disabled (DE)*, *Streaming* | `color: var(--color-on-surface-selected)`, and pulse the background (`background-color` 15 % ↔ 6 % `color-mix` of primary-500) instead of the opacity. Prototype: 7.57 L / 7.91 D at rest, 8.48 / 9.66 at the trough, axe `color-contrast` clean | primary-500 3.62:1 L at rest; the 0.6-opacity trough reaches 2.04 L / 3.46 D. Pre-existing, but the new story fails AC-21's axe check |
| S-1 | should-fix | chat `.lc-chat__messages`, *Streaming*, *Typing Indicator* | the overflowing history can be scrolled by keyboard (axe `scrollable-region-focusable`, WCAG 2.1.1) | no focusable stop. Pre-existing; the fix (tab stop, name input, focus ring) changes the default DOM, which AC-14 forbids here → queue for its own design |
| N-1 | nit | changelog draft | add F-1…F-3 (RTL row 29 px, balanced heads, badge 7.57/7.91); keep „compat check on Angular 22“ only once the Node 24 run is green | — |

**Verdict:** changes requested (F-1, F-2, F-3). Round 2 re-checks *Header RTL* (360/1280 + LTR compare), *Sentence Head (DE)* (1024/1280 + table compare), both chat badge stories (axe, L/D) and the other chat stories by measure.

## Round 2 — 2026-12-06, commit e1c01f8 (libs/tools = gate commit 6925edc)

Since r1 only the three rules, two of 074's own specs, `theme-contrast` and one story text changed (`git diff 863239f 6925edc -- libs`: 7 files). Shots: `tmp/story-shots/074/r2-review/` (4 stories × 360/1024/1280 × L/D, `--axe`, the developer's module + my own order and badge measures; log `r2-review.log`), `r2-review-full/`, `r2-review-dir.log`. 7 shots opened.

| AC | Result | Evidence |
|---|---|---|
| AC-9 | pass | sign 150.6 < digit 159.6 at 360 and 222.6 < 231.6 at 1024/1280, every glyph of „+12.5%“ left to right, icon right of the text (RTL start), value right of the pill, pill 77.7 × 23, row **29**, host 89; the same with the text in an explicit block wrapper. Flipped to LTR: icon left, row 31.4, host 91.4. 12/12 shots hash-identical to the developer's `r2`; stat-trend LTR stories 60/60 identical to the baseline (dev `r2-cmp-a`, which still holds: no src file is newer than its shots). Shots 360/1280 L: the pill text sits on the value's baseline |
| AC-21 | pass | *Send Disabled (DE)* axe 0 violations at 360/1024/1280 L/D; *Streaming* only S-1. Badge ink rgb(20,79,91) L / rgb(163,213,223) D, opacity 1. At rest (15 % tint, also the reduced-motion state, since the global utility ends the pulse): 7.57 L / 7.91 D exact (canvas 8-bit 7.60 / 7.97); trough (6 %, the developer's paused-animation measure) 8.48 / 9.66. The tint only lightens (L) or darkens (D) the ground towards the trough, so the rest is the minimum. Shots 360 L/D, 1280 L |
| AC-26 | pass | 1024 and 1280, L/D: „Plan / in €“, „Ist / in €“, „Vorjahr / in €“, „Abweichung / vom / Budget in €“, „Prognose / Dez. in €“, „Veränderung / zum Vorjahr / in %“, „Letzte / Buchung“; head 71; wrapper 958/958 · 974/974; 360: the wrapper scrolls (936/294), page 360/360; `text-wrap: balance` computed; axe 0. Shots 1024 L, 1280 D |
| AC-14 | pass, 1 gate open | table + stat-trend 192 shots: 184 identical, *Header RTL* 4 (intended), *Pagination Sizes* 4 = capture mode only (the dev shot it without `--full`; my `--full` re-shot is byte-identical to the baseline 4/4). Chat: the 52 timestamp shots as in r1. **Compat 22** still open (Node 23 here) → release manager on Node 24 |
| AC-15 | pass | the draft has F-1…F-3 with the measured values and the compat note as a comment (N-1 done) |
| AC-13 | open | unchanged: no WebKit; 054-n2 stays in BACKLOG (owner 2026-11-24). F-1 no longer depends on the engine |
| others | pass | as round 1; no file behind them changed |

**Note (no finding):** after a runtime `dir` switch, Chromium's `getComputedStyle` reports the icon's `order` 2 animation frames late (`matches(':dir(rtl)')` is immediate), so the first painted frame is already right. Measure after 2 frames (`r2-review-dir.log`).

### Findings

| # | Severity | Status |
|---|---|---|
| F-1, F-2, F-3 | must-fix | **fixed** as prototyped (values above) |
| N-1 | nit | **fixed** |
| S-1 | should-fix | **open → queue.** `.lc-chat__messages` has no keyboard stop (axe `scrollable-region-focusable`, *Streaming*, *Typing Indicator*). It was there before 074, and it is not one of the bundle's items (the owner's 2026-12-06 ruling covers those). The fix (tab stop, accessible name, focus ring) changes the default DOM, which AC-14 forbids here, so it needs its own spec and design |

**Verdict:** approved. Open for the release: S-1 (queue), compat 22 under Node 24, 054-n2 (backlog, dated note).

## Round 3 (074-s1) — 2026-12-06, commit c2986ec (libs/tools = gate commit d31d281; `git diff --quiet d31d281 -- libs/angular-ui-kit/src tools` holds)

Developer shots and logs re-read (`tmp/story-shots/074/s1/build-{cmp,new,fc,focus}`, `tmp/074/s1/*.log`), no re-shoot: no src file changed after them. 8 shots opened: *History Region (DE)* 360/1280 L/D and forced 360 L/D, *No Header* focused 360 L, *Streaming* 360 L at rest. Part-2 prototypes: `tmp/story-shots/074/s2/` (3 more opened).

| AC | Result | Evidence |
|---|---|---|
| S1-1 | **fail** → F-4 | the history passes in 88/88 shots and is `tabindex 0` + `region` in 44/44 `focus` shots, but *With Diff Viewer* 360 L/D fails axe `scrollable-region-focusable` on 2 `lc-diff-viewer` bodies (`cmp.log`; X-7). The design was incomplete: see the design change note |
| S1-2 | pass | `regionLabel` matches §S1.2 (`input('Message history')`, JSDoc with `@default`, `''` → the default through `regionName`), argType with `table.defaultValue`; „Nachrichtenverlauf“ in 4 German stories, „Message history“ elsewhere (`focus.log`) |
| S1-3 | pass | 2px solid, −2px, rgb(32,132,151) L / rgb(132,199,212) D (4.37 / 9.13), forced rgba(5,0,73,.8) / rgba(0,230,255,.8). Shots: the ring is unbroken over the bubbles, monograms and timeline dots at 360 and 1280, and the top corners follow the root (17 17 0 0) in *No Header*. Mouse focus without a ring is the UA heuristic, which synthetic events can't measure |
| S1-4 | pass | 28/28 stable shots identical, and the 56 differing shots are the 14 clock stories; scrollTop before = after `focus()` in 44/44. *Streaming* 360 L at rest: no ring |
| S1-5 | pass | *History Region (DE)* 4 + forced 2: 0 violations; *Streaming*, *Typing Indicator* 360/1280 L/D: 0 violations (S-1 is fixed) |

**X-7 decided:** don't narrow S1-1. The diff viewer is fixed in 3.53.0 (owner 2026-12-06 14:22), designed in design.md § part 2 (S1-6…S1-8).

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| F-4 | must-fix | `lc-diff-viewer` (template, SCSS, stories, specs); chat *With Diff Viewer* | design § part 2: `regionLabel` (`string \| undefined`); `tabindex="0"` + `role="region"` + name on `.lc-diff__body` and both `.lc-diff__pane`s; `display: grid` + an inset −2 px ring with 7 px logical bottom radii and forced `Highlight`; story *Keyboard Region (DE)*; `data.diffLabel` in the chat story. Prototype: axe 0 in 32 shots (was 2 + 2 at 360), at rest 20/20 identical to `s2/baseline`, ring ≥ 3.54 L / 6.79 D on every ground, rows = scrollWidth | the scrollers have no stop and no name, and the tints end at the visible width (458 vs 326 at 360) |

**Verdict:** changes requested (F-4). Round 4 re-checks *Keyboard Region (DE)* (360/1280 L/D, forced 360 L/D), *Inline* and *Side By Side* focused by measure, the 20-shot rest compare against `s2/baseline`, and axe on the diff-viewer stories and chat *With Diff Viewer*. The chat history results above stand while `lib/chat` only gains the story change.

## Round 4 (F-4) — 2026-12-06, commit 3449bfb (libs/tools = gate commit 8f4d082; `git diff --quiet 8f4d082 -- libs/angular-ui-kit/src tools` holds)

Developer shots and logs re-used (`tmp/story-shots/074/s2/build-{cmp,new,fc,focus}`, `tmp/074/s2/*.log`; no src file is newer than them). 9 shots opened: *Keyboard Region (DE)* 360/1280 L/D and forced 360 L/D; focused *Inline* 360 D, *Side By Side* 360 L, chat *With Diff Viewer* 360 L. Own measures: `tmp/story-shots/074/r4-fc.log` (forced colours + RTL corners), `r4-chat.log` (ring on the chat grounds).

| AC | Result | Evidence |
|---|---|---|
| S1-1 | pass | chat *With Diff Viewer* 360/1280 L/D: 0 violations (was 2 + 2 at 360; `new.log`, `focus.log`, `r4-chat.log`). The other 21 chat stories stand as round 3: `lib/chat` gained only this story's change |
| S1-6 | pass | `tabindex 0` + `region` on the inline body and both panes in 16/16 `focus` shots; tab order *Inline* `lc-diff__body` only, *Side By Side* left > right, chat `lc-chat__messages` > `lc-diff__body` ×2 > `lc-chat__input`; too-large notice: no scroller, no stop (unit). axe 0 in all 6 diff-viewer stories (`cmp` 20 + `new` 4) and chat (4), forced 2, focused 16, review 4 |
| S1-7 | pass | API = §S1.11: `regionLabel = input<string \| undefined>(undefined)`, JSDoc with `@default undefined`, 3 protected computeds, static `tabindex`/`role`; argType with `table.defaultValue` `undefined`, `oldLabel`/`newLabel` now `'Original'`/`'Modified'`, meta keyboard line. Names: „v1.0 → v2.0“, „Before“/„After“, „Änderung an greet.ts: Vorher“/„…: Nachher“, chat „Änderung: Ziel und Zielgruppe“/„Änderung: Checkliste“ (distinct) |
| S1-8 | pass | focused at scrollLeft 40: 2px solid, −2px, rgb(32,132,151) L / rgb(132,199,212) D; radius 0 0 7 7 (inline 326 × 270 at x 17), 0 0 0 7 (left 163 × 296), 0 0 7 0 (right). Forced: rgba(5,0,73,.8) L / rgba(0,230,255,.8) D on both panes. RTL (`dir="rtl"` on the wrapper): the old pane moves to the right edge with 0 0 7 0, the new pane to the left with 0 0 0 7, so the logical corners hold. Ring inside chat, composited: surface 4.37 / 9.13, added 4.00 / 6.79, removed 3.81 / 8.80, border 3.54 / 6.85 (= §S1.14 minima). Rows = scrollWidth in every scroller (458; 283, 406; chat 437, 350; 1280 = clientWidth); at the scroll end the widest row meets the inner edge (343 = 343; panes 179 vs 180 = the left pane's 1 px divider). Shots: the ring is unbroken over tints and numbers, its bottom corners follow the frame, the tints run past the old visible width. At rest 20/20 identical to `s2/baseline` (`cmp.log`) |

**X-8 decided: keep.** The sentence explains a binding a consumer copies from the story; the canvas is unchanged apart from the DOM, and it follows the story's existing German description.

**Note (pre-existing, no finding):** the left pane's divider is a physical `border-right` (since 2026-08-19), so in an RTL page it sits at the outer edge. Code diffs are LTR content, and the ring is unaffected.

### Findings

| # | Severity | Status |
|---|---|---|
| F-4 | must-fix | **fixed** as designed (values above) |

**Verdict:** approved. Open for the release: the 3.53.0 changelog section must take the draft's 074-s1 and X-7 entries (`build.md` § Changelog draft; `CHANGELOG.md` has neither yet); 054-n2 stays in the backlog; known limit kept from §S1.13 (the pane header scrolls with its pane).
