# Build 077: short button labels, a phone end slot, an on-band text link and the header row at 1024 px

- **Branch:** `feat/3.56-button-short-label`
- **Commit:** see *Gates* (one commit, amended after review rounds)

## Files changed

| File | Change |
|---|---|
| `button/button.component.{ts,html}`, `button-link.component.ts` | `shortLabel` input; label in `span.btn__label` + `span.btn__label-short[aria-hidden]` via `ng-template` + `ngTemplateOutlet` (D-2); `'inverse-ghost'` in `ButtonVariant`; JSDoc (r2: hook list names `lc-hero`) |
| `button/button.component.scss` | `.btn-inverse-ghost` (states, focused-loading, forced colours); `.btn__label-short` + 767.98 swap; r2: comment 7.62 / 3.77 (N-1) |
| `header/header.component.{scss,ts}` | `--_lc-header-gap`; 479.98 phone end-slot rule (D-4, D-5); `--lc-header-nav-link-padding-x`; class JSDoc |
| `hero/hero.component.{scss,ts}` (r2, E-1) | `--lc-btn-overflow-wrap: anywhere` on `.hero__body` and `:host ::ng-deep [hero-footer]`, comments; class JSDoc bullet with the opt-out |
| `button/button.short-label.spec.ts` (13) · `button.inverse-ghost.spec.ts` (10) · `header/header.phone-end-slot.spec.ts` (8) | new |
| `button/button.styles.spec.ts`, `header/header.large-text.spec.ts`, r2: `button/button.overflow-wrap.spec.ts` (+2) | changed pins, see *Deviations* |
| `button/button.stories.ts`, `button-link.stories.ts`, `hero/hero.stories.ts`, `header/header.stories.ts` | 8 stories (design §8); r2: one sentence in both *Inverse Ghost* texts (S-1) |
| `libs/angular-ui-kit/README.md`; `tools/compat/template/src/app/probe-356.ts`, `home.{ts,html}`, `check-angular-majors.mjs` | rows; prerendered probe, 2 `EXPECT_IN_HTML` checks |

## Acceptance criteria

| AC / item | Covered by |
|---|---|
| 1–4, 13 | `short-label.spec` (markup, CSS, names at both widths, default element tree), axe; `phone-end-slot.spec` order and names |
| 5–11 | *Short Label* stories; `phone-end-slot.spec`; measures in r1 (`tmp/077/new-shots.log`, `widths.log`, `text200.log`) |
| 9, 22, 26 | `--compare` header 768–1280, button + hero (r1 and r2) |
| 12, 17–21, 24–25, 27–28 | `inverse-ghost.spec`; stories; *One Row at 1024 (DE)*; compat rows |
| 14, 30 | `header.lazy-menu.spec.ts` untouched, green |
| 15, 16, 23, 29 | JSDoc, argTypes, README, changelog draft; `test:tools`; compat 21 + 22 |
| E-1 | `overflow-wrap.spec`: five setters, hero body + footer have the hook, media and `hyphens` don't, JSDoc sentences; r2 shots below |
| S-1 | the 3 new stories at 200 %: 0 cut (covered by E-1); sentence in both *Inverse Ghost* texts |
| N-1, N-2 | scss comment; changelog *Compatibility* below |
| S-2 (r2 review, owner 08:56) | hero JSDoc bullet + the design §10 change-note sentence; its pin in `overflow-wrap.spec` (hero JSDoc test, stated reason S-2); *Fixed* sentence below. Also corrected (comments only, no CSS): the hero scss comment and a spec comment that said "at 100 % nothing changes" |

## Gates

Round 2 on the libs/tools tree of `071eea1aa020fedd9359da5ab9436c77c5daaca3`; S-2 (below) on the tree of `ce7011441593d7d86b76dfe3cba6b4fd58d23171` (`git diff --quiet ce70114 -- libs tools`; later amends add only `requests/077-…`). Node 24.21, logs in `tmp/077/r2/` (round 1, tree `3dc673a`: `tmp/077/`).

