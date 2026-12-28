# Review 093, WP4: fields and form parts

**Verdict: changes requested, one line of code** (round 2). R-3-4 and R-4-1 to R-4-6 are fixed. New: R-4-7, which follows from my own instruction in round 1.

## Round 2 — 2026-12-28, `0cc4d440..7677d5bc`

Reviewed on `tmp/093/storybook-wp4-r4`: the five stories at 360, 1280 and 320@32 (page +0, no errors), four sheets of pictures, light and dark. Gates not repeated. Scripts and logs: `tmp/story-shots/093/review/wp4/r2/`.

| Point | Verdict | Evidence |
|---|---|---|
| R-3-4 stepper | fixed, **deviation confirmed** | Three engines, 360, 768, 1280 px and 360@32: page +0, three columns equal, beside a long text 93.6 to 96 px instead of 0. `min(6rem, 26vw)` is better than my rule: a stepper of 0 px is gone. `[hidden]` and a class of the app still hide it |
| R-4-1 `showArrow` | fixed, **both additions confirmed**; emptied field → R-4-7 | Mouse in Chromium, touch in WebKit: choice marked with the tick, first ArrowDown on it, typing replaces it, "zz" goes on leaving. The tick is right: `lc-select` has it, and forced colours take the ground away. Selecting on ArrowDown is right for the same reason as on a click |
| R-4-2 to R-4-4 | fixed | Password and textarea 128 px (118.4 at 320@32), file upload 133 to 160 px, its longest word · 0 points answered by the row below · 0 px outside in 118 and 160 px at 200 % |
| R-4-5, R-4-6 | fixed, **deviation confirmed** | Text of both fields at the same distance from the edge in `sm`, `md`, `lg` (13 / 16.1 / 21 px; touch 13 / 19.5 / 21): `--lc-control-padding` per size is the right source · date 158 of 158 px |

**R-4-7, should-fix, new in 4.2, `lc-combobox showArrow`:** the opening press selects the text, so one Backspace empties the field. After leaving it stays empty while the value is still "4713 Construction": the × is there and the list marks it (three engines). The form then saves what nobody sees. In round 1 I asked to keep this; that was wrong. **Fix (tried in the bundle, three engines):** drop `this.query() &&` in `settleText()`; the text comes back, and the × still clears the value for good. Turn the test and the JSDoc comment of the emptied field round. No further design review is needed. The plain combobox has the same: backlog, with row 093-n7.

**Old point 1, selected text at 1.3 : 1 in the dark theme: closed, not the kit.** The kit sets no `::selection`, only `color-scheme: dark`. A page without the kit has the same in headless Chrome 159: 1.43 : 1 in an input, 1.54 in a text. WebKit has 7.3 there (kit 6.2), Firefox 6.8 (5.9). Chrome paints about the same light grey in both themes, though the system is dark; so it is very likely headless Chrome using the light system colour. No visible window was opened, so this last step isn't proven: backlog, one look at a dark page in a normal Chrome window. A rule of the kit would replace the colour the reader has chosen in the system.
**Old point 2, stepper words without a hyphen: nit, backlog.** `--horizontal-de` at 608 to 800 px: "Koste|nstell|e", nothing cut, nothing over another text, page +0, the same in 4.1.0; none from 840 px. Also backlog, all old: ArrowUp without a highlight; two vertical steppers and `lc-file-upload` beside a text at 200 % on a phone (page +87 and +191 at 320@32).
**AC-6:** the list of `build-wp4.md` stays confirmed as in round 1; round 3 adds no difference to the baseline, only the new stories `navigation-stepper--in-columns-de` and `form-number-input--full-width-without-steppers-de`.

## Round 1 — 2026-12-28, `347ca157..764d0abc`, `bd882edb..29ca5c29`, `ca90fb19..e5879950`

- **Reviewed:** the frozen Storybook `tmp/093/storybook-wp4-r3` against `tmp/093/storybook-4.1.0`, the diff of the folders, `build-wp4.md`, the rows in `spec.md`, `design-records.md` and `design-frame.md`.
- **How:** own measurements in Chromium at 360 px (touch), 1280 px (mouse) and with 200 % text ("320@32" = 320 px wide, root 32 px), RTL and dark where a row needs it, WebKit for the fix of R-4-1. Five sheets of pictures looked at. The developer's gates and runs in three engines were not repeated. Scripts and logs: `tmp/story-shots/093/review/wp4/`.

