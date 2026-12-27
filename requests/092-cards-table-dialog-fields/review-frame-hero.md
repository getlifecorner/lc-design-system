# Review 092, part "frame": highlighted title, title size, laptop with phone, links at the end, alert in a centred hero

**Verdict: approved** (round 2, 2026-12-27, commit `309d71c6`). R-H1 and R-H2 are closed; open are only the nits R-H3 and R-H4 for the backlog.

## Round 1 — 2026-12-27, commit `f3461e53`

- **Reviewed:** the frozen Storybook `tmp/092/storybook-frame` (`a265d463..f3461e53`) and the developer's demo build of the same commit, against [design-b5.md](design-b5.md) (AC-86, 87, 88, 91, the alert of AC-21) and [spec.md](spec.md). Measured in Chromium; colours, sizes and positions again in Firefox 157 and WebKit 27.2, the same within 0.5 px. The commits since then (to `88819c76`) change no component file of hero, header, alert or device frame, so the results hold for them too.
- The other criteria of the package (AC-22, 23, 38, 104, 105, 109, 110, R-A2) are reviewed at the same time into `review-frame.md`.
- **Shots:** `tmp/story-shots/092/frame-hero/`; 7 pictures opened, the rest measured. Scripts and logs: `tmp/092/rh/`. axe: 0 violations in 60 shots (the ten new or changed stories at 360, 1024, 1280 px, light and dark).
- "360@200" is a 360 px window with 200 % text.

### Results

| AC | Result | Evidence |
|---|---|---|
| 86 | **one case fails → R-H1** | All 18 painted colours are those of the design, the same in both themes. Behind the words ≥ 4.86:1, anywhere in the bands of the story ≥ 4.71, also with six other brand colours. On the 1 px lines of `showGrid` the large titles have ≥ 3.24:1 (computed for 15 brands and the accents, painted the same), which is enough for large text; the slim title below 640 px is not large. One heading, its name is the whole title once (accessibility tree, 320 to 1920 px, 200 % text). Forced colours: both parts in the system's text colour |
| 87 | pass | At 320, 360, 768, 1024, 1280, 1920 px: 28 · 28 · 32.3 · 43 · 46 · 46 and 36 · 36 · 46.1 · 61.4 · 72 · 72 px; unset 28 · 28 · 36 · 44 · 44 · 44. The hook wins on every size and variant. The long word hyphenates, page +0 in 18 cases, 200 % text included |
| 88 | pass | The table in `build-frame.md` holds to 0.1 px. 36 cases from 320 to 1920 px, 100 and 200 % text, 11 of them centred and 11 RTL: both frames inside the media box, the laptop at its end and the phone at its start (0 px), the phone in front, RTL mirrored, centred 0 px off the middle, page +0. Below 1024 px the pair stands under the text, from there beside it, centred always below. Forced colours: same geometry, the phone keeps an outline and its ground |
| 91 | pass | Links and end group as in the tables of design §3, one 57 px row, one gap before the end group (20, `compact` 14), its edge on the page's edge (0 px), RTL mirrored, page +0. Below 1024 px the same rows as with `start`; with larger text also (109 px at 1024@125, 203 at 1024@200, 147 at 1280@200). With `[slot=middle]`, without a brand, with `contentWidth` and on a dark band as designed. In the full-height shell one 64 px row, account button to 1000 · 1256 · 1896. Demo: one 65 px row in both languages |
| 21, alert | pass | Demo after sending: title beside the icon at 439 px instead of 619.7 (1280), 103 instead of 159.7 (360), also at 320, 768, 1024, 1920, 360@200, dark and RTL. The rule moves no box, page +0 |
| 6 | pass, see *Notes* | 33 older hero stories, 132 shots: all equal to 4.0.0. 39 older header stories: 37 differ from 4.0.0 through the side edge (AC-20, AC-81, both on the list); against the build before this package 232 of 234 shots are equal, the other two are the gap fix. `layout-container--page-layout` and `--one-edge`: 12 of 12 equal |

**API against design-b5 §2:** names, types, defaults, JSDoc and argTypes agree, and both types are exported. The changed assertions have a right reason. No deviation in the code.

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| R-H1 | should-fix | `lc-hero size="slim" color="aurora"` with `showGrid` and `titleHighlight`, window below 640 px | 4.5:1, because the title is 18 px bold there and large text starts at 18.66 px bold | On the lines of the grid 3.86:1 with a real title (414 px, "Alles, was eure Projekte am Laufen hält.", hero 378 px high) and 3.71:1 at the lowest place of the title's box. 17 of 288 cases fall under 4.5. Beside the lines ≥ 5.10; label, white title and body text on the lines ≥ 5.38 |

