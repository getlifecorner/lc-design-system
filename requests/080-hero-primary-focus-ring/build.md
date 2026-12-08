# Build 080: focus ring of a primary button on an lc-hero band

- **Branch:** `fix/3.58.1-hero-primary-focus-ring`
- **Commit:** see `git log -1` on the branch, `fix(button): request 080 — focus ring of a primary button on an lc-hero band`

## Files changed

| File | Change |
|---|---|
| `libs/angular-ui-kit/src/lib/button/button.component.scss` | The 3 rules of design §2, verbatim, after the inverse-ghost loading rule and before the 3.17 forced-colours block, with a comment (values, scope, weight) |
| `libs/angular-ui-kit/src/lib/button/button.hero-ring.spec.ts` | New, 15 tests: rules, defaults, loading, forced colours, contrast per band |
| `libs/angular-ui-kit/src/lib/hero/hero.stories.ts` | Story `PrimaryActionFocus` (design §8), after `CurvedEdgeColors` |

No `.ts`/`.html` of a component, no token, no public API (AC-8, AC-10).

## Acceptance criteria

| AC | Covered by |
|---|---|
| AC-1 | Measure (`tmp/080/measure/m.mjs`, `tmp/080/shots-m.log`), 360/1280 L/D, all 6 CTAs `:focus-visible`: outline `rgb(255,255,255)` 2px / offset 2px, shadow `rgb(255,255,255) 0 0 0 3px`, opacity 1; sm 35.5 / md 42 / lg 48.5 tall; white gap vs fill 6.21. Band side: spec (white over the whole aurora ≥ 6.21, grid line 5.20) |
| AC-2 | Spec `contrast`: white on the 9 dark bands floored 4.60 / 4.61 / 7.55 / 4.69 / 6.17 / 4.63 / 4.62 / **4.58** / 8.86; neutral-800 on the pastels min **10.57**, pastel aurora 10.78; gap on fill 6.21 / 9.13 / 13.17; two tones 14.67; negative control (primary-500 < 3) |
| AC-3 | Spec `loading`: rule = `opacity: 1`, weights (0,4,1) / (0,5,1) > (0,3,0). Measure: hero 2 loading CTA opacity 1, white outline, 3px white shadow (shot `build-m/…`, focus left on it) |
| AC-4 | Spec `defaults`: `.btn:focus-visible`, `.btn.btn-loading:focus-visible`, `.btn-primary` text pinned; every rule naming `lc-hero`/`hero-media` ends in `:focus-visible`; DOM: classes unchanged, only band buttons match the scope (not outside, not in `[hero-media]`). Compare: 328 / 328 baseline shots identical |
| AC-5 | Spec `forced colours`: `outline-color: Highlight; box-shadow: none`. `--forced-colors` measure 360 L/D: Highlight (`rgba(5,0,73,.8)` / `rgba(0,230,255,.8)`, as the designer's prototype), shadow none, all 6 incl. loading |
| AC-6 | Measure: ring box inside `.hero` for all CTAs; hero 1 ring bottom 4 px above the arc's top at 360 and 1280 |
| AC-7 | Measure 360: hero 1 DE CTA 320 × 71 (2 lines), outline 2px / 2px; shot `build/…--360-light.png` ring intact around both lines |
| AC-8 | Pure CSS from `lc-hero` + classes; diff touches no component `.ts`/`.html` |
| AC-9 | Story `layout-hero--primary-action-focus`; `npm run test:tools` 23/23 |
| AC-10 | Diff = exactly the 3 rules of §2 (spec `the rules` asserts the three selectors and declarations) |
| AC-11 | Changelog draft below (the release manager writes `CHANGELOG.md`) |

## Gates

All gates ran on commit `2fdddcdcadd66817b2c2d0752e3ab09db2f31907` (the commit before the amend that added these results; later agents skip a gate while `git diff --quiet 2fdddcd -- libs tools` holds). Node v24.21.0.

| Gate | Result |
|---|---|
| `npx nx run angular-ui-kit:test` | 432 suites, 8121 passed, 8 skipped (baseline 431 / 8106 + the new suite's 15). `--maxWorkers=4`: the known worker SIGSEGV hit `description-list.badge-space.spec`; alone 19 / 19 passed, counted in |
| `npx nx run angular-ui-kit:lint` | 0 errors; button + hero scoped: 0 warnings |
| `npx nx run angular-ui-kit:build` | green, 130 `Built` lines |
| `npm run test:tools` | 23 / 23 (tools unchanged; AC-9 manifest) |
| `npx nx run angular-ui-kit:build-storybook` | green, no `Failed to build the preview` |
| Story screenshots | New: `tmp/story-shots/080/build` (360/1280 L/D, axe 0 violations), `build-m` (measure, focus on the loading CTA), `build-fc` (forced colours 360). Compare with `tmp/story-shots/080/baseline` (82 stories × 360/1280 × L/D, `cmp-a`/`-b`/`-c`): **328 / 328 identical**, 0 different, 0 missing |
| `node tools/compat/check-angular-majors.mjs --only=22` | PASS (Angular 22.3.2, prerendered HTML all ok, `EXPECT_IN_HTML` unchanged); log `tmp/080/compat.log` |

## Deviations from the design

None in code. Numbers: specs assert floored values, design §5 quotes rounded ones (aurora grid line 5.20 vs 5.21, active fill 13.17 vs 13.18, two tones 14.67 vs 14.68, neutral 7.55 vs 7.56, accent-violet 8.86 vs 8.87); all minimums unchanged. Story titles of heroes 2 and 3 („Monatsstand Oktober 2026“, „In zwei Minuten startklar“, `headingLevel` 2) were not given in §8.

## Changelog draft

```markdown
## [3.58.1] - 2026-12-0X

A visible focus ring for a primary button on an `lc-hero` band. Gap ID: life-os kit-gap-hero-focus-ring (website one-pager, UX review P1). No API breaks.

### Fixed

- **Focus ring of a primary button on an `lc-hero` band** (life-os kit-gap-hero-focus-ring, one-pager hero `/de/`, `/en/`; WCAG 2.4.7 / 1.4.11): a focused `variant="primary"` `lc-button` or `a[lcButton]` inside `lc-hero` showed the teal primary-500 ring, 1.05–2.03:1 against the bands (aurora 1.42; life-os measured 1.8 / 2.3 / 2.9) and 1.42:1 against the fill. The ring now takes the band's ink (white; `neutral-800` on `variant="light"`) over a white 2 px gap next to the pill, at the same 2 + 2 px geometry: white at least 4.58:1 on every dark band (aurora 6.21, 5.20 on a grid line), `neutral-800` at least 10.57 on the pastels, the gap 6.21:1 on the fill (9.13 hover, 13.17 active), the same in light and dark. A focused loading primary button in a hero is opaque, as `inverse`. Forced colours: `Highlight`. Pure CSS, right in prerendered HTML. The 4 px ring stays inside the band and 4 px above a curved edge; a 2-line German label keeps it. life-os can drop the `variant="inverse"` fallback on the hero CTA.

### Compatibility

- No API change: no input, hook or class; styles only, and only while a primary button inside `lc-hero` has `:focus-visible`. At rest, and everywhere outside a hero, nothing changes (82 button, button-link and hero stories compared with 3.58.0 at 360 / 1280 px, light and dark: 328 of 328 screenshots identical).
- Known limits: a primary button on a light surface (a white card) in the hero's body or footer gets the white ring, invisible on white (L-1); a primary button directly on the band inside `[hero-media]` keeps the default ring, since the light cards there need it (L-2); other non-inverse variants on a band (secondary, outline, ghost, danger, warning, info, link) keep the primary-500 ring (1.05–2.03:1): use `inverse`, `inverse-outline` or `inverse-ghost` there (L-3).
```