| Row | Verdict | Evidence |
|---|---|---|
| All 19 stories | pass | 360, 1280, 320@32: page +0, no error in the console, nothing cut except what the design cuts |
| AC-128 `showArrow` | frame: pass; **behaviour → R-4-1** | Five pairs beside `lc-select` at 1280, 360, 360@32, RTL at both widths: frame, line, start of the text (13 / 16.1 / 21 px; touch 13 / 19.5 / 21), × and arrow at the same place (±0); 32 / 36 / 44 px high, touch 44 / 44 / 48. Opens, closes, opens with the focus in the field, Escape closes; disabled without ×; loading shows the spinner, then the arrow |
| AC-109 `controlled` | pass | Six stories by touch and keyboard: an accepted choice stays, a refused one goes back each time, the alert names what was kept and leaves with the next accepted choice, the focus stays |
| AC-107 line | pass | 4.25 : 1 light on a card; dark 5.79 on the page, 3.40 on the fill; forced colours 21; RTL fills from the right |
| AC-129 `fullWidth` | pass; **without steppers → R-4-5** | 328 × 44 px at 360, 384 × 36 at 1280, 256 × 44 at 320@32; both edges as `lc-input` (±0) |
| AC-133, 65, 136, 93 | pass | Label 600 at 14 px, help 400 at 13 · tag corners 4 px · description whole at 360, 1280 and 320@32 (328 × 19.5, there 256 × 117) · month grid with whole names, 44 × 44 px at 360 |
| AC-1, 56 beside a long text | pass; **story → R-4-6** | Fields 128 px, 118 at 320@32 |
| AC-57 to 64, 66, 67, 108, 121, 125 | pass | Diff and stories agree with `build-wp4.md`; not measured again one by one |
| API, JSDoc, argTypes, changelog draft | pass | `showArrow`, `controlled`, `fullWidth`, `labelWeight` as designed |

### Findings

| ID | Severity | Component | Finding |
|---|---|---|---|
| **R-4-1** | should-fix, new in 4.2 (a gap of the design of AC-128) | `lc-combobox showArrow` | With a choice made it looks like a select but doesn't act like one: the choice isn't marked, and typing appends to it |
| **R-4-2** | should-fix, old | `lc-password-input`, `lc-textarea`, `lc-file-upload` | Beside a long text only 32 to 74 px are left |
| **R-4-3** | nit, old | `lc-calendar`, `lc-notification-center` | Options in rows: the lowest pixels of one belong to the option below |
| **R-4-4** | should-fix, old | `lc-toggle-group fullWidth` | Enlarged text in a narrow place: options stand up to 105 px outside their group |
| **R-4-5** | should-fix, new in 4.2 | `lc-number-input fullWidth`, `[showSteppers]="false"` | The value stands in the middle of the wide field, not where the text of the fields above it starts |
| **R-4-6** | nit, new in 4.2 | story `form-input--beside-a-long-text` | The date is cut: "01/03/2…" |

**R-4-1.** (a) The open list shows all options, none marked. ArrowDown starts at "4711 Administration" although "4713 Construction" is chosen; a list of 60 opens at its top (318 of 2,172 px in view) with option 46 chosen. `lc-select` marks it, starts there and scrolls to it. (b) Typing after a choice gives "4713 ConstructionSa" and "No results". (c) Leaving the field keeps that text while the value is still 4713. **Fix, only with `arrow()`:**
- The chosen option gets `parts.option-selected` and `aria-selected="true"` as in `lc-select`; on opening it is scrolled into view with `block: 'nearest'` (scrolling tried, the mark not).
- The first ArrowDown or ArrowUp starts at it. Don't highlight it on a click: Tab takes the highlighted option. Not tried.
- The click that opens the list selects the text while it is still the label. Tried in Chromium and WebKit, 1280 and 360 px touch: "Sa" then leaves "4712 Sales", Enter takes it, the arrow shows all five again.
- Leaving the field without a choice sets the text back (`query.set(selectedLabel())`, as `reset()` does). An emptied field: keep what it does today (wrong, see R-4-7). Not tried.
- (b) and (c) are in the plain combobox since 4.1.0 ("Juli 2026Sa"). Changing them there changes fields in use: **backlog**.

**R-4-2, build now** with `mix.least-width`. Tried in a row beside a text, 1280 / 360 px: password 59.6 / 68.5 → 128, textarea 32 / 38.9 → 128, file upload 74 → 128 (231 → 147 px high); 118.4 at 320@32. Free fields, columns of `1fr 1fr` in 328 px and columns of 160 and 118 px stay equal, page +0. As tried, the line stands on `.lc-password-input` with its gap (`var(--lc-space-1)`), on `.lc-textarea-wrapper`, and for the file upload on `:host(:not(.lc-file-upload--picker))`, because the picker is `display: contents` and its line would land in the layout of the page.

**R-4-3, build now, in the shared parts:** `isolation: isolate` in `parts.segments` and `z-index: -1` on the hit area of `parts.segment`. Tried at 320@32 with a mouse: 6 of 231 and 12 of 385 points answered by the row below → 0; touch and 100 % as before (44 to 45.5 px, mouse 32.5). A disabled option keeps no hit area.