**The gap is in my design, not in the build:** design-b5 §4 had left out the lines. It is corrected there (change note, §3, §4, §6, §7). The rule stands right after the one of the 56 px tiles in `hero.component.scss`:

```scss
// A slim title is 18 px bold below 640 px, no large text: on the grid's lines the highlight falls under 4.5:1.
@media (max-width: 639.98px) {
  .hero--slim.hero--grid:has(.hero__title-highlight)::before { display: none; }
}
```

- Tested inside the kit's own sheet, compiled and scoped (`tmp/092/rh/rule-real-sheet.mjs`): the grid goes only below 640 px, only in `slim` and only with a highlight; no height changes. Then ≥ 4.75:1 with seven brand colours.
- With it: a slim `aurora` band with `showGrid` as the last one of `title-highlight-on-every-band`, and the two checks of design §7 (row "86, R-H1"). No story and no page of the demo shows the case today, so no picture changes.
- Take R-H2 along (a nit): "at least 4.65:1 on every colour of the hero" in `changelog-draft.md` and in the text of `title-highlight-on-every-band` isn't exact: 4.63 on `aurora` with accent 2, and less on the lines of `showGrid`. Better: "with at least 4.5:1 on every colour of the hero, light and dark, also with a brand colour of your own; on the thin lines of `showGrid` at least 3:1, because the title is large text there".

### Notes

- **For the spec, AC-6:** the gap fix of AC-91 isn't named there. A header with `navItems` has as much room as in 4.0.0 in `roomy` and 2 px less in `compact`; in `lc-app-shell` it has 14 px (roomy 20) more, so a row that was too wide by less than that now fits. No older story shows the shell case.
- design-b5 §8 said that no header assertion changes. The new count in `header.phone-end-slot.spec.ts` (the gap is used five times instead of four) is right; the sentence is corrected.
- The px of AC-88 in design-b5 at 320, 360 and 200 % text come from a narrower box; the shares are the same. The table in `build-frame.md` is the one to use.
- **Not looked at:** a screen reader (only the accessibility tree) and real devices.

**Verdict of round 1:** changes requested (R-H1)

## Round 2 — 2026-12-27, commit `309d71c6`

- **Reviewed:** R-H1 and R-H2 (`3501b675`) on the frozen Storybook `tmp/092/storybook-r1`, with [build-review-fixes.md](build-review-fixes.md). The commits after it (to `fe6f1e19`) touch no file of the hero. Chromium, everything measured, no picture opened. Scripts and log: `tmp/092/r1/h1*.mjs`, `h1.log`.

| # | Result | Evidence |
|---|---|---|
| R-H1 | **closed** | 90 cases: the new last band of `title-highlight-on-every-band` and four long titles in `aurora-slim`, at 320, 360, 414, 480, 639, 640, 768, 1024 and 1280 px, light and dark (the same values in both). **Below 640 px** no lines, title 18 px bold, lowest 5.02:1 anywhere in the title's box (needs 4.5); the worst case of round 1 at 414 px went from 3.86 to 5.32. **From 640 px** the lines, title 20 to 24 px bold, lowest 4.14:1 (needs 3). One heading, page +0 |
| R-H1, around it | pass | Forced colours (light and dark; 320, 360, 639, 640, 1280 px): both parts in the system's text colour, no lines. 200 % text (title 36 to 48 px) and RTL: the title stays inside the hero, page +0. `aurora-slim`, `aurora-grid` and `curved-edge-colors` have no highlight and keep their lines at 360 and 1280 px |
| R-H2 | **closed** | The sentence stands in `changelog-draft.md` (`lc-hero titleHighlight`) and in the story's text, the comment above the tests in `band.spec.ts` is right |

`changelog-draft.md` l. 5 still lists R-H1 among the texts that are ahead of the code; it is joined. AC-6: nothing new.

**Verdict:** approved

### For the backlog (nits)

| # | Where | What | Fix |
|---|---|---|---|
| R-H3 | `linksAlign="end"` without an end group | The last link's text ends 12 px inside the page edge, by its own padding | pull that padding out when nothing follows the links |
| R-H4 | JSDoc, argType and story of `mediaLayout` | They say that `--lc-device-frame-width` sets a frame's own width, not that the two still spread over the whole media: 15rem and 6rem stand 253 px apart at 1280 px | add "To make the pair smaller, set `--lc-hero-media-width`." The changelog draft says it already |
