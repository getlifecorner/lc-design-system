# Review 092, part "fixes": rating, file upload, combobox, drag copy, empty state

**Verdict: approved** (round 2, 2026-12-27, commit `fe6f1e19`). R-X1 is closed; only nits are open (*Backlog* and R-X2, R-X3).

## Round 1 — 2026-12-27, commit `59edd79b`

- **Reviewed:** the frozen Storybook `tmp/092/storybook-fixes` against the baselines of 4.0.0, [review-b3.md](review-b3.md), R-A1 in [review-a.md](review-a.md) and [design-b6.md](design-b6.md) §7. The five components are the same on `fd9c0123`.
- **Shots:** `tmp/story-shots/092/fixes/`: seven stories at 320, 360, 1024 and 1280 px, light and dark (56 shots, axe: 0 violations), 16 in forced colours; 7 sheets opened, the rest measured. Scripts and output: `tmp/092/b3/review-fixes/`.

### Earlier findings

| # | State | Evidence |
|---|---|---|
| R-B3-1 | closed, but it brought R-X1 | All 12 rating stories at 320 and 360 px, 100 and 200 % text, LTR and RTL: 112 ratings, no star on a value, a label or a star, nothing past the root, page = window (4.0.0: `with-count` 350 px on a page of 320). `half-stars` 103.5 px high with five stars of 44 px, `with-count` 55.5, `ten-stars` with stars of 28.8 and 32.8 px |
| R-B3-2 | closed | `reset()` called in the handler of `filesSelect` (`reset-and-own-list`): "Costs.xlsx: This file type is not accepted." stays, and the page's own list is right |
| R-B3-3 | closed | `file-states`, 360 px, Enter and Space, in Chromium, WebKit and Firefox: next ×, after the last row the one before, after the last file the zone, always with a visible mark. A click that left the focus elsewhere takes none |
| R-B3-4 | closed | `open-on-focus-off-de`: „4711 Gartenpflege entfernen“, „4713 Bau entfernen“; `multiple` keeps "Remove chip" |
| R-A1 | closed | `in-a-dialog` with a real mouse: the copy is on top at 3 of 3 points, also dragged out of a slot. Chromium 768 and 1280 px, dark, RTL and without the top layer; WebKit and Firefox 1280 px. Escape takes only the copy, the drop assigns, page = window |

| AC | Result | Evidence |
|---|---|---|
| 96 | pass | Eleven older stories (360, 1280 px, both themes) as in 4.0.0; new CSS only inside `&--start`, template and host unchanged. Type, default, JSDoc and argType as in design-b6 §7 |
| 97 | pass | Story in EN and DE × 320, 360, 1024, 1280 px × 100, 200 % × LTR, RTL: icon to the card title's start edge 0 px. Icon above the text at an own width of 252, 292 and 453 px, beside it at 581 (200 %: above up to 924, beside at 1,180). Gaps 14 px, title to message 4; title 14/21 px (phone 15/22.5), message 14/21; button 44 px on a phone. The 12 combinations of the design: 96 of 96 views right |
| 6 | **fails → R-X1** | All other stories of the five components as listed in *Notes* |

### The two points *For the designer*

1. **Demo card on *Visits*:** open until the demo build of the version. To check there, 360 and 1280 px, EN and DE: the icon starts on the edge of the card's title, page = window.
2. **Two or three lines on a phone: accepted.** Nothing is squeezed or covered, five stars keep 44 px, and at 360 px only the three stories change whose parts don't fit. Not accepted where the line does fit: R-X1.

### Finding

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| R-X1 | should-fix, a change against 4.0.0 that AC-6 doesn't list | `lc-rating` with `showValue` beside a text that wraps: list row, table cell, `auto` column; every window width, also without a label | Stars and value on one line, as in 4.0.0; the stars of a list on one edge | List at 360 px: the value stands below the stars, which start at 196 and 173 px instead of 166.5 in every row. Table at 1280 px with a count: rows 82 px high instead of 57 and 70, although there is room beside the stars |

**Cause:** my rule in `review-b3.md`, not the build. A box that may wrap counts only its widest part (the stars, 148 px) when a row or a table shares out its width; until then stars and value counted together (178 px).

