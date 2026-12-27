# Review 092, part "large text": the rows of design-large-text.md

**Verdict: approved.** No finding of this part is open. Closed in round 3: R-T1 on `1e3cf970` and `21134db6`, R-T2 (*The fields*) on `09c6976d` with its deviation accepted, R-T3 (a week with seven options on a phone) on `a3f8a972`. Rows 1, 2, 3, 5, 6, 7, 10, 11, 12 and 13 and the two new glyphs are approved. Row 4 is reviewed with `review-b4.md`; rows 8 and 9 are backlog. The *Queue* and *Backlog* sections wait for the next bundle.

## Round 1 — 2026-12-27, rows 1, 3, 5, 7, 11, 12, 13 (`fe6f1e19..a3bc226f`)

- **Reviewed:** the frozen Storybook `tmp/092/storybook-lt1` against `tmp/092/storybook-r1` (`627ae9a9`), the code of the four commits, and the values in [design-large-text.md](design-large-text.md).
- **How:** German, touch, 320 and 360 px, 100, 125, 150 and 200 % text; RTL at 100 and 200 %; WebKit; a mouse for AC-6. Scripts and output: `tmp/092/b3/large-text/r1/`, pictures: `tmp/story-shots/092/b3/large-text/r1/` (10 sheets opened in both rounds).

| Row | Verdict | Evidence (touch, 360 / 320 px) |
|---|---|---|
| **1** `lc-toggle-group fullWidth` | values met, **AC-6 fails → R-T1** | 100 %: "Kostenstellen und Budgets \| Rechnungen" two rows of 322 / 282 × 38, group 88 px high; periods 3 × 106 / 92.7 px in one row; seven days 44.3 px in one row / 6 + 1 rows of 45.3. 200 %: 147 px high, the first label on two lines; days 4 + 3 / 3 + 3 + 1 rows. 0 words and 0 options past their box |
| **3** `lc-rich-text-editor`, modes | pass | 200 %: 49…311 / 49…271, inside the frame (33…327 at 360 px), three rows, 282 px high (`with-label-de` 188). 100 %: one row of 310 × 50 as before |
| **5, 12** `lc-checkbox`, `lc-radio` | pass | 200 %: page +0; "Benachrichtigungen" 88…312.7, "Einzelbenachrichtigungen" 88…321.6, two lines each with a hyphen |
| **7** `lc-list`, initials | pass | 16 px in 38 (5.4 px to the edge), 20.2 in 48 (7.4 px); at 100 % 14 and 16 px as before |
| **11** `lc-notification-center`, head | pass | 200 %: title 50…248.5 on two lines / 50…194 on three, count 277.6…294.4 / 237.6…254.4, panel to 328 / 288; filters in four / five rows. 100 %: title and count on one line |
| **13** taps in rows | pass | Wrong taps 0 % in every story with a switch or filters (31 % before in `navigation-menu--account-panel`); 6 px between the rows; tap height 44 px at 100 % (lg 48), 45 to 54.5 at 200 % |

At 125 and 150 %, in RTL (mirrored) and in WebKit the same within 1 px, the page never wider than its window. In the drawer (`in-drawer`) and in menus nothing changes at 100 %.

### R-T1 — must-fix, regression of 4.1.0: in a row or a grid the switch gives way until its letters stand one below another

**Cause.** `flex-wrap` with `overflow-wrap: anywhere` makes one letter the least width of the group. Everything that relies on that width squeezes it: a flex item, a grid track, `min-width: min-content`. My check for AC-6 left out `lc-filter-bar`, which uses `fullWidth`. The plain switch has the same fault at enlarged text through `segment-in-rows`.

| Place | 4.0.0 | Built | With the rule |
|---|---|---|---|
| `data-display-filter-bar--default`, 360 px, 100 %, mouse / touch | bar 232.5 px high, select and switch each on a line of 328 px | 191 / 195 px, side by side, 158 px each: "Select an o…", switch in two rows | as 4.0.0 |
| `--with-preset-values`, `--keyboard-focus`, 360 px, 100 % | bar 151 px, "All \| Active only" in one row | 191 / 195 px, two rows | as 4.0.0 (touch: *Notes*) |
| "Monat \| Quartal \| Jahr" `fullWidth` beside a heading, 100 %, row of 480 px | 222 × 44 | 174 × 84; with `flex: 1` 94 × 124 | as 4.0.0 |
| the same in a row of 328 px | 222 × 44 | 117 × 124; with `flex: 1` 47 × 325, words broken | as 4.0.0 |
| the plain switch in a row of 328 px, 200 % | 161 × 145 | 89 × 550; with `flex: 1` 88 × 640, one letter a line | as 4.0.0 |
| the highest switch of 160 places per set of labels, with and without `fullWidth`, 100 and 200 % (Chromium): short / long / one word of 24 letters | 145 / 98 / 145 px; options up to 171 px past the switch | 648 / 1,452 / 2,043 px | 153 / 192 / 468 px; no option and no word past the switch |

