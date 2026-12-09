# Review 082: footer row, transitions on load, header tab order, hero band rings, backlog

## Round 1 — 2026-12-08, commit 6ca4105

Screenshots: `tmp/story-shots/082/new` (developer, 32 shots, axe 0) and `cmp*` (680 + 60 identical; no library file but `sizes-animation.mdx` and `chip.on-band.spec.ts` changed after them). Own runs (Storybook rebuilt, a spec was newer): `082/r1` (hero rings, axe 0), `r1-ctx` (context prototype), `r1-gut` (gutter prototype), `r1-rest` (rest contrast on bands).

| AC | Result | Evidence |
|---|---|---|
| AC-1 | pass | `footer.row.spec`; DOM: 1 `nav[aria-label]`, 1 `ul.footer__links--row`, 0 headings |
| AC-2 | pass | `m-footer.log`: © x 24 / top = last link bottom + 8 below 768; from 768 right = width − 24, top + 13 |
| AC-3 | pass | 360: 3 + 1 rows, 147 px; 768/1280/1600: 1 row, 77 px |
| AC-4 | pass | `m-rings-footer.log` 2 px #208497 L / #84c7d4 D, ≥ 3.96; links 44 high; `rel="me"`, `_blank`, hint, icon (shot 1280 L variants) |
| AC-5 | **fail** (design) | at 360: logo x 16, footer link x 24 (`m-gutter.log`, shot `row-gutter--360-light`: 20 vs 40 with the hook); request.md l. 84 asks for the logo edge at 360 → M-1 |
| AC-6 | pass | footer compare 80/80 identical |
| AC-7 | pass | compat row “footer row”; `row-large-text` scrollWidth = width at 320/360 |
| AC-8–10 | pass | `wk-load*.log`: 0 transitions WebKit + Chromium, story L/D 360/1280 and life-os `/de/`; hover control 1 (`background-color`, 0.15 s) |
| AC-11 | pass | `sizes-animation.mdx` § Transitions on load (deviation 1 accepted, below) |
| AC-12 | pass, with M-2 | 0 out of order for nav + end at 360–1280 (`m-tab.log`); the 1 left at 360/640 is the 3.33 context-below order (deviation 3) |
| AC-13/14 | pass | `header.nav-row.spec`; 4 header specs changed with the design §9 reason; header compare 288/288 |
| AC-15 | pass | `r1-hero.log` outlines: band #fff (aurora) / #1f2937 (`light`), warning #fff outline, inverse unchanged, 360/1280 L/D; settled shadows and contrasts from `m-hero.log` + `hero.surface-ring.spec` (#1f2937 ≥ 10.57 on the pastels, #111827 gap 7.85 on the warning fill). My shadow reads caught the 150 ms `box-shadow` transition (read right after `focus()`), so I quote outlines only |
| AC-16/17 | pass | `[hero-media]`, `[hero-surface]`, `lc-card`, `lc-next-step-card`: outline #111827 (17.73 on white), white 3 px gap (≥ 15 on the dark card); shot `focus-ring-on-surfaces` 360 L / 1280 D show the ring on white and dark cards |
| AC-18 | pass | hero + button + button-link 312/312 identical; `button.hero-ring.spec` comments only |
| AC-19 | pass | `m-hero-fc.log` forced colours: system colour, `box-shadow: none`; compat row hero `[hero-surface]` |
| AC-20 | pass | grep per build.md |
| AC-21/22 | pass | `wk-focus.log` 54/54 WebKit 2370 + Chromium; script header, `test:tools` 23/23 |
| O-1 | pass | `cmp-o1` 60/60; `o1-after.log` only list longhands |

API (§2): `layout: FooterLayout` (`'columns'`), JSDoc with `@default`, argType with description and default, exported by `export *`; `compact` JSDoc now has `@default false`; `[hero-surface]` in the hero JSDoc. Matches.

### Deviations in build.md

