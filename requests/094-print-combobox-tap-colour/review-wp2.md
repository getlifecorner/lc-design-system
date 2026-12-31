# Review 094, WP2: Lists, charts, records

## Round 1 — 2027-01-01, commit `62cd0f6a`

Storybook `tmp/094/storybook-wp2`, the developer's shots, own trials in `tmp/story-shots/094/review-wp2/` (Chromium only; sheets `a1` to `a3`, `b1` to `b3`, `p1`). Values that `build-wp2.md` has are not measured again.

| AC | Result | Evidence |
|---|---|---|
| 17 | pass | `link-rows-with-action-de` 360: 137 → 109 px, the room above and below its parts is the same (8 and 9 px), badge and action stand on one line: not squeezed. 1280 px as before |
| 18 | pass | EN light and DE dark, 360 and 1280 px: every value clear of the arc and the ends. The second step (value stands higher) is agreed. `sm`: point 4 |
| 19 | pass | 360 px: two whole names, 1280 px: all twelve shortened; horizontal unchanged. `lc-bar-chart` with the same names (58 pairs) → inbox |
| 20, 21 | pass | `progress-in-columns` as in design §3.5; JSDoc read, changes with R-2-1 |
| 22 | **fail** | Two cards and four columns at 360 px are right. At 768 px the line is horizontal with labels of 28 px → R-2-1 (my rule in §3.5 was wrong, not the build) |
| 23, 29 | pass | `settings-menu` dark, `headings-in-columns` 360 and 1280 px |
| 24, 25 | pass | `p1.png`, printed from the dark page without graphics: nodes, lines, dots, tints, today; initials in a line of the member's colour (petrol, orange, violet; none is grey) |
| 26, 28 | closed | By the design |
| 27 | pass, with R-2-2 | `de` and `long-pool-label-de` keep the look of 4.0 at 360 px; the room below the tiles is 13 px in all stories. The hook lost its effect |
| 30 to 33 | pass | Shots at 360 and 1280 px; measured values in `build-wp2.md` |

### The four points and the hook

| Point | Decision |
|---|---|
| 1 `auto`, labels of 28 px | **Build now**, R-2-1. A step needs room for a label and a finger, not only for its node: at least 44 px |
| 2 `vertical` at 104 px, 200 % | **Closed.** The label is broken but whole. The cure needs a size container, and that changes the width of every vertical line in a place as wide as its content (it would ask for 16rem). `auto` has the cure at every text size; the JSDoc says so (R-2-3) |
| 3 Label font of an upright `auto` line | **Closed: the small size stays.** Tried with 14 px in the two cards at 360 px (label 80 px): breaks inside a German word 1 → 4 per line, height 254 → 321 px; in the 70 px columns 421 → 461 px. The small size exists for such places. Above 480 px the label has 14 px, as in `vertical` |
| 4 Gauge `sm` | **Closed.** Sampled with "950%" of "1,000%" and "100%": clear. With five and seven figures the value now also stays inside the arc (4.2.0: 11 px out of the drawing on each side). The end "1,000,000%" (60 of 100 px) lies under the label as in 4.2.0: no font cures that, the ways out are `showScale` or `formatValue` (R-2-3) |
| Hook `--lc-assignment-pool-max-height` | **Build now**, R-2-2. The default changes, a value of the page keeps its effect |

### Findings

| ID | Severity | Where | Actual | What to build |
|---|---|---|---|---|
| R-2-1 | **should-fix** | `pipeline.component.scss`, `.lc-pipeline--auto`; JSDoc and argType of `orientation`; text of `auto-in-columns` | 768 px, columns of 172 px: label 28 px, DE 18 breaks inside words in five labels, 180 px high. 1024 px, 236 px: 41 px, 13 breaks | Rule A, texts B |
| R-2-2 | **should-fix** (compatibility) | `assignment.component.scss`, touch block below 36rem; `assignment.room.spec.ts`; JSDoc, story text, changelog draft | A page's `10rem` gave a pool of 160 px in 4.2.0, now 237 px | Rule C, texts D |
| R-2-3 | nit | JSDoc of `orientation` (in B) and of `lc-gauge size` | The ways out of points 2 and 4 are nowhere | `size`: "`sm` has room for a scale up to four figures; for more use `formatValue` or turn `showScale` off." |