| Gate | Result | Log |
|---|---|---|
| Jest | 428 suites, 8020 passed, 8 skipped (+2: `overflow-wrap.spec` 8 → 10). Full run 427 suites / 7985: `verification-code-input` lost to the known worker SIGSEGV, 35/35 alone | `test.log`, `test-vci.log` |
| Lint | 0 errors (`--quiet`); `button/` and `hero/` 0 problems | `lint.log`, `lint-scoped.log` |
| Build | OK, 129 `Built @lifecorner` | `build.log` |
| `test:tools` | 22/22 | `test-tools.log` |
| `build-storybook` | OK | `build-sb.log` |
| Shots 100 % | 13 hero-hosting stories × 320/360/768/1024/1280 L vs `r2-a`: **65/65 identical**; button, link, hero (72) × 360/1280 L/D vs `baseline`: **288/288 identical** (287 in the run; hero *Focus Title* 1280 D differed while compat ran beside it, the known raster flake of 076, identical when re-shot alone) | `cmp-r2a.log`, `cmp-base.log`, `cmp-base-r.log` |
| Shots 200 % | 13 stories × 320/360 L, `r2-clip200.js` inline: **0 of 166 buttons cut** (prototype before: 116), `scrollWidth` = width in 26/26; *Focus Title* 1 → 0, *Stage Actions* 20/19 → 0, *Text Link on Every Band* 20/20 → 0, *Inverse Ghost* 4/3 and 4/4 → 0 | `clip200.log` |
| Compat | PASS on Angular 21.0.9, 21.2.27, 22.0.8 (159 prerender checks each) and 22.3.2 (160: the same list as r1 + the latest-only CSP build) | `compat.log` |

**S-2 (docs and comments only, on top of `071eea1`):** `overflow-wrap.spec` 10/10, `lib/hero/` 5 suites / 121, lint 0 errors (`button/`, `hero/` 0 problems); logs `test-ow-s2.log`, `test-hero-s2.log`, `lint-s2.log`, `lint-scoped-s2.log`. The diff to `071eea1` in `libs` is JSDoc, `//` comments (dropped by Sass) and one spec assertion: compiled CSS, templates, stories, the build and compat are unchanged, so they weren't rerun.

Shots: `tmp/story-shots/077/{r2-impl,r2-base,r2-impl200}`. Opened 1 (`r2-impl200/components-button--inverse-ghost--360-light.png`: "Warteli|ste", "funk|tioni|ert's" break inside the button, nothing cut). No new story this round.

## Deviations from the design

| # | What | Why |
|---|---|---|
| Dev-1…4 | r1, accepted in review r1 (`aria-label` with a comma; one `nowrap` on the clipped label; `var(--_lc-header-gap)` pins; floored contrast pins) | see review.md |
| Pin-1 (r2) | `overflow-wrap.spec`: "exactly four places" → five (`hero/hero.component.scss` added) and the JSDoc sentence pin names the hero | design §10 *Specs*: E-1 adds the hero as a setter; the old pins describe the 3.13.1 list |

No other deviation.

## Changelog draft