**The fix.** `ratingClasses()` adds `rating--short` when `!interactive() && size() !== 'lg' && max() <= 5 && count() === undefined`. At the end of `rating.component.scss` (tested as `tmp/092/b3/review-fixes/rule-x1.scss`):

```scss
// Stars and value count as one line towards a table cell, a row or an `auto` column, as
// up to 4.0, so a neighbour's long text doesn't send the value below the stars: the short
// line (read-only or disabled, `sm` or `md`, up to five stars, no count; 178 px) at every
// width, every line from 768 px. In a place narrower than the line, and with enlarged
// text, the value still goes below the stars.
.rating--short .rating__field {
  inline-size: max-content;
}

@media (min-width: 768px) {
  .rating__field {
    inline-size: max-content;
  }
}

@include mix.enlarged-text {
  .rating .rating__field {
    inline-size: auto;
  }
}
```

Compiled into the component's sheet in memory and measured in Chromium; in WebKit and Firefox the first row and 32 places of the second, with the same result:

| Places | 4.0.0 → build → with the rule |
|---|---|
| 32 beside long content at 768 and 1280 px, no label | not as in 4.0.0: build 14, rule 0. List and table above: pixel values of 4.0.0 |
| 96 of the same with a visible label | not as in 4.0.0: build 46 (28 → 84.5 px high at 1280 px, 44 → 100.5 at 768), rule 46 (28 → 55.5 and 44 → 71.5): only the label goes above the line. Stays, see *Notes* |
| 240 of 240 to 420 px width in a window from 768 px | past their box: 120 → 0 → 46, none further than in 4.0.0, nothing covered. The 46 are plain `1fr`, `auto` and flex places; with a width or `minmax(0, 1fr)` the value wraps |
| 640 at 320 and 360 px, 100 and 200 %, LTR and RTL | rule against build: 4 differ (the short line beside a text), none worse |

Not on the label too: a question as label then made a 420 px form 123 px wider than its box, where 4.0.0 fits. Below 768 px only the short line: in 4.0.0 the longer ones made the page 2 to 366 px wider in 84 of 140 places at 320 and 360 px, the short one in none.

**With it:**
- `form-rating--in-a-narrow-column`: column `minmax(0, 1fr)`, otherwise it grows from 768 px (then 103.5 and 100.5 px high at 360 and 768 px, 97.5 and 84.5 from 1024, nothing past the column). Say in its text that from 768 px a plain `1fr` column takes the width of stars and value.
- New story `form-rating--beside-a-long-text`: a list (`display: flex; justify-content: space-between`) with three projects of the sample company, `readonly` and `showValue`, one of them with a short name; below it a table with a note of two lines and `[count]="38"`. Expected: at 360 px every value beside its stars and all stars of the list from one x; at 1280 px table rows as high as their text.
- Specs: the class (true for read-only and disabled; false for input, `lg`, six stars, a count) and the three blocks in `rating.narrow.spec`; `rating` back in the list of `styles/density.large-text.spec.ts`.
- `changelog-draft.md`, entry *`lc-rating` in a narrow column*: replace the last sentence by "Beside other content, in a list row or a table, stars and value stay on one line as before: a read-only rating of up to five stars without a count at every width, every other one from 768 px. A visible label goes above its stars where the row leaves too little room." In the visual list: "an `lc-rating` whose value or label takes a line of its own, on a phone or, with a label, beside a long text".

### Backlog (nits)

- `lc-rating` below 1024 px: the star glyphs start 8 px (`lg`) or 7.4 px (ten stars at 360 px) after label and value, visible now that these stand above and below them.
- `lc-empty-state align="start"`: at 1280 px one word stands alone on the message's last line; `text-wrap: pretty`.
- `lc-assignment` without a frame in a dialog: 18 px of the dialog's ground between the line of the head and the ground of the pool, 360 and 1280 px; the rule is that of 4.0.0.
- `lc-rating` with ten stars in one row with a text still makes a page of 320 px 8 to 12 px wider (4.0.0: 106 to 366), with and without the rule: the stars are at their least width (22 px, for input 24), so the page has to let the row wrap. No story shows it; one sentence in the JSDoc of `max`.
- Agreed: rows 1 to 3 in `build-fixes.md`.