**The rule** (tested as a compiled sheet, without `!important`; built as `1e3cf970`). With touch it had a second fault, the least width of an option with its full sides: round 3.

```scss
// toggle-group.component.html: the label in an element of its own, <span class="lc-toggle-group__label">{{ option.label }}</span>
// toggle-group.component.scss
:host(.lc-toggle-group--full-width) {
  display: block;
  max-inline-size: 100%;
  // As wide as its box. Towards a row or a grid it asks for its options side by side, as up to 4.0; they take rows only where the box itself is narrower.
  .lc-toggle-group { display: flex; flex-wrap: wrap; inline-size: max-content; min-inline-size: 100%; max-inline-size: 100%; }
  .lc-toggle-group__btn { overflow-wrap: break-word; } // was `anywhere`; the rest as built
}
.lc-toggle-group { &__label { min-inline-size: 0; } } // a text directly in the option never gets narrower than its longest word
@include mix.enlarged-text { :host(.lc-toggle-group--full-width) .lc-toggle-group { inline-size: auto; } } // new, after the two that stand there
// _parts.scss, segment-in-rows: `overflow-wrap: break-word`. Not `anywhere`: one letter would be the least width, and a row or a grid squeezes the switch to it.
// filter-bar.component.scss, below 640 px: &--toggle { min-width: auto; max-width: 100%; } instead of `min-width: min-content`
```

- **Tested:** 960 places (480 in Chromium, 240 each in WebKit and Firefox: short labels, long labels, one word of 24 letters × row, wrapping row, grid, column, block, `min-content` and `fit-content` box × 328 and 480 px, 100 and 200 %): none worse than 4.0.0. Where the place is narrower than the words, the switch still passes it, less often than before: in 32 / 48 / 80 of 160 places instead of 32 / 80 / 118. Stories: 75 pairs at 100 % against the state before, 64 at 200 % against the build; only the three filter bars under *Notes* differ, rows 1 and 13 keep their values. Demo `/costs`, `/reports`, `/settings`, `/tasks`: with a mouse at 100 % no box moves. The filter bar with long German labels stood 34 to 168 px out of a phone in 4.0.0, now two rows, page +0; that needs the line in `filter-bar.component.scss`.
- **Specs:** `labels.large-text.spec.ts`: `wraps` with `break-word`, the three sizes of the group, `inline-size: auto` when enlarged, the label's `min-inline-size: 0`; one more assertion for the filter bar below 640 px. The editor's own `anywhere` in the same file stays. No new story: the filter-bar stories show it.
- **Changelog draft:** l. 114, "Options that fit stay equally wide in one row" needs "on a touch screen a longer word takes more than its part"; l. 139, *Cards and actions*, add `lc-filter-bar` with a switch on a touch screen (options as wide as their words).
- **To check after the fix:** the rows of the table, at 200 % the values of rows 1 and 13, and the three filter bars.

## Round 2 — 2026-12-27, rows 10, 2 and the glyphs (`tmp/092/storybook-lists`, `555fa610`), row 6 (`tmp/092/storybook-drawer`, `833d46cb`)

Own probes for cut, overrunning and overlapping texts, taps, lines and page width: touch, 360 / 320 px, 200 % text; then 125 and 150 %, RTL and WebKit, row 6 in Firefox too, all with the same result. No later commit up to `e85b5f34` touches the sheets or templates of these components.