```markdown
## [3.56.0] - 2026-12-08

The life-os one-pager header on phones and on its dark band: short button labels, a header end slot that fits a 360 px row, a text-link button for dark bands and documented nav spacing for the German row at 1024 px; `lc-hero` keeps its buttons inside the band at 200 % text. Gap IDs: life-os G-OP17, G-OP19, G-OP22 (`website-one-pager.md` §7). No API breaks.

### Added

- **`shortLabel` on `lc-button` and `a[lcButton]`** (G-OP17): a shorter visible label below a 768 px viewport, e.g. "Warteliste" for "Auf die Warteliste", "EN" for "English". CSS only, so prerendered HTML is right before JavaScript. The accessible name stays the full label (or the `aria-label`) at every width: the short text is `aria-hidden`, and below 768 px the full label is visually hidden but read once. For an abbreviation set an `aria-label` that contains both, e.g. "Open this page in English, EN" (not in parentheses, which axe drops). Ignored with `iconOnly`.
- **`variant="inverse-ghost"`** (G-OP19, the hero's "So funktioniert's →" and the language link on the band): white text and icons without fill or border on the `lc-hero` bands and on a dark header; hover and active add a 24 % / 36 % `#111827` tint and an underline; the inverse two-tone focus ring. Text ≥ 4.58:1 at rest, 6.41 hover, 7.62 active on all nine bands (6.21 on aurora, 13.17 or more on dark headers); ring ≥ 4.58. Same box as `inverse` (lg 48.5 px), same in both themes; forced colours: system text, `Highlight` ring.
- **`lc-header` nav spacing hooks** (G-OP22): `--lc-header-nav-gap` (default `var(--spacing-1)`, 4 px, now documented) and `--lc-header-nav-link-padding-x` (default `var(--spacing-3)`, 12 px). With `var(--spacing-2)` the German row (logo xs, five links, "English" and "Auf die Warteliste" lg) needs 923.41 instead of 963.41 of 960 px at 1024 px (comfortable) and stays one 57 px row (EN 893.42). Links keep at least 44 × 44 px; below 1024 px the nav row's offset follows the padding.

### Changed

- **`lc-header` end slot on phones** (G-OP17): below a 480 px viewport a header with `[slot='end']` content uses 8 px gaps (instead of the density gap, 24 / 16 / 8) and turns `lc-button` and `a[lcButton]` in the slot into 44 px touch buttons (16 px label, padding 10 / 12, at least 44 × 44; not `link`, `iconOnly`, `inline` or the row shape). With short labels, logo xs, "EN" and "Warteliste" share one row at 360 px at every density: 21.19 px to spare at comfortable, 37.19 cosy, 45.19 compact (3.55: wrapped, 85.55 px too wide at comfortable with lg buttons). From 480 px nothing changes; at 320 px or 200 % text the end group still takes a second row (AS-31). Headers without end-slot content are unchanged.

### Fixed

- **`lc-hero`**: buttons in the body and in `[hero-footer]` break inside a long word at 200 % text on a phone instead of being cut at the band's edge (WCAG 1.4.4, 1.4.10; e.g. *Stage Actions* "Freigeben", "Herkunft"): the hero sets `--lc-btn-overflow-wrap: anywhere` there. 0 of 166 hero buttons cut at 320 and 360 px (was 116); at 100 % text 65 shots of 13 hero stories at 320–1280 px are unchanged. To opt out, set `--lc-btn-overflow-wrap: break-word` on the action row. At 100 % text this also acts in an action row that doesn't wrap (`display: flex` without `flex-wrap: wrap`, `lc-stack` without `wrap`) and is too narrow for its labels: a one-word button shrinks with its neighbours and can break inside the word (e.g. "Warteliste" beside "Mehr über das Projekt erfahren" at 360 px), where before such rows often ran past the band. Give action rows `flex-wrap: wrap`, or opt out as above.

### Compatibility

- No API breaks; `ButtonVariant` gains `inverse-ghost`. Without `shortLabel`, elements, classes and sizes render as before; Angular adds comment anchors only (inner `<button>` 3 → 6, `lc-button` host + 1, `a[lcButton]` + 4), so a test comparing `innerHTML` with comments sees them. Below 480 px, `lc-button` and `a[lcButton]` in a header's end slot are 44 px high with a 16 px label: `md` was 42 px (padding 16 → 12 px), `sm` 35.5 px (label 14 → 16 px), `lg` 48.5 px (label 18 → 16 px); the row gaps drop from 24 / 16 to 8 px for any `[slot='end']` content, also links or icon-only items. Hash-identical: 288 button, button-link and hero shots, 242 of 256 header shots (the rest: the four end-slot stories at 360 and unstable shots), app-shell. Tested: 8020 unit tests, Angular 21 and 22 compat (prerendered short labels and rules).
```
