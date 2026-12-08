# Review 080: focus ring of a primary button on an lc-hero band

## Round 1 — 2026-12-08, commit 405cf24 (gates on 2fdddcd, `git diff --quiet 2fdddcd -- libs tools` holds)

Screenshots: developer `tmp/story-shots/080/build` (hero 1 CTA focused), `build-m` (loading CTA focused), `build-fc` (forced colours 360); review `tmp/story-shots/080/r1` (light-variant CTA focused, 360/1280 L/D, `r1.log`), `r1-1024` (1024 light, `r1-1024.log`). Opened 6 shots: build 360 L, build 1280 D, build-m 360 D, r1 360 D, build-fc 360 L.

| AC | Result | Evidence |
|---|---|---|
| AC-1 | pass | `tmp/080/shots-m.log`, 360/1280 L/D, all 6 CTAs (sm 35.5, md 42, lg 48.5, 2-line lg 71): `:focus-visible`, outline `rgb(255,255,255)` 2px/2px, shadow `rgb(255,255,255) 0 0 0 3px`, gap vs fill 6.21. Band side: the spec bounds every aurora stop channel-wise (white 6.21, grid line 5.20) and the 9 dark bands (min 4.58). Shots: one solid 4 px white ring, no seam, on aurora (build 360 L, 1280 D) and primary (build-m 360 D) |
| AC-2 | pass | `button.hero-ring.spec.ts` `contrast`: stops parsed from the compiled hero CSS (not hard-coded), white ≥ 4.58 on dark bands, neutral-800 ≥ 10.57 on pastels, pastel aurora 10.78; bands are hex literals, theme-independent (`hero.component.scss` l. 97, 251) |
| AC-3 | pass | build-m 360 D: focused „Wird gespeichert“ opaque (opacity 1) with the white ring; spec weights (0,5,1) > (0,3,0) |
| AC-4 | pass | `tmp/080/cmp-a/-b/-c.log`: 144 + 80 + 104 = 328 identical, 0 different, 0 missing vs `baseline`; spec pins `.btn:focus-visible`, `.btn.btn-loading:focus-visible`, `.btn-primary` |
| AC-5 | pass | build-fc 360 L/D: outline Highlight (`rgba(5,0,73,.8)` / `rgba(0,230,255,.8)`), shadow none, all 6 incl. loading; shot shows the Highlight ring around the GrayText loading pill |
| AC-6 | pass | hero 1 ring inside `.hero`, 4 px above the arc top at 360, 1024 (`r1-1024.log`: box 64,303 390×48.5, clear 4) and 1280; no clipping in the shots |
| AC-7 | pass | 360: DE CTA 320 × 71 (2 lines), ring follows the pill around both lines (build 360 L) |
| AC-8 | pass | diff `main..405cf24 -- libs tools`: only `button.component.scss` (+25), the new spec, `hero.stories.ts`; pure CSS from `lc-hero` + classes; compat 22 PASS (`tmp/080/compat.log`) |
| AC-9 | pass | story `layout-hero--primary-action-focus` with description; `npm run test:tools` 23/23; axe 0 violations in 4 shots (`tmp/080/shots-new.log`) |
| AC-10 | pass | the 3 rules are design §2 verbatim (selectors, declarations, position before the 3.17 FC block); no input, hook or class |
| AC-11 | pass (draft) | `build.md` changelog draft names kit-gap-hero-focus-ring, `/de/` `/en/`, before 1.05–2.03 (aurora 1.42; life-os 1.8/2.3/2.9) → after ≥ 4.58 / 6.21, drop of `variant="inverse"`, limits L-1…L-3 |

Light variant (r1, 360/1280 L/D): outline `rgb(31,41,55)` (neutral-800) over the white gap, a clear two-tone ring on the pastel aurora (shot r1 360 D).

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| 1 | should-fix (queue) | `lc-button`/`a[lcButton]` secondary, outline, ghost, danger, warning, info, link on any dark `lc-hero` band (design §4 L-3, pre-existing) | focus ring ≥ 3:1 vs band (WCAG 1.4.11) | primary-500 ring 1.05:1 (primary, accent-purple) … 2.03 (accent-violet); only documented ("use `inverse*`") |
| 2 | should-fix (queue) | primary button directly on the band inside `[hero-media]` (L-2, pre-existing) | ≥ 3:1 vs band | 3.58 ring kept, 1.05–2.03:1 |
| 3 | should-fix (queue) | primary button on a light surface (white card) in the hero body or footer (L-1, new with this fix; no kit story or life-os page has it) | ring visible on the card, ≥ 3:1 | white outline and gap on white, 1:1 |
| 4 | nit (backlog) | design §5 vs spec/story/changelog | one rounding rule | design quotes rounded values (5.21, 13.18, 14.68, 7.56, 8.87), the build floors (5.20, 13.17, 14.67, 7.55, 8.86); minimums equal. Release: keep the floored ones |

Findings 1–3 share one root: the band ring is chosen per variant, not per surface. A follow-up could give every non-inverse variant on a band the band ring and let a light surface inside the hero reset it (for example a kit-internal `--_lc-hero-ink` reset on surfaces), which also closes L-1/L-2 without the `[hero-media]` carve-out. None blocks the life-os CTA (`a[lcButton] variant="primary"` in the default slot).

**Verdict:** approved