| Row | Verdict | Evidence (touch, 200 % text, 360 / 320 px) |
|---|---|---|
| **10** `lc-list` | pass | `german-labels`: text 235 to 245 / 195 to 205 px on 3 to 5 / 3 to 6 lines, rows 219 to 400 / 219 to 445. `rich-items` 154 / 114 px, `large-size` 182 / 142, `contact-list` 200 / 160. End part 27 px from the row's end beside a chevron, 0 without; the chevron at the row's end. Nothing cut (but the clamp, *Queue*), over another or out of its row, page +0, controls at least 44 px high. At 125 and 150 % `with-badges` stays on one line |
| **2** `lc-calendar` | pass | Eight stories. Switch 50…310 / 50…270 (34…326 / 34…286 with sides of 16 px), two rows, 90 px high, 45 to tap, 0 % wrong taps; at 150 % one row. English names one letter, German "Mo" kept, 0 texts cut or over another. Numbers 7 / 1.3 px apart, the picked day covers nothing, 0 of 42 cells pick another day. "No events" starts where its date starts |
| **6** `lc-sidenav`, drawer | pass | Panel 0…316 / 0…280. × 260…300 / 224…264 at y 32…72, beside a brand picture 262…306 / 226…270 at y 10…54, 44 px to tap, nothing under it. 0 names cut, page +0. New story: the long name on 3 / 5 lines, the levels start at 67, 104 and 117 px, the hint exactly under its name. All 29 stories with an open drawer at both widths: no text of the navigation is lost |
| **6** at 100 % text | pass | Touch, 360 px: 68 of 68 stories of `lc-sidenav` and `lc-sidenav-placeholder` with every box as before |
| Glyphs | pass | `notes.md` ("M↓") and `icon.svg` in `components-tree-view--file-types`, light and dark: stroke, size and colour as their neighbours, no failed request; no box moves, `--changes` unchanged |

**Answers**

- **Row 6, the two rules beyond block 6 are right and stay.** Without `-webkit-line-clamp: none` the brand "Farnholm Projektsteuerung" shows 80 of its 200 px; with the two starts of the hint it stands 0 px off its name in all three cases. The rail and `lc-sidenav-placeholder` get no rule, so AC-76 stands.
- **Row 2:** the addition `::before { inset-inline: 0 }` is right. "Mo" 3.3 px past its column and the oval mark at 320 px are accepted: they come from the story's sides of 32 px. With a page's 16 px the column is 38.6 px, the names stand 7.6 and the numbers 5.8 px apart.
- **Firefox with reduced motion:** queue, first row below. No must-fix: 4.0.0 has the same switch and the same rule, and the layout there stays that of 4.0.0.

### Notes (AC-6, 100 % text)

- **Touch, 360 px.** Row 13: seven stories of `lc-notification-center` are 4 px higher (`all-read`, `default`, `grouped-by-category`, `keyboard-focus`, `priority-on-unread-rows`, `touch-targets`, `with-priority`). R-T1 with its rule: options as wide as their words in `filter-bar--with-preset-values` and `--keyboard-focus` (76 and 76 → 46 and 107 px) and `--above-table` (75 and 75 → 62 and 88), the bars as high as in 4.0.0.
- **Mouse, 360 and 1280 px.** Rows of round 1: 187 stories, 356 of 374 pairs equal, 3 are R-T1, 15 the clock of `lc-log-viewer`. Rows 10 and 2 and the glyphs: 58 older stories, 112 of 116 pairs equal, the other four are `tree-view--file-types` and `--long-names`, where only the glyph changes.

### Queue (next bundle; in 4.0.0 too or no worse than there; 200 % text)

| What | Measured | Proposal |
|---|---|---|
| Foundation, reduced motion, Firefox: a text size that changes on the open page switches no enlarged-text block on before the next load (all twenty components, `build-drawer.md`) | `hints-and-reasons-german`, `top-slot`: 0 of 6 and 0 of 7 names wrap; right after a load, without reduced motion and in Chromium | In the same block of `_utilities.scss` add `*, *::before, *::after { transition-property: none; }`, **without** `!important`. Tried on both stories in Firefox and Chromium: the switch follows in both directions and a declared transition still fires `transitionend`, which `0s` would stop. Cause: `transition-property` is `all` on 177 of a story's 188 elements, so 0.01 ms moves the switch itself. The kit already writes `none` by hand for the same cause in the menu, the command palette and the log viewer, and declares `all` nowhere. Try it on the whole kit |
| `lc-notification-center`, row | The × covers 20 px of the title at 320 px ("Rechnung überfällig", 2 of 5 rows); its hit area of 88 px reaches 23 / 63 px over the text | Room for the × beside the title; the hit area in px, as in row 13 |
| `lc-list`, description | Clamped to two lines (`clampDescription`): `rich-items` shows 2 of 8 to 9 lines at 360 px (at 100 % 2 of 5) | Release it in the enlarged-text block, as the sidenav does; look at the clamps of card, kanban board, table, select and gantt chart too |
| `lc-chip` | "Assigned to me" 313 px in 256 at 320 px (`chip--filter-bar`, page +25) | Let the label wrap |
| Demo, 768 and 1280 px, German | `/reports` +281 / +209 px (`lc-date-range-picker` in `div.period`), `/costs` +8 at 1280 px (`p.figure`), `/settings` +22 at 1280 px (`.part`: its head takes 15.5rem, 496 of 775 px) | The demo's own CSS: two columns only where both fit |
| `lc-notification-center`, message | A long number 21 px past its column at 320 px in the drawer, inside the window | Let it break |