**A** (R-2-1), one term changes:
```scss
--_lc-pipeline-over: clamp(0px, (var(--_n) * max(var(--lc-pipeline-node-size), 2.75rem) + (var(--_n) - 1) * var(--lc-pipeline-gap) - 100cqi) * 1000, 1px);
```
Tried on the build (`auto.mjs`): five `md` steps turn below 252 px (`sm` 236), close to the 16rem of a progress line.

| Place, DE | Now | With A |
|---|---|---|
| 768, four columns of 172 px | horizontal, 28 px, 18 breaks, 180 px high | upright, label 131 px, 0 breaks, 233 px |
| 1024, columns of 236 px | horizontal, 41 px, 13 breaks | upright, label 131 px, 0 breaks, 233 px |
| 1280 (300 px), one card at 360 (292 px), two cards at 768 (324 px) | horizontal | the same boxes |
| 360, two cards and four columns; 200 % at 360 and 768 | upright | the same boxes, page +0 |

Check: the table in `auto-in-columns` and `-de` in three engines, LTR and RTL; the spec pins the 2.75rem; `horizontal`, `vertical` and `activeStep` unchanged.

**B** `orientation`: "… or `auto` (since 4.3): horizontal, and upright where a step has less than 2.75rem, so five steps below 252 px (`md`) or 236 px (`sm`). Below 7rem `auto` puts the labels under the nodes, which `vertical` doesn't." The rest stays. Story text: "Five `md` steps need 172 px for their nodes; `auto` keeps at least 44 px per step, so it turns below 252 px." The changelog says "where its steps have less than 44 px" instead of "where its nodes don't fit".

**C** (R-2-2) instead of `.lc-assignment .lc-assignment__pool { max-block-size: none; }`, in the same block:
```scss
.lc-assignment__pool {
  --_pool-max: var(--lc-assignment-pool-max-height, 100rem); // no limit of its own; a page's value counts as before
}
```
The two rules that read `--_pool-max` stay as they are, so the 12rem floor of a pool that doesn't stick stays too, and weight and order don't matter. Tried on the 4.2.0 build (`pool2.mjs`, 360 px, touch):

