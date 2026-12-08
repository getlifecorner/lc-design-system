# Review 077: short button labels, a phone end slot, an on-band text link and the header row at 1024 px

## Round 1 — 2026-12-08, commit 18d7b79 (libs/tools = 3dc673a)

Storybook build 04:12:29 (no `libs/angular-ui-kit/src` file newer). Developer shots and logs: `tmp/story-shots/077/{build,widths,text200,forced}`, `tmp/077/*.log`. Mine: `tmp/story-shots/077/r1-state` (rest/hover/active/focus of every `inverse-ghost` and header end button, hover and active by `:hover`/`:active` rule cloning), `r1-fc` (forced colours), `r1-200` and `r1-hero200` (200 % text), `r1-changed` (the 4 expected-change header stories), `r1-reset`; readers `r1-read*.mjs`, pixel tools `076/r3-pxdiff.mjs`, `077/r1-px.mjs`. 12 shots opened.

| AC | Result | Evidence |
|---|---|---|
| AC-1 | pass | `widths.log`: 767 px "Warteliste"/"EN" visible, 768 px "Auf die Warteliste"/"English"; `.btn__label` 1 × 1 below 768 (r1-state) |
| AC-2 | pass | compat 22 row *short label* (both texts, `aria-hidden`, 767.98 query in page CSS) |
| AC-3 | pass | axe 0 violations in 36 shots (8 stories × 360/1280 × L/D + reruns), label-in-name included; `aria-label` "Open this page in English, EN" (Dev-1) |
| AC-4 | pass | `short-label.spec` element tree; button + button-link + hero 288/288 hash-identical |
| AC-5, AC-6 | pass | *Short Label* L/D: four pairs, icon gap kept, loading "Senden", `iconOnly` has no short span (45.59²), fullWidth 320; FC: short text in system colours, ring Highlight; 200 % at 320/360: `sw` = `vw`, nothing outside the viewport (r1-200) |
| AC-7, AC-8 | pass | 360 comfortable: logo 24–140.39 y 16, "EN" 177.58 47.34 × 44, "Warteliste" 232.92 103.08 × 44, y 6, nav y 56; cosy/compact and EN as design §3 (spare 21.19 / 37.19 / 45.19) |
| AC-9, AC-26 | pass | header 768/1024/1280: every difference is noise, see *Compare* |
| AC-10 | pass | 479 rule (gap 8, 44 px), 480 none (gap 24, lg 48.5, 18 px); app-shell 360 identical (48/50 + 2 noise) |
| AC-11 | pass | 320 comfortable/cosy: end group row 2 (y 56), compact one row; 200 %: end group rows 2–3, nav wraps, `sw` = `vw` (shot r1-200 360) |
| AC-12 | pass | focus-visible on both end buttons: `inverse-ghost` white 2 px + #111827 2 px band, CTA ring #84c7d4 6.96 on #0d353d; FC `rgba(5,0,73,.8)` L / `rgba(0,230,255,.8)` D |
| AC-13, AC-14, AC-30 | pass | `phone-end-slot.spec` order and names; `header.lazy-menu.spec.ts` untouched (not in the diff) |
| AC-15, AC-23, AC-29 | pass | JSDoc `shortLabel` `@default ''`, both `variant` JSDocs, header class bullets; argTypes with description + `table.defaultValue`; lib README rows (root README "New in" line is the release's); changelog draft (N-2) |
| AC-16 | pass (22) | `test:tools` 22/22, compat **Angular 22** 160 checks; Angular 21 still to run in the release gates (`compat.log` has 22 only) |
| AC-17, AC-18 | pass | `lc-button` and `a[lcButton]`, hero and `theme="dark"` header: text and arrow `rgb(255,255,255)`, bg and 1 px border transparent; lg 48.5 (hero) / 44 (header phone) at 360 and 1280 |
| AC-19 | pass | r1-state, white over each band's stops (float compositing, floored): rest min 4.58 (purple), hover 6.40–6.43, active 7.62–7.66 on the 9 bands, aurora 6.21/8.17/9.39; header #0d353d 13.17/14.31/14.89; same in L and D; hover/active add underline (1 px / 1.125 px, offset .15em) |
| AC-20 | pass | ring white vs ground ≥ 4.58, vs its #111827 band 17.74; FC Highlight |
| AC-21 | pass | *On a Dark Band* 360 D / 1280 L opened: header and hero cases, DE and EN; nav links #c4d2d9 8.51 on #0d353d |
| AC-22 | pass | 288/288 identical; loading 50 % (focused: opacity 1, white ring), disabled not focusable |
| AC-24, AC-25 | pass | 1024: A 105.5 (wraps), B DE / C EN 57, centres 201.5 = 201.5 = 201.5, `sw` = `cw`; links B 61.89/125.14/68.28/81.09/48.63 × 44 |
| AC-27, AC-28 | pass | compat row *inverse-ghost and header rules*; nav compare identical; 200 % nav wraps |

**Deviations (build.md):** Dev-1 accepted and design.md §2/§7 corrected with a change note (my error: axe 4.14 strips parentheticals, `axe.js` l. 30809). Dev-2 accepted (the one `nowrap` sits on the 1 × 1 clipped label). Dev-3 accepted (same resolved value). Dev-4 accepted (floored 8-bit pins, all ≥ 4.5 / 3; see N-1 for the comment).

**Compare (asked: is the hash-only rest noise?):** yes. Expected and confirmed: *Public Site*, *Public Site Phone*, *Theme Scope*, *Signed Out Large Text* at 360 L/D (end buttons 44 px, gap 8; *Theme Scope* opened next to its baseline: same wrap, md 42 → 44, padding 16 → 12). The rest, by pixel diff against the baseline: *Above Sidenav* 768 D (differs in all 3 runs) is 0 px in r2 (bytes only) and 9 px Δ ≤ 29 on the sidenav pill corners in run 1 (known flake); *Above Sidenav* 360 L/D, *Logo Sizes* 768 L 0 px or identical in another run; *Logo Sizes* 1024 D 68 px Δ ≤ 2; *Context Below/Badge*, *Focus Context* 1024 D 116 px Δ ≤ 7 in run 1, identical in r2; app-shell *Wide Page* 360 D 1 px Δ 5 (known flake 064 r1), *Today Large Text* identical on rerun. The developer's `text200/…on-a-dark-band--360-light.png` (hero unpainted after the font reset) is a raster artefact: the same sequence in `r1-reset` paints the band (pixels equal the build shot) with the hero's styles intact.

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| S-1 | should-fix | *Inverse Ghost* (button, button-link), *Text Link on Every Band*; 200 % text at 320 and 360, L | The new stories model a reflow-safe action row, as *On a Dark Band* does: `--lc-btn-overflow-wrap: anywhere` on the row (its buttons wrap inside "funktioniert's": 280 × 185, nothing clipped); one sentence in the *Inverse Ghost* story text | "So funktioniert's →" ends at x 424, `inverse` "Auf die Warteliste" at 335, disabled "Nicht verfügbar" at 329, `.hero` (overflow hidden) ends at 328: label and arrow cut (WCAG 1.4.4/1.4.10; shot r1-200 360) |
| E-1 | should-fix (extra, pre-existing) | `lc-hero` | The hero's buttons stay inside it at 200 % text on a phone without a consumer hook, as in `lc-footer`, `lc-alert`, `lc-next-step-card` (`--lc-btn-overflow-wrap: anywhere` on the hero, after a hash compare of the hero stories at 100 %) | *Focus Title* (`inverse-outline` "Herkunft" to 350) and *Stage Actions* (`inverse` "Freigeben" 333, "Herkunft" 350) clip at 360 / 200 % too (`r1-hero200.log`, 3 of 26 hero stories). Owner decision whether it ships in 3.56 |
| N-1 | nit | `button.component.scss` `.btn-inverse-ghost` comment | "7.62 active … #111827 3.77 or more", as the spec pins and the changelog | "7.64 active … 3.78 or more" (primary measures 7.62–7.63 active, ring band 3.77 floored) |
| N-2 | nit | changelog draft, *Compatibility* | Name every size the phone rule changes: md 42 → 44 px (padding 16 → 12), sm 35.5 → 44 px (14 → 16 px), lg 48.5 → 44 px (18 → 16 px); row gaps 24/16 → 8 px for any `[slot='end']` content (also link or icon-only items) | only "lg was 48.5 px, 18 px" |

**Verdict:** approved (no must-fix). S-1 and E-1 are open should-fix items; N-1, N-2 for the release.

**Owner decision (2026-12-08, log.md):** S-1 and E-1 ship in 3.56.0. Specified in design.md §10 (prototype: 65/65 shots unchanged at 100 %, 0 of 166 hero buttons cut at 200 % instead of 116); N-1, N-2 and compat on Angular 21 go into the same build task. Round 2 checks §10's table.

## Round 2 — 2026-12-08, commit def9851 (design.md §10)

Storybook build 08:35 (no `src` file newer). Mine: `tmp/story-shots/077/{r2rev-a,r2rev-200,r2rev-nowrap,r2rev-nowrap2..4}`, logs `tmp/077/r2rev/`. 1 shot opened (*Curved Edge* 320 at 200 %); the rest by measurement.

| Check (§10) | Result | Evidence |
|---|---|---|
| E-1 rule | pass | `hero.component.scss`: `--lc-btn-overflow-wrap: anywhere` on `.hero__body` (l. 569) and `:host ::ng-deep [hero-footer]` (l. 655), comment with 3.56/077 E-1/WCAG, none on `.hero__media`, no `hyphens`; computed `overflow-wrap` of every `.btn` = `anywhere` in body (11 stories) and footer (*Curved Edge*), none in media |
| E-1, 100 % | pass | 6 stories (the 5 named + *Curved Edge*) × 320/360/768/1024/1280 L vs `r2-a`: **30/30 identical** (`cmp-r2a.log`); dev 65/65 + 288/288 vs baseline (`r2/cmp-*.log`, *Focus Title* 1280 D identical alone) |
| E-1, 200 % | pass | 13 stories × 320/360 L: `scrollWidth` = width 26/26, **0 of 166** buttons cut (`clip200.log`; prototype 116) |
| E-1 opt-out | pass | `break-word` on the row restores the pre-3.56 widths (`nowrap*.log`, second column) |
| E-1 JSDoc | pass | hero class bullet = §10 wording; both button JSDocs "… and the `lc-hero` body and footer slot (3.56)" |
| Specs | pass | `overflow-wrap.spec`: five setters with stated reason, new scope case (body, footer, not media, 2 declarations, no `hyphens`), JSDoc pins; Pin-1 accepted. Jest full 7985 + `verification-code-input` 35/35 alone (known worker SIGSEGV, `test.log`/`test-vci.log`) |
| S-1 | pass | sentence in both *Inverse Ghost* texts (`button.stories.ts` l. 421, `button-link.stories.ts` l. 259); 0 cut in them and *Text Link on Every Band* at 320/360 / 200 %; *On a Dark Band* keeps its row hook (identical) |
| Changelog | pass | *Fixed* entry = §10 wording (build.md draft); see S-2 |
| N-1 | pass | `button.component.scss` l. 278–279: "6.41 on hover, 7.62 active … #111827 3.77 or more" |
| N-2 | pass | *Compatibility*: md 42 → 44 (16 → 12), sm 35.5 → 44 (14 → 16 px), lg 48.5 → 44 (18 → 16 px), gaps 24 / 16 → 8 for any `[slot='end']` content |
| Compat | pass | Angular 21.0.9, 21.2.27, 22.0.8 (159), 22.3.2 (160), `compat.log` |

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| S-2 | should-fix (design error, mine) | `lc-hero` JSDoc bullet, its `overflow-wrap.spec` pin, changelog *Fixed* | The docs say what the rule does at 100 % in a row that doesn't wrap (design.md §10 change note r2, wording there) | Docs and §10 claim no change at 100 %. Measured: in a `display: flex` row without `flex-wrap` (also `lc-stack`'s default) that is too narrow for its labels, a one-word button now shrinks with its neighbours: 360 px "Warteliste" 135 × 49 → 93 × 94 (breaks inside the word) beside "Mehr über das Projekt erfahren" 141 × 116 → 183 × 94 (`nowrap4.log`); kit stories forced to `nowrap` ran past the band before (4 of 4, `nowrap2.log`) and fit after. Not a WCAG failure; no CSS-only scope without containment, so docs only |

**Verdict:** approved (no must-fix). E-1, S-1, N-1, N-2 and compat 21/22 done as specified. S-2 open (docs only: JSDoc sentence + spec pin + changelog sentence); the owner decides whether it ships in 3.56.0.