(a) and (c) of `design-large-text.md` stand; (b) is built with row 2.

### Backlog

- Sidenav, drawer: between 100 and 125 % text the layout of 100 % stays (at 120 % names are cut and the × lies over the brand's link), as in 4.0.0 · a name with a marked search hit can break without a hyphen ("Rechnungs|eingangsprüfung" at 320 px; the browser doesn't hyphenate across the mark) · beside `logoBrand` the row keeps 136 px for the ×, more than it needs · the sample's account name in `bottom-slot-drawer-de` ends in "…" at 320 px.
- Editor: modes at 200 % are 88 px high each (`min-height: var(--lc-touch)` in rem; px, as in row 13, would do). `lc-log-viewer`: the level pills keep the same rem value as least width (not measured).
- Calendar, week view on a phone: the date button starts 8 px (200 %: 16) before the title and "No events".
- `lc-toggle-group`: at 200 % a short first option can stand alone above a row of two; accepted.
- `lc-list`: words of fewer than 12 letters break without a hyphen in a narrow column ("Compon|ent").
- `filter-bar--above-table`: +23 px at 200 % from the story's own `<table>`.

## Round 3 — 2026-12-27 (`tmp/092/storybook-lt3`, `1e3cf970`)

### R-T1, part 1: closed

In 200 places (row, wrapping row, grid, column, block, `min-content`, `fit-content`; 328 and 480 px; mouse and touch; 100 %) no switch that was intact in 4.0.0 has more rows; 0 words broken, 0 past their option. Stories at 360 and 320 px, 100 and 200 % text, touch: 88 switches, 0 % wrong taps, rows 1 and 13 as designed. With a mouse no box of a switch differs from 4.0.0.

**Please agree: yes, the label brings the 44 px.** A basis doesn't count in the width a group asks for; my rule was wrong there.

### R-T1, part 2 — must-fix, regression of 4.1.0: with touch, short labels take a second row at 100 % text

**Cause.** `min-inline-size: fit-content` counts the full sides of an option (10, 14, 16 px). In 4.0.0 the words used the sides up, so more of them fitted.

**Please decide: build `tmp/092/b3/tight-switch-final.patch`** (applies to `a5e8b7cc`; `toggle-group.component.html` and `.scss`, no API), not `tight-switch.patch`, and not as built. What it does, only with `(pointer: coarse)`:

1. Option: sides of `0.5rem` and `flex-basis: 44px`, so a line breaks by max(44 px, words + 16 px).
2. Group: `margin-inline-end: calc(var(--_options, 0) * 2 * (<side> - 0.5rem))`. The group fills its box, so the margin counts only in what it asks a row or a grid for: the full sides, as in 4.0.0. The template sets `--_options` with `fullWidth` only. Enlarged text sets the margin to 0.
3. Label: the least width stays as built; it carries the 44 px in the same request.
4. A plain element `.lc-toggle-group__box` between host and group (`display: contents` without `fullWidth`), because the margin would be room to scroll in a host with `overflow`.

| Touch, 100 % text | 4.0.0 | As built | `tight-switch.patch` | Final |
|---|---|---|---|---|
| "Tag \| Woche \| Monat \| Quartal \| Jahr", `md`, 328 px (phone of 360) | one row, 44 px high, 63 each, 16.8 between two texts | 88 px high, "Jahr" alone in a row of 322 | one row, 55 / 69 / 64 / 72 / 55 | one row, 60 / 65 / 60 / 68 / 60, 18.1 between two texts |
| "Offen \| In Arbeit \| Erledigt \| Archiviert", `md`, 328 px | 79 each | 88 px high, 106 ×3 and 322 | one row, 73 / 81 / 74 / 88 | one row, 77 / 77 / 77 / 84 |
| "Mo … So", `md`, 328 px | 44 each | 88 px high, 52 ×6 and 322 | one row, 44 each | one row, 44 each |
| Two rows where 4.0.0 had one readable row, switch alone on its line: Chromium, 247 places (288 to 380 px, `sm`, `md`, `lg`) · WebKit · Firefox, 86 each | | 39 · 22 · 22 | 4 · 2 · 2 | **0 · 0 · 0** |
| Label changed there and back, or box resized: different from a fresh page, 240 checks each in Chromium · WebKit · Firefox | | | 0 · **25** · 0 ("Monat \| Quartal \| Jahr" 222 → 198 px) | **0 · 0 · 0** |
| In a row or a grid: more rows where 4.0.0 was intact | | 0 | 0 | 0 |
| 12,960 switches with room for their words in each engine (your test) | | 0 | 0 | 0 |