| # | Decision |
|---|---|
| 1 theme-class paragraph | **Accepted.** Correct: without a class the dark look is the default (`:root:not(.light):not(.system)`), so a late `light` class recolours once. |
| 2 AC-5 at ≤ 768 px | **Design error (mine), fixed in design.md §3 A r1 → M-1.** The kit's page gutter (`lc-header`, `lc-app-page`) is `--lc-density-padding-md` up to 768 px; the row footer must follow it. AC-5 holds literally from 769 px; below, the request's check (footer edge = logo edge) governs. |
| 3 context-below order | **Owner: ships in 3.59.0. Designed in design.md §3 C2 → M-2.** |

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| M-1 | must-fix | footer `&--row`, story `row-gutter`, changelog draft | design §3 A r1: inline padding md up to 768 px (`@media (max-width: 768px)`), lg from 769; link/© x 16 at 320–768, 24 from 769 (prototype `r1-gut.log`); `row-gutter` wrapper adds `--lc-density-padding-md: 20px` → 20 = 20 at 360/768, 40 = 40 at 769/1280; spec pin + new assertion; story/changelog texts say “the header's gutter” | 24 at every width: 8 px right of the logo at ≤ 768 (20 vs 40 in `row-gutter` at 360) |
| M-2 | must-fix | header, `contextPlacement="below"` ≤ 640 px (pre-existing since 3.33, owner fold-in) | design §3 C2: row copy of the context button after `.lc-header__end`, inline copy hidden ≤ 640, row copy hidden from 641; `focusContext()` inline first, then the row copy; tab walk 0 out of order at 360/640/641/1280 on `context-below`, `context-badge`, `tab-order-on-two-rows`; header compare 288/288 | focus title → context (row 2) → account menu (row 1): 1 out of order at 360/640 (`m-tab.log`, `r1-ctx.log` before) |
| O-2 | should-fix, **outside this request** (pre-existing; surfaced by the 082 stories) | `lc-hero` bands: page-ink content | text on a band ≥ 4.5:1: outline, ghost and link buttons and `lc-input` labels follow the band ink, or the hero docs restrict them | light theme on the aurora band: outline #111827 1.08–2.85, ghost #4b5563 1.20–2.16, link #1a6a79 1.00–2.63, input label 1.08–2.85 (`r1-rest*.log`; stories `focus-ring-on-every-variant`, `settled-on-load`, which is the life-os page); dark theme on `variant="light"`: outline 1.00–1.12, ghost 1.26–1.42, link 1.30–1.46; dark-theme link on aurora 3.88 at the lightest stop. axe misses it (gradient ground). Needs its own design: owner may fold it into 3.59.0, else `queue` |
| N-1 | nit | `focus-ring-on-every-variant` story text | say that outline, ghost and link keep the page's text colour at rest (until O-2) | shows them unreadable on the band without a word |

**Verdict:** changes requested (M-1, M-2).

## Round 2 — 2026-12-08, commit a9cbedf (libs/tools = `cc36d3f`), Storybook of the build (15:41, not stale)

Shots: developer `tmp/story-shots/082/r2/{new,row,fc,cmp*}` (axe 0 in 72; compares footer 80/80, header 288/288, hero/button 312/312, O2 guard 64/64 + 6/6, `cmp-o2n` 12 changed as designed). No non-spec source newer than those shots. Own runs: `r2d-hf.log` (header/footer, 360/640/641/768/769/1280), `r2d-dh.log` (7 disclosure stories + `text-on-the-band`, 360/1024/1280 L/D, axe 0 in 48), O2a prototypes `r2d-o2a.log`, `r2d-o2a2.log`. Opened 10 shots.