**R-4-4, build now.** With `fullWidth` an option never gets narrower than its longest word. Past the right edge of the group, 200 % text: 118 px box 83 and 92 px (320 touch), 96 and 105 (1280); 160 px box 41 and 50, 54 and 63. **Fix (tried),** in the block for enlarged text, only with `fullWidth`: option `flex: 1 0 auto; min-inline-size: 0`, label `min-inline-size: 0; overflow-wrap: break-word` and `mix.hyphenate`. On touch it must also beat `flex-basis: 44px` and the least width of the label, and the option keeps `min-inline-size: 44px`; with the basis of 44 px left in place all options squeeze into one row and break.
- Result: 0 px outside in both boxes at both widths; the words break inside. Beside a text the group keeps its longest word (213 and 225.5 px, as before), so the squeeze to one letter the report feared doesn't happen.
- Stories with `fullWidth` at 320@32, 360@32 and 1280@32: same rows and heights, nothing outside. Only the widths inside a row follow the words (328 px: 160 / 160 → 151 / 169). At 360 px and 100 % identical. The hyphen was not tried.

**R-4-5, fix (tried):** with `fullWidth`, without steppers and without a unit `text-align: start` and `padding-inline: calc(var(--_height) * 0.42)`: the text starts at 32.1 px (1280) and 35.5 px (360), exactly as in `lc-input`; before 202.4 and 174.4. With a unit the value stays at the end beside it. The narrow field stays centred: there the middle is right, so the open point is closed without a change. Please add a story.

**R-4-6, fix (tried):** `min-inline-size: 160px` on the date field of the story shows it whole at 360, 768 and 1280 px (needs 157 of 126 px today), and one sentence in its description and the changelog: a date beside a text needs 160 px, the page sets it. The 128 px of the kit stay: with 160 px columns of `1fr 1fr` in 328 px come apart (156 → 160), and in 296 px two fields no longer fit. At 200 % the date stays cut at 160 px.

### Open points decided without a change

- **`lc-date-range-picker` in 160 px:** in a fixed column of 160 or 118 px it is exactly that wide, its text ends with "…", 0 px outside. Only a `1fr` column grows to the period (171 px, touch 188); `minmax(0, 1fr)` holds it. A smaller least width would cut the second day beside a text.
- **A wrapper that binds `touched`, `errors` and `invalid` by hand counts as a form:** accepted. Writing back through `valueChange` works, and the helper says so.
- **`$&` in the badges of `lc-bottom-nav` and `lc-sidenav`:** WP2, as decided.
- **Backlog, nit, old:** a placeholder is cut in the middle of a letter in `lc-combobox` and `lc-search-input` at 128 px ("Find a projec"); `text-overflow: ellipsis`.

### Deviations: all accepted

AC-56, 57 (no line in a `<th>`; 140 and 200 px give way) · AC-58 · AC-64, 121 (16 px on touch, so iOS doesn't zoom; a word breaks) · AC-129 (`min(4rem, 37vw)`: a field that fills its column must not widen it) · AC-136 (hyphenation only) · AC-109 (place of the spec, nothing after destroy, `lc-radio-group` uses the helper) · `role="alert"` on the error of `lc-checkbox` (WCAG 4.1.3) · the changed assertions.

### Additions to the AC-6 list: confirmed, please add to `spec.md`

- **As reported in `build-wp4.md` → *Differences to the baseline*:** at 360 px `number-input` (19 stories), `switch` (15), `stepper` (9), `file-upload` (19, `--image-grounds-white-logo` 12 px higher), `color-picker` (9), `rich-text-editor` (5), `command-palette` (5), `combobox--in-a-narrow-column`, `select--labels-in-a-form-de`; at 360 and 1280 px `slider` (8), `target-bar` (8), `filter-bar--above-table`; at 1280 px `stepper--narrow-container`.
- **Of other parts:** `markdown--mermaid-support` (`eae11180`) and six shots with `lc-alert` above the fields (AC-125). **Raster:** the 10 shots named there. R-4-1 to R-4-5 add none at 100 %, except R-4-1 in open lists with `showArrow`.

## For the memory

- A combobox that looks like a select needs its behaviour too: the choice marked, the start at it, the text selected on opening and back on leaving.
- A `::after` line for the least width needs an exception where the host can be `display: contents`. Keep it at 128 px or less, or `1fr` columns on a phone come apart.
- `z-index: -1` in an isolated group keeps hit areas under the neighbours. The coarse `flex-basis: 44px` of a segment has to be reset together with its least width.
- A field that selects its text on opening is emptied with one key: decide what an emptied field shows while its value stays.
- Headless Chrome on macOS paints selected text in `color-scheme: dark` with a light grey, also without the kit: don't take the contrast of a selection from it.