The WebKit result decides it: a padding in percent stays at its old value there after a label has changed. The three label sets above are measured with the patch as written, in all three engines, with the same widths; `overflow-x: auto` on the host scrolls 0 px.

**Assertions and texts that change with it**

- `styles/labels.large-text.spec.ts`: enlarged group `{ 'inline-size': 'auto', 'margin-inline-end': '0' }`; new in the 44 px test, coarse pointer: `${FULL} ${GROUP} ${OPTION}` = `{ 'flex-basis': '44px', 'padding-inline': '0.5rem' }` and `${FULL} ${GROUP}--${size}` = the margin of its size; new: the box is `block` with `fullWidth`, else `contents`. The label rules and `${FULL} ${OPTION}` = `{}` stay.
- `toggle-group.component.spec.ts`, new: the box holds the group; `--_options` is the number of options with `fullWidth`, and there is no style without.
- Story `full-width-long-labels-de`: text and the JSDoc of `fullWidth` stay. Add one switch in the default size, "Tag | Woche | Monat | Quartal | Jahr": no story shows more than three words.
- Changelog, l. 141, *Cards and actions*: "with many short labels, because each option … `size="sm"` one)" becomes "where a word needs more than its equal part (it keeps 8 px on each side)"; the part on `lc-filter-bar` stays.

**To check on the build** (touch, 100 % text; your numbers are enough, no further round if they match)

| | 360 px | 320 px |
|---|---|---|
| `full-width-long-labels-de`, the two long labels | one row, 208 / 112, 44 px high | two rows of 282, 88 px high |
| the same at 200 % | 296 × 147 | 256 × 147 |
| `full-width` | 106 ×3 | 92.7 ×3 |
| the same at 200 % | 2 + 1 rows, 102 px high (144 / 144 / 290) | 1 + 2 rows, 102 px high (250 / 137 / 111) |
| `filter-bar--default` | bar 232.5 px high, three lines | |

Also the three sets of the table at 328 and 343 px, options with a dot, a label changed on the open page in WebKit, and with a mouse every box as before.

**Notes (AC-6, touch, 100 % text):** options as wide as their words in the filter bars, the bars as in 4.0.0 (these values replace those of round 2): 360 px `with-preset-values`, `keyboard-focus` 76 / 76 → 58 / 95, `above-table` 75 / 75 → 66 / 84; 768 px `default` 85 / 85 → 58 / 112, `with-preset-values`, `keyboard-focus` 58 / 95, `project-filters` 84 / 84 → 58 / 109, `above-table` 66 / 66 → 48 / 84. In 4.0.0 "Active only" stood 1 to 5 px outside its option.

### R-T1, part 2: closed on `21134db6`

By the numbers of `build-large-text.md`, *R-T1, part 2*: every value of *To check on the build* matches in the three engines, none of the 147 tight switches has more rows than in 4.0.0 (26 before), with a mouse no box moves, `overflow-x` scrolls 0 px in both directions.

### R-T3 — fix now (should-fix, regression of 4.1.0), closed on `a3f8a972`: a week takes a second row on a phone of 360 px

**The case left open reaches further than one dot.** Neither my label sets nor the developer's had days of three letters, or dots on more than one day. The seven days then miss a few px of a box of 328 px (4.5 for "Mon … Sun" in `md`), and the last one stands alone in a row of 322 px. "Mon … Sun" does so in the default size without any dot, and a German week jumps between one and two rows with the days that have a dot.

