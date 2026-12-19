# Spec 087: chart axis labels, chat stop mode, aside/drawer/modal look hooks, aside under a scrolling header, headless file picker, read-only steps, bottom-nav story frame

- **Status:** ready
- **Type:** bundle of 6 inbox items (9 pieces) + 4 backlog rows: bug fixes (charts, story frame, aside under a scrolling header), extensions of `lc-chat`, `lc-app-page`, `lc-drawer`, `lc-modal`, `lc-file-upload`, one read-only step indicator (shape chosen in design), `lc-bottom-nav` limits
- **Affected:** `lib/bar-chart`, `lib/stacked-bar-chart`, `lib/internal/chart` (+ cut line: `line-chart`, `area-chart`, `waterfall-chart`, `scatter-plot`), `lib/chat`, `lib/app-shell/app-page.*` and the recipe in `app-shell.stories.ts`, `lib/drawer`, `lib/modal`, `lib/file-upload`, `lib/stepper` or `lib/steps` or `lib/pipeline`, `lib/bottom-nav` (story, maybe scss); CHANGELOG, MCP manifest, both READMEs only if a new entry point appears
- **Semver impact:** minor (highest): new optional inputs (`stopActive`, `surface`, `bodyPadding`, a headless picker, a read-only steps mode) and hooks (`--lc-app-page-aside-padding-block`, `--lc-drawer-header-padding-inline`). No API break. What changes by default is named under *Changed*: chart plots whose tick labels did not fit, `asideFill` under a scrolling header (AC-37).
- **Backlog:** `086-n1…n4` (all `lc-bottom-nav`) are folded into AC-3 and AC-4 and deleted from `requests/BACKLOG.md`.

## Need

| Item (requester) | Problem today |
|---|---|
| A: owner, 086-s1 | *Five Destinations* (`navigation-bottom-nav--five-destinations`): the bar's right edge overhangs its bordered 360 px demo frame by about 14 px at 320 and 360 px (story only, also in the pre-086 baseline) |
| B: finance-intelligence, ki-prove row 1 | Page „Verwaltung › KI“: tokens per day and per month as bar charts in `lc-card`s at 1280/1440 px. A formatted y tick („3 Mio. Tokens“, about 65 px at 10 px) runs past the box: the left band is a constant 40 px (`PADDING_LEFT`, `PL`), so the labels leave the card and touch the sidebar |
| C: life-os, ST-10 | Today and Finances: „Auszüge wählen“ should open the native picker itself (one tap less). `lc-file-upload` always draws the zone; interim is 3 taps |
| D: life-os, ST-11 | Statement import shows a step line (Wählen · Lesen · Prüfen · Fertig) the system advances. `lc-stepper` draws completed steps as buttons; interim is a text line with the current word bold |
| E: finance-intelligence, fragen row 15 | The 3.61 stop button stands only while `isStreaming` (which always draws dots/cursor) and `disabled` disables it, so a run with its own working message, or a task with a locked field, cannot be stopped from the input |
| F, G, H: fragen rows 16–18 (look, ADR-0047) | The docked agent window (recipe *Docked Agent Window DE*), the tool drawer and the sheet cannot stand on the edge: aside block padding (bottom 40 px) and gradient; drawer head `1rem 1.25rem` and gradient; sheet body 24 px and gradient. A chat inside stands as a white box in a gradient frame |
| I: fragen row 19 (measured at 1280 and 1440 px on 3.62.0) | With `lc-header [sticky]="false"` and `asideFill` the column sticks at the header's full height: once the header has scrolled away an empty band of its height stays above the window. The header's tinted column part (`--color-background-low`) and the recipe's head (`--color-surface`) do not meet in one colour |

## What the kit has today