| Item | Result | Evidence |
|---|---|---|
| M-1 / AC-5 | pass | `r2d-hf.log`: `row-gutter` logo x = first link text x = 20 at 360/640/641/768, 40 at 769/1280 (© 20 below 768); `row` 16 to 768, 24 from 769; 360: 2 rows, 147 px; `scrollWidth` = width |
| M-2 / AC-12 | pass | `r2d-hf.log`: `context-below`, `context-badge`, `tab-order-on-two-rows` at all 6 widths: 0 focus stops out of visual order, exactly 1 visible `.lc-header__context-info` per header (row copy 4/56 × 352 at 360, inline 975.86/3.2 × 216.14 at 1280 = the r1 prototype), 1 visible nav of 2; header compare 288/288 (developer) |
| O-2 | pass | `r2d-dh.log` + `m-o2.log`: aurora outline/ghost/link/label/`*`/error white, outline on `rgba(17,24,39,.24)`, pressed `#144f5b` on `#e0f1f4`, field `#f9fafb`; light band `#1f2937`; card in `[hero-footer]` unchanged (`#111827` L / `#f1f6f8` D); values = design §3 O2 prototype (8.17 / 6.21 / 13.30 / 12.03 / 5.94); shots `text-on-the-band` 360 L, 1280 D; `focus-ring-on-every-variant` 1280 L, `settled-on-load` 360 L |
| N-1 | pass | story text present |
| AC-23–26 | pass | spec + compat + `wk-details.log` (developer); `r2d-dh.log`: chevron `matrix(-1,0,0,-1,0,0)` open / `none` closed, click toggles item 1 while item 2 stays open |
| AC-27 | pass | summary 45.5 / 50.5 / 61.5 (sm/md/lg; wrapped questions 73–87 at 360), width = item inner width, `display: block`, H3 13/15/17 px 600; ring 2 px `#208497` L / `#84c7d4` D, offset −2 (plain 0) |
| AC-28 | pass | `faq-group` 360/1024/1280: group 1 px, radius 18, items 2–6 `border-top` 1 px, item 1 none |
| AC-29 | pass | `long-german-words`, both FAQ stories: 0 heading/body overflow, `scrollWidth` = width; shot 360 L |
| AC-24 | pass | axe 0 in 48 (own) |
| AC-30 | pass | API = §2 (inputs, types, defaults, JSDoc, argTypes with description + default, `--lc-disclosure-border`); accordion untouched (build.md) |

### Deviations in build.md (round 2)

| # | Decision |
|---|---|
| 1 required `*` at (0,4,1) | **Accepted.** Correct reading of the tie; O2a rules 9–11 state their weights the same way. |
| 2 `--check=details` focus + Shift+Tab/Tab proof | **Accepted.** Proves the summary is a tab stop without walking hundreds of stops. |
| 3 summary outline frame under reduced motion | **Accepted as a note.** One 0.01 ms frame, not visible. |

### O2a (owner 2026-12-08 17:05): needs a change

Measured before (`r2d-o2a.log`): on a dark band in the light theme the texts of `lc-textarea`, `lc-select`, checkbox, radio and their groups are 1.00–1.08:1, a checked box/radio 1.00 and its focus ring 1.05; dark theme 1.00–4.22 and fields 1.05–1.08. Designed in **design.md §3 O2a** (rules 8–12, change note), §5, §8 (`layout-hero--fields-on-the-band`), §9; baseline `tmp/story-shots/082/baseline-o2a` (64). After (prototype at the real weights): 4.60 / 10.78 texts and rings, fills ≥ 4.40.

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| O2a | owner fold-in (design §3 O2a) | hero SCSS, `_theme-light.scss`, `hero.band-ink.spec`, new story, hero JSDoc, `TextOnTheBand` text, changelog | rules 8–12; texts/`*`/checked border/box ring = band ink; field hosts light palette | page palette: 1.00–1.08 (light theme), 1.00–4.22 (dark) |
| N-2 | nit | `lc-disclosure__body` | long German words hyphenate as in the heading (`hyphens: auto` with `lang`) | `long-german-words` 360: „Haushaltsbuchkategorienverwaltungseinstell“ / „ungen“ breaks without a hyphen (`break-word` only, as designed and as `lc-accordion`) |

No must-fix in the round-2 build. Nothing outside this request found this round.

**Verdict:** round-2 build approved; O2a goes to the web-developer (owner fold-in), N-2 optional.

## Round 3 — 2026-12-08, commit 45f1d0f (libs/tools = `daf034d`), Storybook of the build (17:36, not stale)

Shots: developer `tmp/story-shots/082/r3/{new,new-full,cmp-*}` (axe 0 in 4; `cmp-o2a` 64/64, `cmp-o2g` 64/64, `cmp-surf` 6/6 identical; disclosure 40/42 vs `r2/new`, the 2 = `long-german-words` 360 L/D). Own runs `tmp/story-shots/082/r3d-{o6a,o6b,o6c,cnt,cnt2}.log`. Opened 4 shots.

