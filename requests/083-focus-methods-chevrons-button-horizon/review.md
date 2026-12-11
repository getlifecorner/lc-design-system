# Review 083: focus methods, chevrons, switch side, flush height, term lines, full width on mobile, horizon ring, band controls

## Round 1 — 2026-12-11, commit 6b2921d (libs = `bcd9734`)

Screenshots (`tmp/story-shots/083/`): `r1` (10 new stories × 360/1024/1280 × L/D, `--axe`: 60 shots, 0 violations, overflow 0 everywhere; logs `tmp/083/r1-*.log`), `r1-hero` (band ink + opened panels), `r1-ring`, `r1-card`, `r1-m` (flush, full width at 360/390/480/481/1280), `r1-flush` (D-9 proto), `r1-cmp` + `r1-dp1/2` (guards, time-de). Unchanged stories: the developer's `after` vs `baseline` (`diff -rq`, 166 differing files, no library source newer than them) plus my `r1-cmp`. Opened 10 shots.

| AC | Result | Evidence |
|---|---|---|
| AC-1 | pass | `r1-hero.log` 360/1280 L/D: 13 of 13 band texts = ink (`#fff` aurora, `rgb(31,41,55)` pastel; contrast per the 082 grid ≥ 4.58 / ≥ 10.57); the 14th label is the switch in the `lc-card` (page palette, as designed). Track `inset 0 0 0 1px` ink; switch focus `2px solid` ink, offset 2, `:focus-visible` true (`r1-ring.log`). Panels select / combobox / combobox empty / calendar: `lc-panel-on-band`, bg `#fff` in dark, min 17.74 / 17.74 / 5.84 / 5.77 |
| AC-2 | pass | card switch keeps the page palette (`r1-hero`); `fields-on-the-band` identical (`r1-cmp`); select, datepicker, combobox, number-input, search-input stories identical in `after` (except time-de, F-3, not caused by 083); FC shot `new-fc` switch |
| AC-3 | pass | grep of `style="…"` raw colours in `*.stories.ts`: 6 lines left, each under a `user-supplied colour` comment (logo, provider-button); 10 comments in all. Light diffs of menu/popover come from the added `color: var(--color-text-primary)` on UA buttons (intended) |
| AC-4 | pass | `r1-card.log` 360/390/1280: chevron centre y = action centre y on all 3 cards; chevron right = head right (319 / 349 / 1239); hit at chevron centre = `BUTTON.card__toggle` |
| AC-5 | pass | heads 83.9 / 80.4 / 86.4 px at 360; `header-action-wrap` identical (`r1-cmp`) |
| AC-6 | pass | shot `label-side` 360 L: right = label after track, left = before, RTL mirrored, checked thumbs at inline end; FC shot: `CanvasText` track border, `Highlight` checked. Label JSDoc: F-2 |
| AC-7, 8, 13 | pass | `r1-new.log`: `H3` „Regel pausiert“ `tabindex=-1`, `:focus-visible`, ring 2 px `#208497` L / `#84c7d4` D at 360/1024/1280; JSDoc with timing snippet |
| AC-9, 10 | pass | `H1` „Kosten“ `tabindex=-1` focused, ring as above, 6/6 shots |
| AC-11, 12 | pass | `DIV role=button` „Verträge: 3 von 5, Beleg öffnen“ focused, card ring 2 px, 6/6 shots |
| AC-14, 15 | pass | shot `reserve-chevron` 360 L: amounts on one edge in md and sm; developer measured Δ 0 |
| AC-16 | **fail** (design) | `r1-m.log`: hook `0` → link 33.5, sm button 35.5 (border 1 px). F-1 |
| AC-17 | pass | default flush link 44 at 360–1280 |
| AC-18–20 | pass | 60/60 overflow 0; term line `--color-text-tertiary` (5.84 L / 7.31 D per design §5); value on the term's first line (shot 360 L); dl baselines identical |
| AC-21, 22 | pass | `r1-m.log`: width = container at 360/390/480 (328/358/448), natural at 481/1280 (198.8/198.3/221.3); loading keeps the width |
| AC-23, 24 | pass | `gates/horizon-measure.log`: ring top ≥ 1 on 5 stories × 4 widths; shot `with-figure` 360 L ring whole; only the minimum-height stories differ |
| AC-25 | pass, with F-2, F-4 | axe 0 on 60 shots; EN/DE strings; READMEs list the inputs |
| AC-26 | pass | compat 172 checks (build.md) |

API (§2): `focusItem`, `focusTitle` ×2, `reserveChevron`, `ButtonFullWidth` (+ argType select `false/true/'mobile'`), `termLines`, hook: names, types, defaults and JSDoc match, except `labelPosition` (F-2) and the hook text (F-1).

