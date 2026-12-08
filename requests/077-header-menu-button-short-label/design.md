# Design 077: short button labels, a phone end slot, an on-band text link and the header row at 1024 px

- **Status:** ready
- **Change (review r1, 2026-12-08):** §2 and §7 used "… (EN)" / "… (DE)" as the language links' `aria-label`. That was wrong: axe 4.14 `label-content-name-mismatch` strips parenthetical text (`removeParentheticals`, `node_modules/axe-core/axe.js` l. 30809) before its word-wise match, so "EN" is missing from the name below 768 px. The comma form ("Open this page in English, EN"), the same pattern as the header avatar name ("Menü für Johanna Müller, JM"), is the design now (build Dev-1).
- **Spec:** [spec.md](spec.md) — AC-1 … AC-30 (part 1, the lazy menu, is untouched: AC-14, AC-30)
- **Prototypes:** `tmp/story-shots/077/design/` (m1 today at 360/412, m2 the 1024 row, m3 the phone rule, injected into *Public Site* with a 116.391 × 24 lockup box; m4 ghost inks in themed headers; m5 `inverse-ghost` on 9 bands at rest/hover/active/focus, 48.5 high).

## 1. Approach

Extend `lc-button` and `a[lcButton]` (one stylesheet) and `lc-header` (SCSS + JSDoc); no new component or entry.

