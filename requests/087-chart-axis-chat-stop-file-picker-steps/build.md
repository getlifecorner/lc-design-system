# Build 087: chart tick bands, chat stop, headless file picker, read-only steps, plain drawer/modal, aside under a scrolling header

- **Branch:** `feat/3.63-chart-axis-chat-stop-file-picker-steps`
- **Commit:** `feat(charts): request 087 — …` (one commit; gates: see Gates)

## Files changed (`libs/angular-ui-kit/src/` unless noted)

| Piece | File | Change |
|---|---|---|
| A | `lib/bottom-nav/*.{scss,ts,stories.ts}` | FC current label: underline 2 px / offset 3 px, no bold; phoneFrame `min(360px, 100%)` + `layout: 'fullscreen'` on 11 stories; n1–n3 docs |
| B | `lib/internal/chart/chart-text.ts` (new), `index.ts`, `waterfall-chart/waterfall-labels.ts` | 067 em table moved here; `estimateTextWidth`, `tickBandStart/End`, `readSvgTextFontPx`; waterfall re-exports unchanged |
| B | `lib/{bar,stacked-bar,line,area,waterfall}-chart/*.component.ts`, `scatter-plot/*.component.ts` | left band = max(min, ceil(1.04·widest)+6) from formatted ticks; horizontal bar/stacked end bands; JSDoc of `width`/`formatValue` |
| B | six `*.stories.ts` | *Wide Axis Labels (DE)* (4 cards, bar/stacked + horizontal card) |
| C | `lib/file-upload/*` | `variant="picker"` (host `display: contents`, no zone), `FileUploadRejection.message` in every variant, per-pick checks, destroy guard |
| D | `lib/pipeline/*` | `activeStep`, `statusLabels` (`PipelineStatusLabels`), progress mode (`aria-current`, sr word, no buttons, weights 500/600, `< 16rem` stacks), pending border `--color-field-border` |
| E | `lib/chat/chat.component.ts`, stories | `stopActive`; stop button enabled under `disabled`; focus fallback to the history region |
| F/I | `lib/app-shell/app-page.component.{ts,scss}`, `app-shell.stories.ts` | `--lc-app-page-aside-padding-block`; `asideFill` column follows a non-sticky header's visible bottom (≥ 1280, browser only); recipes *Docked Agent Window DE* / *…Scrolled DE* |
| G | `lib/drawer/*` | `surface` (`DrawerSurface`), `--lc-drawer-header-padding-inline`; *Tool Drawer With Chat* |
| H | `lib/modal/*` | `surface` (`ModalSurface`), `bodyPadding` (`ModalBodyPadding`); *Sheet With Chat DE* |
| — | new specs | `chart-text` 10, `chart-tick-band` 9, `chat.stop-active` 10, `drawer.surface` 4, `modal.surface` 6, `file-upload.picker` 13, `pipeline.progress` 8, `app-page.aside-header` 8; `theme-contrast.spec.ts` 3.63 block |
| — | `tools/compat/…` | `probe-363.ts`, `home.{ts,html}`, 3 `EXPECT_IN_HTML` rows (chart tick x = 92, picker host, pipeline `aria-current`) |

