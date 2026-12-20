# Review 087: chart axis labels, chat stop mode, aside/drawer/modal look hooks, aside under a scrolling header, headless file picker, read-only steps

## Round 1 — 2026-12-20, commit e105cda (libs/tools = gate commit 6c51359)

Screenshots: `tmp/story-shots/087/r1*` (own shots 320 · 360 · 375 · 1024 · 1280 · 1440, light · dark, FC); compare = developer's `tmp/story-shots/087/after` vs `baseline` (shots newer than every source file; `tally.py` re-run: 662 identical, 142 differ).

| AC | Result | Evidence |
|---|---|---|
| AC-1 | pass | `r1-nav.log`, all 12 phoneFrame stories × 320/360/375: frame 0–min(360, vw), floating bars gapR 16.0, docked bars 1–(frame−1), frame and document `scrollWidth = clientWidth` |
| AC-2 | pass | component untouched (cause was the story frame, design §1 A); bar heights 74 / 86 in `gates/nav.log` |
| AC-3 | pass | `gates/nav-fc.log` jumpsH 0, jumpsLines 0; weights 500 in every row |
| AC-4 | pass | numbers in the *Five Destinations* docs (build.md), none worse than design §1 |
| AC-5, AC-6 | pass | `r1-charts.log`: bar and stacked 360/1024/1280 L/D: ticks inside the host (left 2.5–15.8, right ≥ 16.5), plot x 40/47/76/98 = §3, gap tick → plot 6.0, host 294/366, card 328/400, document `sw = cw` |
| AC-7 | pass | `--compare` chart stories 0 differ; `chart-tick-band.spec` (24 short-label SVGs equal 3.62) |
| AC-8, AC-10 | pass | compat row ticks at x 92 (band 98) in the server HTML; `chart-text.spec` |
| AC-9 | pass | horizontal cards: left 3.5, right 2.7 inside the host |
| AC-11, AC-12 | pass | six *Wide Axis Labels (DE)* stories; line/area same bands, waterfall 50/50/76/98 (min 50), scatter 48/67/96/118 (title column 20); JSDoc present |
| AC-13 | pass | `r1-new.log` *Headless Picker DE*: host 0×0 `display: contents`, only child `input`, 0 `role=button`, 0 live regions, axe 0 |
| AC-14 | pass | `gates/picker.log`: `click()` synchronous in the button handler; unit spy. A real `filechooser` needs a trusted click (not possible from a measure) |
| AC-15…AC-19 | pass | `file-upload.picker.spec` (13); file-upload stories 0 differ; two `checks` payloads gain `message` (stated reason) |
| AC-20, AC-21 | pass | 0 buttons/tabindex, one `aria-current` (`gates/pipe.log`), axe 0 at 360/1024/1280 L/D |
| AC-22 | pass | weights 500 / 600 (current) in L, D and FC (`r1-fc.log`); sr „, erledigt“ / „, done“; check glyph in FC |
| AC-23 | pass | one row, nothing clipped, `sw = cw` at 320/360/1024/1280 L/D, 200 %: 4 rows × 1 column, no page scroll; label alignment fails design §3 (finding 1) |
| AC-24 | pass | labels 17.74 / 7.56 L, 17.29 / 12.17 D; nodes 4.37 / 4.83 L, 9.95 / 7.31 D |
| AC-25 | pass | only `pipeline--all-statuses` differs (pending border, design §2) |
| AC-26…AC-29 | pass | `r1-new.log` *Stop Active DE*: „Antwort stoppen“ 44×44 at 360, 32×32 at 1024/1280, enabled, textarea disabled, no typing, cursor `display: none`, no badge, axe 0 |
| AC-30, AC-31 | pass | `gates/aside.log`: hook 0px → last child bottom 900; unset 24/40/80 top, 40 bottom |
| AC-32…AC-34 | pass | `r1-new.log` *Tool Drawer With Chat* 360/1024/1280 L/D: `background-image: none`, heading text x 16, messages x 16, × slot end 16 (box 44, −6 margin); drawer stories 0 differ except a 3 px ring flake |
| AC-35, AC-36 | pass | *Sheet With Chat DE*: body padding 0, heading 16, messages 16, panel `sw = cw` |
| AC-37…AC-39 | pass | `gates/aside.log` top 64/34/32/0/0, bottom 900 at 1280/1440/1920 L/D; scrolled story: column 0–900 (`r1-aside`) |
| AC-40 | pass | pixel rows 63 (header) / 64 (head) at x 1100/1250: #f6fafb = #f6fafb (L), #0f1c26 = #0f1c26 (D), 1280 and 1440 |
| AC-41 | pass | JSDoc `@default` on `activeStep`, `statusLabels`, `stopActive`, `surface` ×2, `bodyPadding`; argTypes with `description` + `table.defaultValue`; `variant` options include `'picker'`; types exported |

