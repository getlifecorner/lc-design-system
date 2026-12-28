# Review 093, WP1a: list, notification center, assignment, calendar, rating and small parts

**Verdict: approved** (round 2). R-1-1 to R-1-4, R-5-2 and R-3-4 (assignment) are fixed, no new must-fix or should-fix. Two nits go to the backlog.

## Round 2 — 2026-12-28, `f830c642..0cc4d440`

Reviewed on `tmp/093/storybook-wp1-r2` against 4.1.0 and round 1, in Chromium; four sheets of pictures, light and dark. Gates, the other two engines, real drag and touch gestures are the developer's (`build-wp1.md`, *Round 3*), not repeated. Scripts and logs: `tmp/story-shots/093/review/wp1/r2/`.

| Point | Verdict | Evidence |
|---|---|---|
| R-5-2 card variant | fixed | At rest a line of 1 px on four sides (the lower one was invisible; only the last card gets higher, by up to 1 px). Selected (plain, link, disabled; at rest, hovered, pressed): ground 232 239 241 / dark 40 77 92, line 6.31:1 on white and 6.88:1 on the dark card, title 15.04 / 8.2, subtitle 6.63 / 5.6. Forced colours: bar of 3 px in `Highlight`, also hovered and pressed |
| R-3-4 assignment | fixed | Two in columns at 360, 768 and 1280 px, 100 and 200 %: page +0, each as wide as its card. In eleven other places at three widths (block, flex row, with a long text, auto column, `fit-content`, table …) the same width and height as 4.1.0 |
| R-1-1 avatar group | fixed | Beside a long text at 320 to 1280@32 never fewer than two faces on a line that isn't the last. 3 faces 2 + 1, 5 faces 2 + 2 + 1 at 360@32, one line in a flex row from 600@32; text 114 to 185 px. Limit at 320@32 as accepted |
| R-1-2 clickable rows | fixed | 44 → 48 px in the four stories named; `focus-item` (small) keeps its height; at 320@32 no row of these stories is higher than before |
| R-1-3 pool at 200 % | fixed | 360 × 640 and 320 × 640 with touch: nothing past the pool (238 to 292 px before), the first item whole and the start of the next in view, as a hint to swipe. Mouse: 4 to 5 in view. Broken words 1 of 11, 0 of 5, 0 of 506. Light and dark |
| R-1-4 story text | fixed | Read |

**The owner's points.** Phone lists still don't look squeezed: at 360 px and 100 % the rows only gain height. `lc-assignment` at 100 % text: 63 views (nine stories, seven widths) have the same boxes as in round 1, so its 4.0 look stays. **The "›" button** with `hitArea="touch"`: no objection.
**AC-6 list, confirmed:** `list--card-variant`, `--settings-menu`, `--status-badges` at 360 and 1280 px, `--indented-rows` at 360, `avatar--fixed-size-large-text` at 360 and (text 0.5 px further) 1280. `--ends-its-card`, `--two-in-columns` and `button--on-tinted-rows` are new in 4.2 and need no entry. No other story of the 74 differs without a named cause.
**Backlog (nits, as in 4.1.0 or accepted):** in a card on a phone the title starts at 34 px, the headings of the assignment at 29 (both 34 at 1280) · in the touch row the tallest item sets the height, so up to 80 px stay empty under the first ones (320@32, `de`).

## Round 1 — 2026-12-28, `6e831338`

- **Reviewed:** the frozen Storybook `tmp/093/storybook-wp1` against `tmp/093/storybook-4.1.0`, `build-wp1.md`, the sections of `design-records.md`. AC-127 on `tmp/093/storybook-wp5`, where the card's rule is joined. **How:** the developer's 756 shots compared again by pixel with `tmp/story-shots/093/baseline`, eight sheets of pictures looked at (360 and 1280 px, light and dark), own measurements in Chromium. "360@32" = 360 px wide, text at 200 %. The gates and the runs in three engines were not repeated. Scripts and logs: `tmp/story-shots/093/review/wp1/`.

**The owner's two points.** Lists at 360 px don't look squeezed: in the list stories looked at, a text keeps its room and the end part stands beside or below it. `lc-assignment` keeps its 4.0 look: ten stories at seven widths from 360 to 1280 px have the geometry of 4.1.0, except the action beside its label (AC-134: field +52 px, whole assignment +10 px at 360) and the rows of the shorter group, which start at the top (AC-117).