### Deviations in build.md

1. **D-9: the design was wrong** (it read 33.5 off link-variant boxes). Decision: the hook stays; row 2 of the story and the docs use `calc(2.09375rem + 2px)`. Measured (`r1-flush.log`): link = button 35.5/35.5, and 69/69 at a 32 px root; the proposed `2.21875rem` drifts to 71 vs 69 at 200 %. `design.md` change note, §2, §3, §8, §9.
2. Accepted (density docs, card *Flat*).
3. Accepted (each pin changed with its reason).

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| F-1 | must-fix | `components-button--flush-link-height`; `button.component.ts` l. 241, `button-link.component.ts` l. 126, story argType + description, `button.component.scss` comment, changelog draft | 3 rows: default (44); `--lc-btn-flush-min-height: calc(2.09375rem + 2px)` → link 35.5 = sm button 35.5 (AC-16); `0` → 33.5. Docs: "`0` makes it as high as its text and block padding (sm 33.5 px, md 40), 2 px lower than a bordered button of the same size; as high as that button: sm `calc(2.09375rem + 2px)` (35.5 px), md `calc(2.5rem + 2px)` (42), lg `calc(2.90625rem + 2px)` (48.5)" (design §2). Add a `button.flush.spec` assertion that the calc value reaches the rule | only `0` (33.5 vs 35.5); text proposes `2.21875rem` |
| F-2 | should-fix | `SwitchComponent.labelPosition` JSDoc (MCP) | "Side of the label: `'right'` after the track (inline end), `'left'` before it (inline start); RTL mirrors. 3.60: `'right'` draws the label on the right (3.59 drew it on the left; `'left'` keeps that look). `@default 'right'`" | "Label position relative to switch", no `@default` |
| F-3 | should-fix (pre-existing) | `form-datepicker--time-de` 360/1280 L/D | the time list opens at one place, under the field, start-aligned (x 16, top ≥ field bottom ≈ 84), the same in 3 runs | the same build places it at random per load: x 16 y 87, or x 64 y 71 (end-aligned, over the field's bottom edge and the helper); `r1-dp1` = baseline, `r1-dp2` swapped widths; 3.59 baseline 360 has the overlap. Find the cause (`openTimeList` → `afterNextRender(revealActiveTime)` vs CDK default positions + push); fix the component if a user can get the overlap, else make the story's play deterministic |
| F-4 | nit | `layout-hero--controls-on-the-band` (DE) | German placeholder, e.g. `placeholder="Datum wählen"` | datepicker shows the default „Select a date“ |

**Verdict:** changes requested (F-1; F-2…F-4 in the same round, owner rule: fixed in this version).

## Round 2 — 2026-12-11, commit 9cac8b6 (libs = `eeef40c`)

Developer's Storybook build reused (story-shots accepted it). My run `tmp/story-shots/083/rv2/` (log `tmp/083/rv2-a.log`): 3 stories × 360/1280 × L/D, `--axe`, `--compare=r2`: **12/12 identical** to the developer's r2 shots, axe 12 shots 0 violations. Opened 3 shots (flush 360 L, time-de 360 L, hero 360 L).

| Finding | Result | Evidence |
|---|---|---|
| F-1 / AC-16 | pass | `components-button--flush-link-height` rows [button, link] at 360/1280 L/D: `[35.5, 44]`, `[35.5, 35.5]`, `[35.5, 33.5]`; row 2 = `calc(2.09375rem + 2px)`. Both `flush` JSDocs, story argType + description and changelog draft carry the design §2 wording (sm/md/lg values, 24 px floor); `button.flush.spec` l. 163–186 pins the sm/lg values from the size tokens and the 3 story rows |
| F-2 | pass | `switch.component.ts` l. 87–93 = design §2 text, `@default 'right'`; pinned in `switch.label-side.spec` l. 38–39 |
| F-3 | pass | cause accepted (canvas padding late → CDK end position kept; not reachable by a user without a layout shift while open). Story `layout: 'fullscreen'` + own 1 rem padding: list `[16, 87, 256, 272]`, input `[16, 43, 320, 40]` (bottom 83) in 4/4 shots, start-aligned below the field; hashes identical to the developer's r2 (his 3 runs + mine = 4 loads per shot) |
| F-4 | pass | hero *Controls on the Band* datepicker `placeholder` = „Datum wählen“ in 4/4 shots; shot 360 L shows it on the field, no clip |

AC table of round 1 stands; AC-16 and AC-25 now pass without reservation. No new findings.

**Verdict:** approved. Open items: none.