**Compare diffs explained:** 12 bottom-nav (frame, designed), `pipeline--all-statuses` (pending border, designed), *Docked Agent Window DE* (block hook 0, designed). Noise checked by crop: chat clocks (x 1182–1251 / 262–331) plus a late image in *Keyboard Focus* 360 L and 24 antialias px in *With File Upload*; app-shell sidenav pills / toasts / icon antialias; drawer *Filter Panel* ring.

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| 1 | must-fix | `lc-pipeline` horizontal, every step whose node has no icon (pending); *Progress*, *Progress (DE)* 320–1280 L/D/FC, also *All Statuses* | every label top 8 px below its node (md) / 12 px (sm), all labels on one line (design §3 „label top 8 below node“) | pending labels 14 px below (md, +6) and 14 px (sm, +2): two of four labels in ST-11's story sit visibly lower (`r1-pipe.log`: marker 34 vs 28, 26 vs 24). Cause: `.lc-pipeline__node` is `inline-flex` in a block marker; an empty inline-flex box takes its baseline at its bottom edge and grows the line box. Fix: `vertical-align: top` on `.lc-pipeline__node` (keeps marker 28 md / 24 sm for every state, so *Horizontal*, *Compact*, *Vertical* stay hash-identical; only pending labels move up). Add a spec pin (label top − node bottom equal across states) and name the 6 px move in the changelog. |
| 2 | nit | *Stop Active DE* 360 (story) | the run's own working message („Ich lese die Auszüge …“), the reason for `stopActive`, is visible | history `scrollTop` 4 of 45: the message is below the fold. Give the story chat more height or one message less. Backlog: every chat story starts short of the bottom at 360 (*Default* 215/236, *Streaming* 316/337; pre-existing initial scroll). |
| 3 | nit | `lc-pipeline` forced colours (pre-existing) | connectors visible | connectors are `background-color` and vanish in FC; nodes, check and dashed border still carry the state. Backlog: `forced-color-adjust` or a border line. |
| 4 | nit | *Headless Picker DE* (story) | trigger ≥ 44 px (kit rule) | „Auszüge wählen“ `lc-button` md 157.6×42 (lc-button md height, pre-existing); `size="lg"` in the story would show the recommended trigger. |

**Verdict:** changes requested (finding 1).

## Round 2 — 2026-12-20, libs/tools = gate commit 109ecc7 (HEAD b885039)

Storybook rebuilt once (a spec file was newer than the build; `tmp/087/r2rev/build-storybook.log`). Measures and shots: `tmp/087/r2rev/*.log`, `tmp/story-shots/087/r2rev-{pipe,fc,chat,probe*,picker,gap}`. Opened 9 shots.