| Item | Result | Evidence |
|---|---|---|
| O2a texts, `*` | pass | `m-o2a.log` 360/1280 L/D: labels, legends, help, error, counter, `*` (incl. checkbox `::after`) 6.21 aurora / 12.03 pastel = §3 O2a (≥ 4.58 / ≥ 10.57) |
| O2a fields, boxes | pass | textarea fill `#fff` 6.21, select 5.94 on aurora; border 3.96 on pastel; unchecked box fill 6.21 / border 3.96; check fill `#1a6a79` |
| O2a checked, error | pass | checked border ink 6.21 / 12.03, also checked + error (click); unchecked error box red on white (shot 360 L) |
| O2a rings | pass | band: ink, 2 px, offset 2 (6.21 / 12.03); card: `#208497` L / `#84c7d4` D (page); FC `m-o2a-fc.log`: band rings `Highlight` (rgba(5,0,73,.8) L / (0,230,255,.8) D), labels/boxes CanvasText |
| O2a reach | pass | card in `[hero-footer]`: label `#111827` L / `#f1f6f8` D, box page palette; `scrollWidth` = width at 360/1280 |
| O2a unchanged | pass | 16 field stories 64/64 vs `baseline-o2a`; O2 guards 64/64 + 6/6 |
| Story | pass | shots 360 L (full), 1280 D: both bands, DE strings, 2 columns from 1280, no overflow; axe 0 |
| Docs | pass | hero JSDoc and `TextOnTheBand` text no longer say other fields keep the page palette; JSDoc names the O2b controls; changelog draft has the O2a values |
| N-2 | pass | `long-german-words` 360: „Haushaltsbuchkatego-“ / „rienverwaltungseinstellungen“ hyphenated as the heading; 1024/1280 identical |

### Deviations in build.md (round 3)

| # | Decision |
|---|---|
| 4 rule 10 at (0,5,1) | **Accepted.** The component's error rule is (0,5,0) with `_ngcontent` and may come later; the element type lifts rule 10 above it while disabled + indeterminate (0,6,0) stays exempt. Measured ink on the checked error box. |
| 5 `placeholder="Thema wählen"` | **Accepted.** A German story shows only German strings; design.md §8 updated. |
| 6 observation | **Screenshot artefact, not a kit defect.** Computed 18 px and width 149.47 in every load (`r3d-o6a`, also at a 1400 px viewport `r3d-o6b`). A plain viewport capture at the content height (1280 × 1297, no resize, `r3d-o6c`) is pixel-identical (0 px) to `r2/new`; the 14-px capture differs from it only in the two link lines (5263 px, x 208–477). The small link appears only in `captureBeyondViewport` captures, which resize the frame for the capture. No extra finding for the owner. |

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| T-1 | nit (backlog, tools) | `story-shots.mjs --full` | stable full-page shots | `captureBeyondViewport` sometimes paints the hero inline link at 14 px (obs. 6); setting the viewport to the content height before the capture gives stable output |
| N-3 | nit (backlog, pre-existing) | `lc-textarea` footer (helper text + counter) | helper and counter on one line top | helper is an inline span in a block with the inherited strut: 4 px lower than the counter at 360, 8 px at 1280 in a hero (`r3d-cnt.log`: top 253.69 vs 249.69, 303.78 vs 295.78); no kit story shows both outside a hero |

No must-fix or should-fix. Nothing else outside this request found.

**Verdict:** round 3 approved; request 082 goes to the release-manager with T-1 and N-3 for the backlog.

## Round 4 — 2026-12-08, commit b19f83c (libs/tools = `360aa80`), Storybook of the build (21:16, not stale)

Scope: T-1, N-3 (owner 21:21), deviations 7–9, obs. 9 (owner 21:22). Developer shots `tmp/082/r4/{new,cmp,full1..5,m-*}`; own runs `tmp/story-shots/082/r4d-o9{,b,c,d,e}.log`. Opened 3 shots.

| Item | Result | Evidence |
|---|---|---|
| N-3 helper/error beside the counter | pass | `r4/m-after.log` + `r4d-o9e`: text top − counter top 0 in every field (page, hero 360/1280); footer top → text 1 px = `lc-input`; footer 18 (hero 19.19) |
| N-3 story `helper-and-counter-de` | pass | shots 360 L, 1280 D: 4 fields, DE only, the wrapped helper (2 × 18 px) keeps „0 / 500“ on its first line, error red beside the counter, no overflow; axe 0 (4 shots) |
| N-3 changed stories | pass | `r4/cmp` 88/96 identical; the 8 = `fields-on-the-band` (Δ 0, footers 19.19) and `focus-on-open` (shot 360 L: dialog field helper + „0 / 500“ on one line, dialog 6 px shorter) |
| T-1 `--full` | pass | `text-on-the-band` 360/1024/1280 L/D: full1…full5 byte-identical (`diff -rq`), and = `story-shots/082/r2/new` (6/6 `cmp`); viewport reset per shot (l. 259), same `mobile: false` emulation; header documents the change |