| Row | Verdict | Evidence |
|---|---|---|
| Comparison | pass | 585 shots identical, 56 new, 115 different in 45 stories: exactly those the report names |
| AC-10, 13, 93, 139 list | pass; clickable rows **→ R-1-2** | 40 list stories at 360 px; one-line rows, link and plain, 48 px |
| AC-126 action in a link row | pass | Link and button side by side, not nested; Tab link → action → next link; title, badge and "›" hit the link, the action hits itself (60 × 44 px); RTL, 320@32 and 360@32 page +0, text 160 and 200 px. Focus: 2 px ring around the whole row, also in forced colours; the button has its own |
| AC-127 `flushEnd` | pass | On WP5's build at 320, 360 and 1280 px, directly in the body and nested: 1.0 px to the left, right and lower edge. Story text → R-1-4 |
| AC-113 plate | pass | List side as designed; the label itself was measured by WP5 (6.31:1 light, 6.88:1 dark) |
| AC-14, 117, 134, 135 assignment | pass; pool **→ R-1-3** | See above. In *action in one group* the fields of the other group end 16 px before the count at 1280 px: the shared action column, as designed |
| AC-17, 96, 97 calendar | pass | Day in German and week at 360@32 and 320@32: nothing cut, page +0; view buttons 39 px high with a hit area of 45 |
| AC-12 notification center, AC-16 status dot | pass | 320@32 with touch: × 44 × 44 px, overlap with a text 0 · forced colours: ring of 1 px in the text colour |
| AC-98 avatar group | on its own: pass; beside a text **→ R-1-1** | 3 + 3 and 3 + 2, page +0 |
| AC-99, 125 rating | pass | 360 px, touch: first glyph 8 px after a label beside it, 0 px from the edge below one; targets 44 × 44, value 15 px |
| AC-101 summary band | pass | RTL at 320@32, 360@32, 360 and 1280@32: the large number on one line, "12.360 €" in order, page +0 |
| AC-20, 22, 23, 25, 26, 95, picture avatar | pass | Pictures and comparison agree with the report; the JSDoc says what the rows ask for (read). The numbers of requests are the report's, not measured again |

### Findings
| ID | Severity | Component | Finding |
|---|---|---|---|
| **R-1-1** | should-fix, **new in 4.2** (open point 2) | `lc-avatar-group` | Beside a long text at large text the group becomes a tower with one face per line |
| **R-1-2** | should-fix, as in 4.1.0 (open point 3) | `lc-list` | One-line clickable rows are 44 px high on a phone, all other rows 48 |
| **R-1-3** | should-fix, as in 4.1.0 (with open point 4) | `lc-assignment` | At 200 % on a phone the pool shows two tiles or none, and on touch its hint and tiles lie over the heading and the fields below |
| R-1-4 | nit, new in 4.2 | `lc-list` story *Ends its card* | "The list still ends on the card's edge" is wrong for the third card: at 1280 px its last row ends 92 px above the edge. Say that the list reaches the edge and its rows stay at the top |
| R-1-5 | nit, as in 4.1.0, backlog | `lc-list` | An end part below the text still stacks badge over action (`link-rows-with-action-de`, 360 px: 137 px high). CSS doesn't know that the part has wrapped, and a row direction would make it wider beside the text |

**R-1-1, cause and fix (tried).** The group shares the shrinking with the text, and its least width is one face. 4.1.0 kept one line.

| Flex row beside a long text | 3 faces | 5 faces | 7 faces |
|---|---|---|---|
| Built, 320@32 to 768@32 | 1 + 1 + 1 | five lines | seven lines |
| With the fix, 360@32 | 2 + 1 | 2 + 2 + 1 | pairs |
| With the fix, from 600@32 | one line | one line | one or two lines |

```scss
// only in mix.enlarged-text; --_n = faces with the "+n" (host binding), b = box + 2 × --_border (`ring`: none), o = overlap, both per size on the host
:host { --_all: calc(var(--_n) * b - (var(--_n) - 1) * o + 0.5px); --_two: calc(2 * b - o + 0.5px);
  min-inline-size: min(100%, var(--_all), max(var(--_two), 100% - 7rem)); }
.avatar-group { min-inline-size: min(var(--_all), var(--_two)); }
```

