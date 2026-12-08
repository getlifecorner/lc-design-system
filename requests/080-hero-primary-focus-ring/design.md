# Design 080: focus ring of a primary button on an lc-hero band

- **Status:** ready (values floored 2026-12-08, request 082 AC-20: every contrast value is floored to 2 decimals, as the specs, stories and changelog quote them; minimums unchanged)
- **Spec:** [spec.md](spec.md): AC-1 … AC-11

## 1. Approach

This extends `button.component.scss` with three rules, and touches nothing else (no TS, no hero change). It follows the hero's private band contract (`--_lc-hero-ink`, as the chip ring and `.hero__title:focus-visible` use it) and the inverse loading rule (`opacity: 1` while focused).

**Ring:** the outline is the band's ink, at the kit geometry (2 px at a 2 px offset). Under it, a **white 3 px `box-shadow`** fills the 2 px offset gap and runs 1 px under the outline, so no anti-aliasing seam shows between the two at fractional positions. In the 2 + 2 px prototype a dark hairline showed between them at 360 px (`tmp/story-shots/080/proto`); the 3 px version is seamless (`proto2`).

| Band | Ring, from the fill outwards | Reads as |
|---|---|---|
| dark bands (9 colours + aurora) | fill · white 0–2 px · white 2–4 px · band | one 4 px white ring |
| `variant="light"` (10 pastels) | fill · white 0–2 px · neutral-800 2–4 px · pastel | two-tone ring (C40, 14.67:1) |

