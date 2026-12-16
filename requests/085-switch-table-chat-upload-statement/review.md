# Review 085: switch description, table current row, agent window, chat controls, statement import, backlog 084

## Round 1 — 2026-12-16, commit 7ad905e (libs = 79d5e19)

Storybook rebuilt (a spec file was newer than the build). Shots and logs: `tmp/story-shots/085/r1-*` (`r1-mg`, `r1-tb`, `r1-ch`, `r1-misc2`, `r1-shell`, `r1-toast`, `r1-fu`, `r1-fc`, `r1-tt`, `r1-es`, `r1-proto`, re-compares `r1-chat`, `r1-chat2`, `r1-misc`). axe: 0 violations on every measured new story.

| AC | Result | Evidence |
|---|---|---|
| 1 | pass | *Icon Constants* lists `arrow-up · outline`; specs (build.md) |
| 2, 3 | pass | switch `aria-describedby="quellen-grund"` → „Mindestens eine Quelle muss eingeschaltet bleiben.“; help-only switch keeps `lc-switch-2-help`; axe 0 |
| 4, 5 | pass | exactly 1 `tr[aria-current=true]`; inset 3 px `#1a6a79` L / `#a3d5df` D; 5.94 / 8.97 on the striped row, 6.21 / 10.81 plain; RTL `-3px` on the right; cell x equal to the neighbour row (16, 60, 202.9 …); 360: table scrolls, doc 360; FC 3 px solid border (system colour) |
| 6, 7 | pass | unit (build.md); 1280 table diffs = the known random stories |
| 8, 9 | pass | 1280/1440: aside 64→900 at scrollY 0 and 1000, input 766–798 in view, sticky, hairline kept, `<html>` overflow visible; 1024 `display:none` |
| 10 | pass | slot bottom 790 = nav top 798 − 8; scrolled to end: last content 624 ≤ slot top 662 (360), 687 ≤ 725.5 (768); 200 %: 332.5 ≤ 371, 467.5 ≤ 506; without nav ok; 1024 hidden |
| 11 | **fail** | F-2 (toast inset stale), F-3 (targets 35.5 px) |
| 12, 13 | pass | stop = same `.lc-chat__send-btn` + `--stop`, name „Antwort stoppen“, enabled, 12 × 12 square; axe 0; focus per unit |
| 14, 15 | pass | footers only on finished non-status messages (empty ones `display:none`); announcer text has no footer text |
| 16 | **fail** | F-1: h2 18 px, h3 16 px as before, doc 360, but the table does not scroll: wrap 276/276, words broken mid-word |
| 17, 18 | pass | title x = first control x: 33/33 LTR, 327/327 RTL (360), 33/33 and 1247/1247 (1280), 49/49 and 311/311 at 200 %; *Flush On Paint*: muted and `around` keep 14 px (28 at 200 %) |
| 19, 20 | pass | 360: header 359 wide, `scrollWidth` 359, slot wraps under the heading, × 44 at x 302; drawer `lg` at 1280: baselines 38 / 38 / 38 on one line; order heading → link → ×; without heading the slot is not shown |
| 21 | pass | `touch` 360: send 44 × 44, attach 44 × 44, counter „3.612 von 4.000 Zeichen“ 143 px, row 284/284; 1280: 32 × 32 |
| 22, 23 | pass | counter shows at 3.600 („3.600 von 4.000 Zeichen“); grouping per unit |
| 24–27 | pass | state text x = name x (61/61; 97/97 at 200 %); count „1 von 5 fertig, 1 fehlgeschlagen“, overall bar 8 px; retry 20 px at a 44 px pitch to ×, names „… erneut hochladen“ / „Retry …“; `aria-busy=true`; one polite status region |
| 28–30 | pass | 12 buttons; 360: 3 cols × 104, min height 45.5; 200 %: 3 × 88, no overflow; 1024: 12 × 75.3 (6 at 200 %); 1280: 12 × 96.7; one `tabindex=0`; names „März 2026, fehlt“, „Apr. 2026, vorhanden, 1 Auszug“; contrasts = design §5 (dot 5.30/8.40, ring 6.03/7.65, dashed 4.83/6.71, month 17.74/15.85, muted 7.56/11.16); FC: dot, ring, dash `rgb(0,0,0)` |
| 31–33, 35, 36 | pass | three rejections with file name and reason (type, empty, count „höchstens 3“), 3 files kept; zone name = hint alone with `showRestrictions=false`; „{name} entfernen“ |
| 34, 42 | pass | build.md (tools 26/26, pack 454 files, 0 specs) |
| 37–39 | pass (S-1) | stacked: primary first, 291 × 48.5 each at 360; inline unchanged (secondary first); disabled secondary emits nothing; JSDoc as §2 |
| 40 | pass | *On Icon Buttons* 360: 100 % all inside, no `translate`; 200 % lefts 0 / 81.8 / 163.3 / 140, rights ≤ 351.8 |
| 41 | pass | circle 48 × 48, icon 24 at 100 / 150 / 200 % |
| 43 | pass | dev compare 750/828 + my re-compares: 22 chat stories differ only in the clock column (pixel boxes inside the `.lc-chat__time` x range; *Typing Indicator* / *Keyboard Focus* 1280 L re-shot: same); drawer Δ ≤ 1 level; table ≥ 1024 and *Wide Page* 360 D known noise; *State Page Large Text* expected (AC-41) |
| 44, 45 | pass | argTypes for every new input; FC: table bar border, month marks, stop square `ButtonText` |