**Changed existing assertions (stated reason in each spec):** `bottom-nav.narrow-label` FC pin (AC-3, underline instead of bold); `drawer.close-target` + `drawer.header-end` (AC-33: values read the hook, defaults equal 1.25rem / `calc(3.25rem + 12px)`); `app-page.aside-padding` (AC-30: block hook with the 3.62 fallbacks); `file-upload.image` variant-union pin (+`'picker'`); `file-upload.checks` two `toEqual` rejection payloads gain `message` (design §2 "set in every variant"; AC-19's "unmodified" cannot hold with that field, the codes and order are unchanged).

## Acceptance criteria

| AC | Covered by |
|---|---|
| 1, 2 | `gates/nav.log`: *Five Destinations*, *Floating*, *Overflow More* 320/360/375/768: gapR 0 (16 px), bar 74 (86 at 320, two-line label as 3.62) |
| 3 | `gates/nav-fc.log` forced colours, 3 stories × 320/360/768 × L/D: jumpsH 0, jumpsLines 0; spec pin |
| 4 | *Five Destinations* docs: n1 2.8/5.8, 320 without `lang` 3.4, raw German 5.9/19.2/24.2 (design re-measure; min gap 6.4–7 in `nav.log`) |
| 5, 6, 9, 11, 12 | `gates/ticks.log`, six stories 360/1280 L/D: leftOver ≤ −2.5, rightOver ≤ −2.7, gap tick → plot 6.0 everywhere, host/card widths 294/328 and 366/400 (unchanged), `sw = cw`; `chart-tick-band.spec` bands 40/47/76/98 (waterfall min 50) |
| 7 | `chart-tick-band.spec`: 24 short-label SVG hashes captured on 3.62.0 equal; `--compare` all chart stories: 0 differ |
| 8, 10 | `chart-text.spec` (empty, wide, narrow, 16 chars, „1.250.000“, U+2212, U+202F); compat row x = 92 in prerendered HTML |
| 13–18 | `file-upload.picker.spec` (13: no zone/tab stop, codes + order, per-pick payload, `maxFiles` per pick, same file twice, `disabled`, destroy, axe); `gates/picker.log`: host 0×0 `contents`, only child `input`, `visibility: hidden`, `click()` synchronous in the button handler, axe 0 |
| 19 | all file-upload specs green (two payloads gain `message`, see above); `--compare` file-upload stories: 0 differ |
| 20–23 | `pipeline.progress.spec` (8); `gates/pipe.log` *Progress (DE)* 320/360/1024/1280 L/D: one row, `sw = cw`, one `aria-current`, 0 buttons, weights 500 / 600 (current), sr „, erledigt“; root 200 %: 4 rows × 1 column, no page scroll |
| 24 | `theme-contrast.spec` 3.63 block; measured label ink 17.74/7.56 (L), 17.29/12.17 (D); node border 4.37/4.83 (L), 9.95/7.31 (D) |
| 25 | stepper/steps/pipeline specs unmodified; `--compare`: only `pipeline--all-statuses` differs (pending node border, designed) |
| 26–29 | `chat.stop-active.spec` (10); `gates/edges.log`/`picker.log` *Stop Active DE*: button 44×44 at 360, 32×32 at 1024/1280, enabled, „Antwort stoppen“, input disabled, no typing/visible cursor/badge, axe 0 |
| 30, 31, 37–40 | `app-page.aside-header.spec` (8) + `aside-padding.spec`; `gates/aside.log` recipe and *Aside Fill With Chat DE* 1280/1440/1920 L/D: column top 64/34/32/0/0 = max(0, header bottom) at scroll 0/30/32/600/end, bottom 900, recipe last child 900 (padding 0/0), unset 24/40/80 top, 40 bottom; `app-page.aside-fill.spec` unmodified |
| 32–36 | `drawer.surface` + `modal.surface` specs; `gates/edges2.log` both stories 360/1024 L/D + FC: heading, × slot end, messages and composer all 16 px from the panel's inner edge, `background-image: none` |
| 41 | JSDoc `@default` on every new input/hook; argTypes; `test:tools` 26/26 (manifest) |

## Gates

All gates ran on commit `6c5135971e4a590deda7fa973f9b11bafc71efe6` (later agents skip a gate while `git diff --quiet 6c5135971e4a590deda7fa973f9b11bafc71efe6 -- libs tools` holds).

| Gate | Result |
|---|---|
| `npx nx run angular-ui-kit:test` | 480 suites, 8736 passed + 8 skipped (`tmp/087/gates/test.log`) |
| `npx nx run angular-ui-kit:lint` | 0 errors, 159 warnings (= 3.62 baseline) |
| `npx nx run angular-ui-kit:build` | green |
| `npm run test:tools` | 26/26 |
| `npx nx run angular-ui-kit:build-storybook` | green, no preview failure |
| Story screenshots | `tmp/story-shots/087/after` (`--compare` 804 baseline shots: 662 identical, 142 differ, see below); new stories `tmp/story-shots/087/build/` |
| `node tools/compat/check-angular-majors.mjs --only=22` | PASS Angular 22.3.4: install, build + prerender, all EXPECT_IN_HTML rows incl. the 3 new ones (`tmp/087/gates/compat.log`) |

**Compare (`tmp/087/gates/cmp-*.log`, `tally.py`):** expected: 12 bottom-nav phoneFrame stories (68 shots, frame layout), `pipeline--all-statuses` (4, pending border), *Docked Agent Window DE* (6, recipe sets the block hook to 0). Noise (crop-checked): 14 chat stories (timestamps + late image), app-shell *Full Height Nav* (4) / *Toasts* (2) / *Bottom Bar DE* (1, 7×25 px icon antialias at 360 dark), drawer *Filter Panel* 1280 light (3 px of the close ring). Charts, file-upload, steps/stepper, modal: 0 differ.

## Deviations from the design

None in API or values. Two notes for the review: the scatter title column (20 px) is added only when `yAxisLabel` is set (design §3 formula); `file-upload.checks.spec` changes as stated above.

## Round 1 fixes (review.md r1; owner 2026-12-20: nits 2–4 fixed here, none to the backlog)

| # | Change | Proof |
|---|---|---|
| 1 must-fix | `pipeline.component.scss`: `vertical-align: top` on `.lc-pipeline__node` | `tmp/087/r1/pipe-jobs.mjs` 320/1280: marker 28 / label top − node bottom 8 (md), 24 / 12 (sm) for complete, current, warning, error, pending in *Progress*, *Progress DE*, *All Statuses*, *Horizontal*, *Compact*; *Horizontal*, *Compact*, *Vertical* hash-identical to r1 (360/1280 L/D); new pin in `pipeline.progress.spec` |
| 2 nit | `chat.component.ts`: a `ResizeObserver` on the history and its thread scrolls to the bottom when they resize **while the reader is at the bottom** (cause: Storybook's 1 rem padding arrives after the first render, the history narrows 358 → 326 px, turns re-wrap, no scroll event; under reduced motion the first scroll had already run). No story change needed | reduced-motion trace (`tmp/087/r1/chat-jobs2.mjs`) 360: *Default* 236/236 (was 215), *Streaming* 337/337 (316), *Stop Active DE* 45/45 (4); story-shots measure *Message Status* 82/82 at 360, 21/21 at 1280; new `chat.follow-resize.spec` (4) |
| 3 nit | `pipeline.component.scss`: in forced colours connectors `forced-color-adjust: none; background-color: CanvasText` (3 classes: beats the 2-class status fills) | FC 360 L/D *Progress DE*, *All Statuses*, *Vertical*: every connector `rgb(0,0,0)` 2 px (1 px sm), visible in `tmp/story-shots/087/r2-fc/`; spec pin |
| 4 nit | `file-upload.stories.ts` *Headless Picker DE*: trigger `size="lg"` | 187.2 × 48.5 at 360 and 1280 |

**Gates r1** on commit `109ecc71823d12170cd1d0824b8c1c75d196c99a` (skip while `git diff --quiet 109ecc7 -- libs tools` holds): Jest 481 suites, 8742 passed + 8 skipped (+1 suite `chat.follow-resize` 4, +2 pipeline pins; no existing assertion changed) · lint 0 errors, 159 warnings · build green · build-storybook green · compat `--only=22` PASS 22.3.4 (`tmp/087/r1/*.log`) · test:tools not rerun (tools/ unchanged, no new input or story).

**Compare r1 → r2** (`tmp/story-shots/087/r2` vs `r2-base` = r1 `after` + `build`, 41 ids × 360/1280 × L/D, `tmp/087/r1/cmp-{a,b}.log`, `tally.py`): 82 identical, 82 differ. Designed: pipeline *All Statuses*, *Progress*, *Progress DE* (pending labels 6 / 2 px up), *Headless Picker DE* (lg button), chat stories whose history now ends at the bottom (13 stories at 360 incl. *Stop Active DE*, *Stop Streaming DE*, *History Region DE*, *Message Footer DE*, *Action Size Touch DE*; *Message Status* also at 1280). Noise (bbox = timestamp column x 1182–1251 / 262–331 / 939–1008, or no scroll range): the remaining chat 1280 shots, *Multi User* (no scroll at 1280), *Keyboard Focus*, *With File Upload* (scroll range 0), *With Diff Viewer*, *With Markdown*. Drawer, modal, app-shell chat recipes: identical.

## Round 2 fix (review.md r2-1; owner 2026-12-20: in 3.63.0)

| # | Change | Proof |
|---|---|---|
| r2-1 should-fix | `chat.component.ts`: the follow `ResizeObserver` also observes every thread child (turns, typing row); a `MutationObserver` (childList) on the thread observes added and unobserves removed ones. Chosen over `min-height: auto` on the thread: no CSS change, so no rendering change (the clamped thread drops the history's 16 px bottom padding at the scroll end; that is pre-existing, see follow-up). Code comment and changelog *Fixed* now name what is followed | `chat.follow-resize.spec` 4 → 8: a last turn that gains a 120 px image (`fireFor` fires only for an observed element; scroll range from the turns' heights) keeps a reader at the bottom at the bottom, a reader at 100 stays at 100, a turn added later is observed and a removed one not, the typing row is observed. Changed assertion: the target list gains the turns (own 3.63 spec, not released). Browser, designer's probe3 + scrolled-up step (`tmp/087/r2/grow.log`), 5 stories × 360/1280: last turn +120 px at the bottom → *Default* 356/356 (r2: 236/356), *Streaming* 457/457, *Stop Active DE* 165/165, *Message Status* 202/202 / 141/141; scrolled to 0, +120 px → stays 0 wherever the range was ≥ 32 px (ranges < 32 count as bottom, existing threshold) |

**Compare r2 → r3** (`tmp/story-shots/087/r3-cmp` vs `r2`, 33 chat/drawer/modal/app-shell ids × 360/1280 × L/D, `tmp/087/r2/cmp-ids-a?.log`, `tally2.py`): 80 identical, 52 differ, all timestamp text bands only (x 1181–1251 / 261–331 / 938–1008, plus the agent time at x 74–88 in *Message Status*, *Multi User*) and the composer caret in *With Markdown*; no row shift, so no scroll change.

**Gates r2** on commit `47c464d4028ec5a294dd77adfecab2326b5e00dd` (skip while `git diff --quiet 47c464d4028ec5a294dd77adfecab2326b5e00dd -- libs tools` holds): Jest 481 suites, 8746 passed + 8 skipped (+4 in `chat.follow-resize`; avatar.status-dot and file-upload.image lost to a worker SIGSEGV in the full run, rerun alone: 18 + 24 passed) · lint 0 errors, 159 warnings · build green · build-storybook green (`tmp/087/r2/*.log`) · test:tools and compat not rerun (tools/ unchanged; the change runs only in the browser after render, no prerendered HTML changes).

**Follow-up for the inbox (pre-existing, owner: not in this round):** `lc-chat` with overflowing turns ends 16 px early: the thread is clamped (`min-height: 0`), so the history's bottom padding is not part of the scroll range (*Default* 360: scrollHeight 581 = 16 top + 565 content, no bottom padding).

## Changelog draft

### Added
- **`lc-file-upload variant="picker"`** (life-os ST-10): draws nothing; your own button calls `open()` in its click handler, so the native picker opens in the same tap. `accept`, `maxSizeBytes`, `maxFiles` (per pick) and `rejectEmptyFiles` check as in the zone; `filesSelected` carries only this pick's accepted files. New **`FileUploadRejection.message`** in every variant: the localized sentence from `rejectionLabels` („Diese Datei ist zu groß.“), so a page no longer copies the defaults.
- **`lc-pipeline activeStep` and `statusLabels`** (read-only progress): one step has `aria-current="step"`, in the prerendered HTML; a done step has a check and the word „done“ / „erledigt“ for screen readers; no buttons. Four German labels fit one row at 320 px; below 16 rem (e.g. 200 % text) the steps stack. Contrast light / dark: labels 17.74 / 17.29 (pending 7.56 / 12.17), markers ≥ 4.37.
- **`lc-chat stopActive`**: with `stoppable`, the send button is the stop button while your own run works, and stays enabled when `disabled` locks the field (44 px at 360, 32 px at 1280). Enter sends nothing and keeps the text.
- **`lc-drawer surface="plain"` and `--lc-drawer-header-padding-inline`** (fragen row 17): only `--color-surface`; at `16px` heading, × and a chat inside share one 16 px edge. **`lc-modal surface="plain"` and `bodyPadding="none"`**: a chat fills the sheet edge to edge (16 px edges measured at 360 and 1024).
- **`--lc-app-page-aside-padding-block`**: both block paddings of the right column from 1280 px (default 3.62's 24–80 / 40 px).

### Changed
- **Chart tick bands follow the labels** (`lc-bar-chart`, `-stacked-bar-chart`, `-line-chart`, `-area-chart`, `-waterfall-chart`, `-scatter-plot`): the left band is the widest formatted tick + 6 px (40 / 47 / 76 / 98 px for „3 M“ / „3,0 Mio.“ / „3 Mio. Tokens“ / „3.000.000 Tokens“), computed from the strings, so prerendered HTML is right. The plot narrows; host size and viewBox stay. Short labels render byte-identical to 3.62. Horizontal bar charts keep the first and last value tick inside.
- **`lc-app-page asideFill` under a header that scrolls away**: the column starts at the header's visible bottom (64 → 0 px while scrolling) instead of leaving a gap. Sticky header, no header and `--lc-app-page-aside-top` as before.
- **`lc-bottom-nav` in forced colours**: the current label is underlined (2 px), not bold, so selecting an item no longer changes the bar's height (086-n4).
- **`lc-pipeline`**: the pending node's dashed border is `--color-field-border` (3:1 on the surface).

### Fixed
- Bottom-nav stories: the phone frame no longer overhangs at 320–375 px (086-s1).
- **`lc-pipeline`: a pending step's label sat 6 px lower** (2 px at `size="sm"`) than the others, because its empty node grew the line. Every label now starts 8 px (sm 12 px) below its node; complete, current, warning and error steps are unchanged.
- **`lc-pipeline` in forced colours**: the connector lines vanished (they were fills); they now draw in the system text colour.
- **`lc-chat` stays at the latest message when the history or a turn resizes**: when the history narrows or gets shorter after the first render (late page padding, a drawer, a turned phone) or a turn grows on its own (an image or a Markdown block loads), a reader at the bottom stays at the bottom; at 360 px the stories ended 21–41 px short of the last turn, and a last turn growing 120 px left the reader 120 px short. A reader who scrolled up is never moved.

### Compatibility
- No API breaks; every new input is optional and renders as before when unset. Check visual baselines of pending pipeline steps (label 6 px higher, dashed border), pipelines in forced colours, chats whose history or last turn resized after the first render (now scrolled to the end) and charts whose tick labels are wider than 34 px.