**Why not the inverse two-tone ring** (`--_lc-hero-ring-gap`, a #111827 band next to the pill): the gap sits next to the teal fill, and #111827 vs the fill is **2.86** at rest, 1.94 on hover and 1.35 when active, all below 3:1 (AC-1 fails). The inverse can use it because its pill is white. The tone next to the fill has to be light: white vs the fill is 6.21 / 9.13 / 13.17.

**Scope:** `lc-hero` descendants, **except the `[hero-media]` subtree**. Media holds light cards with their own primary actions, and a white ring would vanish on a white card. Examples: life-os `lc-waitlist-cta look="band"` (a soft `lc-next-step-card` with a primary submit in the waitlist hero's media) and the hero stories' `mediaCardStyle` (#fff). The hero already scopes its band rules this way (`.hero__body` sets `--lc-btn-overflow-wrap`, "not on `.hero__media`, cards there keep their own action rules"). The life-os CTA sits in the default slot (`home.page.ts` l. 171–180), so it is covered.

## 2. Public API

No change: no input, output, slot, public hook or type. It is styles only. It reads the existing kit-internal `--_lc-hero-ink` (#fff on `.hero`, #1f2937 on `.hero--light`).

**Exact rules (AC-10)**, in `button.component.scss` after the inverse-ghost loading rule (l. 356) and before the 3.17 forced-colours block:

```scss
// 3.58.1 (request 080, kit-gap-hero-focus-ring): a primary button on an lc-hero band. …
lc-hero .btn.btn-primary:not([hero-media] *):focus-visible {
  outline-color: var(--_lc-hero-ink);
  box-shadow: 0 0 0 3px var(--color-neutral-white);
}

lc-hero .btn.btn-primary.btn-loading:not([hero-media] *):focus-visible {
  opacity: 1;
}

@media (forced-colors: active) {
  lc-hero .btn.btn-primary:not([hero-media] *):focus-visible {
    outline-color: Highlight;
    box-shadow: none;
  }
}
```

- **How it reaches both hosts:** `lc-button` renders `<lc-button><button class="btn btn-primary …">`, and `a[lcButton]` *is* `<a class="btn btn-primary …">`. Both are light-DOM descendants of `<lc-hero>`, projected into `.hero`, so they inherit `--_lc-hero-ink`. The button styles are `ViewEncapsulation.None`, so a plain type selector works (the encapsulated chip needs `:host-context(lc-hero)`).
- **Specificity:** (0,4,1). It beats `.btn:focus-visible` (0,2,0) and `.btn.btn-loading:focus-visible` (0,3,0), so the loading ring is the band ring too (AC-3). The loading rule is (0,5,1). The forced-colours rule has the same weight, comes later and also covers loading.
- `:not([hero-media] *)`: a button that itself carries `hero-media` sits on the band and is included. `:not()` with a complex selector works in Chrome 88, Safari 9 and Firefox 84 and later.

Default rendering unchanged: every rule needs `:focus-visible` and an `lc-hero` ancestor. At rest nothing matches inside a hero, and outside one nothing matches at all (AC-4).

## 3. Anatomy and layout

The ring geometry is the 3.58 ring: 4 px outside the border box. Only the colours and the 0–2 px gap change.

### 360 px (CurvedEdge story, aurora, grid, lg)

```
 band x=0 ─────────────────────────────── 360
 │ 20 px pad                              │
 │ ┌ring 16 ─ 4 px white ───────── 223┐   │
 │ │┌btn 20,297.8  198.8 × 48.5 ──┐   │   │
 │ ││ Auf die Warteliste (fill     │   │   │
 │ ││ #1a6a79, on-primary #fff)    │   │   │
 │ │└──────────────────────── 346 ┘   │   │
 │ └ ring bottom 350 ─────────────────┘   │
 │                                        │
 ╰─── arc top 415 (65 px clear) ──────────╯
```

### 1280 px

```
 │ content x=176 ─────────────────────────────
 │ ┌ring 172,348 ─ 4 px ─┐
 │ │┌btn 176,352 198.8×48.5┐
 │ │└──────────── 400 ────┘
 │ └ ring bottom 404 ────┘
 ╰── arc top 408 (4 px clear) ── the arc is the bottom padding − 8 px deep,
      so a last-row CTA always keeps 8 − 4 = 4 px above it
```

| Element | Size | Token / value |
|---|---|---|
| inner tone (gap) | 0–2 px visible (3 px spread, 1 px under the outline) | `--color-neutral-white` |
| outer tone (outline) | 2 px at a 2 px offset | `--_lc-hero-ink` |
| pill radius | `--border-radius-full` (the ring follows it, also when a DE label wraps to 2 lines, AC-7) | unchanged |

## 4. States

| State | In a hero band (default slot, footer, title area) |
|---|---|
| default, hover, active | unchanged |
| focus-visible | ring per §1 |
| focus + hover / active | same ring; the gap reads 9.13 / 13.17 against the hover / active fill |
| loading + focus | `opacity: 1` while focused (as `.btn-inverse.btn-loading`), with the band ring. At rest it stays at 0.5 |
| disabled | not focusable (native); unchanged |
| `[hero-media]` subtree | unchanged (3.58 ring); see the limits |
| overflow (long DE label, 2 lines) | ring follows the pill box; no clipping (§3) |

**Limits (go to the BACKLOG):**
- L-1: a primary button on a light surface in the hero's **body or footer** (for example a white card) gets the white ring, invisible on white. Today no kit story or life-os page does this.
- L-2: a primary button directly on the band **inside `[hero-media]`** keeps the 3.58 ring (1.05–2.03:1).
- L-3 (spec request): every other non-inverse variant on a band (secondary, outline, ghost, danger, warning, info, link) keeps the primary-500 ring: from **1.05:1** (primary and accent-purple bands) to 2.03 (accent-violet). All fail 3:1; use `inverse`, `inverse-outline` or `inverse-ghost` there.

## 5. Theming

The bands and the fill are the same in both themes (fill `--color-primary-fill` = primary-600 #1a6a79 in light and dark; hover #144f5b, active #0d353d), so every value holds in light **and** dark. Computed with the WCAG formula in `--measure` (`tmp/story-shots/080/proto.log`).

| Pair | Min / values | Needed |
|---|---|---|
| white outline vs dark band, per colour (min of both stops) | primary 4.60 · secondary 4.61 · neutral 7.55 · success 4.69 · info 6.17 · warning 4.63 · accent-orange 4.62 · **accent-purple 4.58** · accent-violet 8.86 · aurora 6.21 (glow = primary-600) · aurora glow + 8 % grid line 5.20 | 3 |
| white gap vs fill: rest / hover / active | **6.21** / 9.13 / 13.17 | 3 |
| neutral-800 outline vs light band, per colour | primary 12.03 · secondary 11.91 · neutral 11.85 · success 12.94 · info 12.03 · warning 13.18 · accent-orange 12.81 · accent-purple 10.78 · **accent-violet 10.57** · aurora 10.78 | 3 |
| two tones (light variant): white vs neutral-800 | 14.67 (C40 needs 9) | 9 |
| **before** (primary-500 ring) vs dark band | primary 1.05 … accent-violet 2.03, aurora 1.42; vs fill 1.42 | — |
| rejected: #111827 gap vs fill rest / hover / active | 2.86 / 1.94 / 1.35 | 3 ✗ |

No new token. `--color-neutral-white` is #ffffff in both themes, as `.btn-inverse` uses it.

## 6. Accessibility

- Semantics, ARIA and announcements: unchanged (no markup).
- Keyboard: Tab order unchanged. The ring shows on `:focus-visible` only; mouse focus shows none, as today.
- Targets: unchanged (lg 48.5 px tall; sm in a hero is 35.5, as today).
- **Forced colours:** `outline-color: Highlight`, `box-shadow: none` (prototype: Highlight, solid, none). The FC loading rules stay.
- **Reduced motion:** `.btn` transitions `box-shadow` over `--animation-duration-base`; the global reduce rule sets it to 0.01 ms. The outline itself never animated. This is the same as the inverse ring.
- Prerendered HTML: pure CSS from `lc-hero` + the class; no JS, no new class (AC-8).

## 7. Texts

No built-in string. Story texts only (§8).

## 8. Stories

In `hero.stories.ts` (`title: 'Layout/Hero'`), after `CurvedEdgeColors`. `layout: 'fullscreen'`, `controls: { disable: true }`, imports `ButtonComponent`, `ButtonLinkComponent`.

| Story | Expected ID | Content | Shows |
|---|---|---|---|
| `PrimaryActionFocus`, name 'Primary Action Focus' | `layout-hero--primary-action-focus` | `<div lang="de">` with three heroes, each with its CTA in the **default slot**: **1** `color="aurora"` `size="lg"` `[grid]="true"` `edge="curve"` `borderRadius="none"`, title „Alles, was deine Familie am Laufen hält.“, `<a lcButton variant="primary" size="lg" href="#warteliste">Jetzt kostenlos auf die Warteliste setzen</a>` (wraps to 2 lines at 360). **2** `color="primary"` `size="md"`: a wrapping row (gap 12 px) of `lc-button variant="primary"` sm „Speichern“, md „Speichern“, lg „Freigeben“ and lg `[loading]="true"` „Wird gespeichert“. **3** `variant="light"` `color="aurora"` `size="md"`: `<a lcButton variant="primary" size="lg" href="#los">Loslegen</a>` | Play (`viewMode === 'story'` only): `await userEvent.tab()` once from the start, then `waitFor` focus on hero 1's `a.btn-primary`. The description gives the ring construction and the §5 minimums (white ≥ 4.58 on the band, gap 6.21 on the fill, light 10.57), notes that `[hero-media]` keeps the default ring, and names kit-gap-hero-focus-ring |

All existing button and hero stories stay byte-identical. Baseline: `tmp/story-shots/080/baseline` (82 stories × 360/1280 × light/dark = 328 shots, all present; taken 2026-12-08 on `main` 3.58.0; the run's exit 1 is the known `ENOTEMPTY` temp-dir cleanup after the last shot). The ids are in `tmp/story-shots/080/baseline-ids.txt`.

## 9. Verification

| AC | How | Expected value |
|---|---|---|
| AC-1 | new story, 360/1280, light/dark: `--measure` focuses each CTA in hero 1 and 2 (sm, md, lg) and reads `outlineColor`, `outlineOffset`, `boxShadow`; contrast from the computed colours; screenshot pixels 1 px outside the ring on 4 sides | `rgb(255,255,255)` 2px/2px, `rgb(255,255,255) 0 0 0 3px`; white vs band ≥ 4.58 (aurora ≥ 5.20), vs fill 6.21 |
| AC-2 | unit spec (in `button.styles.spec.ts` or a new `button.hero-ring.spec.ts`): parse the `$hero-colors` stops and the light gradients from the hero CSS, compute white vs each dark stop, neutral-800 vs each pastel stop, white vs primary-600/700/800 | min 4.58 / 10.57 / 6.21, all ≥ 3 |
| AC-3 | spec: the loading rule text `opacity: 1`, selector weight > `.btn.btn-loading:focus-visible`; story hero 2 loading CTA focused via `--measure` | opacity 1, outline #fff, shadow 3px white |
| AC-4 | spec: `.btn:focus-visible`, `.btn.btn-loading:focus-visible` and `.btn-primary` rules unchanged, the 3 new selectors all start with `lc-hero ` and end in `:focus-visible`; `--compare=tmp/story-shots/080/baseline` on the 82 ids | 0 differing (known flaky: animated loading spinners) |
| AC-5 | spec on the FC block; story with `--forced-colors` | Highlight, `box-shadow: none` |
| AC-6 | new story 360/1280: ring box vs `.hero` box and arc top | ring inside the band, ≥ 4 px above the arc |
| AC-7 | new story 360 light: hero 1 CTA height > lg one-line 48.5 (2 lines), ring follows (`outlineOffset` 2px, radius full) | 2 lines, ring intact in the shot |
| AC-8 | selector review: no new class or attribute in the TS/HTML | `git diff` touches no `.html`/`.ts` except stories and specs |
| AC-9 | story present; `npm run test:tools` | green |
| AC-10 | diff review against §2 | exactly the 3 rules |
| AC-11 | CHANGELOG: before 1.05–2.03 (aurora 1.42, life-os measured 1.8/2.3/2.9) → after ≥ 4.58 band / 6.21 fill; life-os can drop `variant="inverse"`; limits L-1…L-3 | present |