| Touch, 100 % text, the same in three engines | 4.0.0 | `21134db6` | With the rule |
|---|---|---|---|
| "Mon … Sun", no dot, 328 px: `md` · `lg` | one row, 44.3 px each, 17.1 · 15.4 between two texts | **two rows**, 88 · 96 px high | as 4.0.0 |
| "Mo … So", dot on "Mo", 328 px: `sm` · `md` · `lg` | one row, 23.9 · 21.3 · 19.9 between | **two rows**, 88 · 88 · 96 | one row, 18.3 · 20.5 · 20.4 between |
| "Mo … So", dot on every day: `md` 328 and 343 px, `lg` 328 to 358 px | one row, `md` 14.5 · 16.6 between | **two rows** | one row, `md` 14.5 · 16.7 between |
| 2,393 switches with one row intact in 4.0.0 (`sm`, `md`, `lg`; ten label sets; no, one, some and all dots; 288 to 398 px): in more rows | | 147 | 60 |

**Rule: `tmp/092/b3/week-switch.patch`** (`toggle-group.component.scss` only, applies to `09c6976d`; no template, no API). Such labels are short, so from seven options on the sides are 4 px instead of 8, only with `(pointer: coarse)`:

```scss
.lc-toggle-group { --_side: clamp(0.25rem, (6.5 - var(--_options, 0)) * 1rem, 0.5rem); } // 0.5rem up to six options
.lc-toggle-group .lc-toggle-group__btn { flex-basis: 44px; padding-inline: var(--_side); }
.lc-toggle-group--#{$size} { margin-inline-end: calc(var(--_options, 0) * 2 * (#{$side} - var(--_side))); } // a row or a grid still sees the full sides
// in the block for enlarged text, :host(.lc-toggle-group--full-width) .lc-toggle-group:
--_side: 0.5rem; // with less, one letter asks a row for under 44 px, and 245 of 2,430 boxes take one more row at 200 %
```

**Checked as a compiled sheet in the Storybook of `21134db6`,** Chromium, WebKit and Firefox:

- Up to six options and at 200 % text: every width, height and row as built (1,749 switches; 2,430 boxes alone, beside a heading, in a grid, a column and `fit-content`). With a mouse 0 of 2,430 boxes differ (Chromium).
- Seven and more: never more rows than built, 96 of 1,089 fewer. In a row or a grid the group asks for the same width. The texts stand at least 10 px apart, 0 px past the group, 0 px to scroll. RTL: every width and row the same.
- On the open page: an option taken out and back, a dot on and off, a label changed and back, the box resized, the text at 200 % and back: 2,106 checks per engine, 0 differ from a fresh page. The text size follows in Firefox only without reduced motion, before this rule as after it: the first row of *Queue* in round 2.
- What moves where the row has room: a word that needs more than its equal part gives up to 12 px back to its neighbours, closer to the equal parts of 4.0.0. No story and no page of the demo has such a switch; the week below is the only one with seven options.

**Assertions and texts**

- `styles/labels.large-text.spec.ts`: `${FULL} ${GROUP} ${OPTION}` with touch = `{ 'flex-basis': '44px', 'padding-inline': 'var(--_side)' }`; the margin test follows by itself. New: `${FULL} ${GROUP}` with touch = `{ '--_side': 'clamp(0.25rem, (6.5 - var(--_options, 0)) * 1rem, 0.5rem)' }`. Enlarged group = `{ '--_side': '0.5rem', 'inline-size': 'auto', 'margin-inline-end': '0' }`.
- Story `full-width-long-labels-de`: the week in the default size (without `size="sm"`), with `dot: 'warning'` on "Mo" and "Do"; its text ends with "On a touch screen each option is at least 44 px wide, and from seven options on it keeps 4 px beside its label instead of 8, so that a week stays in one row on a phone."
- `changelog-draft.md`, l. 140: "(it keeps 8 px on each side, from seven options on 4 px)". Nothing else changes.

**To check on the build** (your numbers are enough, no further round if they match): the first three lines of the table at 328 px; the story at 360 px with touch: the week in one row, 44 px high, 44.3 px each; at 200 % text as on `21134db6` in every story with a switch; with a mouse no box moves but the week in the story.

**Closed on `a3f8a972`.** Its sheet is byte for byte the one measured here, and in a frozen copy of its Storybook 0 of 2,430 boxes differ from these values, at 100 and 200 % text in the three engines. The story with touch, the same in the three: at 360 px the week in one row of 7 × 44.3 px, 44 px high, 21.2 px between two texts; at 320 px 6 + 1 rows of 45.3 and 282 px; at 200 % text the two long labels 147 px high and the periods 102, as on `21134db6`. With a mouse the week takes two rows in the story's box of 328 px, because the full sides stay there; in 4.0.0 a week with dots ran out of the switch at that width, 11.5 px with one dot and 37.5 with three. Assertions, story text and changelog words are as asked.