| # | Decision | Why / pattern followed |
|---|---|---|
| D-1 | `shortLabel` **input** on both elements, viewport switch at **768 px** (`max-width: 767.98px`) | An input keeps the kit in charge of `aria-hidden` on the short text (a slot leaves it to the consumer, and the full label would stay a bare text node that CSS can't hide). 768 = life-os boards and the header's padding switch; a viewport query holds in prerendered HTML. |
| D-2 | With a short label, the default content is wrapped in `span.btn__label` and followed by `span.btn__label-short[aria-hidden=true]`; below 768 px the full label is visually hidden (sr-only declarations), at/above it the short one is `display: none` | The name is the full label at every width (AC-3, 2.5.3); nothing is read twice (AC-13). Project the default content **once**: `<ng-template #label><ng-content /></ng-template>` + `ngTemplateOutlet` in the `@if`/`@else` (two `<ng-content />` would send everything to the last one). |
| D-3 | Default DOM: same elements, attributes, classes and text; Angular adds its anchor comments only | No input design can wrap a projected text node without control flow. Record the comment count per element in build.md; AC-4 is verified on the element tree with comments stripped plus the raster hashes. |
| D-4 | Phone rule in `lc-header` **below 480 px** (not 400) for a header with `[slot='end']` content | Measured (m1): today the DE row (logo xs, "EN" lg, "Warteliste" lg) needs 445.55 px at comfortable, 405.55 at cosy, 373.55 at compact, so a 400 px rule leaves 412/414/428/430 px phones wrapping. 480 is an existing kit breakpoint; at 480 every density fits without the rule (m3). AC-10 reads "480 px and above unchanged". |
| D-5 | Phone rule = row gaps 8 px (private `--_lc-header-gap`) + end-slot buttons as 44 px touch buttons (16 px label, padding 10/12, min 44 × 44) | Keeps the header padding = page gutter (24 at comfortable). 18 px labels with 12 px padding leave 10.45 px at comfortable (fails with DejaVu, +19 %); the 16 px form leaves 21.19. |
| D-6 | New variant **`inverse-ghost`** | Same family as `inverse`/`inverse-outline`: fixed band colours in both themes, two-tone ring. A context mapping of ghost/link can't know whether a `--lc-header-bg` value is dark. |
| D-7 | Header row at 1024: document `--lc-header-nav-gap`, add `--lc-header-nav-link-padding-x`; defaults unchanged | AC-26 first branch: zero default change. m2: with 8 px link padding the DE row needs 923.41 of 960 px (was 963.41). |
| D-8 | Not changed: the header's ghost mapping for `a[lcButton]` | Measured premise check: `theme="dark"` re-declares the dark palette in the header (3.27.1), so a ghost link there is already #c4d2d9 (12.53:1 on #070e15, 8.51 on #0d353d). Ghost/link fail only in `lc-hero` and in an *auto* header with a dark `--lc-header-bg` (#4b5563: 1.74:1): `inverse-ghost` (or `theme="dark"`) is the documented answer. |

## 2. Public API

| Kind | Name | Type | Default | Description (JSDoc) |
|---|---|---|---|---|
| input (`lc-button`, `a[lcButton]`) | `shortLabel` | `string` | `''` | Shorter visible label below 768 px (3.56, G-OP17), e.g. "Warteliste" for "Auf die Warteliste". CSS only (viewport query), so it holds in prerendered HTML. The accessible name stays the full label (or `aria-label`/`ariaLabel`) at every width: the short text is `aria-hidden`, and below 768 px the full label is visually hidden but still read. Use a word of the full label; for an abbreviation ("EN" for "English") set an `aria-label` that contains both, e.g. "Open this page in English, EN" (WCAG 2.5.3; not in parentheses, which label-in-name checks such as axe drop). Ignored with `iconOnly`; blank = no short label. |
| variant value | `'inverse-ghost'` (added to `ButtonVariant`) | — | — | Append to both `variant` JSDocs: "`inverse-ghost` (3.56, G-OP19) is the text link on the same bands and on a dark header (`theme="dark"`): white label and icons, no fill or border at rest; hover and active add a 24 % / 36 % #111827 tint and an underline; the inverse focus ring. Same sizes and heights (lg 48.5 px). Not for light bands." |
| CSS hook | `--lc-header-nav-gap` (exists, now documented) | length | `var(--spacing-1)` (4 px) | Gap between nav links. On `lc-header` or an ancestor. |
| CSS hook | `--lc-header-nav-link-padding-x` (new) | length | `var(--spacing-3)` (12 px) | Inline padding of each nav link; links keep at least 44 × 44 px. Below 1024 px the nav row's −padding offset follows it, so the first label still lines up with the brand. |
| internal | `.btn__label`, `.btn__label-short`, `--_lc-header-gap` | — | `--_lc-header-gap: var(--lc-density-gap-md, var(--spacing-4))` | Not public. `--_lc-header-gap` replaces the 5 header uses of `--lc-density-gap-md` (gap, hamburger margin, brand max-width, title margin, end gap). |

Rules (sketch; tokens as named, weights checked against `.btn-lg` (0,1,0) and `.btn.btn-row` (0,2,0)):

```scss
// button.component.scss
.btn__label-short { display: none; }
@media (max-width: 767.98px) {
  .btn > .btn__label-short { display: inline; }
  .btn > .btn__label { /* the kit .sr-only declarations, self-contained */ }
}
.btn-inverse-ghost { background-color: transparent; color: var(--color-neutral-white); }  // + hover/active/focus as §4, FC + focused-loading rules as inverse-outline
// header.component.scss
@media (max-width: 479.98px) {
  .lc-header:has(> .lc-header__end > [slot='end']) { --_lc-header-gap: var(--spacing-2); }
  .lc-header__end > a.btn[slot='end'], .lc-header__end > lc-button[slot='end'] > .btn {  // each :not(.btn-link, .btn-icon-only, .btn-inline, .btn-row)
    min-height: var(--size-min-touch-height, 2.75rem); min-width: var(--size-min-touch-width, 2.75rem);
    padding: var(--spacing-2-5) var(--spacing-3); font-size: var(--font-size-base);
  }
}
.lc-header__nav-link { padding: 0 var(--lc-header-nav-link-padding-x, var(--spacing-3)); min-width: var(--size-min-touch-width, 2.75rem); justify-content: center; }
// < 1024: .lc-header--has-nav .lc-header__nav { margin-left: calc(-1 * var(--lc-header-nav-link-padding-x, var(--spacing-3))); }
```

`hasShortLabel = shortLabel().trim() !== '' && !iconOnly` (on `lc-button`: `iconOnly() && !isRow()`). Header class JSDoc, three new bullets: phone end slot (D-4/D-5 values, `shortLabel`, AS-31 still wraps at 320 / 200 %), nav spacing hooks (D-7 with the 963 → 923 px numbers), on a dark band (`theme="dark"` + `inverse-ghost`). Defaults render as before: the input is empty, the variant is opt-in, the hooks resolve to today's values, the phone rule needs `[slot='end']` content below 480 px.

## 3. Anatomy and layout

Button with a short label (`a[lcButton]`; `lc-button` the same inside its `<button>`):

```
<a class="btn btn-primary btn-lg"> [icon-before] <span class="btn__label">Auf die Warteliste</span><span class="btn__label-short" aria-hidden="true">Warteliste</span> [icon-after] </a>
≥ 768 px: icon · "Auf die Warteliste" · icon      .btn__label-short display:none
< 768 px: icon · "Warteliste" · icon              .btn__label: position:absolute 1×1, margin −1, overflow hidden, clip rect(0,0,0,0), nowrap, border 0 (= kit .sr-only)
```

### 360 px — header, DE, comfortable density (m3, measured with the rule)

```
0  24         140.39                     177.58        224.92 232.92            336  360
|pad| LOGO xs  | 8 · spacer · 8 (+21.19) |  EN 47.34  | 8 |  Warteliste 103.08  | 24 |   row 1: 0–56, buttons 44 high at y 6
|   116.39×24  centre y 28               |  ×44, 16px |   |  ×44, 16px, pad 10/12|    |   (centres 28 = logo centre)
| Fragen   So funktioniert's   Für wen   Vertrauen   Start   (links 44 high, wrap)      |   nav rows: 56–144; header 145
```

| Density at 360 | pad / gaps | spare DE ("EN"+"Warteliste") | spare EN ("DE"+"Waitlist") | at 320 DE |
|---|---|---|---|---|
| comfortable | 24 / 8 | 21.19 | 42.11 | wraps (−18.81, AS-31) |
| none = cosy | 16 / 8 | 37.19 | 58.11 | wraps (−2.81) |
| compact | 12 / 8 | 45.19 | 66.11 | fits (5.19) |

From 480 px nothing applies: lg 18 px buttons, density gaps (480: spare 34.45 / 74.45 / 106.45). 768–1023: full labels, nav in the second row.

### 1024 px — header, DE, comfortable, `--lc-header-nav-link-padding-x: var(--spacing-2)` (m2)

```
0 32       148.39 172.39                         573.42        658.02      769.18 793.17           992 1024
|  | LOGO xs | 24 | Fragen|So funktioniert's|… 401.03 | flex |  English   | 24 | Auf die Warteliste | 32|  57 high (56 + border)
|  | y 16–40 |    | links 82.77/100.72/81.25/50.05/48.63 ×44 at y 6 | 111.16×48.5 |    | 198.83×48.5 at y 3.75 |
```

| 1024, comfortable | row needs | result | at 1280 |
|---|---|---|---|
| today (12 px, gap 4) DE / EN | 963.41 / 933.42 of 960 | DE wraps (105.5 high) / one row | one row |
| link padding 8 DE / EN | 923.41 / 893.42 | one row 57 | one row |
| nav gap 0 DE | 947.41 | one row 57 | one row |

Cosy at 1024 already fits (931.41 of 976). Element tokens: logo 116.391 × 24 (xs), nav link 14 px/500, 44 min height; buttons lg 18 px/600, 48.5 high; header sm 56 + 1.

## 4. States

| Part | default | hover | focus-visible | active | disabled / loading | overflow |
|---|---|---|---|---|---|---|
| short label | as the variant | as the variant | as the variant (ring around the short pill) | as the variant | `lc-button` loading: spinner + short text, 50 % | long short label wraps like any label; full label ≥ 768 wraps as before |
| `inverse-ghost` | #fff text/icons, transparent, no border | `rgba(#111827,.24)` + underline (max(1px,.0625em), offset .15em) | 2 px #fff outline, offset 2, + `0 0 0 2px #111827` shadow (C40) | `rgba(#111827,.36)` + underline | 50 % (`.btn`); focused loading: opacity 1, white ring | wraps, centred (`.btn`) |
| header phone rule | — | — | rings stay inside the 360 row (CTA ring to 340) | — | — | 320 / 200 %: end group takes row 2 (AS-31), sw = vw |
| nav hook | unchanged | unchanged | unchanged ring, `aria-current` underline | — | — | 200 %: nav wraps to its row as today |

Empty: `shortLabel` blank → as before. Error: n/a.

## 5. Theming

Band colours are fixed in both themes (as `inverse`). White text over the band's lightest stop, tints composited (8-bit):

| Ground | rest | hover .24 | active .36 | ring #fff / #111827 band vs ground |
|---|---|---|---|---|
| primary #1f8092 | 4.60 | 6.44 | 7.63 | 4.60 / 3.85 |
| secondary #5a798c · success #697957 · warning #9b6b2b · orange #b06024 | 4.62 · 4.69 · 4.63 · 4.62 | ≥ 6.41 | ≥ 7.64 | ≥ 4.62 / ≥ 3.78 |
| purple #866aa0 (lowest) | 4.58 | 6.42 | 7.66 | 4.58 / 3.87 |
| neutral #4b5563 · info #3b6588 · violet #4e3f84 · aurora (≤ #1a6a79) | 7.56 · 6.17 · 8.87 · 6.21 | ≥ 8.06 | ≥ 9.34 | ≥ 6.17 |
| dark header #070e15 · dark-root header #101c26 · life-os band header #0d353d | 19.40 · 17.27 · 13.18 | ≥ 14.32 | ≥ 14.83 | ≥ 13.18 |

White ring vs the #111827 band 17.74. Short label: the variant's ink, e.g. primary white on #1a6a79 6.21 (hover 9.13, active 13.18), ghost #4b5563 on #fff 7.56, dark #c4d2d9 on #101c26 11.16. No new tokens; literals as `rgba($color-neutral-900, …)` like `inverse-outline`. Forced colours: text/icons system colours, `inverse-ghost:focus-visible` and its focused-loading ring `Highlight` (as `inverse-outline`), no other rule.

## 6. Accessibility

- Short label: name = full label (or `aria-label`); `aria-hidden` short text; once in the a11y tree. "Warteliste" ⊂ "Auf die Warteliste" (2.5.3); "EN" needs the consumer's `aria-label` (JSDoc, story). `iconOnly` renders no short span.
- `inverse-ghost`: a link/button with text; underline + tint on hover (not colour alone); ring ≥ 3:1 on ground and button (§5); `:focus-visible` only.
- Keyboard: DOM order unchanged (logo, nav, end slot in source order, menu). Targets: phone end buttons ≥ 44 × 44 (min-height/min-width `--size-min-touch-*`); lg 48.5; nav links ≥ 44 × 44 (new `min-width` floor, `justify-content: center`; all existing links are wider).
- Reduced motion: nothing new animates (the switch is a media query). No announcements.

## 7. Texts

No built-in strings. Story texts (consumer values):

| Use | EN full / short | DE full / short |
|---|---|---|
| CTA | Join the waitlist / Waitlist | Auf die Warteliste / Warteliste |
| Language link (+ `aria-label`) | Deutsch / DE ("Diese Seite auf Deutsch öffnen, DE") | English / EN ("Open this page in English, EN") |
| Hero second action + arrow-right | How it works | So funktioniert's |
| Nav (5) | Questions, How it works, For whom, Trust, Start | Fragen, So funktioniert's, Für wen, Vertrauen, Start |

## 8. Stories

Do not add `inverse-ghost` or short labels to existing stories (hash baselines).

| Story (export) | Expected ID | Shows |
|---|---|---|
| Button › `ShortLabel` | `components-button--short-label` | `lc-button` lg: the four §7 pairs; + `icon-after`, `loading`, `fullWidth`, `iconOnly` (ignored); argType `shortLabel` (description, `table.defaultValue: ''`) |
| Button › `InverseGhost` | `components-button--inverse-ghost` | in `lc-hero` primary sm: `inverse` lg + `inverse-ghost` sm/md/lg, `icon-after`, loading, disabled |
| Button Link › `ShortLabel` | `components-button-link--short-label` | the four life-os links, one with an arrow |
| Button Link › `InverseGhost` | `components-button-link--inverse-ghost` | primary CTA + "So funktioniert's →" and `inverse` + `inverse-ghost` on the primary band |
| Hero › `TextLinkOnEveryBand` | `layout-hero--text-link-on-every-band` | 9 colours + aurora, slim, `inverse` + `inverse-ghost` with arrow |
| Header › `PublicSiteWithShortLabels` | `navigation-header--public-site-with-short-labels` | `size="sm"`, `logo` set + `logoSize="xs"`, 5 DE anchors, ghost lg English/EN (+`aria-label`) + primary lg CTA; the EN header below |
| Header › `OnADarkBand` | `navigation-header--on-a-dark-band` | `theme="dark"`, `--lc-header-bg: var(--color-primary-fill-active)`, transparent border, `inverse-ghost` language link + primary CTA (short labels), above `lc-hero` primary page band with primary CTA + `inverse-ghost` "So funktioniert's →"; DE then EN |
| Header › `OneRowAt1024De` | `navigation-header--one-row-at-1024-de` | wrapper `data-density="comfortable"`: A today (wraps at 1024), B DE and C EN with `--lc-header-nav-link-padding-x: var(--spacing-2)` |

## 9. Verification

Baselines (main `cbbd354`, build before any change): `tmp/story-shots/077/baseline`, 594 shots, light and dark, 800 ms wait — 32 header stories × 360/768/1024/1280 (256), 47 button + button-link (188) and 25 hero stories (100) × 360/1280, 25 `layout-app-shell` stories × 360 (50); logs `tmp/077/baseline-{a,b,c}.log`. Expected differences: only `public-site`, `public-site-phone`, `theme-scope`, `signed-out-large-text` at 360 (L/D, end-slot buttons under the phone rule).

| AC | How | Expected |
|---|---|---|
| 1 | unit (both elements: spans, class, `aria-hidden`) + *Short Label* stories at 360/767/768/1280, `--measure` visible text | < 768 short visible, `.btn__label` 1 × 1; ≥ 768 full, short `display: none` |
| 2 | compat probe + `EXPECT_IN_HTML`: `<span class="btn__label">…</span><span class="btn__label-short" aria-hidden="true">…</span>` and the `max-width: 767.98px` rule in page CSS | both texts in the HTML; no JS involved |
| 3 | spec (dom-accessibility-api) + `--axe` at 360/1280 | name = full label / `aria-label`; 0 violations |
| 4 | button specs unchanged; element serialisation without comments equal; `--compare` 47 stories | identical; comment delta listed |
| 5–6 | *Short Label* stories L/D, FC run, root 200 % at 360 | icon gap 8, no doubled text, sw = vw |
| 7–8 | new header story, `--measure` with `html[data-density]` comfortable/none/compact, DE/EN, at 360 | §3 table: one row (buttons y 6, centre 28), nav y 56; EN 47.34 / DE 47.03 / 103.08 / 82.47 × 44 |
| 9, 26 | `--compare` header stories 768/1024/1280 | all identical |
| 10 | `--compare` header + app-shell at 360; new story at 480 | identical except the 4 named; at 480 gaps = density, lg 48.5 |
| 11 | new story at 320 and at 200 % | end group in row 2, sw = vw |
| 12, 20 | shots L/D + `--forced-colors`, ring colours, §5 | rings visible; FC `Highlight` |
| 13 | spec: order logo, nav links, end links; name read once | pass |
| 14, 30 | `header.lazy-menu.spec.ts` unchanged and green | pass |
| 15, 16, 23, 29 | JSDoc, argTypes, READMEs, changelog (G-OP17/19/22, measured values), `npm run test:tools`, compat 21/22 | present, green |
| 17–19, 21 | *Inverse Ghost*, *Text Link on Every Band*, *On a Dark Band* at 360/1280 L/D: computed colour, border, bg, decoration, height | #fff text and icon, border transparent, bg transparent / .24 / .36, underline on hover/active, lg 48.5; §5 values |
| 22 | `--compare` button + hero; loading/disabled stories | identical |
| 24–25 | *One Row at 1024 (DE)* at 1024 × 768 | B/C height 57, sw = cw, centres 28 ± 0.5; links ≥ 48.63 × 44; A 105.5 |
| 27–28 | compat (CSS only), header nav ring/`aria-current` hashes, 200 % story | unchanged |

Risks (memory): every `@if`/`@else` branch adds an anchor (D-3, count it); measure after `await` ≥ 400 ms (transition start values); story IDs follow export names; the Storybook font is SF, life-os CI DejaVu (+19 %), hence D-5's margin.

## 10. Addendum (review r1; owner 2026-12-08, log.md): S-1 and E-1 ship in 3.56.0

Prototype `tmp/story-shots/077/r2-*` (rule injected into the build of 3dc673a). 13 stories have buttons in an `lc-hero` (`r2-filter.log`, 188 hero-hosting candidates): button *Inverse*, *Inverse Outline*, *Inverse Ghost*; button-link the same three; device-frame-notes *In the Hero*; header *On a Dark Band*; hero *Band Link*, *Focus Title*, *Stage Actions*, *Text Link on Every Band*, *Curved Edge* (2 buttons in `[hero-footer]`, the rest in `.hero__body`, none in `.hero__media`).

| # | Decision | Why |
|---|---|---|
| E-1 | `hero.component.scss`: add `--lc-btn-overflow-wrap: anywhere;` to `.hero__body` and to `:host ::ng-deep [hero-footer]`, with a comment (3.56, request 077 E-1, WCAG 1.4.4/1.4.10). Not on `.hero__media` (cards there keep their own action rules) and no `hyphens` (it would change 100 % wrapping). | The kit pattern of `lc-footer`, page-header, next-step-card and alert (AS-30). `.hero` clips (`overflow: hidden`), and `.btn`'s `break-word` keeps a word's min-content width, so at 200 % on a phone 62 of 83 hero buttons are cut at 320 px and 54 of 83 at 360 (`r2-a200.log`). With the rule: 0 (`r2-b200.log`), words break inside the button. At 100 % the rule only acts when a word is wider than its line: 65/65 shots identical (13 stories × 320/360/768/1024/1280, `r2-b` vs `r2-a`). |
| E-1 docs | Hero class JSDoc, new bullet: "Buttons in the body and in `[hero-footer]` break inside a word instead of leaving the band at 200 % text on a phone (3.56): the hero sets `--lc-btn-overflow-wrap: anywhere` there. To opt out, set `--lc-btn-overflow-wrap: break-word` on your action row." Both button class JSDocs (`button.component.ts` l. 82, `button-link.component.ts`): add "and the `lc-hero` body and footer slot (3.56)" to the list of places the kit sets it. | The opt-out sits on the row because the hero's declaration is closer than any ancestor's. |
| S-1 | Covered by E-1: the buttons of *Inverse Ghost* (both) and *Text Link on Every Band* are in `.hero__body`, so the stories need no row hook. Add one sentence to the two *Inverse Ghost* story texts: "At 200 % text on a phone the hero lets a long label break inside a word instead of cutting it (3.56)." Keep the explicit row hook in *On a Dark Band* (the consumer pattern; its hashes). | One rule fixes the stories and every consumer hero. |
| Specs | `button.overflow-wrap.spec.ts`: the setters list gains `hero/hero.component.scss` (title "exactly five places"; stated reason E-1) and a new case: `.hero__body` and the `[hero-footer]` rule contain `--lc-btn-overflow-wrap: anywhere`, `.hero__media` doesn't. | A changed pin needs its reason; the new case pins the scope. |
| Changelog | **Fixed:** "`lc-hero`: buttons in the body and in `[hero-footer]` break inside a long word at 200 % text on a phone instead of being cut at the band's edge (WCAG 1.4.4, 1.4.10; e.g. *Stage Actions* "Freigeben", "Herkunft"): the hero sets `--lc-btn-overflow-wrap: anywhere` there. 0 of 166 hero buttons cut at 320 and 360 px (was 116); at 100 % text 65 shots of 13 hero stories at 320–1280 px are unchanged. To opt out, set `--lc-btn-overflow-wrap: break-word` on the action row." | |

Also in this build task: review N-1 (`.btn-inverse-ghost` comment "7.62 active … 3.77 or more"), N-2 (changelog *Compatibility*: md 42 → 44 px with padding 16 → 12, sm 35.5 → 44 px with 14 → 16 px, lg 48.5 → 44 px with 18 → 16 px; row gaps 24/16 → 8 px for any `[slot='end']` content), and compat on **Angular 21 and 22**.

| Check | How | Expected |
|---|---|---|
| E-1, 100 % | the 13 stories × 320/360/768/1024/1280 L `--compare=tmp/story-shots/077/r2-a`; button, button-link and hero × 360/1280 L/D `--compare=tmp/story-shots/077/baseline` | 65/65 identical; 288/288 identical (Docs-page text is not in the canvas) |
| E-1, 200 % | the 13 stories × 320/360 L, `--measure` = `tmp/story-shots/077/r2-clip200.js` (paste inline): `[scrollWidth, cut buttons, buttons]` | `scrollWidth` = width, cut 0 in every story (*Focus Title* 1 → 0, *Stage Actions* 20/19 → 0, *Text Link on Every Band* 20/20 → 0) |
| S-1 | same run, the three new stories | 0 cut; the sentence in both *Inverse Ghost* story texts |
| Specs, gates | `button.overflow-wrap.spec.ts`, hero specs, full Jest, lint, build, `test:tools`, compat 21 + 22 | green |

**Change note (review r2, 2026-12-08): my E-1 claim "at 100 % the rule only acts when a word is wider than its line" was wrong for one layout.** It holds in wrapping rows, block/inline content and the `[hero-footer]` grid, not in a flex row that doesn't wrap (`display: flex` without `flex-wrap`, `lc-stack` without `wrap`): `anywhere` lowers each button's min-content, so in such a row that is too narrow for its labels a one-word button shrinks with its neighbours at 100 % too (360 px: "Warteliste" 135 × 49 → 93 × 94, 3 lines, beside "Mehr über das Projekt erfahren" 141 × 116 → 183 × 94; `tmp/077/r2rev/nowrap4.log`). The kit's stories all wrap; forced to `nowrap`, 4 of 4 of them already ran past the band before the rule (`nowrap2.log`). No CSS tells this row from the 200 % case without containment on `.hero`/`.hero__body` (it would change consumer layouts), so the rule stays and the docs name the limit (review S-2): hero JSDoc bullet + 1 sentence "A row that doesn't wrap and is too narrow for its labels now also lets a one-word button shrink with its neighbours at 100 % text; give action rows `flex-wrap: wrap`." (its `overflow-wrap.spec` pin follows, stated reason S-2); the *Fixed* entry: "At 100 % text this also acts in an action row that doesn't wrap (`display: flex` without `flex-wrap: wrap`, `lc-stack` without `wrap`) and is too narrow for its labels: a one-word button shrinks with its neighbours and can break inside the word (e.g. "Warteliste" beside "Mehr über das Projekt erfahren" at 360 px), where before such rows often ran past the band. Give action rows `flex-wrap: wrap`, or opt out as above."
