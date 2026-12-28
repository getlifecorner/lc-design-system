# Review 093, WP6: foundation, demo, docs and tools

**Verdict: approved** (round 2). R-6-1 to R-6-3 and R-2-2 are fixed, the CSS way of R-6-1 is accepted, text on `.lc-band` and `.lc-frame` in print stays as it is. No must-fix or should-fix is open here; R-6-4 belongs to the review of WP5.

## Round 2 — 2026-12-28, `8924cc8b..8376e4ea` and R-2-2
Measured by me on `tmp/093/storybook-wp6-r2` and `demo-wp6-r2`, Chromium unless named; two sheets of six pictures looked at. Scripts and logs: `tmp/story-shots/093/review/wp6/r2/`. The developer's gates were not repeated.

| Point | Verdict | Evidence |
|---|---|---|
| R-6-1 field in an opening section | fixed, **CSS accepted** | Motion on: field 420 px down 463–505 of 640 (668–710 before), story at 320×400@32 179–221 (374–416), message in the window; each the same as with reduced motion. Opening and closing by the header still moves (10 heights in 24 frames), also with the focus inside |
| R-6-2 header of several parts | fixed | `rich-header` and `rich-header-list` at 320 px (root 20), 320@32 and 360@32, three engines: page +0, no part outside |
| R-6-3 page header | fixed | Project page DE: 768 px icon 104–142, title 104–130, first card 229; 1024 px 107–145, 107–133, 222; 320@32, 360, 900, 1280 and EN 768: title beside the icon, page +0. The new story is right at 360, 768, 1280 px and 320@32 |
| R-2-2 dark theme in print | pass as built | Dark PDF against light: three demo pages 0 px, with and without graphics. Nine stories: 0 px without graphics (status dot 88 px, raster); with graphics only the page of Storybook differs (`preview-head.html` colours `html.dark` alone). The diagram prints light, and its second drawing is `display: none` on screen |
| R-6-5 legend marks (WP3) | seen on paper | Stacked bar without graphics: every mark has its colour |