The text keeps 114 to 185 px at 360@32. A table cell gets 2 + 1 and 2 + 2 + 1; beside a short text and at 100 % nothing changes. Known limit: at 320@32 beside a single word of 185 px without a hyphen the row is 26 to 34 px too wide. The 2 + 2 of `avatar--fixed-size-large-text` stays and is accepted.

**R-1-2, fix (tried at 360 px on all 40 list stories, then without `sm` on the five that change).** `min-block-size: max(var(--lc-touch), var(--lc-row-height))` in the block below 1024 px, **without `size="sm"`** (`.lc-list--clickable:not(.lc-list--sm)`), because small rows keep their own height. One-line rows go from 44 to 48 px, no other row changes. `focus-item` is a small list and stays.

**R-1-3, cause and fix.** The pool is limited to `max(min(40dvh, 14rem), 12rem)`, and its head (106 to 200 px) and hint (120 to 160 px) don't shrink, so little or nothing is left for the tiles; what doesn't fit runs out of the pool. 4.1.0 has the same values (`de`, `many-items`). At 100 % text no tile leaves the pool.

| 200 % text | Built: pool, tiles in view, list past the pool | With the fix |
|---|---|---|
| 360 × 640, touch: `de`, `long-pool-label-de`, `many-items` | 256 px, 0, by 238 / 252 / 166 px | 503 / 517 / 431 px, 2 whole or in part, 0 |
| 320 × 640, touch: the same | 256 px, 0, by 278 / 292 / 212 px | 543 / 557 / 477 px, 2, 0 |
| 360 × 900, mouse: the same | 360 px; 2 / 0 / 2; 0 / 36 / 0 px | 695 / 637 / 695 px; 6 / 4 / 6; 0 |

**Fix (tried):** below 36rem and at enlarged text the pool lies in the page, and its list takes the limit: `.lc-assignment__pool { position: static; max-block-size: none }` (it must also win against `.lc-assignment--sticky`) and `.lc-assignment__items { flex: none; max-block-size: max(12rem, var(--_pool-max)) }` (tried with the default of the hook). The hook `--lc-assignment-pool-max-height` keeps its effect. A pool of 430 to 560 px that sticks would hide the fields, so it scrolls away. At 125 % it no longer sticks either, and is up to 20 px higher; accepted. **With it, open point 4 (tried on its own):** `.lc-assignment__entry` gets `max-inline-size: 100%` (mouse) and `85%` (touch, the next tile still shows). The name has 226 and 204 px instead of 87; broken words 5 of 11 → 1 (`de`), 253 of 506 → 0 (`many-items`). Measure the two together: wider tiles are lower, so the room under them in the touch row (`de`, one tall tile further right) shrinks.

### Deviations and open points
- **All deviations are accepted.** AC-16: the spec's 1.5 was wrong, and the ring with 21:1 decides. AC-20: with four straight corners the lines are straight on both sides. AC-126: without `z-index: 1` an avatar or a badge would lie over the link. AC-93: the design left out that AC-13 shows whole descriptions. AC-10, 12, 14, 95, 96, 134: the same result for the reader. The reasons for the changed assertions hold.
- **Open points:** 1 done (AC-127, AC-113 above) · 2 build, R-1-1 · 3 build, R-1-2 · 4 build with R-1-3 · 5 backlog: the "›" button of `settings-menu` is 33 px wide (WCAG 2.5.8 asks for 24, the kit for 44; it belongs to `lc-button`); the other three notes need nothing.

### Additions to the AC-6 list: confirmed, please add to `spec.md`
- **As reported**, all groups under *To add to it* in `build-wp1.md`, and its *No change of the kit* is right.
- **With R-1-2, 360 px only, one-line rows 44 → 48 px:** `list--current-choice` (3 of 3 rows), `--jump-marks` (1 of 2), `--tooltips-and-reasons` (2 of 2), all three on the list for AC-139 already, and new `--indented-rows` (5 of 15). Lists inside other components: from the developer's comparison.
- R-1-1 and R-1-3 change enlarged text only, so no default rendering.
- **To check on the joined state:** R-1-1 in the demo's tables and cards with an avatar group at 360@32; R-1-3 with a real drag on touch at 360@32. The placeholder of the pool's search is cut at 360@32 ("Elemente s"): `lc-search-input`, not this part.

## For the memory
- A flex item that may wrap has the least width of one child, so beside a long text it becomes a tower. Give it a least width of two children, computed from their count.
- A sticky box with a height limit and parts that don't shrink loses its list at 200 %: measure the visible height of the list, not of the box.