### Deviations in build.md (round 4)

| # | Decision |
|---|---|
| 7 story `HelperAndCounterDe` | **Accepted.** It is the review surface for N-3 and O9 outside a hero; design.md §8 needs no row of its own (named in §3 O9). |
| 8 text-top values | **Accepted.** My r3 numbers (4 / 8) compared an inline box with a block box; the Range text tops (2 / 6 in the hero, 5 on the page) are the right metric and are what the changelog uses. |
| 9 observation | **Fix in 3.59.0 (owner 21:22): design.md §3 O9.** `.lc-textarea-messages` always takes `--font-size-xs`; the r4 modifier class and its rule go. Prototype: footer top → text 6 → 1 (= `lc-input`), footer 24 → 18, host 159 → 153 (*With Helper Text*, *With Error*, 4th field of the DE story), 157 → 151 (*Feedback Form*). |

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| O9 | owner fold-in (design §3 O9) | `textarea.component.{html,scss}`, `textarea.footer-align.spec.ts`, changelog N-3 entry | message text 1 px below the footer top in every footer; no `--with-count` class | 6 px without a counter (footer 24, inherited 16/24 strut) |
| N-4 | nit (backlog, pre-existing) | `lc-textarea` field → footer gap | 4 px as `lc-input` (`--lc-density-gap-xs`) | 8 px (`.lc-textarea-wrapper` gap, shared with label → field); helper text 9 px below the field vs 5 in `lc-input` after O9 |

Pitfall found while prototyping: in this build, in-place CSSOM edits and inline `style` on `.lc-textarea-messages` left the computed font size at 16 px (negative result, `r4d-o9c/d`); toggling the existing class worked (`r4d-o9e`). A prototype needs a before/after value check.

No must-fix or should-fix. Nothing else outside the request found.

**Verdict:** T-1, N-3 and deviations 7/8 approved; O9 goes to the web-developer. Round 5 = the O9 row of design.md §9 only.

## Round 5 — 2026-12-09, commit 9869792 (libs/tools = `d38388c`), Storybook of the build (00:20, not stale)

Scope (owner 22:45, 00:14, 00:32): §9 O9, N-4, obs. 10, obs. 11 + deviation 12, obs. 13. Own runs `tmp/story-shots/082/r5d-{a,b,c}` (11 stories × 360/1280 L/D, measure + axe, `--compare` vs `tmp/082/r6/cmp{1,2,3}`), `baseline-o13` (84 avatar shots), `r5d-dot`. Opened 4 shots (r7 dark).

| Item | Result | Evidence |
|---|---|---|
| O9 message line | pass | `r5d-a/b`: every message text 1 px below the footer top (hero 2, accepted r4); footer 18 (DE wrapped 36, hero 19.19); `.lc-textarea-messages` 12 px with and without a counter; footer class `lc-textarea-footer` only |
| N-4 gaps | pass | field → footer 4 in every textarea (= `lc-input` 4); label → field 8; wrapper `row-gap: normal`; host −4 against r5: 149 (*With Helper Text*, *With Error*, *With Character Count*, DE fields 1/3/4, input stories), 147 (*Feedback Form* 3rd, *Filled States*), 173 (*Error Without Alert Role*, *Focus on Open*), hero 151.58; DE wrapped 167 |
| Built = developer's r6 shots | pass | 44/44 identical (`r5d-a` 16 + `r5d-c` 8 vs `r6/cmp1/cmp2`, `r5d-b` 20 vs `r6/cmp3`): the r7 story edits left these stories untouched |
| Obs. 10 *Feedback Form* dark | pass | axe 0 in 44/44 shots, *Feedback Form* 360/1280 dark included |
| Obs. 11 recolour | pass | no `#666`/`#555`/`#999`/text `#111` left in `*.stories.ts` (grep); added hex only in 082 description text; contrasts `r7/contrast.log` (secondary 7.56 / 12.17, tertiary 5.84 / 7.31, primary 17.74 / 17.29); `r7/final.json` 136/144 axe 0, the 8 = obs. 13; shots *Page Layout* 1280 D, *Card Layout* 360 D, *Two-Factor* 360 D, *In Table Context* 1280 D: text, sunken fills, primary-fill button, underlined link all read in dark |
| Obs. 13 avatar status | designed | `baseline-o13.log`: `aria-prohibited-attr` in *Online Status*, *Busy Status*, *Status Variants*, *Team List* (16/84), name „David Park“ without the status; design.md §3 O13 |