**Why CSS and not my script:** the browser scrolls once, to the right place, without a timer, before JavaScript runs and inside a dialog too (the developer's runs). A section that opens at once under a focus is what reduced motion does anyway.

**Decision, text on `.lc-band` and `.lc-frame` without graphics: stays in this version, backlog as WP2 said.** It is no change (4.1.0, light theme too), and the print dialog has a switch for it. `print-color-adjust: exact` is the wrong cure: it takes the choice from the person who prints and covers 46 % of a sheet with ink. Direction for later: a light form of both in print, ground, texts, logo and buttons together, not one property.

**AC-6 list:** the additions of `build-wp6.md`, *Round 2*, are confirmed. **Backlog:** that print form; Firefox leaves 11 to 15 px of a field below the edge of a scrolling dialog (a plain `<details>` does too); while the address names a target in a section, that section also opens at once by its header; Safari's print is not measured; the points under *Not for this version*.

## Round 1 — 2026-12-28, `21ae7d57..ca90fb19`
- **Reviewed:** the frozen Storybook `tmp/093/storybook-wp6` and demo `tmp/093/demo-wp6` against 4.1.0 (the demo against the developer's build of the state before), the diff, `build-wp6.md`. The developer's gates were not repeated.
- **How:** scripts and logs in `tmp/story-shots/093/review/wp6/`; fixes tried by injected styles or script. Ten pictures looked at, most of them sheets of several views. Chromium; WebKit and Firefox where named.
- "320@32" = 320 px wide, text at 200 %.

| Row | Verdict | Evidence |
|---|---|---|
| AC-138 accordion | focus: pass; **where the field then stands → R-6-1** | Story *First wrong field*: the right field has the focus, `aria-invalid` and its message in 24 of 24 runs: three engines, both motions, 360×640, 360×260, 360×200, 320×400@32 |
| AC-93, 123, 125 | pass | 84 stories of accordion, note, steps, chat, page header and copy field, 4.1.0 → now: total height equal at 360 (touch) and 1280 px, page as wide as before in every view; 320@32: rests of one to three letters 94 → 90, texts past their box 3 → 1. Caption in the lightbox 14 px at 1280, 15 at 360, 30 at 200 % |
| AC-81 to 84, 106, 128 | pass | `/costs`, `/settings`, one project, DE and EN, 360, 768, 1280, 1920 px and 320@32, DE at 360 and 1280 px in the dark theme too: page +0, no console error, cards of a row equally high. The pages look even, but for R-6-3 |
| AC-7, 79 | pass | *Deviations* below |
| R-2-2 print | **pass, built in `59b717cf`** | *Print* below |

### Findings
| ID | Severity | Component | Finding |
|---|---|---|---|
| **R-6-1** | should-fix, new in 4.2 | `lc-accordion` | Chromium with motion on: a field that takes the focus while its section opens can end up outside the window |
| **R-6-2** | should-fix, also in 4.1.0 | `lc-accordion` | A projected header with several parts leaves the page with enlarged text (WCAG 1.4.10) |
| **R-6-3** | should-fix, also in 4.1.0 | `lc-page-header` | The icon stands alone on a line above the title; visible in the demo |
| **R-6-4** | should-fix, also in 4.1.0 | `lc-gallery` (WP5) | Lightbox with enlarged text: close, download and reset stand outside the window (WCAG 1.4.4) |
| **R-6-5** | should-fix, also in 4.1.0 | charts (WP3) | On paper the marks of a legend vanish, so it names no colour (WCAG 1.4.1) |

**R-6-1, cause.** Chromium scrolls to the field at once, while the section is still 0 px high and the page too short to scroll. The section then opens and nothing scrolls again. The story shows it only in a low window; a field further down shows it on a phone.

| Chromium, first wrong field after submit | Built, motion on | With the fix | Reduced motion (built); also WebKit, Firefox |
|---|---|---|---|
| 360×640, field 420 px below its header | **668–710, below the window**, page not scrolled | 463–505 | 463–505 |
| 320×400@32, the story | 374–416 of 400, message at 502 | 179–221, message at 307 | 179–221 |

**Fix (tried by script):** when the section has opened, the focused element inside it (not the header) that stands outside the window gets `scrollIntoView({ block: 'center' })`. The story itself does not move at 360×640. `::details-content` sends no `transitionend` in Chromium; the chevron's `transitionend` (`transform`) ends with it, or a timer of the duration for an accordion without a chevron. Not tried inside a scrolling box, such as a dialog: test it there.

**R-6-2, fix (tried):** within `mix.enlarged-text`, `.lc-accordion__header-content { flex-wrap: wrap; row-gap: var(--lc-gap-xs); }`. Story `accordion--rich-header`: page +16 (320 px, root 20), +156 (320@32), +116 (360@32) → 0, no part outside. At 100 % nothing changes; 768@32 is 6 px higher.

**R-6-3, cause and fix (tried).** `__titles` has `flex: 1 1 auto`, so it asks for title, status and buttons on one line and moves under the icon when they don't fit. `.lc-page-header__row > .lc-page-header__titles { flex-basis: 0; }` keeps it beside the icon, and the buttons wrap below the title, as they do without an icon. German project page: at 768 px the icon stands at y 104–142 and the title from 156 → 104, the first card from 241 → 229; at 1024 px 107–145, 159 → 107, 234 → 222. German at 820 and 900 px and English at 768 px stay as they are. Where the buttons wrap, the subtitle stands under them; accepted. Not run over the stories of the component: compare them at 360 and 1280 px.

**R-6-4, fix (tried, `lb4.mjs`).** At 100 % the first two points change nothing (360 and 740 px wide).
- **Toolbar:** toolbar and actions `flex-wrap: wrap; gap: 4px`, actions `margin-inline-start: auto; justify-content: flex-end`, counter `flex: none; white-space: nowrap`, buttons `min(2.25rem, 44px)`, paddings `min(…rem, 12px / 16px)`.
- **Caption:** `overflow-wrap: anywhere` with `mix.hyphenate`, padding `min(1rem, 16px)`.
- **Only within `mix.enlarged-text`:** the lightbox a grid of three rows (`auto minmax(0, 1fr) auto`), toolbar and caption `position: relative`, picture box `max-height: min(80vh, 100%)`, caption `max-height: 40vh; overflow-y: auto`. A caption that scrolls has to be reachable by keyboard, as the zoomed picture is.
- **Not tried:** the arrows (96 px at 200 %, a third of the picture) `min(3rem, 48px)`.

| `gallery--with-captions` | Buttons outside, built → fix | Long German caption (89 letters) over the picture |
|---|---|---|
| 320@32 | 3 of 5 (one in part) → 0 | 103 → 0 px (4.1.0: 86); a word cut by 33 → 0 px |
| 360@32 · 360 px, root 24 | 3 (one in part) → 0 · close in part → 0 | 28 → 0 px (4.1.0: 11) · 0 |

**R-6-5, fix (tried as PDF: stacked bar, donut, area, status dot).** Browsers print without background graphics by default. The SVG shapes keep their colours, the marks are CSS grounds and disappear, in both themes. `print-color-adjust: exact` on the marks brings them back: the mixin `legend-dot` and the marks of area, bar, donut, line, radar and scatter, beside their `forced-color-adjust: none`, which has the same reason. Funnel, bar list and heatmap have it already. The same line for `.lc-status-dot` and `.lc-state-strip__dot`.

### Print: yes, in this version, as WP2 asked (R-2-2)
I tried the rule by injection before I saw `59b717cf`, and that commit does the same in the foundation and the three components. I read its code; its build I did not measure.

| Check | Result |
|---|---|
| Dark theme with the rule against the light theme, computed colours in print, 225 stories of 125 components | 10 stories differ: `lc-logo`, `lc-picture`, `lc-provider-button`, and one with colours of its own (`alert--custom-colors-de`) |
| PDFs against the light page, with and without graphics: these three with their dark selectors in `@media screen` | 0 px different (rule alone: up to 74,529) |
| **Must not break:** bar list, funnel, heatmap (`print-color-adjust: exact`), waterfall, badges, alerts · demo `/costs`, project, `/overview` | 0 px different · 0 px (before: 51,490 to 1,371,765) |
| Lazy `lc-picture`: the light picture is fetched only for the print | Chromium and Firefox print it the first time. Safari not tested |

### Deviations: all accepted
| Row | Decision |
|---|---|
| AC-79 | Accepted: with reduced motion the menu now stands at its trigger (8 px beside it before) and the gantt chart scrolls to 70 px (38 before), as both do with motion; 4.1.0 was wrong |
| AC-106 `.money` flex | Accepted: the chart keeps 466 px at 768 px, boxes at 100 % as designed |
| AC-7 `inlineCritical: false` | Accepted. Slow network (1.6 Mbit/s, processor 4 times slower): first paint 104 to 128 ms later (`/` at 360 px 432 → 560), layout shift 0.158 → 0 (`/`, 360) and 0.171 → 0.0002 (`/costs`, 1280) |

**Additions to the AC-6 list: confirmed, please add to `spec.md`:** those of `build-wp6.md`, all with reduced motion only.

### Not for this version: backlog
- Also in 4.1.0, on paper without graphics: icon tiles vanish; by the code so do the fills of progress bars and calendar entries (with WP2's second backlog item, texts on dark fills). Mermaid in `lc-markdown`: WP2's item.
- Nits at 320@32, also in 4.1.0: bottom bar "Über|sicht" without a hyphen; the avatar touches both edges of the demo's header; "539.800 €" on `/costs` stands 9 px in the card's padding; story `chat--padding-hooks-de` sets a grid of 300 px (page +12).
- Nit, 360 px, `/costs`: the amount of the row *Bau* stands 7 px beside the others (`lc-table`, phone list; not compared with 4.1.0).

## For the memory
- Chromium prints a `system` page light by itself; test print with the class `dark`.
- Focus during an opening scrolls against the closed height; `::details-content` sends no transition events.
- An injected rule needs the weight of `.x[_ngcontent]`; check that it took effect.