| `de` | 4.2.0 | Now | With C |
|---|---|---|---|
| default, window 740 px | 224 px, 0 px below the tiles | 237, 13 | 237, 13 |
| `10rem`, 740 px | 160 | **237** | 160 |
| `20rem`, 740 px | 237 | 237 | 237 |
| default / `10rem`, 440 px (doesn't stick) | 192 / 192 | not measured | 237 / 192 |

`assignment.room.spec.ts`: the first new test expects `{ '--_pool-max': 'var(--lc-assignment-pool-max-height, 100rem)' }`; the test of the order goes (nothing competes any more). The enlarged-text rule (`none`) stays, as in 4.2.0.

**D** JSDoc and story: "(default `min(40dvh, 14rem)`; on a phone, where the items are one row to swipe, as high as its content. A value counts there too, and one lower than that row lays the items over the slots: set such a value for `(pointer: fine)` only)". Changelog: "… `--lc-assignment-pool-max-height` has no default limit there any more; a value that a page sets counts as before."

### Deviations and changed assertions: agreed
All of `build-wp2.md` → *Deviations*: the chart specs pinned an overlap that AC-19 ends, the others follow the new rules. The AC-6 list in `spec.md` has the four additions. Two print rules of WP1's round 1 (R-1-2, R-1-4) touch `assignment` and `timeline` too, one line each: whoever joins second keeps both.

### Inbox, not for 094
`lc-bar-chart` with names of about 20 letters at 100 % text: 58 pairs touch at 360 px, 22 at 768 px (the cure of AC-19 is ready).

### Verdict
**Changes requested:** R-2-1 and R-2-2 (R-2-3 with them), about a dozen lines and their texts. Re-check only the pipeline and assignment stories; then WP2 can be joined without another review if the two tables above hold.

### For the memory
- A condition for "does it fit" must count the text and the finger, not only the shape: nodes that just fit leave 28 px for a label (R-2-1).
- To change only the default of a public hook in one place, declare the private variable again there with another fallback; `property: none` kills the page's value (R-2-2).
- A smaller label font isn't always worse: beside a node, 11 px keeps "Pflanzplanung" whole in 80 px, 14 px doesn't.

## Round 2 — 2027-01-01, commit `a073d80c`: the missed value in WebKit

**Decision: neither (1) nor (2). Build R-2-4, a third way.** Not acceptable as a limit: at 360@32 the words of four columns stand on top of each other ("Bestands-" 42 px out, the gap is 16 px), so text at 200 % can't be read (WCAG 1.4.4) on every iPhone, in a feature that is new. `hyphens: manual` for all labels would cost hyphens in places where nothing is wrong.

**Cause:** the kit's limit for enlarged text (`6 3 3`, `_typography.scss`) doesn't allow "Be-stands-", so the first piece is "Bestands-". Chromium and Firefox break a piece that is still too wide anywhere; WebKit lets it stick out. `overflow-wrap: break-word` and `word-break: break-word` change nothing there.

| ID | Severity | Where | Actual | What to build |
|---|---|---|---|---|
| R-2-4 | **should-fix** (WCAG 1.4.4) | `pipeline.component.scss`, after the block of `lc-pipeline (width < 7rem)` | WebKit, enlarged text: 42 px out at 62 px, 35 px at 97 px; also in a horizontal line with labels of 95 px: 37 px (in 4.2.0 too) | Rule E |

**E**
```scss
// Safari lets a syllable stand out that is wider than its line, where the other engines break it.
// With enlarged text it may divide as at normal text ("Be-stands-"), and where even one syllable
// has no room, a word breaks anywhere, as in the other engines.
@supports (font: -apple-system-body) {
  .lc-pipeline--horizontal {
    --_lc-hyphenate-limit: initial; // the fallback of `hyphenate(inherit)`, so normal text stays as it is
  }

  @container lc-pipeline (width < 3.25rem) {
    .lc-pipeline--horizontal :is(.lc-pipeline__label, .lc-pipeline__caption) {
      hyphens: manual;
    }
  }
}
```
Tried by injection on `tmp/094/storybook-wp2` (`tmp/story-shots/094/review-wp2/r2/wk.mjs`, mode `fix`), text out of its label and page:

| WebKit, `auto-in-columns-de` | `a073d80c` | With E |
|---|---|---|
| 360@32, columns 62 px | 42 px, page +10 | 0 px, page +0, line 1,137 → 1,105 px high |
| 500@32, columns 97 px | 35 px, page +3 | 0 px, page +0 |
| 640@32, columns 132 px; card with a horizontal line, labels 95 px | 0; 37 px | 0; 4 px (gap 16 px) |
| 360@32, two cards (104 px) and one card | 0, hyphens | 0, the same boxes; the cards keep their hyphens |
| 360 at 100 %; EN 360@32; `narrow-de` in 140 px at 200 % | 0 | the same lines |

Chromium and Firefox don't know `-apple-system-body`: the shots at 360@32 with and without E are byte-equal. The words in the 62 px columns then read as in those two ("Besta/ndsau/fnah/me"). `narrow-de` in 140 px at 100 % (`horizontal`, labels of 29 px) stays as in 4.2.0, 12 px out: a line for four nodes, `auto` is the way out.

**Check:** the table in WebKit, one shot each in Chromium and Firefox equal to `a073d80c`; a spec pins the `@supports`, the 3.25rem and the `initial`. No JSDoc, the changelog gets no line (new in 4.3). **If the table holds, WP2 is approved and can be joined without another review.**

### For the memory
- WebKit lets a hyphenated piece stick out of its box where Chromium and Firefox break it anywhere. A higher least number of letters makes the pieces longer. Cure behind `@supports (font: -apple-system-body)` (WebKit only): lower limit, and `hyphens: manual` where no syllable fits.
