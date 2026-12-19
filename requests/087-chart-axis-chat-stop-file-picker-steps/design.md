# Design 087: chart axis labels, chat stop mode, aside/drawer/modal look hooks, aside under a scrolling header, headless file picker, read-only steps, bottom-nav story frame

- **Status:** ready
- **Spec:** [spec.md](spec.md) — AC-1 … AC-41. AC-12 is in scope without a cut line (owner decision 2026-12-19 23:29, log.md: all charts stay, nothing is moved out). Measures: `tmp/087/*.log`, `tmp/087/*.js`; shots `tmp/story-shots/087/design/`; baselines `tmp/story-shots/087/baseline` (3.62.0 = `main` 69c6af9; 804 shots: 16 bottom-nav 320/360/1280, 41 charts + 76 file-upload/pipeline/stepper/steps/chat/drawer/modal 360/1280, 30 app-shell 360/1280/1440/1920 with an 800 ms wait; all L/D). Known flakes (chat clocks, app-shell sidenav pills): see the review memory before calling a diff a change.

## 1. Approach

| Piece | Decision and cause (measured on 3.62.0) |
|---|---|
| A cause (AC-1) | **Story only.** `phoneFrame` is a fixed `width: 360px` box inside the padded canvas (16 px): it spans x 16–376, so at 320/360/375 the viewport cuts its right border and the bar (33–359) reaches the cut (`nav1.log`). The bar keeps 16 px to the frame's inner edge (gapR 0 = 16 px). Fix: every `phoneFrame` story gets `layout: 'fullscreen'` and the frame `width: min(360px, 100%)`: 360 → frame 0–360, bar 17–343, items 61.6 (as today); 320 → frame 0–320, bar 17–303, items 53.6. AC-2 holds by measurement (component untouched). |
| A AC-3 (086-n4) | Forced colours: the bold current label re-wraps „Dokumente“ (61.6 px column: bar 74 → 86, `fc-now.log`, jumps 1 in *Five Destinations* and *Overflow More*). Fix: in FC the current label keeps weight 500 and gets `text-decoration: underline 2px; text-underline-offset: 3px` (width-neutral, CanvasText). Injected prototype: 0 height and 0 line-count jumps at 320/360/768 L/D in all three stories (`fc-fix.log`). The pinned FC regex in `bottom-nav.narrow-label.spec.ts` (l. 60–62) changes with this reason. |
| A AC-4 (086-n1…n3) | Re-measured with the cycle probe (`nav-cycle.js`, advance-box gaps, every item made current): n1 EN 5 items 360 gap **2.8** (unchanged), 375: 5.8; n2 EN 320 no `lang`: lines `12211`, gap 3.4, mid-word break stays; n3 lazy German raw (soft hyphens removed) 320/360/375: gaps **5.9 / 19.2 / 24.2**, 0 jumps. No value worse; all three stay accepted limits (*Known*), new numbers in the story docs. |
| B charts | One shared helper `internal/chart/chart-text.ts`; the band comes from the **formatted ticks**, never from the DOM: `band = max(MIN, ceil(1.04 × estimate) + 6)`. The estimate is the 067 em table (moved out of `waterfall-labels.ts`, re-exported there unchanged) at 10 px; measured headless the real ink is 1.009–1.022 × the table (`ticks.log`), so 1.04 keeps it conservative and the hydrated SVG equals the server SVG (AC-8: 0 px move). After render the chart reads the tick font size once (`getComputedStyle` of a tick, as the waterfall does) and estimates at that size (200 % text widens the band). Every existing story keeps its band (widest: „100%“ 25.4 → 40, waterfall „60000“ 33.1 → 50). **AC-12 is in scope (owner, no cut line):** line/area are the bar change; waterfall passes its band into `layoutWaterfallLabels` instead of `PLOT_PAD_LEFT`; scatter adds the 20 px title column. |
| C picker | **`variant="picker"` on `lc-file-upload`**, not a directive: the variant already says what the component draws (`dropzone`, `image`), and `open()`, the checks, `rejectionLabels` and the outputs are reused as they are. A directive on `lc-button` would add a second input element, a second set of checks and outputs on another entry. The rejection payload gets `message` (AC-16). |
| D steps | **State-aware `lc-pipeline` with `activeStep`.** It is already read-only, compact, label under the node, a check on done nodes, and four German labels fit one row at 320 px (md: columns 66, widest „Wählen“ 48.7 px; sm: 69 / 42.5; `pipe-*.log`). `lc-stepper` is a button list whose row needs ≈ 500 px for four labels (indicator 32 + gap 12 + label, connectors ≥ 48); `lc-steps` is a 48 px website list. |
| E chat | `stopActive` joins `isStreaming` as a source of stop mode; only `stopActive` keeps the button enabled under `disabled`. |
| F, I aside | Hook `--lc-app-page-aside-padding-block`. Inside `lc-app-shell` every `lc-header` scrolls away, also the default sticky one: its sticky box is held by the header slot (measured: `.lc-header` `position: sticky`, bottom −536 at scroll 600, `aside-st` probe), so AC-38's "sticky header" case is the same bug. Fix in `lc-app-page` (asideFill, browser, ≥ 1280 px): it writes the header's **visible** bottom on its own host as `--_lc-app-shell-header` (overrides the shell's height for the page subtree only), so the pinned `--_aside-top` rule and its spec stay. A header that really stays keeps its height (3.62). |
| G, H | `surface: 'gradient' \| 'plain'` on drawer and modal, `bodyPadding` on modal, `--lc-drawer-header-padding-inline`. No `--lc-modal-header-padding-inline`: the head already follows `--lc-density-padding-md`, and the chat hooks can take the same token (AC-36). |

## 2. Public API

| Kind | Name | Type | Default | Description (JSDoc) |
|---|---|---|---|---|
| — | bar, stacked-bar, line, area, waterfall, scatter | — | — | No new input. JSDoc of `width` and `formatValue` (and `yAxisLabel` on scatter) adds: "The left band follows the widest formatted tick (3.63): a tick label never leaves the chart box; the plot shrinks instead." |
| internal | `estimateTextWidth(text, fontPx)` · `tickBandStart(labels, min, fontPx?)` · `tickBandEnd(label, min, fontPx?)` | `number` | — | `internal/chart/chart-text.ts` (no semver). Start: `max(min, ceil(1.04·max est) + 6)`; end (centred tick): `max(min, ceil(1.04·est / 2))`. Empty strings count 0. Table adds U+00A0 and U+202F (= space 0.282) and U+2212 (= „+“ 0.636). |
| type | `FileUploadVariant` | `'dropzone' \| 'image' \| 'picker'` | — | `'picker'` (3.63, ST-10): draws nothing but the hidden native input. Your own button calls `open()` in its click handler; `accept`, `maxSizeBytes`, `maxFiles` (with `multiple`) and `rejectEmptyFiles` check as in the zone. Each pick stands alone: `filesSelected` carries only that pick's accepted files and `maxFiles` counts within the pick. `hint`, `fileStates`, `showRejections` and the list labels are not used. |
| field | `FileUploadRejection.message` | `string` (optional in the type, always set) | — | The localized sentence (3.63): `rejectionLabels` over the English defaults, `{max}` filled, without the file name („Diese Datei ist zu groß.“). Set in every variant. |
| input | `PipelineComponent.activeStep` | `number \| null` | `null` | The current step of a flow the system advances (3.63, ST-11). A number makes the chain a read-only progress line: steps before it are done (check), it is current (`aria-current="step"`, semibold label), the rest pending (medium labels); each step's `status` and `icon` and `clickable` are ignored, no element is focusable. Below 0 every step is pending, from `steps.length` every step is done; then no step is current. `null`: the steps' own statuses, as before. |
| input | `PipelineComponent.statusLabels` | `Partial<PipelineStatusLabels>` | `{}` | Words read after a label by assistive technology (3.63), over `DEFAULT_PIPELINE_STATUS_LABELS`. Empty word = nothing read. In progress mode the current step's word is not used (`aria-current` is announced). |
| type / const | `PipelineStatusLabels` · `DEFAULT_PIPELINE_STATUS_LABELS` | `Record<PipelineStatus, string>` | §7 | Exported from `@lifecorner/angular-ui-kit/pipeline`. |
| input | `ChatComponent.stopActive` | `boolean` | `false` | With `stoppable`, the send button is the stop button while this is true (3.63, fragen row 15), without the typing dots, the cursor or the streaming badge (they follow `isStreaming` only). It stays enabled while `disabled` locks the field and attach; click, Enter and Space emit `stopRequest`. Without `stoppable` it does nothing. |
| CSS hook | `--lc-app-page-aside-padding-block` | length with unit | unset = `max(16px, pad-top − 32px)` top, `40px` bottom | Both block paddings of the right column from 1280 px (3.63), like the inline hook. With `asideFill` the column is a scroll box that clips at its padding edge (a focus ring on its edge needs 4 px or its own padding). Read, never declared. |
| input | `DrawerComponent.surface` | `DrawerSurface` = `'gradient' \| 'plain'` | `'gradient'` | `'plain'` (3.63): the panel is only `--color-surface`, no gradient, so a chat inside stands on the same ground. |
| CSS hook | `--lc-drawer-header-padding-inline` | length | `1.25rem` | Inline padding of the head (3.63); the `[drawer-header-end]` end padding and the × offset follow it. Read on the header, so it works on the host or any ancestor. |
| input | `ModalComponent.bodyPadding` | `ModalBodyPadding` = `'default' \| 'none'` | `'default'` | `'none'` (3.63): the body has no padding in every placement, so a chat or list fills it edge to edge. |
| input | `ModalComponent.surface` | `ModalSurface` = `'gradient' \| 'plain'` | `'gradient'` | As the drawer's. |

Default rendering unchanged: every new input defaults to today's look (class added only for non-default values: `lc-drawer__panel--plain`, `lc-modal--plain`, `lc-modal--body-flush`, `lc-pipeline--progress`); hooks are read with today's value as fallback; chart bands equal 40/10/50/48/16 for every tick that fits (AC-7). **Changed defaults (named in the changelog):** chart plots whose ticks did not fit; `asideFill` under a scrolling header (AC-37); bottom-nav current label in forced colours (underline, not bold); pipeline pending node border `--color-border-strong` → `--color-field-border` (1.60 L / 1.86 D measured, below 3:1; AC-24's rule applied to status mode too, so `components-pipeline--all-statuses` changes — the only exception to AC-25).

## 3. Anatomy and layout

### 360 px

```
Chart card 328 (content 294)       Picker: nothing drawn          Pipeline progress (host 328; at 320: 288)
┌─────────────────────────────┐    [ Auszüge wählen ] ← page's     ●───────◉───────◌───────◌
│3.000.000 Tokens ┤▇▇ ▇▇ ▇▇   │    lc-button; lc-file-upload       Wählen  Lesen   Prüfen  Fertig
│  band 98 │ plot 186 │ 10    │    host display: contents (0×0)    md: node 28, col 66 (gap 8) · sm: 20, 69 (gap 4)
└─────────────────────────────┘                                     label 14/500, current 14/600, top 8 below node
Sheet with chat (bodyPadding none, plain): head / messages / composer share x = --lc-density-padding-md (16 default)
Bottom-nav frame: fullscreen, frame x 0–min(360, vw), bar x 17 → frame inner edge − 16
```

### From 1024 / 1280 / 1440 / 1920 px

```
lc-header (scrolls away)              │ column (asideFill, ≥1280)  width 360/400/460, x 920/1040/1460
y 0 ────────────────────────────────  │░░ header's column part: --color-background-low
y 64 ───────────────────────────────  ├── column top = max(0, header bottom): 64 → 34 (scroll 30) → 0 (≥ 64)
 page                                 │▓ head: bg --color-background-low, pad 16/16/8, h2 22 px, ghost sm
                                      │  chat --color-surface, pads 16
                                      └── column bottom = viewport bottom (block-size 100dvh − top)
Recipe: --lc-app-page-aside-padding-inline: 0px; --lc-app-page-aside-padding-block: 0px
Drawer tool window (md, plain, hook 16px): heading x panel+16, × slot end panel−16, chat messages x panel+16
```

| Element | Spacing / size | Type | Token |
|---|---|---|---|
| Chart start band | `max(40, ceil(1.04·w)+6)` (bar/stacked/line/area), `max(50, …)` waterfall, `max(48, title 20 + ceil(1.04·w) + 6)` scatter; ticks stay at `plot.x − 6`, `text-anchor="end"` | 10 px (0.625rem) | `--color-text-tertiary` (as today) |
| Chart end bands (horizontal value ticks, scatter x ticks) | right `max(10 \| 16, ceil(1.04·w_last/2))`, left `max(40 \| 48, ceil(1.04·w_first/2))` | 10 px | as today |
| AC-5 story bands (card 400 → 366 content) | „3 M“ 40 · „3,0 Mio.“ 47 · „3 Mio. Tokens“ 76 · „3.000.000 Tokens“ 98 (plot 280 / 196 at 1280; 218 / 186 at 360) | | |
| Pipeline progress | as status mode; labels `overflow-wrap: anywhere; hyphens: auto`; host `container-type: inline-size` (progress only); horizontal lies **vertical below 16rem host width** (200 % text at 320/360; 256 px at 100 % still one row) | label 14 (sm 12) / 500, current 600 | §5 |
| Drawer head | `1rem var(--lc-drawer-header-padding-inline, 1.25rem)`; with end slot `padding-inline-end: calc(hook + 2rem + 12px)`, × `inset-inline-end: hook` | | |
| Modal body | `none` → `padding: 0` (gap stays) | | |
| Aside block padding | `padding: var(--lc-app-page-aside-padding-block, max(16px, calc(var(--_pad-top) - 32px))) var(--lc-app-page-aside-padding-inline, 40px) var(--lc-app-page-aside-padding-block, 40px)` | | |

**Visible header bottom (I):** `lc-app-page` with `asideFill` and a named aside, browser only (`afterNextRender`), while `matchMedia('(min-width: 1280px)')` matches and `--lc-app-page-aside-top` is unset: find `closest('.lc-app-shell')`'s `:scope > .lc-app-shell__header`; on `scroll` (passive, window) and `resize`, in one `requestAnimationFrame`, `v = max(0, slot.getBoundingClientRect().bottom)`; write `host.style.setProperty('--_lc-app-shell-header', v + 'px')` only when it changed by ≥ 0.5 px; remove it when the slot's height is 0, below 1280 px and on destroy. No shell, no header, no aside, or a set hook: no listener (AC-39). Before JS the pinned CSS holds (sticky `top: 0px` → the column starts in flow below the header).

## 4. States

| Piece | default · hover · focus-visible · active · disabled · loading · empty · error · overflow |
|---|---|
| Charts | Empty data, `showGrid=false`, empty tick strings: no ticks → band = MIN (AC-9). Negative „−4 Mio.“ counted as drawn. 16-char ticks at 360: plot 186 (no scroll). |
| Picker | `disabled`: `open()` opens nothing, nothing emits. A `change` after destroy is ignored (guard flag in `DestroyRef`; no NG0953). Same file twice: input value reset (as today). Rejections: one `fileRejected` each, `message` set; nothing drawn. Order as the zone: the `fileRejected` events, then one `filesSelected` per pick (also `[]` when all were rejected). Host `:host(.lc-file-upload--picker) { display: contents }` (host class binding, so it is in the prerendered HTML): no box, no flex gap. |
| Pipeline progress | No hover/focus (nothing focusable). Out of range: all pending / all done, none current. Long German compound: wraps (`anywhere`, `hyphens` by page `lang`); 200 %: stacks below 16rem. Reduced motion: no animation exists. |
| Chat stop | `stopActive` + `disabled`: field and attach disabled, stop enabled; stop button focus when stop ends → field if enabled, else the history region (`tabindex=0` scroller), never `<body>`. `isStreaming` alone + `disabled`: disabled as 3.62. |
| Aside | Scroll 0 / 30 / 32 / 600 / end: top 64 / 34 / 32 / 0 / 0; bottom 900 (viewport). |
| Drawer, modal | `plain` in FC: Canvas (gradient already dropped by FC); focus trap, Escape, return focus unchanged. |
| Bottom nav | FC current: underline; 0 re-wraps. |

## 5. Theming

| Element | Light | Dark | Contrast (computed, WCAG) |
|---|---|---|---|
| Pipeline label done/current | `--color-text-primary` | same | 17.74 / 17.29 on background; 16.98-class on surface |
| Pipeline label pending | `--color-text-secondary` | same | 7.56 / 12.17 (background), 7.56 / 11.16 (surface) |
| Done node fill, current ring | `--color-primary-500` | same | 4.37 / 9.95 (bg), 4.37 / 9.13 (surface); check glyph 4.37 / 9.13 |
| Pending node border (changed) | `--color-field-border` (was border-strong 1.60 / 1.86) | same | 4.83 / 7.31 (bg), 4.83 / 6.71 (surface), 4.60 / 6.71 (background-low) |
| Recipe head | `--color-background-low` (#f6fafb / #0f1c26) | | h2 text-primary 16.88 / 15.87; ghost text-secondary 7.19 / 11.17; ring primary-500 4.16 / 9.14 |
| Drawer/modal `plain` | `--color-surface` | `--color-surface` | unchanged text tokens |
| FC | underline CanvasText; pipeline weights kept (600/500); nodes CanvasText | | system |

No new token.

## 6. Accessibility

- **Picker:** no zone, no `role="button"`, no tab stop, no live region, input `visibility: hidden` (out of the tree); the page's own `lc-button` is the control, its `(clicked)` runs `open()` in the same task. The page announces results itself (life-os store); `message` gives the localized text.
- **Pipeline progress:** `ol` › `li`; current `li[aria-current="step"]`; state word as an sr-only span after the label, text `, <word>` (comma form): „Wählen, erledigt · Lesen (SR: aktueller Schritt) · Prüfen · Fertig“. Status mode reads its words too (DOM only, visuals unchanged). Not colour alone: check shape + word (done), weight 600 + `aria-current` (current).
- **Chat stop:** one button, name `stopLabel`; 44 px with `actionSize="touch"` below 1024 px; Enter in the field never sends in stop mode.
- **Aside:** no new focus stops; scroll box clipping note in docs (AC-31).
- **Bottom nav FC:** underline is the current mark; weight constant.
- Reduced motion: no new motion (the aside follows scroll by position only).

## 7. Texts

| Key / input | EN default | DE (story) |
|---|---|---|
| `statusLabels.complete` | done | erledigt |
| `statusLabels.current` (status mode only) | in progress | läuft |
| `statusLabels.pending` | (empty) | (empty) |
| `statusLabels.warning` | needs attention | braucht Aufmerksamkeit |
| `statusLabels.error` | failed | fehlgeschlagen |
| `rejectionLabels` (existing) → `message` | „This file type is not accepted.“ … | „Dieser Dateityp wird nicht akzeptiert.“ · „Diese Datei ist zu groß.“ · „Diese Datei ist leer.“ · „Zu viele Dateien (höchstens {max}).“ |
| `stopLabel` (existing) | Stop response | Antwort stoppen |
| Steps (story) | Choose · Read · Check · Done | Wählen · Lesen · Prüfen · Fertig |

## 8. Stories

| Story | Expected ID | Args | Shows |
|---|---|---|---|
| the 12 `phoneFrame` stories (changed) | `navigation-bottom-nav--{default,floating,five-destinations,finance-destination,overflow-more,show-more,show-more-german,show-more-fixed-slots,with-badges,more-badge,more-badge-three-characters,more-badge-german}` | `layout: 'fullscreen'`, frame `width: min(360px, 100%)` | AC-1 frame; *Five Destinations* docs add the n1–n3 numbers |
| Wide Axis Labels (DE) ×6 | `charts-{bar-chart,stacked-bar-chart,line-chart,area-chart,waterfall-chart,scatter-plot}--wide-axis-labels-de` | four `lc-card`s `max-width: 400px` (labels 3/8/13/16 chars, §3), bar and stacked add a fifth horizontal card | AC-5, 6, 9, 11, 12 |
| Headless Picker DE | `form-file-upload--headless-picker-de` | `variant="picker"`, `accept=".pdf"`, `multiple`, `maxFiles` 12, 5 MB, `rejectEmptyFiles`, DE `rejectionLabels`; „Auszüge wählen“ `lc-button`; the story lists picked names and `message`s | AC-13…16 |
| Progress / Progress DE | `components-pipeline--progress`, `components-pipeline--progress-de` | `activeStep` 1, four labels, md; DE adds a `size="sm"` copy and `statusLabels` DE | AC-20…24 |
| Stop Active DE | `components-chat--stop-active-de` | `stoppable`, `stopActive`, `disabled`, `actionSize="touch"`, own working message, `stopLabel` DE | AC-26…29 |
| Docked Agent Window DE (changed) / … Scrolled DE | `layout-app-shell--docked-agent-window-de`, `layout-app-shell--docked-agent-window-scrolled-de` | recipe §3; the second scrolls to 600 in `play` | AC-30, 31, 37, 40 |
| Tool Drawer With Chat | `feedback-drawer--tool-drawer-with-chat` | open, `surface="plain"`, hook 16px, `[drawer-header-end]`, chat hooks 16 | AC-32…34 |
| Sheet With Chat DE | `feedback-modal--sheet-with-chat-de` | open, `placement="sheet"`, `bodyPadding="none"`, `surface="plain"`, chat hooks `var(--lc-density-padding-md)` | AC-35, 36 |

## 9. Verification

| AC | How | Expected value |
|---|---|---|
| 1, 2 | `nav-cycle.js` (frame/bar rects) on phoneFrame stories 320/360/375; *Fixed To Viewport* 320/360 | gapR 0 (= 16 px), frame `scrollWidth = clientWidth`; fixed bar 16/16 to the sides, heights 74/86 |
| 3 | `--forced-colors` + `nav-cycle-now.js` on *Five Destinations*, *Floating*, *Overflow More* 320/360/768 L/D | jumpsH 0, jumpsLines 0 (prototype `fc-fix.log`) |
| 4 | same probe on alert *Floating Over A Scrolling Page (DE)* and app-shell *Lazy Side Navigation (German)* (+ raw) 320/360/375 | n1 ≥ 2.8, n3 ≥ 5.9 / 19.2 / 24.2, n2 no overlap |
| 5, 6, 9, 11, 12 | `chart-ticks.js` on the six new stories 360/1280 L/D | leftOver ≤ 0, rightOver ≤ 0; plot x = band §3 (±0); host and card widths unchanged; `scrollWidth = clientWidth` at 360 |
| 7, 8, 10 | unit (serialised SVG of short-label charts vs a 3.62 fixture; band without `afterNextRender`; helper spec: empty, wide, narrow, 16 chars, „1.250.000“, U+2212); `--compare` all chart stories | identical hashes (40 charts × 4); prerender HTML has `x` = 98 for the 16-char data |
| 13–19 | unit over both modes (codes, order, per-pick payload, `maxFiles` per pick, same file again, `disabled`, destroy); prerender: host has no child but the input; *Headless Picker DE*: measure patches `HTMLInputElement.prototype.click`, clicks the button, checks the call ran synchronously and `navigator.userActivation.isActive`; axe | host 0×0, no tab stop; existing file-upload specs unmodified; 17 stories identical |
| 20–25 | unit (no `button`/tabindex, no emit, one `aria-current`, none out of range); `pipe-proto.js`-style measure on *Progress (DE)* 320/360/1024/1280 L/D, and at root 200 % | one row, `sw = cw`; weights 600 vs 500; contrast §5; 200 %: vertical, no scroll; stepper/steps identical, pipeline identical except `all-statuses` |
| 26–29 | unit (enabled under `disabled`, one emit per click/Enter/Space, Enter keeps text, focus fallback to history region); *Stop Active DE* 360/1280; axe | button 44 at 360, 32 at 1280; no `.lc-chat__typing`, cursor or badge |
| 30, 31, 37–40 | `aside-scroll.js` on the recipe and *Aside Fill With Chat DE* 1280/1440/1920 L/D; unit for the listener rules; prerender | top = max(0, header bottom) ±1 at 0/30/32/600/end, bottom 900 ±0.5, last child bottom = 900; header row and head row 1 equal ±1 per channel; `app-page.aside-fill.spec` unmodified |
| 32–36 | measure heading/× /chat x on the two stories 360/1024 L/D, FC; `--compare` drawer and modal stories | edges 16 ±0.5; `background-image: none`; defaults identical |
| 41 | `npm run test:tools`, compat strings | manifest lists the inputs |