| AC / r1 finding | Result | Evidence |
|---|---|---|
| r1-1 must-fix (pending label 6 / 2 px low) | pass | `pipe.log` *Progress*, *Progress DE*, *All Statuses* 360/1024/1280 L/D: every step marker 28, label top − node bottom 8 (md); sm 24 / 12; label-top spread 0 in every pipeline; `sw = cw` |
| AC-20…AC-23 | pass | one `aria-current` per pipeline, weights 500 / 600 (current), one row at 360 (shots *Progress DE* 360 L, *Progress* 1280 D) |
| r1-3 nit (FC connectors) | pass | `fc.log` 360/1280 L/D, 4 stories: every connector `CanvasText` (rgb 0,0,0 in light, 255,255,255 in dark), 2 px md / 1 px sm, label spread 0; *Vertical* unchanged (29.2 × 2). Shots *Progress DE* 360 D-FC, *All Statuses* 360 L-FC: lines, check, dashed pending visible |
| r1-2 nit (chat ends at the latest message) | pass | `chat.log` 25 stories × 360/1280: every history `scrollTop = scrollHeight − clientHeight` (*Default* 236/236, *Streaming* 337/337, *Stop Active DE* 45/45, *Message Status* 82/82, *History Region DE* 449/449, *Message Footer DE* 475/475). Shot *Stop Active DE* 360: „Ich lese die Auszüge … (Schritt 2 von 4 …)“ visible above the composer |
| Follow-on-resize behaviour | pass with finding 1 | `probe2.log` 360/1280: history 80 px narrower at the bottom → follows (*Default* 338/338, *Streaming* 459/459); scrolled up (0) and narrowed → stays 0; history 60 px shorter at the bottom → follows; thread grown while scrolled up → not moved. Ranges < 32 px count as "at bottom" (existing threshold; *Message Status* 1280 21/21), acceptable |
| r1-4 nit (picker trigger) | pass | *Headless Picker DE* „Auszüge wählen“ 187.2 × 48.5 at 360 and 1280; axe 0 violations L/D (`picker.log`); host `display: contents` |
| Compare | pass | chat r2rev vs developer `r2`: 20 identical, 30 differ = only the `new Date()` stories (known noise, `project_visual_pitfalls`) |

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| 1 | should-fix (release wording) + follow-up `queue` | `lc-chat` follow-on-resize; changelog draft *Fixed* and the code comment (chat.component.ts l. 560–564) | "a reader at the bottom stays at the bottom … or an image loads" | Only a size change of the **history box** is followed. `.lc-chat__thread` is `flex: 1 1 auto; min-height: 0`, so it is clamped to the history height (*Default* 360: thread 313 px, content 565 px) and its `ResizeObserver` never fires when content grows: a last message growing 120 px (image load) at the bottom left the reader 120 px short (`probe3.log`, all 5 stories, 360/1280). Release: drop "or an image loads" from the *Fixed* entry ("when the history narrows or gets shorter after the first render"). Follow-up: observe the turns (e.g. the last message) instead of the clamped thread, or let the thread grow (`min-height: auto`, re-check *Bottom Anchored*), plus a spec that grows real content. Not an 087 regression: content growth was never followed before. |
| 2 | nit (backlog, pre-existing) | *All Statuses* story 360 | labels separated | „Complete“ ends at 81.2, „Current“ starts at 83.2: 2 px, read as „CompleteCurrent“ (same in the 087 baseline). Shorter labels or `size="sm"` in the story at 360. |

**Verdict:** approved. No must-fix; finding 1's wording goes into the release, its behaviour and nit 2 are follow-ups.

## Round 3 — 2026-12-20, libs/tools = gate commit 47c464d (HEAD fae7b47, `git diff --quiet 47c464d -- libs tools` holds)

Storybook build current (story-shots did not refuse). Own probe `tmp/087/r3rev/m-grow2.js` → `grow2.log` (*Default*, *Streaming*, *History Region DE* × 360/1024 dark); developer's `tmp/087/r2/grow.log` (5 stories × 360/1280 light) read. Opened 0 shots (no visual change: r2 → r3 compare = timestamp bands and a caret only).

| r2 finding | Result | Evidence (scrollTop / max) |
|---|---|---|
| r2-1 should-fix: follow a turn that grows on its own | pass | At the bottom: first turn +80 px → follows (*Default* 360 316/316, *Streaming* 1024 255/255); last turn +120 px → follows (436/436, 375/375, *History Region DE* 360 649/649); both shrink → 236/236, 175/175, 449/449. Scrolled up 100 px, last turn +120 px → not moved (336/556, 275/495, 549/769). Developer: scrolled to 0 → stays 0 when the range ≥ 32 px; < 32 px counts as bottom (existing `AT_BOTTOM_THRESHOLD`, accepted r2) |
| Code (chat.component.ts l. 560–590) | pass | `ResizeObserver` on history, thread and each thread child; `MutationObserver` (childList) adds / removes turns; both disconnect on destroy; zone-free; guarded for SSR (`typeof ResizeObserver`) |
| Spec | pass | `chat.follow-resize.spec` 8 tests: 120 px growth at the bottom / scrolled up, added and removed turns, typing row, destroy |
| Changelog *Fixed* (build.md draft) | pass | Names history resize and "a turn grows on its own (an image or a Markdown block loads)", 21–41 px and 120 px, "a reader who scrolled up is never moved" = measured behaviour |

### Findings

None new. Open, routed `queue` (owner cut-off 2026-12-20, older than 087): r2 nit 2 (*All Statuses* labels 2 px apart at 360); the history's 16 px bottom padding missing from the scroll range (build.md §Round 2 fix, follow-up).

**Verdict:** approved for 3.63.0.
