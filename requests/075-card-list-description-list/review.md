# Review 075: lc-card focusTitle, lc-list template chevron, lc-description-list badge icon

## Round 1 — 2026-12-07, commit 77ef822 (libs/tools = gate commit 7a2255e)

Screenshots: `tmp/story-shots/075/`: developer `new/` (3 stories, 360 · 1280, L · D, `--axe`) and `cmp-1…3` (rest compare). Review `r1/` (3 stories at 1024, L · D, `--full --axe`, log `r1-1024.log`) `r1-fc/` (forced colours plus a runtime RTL toggle, 360 L, log `r1-fc.log`), and `r1-proto/`, `r1-proto-rtl/` and `r1-proto-gap/` (the F-1 prototype). The Storybook build (14:36) is newer than every source file. Measures: the developer's module `/zz-075/m.mjs` (logic reviewed), plus review extras.

| AC | Result | Evidence |
|---|---|---|
| AC-1, 2 | pass | `card.focus-title.spec.ts` (36 tests): 5 kinds × h2–h6, tabbables equal, no-title no-op, `role="button"` card focuses `.card`. `focusTitle()` matches §2 (JSDoc verbatim, D-2 branch). `#titleEl` is on all 16 `.card__title` headings. |
| AC-3 | pass | After the keyboard play at 360 · 1024 · 1280, L · D: the active element is the H2 „Monatsstand Oktober 2026 freigegeben“, `:focus-visible`, `tabindex="-1"`, `solid 2px`, offset 2, r 10. Ring rgb(32,132,151) 4.36 L / rgb(132,199,212) 9.12 D vs the card (floored). 2 lines at 360 (box 33–311), 1 line at 1024/1280 (33–371). `role="article"`, 1 Tab stop. Forced colours: outline = Highlight rgba(5,0,73,.8) (`r1-fc`). No ring after a click: only `:focus-visible` exists (scss read), as designed (§9). Shots 360 L, 1280 D. |
| AC-4 | pass | The chevron is the row's `lastElementChild`, 20 × 20, no tabindex. text-tertiary 5.83 L / 6.70 D on the list. Plain template list C has none at every width. FC: CanvasText, LinkText in `href` rows, as in plain rows. |
| AC-5 | pass | 360 / 1024 / 1280: end offset 16 (A, D) and 12 (B). Centre −0.5…0. Gap 12. A = D. B auto margin 49.9 / 201.9 / 201.9 px. The long row is 167 (360) / 95 (1024) high with the chevron at 20 × 20. Page overflow 0. RTL toggle (360): the chevron sits 16 / 12 from the row's left, mirrored (`matrix(-1,…)`), and B keeps its auto margin, as in §4. |
| AC-6 | pass | `list.template-chevron.spec.ts` (itemClick, linkClick, row attributes, jsdom axe). Rows ≥ 63. Story axe 0 at 360/1024/1280 L/D. |
| AC-7 | pass | 3.53.0 literal pins (captured on `eae8e4d`) and the developer's temp DOM proof (`tmp/075/zz-075-default-dom.spec.ts.txt`) are byte-identical, comment anchors included. The `showChevron` JSDoc matches §2. |
| AC-8 | pass | `description-list.badge-icon.spec.ts` (12): both `lc-badge` sites, every branch, name „Herkunft Freigegeben“ unchanged, ignored without `badge`. In the story: icon 14 / 12, gap 5.59 / 4.8, centre 0, icon colour = word colour. |
| AC-9 | pass | `diff -rq baseline cmp-{1,2,3}`: 0 differing files, 324/324 (card 124, dl 80, list 120). No source file is newer than the compare shots. Only the two pins from design §1 were edited. |
| AC-10 | pass | 360 / 1024 / 1280, L · D: page overflow 0, no dd overflow. Rows: badge only 38 (md), 27 (sm), stacked 62. The receipt row is 79 in the 262 list; the badge ends at the dd end and wraps below the value like any wider badge. Ink over all 22 badges per shot: success 4.85 L / 6.24 D, default 6.86 / 9.97, warning 5.52 / 5.55. axe 0 violations; 9 `color-contrast` incompletes per dl shot are covered by the computed ink. Shots 360 L/D, 1280 L. Wrapped badges keep the 3.53 indent: F-1. |
| AC-11 | pass | 3 stories with the designed ids, `controls.include` on `showChevron` / `items`, argTypes keep description + `table.defaultValue`. The changelog draft in build.md names rows 1–3 and the pages, plus Migration. Release-manager to carry it. |
| AC-12 | pass | build.md: compat 22.3.2 (147 ok) and 21.0.9 (146 ok), `afterNextRender` probe, no server crash. Not re-run. |

### DV-1 (build.md): agreed

The design was wrong, not the build. Angular 22 gives each `@if` branch its own comment anchor, a rule already recorded in review 045 r1. A third branch would have added an anchor to every row and failed AC-7. `ListRowTemplateDirective` keeps one anchor, as the `ngTemplateOutlet` before it did, and it draws the same `lc-icon` (classes, `_ngcontent`, CSS, DOM place) after the template view. Review checks:

- Template view first, chevron second, so the chevron is last. A template change clears both and rebuilds them. `chevron` toggles add or remove only the chevron view. Item changes update the shared context in place (spec l.156).
- It is not exported and is not in `index.ts`, the stories or the MCP manifest (the manifest reads the component file and the stories' imports).
- The server and the client create the views in the same order, so the hydration order is stable. Compat 21.0 (oldest linker) passed.

design.md is fixed (change note, D-4, §2 internal rows, risks).

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| F-1 | must-fix (owner decision 2026-12-07 14:54: ships in 3.54.0) | `lc-description-list`, a badge after a value (`.lc-dl__badge--after-value`, both badge sites). Seen in *Badge Icons (DE)* `stacked · md`: *Herkunft* (360) and *Ohne Symbol* (360, 1280), L · D. In RTL the same happens in `rows`, which is right-aligned, so the start side. Present since 3.36. | A badge that wraps onto its own line starts flush with the value's lines (offset 0). A badge on the value's line keeps its 6 px gap. Row heights and value lines are unchanged. Fix: design.md D-7. | `margin-inline-start: 6px` moves to the new line with the badge. Badge start − dd start = **6** (stacked LTR); dd right − badge right = **6** (rows RTL: *Badge Values* „Teilweise“ at 360/1280, *Badge Icons (DE)* 12–13 badges). |

**F-1 prototype** (`r1-proto*`: an injected empty span plus the D-7 rule, margin 0):

- LTR, 21 dl stories × 360/1280 × L/D `--full` against the baseline: **80/80 identical** (`r1-proto.log`). Every badge on its value's line (badge values, external link, icon row, labelled card) keeps its box. Same-line gaps measure 6 / 6 / 6 (`r1-proto-gap.log`).
- *Badge Icons (DE)*: the stacked wrapped badges go from 6 to **0**, and the rows stay 83 / 83.5 high.
- RTL (`dir="rtl"` on `#storybook-root`, `r1-proto-rtl.log`): the wrapped `rows` badges go from 6 to **0**. Rows, value lines and same-line badges are unchanged, and page overflow is 0.

AC-9 exception (owner decision): a row with a value and a badge gains one empty `span.lc-dl__badge-space`. It renders identically wherever the badge stays on the value's line (80/80 hashes).

**Verdict:** changes requested (F-1)

## Round 2 — 2026-12-07, commit 0f80c3d (libs/tools = gate commit 19d9d68)

Scope: F-1 (D-7) and DV-2. `git diff 7a2255e 19d9d68 -- libs tools` touches only `description-list/` (html +3, scss, 4 specs), so card and list keep their round-1 results. The Storybook build (15:10) is newer than every source file. Evidence: the developer's `r1-dev` (12 shots, `--full --axe`), `measure2.log` (module `zz-075/f1.mjs`, logic reviewed) and `r1-cmp`; review run `tmp/story-shots/075/r2/` (*Badge Icons (DE)* at 360 · 1024, L · D, LTR and runtime `dir="rtl"`, log `r2.log`). Shots opened: `r1-dev` *Badge Icons (DE)* 360 L and 1280 D.

| Check | Result | Evidence |
|---|---|---|
| D-7 markup | pass | One empty `span.lc-dl__badge-space` as the last node of each `@if (badgeShowsValue(item))` block (icon row and badge branch), after the value's whole `@if/@else` (outside the `<a>`), so no new anchor. `--after-value` stays on the host. Temp DOM proof (`zz-075-badge-space-dom`): 3.53.0 DOM + 21 spans, nothing else. |
| D-7 rule | pass | `.lc-dl__badge-space::before { content: ' '; font-size: 0; word-spacing: var(--spacing-1-5) }`; the margin rule is gone. Computed (r2): `::before` content `" "`, font-size 0px, word-spacing 6px; every badge's margin-inline 0/0. No other file references the removed rule (grep `src/`); the *Badge Values* text („6 px before the badge“) stays true. |
| Wrapped badge flush | pass | 360 · 1024 · 1280, L · D: every wrapped badge 0 from its line's aligned side, LTR and RTL (stacked LTR was 6; rows RTL was 6). The space is 0 px wide on a wrapped row, and the value's last line still ends flush in rows LTR (dd right − value end = 0). Shots: *Herkunft* and *Ohne Symbol* (stacked) start under the value's first letter. |
| Same-line gap | pass | 6 everywhere (space 6 px wide), *Badge Icons (DE)*, *Badge Values*, *External Links*, LTR and RTL. |
| Heights, overflow | pass | Rows equal at every width: receipt 79, rows md 80/101/101/59/59.5 (1024), stacked 83/83/83/62/83.5, sm 45/63, clickable 86/107/65. Page overflow 0 (24 of 24 measures in `measure2.log`, 4 of 4 in r2). |
| AC-9 (owner exception) | pass | `diff -rq baseline r1-cmp`: 0 differing, 80/80 dl shots (20 stories × 360/1280 × L/D `--full`), no extra files. Every same-line badge keeps its pixels; *Badge Values* „Letzter Lauf“ (wrapped in rows LTR) is identical, so the trailing space leaves no gap at the line end. |
| Accessibility | pass | axe 0 violations in 12 of 12 `r1-dev` shots (only the known `color-contrast` incompletes). Row name „Fassung 1 Freigegeben“ and dd text unchanged (`badge-space` spec). Generated whitespace adds nothing to names; no colour, so forced colours and reduced motion are unaffected. |
| Changelog draft | pass | *Fixed* names F-1, 3.36, the 0/6 values, 80/80 and the new span; *Compatibility* names the app-side margin case. |

### DV-2 (build.md): agreed

`icon.spec` l.207 pins the icon row's child elements; D-7 puts the space there by design (both badge sites), so the list must gain `lc-dl__badge-space`. Its `textContent` pin „1 Freigegeben“ is unchanged, which is the behaviour consumers rely on. The design missed the pin: §9 F-1 now names l.84 and l.207 (change note r2).

### Findings

F-1: fixed (verified above). No new findings.

**Verdict:** approved
