# Review 092, part "density": summary band, roomy density on phones, footer ground, alert

## Round 1 — 2026-12-27, commit `a265d463`

- **Reviewed:** the frozen Storybook `tmp/092/storybook-density` (`688d0119..a265d463`) against [design-b5.md](design-b5.md) (AC-78 … 81, 92) and [spec.md](spec.md) (AC-115), in Chromium. Baselines: 4.0.0, and `tmp/092/storybook-rows` (the build before this part) where Part A had already changed a story. The commits since then touch no component file of this part.
- **Shots:** `tmp/story-shots/092/density-r1/`; the six new stories come from the developer's run on the same build. 9 pictures opened, the rest measured. Scripts and logs: `tmp/092/rd/`.
- "360@200" is a 360 px window with 200 % text. The six new stories at 320, 360, 1024 and 1280 px, 100 and 200 % text, LTR and RTL: 96 cases, nothing outside its box, nothing cut, no page wider than the window. axe: 0 violations in 48 shots (developer's run).

### The four points "For the designer"

| # | Point | Decision |
|---|---|---|
| 1 | Under the value 6 to 8.2 px instead of 7.9 to 8.8 | **Right as built.** With the design's margins (`6px 4px`) the badge has 17 px to the bar and 4 px to the note, and it looks balanced at 360 px. My table was wrong: its values came from a mock. Corrected in design-b5 §3 |
| 2 | Greeting at 1024@200: the status stands beside | **Right.** 69.5 px are free. With a button beside the text it goes under, as my mock had it. Table corrected |
| 3 | Band up to 260 px: figures one below the other at 100 % text too | **Accepted.** In 4.0.0 a name ran 0.7 px (band 256 px) to 48.7 px (160 px) past its padding, and amounts broke into up to 4 lines. Now 0 px; from 261 px as in 4.0.0 |
| 4 | The dot keeps its colour in forced colours | **Accepted.** 1.5:1 on white, 13.7:1 on black, but the word beside it says the state, and it was so in 4.0.0 → R-D3 |

**`navigation-header--one-row-at-1024-de` at 360 px: right.** Its sides go from 16 px (4.0.0) over 22 (Part A) to 17 now, the same as in `compact`, so the logo stands on the edge of the page's text. Gap 8 px, height 145 px, page = window. The causes (K4-7, K4-14) are on the AC-6 list, only the story isn't named. At 1024 and 1280 px this part changes nothing in it.

### Results

| AC | Result | Evidence |
|---|---|---|
| 78 | pass | `spoken-value`, accessibility tree: two headings of level 2 "Left in November 1,236 euros", "€1,236" in neither, the `lc-money` below once as "890 euros". Without the input the DOM is that of 4.0.0 plus the empty box of the status |
| 79 | pass | Beside: 12 px away, centre on the figures' centre (≤ 0.8 px), also in RTL and forced colours. Under it where both don't fit: long badge and greeting at 320 and 360 px (points 1 and 2). The demo's combination (greeting, badge, note, four figures, button) at 320 to 1280 px, 100 and 200 %: no overlap. Painted: badge text ≥ 7.32:1, word ≥ 10.63, dot ≥ 7.14; computed for 15 brand colours: text ≥ 5.22, dot ≥ 3.49 |
| 80 | pass | `scrollHeight` = `clientHeight`: 3 lines, 59 px, at 320 and 360 px; 5 lines, 195 px, at 360@200; 7 lines, 273 px, at 320@200; no `text-overflow`. Figures at 200 %: 0 px past their tiles (4.0.0: up to 47). No text says "one line" any more |
| 81 | pass | Roomy at 320, 360, 640, 767 px: gaps 4 · 7 · 14 · 24 · 32, card paddings 8 · 12 · 17 · 24 · 32, section gap 22.4, all as `compact`. From 768 px 6 · 10 · 20 · 28 · 40, 10 · 14 · 22 · 30 · 40 and 32, as in 4.0.0. Page, part and nested part agree; `compact` is unchanged. Every text with a roomy distance is right (`lc-header` since `3477a7b9`) |
| 92 | pass | Hook unset: 14 footer stories, 56 shots, equal to the build before this part. Set, from an ancestor too: lowest text 6.63 (light) · 5.60 (dark), hover ≥ 8.20 with underline, focus ring ≥ 5.42; forced colours: text 21, hover ≥ 13.99, ring ≥ 14.37. Reasons and links on one edge from 320 to 1920 px |
| 115 | pass | 756 cases (240 to 400 px; with and without an icon; button, link or no action; with and without the close button; three long texts): 0 px past the inner box, the text box and the outline, no scroll width; the same in RTL, in English, at 125 and 200 % text and with stacked actions. Rule off: 72 cases outside, up to 47.6 px. Where the words fit, height and lines are equal (1,392 of 1,392). The comment, the JSDoc and the two changed assertions are right |
| 6 | pass, see *Notes* | 59 older stories, 236 shots, against 4.0.0: 176 equal. Different: the 8 stories AC-81 names (16 shots, only at 360 px), 11 footer stories (38, Part A), the header story (4), noise (2). Seven more stories with an alert or a footer inside: 27 of 28 equal, one known noise |

**API against design-b5 §2:** names, types, defaults, JSDoc and argTypes agree. `--lc-footer-bg` is read in all four variants and never declared. No deviation in the code.

### Findings

No `must-fix`, no `should-fix`. The nits are below.

### Notes

- **For the spec, AC-6:** (1) K4-14 and K4-7 also change `navigation-header--one-row-at-1024-de` at 360 px. (2) K4-13 is missing: the figures of `lc-summary-band` stand one below the other where a name of 6.5rem no longer fits, at 360 px from 150 % text or in a band up to 260 px; no older story shows it. (3) AC-115 reaches from about 256 to 340 px, not 300, because a close button takes room from the text.
- **Noise:** `tmp/092/stability/unstable.txt` now also lists `feedback-alert--hint` (1280 light, once in four runs) and the two `floating-over-a-scrolling-page` stories (developer's runs only).
- **Not looked at:** the demo in a browser (there is no frozen build; I read its diff in both languages and measured its combination in the story), and WebKit and Firefox (measured in the design).

**Verdict:** approved

### For the backlog (nits)

| # | Where | What | Fix |
|---|---|---|---|
| R-D1 | `status-beside-the-value`, `-de`, `status-narrow-de` | The text says the status isn't part of the heading's name, but the bands have no heading | `[headingLevel]="2"` |
| R-D2 | Changelog draft in `build-density.md`; **take it along at the release** | "a band from 260 px looks as before": 260 px still stacks. "An alert of 264 to 312 px … up to 56 px past the text box" holds only without a close button; with one, 4.0.0 fails up to 340 px, by up to 84 px, and a long title runs over the × | "a band wider than 260 px looks as before". "In an alert of about 260 to 340 px it could leave the text box, run over the × and stand up to 39 px past the outline." |
| R-D3 | `lc-status-dot` in forced colours on a light ground | 1.5:1 (its word carries the state) | a 1 px ring in `CanvasText` |
| R-D4 | `docs/spacing.mdx` l. 49, `design-tokens-density--side-by-side` | `--lc-cell-padding` is "above and below" the cell's text, but the table uses it left and right (so since 4.0.0). "The paddings are the same in both" isn't true for table cells (5 and 8 px) | "Left and right of the text of a table cell, the same at every width"; "the gaps, the card paddings and the heights" |
| R-D5 | `long-note-de` | At 360 px the date breaks after "30." | a non-breaking space before "November" |