### Notes

- **For AC-6:** "`lc-rating`: at 320 and 360 px `half-stars`, `with-count`, `ten-stars`, at 320 px also `default`, `large`, `required`: the value or the label goes to a line of its own. In no story: below 768 px beside a text the value of a rating for input, in `lg`, with a count or with more than five stars; from 768 px a visible label beside a long text." `form-assignment--roomy-density` at 360 px is AC-81.
- **Open until the joined state:** the demo card, full Jest, `test:tools`, demo guard, consumer check, all stories against the baseline.

**Verdict of round 1:** changes requested (R-X1); everything else of this part is approved.

## Round 2 — 2026-12-27, commit `fe6f1e19`: R-X1

- **Reviewed:** `8a722c14` in the frozen Storybook `tmp/092/storybook-findings`, against the build of round 1 and 4.0.0, in Chromium 156, WebKit 27.2 and Firefox 157. The style block, `rating--short`, both stories, the specs and the changelog sentences are as in *The fix* and *With it*. `lib/rating` is the same up to `67bfe3ac`.
- **Shots:** `tmp/story-shots/092/findings/`: all 13 rating stories as full pages at 320, 360 and 1280 px, light and dark (78 shots, axe: 0 violations); the opened sheets are counted in [review-frame.md](review-frame.md). Scripts and logs: `tmp/092/rf/r2/`.

| What | Result | Evidence |
|---|---|---|
| R-X1, list | closed | `beside-a-long-text`, EN and DE, 100 % text, 320 to 1280 px, LTR, RTL and touch: every value stands beside its stars, and the stars start on one edge (at 360 px 166.5, as in 4.0.0). Three engines the same |
| R-X1, table | closed | 1280 px: stars, value and count on one line, rows as high as their two lines of text (51 px), rating 28 px. As a phone list one line at 360 px; at 320 px the value and the count go below the stars (57 px), as *The fix* says for a rating with a count |
| Wrap below 18rem, 200 % text | pass | German at 320, 360 and 414 px: all three rows wrap, the stars at the start edge 11 px below the text with the value beside them, rows 248/248/152, 248/200/152 and 248/200/104 px. Nothing past the list, page +0 |
| Wrap below 18rem, 100 % text | pass, nit R-X2 | German at 360 px: the list is 328 px wide, no row wraps (96/96/48 px). At 320 px it is exactly 288 px = 18rem, so no row wraps there either |
| `in-a-narrow-column` | pass | 320 to 1280 px and 320 to 1280@200, Chromium and WebKit: the values of round 1, nothing past the column, page +0 |
| All other rating stories | pass | The 12 older ones equal the build of round 1 by hash, 72 of 72 shots. Against 4.0.0 only `half-stars`, `with-count` and `ten-stars` at 360 px differ, as listed for AC-6 in *Notes* |

### New nits: one story, no library code

| # | Where | What | Fix |
|---|---|---|---|
| R-X2 | `beside-a-long-text`, 320 px, 100 % text, German | The list doesn't wrap (see above): „Bewässerung,“ needs 101.9 of 98.5 px, so the end of the rating stands 3.3 px past the list, beside five and six lines of text. Page +0 | `20rem` instead of `18rem` in the story's `@container` and in its text |
| R-X3 | The same list, 200 % text, from 768 px | In one or two of three rows the value goes below the stars although there is room, and the stars start on two or three edges (469 and 528 px at 768). So the rule wants it (`auto` with enlarged text), and nothing is lost | `.rated-projects lc-rating { flex: none; }`; in the text after "the value still goes below the stars": "; in a row that wraps, `flex: none` on the rating keeps them together" |

Both together, tested by injection in Chromium and WebKit, EN and DE, 320 to 1280 px, 320 to 1280@200, LTR, RTL and touch: 72 of 72 checks in each. At 320 px all rows wrap (84/84/60 px), from 360 px at 100 % text nothing changes, and at 768@200 and 1280@200 every value stands beside its stars on one edge. They may go along with any later commit of 4.1 without a new review, otherwise into the backlog.

**Verdict:** approved. R-X1 is closed.