**What stays** (accepted): the 60 cases left were tight in 4.0.0 already, 55 of them with under 4 px beside a word or its dot. On a phone of 360 px that is "Mon … Sun" with dots (0.1 to 2.9 px beside them); the others are rows of four to six options, nearly all with dots, most in boxes under 328 px. There a second row reads better.

## The fields — 2026-12-27 (AC-50, AC-57, AC-137; the questions of `build-compare.md` §5, `tmp/092/storybook-lt3`)

### 1 · `lc-accordion` and `lc-select` (`b68885d4..8134e204`): pass

The command of §5 gives exactly its values, light and dark, at 360 / 1280 px: `form-select--filled-states` 98.0, 106.0, 116.5 / 98.0, 106.0, 113.1 px, `--with-label` 116.5 / 113.1, `components-accordion--settings-panel` 157.5, 118.9, 118.1 / 152.3, 115.9, 115.1; nothing sticks out. **`min(3.5rem, 22vw)` stays:** with `min(5rem, 17.5vw)` a select with × stands 5 to 18 px past AC-57's column of 160 px and 3 px past each of two equal columns at 360 px. **`accordion--nested-variants` stays** (142.6 → 76.8 px): only a floor could hold the body, and it would widen short accordions.

### 2 · R-T2 — must-fix, regression of 4.1.0: beside a text without a width the other four fields lose their own text

**Cause.** My rule in AC-57, not the build. `inline-size: 100%` on the `<input>` leaves a field hardly any least width. That holds a narrow column, but in a grid `auto 1fr`, a flex row or a table cell beside a text without a width the browser gives the field exactly that. A sentence in the changelog isn't enough: a search field then shows not one letter of what was typed.

**Please build a line without height, as in `lc-select::after`.** It counts only where the browser asks how narrow the field can get; a width the app sets still wins. A mixin in `styles/_mixins.scss` is fine; no sheet uses these `::after` yet.

```scss
// search-input.component.scss and tag-input.component.scss
:host::after { content: ''; display: block; flex: 0 0 0; block-size: 0; inline-size: min(8rem, 37vw); max-inline-size: 100%; }
// combobox.component.scss: the negative margin takes back the gap of the column
.lc-combobox::after { content: ''; block-size: 0; margin-block-start: -0.25rem; inline-size: min(8rem, 37vw); max-inline-size: 100%; }
// color-picker.component.scss
.color-picker::after { content: ''; block-size: 0; margin-block-start: calc(-1 * var(--lc-space-2)); inline-size: min(8rem, 37vw); max-inline-size: 100%; }
```

| Width (room for the text) in px, 100 % text | 4.0.0 | As built | With the line |
|---|---|---|---|
| Grid `auto 1fr`, 600 and 900 px, mouse: search `sm` · `md` · `lg` | 195 (149) · 200 (150) · 228 (170) | 50 · 54 · 62 (**4** each) | 128 (82 · 78 · 70) |
| colour picker ("#4a7c59" needs 59) | 222 (174) | 48 (**0**) | 128 (80) |
| tag input | 178 (146) | 92 (60) | 128 (96) |
| combobox `sm` · `md` · `lg` | 150 · 172 · 186 | 98 · 106 · 112 (80 each) | 128 (110 · 102 · 96) |
| Row of 328 px, touch: search `md` · colour · tags · combobox `md` | 220 · 222 · 205 · 201 (page up to +12) | 84 (34) · 63 (14) · 99 (60) · 106 (80) | 128 (78 · 80 · 89 · 102), page +0 |

**`37vw`, not `40vw`:** on a phone of 320 px two equal columns in a card are 121 px wide. 37vw is 118 px; 40vw (128 px) passes them with every field. From a window of 346 px on both give 128 px. **No shorter line for the colour picker:** the 36 px of frame in `build-compare.md` are the `lc-card` around `color-picker--no-swatches`, the first kit element the check finds.

**Checked with the rule injected.** 13 fields in 520 places in each of Chromium, WebKit and Firefox (1280 px mouse, 360 and 320 px touch): natural and given widths, gaps, heights and `1fr` columns of 160, 208 and 296 px as built, no page wider than in 4.0.0. The 81 stories with one of the fields, 1280 and 360 px, at 100 and 200 % text (320 views), and 48 views of the demo: no box moves. `lc-filter-bar` needs nothing of its own.

