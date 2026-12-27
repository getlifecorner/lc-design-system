# Review 092, package "rows": AC-39…44, total and status dot of the description list (AC-94, 95, 102, 103)

## Round 1 — 2026-12-26, commit `688d0119`

- **Reviewed:** the frozen Storybook `tmp/092/storybook-rows` (`98bf622e`; `688d0119` changes only `kit-icons.spec.ts`) against the baselines of 4.0.0, in Chromium.
- **Shots:** `tmp/story-shots/092/rows/`: `new/` (13 stories × 360 · 1280 × light · dark), `changed/` (6 stories, full page), `states/` (focus rings), `sheet-*.png`; 12 pictures opened, the rest measured. Scripts and logs: `tmp/092/rb2/`.
- "@200" = 200 % text at 360 px. Besides 360 and 1280 px, AC-39, 40, 42, 43, 95 and 102 were measured at 320 px and in RTL, AC-44 at 320 px, AC-94 in RTL. No run and none of the shots overflows sideways.

| AC | Result | Evidence |
|---|---|---|
| 39 | pass | Hover ground = inside of the card: 360 px 17…343, 320 17…303, 1280 17…387, @200 33…327, mirrored in RTL, also with `padding="none"`. Texts and heading at 34 (RTL 326) |
| 40 | pass, but R2-1, R2-2 | Action boxes ≥ 44 × 44 px; rows 45.6 (`stacked` 62.6), avatar rows 44 (`sm` 36), picture centred; term, value and action on one baseline, with an icon too; tab order as asked; names "Change: Project lead", „Ändern: Projektleitung“; nothing cut at 320, 360 and @200 |
| 41 | pass | 71 / 71.6 with an action / last 70 px, `sm` 57 / 57.5 / 56; lines `--lc-divider`, dashed for `divider`, straight on a clickable row; @200 141 / 188.5 / 140 |
| 42 | pass | Link and clickable rows ≥ 44 px (two lines 65); chevron 20 px at the row's end, centred, mirrored in RTL; every point of the row hits the link except the action; ring 2 px, offset 2, in light, dark and forced colours; order link → action → next row |
| 43 | pass | Root 32 px: picture, initials, member colour, square (radius 25 %) and person 32 × 32 px, text 12, dot 10 in its corner; group boxes 32 × 32, steps 32/32/30; without the hooks 64 × 64, text 28 |
| 44 | pass | `xs-sm` 28 px, text 12, dot 9, ring 2 · `lg-xl` 56 px, text 20 (member colour 18), dot 16, ring 3; text ≥ 5.46:1 |
| 94 | pass | Beside `lc-table` (360, 1280, light, dark, RTL, @200) line 2 px above, none below, ground, weight 600, ink, 14 px and tabular figures equal `tfoot tr`, in `rows`, `stacked`, `sm`, with lines and with `values`. Text 15.04 / 8.20:1 (light / dark), "Plan", "Ist" 6.63 / 5.60, term lines 5.03 / 4.72. All 20 totals keep their look on hover; ring 4 px inside the ground, 5.42 / 5.59. Forced colours: line 2 px, ground `Canvas` |
| 95 | pass | Ground 17…343 directly in a card (320 17…303, @200 33…327, RTL the same); in a component of its own 26…334, with `flush` 17…343; on the page 16…344. Texts ±0 px in all six stories |
| 102 | pass | Every word has ink, 500 and 14 px of a plain value; a link keeps its colour, a suffix stays muted; dot 8 × 8 px, 8 px before the word (@200 16 / 16). `sm` isn't in the story: covered by the build's measurement and `status-emphasis.spec` |
| 103 | pass | Dot 4.25 / 4.25 on the card, 4.01 / 5.41 on the page, 3.90 / 3.77:1 on a hovered row, `aria-hidden`; forced colours: dot in its colour, word `CanvasText` |
| 6 | pass | 24 of 24 shots of the six changed stories differ as AC-94 asks: 136 other rows moved 0 px (±0.02); total 41 → 39, `sm` 30 → 36, `stacked` 66 → 64, room below it in the card 24 → 0. The unchanged stories are in the build report |

**API against design-b2 §2 and design-b6 §1, §4:** names, types, defaults, JSDoc with `@default`, argTypes and exported types agree.

### Findings