### Deviations in build.md (round 7)

| # | Decision |
|---|---|
| 12 beyond `#666` | **Accepted.** Same case (raw grey text that fails in one theme: `#555` 2.53 D, `#999` 2.85 L, `#111` 1.00 D); the fills, switch names (= the visible row text, label-in-name holds), decorative icon and `--color-link` + underline are what makes those stories pass axe; existing tokens and inputs only. Leaving the raw borders is right for this round (no text, axe 0), see N-5. |

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| O13 | owner fold-in (design §3 O13) | `avatar.component.{html,ts}`, spec, stories, changelog | status announced: name „<name>, <word>“, dot `aria-hidden`, `statusLabels` input, raster unchanged | dot `<span aria-label="online status">` without a role inside `role="img"`: never announced, axe `aria-prohibited-attr` |
| X-1 | should-fix (pre-existing, WCAG 1.4.1 + 1.4.11; **not** in this task, outside the owner's "visuals unchanged") | `.lc-avatar__status` colours / shape | the dot holds 3:1 against an adjacent colour and the status is not told by hue alone | light: online `#8ea475` 2.72 vs the white ring and 2.47 vs the default disc; away `#e1a040` 2.25 / 2.05 (`r5d-dot.log`, Node); dark ≥ 6.34 vs the ring. Online/away/busy/offline differ only by hue. Fix needs a design (darker light-theme inks + a shape per status, e.g. hollow offline, bar busy) and changes the look of every status avatar |
| N-5 | nit (stories, pre-existing) | 58 raw grey borders (`#eee`, `#ddd`, `#ccc` …) in stories | `var(--color-border)` | in dark they draw near-white 1 px lines (*Card Layout*, *In Table Context* 1280 D); decoration, axe 0 |

No must-fix. O9, N-4 and observations 10–12 approved.

**Verdict:** round 5 approves O9, N-4, obs. 10, obs. 11 and deviation 12. O13 goes to the web-developer (design.md §3 O13). Round 6 checks only the §9 O13 row. X-1 and N-5 are named for the owner (fold in or queue / backlog).

## Round 6 — 2026-12-09, commit c669b7c (libs/tools = `a05ffb6`, `git diff --quiet` holds), Storybook of the build (06:43, not stale)

Scope (owner 01:06 + deviation 16): build rounds 8–9, §9 O13, X-1 pins / stories / changed-unchanged, N-5, deviations 14–16. Own runs `tmp/story-shots/082/rv6/{o13,x1,fc,n5}` (logs `rv6-*.log`): 84 + 48 + 2 + 12 shots, axe 0 in all 146. Opened 9 shots. Gates not repeated (build.md r8/r9 on this tree).

| Item | Result | Evidence |
|---|---|---|
| O13 names | pass | `rv6/o13` vs `baseline-o13`: **68/84 identical**, the 16 = *Online Status*, *Busy Status*, *Status Variants*, *Team List*. Name lines vs baseline: only those 4 stories differ; status avatars `img` / „<name>, <word>“, dot `null/true`; axe 0 in 84 (was `aria-prohibited-attr` ×16) |
| O13 DE | pass | *Status Labels (DE)*: „Lena Brandt, online“, „Jonas Weber, abwesend“, „Aylin Demir, beschäftigt“, „Tom Ek, offline“; shot 360 L |
| O13 API | pass | `statusLabels: Partial<AvatarStatusLabels>`, `@default {}`, merge = `lc-state-strip` pattern; `AvatarStatusLabels`, `DEFAULT_AVATAR_STATUS_LABELS` exported (`export *`); `ariaLabel()` unchanged; argTypes `status` / `statusLabels` with description + default |
| X-1 geometry | pass | `rv6/x1` 8 stories × 360/1024/1280 L/D: widths xs–xl 8/10/12/14/18, offsets 0/0, box `overflow: visible`, borders 1/1 (sm 1.5 → 1 at 1×, dev. 15)/2/2/2; no dot clipped by an ancestor scroller, none covered (`elementFromPoint`), tables at 360 included |
| X-1 inks | pass | L `rgb(95,113,80)` / `(133,90,34)` / `(157,14,14)` / `(92,102,114)`, D `(169,187,147)` / `(225,160,64)` / `(247,161,161)` / `(147,164,173)` = §9; ring = surface (L white, D `rgb(16,28,38)`). Ink vs ring L 5.29 / 6.02 / 8.39 / 5.83, D 8.40 / 7.65 / 8.68 / 6.70; vs the actual page/row behind, lowest 5.56 (offline on the dark table head `rgb(26,44,58)`), 5.58 L (row stripe `#f9fafb`) |
| X-1 shapes / FC | pass | shots *Status Sizes* 360 L, 1280 D: solid / crescent / bar / hollow at every size, square, member colour, image; `rv6/fc` 360 L/D forced colours: four distinct white shapes on black, axe 0 |
| X-1 changed | pass | `rv6/x1` vs `baseline-x1`: 36/36 differ (expected), 12 new shots have no reference; *With Badges and Avatars* 1280 L and *Enterprise Users* 360 D opened: only the dots changed |
| N-5 | pass | grep of the §3 hexes on border declarations in `*.stories.ts`: 0; left: 8 coloured demo borders + 2 `--lc-alert-border` hook demos (content). *Card Layout* 4 and *In Table Context* 8 borders compute `rgb(215,235,239)` L / `rgba(132,199,212,.14)` D at 360/1280; axe 0; shots 1280 D: faint dividers, no near-white lines |
| Dev. 16 | pass | *Enterprise Users* trend: L `rgb(95,113,80)` 5.29 / `rgb(107,9,9)` 12.58, D 8.40 / 8.68 on the surface; *Destructive Confirmation* opened: heading L 12.58, D 8.68; axe 0 in 4 + 4 |

### Deviations in build.md (rounds 8–9)

| # | Decision |
|---|---|
| 14 | **Accepted.** My §8 row was incomplete: a consumer `--lc-avatar-bg` needs its own `--lc-avatar-color`, as `color="member-3"` pairs `--color-on-member` (white). The story is right as built. |
| 15 | **Accepted.** The offline ink lives in the gradient (`background-color` transparent by design, §3 X-1 row 7); Chromium snaps a 1.5 px border to 1 device px at 1× (8 px interior, the shape still reads; shot 360 L). |
| 16 | **Accepted.** Same case as obs. 11 (raw status hue on text failing in dark); `--color-text-success` / `--color-text-error` are the right tokens; the modal heading is the same pattern. |

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| N-6 | nit (backlog) | `avatar.component.ts` `accessibleName`, same in `lc-state-strip` `words` | an explicit `undefined` or `''` in `statusLabels` falls back to the English word | spread merge: `{ away: undefined }` gives „Jonas Weber, undefined“, `''` gives „Jonas Weber, “ (type `Partial<…>` allows `undefined`); fix with `?? DEFAULT[status]` / a non-empty check in both components |

No must-fix, no should-fix.

**Verdict:** round 6 approves O13, X-1, N-5 and deviations 14–16. Request 082 is approved for 3.59.0; N-6 goes to the backlog.

## Round 7 — 2026-12-09, commit 6fb20a3 (libs/tools = `aa50ae5`, `git diff --quiet` holds), code + specs only

| Item | Result | Evidence |
|---|---|---|
| N-6 (owner fold-in) | pass, resolved | `avatar.component.ts` `accessibleName` and `state-strip.component.ts` `words` take a given word only if `typeof === 'string'` and `trim() !== ''`, else the English default; `STATES` covers all four states; a valid word is used as given (no trim, as before). Diff c669b7c..6fb20a3 = 2 `.ts` + 2 specs, no template or SCSS: markup and valid labels unchanged, no browser check needed. Specs: avatar `undefined` / `''` / `'   '` → „John Doe, away“ beside a used „beschäftigt“; strip mixed labels → „1 succeeded, 1 with warnings, 1 failed, 1 ausstehend“; existing German/partial tests unchanged. JSDoc of `statusLabels` / `stateLabels` states the fallback. Gates r10 (build.md): test 8282 passed, lint 0 errors, build ok |

No open findings. **Verdict:** 082 approved for 3.59.0 on 6fb20a3.