**Deviations (build.md):** all three approved and written into design.md (change note): `arrow-path` (kit-inline), indent `calc(24px + 0.5rem)` (measured under the name at 100 and 200 %), month names from the format form („März“, „Sept.“, as the design's sketch).

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| F-1 | must-fix | *Message Footer DE* 360 L/D, `markdown.component.scss` `__table-wrap` | AC-16: the table keeps its columns and scrolls inside the bubble | the bubble's `word-break: break-word` (chat.scss l. 318) is inherited by the cells and shrinks them: wrap `scrollWidth` 276 = width, „Beratun‑g“, „Arbeitsp‑latzservi‑ce“, „Abwei‑chung“. Prototype `.lc-markdown__table-wrap { word-break: normal }`: table 367 in a 276 wrap, scrolls, doc 360, words whole (`r1-proto`). Changelog *Fixed*; re-compare chat and markdown stories with tables |
| F-2 | must-fix | `lc-app-shell` bottom bar → `OverlayInsetsService.bottom` | the inset = the bar's top from the viewport bottom (360: 238), so bottom toasts end 16 px above the bar as above the nav (3.60.1 *Toasts in the Shell*: 16) | the outlet gets a stale value: 360 `--_lc-toast-outlet-frame-bottom` 224 (= CSS default bottom 96 + 128) → toast 2 px above the bar; without nav 224 instead of 144; **200 % text: 433 instead of 529, toast 315–435 covers the bar 371–694 (64 px), 768: 12 px overlap**. `publish()` reads `getComputedStyle(extra).bottom` before the new `bottom` applies; compute it from `navTop + 8` / `16 + safe` or the bar rect, and publish again when it changes. Verify 360/768 at 100 and 200 %, with and without nav |
| F-3 | must-fix | *Bottom Bar DE*, *Bottom Bar Without Nav DE* | AC-11: targets ≥ 44 px | „Anzeigen“, „Abbrechen“ `size="sm"`: box and hit area 35.5 px; use a size that reaches 44 (e.g. `lg`, 48.5 in the next-step card) |
| S-1 | should-fix | *Secondary Disabled DE* story description | the text matches the mechanism | says the reason is „focusable“; the button is natively disabled (not focusable); the reason is its tooltip/title, as for the primary. Fix the sentence |
| N-1 | nit | `file-upload.component.scss` l. 161 | comment = rule | says „icon 1rem + gap 0.5rem“, rule is `calc(24px + 0.5rem)` |
| N-2 | nit | `lc-chat` announcer (pre-existing) | spoken text without markdown syntax | „Assistent: ## IT-Kosten … **3,1 …“: screen readers read the `#` and `*` |
| N-3 | nit | `lc-month-grid` month names | stand-alone names where a language needs them | the format form is genitive in some locales (ru „мар.“ vs „март“); fine for de/en, note in JSDoc or switch per locale |
| N-4 | nit | *Header End DE* | the story shows the one-line case too | `size="sm"` wraps at 360 and 1280; one line only through the `size` control (`lg`: baselines 38/38/38) |

**Verdict:** changes requested (F-1…F-3, S-1 in the same round; N-1…N-4 to the backlog unless fixed on the way).

## Round 2 — 2026-12-16, commit bd678fe (libs = ce46f69)

Storybook build of the developer reused (not stale). Logs and shots: `tmp/story-shots/085/r2-md`, `r2-ring`, `r2-shell`, `r2-misc`, `r2-proto` (`.log` next to each). Unchanged stories: the developer's `r2-after` compare (markdown 36/36 identical, chat = clock/caret as r1, app-shell known noise) accepted; libs unchanged since.

| AC / item | Result | Evidence |
|---|---|---|
| 10, 11 (F-2, F-3) | pass | toast frame = bar top from the bottom in 8/8: 360 299.5 / 581 (200 %), no nav 205.5 / 391; 768 180.5 / 420, no nav 98.5 / 294; toast ends 16 px above the bar (584.5 / 600.5), 32 px at 200 % (287 / 319); „Anzeigen“, „Abbrechen“ 48.5 px (95 at 200 %); doc = width |
| 16 (F-1) | pass | *Message Footer DE* 360 L/D: wrap 276, table 367, `word-break: normal`, doc 360, words whole; 1280: 1196 fits, no `tabindex`; *With Markdown* 360: 302 in 276 |
| 19, 20 (N-4) | pass | *Header End DE* 1280: slot y 16 on the title row (title y 18), × 44 at 1222; 360: slot under the heading (y 52), × at 302, doc 360; axe 0 |
| 37–39 (S-1) | pass | story text: reason = tooltip/`title`, natively disabled, no focus |
| 28–30 (N-3) | pass | *German*: „März 2026, fehlt“, „Sept. 2026, vorhanden, 3 Auszüge“; *Default* (en): „Mar 2026, missing“; axe 0 |
| N-1, N-2 | pass | comment „the file icon (24 px) and the row gap“ = rule; `chat-plain-text.ts` drops heading, emphasis, table pipes, link URLs |
| deviation: table tab stop | **approved** | `tabindex="0"` only while it scrolls (360: yes; 1280: none); ring 2 px `primary-500`, offset −2 (after the 1e-5 s transition): 4.37 L / 9.13 D on the chat ground, 4.18 / 7.58 on the head row ≥ 3:1; inside the wrapper, not clipped (shot `r2-ring/…message-footer-de--360-light`); axe 0. Written into design.md §3.4, §6 (change note r2) |
| other AC | pass | as round 1 |

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| F-4 | must-fix (owner: fix in 3.61.0) | `markdown.component.ts` step 7 task lists; *Default*, *GFM Features*, *Compact* (and chat messages with `- [ ]`) | WCAG 4.1.2: every `[role=checkbox]` has a name. Keep `role="checkbox"`, `aria-checked`, `aria-disabled="true"`; add `aria-labelledby` → the id of its `.lc-markdown__task-label` span. Ids are the parser's own (`[\w-]`, unique per `lc-markdown` instance and per render, two equal texts still distinct), re-added after the sanitizer like the heading ids (it drops `id`), and set in the `sanitize=false` path too. Name = the item's text („Write documentation“, „Completed item“), state checked / not checked, disabled. Not `aria-label` (the label would be read twice) and not the label inside the checkbox (its children are presentational: links would be lost). Accept: unit test computes the name (incl. a label with a link, two instances), axe 0 on those 3 stories at 360/1280 L/D, shots hash-identical to `r2-after` | axe `aria-toggle-field-name`: 4 + 3 + 4 nodes at 360 and 1280 (`r2-misc.log`), the span has no name |
| N-5 | nit (fix in this round) | *Message Footer DE* 360, chat tables | a figure stays on one line | „1,20 / Mio. / €“ on three lines in right-aligned cells. Add `.lc-markdown--chat .lc-markdown__cell--right { white-space: nowrap }` (chat only, other markdown stories unchanged). Prototype (`r2-proto.log`): table 367 → 454 in the 276 wrap (still scrolls, doc 360), height 265 → 147, every row one line |
| N-6 | nit (fix in this round) | `markdown.component.ts` `watchTableScroll` | the tab stop follows the table's width | only the wrapper is observed: a table that widens without the wrapper resizing (web font swap, image in a cell) keeps a stale `tabindex`. Observe the `<table>` too and mark its wrapper |

**Verdict:** changes requested (F-4 must-fix; N-5, N-6 in the same round). Round 3 checks: axe on the 3 markdown stories, the names, N-5 at 360 and `--compare` of markdown and chat stories against `r2-after`.

## Round 3 — 2026-12-16 (libs = e095d54 = HEAD 32483ac)

Storybook build of the developer reused (not stale). Own run: `tmp/story-shots/085/r3-rv` (+ `.log`), 16 shots with `--axe` and `--measure`. Developer compares re-checked by `diff -rq`: `r3-md` vs `r2-after` 36 / 36 identical; `r3-chat` 58 differ = the same clock/caret set as r2 (libs changed only in `markdown/` since).

| AC / item | Result | Evidence |
|---|---|---|
| F-4 | pass | *Default*, *Compact* 4, *GFM Features* 3 checkboxes at 360/1280 L/D: each `aria-labelledby` → one `.lc-markdown__task-label` (id count 1, ids unique), names „Implement core components“ … „Publish to npm“, „Completed item“, „Open item“, „Another open item“; `aria-checked` true/false, `aria-disabled` true, checkbox has 0 children; axe 0 (12 shots); shots byte-identical to `r2-after`. Link label, two instances, `sanitize=false`, forged ids: `markdown.task-name.spec` (9). Code: id re-added only from the checkbox right before the span; source escaped in step 2 |
| N-5 | pass | *Message Footer DE* 360 L/D: wrap 276, table 454, `tabindex=0`, height 147, 12 right cells `nowrap`, 0 on two lines, doc 360; 1280: 1196, no `tabindex`, shots identical to `r2-new`; *GFM Features* right cells `normal` (chat only). Shot `r3-rv/…message-footer-de--360-light`: „1,20 Mio. €“ one line |
| N-6 | pass | `watchTableScroll` observes wrapper + `:scope > table`, an entry re-marks its wrapper; `markdown.table-scroll.spec` +1 |
| other AC | pass | as round 2 |

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| F-5 | should-fix (owner rule: fix in this release) | `lc-markdown` step 8/9 lists; AC-16 story *Message Footer DE* (and the same answer in *Stop Streaming DE*) | nested lists render as nested lists: design.md §3.4 „Nested lists (r3)“, §8 *Nested Lists*, §9 F-5. The agent window shows model output, which nests lists routinely; the new `--lc-chat-content-list-indent` hook only means something with them | the indented line „  - davon Rechenzentrum 2027: 48.000 €“ renders as literal text „- davon …“ after the list (360 shot), not as an item; the list regexes are anchored at column 0. Pre-existing parser limit, made visible by the new story (my design missed it in §8) |

**Verdict:** changes requested (F-5 only; F-4, N-5, N-6 done). Round 4 checks: §9 F-5 row; markdown 9 stories `--compare` vs `r3-md`, chat vs `r3-chat`.

## Round 4 — 2026-12-16 (libs = fc459ba = HEAD a33ef42)

Storybook build of the developer reused (not stale). Own run: `tmp/story-shots/085/r4-rv` (+ `.log`): *Nested Lists* and *Message Footer DE*, 360/1280 L/D, `--axe` + `--measure`. Developer compares re-checked by `diff -rq`.

| AC / item | Result | Evidence |
|---|---|---|
| F-5 (§9 row) | pass | *Message Footer DE* 360/1280 L/D: „davon Rechenzentrum 2027: 48.000 €“ is an `li` in a `ul` (circle) inside the „Externe Beratung“ `li`; text x 90 = 72.5 + 17.5 (chat list indent), nested margin 0, top 19.6 px below the parent line; 0 `p` starting with „- “; doc 360 / 1280; axe 0 (3 `aria-prohibited-attr` incomplete, not 085's markdown) |
| *Nested Lists* | pass | 360/1280 L/D: level 1 x 40, level 2 x 64, level 3 x 88 (+ 24 each); markers disc › circle › square, `ol > ul` disc, `ul > ol` decimal; nested `ul` margin-top 4 px (0.25em); back-out to level 1 correct; nested tasks: checkbox x 64 under the parent label (64.8), label x 88.8, width 255.2 (360) / 1175.2 (1280), names kept; doc = viewport; axe 0 (8 shots). Shots `r4-rv/…nested-lists--360-light`, `--1280-dark` read: as §3.4 |
| markdown compare | pass | `r4-md` vs `r3-md`: 36 / 36 identical (no-indent HTML unchanged; *GFM Features* task rows unchanged) |
| chat compare | pass | `r4-chat` vs `r3-chat`: 62 differ = the 58 clock/caret shots of r3 + *Message Footer DE* × 4 (F-5, expected) + *Action Size Touch DE* / *Character Count From DE* 1280 D: 3 px, Δ 1 at the send button (box 1252–1262 × 523–534, pxdiff) = raster noise. *Stop Streaming DE* identical: it never held the indented answer (my r3 note was wrong; design.md change note r4) |
| deviation: task-item row rule (`:has()`) | **approved** | needed: a task `li` is a flex row, a nested list would sit beside the label. Built: wrap, `row-gap: 0`, label `flex: 1 1 0; min-width: 0` (long words still wrap through the root `overflow-wrap: anywhere`), list `flex: 0 0 100%` border-box; tasks without nested list unchanged (md compare identical). Fallback without `:has()`: list beside the label, accepted (kit precedent: card, tabs, alert, drawer). Written into design.md §3.4 (change note r4) |
| other AC | pass | as round 3 |

### Findings

None from 085. Follow-ups (route `queue`, owner cut-off „F-5 noch, dann Release“: older parser faults, not caused by 085, not fixed in 3.61.0, do not block):

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| FU-1 | should-fix (queue) | `lc-markdown` list parser | a flat `- a` followed directly by `1. b` ends the `ul` and opens an `ol` with „b“ | „1. b“ stays a text line (seen by the developer, build.md Round 4; predates 085) |
| FU-2 | should-fix (queue) | `lc-markdown` list parser | a list right after a paragraph line (no blank line between) is a `ul` with only `li` children | `<br>` elements inside the `<ul>` (invalid list content model; predates 085) |

**Verdict:** approved. F-4, N-5, N-6, F-5 done; FU-1, FU-2 go to the release's *Open items* as `queue`.