| Item | Today |
|---|---|
| A | `phoneFrame` in `bottom-nav.stories.ts`: 360 px wide, 16 px padding, `overflow: hidden`, bar `fixed=false` in flow. Cause not yet found (suspect the items' `min-width: min(64px, 100%)`); the 086 review (r4 #7) calls the component unaffected |
| B | Both charts and the four listed below compute `plot.x` from a constant; labels are SVG `text-anchor="end"` at `plot.x − 6`, the SVG is `overflow: visible`. Horizontal charts keep category labels in the same 40 px band (documented: „Long labels can run out“, remedy `labelLayout="wrap"`). Same constants: `line-chart` 40, `area-chart` 40, `waterfall-chart` 50, `scatter-plot` 48 |
| C | `open()` exists since 3.61; the checks (`accept`, `maxSizeBytes`, `maxFiles`, `rejectEmptyFiles`), `filesSelected`, `fileRejected` and `rejectionLabels` exist, but the zone (role button, tab stop) and the list always render, and `filesSelected` carries the whole accumulated selection. Hiding the host with CSS and calling `open()` works technically, but is unsupported and untested |
| D | `lc-stepper`: buttons, `activeStep` model, `stepChange`, `aria-current="step"`. `lc-steps`: static, no state. `lc-pipeline` (not `clickable`): read-only list with a check on done nodes and no buttons, but no `aria-current`, no state words for assistive technology and the same semibold weight on every label, so it does not meet ST-11 as it is |
| E | `stopMode = stoppable && isStreaming`; `actionDisabled` in stop mode is `disabled()`; `onActionClick` emits only `!disabled()`; the focus effect leaves the focus on a disabled button when the field is disabled |
| F–I | `.lc-app-page__aside` pads `max(16px, calc(var(--_pad-top) - 32px)) var(--lc-app-page-aside-padding-inline, 40px) 40px` with a gradient from `--color-background-low`; `asideFill` sticks at `--_aside-top` (`--lc-app-page-aside-top` or the measured `--_lc-app-shell-header`) with `block-size: 100dvh − top`. `.lc-drawer__header` pads `1rem 1.25rem` (also `padding-inline-end` and the × offset with `[drawer-header-end]`); drawer panel and `.lc-modal` paint `--gradient-surface`; `.lc-modal__body` pads `--lc-density-padding-md`. The recipe's header (`frameHeader`) is already `[sticky]="false"` |

## Scope

- **In:** AC-1…AC-41, one shared tick-width helper for the charts. **Cut line:** AC-12 (four sibling charts): if it would double the build, it moves to `requests/BACKLOG.md` and the release ships without it.
- **Not in:** category labels in the 40 px band of `labelLayout="axis"` (documented limit); text-size (rem) scaling of the chart band beyond what the helper gives; seeding a zone-mode `lc-file-upload` list with files picked elsewhere (life-os keeps them in its own store; not asked); a stepper with navigation changes; `lc-header` changes; any change to the drawer's floating × (no heading).

## Acceptance criteria

Always, unless stated: 360 px and 1024/1280/1440 px (1920 for the aside), light and dark, English and German, keyboard and screen reader, axe 0 violations on every new story, `--compare` hashes against the design baselines, defaults unchanged.

**A: `lc-bottom-nav` (owner 086-s1; backlog 086-n1…n4)**

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-1 | *Five Destinations* at 320, 360, 375 px: the bar's border box lies inside the frame's content box (right gap to the frame's inner edge 16 px ±0.5, never negative), the frame has no horizontal overflow; the same for every story that uses `phoneFrame` | story, `--measure` rects |
| AC-2 | If the cause is in the component: a `fixed` floating bar in a 320 and a 360 px viewport keeps 16 px to both side edges (±0.5); bar heights stay (74 px on one line in EN and DE at 360; 86 px where labels wrap) | story + measure, bottom-nav specs unchanged |
| AC-3 | 086-n4: in forced colours selecting each item of *Five Destinations*, *Floating* and *Overflow More* at 320, 360, 768 px changes neither the bar's height nor any label's line count (0 jumps), as outside forced colours since 3.62 | forced-colours shots + measure |
| AC-4 | 086-n1, n2, n3 re-measured on the build: EN five items at 360 px (ink gap „Household“/„Documents“ ≥ 2.8 px), EN 320 px without `lang` (mid-word break only without a hyphenation dictionary, no overlap), raw German compounds without soft hyphen (gaps ≥ 2.2 px, no overlap). Each row is closed with a measured improvement or stays an accepted limit with the new numbers; no value gets worse; `design.md` records which; what stays is in *Known* and the story docs | measure log |

**B: charts (finance-intelligence, ki-prove row 1)**

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-5 | Vertical `lc-bar-chart` and `lc-stacked-bar-chart` in an `lc-card` 400 px wide at 1280 px with tick labels of 3, 8, 13 („3 Mio. Tokens“) and 16 characters: every y label's ink box lies inside the chart's own box (left ≥ host left), so inside the card's content box, light and dark | story with German labels, `getBBox`/rect |
| AC-6 | The plot area shrinks instead: bars, grid and axis start right of the widest label (gap to the label ≥ 6 px); the host's width and height and the card are unchanged; at 360 px (card 328 px) the same labels give no horizontal scroll | story + measure |
| AC-7 | Short labels (every label fits the current 34 px, e.g. „0“, „50“, „1.000“): the serialized SVG (viewBox, every x/y) is identical to 3.62.0; all existing bar and stacked-bar stories hash-identical | unit on the SVG + `--compare` |
| AC-8 | The band comes from the formatted tick strings (not only from a browser measurement): the server-rendered SVG for AC-5's data already has the widened band, and it never ends smaller than the real label width (estimate conservative); after hydration the plot x moves by at most 1 px | unit without `afterNextRender`, prerender, measure |
| AC-9 | Horizontal charts: the value ticks along the bottom stay inside the box at both ends (the last one is centred on the plot's right edge, so the right band grows with half its width); negative ticks (`−4 Mio.`), empty strings, `showGrid=false` and no data: as in 3.62 where there is no tick | unit + story |
| AC-10 | A `formatValue` with locale thousands separators („1.250.000“) and units is measured as it is rendered; the helper has a unit spec (empty, wide, narrow, 16 characters) | `internal/chart` spec |
| AC-11 | Stories *Wide Axis Labels (DE)* in both charts inside a 400 px `lc-card`; JSDoc of `width`/`formatValue` says the left band follows the ticks | story, docs |
| AC-12 | Cut line: the same rule for `lc-line-chart`, `lc-area-chart`, `lc-waterfall-chart`, `lc-scatter-plot` (AC-5, AC-7 and AC-8 per chart, one German story each) | as AC-5/7/8 |

**C: headless file picker (life-os, ST-10)**

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-13 | A headless mode (an input on `lc-file-upload` or a directive on `lc-button`: chosen in design, the request's names are alternatives) draws no zone, hint, list, count or rejection list: no `role="button"`, no tab stop, nothing read by a screen reader, host height 0 (no layout shift), also in the prerendered HTML | unit, prerender, axe |
| AC-14 | A click handler of the page's own button opens the native picker in the same task (user activation holds): the input's `click()` runs synchronously in the handler, and in a browser story *Headless Picker* a click on „Auszüge wählen“ raises the file chooser (`filechooser` event); one tap from a page with no other file-upload | unit spy + browser check |
| AC-15 | `accept`, `maxSizeBytes`, `maxFiles` (with `multiple`) and `rejectEmptyFiles` check as in zone mode (same codes, same order); `filesSelected` carries the accepted files, `fileRejected` fires once per rejected file | unit, parameterised over both modes |
| AC-16 | The localized sentence of a rejection (`rejectionLabels` over the English defaults, `{max}` filled) is available without the page copying the defaults (an optional payload field or a documented helper: design decides); German verified; `showRejections` draws nothing in this mode | unit, story DE |
| AC-17 | Each pick stands alone: the second pick's `filesSelected` carries only that pick's accepted files, `maxFiles` counts within the pick, and the same file can be picked again. Zone mode keeps its cumulative selection | unit |
| AC-18 | `disabled`: `open()` opens nothing and nothing emits; destroying the host with the chooser open raises no error | unit |
| AC-19 | Zone mode and `variant="image"` unchanged: every existing file-upload spec passes unmodified, their stories hash-identical | specs, `--compare` |

**D: read-only steps (life-os, ST-11)**

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-20 | A read-only step indicator exists (design picks `lc-stepper readonly`, `lc-steps` with an active step, or a state-aware `lc-pipeline`; the names in the request are alternatives): no `<button>`, no focusable element, no tab stop; a click or key on a done step changes nothing and emits nothing (`stepChange`, `activeStep`) | unit |
| AC-21 | Exactly one step has `aria-current="step"` (the current one), none for an index out of range (documented), in the prerendered HTML | unit, prerender |
| AC-22 | State is not colour alone: a done step has a shape (check) and a word for assistive technology („erledigt“ / „done“, label input, English default, German verified); the current label's computed weight is ≥ 600 against ≤ 500 for the others, in light, dark and forced colours; a pending step has neither. A screen reader hears e.g. „Wählen, erledigt · Lesen, aktuell · Prüfen · Fertig“ (exact words by design) | unit, measure, axe |
| AC-23 | Four short labels at 320 px, EN (Choose, Read, Check, Done) and DE (Wählen, Lesen, Prüfen, Fertig): one row, nothing clipped, `scrollWidth ≤ clientWidth`; at 200 % text no horizontal scroll (wrapping or stacking allowed); also at 360, 1024, 1280 px | story + measure |
| AC-24 | Contrast computed in both themes: label ink ≥ 4.5:1 in every state, markers and shapes ≥ 3:1 (`theme-contrast.spec` if a token is new) | contrast |
| AC-25 | `lc-stepper`, `lc-steps`, `lc-pipeline`: all existing specs pass unmodified, all existing stories hash-identical | specs, `--compare` |

**E: `lc-chat` stop mode (finance-intelligence, fragen row 15)**

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-26 | New optional `stopActive` (boolean, default `false`). With `stoppable` and `stopActive` the send button is the stop button (`stopLabel`, same place and size, 44 px with `actionSize="touch"` below 1024 px) and nothing from `isStreaming` shows: no typing dots, no cursor, no streaming badge | unit, story 360/1280 |
| AC-27 | Through `stopActive` the button stays enabled while `disabled` locks the field and attach; click, Enter and Space on it emit `stopRequest` once. Stop mode through `isStreaming` alone: `disabled` still disables it, as 3.62 | unit |
| AC-28 | In stop mode Enter in the field sends nothing and keeps the text. When stop mode ends while the stop button has the focus, the focus goes to the field if it is enabled, else into the chat (its history region), never to `<body>` | unit |
| AC-29 | Without `stopActive` everything as 3.62 (specs unmodified, stories hash-identical); `stopActive` without `stoppable` does nothing; story *Stop Active DE* with `disabled`; axe passes | specs, story |

**F: `lc-app-page` aside padding (fragen row 16)**

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-30 | `--lc-app-page-aside-padding-block` (read, never declared; a length with a unit) sets the column's top and bottom block padding from 1280 px, like the inline hook. With `asideFill` and `0px` at 1280, 1440, 1920 px the last child's bottom edge equals the viewport's bottom (±0.5) and the first child's top the column's top. Unset: computed padding as 3.62 | unit, story + measure |
| AC-31 | The recipe *Docked Agent Window DE* sets it; the docs say the scroll box clips a focus ring at its edge (as for the inline hook) | story, docs |

**G: `lc-drawer` (fragen row 17)**

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-32 | `surface: 'gradient' \| 'plain'` (default `'gradient'`): `plain` paints only `--color-surface` (`background-image: none`), light, dark, forced colours; the default is pixel-identical to 3.62 | unit, `--compare` |
| AC-33 | `--lc-drawer-header-padding-inline` (default `1.25rem`, read on the header, so it works on the host or any ancestor): at `16px` the heading, `[drawer-header-end]` and × keep a 16 px edge from the panel, also with `[drawer-header-end]` (its end padding and the × offset follow), both positions, 360 and 1024 px | story + measure |
| AC-34 | Story *Tool Drawer With Chat* (`surface="plain"`, `16px`): head and chat messages share one text edge; focus trap, Escape and return focus as before (existing specs) | story, specs |

**H: `lc-modal` (fragen row 18)**

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-35 | `bodyPadding: 'default' \| 'none'` (default `'default'`) removes the body's padding in every placement; `surface: 'gradient' \| 'plain'` as AC-32. Defaults pixel-identical to 3.62 | unit, `--compare` |
| AC-36 | `placement="sheet"` at 360 px with `bodyPadding="none"` and `surface="plain"` and a chat: the chat fills the sheet edge to edge on `--color-surface`, no gradient frame, no horizontal overflow; head, messages and composer share one inline edge using documented hooks only (the head's edge follows `--lc-density-padding-md`; if that hook is not enough, design adds `--lc-modal-header-padding-inline`, optional). Footer, 90dvh scroll, focus trap and return focus unchanged | story + measure, specs |

**I: aside under a scrolling header (fragen row 19)**

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-37 | With `lc-header [sticky]="false"` and `asideFill` at 1280 and 1440 px: at scroll 0, 30, 32 (header half gone), 600 and at the end of a page ≥ 2,000 px the column's top equals the header's visible bottom (`max(0, header bottom)`, ±1 px) and its bottom the viewport's bottom (±0.5); no empty band above the column | story + measure at scroll offsets |
| AC-38 | A sticky header (default) or no header: column top as 3.62 (header height / 0); `--lc-app-page-aside-top` still wins; the 3.61 `app-page.aside-fill` spec passes unmodified | specs |
| AC-39 | No new required input (a documented optional one only if the state cannot be detected); the prerendered HTML starts the column directly below the header before JavaScript (top = header bottom ±1) and the server render touches no browser API; no scroll work without an aside | prerender, unit |
| AC-40 | Recipe *Docked Agent Window DE*: the row of pixels above the column's top (the header's part) and the first row of the head are equal (±1 per channel) at 1280 and 1440 px, light and dark; the head's text ≥ 4.5:1 on that tint, computed; the recipe uses AC-30's hook, and the story shows scroll 0 and 600 | story, contrast |

**Cross-cutting**

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-41 | Every new input, hook and label: JSDoc with `@default`, a story argType with `description` and `table.defaultValue`, a story at 360 px and one desktop width, listed by the MCP manifest; the Angular 21 and 22 consumer check passes with the new prerender strings (steps `aria-current`, widened chart band) | `npm run test:tools`, compat |

## Constraints

- Peer range `^21.0.0 || ^22.0.0` unchanged, no new runtime dependency, no API break. A new folder (only if design picks a new component) needs the entry stub, `index.ts`, a line in `src/index.ts`, both READMEs and the manifest.

## Assumptions

- Assumption: the four sibling charts (AC-12) have the same defect (grep: constant `PL`/`PADDING_LEFT`, `text-anchor="end"` ticks); they are included behind the cut line, not left for a later request.
- Assumption: horizontal value ticks (AC-9) are in scope: same cause (a fixed 10 px right band), same visible symptom.
- Assumption (E): `isStreaming` stop mode keeps `disabled` disabling the button (3.62 behaviour, pinned); only `stopActive` is enabled under `disabled`. With both set, `stopActive`'s rule wins and `isStreaming` still draws its dots.
- Assumption (C): a headless pick-only payload (AC-17) because the page keeps the files itself (ST-10: client store across the route change); a visible list is not there to accumulate for.
- Assumption (D): `lc-pipeline` and `lc-steps` count as candidates only if they meet AC-20…24; design picks one shape and says why.
- Assumption (F, G, H): one property for both block sides, like the inline hook, from 1280 px (the column is hidden below); `surface` and `bodyPadding` apply to every drawer position and modal placement; the drawer's floating × (no heading) is untouched.
- Assumption (I, A): the recipe's head takes `--color-background-low` (the column's top tint), a story change, not a component default; the column under a sticky header is untouched. If the overhang (A) is story-only, AC-2 holds by measurement alone.

## Open questions

None for the owner: no major, no new dependency, no scope or brand question.

## Resolution

No piece is fully covered. Partial: C `open()` (3.61) plus the checks exist; D `lc-pipeline` is read-only but fails AC-21 and AC-22 (named in *What the kit has today*).