Both are mistakes of my design, not of the build. **The fix is in [design-b2.md](design-b2.md), AC-40…42:** the lines marked "corrected" in the SCSS block, with a table of the heights before and after. I tested it in the built stories (532 rows at 320, 360, 1280, @200, RTL and with dotted leaders: 19 lower, none higher, no overflow). Rows without an action, a person or a chevron stay as in 4.0.0.

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| R2-1 | should-fix | `rows`, value and action that wrap together under the term: `row-avatars` at 1280 and 320, `row-actions`, `row-actions-de`, `chevron-rows` at 360@200 | Side by side at the row's end, 8 px between the boxes (16 @200) | Both have `margin-inline-start: auto`, which halves the free room: the value floats in the middle, 28.7 px before the action at 1280, 22.7 at 320, 17.7…40 @200. **Fix:** no `auto` on the action, `justify-content: flex-end` on the row, `margin-inline-end: auto` on the term |
| R2-2 | should-fix | `rows` with an action, a person or a chevron, most of all at 320 and 360 | Lists on phones don't look squeezed (owner): a row breaks only when its texts need it | The invisible leader keeps 32 px between term and value even where the extra takes room: „Ansprechpartnerin“ at 360 is 66 px high instead of 45.6, "Landscape architect" 59 instead of 44, "Project lead" at 1280 77.5 instead of 45.6, "Planting plan" 58 instead of 37. **Fix:** `min-width: 0` on the leader of these rows, not with `showLeaders` |

### The ten deviations of the build report: all accepted

| # | Deviation | Why |
|---|---|---|
| 1 | AC-43 values as "px of px" | the numbers are the design's |
| 2 | Icon of an action `xs`, with an empty line of text before it | word and value share their baseline (0 px instead of 3.1) |
| 3 | Blank `action`, `avatar: null` count as none; a link emits for a plain click only | as `lc-list` does it |
| 4 | The link row follows the link that is drawn; `clickable` gives every row the chevron | a chevron never promises a page that isn't there; for the JSDoc see N2 |
| 5 | `.lc-dl__row:focus-within`, only in lists with a total | 12 of 12 tab stops show their whole ring; the older assertion stays |
| 6 | Last item by index | same result, ES2020 |
| 7 | `stacked` total 64 px without lines | right, with lines it is 72; my mock had their class |
| 8 | Second card in `flush-in-a-card`, boxes in `total-beside-a-table` | shows a supported case, and the card ends at its content |
| 9 | Tone names in the argType of `items` | the old names were from before 4.0 |
| 10 | Demo address made from the name | `example.com` is reserved, and none of the six names has an umlaut |

The two changed assertions the designs didn't name (`description-list.wrap`: `hyphens` for one selector; `kit-icons`) have good reasons.

**Not looked at:** the demo, because there was no build of it (see round 2).

**Verdict:** changes requested (R2-1, R2-2)

## Round 2 — 2026-12-27, commit `66235b7e`, in the joined state `3fd226e6`

- **Reviewed:** the frozen Storybook `tmp/092/storybook-sidenav` against the heights in [design-b2.md](design-b2.md), AC-40…42. Everything was measured again, because the button and the card have changed through other parts since round 1: seven stories at 320, 360, 1280 and @200, LTR and RTL, with and without `showLeaders`; 1,920 rows each in Chromium and WebKit (mouse and touch), 960 in Firefox (mouse).
- **Shots:** `tmp/story-shots/092/rows-r2/`, 10 sheets opened; scripts and data: `tmp/092/rb2/r2/`.

| Point | Result | Evidence |
|---|---|---|
| R2-1 | fixed | Value and action end the row together, 8 px between their boxes (16 @200), on one baseline |
| R2-2 | fixed | All 15 heights of the table, the same in RTL and to touch; no row is higher than in round 1. Term and value stand ≥ 16 px apart, ≥ 32 with `showLeaders`. The same heights in all three engines, only Arabic is wider in WebKit and breaks earlier. The lists look calm at 320 and 360 px, not squeezed |
| N1, N2 | done | Ben Ito in both lists; JSDoc and argType as worded |
| AC-39…44, 94, 95, 102, 103, 6 | pass | 56 of the 76 shots of round 1 have the same hash; the 20 others are `row-actions-de`, `row-avatars`, `chevron-rows`, `chevron-rows-rtl` and `status-dot-only`. No axe violation |
| Touch | pass | 684 of 684 taps each in Chromium and WebKit hit their control (middle and edges of every action, link and clickable row at 320, 360 and @200); targets ≥ 44 × 44 px |
| Density | pass | `roomy` at 768 and 1280 px: the same gaps, no overflow; on a phone equal to `compact` |
| Demo (`fd9c0123`) | pass | EN and DE: the row with "Email" is 45.6 px high in all five projects at 320, 360 and 1280, its target ≥ 44 × 44 px, no overflow, also @200; avatar in the settings 56 × 56 px, text 18 |

**Notes**

- AC-6: nothing new; `66235b7e` changes no story of 4.0.0.
- Accepted, both at their old height: „Benachrichtigungen“ (1280) is hyphenated beside its value instead of whole above it, and the value of "Planting plan" (320) takes two lines beside its term. That is the rule since 3.39: a value moves below only when there is no room beside the term.
- Not looked at: a real phone, a screen reader, touch in Firefox.

**Verdict:** approved. No finding is open.

### For the backlog (nits)

Nothing new. N1 (`status-dot-only`: Ben Ito is the project lead, Nora Castellan the accountant) and N2 (JSDoc of `showChevron`: "Without `clickable`, an `external` link keeps its own icon instead.") are done. The six points under "For the backlog" in [build-b2-rows.md](build-b2-rows.md) stand.