**Assertions:** `styles/field-spacing.spec.ts`, beside *select: a line without height …*: the `::after` of all four sheets with the same length, and the negative margin of combobox and colour picker equal to the `gap` of its column. `form-combobox--in-a-narrow-column` and its text stay; no new story now (see *Queue*).

**To check on the build** (your numbers are enough, no further round if they match): `beside.mjs` on `form-combobox--sizes`, `--multiple`, `form-tag-input--default`, `form-search-input--sizes`, `form-color-picker--no-swatches`: 128 px in the row and the grid of 600 and 328 px (colour picker 164 with its card), 128 in the table of 328 px (page +9; 4.0.0 +82 to +101). `form-combobox--in-a-narrow-column` at 360 px, 100 and 200 %: as built.

**Closed on `09c6976d`** by the numbers of `build-compare.md` §5. Row and grid of 600 px with a mouse / 328 px with touch, 4.0.0 → as built before → now: combobox `sizes` 150 / 201 → 98 / 106 → 128, `multiple` 186 / 214 → 112 / 119 → 128, tag input 178 / 205 → 92 / 99 → 128, search 195 / 220 → 50 / 54 → 128, colour picker with its card 258 → 84 → 164. In the table of 328 px the page is 9 px wider (colour picker 45; 4.0.0 82 to 101 and 139). Elsewhere no field moves: 400 fields in 265 views in Chromium, 160 each in WebKit and Firefox.

**The deviation is right, the colour picker has the line only with its field** (`:has(> .color-picker__field)`). My rule was wrong there: the line also counts in the natural width, and I had tried it only with the field. A palette alone has no text to lose; with up to three colours it stays 24 to 114 px wide, as in 4.0.0, instead of 128.

### 3 · Story `feedback-drawer--header-end-de`: one drawer

Take the second drawer out of the template and "(the second drawer, on the left, `ariaLabel` „Schnellzugriff“)" out of the text. `[showBackdrop]="false"` is already set on it; the backdrop that dims it belongs to the first. The case without `title` has its test (`drawer.header-end.spec.ts`, AC-20) and its story (`--without-heading`). Nit, taken along because the round is open anyway.

### 4 · Changelog

- *Compatibility*, after l. 150: "**`--lc-card-padding-lg` on a parent** now moves the sides of `lc-header` and `lc-footer` only between 640 and 1023 px, outside `lc-app-shell`: below they read `--lc-card-padding`, from 1024 px `--lc-card-padding-xl` (32 px, roomy 40). Set `--lc-content-padding-inline` to your value instead; it moves the logo, the text and the footer together, at every width."
- l. 97, *Fields in a narrow column*, add: "Beside a text without a width they give way, too, but keep 8rem, on a phone at most 37 % of the window; `lc-select` keeps the first 3.5rem of its choice. Give the text `flex: 1` or a `1fr` column, and the field keeps its width."
- l. 5, *To come*: both sentences are above, and the wording for the switch is in round 3, so the line goes with this build. l. 143 names the five fields already.
- `spec.md`, AC-137 and row 091-n12 of the AC-6 list: "the four text fields keep `min(8rem, 37vw)` (R-T2)". This section answers C-1 to C-4 and A-4 of `open-items.md`.

### Queue (in 4.0.0 too)

- `lc-input` (35 to 39 px) and `lc-datepicker` (50 to 86 px) collapse beside a text without a width: the same line for every field, with one story of all fields beside a long text.
- `lc-filter-bar` beside such a text in a row of 600 px: its own box goes to 0 px, its controls stand up to 200 px past it.

### Backlog

- Select without ×: a longer line (5rem) would give 126 instead of 106 px, as in 4.0.0; only with a shorter one where the × stands.
- 200 % text in a wide window: the line is 256 px, so `1fr` columns of 160 and 208 px are passed by 96 and 48 px (as built 0, 4.0.0 158 to 283). A cap of 160 px would hold them, but leaves a search field with × 4 px for its text.
- Search `lg` or with × at 320 px and 200 % text: the frame alone fills the field, as built. Its paddings and icons could keep the px of 100 %.
- Colour picker: the palette reaches 3 px, with touch 8 px, past both ends of the field, so that the dots stand on its edge. `filter-bar--above-table` at 320 px: page +7 px at 100 % text.
