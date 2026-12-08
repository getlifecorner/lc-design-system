# Design 082: footer row, transitions on load, header tab order, hero band rings, backlog

- **Status:** ready (change 2026-12-08 13:41: §1 O-1 and four §9 rows added, owner decision in log.md; **change 2026-12-08 review r1:** §3 A inline padding follows the header gutter up to 768 px (my design error, review M-1); §3 C2 context-below focus order (owner decision 14:41, review M-2); §9 AC-5 and AC-12 rows updated; **change 2026-12-08 15:40 (owner 15:04 / 15:05):** §3 O2 band ink for outline/ghost/link/pressed and `lc-input` texts on `lc-hero` bands (review O-2, plus the dark-theme field boundary and pressed tint found while measuring it); §3 G new `lc-disclosure` / `lc-disclosure-group` (G-OP28, AC-23…AC-30); N-1 story text; §2, §4–§9 rows added; **change 2026-12-08 review r4 (owner 21:22):** §3 O9 textarea message line without a counter, §9 row O9; **change 2026-12-09 review r5 (owner 00:32):** §3 O13 `lc-avatar` status in the accessible name, §2/§8/§9 rows; O9 row 3 superseded by N-4 (owner 22:45, built r6: field → footer 4); **change 2026-12-09 (owner 01:06):** §3 X-1 `lc-avatar` status dot (visible, ≥ 3:1, a shape per status) and N-5 (story borders → `--color-border`), §5/§6/§8/§9 rows; O13 row 5 and the §9 O13 row now expect X-1's raster change in the status stories)
- **Spec:** [spec.md](spec.md): AC-1 … AC-22. Order of work: A (footer) and D (hero rings) first (life-os go-live 2026-12-10, release needed by 2026-12-09 evening), then C, B, E, F.

## 1. Approach

| Item | Decision | Why |
|---|---|---|
| A footer | New optional input `layout: 'columns' \| 'row'` on `lc-footer` (default `'columns'`). `compact` keeps its meaning (drops sections) and is ignored when `layout="row"`. | A `compact` that suddenly keeps sections would change existing compact footers that pass `sections`. Same pattern as `lc-hero variant`/`edge`: one value set, an exported union type. |
| B transitions | **No load fix in kit transitions** (O-1 only swaps `all` for property lists). Root cause found (below); the kit adds a repro story, a load-transition check in the new engine script (§9) and a docs section. | Measured 0 transitions on load in every engine (below). The kit's rules only animate when a component's CSS arrives after its elements were first styled. |
| C header | **The nav is rendered twice; CSS shows one per width.** `nav.lc-header__nav--inline` stays where it is (shown from 1024 px), `nav.lc-header__nav--row` comes after `.lc-header__end` (shown below 1024 px). `display: none` removes the hidden copy from tab order and the accessibility tree. | CSS `order` can't change focus order; `reading-flow` is Chromium-only; JS would break the JS-free prerendered life-os page. The duplicate keeps 1024 px and up byte-identical and makes DOM = visual order at every width. |
| D hero rings | Ring follows the **surface**: on the band (body, `[hero-footer]`) every non-inverse variant gets the 3.58.1 band ring; inside `[hero-media]`, `[hero-surface]` (new attribute), `lc-card` and `lc-next-step-card` every button gets a **two-tone ring (WCAG C40, white 3 px + `#111827` 2 px, 17.73:1 between them)** that holds on any ground. Rules live in `hero.component.scss` (`:host ::ng-deep`), so `button.component.scss` and its 080 spec (“exactly three lc-hero rules”) stay untouched. | Keeps the 3.58.1 primary-on-band ring byte-identical (AC-18) while light cards get a visible ring. Surface detection by DOM, no colour guessing. |
| E 080-n1 | Done in this step: `requests/080-hero-primary-focus-ring/design.md` now quotes floored values (5.20, 13.17, 14.67, 7.55, 8.86, and also 4.61, 11.85, 10.78 found rounded there). The developer floors the two code comments (§9 AC-20). | The specs compute floored values. |
| O2 band ink (owner 15:04) | On the band (not inside a surface, §3 D's list), `outline`, `ghost`, `link` and pressed outline/ghost buttons and `lc-input`'s texts and field take colours made for the band. Hero SCSS only, plus one global token block for `lc-input` as `lc-hero lc-note` has; no new public API. | The kit already publishes the band (`--_lc-hero-ink`, `-glass`, `-ring-gap`) and uses it for chips; the same surface split as D keeps cards untouched. |
| G disclosure (G-OP28) | **New** `lc-disclosure` + `lc-disclosure-group` in a new folder `disclosure/` (entry stub, `index.ts`, line in `src/index.ts`), on native `<details>`/`<summary>`; the accordion's tokens and sizes. Not a mode of `lc-accordion`. | `lc-accordion` renders a `button` with `aria-expanded`, a `region`, `inert` and a height animation that all need JS; a second render path would double its template and its specs (AC-30: unchanged). |
| F 054-n2 | New script `tools/agents/webkit-check.mjs` (Playwright 1.64.0 library from the npx cache, WebKit 2370 from the Playwright cache). | AC-21/22; no dependency. |

**B root cause (measured 2026-12-08, `transitionrun` listener installed before navigation; control: hovering the primary button logs 1 transition, so the listener works):**

| Page | Engines | Transitions from navigation to load + 1.5 s |
|---|---|---|
| life-os `dist/apps/website/browser/de/` (prerendered, no JS, kit 3.58.0, 14 quiet chips, `.input-container.input-lg`), 360/1280, light/dark, Pixel 7 / iPhone 15 emulation, with and without scrolling | Chromium 1248, WebKit 2370, Firefox 1555 | **0** |
| Storybook `layout-hero--aurora` (CSR), 360, light/dark | Chromium, WebKit | **0** |

Kit styles reach the page with the component (inlined in the JS bundle or as `<style>` in prerendered HTML), so the first style of every element is final. The one setup where they arrive later is **Angular's dev server with component-style HMR** (`ng serve`, default on): `@angular/build` sets `externalRuntimeStyles`, and the renderer adds each component's CSS as a `<link rel="stylesheet">` when the component is created (`createLinkElement` in `@angular/platform-browser`'s dom renderer). The elements are styled once without it, then the link loads and every declared transition runs from browser defaults (input-container: `transition: all`, about 15 properties; chip `color`; button 4 colours). This matches the report (“from browser defaults to the styled values”). **Consumer guidance** (docs + changelog): measure settled pages on a production build (`ng build` / prerender), or serve with `--no-hmr`, or run e2e with `reducedMotion: 'reduce'` (the kit's global rule sets `transition-duration: 0.01ms`).

### O-1 transition lists (owner 2026-12-08: ships in 3.59.0)

Every `transition: all` in the kit (27 rules, 12 files) becomes longhands as `.btn` (3.11.2): `transition-property: <list>; transition-duration: <today's>; transition-timing-function: <today's>` (left out where today's shorthand has none, = `ease`). Three lists, each a superset of what the rule's states change (compiled-CSS scan of every state rule per element, 2026-12-08):

| List | Properties | Used for |
|---|---|---|
| **P** paint | `color, background-color, border-color, box-shadow` (the `.btn` list) | fields, small buttons, chips, days, options, step dots |
| **M** mark | `color, background-color, opacity, transform` | check mark / radio dot (scale + fade in) |
| **O** overlay | `opacity, transform` | panels that fade and slide in |

| File (line on a41402c) | Selector | Duration · timing (kept) | List |
|---|---|---|---|
| input (39) | `.input-container` | base · ease | P |
| textarea (33) | `.lc-textarea` | base · ease | P |
| password-input (53) | `.lc-input` | 0.2s · ease | P |
| verification-code-input (41) | `.lc-digit-input` | 0.2s · ease | P |
| select (29, 213, 323, 350) | `.lc-select`, `.lc-select__clear`, `.lc-select__search-input`, `.lc-select__option` | base / fast / fast / fast · ease | P |
| select (279) | `.lc-select__dropdown` | base · ease | O |
| datepicker (55, 202, 289, 327, 381) | `.lc-datepicker`, `-clear`, `-nav-button`, `-today-button`, `-day` | base / fast ×4 · ease | P |
| datepicker (253) | `.lc-datepicker-calendar` | base · ease | O |
| date-range-picker (167) | `.lc-drp__day` | 0.1s · (none) | P |
| checkbox (115) / radio (78) | `.checkbox-box` / `.radio-circle` | 150ms · ease-in-out | P |
| checkbox (141) / radio (104) | `.checkbox-icon` / `.radio-dot` | 150ms · ease-in-out | M |
| checkbox (241, 245) / radio (203, 207) | the four `@media (prefers-reduced-motion: no-preference)` overrides | → only `transition-duration: 10ms` (keeps the list; `reduce` → `transition: none` stays) | — |
| gallery (24) | `.gallery__filter-btn` | 0.15s · ease | P |
| stepper (87) | `.lc-stepper__indicator` | 0.2s · ease | P |
| notification-center (130) | `.lc-nc__filter` | 0.15s · (none) | P |
| `docs/sizes-animation.mdx` (80) | usage example | `transition: color var(--animation-duration-fast) …, background-color …` + “never `all`: late CSS or a size change then animates size and spacing” | — |

**Kept:** every colour, fill, border-colour and shadow transition with today's duration; the check-mark/dot scale and the panel fade/slide. **Now instant (intended, as `.btn` since 3.11.2):** focus outlines (today they grow from a 3 px `currentColor` outline over 100–200 ms), field opacity on disabled, font-weight (selected option, today/range days), the range days' border-radius, the pending step's 1 px border width, size switches and `lc-textarea autoResize` height. For these 27 rules AC-9 reads “same durations, listed properties”. No JS listens to `transitionend` (grep: 0). Late CSS (B) still fades colours, but no longer moves geometry.

**Before (main, late-CSS probe `tmp/story-shots/082/o1-late-css-measure.js`, 360 L, `o1-before.log`):** longhands transitioned per element: input-container 14, checkbox-box 15, radio-circle 15, radio-dot 8, lc-datepicker 23, password `lc-input` 23, lc-select 18, lc-textarea 19, lc-digit-input 16, stepper indicator 17, gallery filter 23, nc filter 24 (radius, border widths, margins, paddings, font-size among them).

## 2. Public API

| Kind | Name | Type | Default | Description (JSDoc) |
|---|---|---|---|---|
| input (footer) | `layout` | `FooterLayout` | `'columns'` | How the links are laid out. `'columns'`: a column per section with its title (as before). `'row'`: the links of all sections in one wrapping row, without titles; the `<nav>` keeps `navAriaLabel`; the copyright sits at the end of the row from 768 px and below the links on narrower screens. `compact` does not apply to `'row'`. `@default 'columns'` |
| type (footer) | `FooterLayout` | `'columns' \| 'row'` | — | Exported from `@lifecorner/angular-ui-kit/footer`. |
| attribute (hero) | `[hero-surface]` | — | — | On a projected element that paints its own surface (a card) inside the hero: its buttons get the two-tone surface ring instead of the band ring. `[hero-media]`, `lc-card` and `lc-next-step-card` count as surfaces without it. Documented in the hero JSDoc, the hero story docs and the changelog. |
| CSS hook | none new | — | — | The row's inline padding is the existing `--lc-density-padding-lg` (24 px comfortable, 16 px compact). |
| O2 | none new | — | — | Existing button hooks keep winning (`--lc-button-ghost-*`, `--lc-button-link-*`, `--lc-button-pressed-*`, `--lc-button-outline-bg`); only their last fallback changes on the band. Hero class JSDoc + docs gain one paragraph (§3 O2). |
| input (disclosure) | `summary` | `string` (`input.required`) | — | The question or label in the `<summary>`; it is also the summary's accessible name. (Not `title`: a static `title` attribute stays on the host and draws a tooltip.) |
| input (disclosure) | `headingLevel` | `DisclosureHeadingLevel` = `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `3` | The heading element (`h1`–`h6`) that holds the summary text inside `<summary>`, so the question is in the page outline. `@default 3` |
| input (disclosure) | `open` | `boolean` | `false` | Initial state: renders `<details open>` (also in prerendered HTML). The reader opens and closes it natively, without JavaScript; a later change of the input sets the state again. `@default false` |
| input (disclosure) | `variant` | `DisclosureVariant` = `'outlined' \| 'plain'` | `'outlined'` | `'outlined'`: a card as `lc-accordion`'s; `'plain'`: no frame, flush with the text column. Ignored inside `lc-disclosure-group`, which draws the frame. `@default 'outlined'` |
| input (disclosure) | `size` | `DisclosureSize` = `'sm' \| 'md' \| 'lg'` | `'md'` | Type and padding, as `lc-accordion`'s sizes; the summary is at least 44 px high in every size. `@default 'md'` |
| input (group) | `variant` | `DisclosureGroupVariant` = `'outlined' \| 'plain'` | `'outlined'` | `'outlined'`: one card with 1 px dividers between the items; `'plain'`: dividers only, with a rule above the first and below the last item. Items stay independent (several can be open). `@default 'outlined'` |
| CSS hook | `--lc-disclosure-border` | colour | `var(--color-border)` | Frame and divider colour (item and group), as `--lc-accordion-border`. |
| types | `DisclosureVariant`, `DisclosureSize`, `DisclosureHeadingLevel`, `DisclosureGroupVariant`; classes `DisclosureComponent` (`lc-disclosure`), `DisclosureGroupComponent` (`lc-disclosure-group`) | | | Exported from `@lifecorner/angular-ui-kit/disclosure`. No output in 3.59 (a `toggle`-based `openChange` can follow on request); no `name` (exclusive group). |
| input (avatar, O13) | `statusLabels` | `Partial<AvatarStatusLabels>` | `{}` | The status words that follow the name in the avatar's accessible name („David Park, online“), over the English defaults (`DEFAULT_AVATAR_STATUS_LABELS`: online, offline, away, busy). German: `{ online: 'online', offline: 'offline', away: 'abwesend', busy: 'beschäftigt' }`. Only read with a `status`. `@default {}` |
| types (avatar, O13) | `AvatarStatusLabels` = `Record<AvatarStatus, string>`; const `DEFAULT_AVATAR_STATUS_LABELS` | | | Exported from `@lifecorner/angular-ui-kit/avatar` (through `index.ts`'s `export *`). |
| X-1 (avatar) | none new | — | — | CSS only, private `--_lc-avatar-dot` / `--_lc-avatar-dot-gap`. Avatars **with a `status`** change their look (owner 01:06: a visual change, named under Compatibility, no API break); without `status` nothing changes. The `status` JSDoc gains: „Shown as a dot with its own shape: online solid, away crescent, busy bar, offline hollow.“ |

**Default rendering unchanged:** (O2 changes only page-ink content on a band, which measured 1.00–2.85:1 before: a fix, not an API change; the 140 stories with an `lc-hero` hold such content only in the three new 082 stories, scan `tmp/story-shots/082/o2-scan.log`.) `footerClasses` adds `footer--row` only for `'row'` (and then omits `footer--compact`); the `'columns'` template branch is the 3.58 markup. Header: from 1024 px the visible DOM is today's; below 1024 px the visible nav moves from DOM position 2 to last, which is pixel-identical (it was already last in visual order through `order: 1`). Hero: every new rule needs `:focus-visible`; at rest nothing changes.

## 3. Anatomy and layout

### A. Footer `layout="row"` (story fullscreen, comfortable density, DE, `variant="dark"`)

```
360 px                                    from 768 px (1280 shown)
┌ border-top 1 ─────────────────────┐     ┌ border-top 1 ─────────────────────────────────────────────┐
│ pad 16                            │     │ pad 16                                                    │
│24│Impressum│24│Datenschutz│24│Kontakt  │24│Impressum  Datenschutz  Kontakt  LinkedIn↗ ......© 2026 LifeCorner│24│
│  │ 71.13   │  │  81.59    │  │ 49.56   │  └ 44 high, gap 24 ┘      margin-inline-start:auto, centred│
│24│LinkedIn ↗│  (row 2, 74.16)        │     │ pad 16                                                    │
│  row-gap 8                         │     └ total 77 px (1 + 16 + 44 + 16) ───────────────────────────┘
│24│© 2026 LifeCorner (12/18)        │
│ pad 16          total 147 px       │
└────────────────────────────────────┘
```

| Element | Value | Token |
|---|---|---|
| footer row | `display:flex; flex-wrap:wrap; align-items:center`; column-gap 32, row-gap 8 | `--lc-density-gap-xl`, `--lc-density-gap-sm` |
| padding | 16 block; inline = the `lc-header` gutter: 16 up to 768 px, 24 from 769 px (r1: was 24 at every width, 8 px off the logo on phones) | block `--lc-density-padding-md`; inline `--lc-density-padding-md` in `@media (max-width: 768px)` (the header's breakpoint), else `--lc-density-padding-lg` |
| `nav.footer__sections--row` | `display:block; flex:1 1 auto; min-width:0; margin:0` (overrides the grid and its 32 px margin) | — |
| `ul.footer__links--row` | `flex-direction:row; flex-wrap:wrap`; column-gap 24, row-gap 0 (links are 44 px boxes) | `--lc-density-gap-lg` |
| link | unchanged `.footer__link` (14 px, min-height 44, icon xs at 60 %) | — |
| `.footer__bottom` | below 768 px `flex:1 0 100%` (own line, start-aligned); from 768 px `flex:0 1 auto; margin-inline-start:auto`; `:empty` → `display:none` | — |

Measured prototype (injected CSS on `layout-footer--public-site`, DE labels): link widths 71.13 / 81.59 / 49.56 / 74.16; 4 links need 348.44 px with 24 px gaps → 360 px: 3 + 1 (312 available); 320 px: 2 + 2; 768–1600 px: one row, © in the row. No sideways scroll at 320–1600.

**r1 (gutter, prototype `tmp/story-shots/082/r1-gut.log`):** keep `padding: md lg` in `&--row` and add `@media (max-width: 768px) { padding-inline: var(--lc-density-padding-md, 1rem); }`. Link text and © x: 16 at 320/360/768, 24 at 769/1280 (= header logo x 16 / 24); 320 px now 3 + 1 (288 available); heights 147 / 77 unchanged; `scrollWidth` = width. The wireframe's 360 px column reads 16 for 24. The columns layout keeps 24 (AC-6).

### C. Header DOM (has-nav)

| # | DOM after | Below 1024 px (two rows) | From 1024 px (one row) |
|---|---|---|---|
| 1 | hamburger (app shell) | as today | as today |
| 2 | `.lc-header__brand` | row 1 | row |
| 3 | `nav.lc-header__nav.lc-header__nav--inline` | `display:none` | as today |
| 4 | `[slot=middle]`, spacer, `.lc-header__end` | row 1 | as today |
| 5 | `nav.lc-header__nav.lc-header__nav--row` | row 2 (the existing `order:1; flex-basis:100%; margin-left` rule, kept verbatim) | `display:none` |

Before (measured, `public-site-with-short-labels` DE): focus LifeCorner@16 → 5 nav links@56/100 → EN@6 → CTA@6 at 360–1023 px. After: LifeCorner → EN → CTA → nav. With `contextBelow` + `navItems` at ≤ 640 px the row nav gets `order: 3` (after the context row, `order: 2`), so visual = DOM (brand, end, context, nav); no story or consumer has that combination today.

### C2. Context button with `contextPlacement="below"` (r1, owner 2026-12-08 14:41, WCAG 2.4.3; pre-existing since 3.33)

Today at ≤ 640 px the end group is `display: contents` and the context button (`order: 2`) takes row 2, but in the DOM it sits before the account menu (row 1): focus goes title → context (row 2) → account menu (row 1). Same fix as C: **the button is rendered twice when `contextBelow()`**; CSS shows one per width.

| # | DOM (contextBelow) | ≤ 640 px | from 641 px |
|---|---|---|---|
| 1 | `.lc-header__end` > slot, theme, `button.lc-header__context-info` (`#contextButton`, as today), account menu | inline copy `display:none` | as today |
| 2 | after `.lc-header__end`, before `nav--row`: `button.lc-header__context-info.lc-header__context-info--row` (`#contextButtonRow`), only `@if (contextBelow())` | the row (existing `order: 2` rule, unchanged) | `display:none` |

- **Template:** the button's content (label, `&ngsp;`, name/badge row) moves into one `<ng-template #contextContentTpl>` used by both copies; both bind the same classes (`--badge`), `aria-label`, `title` and `(click)="contextClick.emit()"`. With `contextPlacement="inline"` there is one button, DOM unchanged.
- **SCSS (header is `ViewEncapsulation.None`):** after the `.lc-header__context-info` block: `.lc-header__context-info--row { display: none; }` (0,1,0, later than the base `display:flex`). In the existing `@media (max-width: 640px)` block, beside the kept rule `.lc-header--context-below .lc-header__context-info { display:flex; order:2; … }` (0,2,0, now shows the row copy): `.lc-header--context-below .lc-header__end > .lc-header__context-info { display: none; }` (0,3,0). Nothing else under `.lc-header--context-below` from 641 px.
- **`focusContext()`:** focus the inline copy; if it did not take the focus (`!inline.matches(':focus')`, i.e. hidden at ≤ 640 px), focus the row copy. Layout-free, so jsdom keeps focusing the first (inline) copy and `header.focus-context.spec.ts` passes unchanged. JSDoc: “…the visible context button…”.
- **Prototype (in-place clone + the two rules, `tmp/story-shots/082/r1-ctx.log`, `context-below`, `context-badge`, `tab-order-on-two-rows` at 360/640/641/1280):** shown copy = row at 360/640, inline at 641/1280; its rect equals today's (e.g. 360: 4, 56, 352 × 49.58; 1280: 975.86, 3.2, 216.14 × 49.58), header heights equal; tab-walk rows out of order 1 → 0 at 360/640, 0 → 0 at 641/1280; `focusContext` logic lands on the shown copy at all four widths.
- **Specs that change (reason: WCAG 2.4.3, owner 2026-12-08):** `header.context-placement.spec.ts` “one button in both placements” → two with `below` (row copy after `.lc-header__end`, same name, text, `title`, both emit), and “the DOM order is unchanged … only CSS moves the button” → end group unchanged plus the row copy after it. New: compiled-CSS pins for the two rules; `focusContext` with the inline copy's `focus` stubbed out focuses the row copy.

### D. Ring per surface (2 px outline at offset 2; `box-shadow 0 0 0 3px` under it, no seam, as 080)

| Where | Variants | Outline | Shadow (gap) | From the fill outwards |
|---|---|---|---|---|
| band: hero body, `[hero-footer]` | primary (3.58.1 rule, unchanged), secondary, outline, ghost, danger, info, link | `var(--_lc-hero-ink)` (white; neutral-800 on `light`) | white | fill · white · ink · band |
| anywhere in the hero | warning (light fill, dark label) | white | `#111827` | fill · dark · white · ground |
| `[hero-media]`, `[hero-surface]`, `lc-card`, `lc-next-step-card` (descendants; also a `.btn` that itself is `[hero-media]`) | all non-inverse except warning | `#111827` (`$color-neutral-900`, literal: the token flips in dark) | white | fill · white · dark · ground |
| anywhere | inverse, inverse-outline, inverse-ghost | unchanged (white + 2 px `#111827`) | | |

Selectors (hero SCSS, compiled with the `[_nghost]` attribute): band (0,4,0) `:host ::ng-deep .btn:not(.btn-primary, .btn-warning, .btn-inverse, .btn-inverse-outline, .btn-inverse-ghost):focus-visible`; warning (0,4,0) `:host ::ng-deep .btn.btn-warning:focus-visible`; surface (0,5,0) `:host ::ng-deep :is([hero-media], [hero-surface], lc-card, lc-next-step-card) .btn:not(.btn-warning, .btn-inverse, .btn-inverse-outline, .btn-inverse-ghost):focus-visible, :host ::ng-deep .btn[hero-media]:not(…same…):focus-visible`, written after the band rule. It beats the button's `lc-hero .btn.btn-primary:not([hero-media] *):focus-visible` (0,4,1) on a card in the body. Loading: `:host ::ng-deep .btn.btn-loading:not(.btn-inverse, .btn-inverse-outline, .btn-inverse-ghost):focus-visible { opacity: 1 }` (as 080 and inverse). Forced colours: the three ring selectors → `outline-color: Highlight; box-shadow: none`.

### O2. Page-ink content on the band (owner 2026-12-08 15:04; review O-2; pre-existing)

`B` = hero SCSS, `:host ::ng-deep`, with `N` = `:not(:is([hero-media], [hero-surface], lc-card, lc-next-step-card) *)` (the surfaces of §3 D; complex `:not()` as the 3.58.1 rule). Ink/glass/gap = `--_lc-hero-ink` / `--_lc-hero-glass` / `--_lc-hero-ring-gap` (dark bands: white / `rgba(17,24,39,.24)` / `#111827`; `variant="light"`: `#1f2937` / `rgba(255,255,255,.5)` / white).

| # | Selector (spec.) | Declarations | Why this form |
|---|---|---|---|
| 1 | `B .btn.btn-outline:not([aria-pressed="true"])N` (0,4,0) | `background-color: var(--lc-button-outline-bg, var(--_lc-hero-glass)); border-color: var(--_lc-hero-ink); color: var(--_lc-hero-ink)` | direct: its hover reads `--color-neutral-white`, which is also the ring gap |
| 2 | same `:hover:not(:disabled, .btn-loading)` (0,6,0) | `background-color: var(--_lc-hero-ink); border-color: var(--_lc-hero-ink); color: var(--_lc-hero-ring-gap)` (the inverted pill; `:active` keeps the button's `brightness(.92)`) | beats `tone="primary"` (0,4,0) too |
| 3 | `B .btn.btn-ghost:not([aria-pressed="true"])N` | tokens on the element: `--color-text-secondary`, `--color-text-primary`: ink; `--color-surface-hover`, `--color-surface-selected`: glass | the button's own state rules and `--lc-button-ghost-*` hooks keep working |
| 4 | `B .btn.btn-linkN` | `--color-primary-600`, `-700`, `-800`: ink (rest, hover + underline, active) | same; `--lc-button-link-*` win |
| 5 | `B .btn:is(.btn-outline, .btn-ghost)[aria-pressed="true"]N` | `--color-surface-selected: $color-primary-100; --color-primary-200: $color-primary-200; --color-primary-600: $color-primary-600; --color-primary-700: $color-primary-700` (literals: the light pressed look in both themes; a no-op in light) | dark-theme pressed measured 3.34 (dark bands) / 1.03 (pastels) |
| 6 | `B :is(.input-label, .input-helper, .input-error, .char-count)N` (0,3,0 > input's 0,2,0); `B .input-labelN .required-indicator` (0,4,0) | `color: var(--_lc-hero-ink)`; indicator `color: inherit` | the error keeps its text, `role="alert"` and the red field border; the `*` is `aria-hidden` |
| 7 | `_theme-light.scss`, own block after `lc-hero lc-note`: `lc-hero lc-input:not(:is([hero-media], [hero-surface], lc-card, lc-next-step-card) *)` | `@include -light-theme-colors` (a no-op in light) | dark field `#1a2c3a` on the bands 1.08, border 1.77 (1.4.11); the light field holds ≥ 4.38 (`#f9fafb` vs bands), border `#6b7280` ≥ 3.48 on pastels; rule 6 still wins for the texts (direct `color`) |

Prototype (exact rules injected with the story's `_nghost` attribute, `tmp/story-shots/082/o2-proto.log`, shots `o2-proto/`; `focus-ring-on-every-variant`, `settled-on-load`, `focus-ring-on-surfaces` at 360/1280 L/D; hover by a cloned `.pz` rule): aurora outline 1.05 → **8.17**, ghost 1.20 → **6.21**, link 1.00 → **6.21**, label 1.08 → **6.21**, in dark the same (before 6.23 / 4.01 / 3.88 / 5.70); light band in dark 1.14 / 1.26 / 1.30 → **13.30 / 12.03 / 12.03**; hover outline 17.73 (dark bands) / 14.67 (light), ghost 8.17 / 13.30; dark-theme field on aurora 1.14 → **5.94**; `focus-ring-on-surfaces` unchanged (all its outline/ghost sit on surfaces); `scrollWidth` = width.

**Limits (docs + changelog):** ~~other fields on a band (`lc-textarea`, `lc-select`, checkbox, radio …) keep the page palette → backlog row 082-O2a~~ (r2: lifted by O2a below); a hovered *and* focused outline on a dark band: the 3 px white gap meets the white fill, the white outline still ≥ 4.58 on the band (as L-D1); a hero inside an `lc-card` gets no band ink (`N` matches the card).

### O2a. Fields on the band (r2 change note: owner 2026-12-08 17:05 lifts the O2 limit; ships in 3.59.0)

**Before** (prototype: 7 field stories moved into an `lc-hero`-tag wrapper with the aurora / pastel-primary band, `tmp/story-shots/082/r2d-o2a.log`, 360 L/D): light theme on dark bands: labels, legends, help, error, counter, `*` **1.00–1.08**; checked box/radio fill and border **1.00** (primary-600 is the aurora glow); checkbox/radio focus ring (offset 2, on the band) **1.05**. Dark theme: dark bands texts 2.31–4.22, field/box fill 1.05–1.08; pastels texts 1.00–1.46, ring 1.39. `lc-textarea` / `lc-select` focus = 3 px primary-500 (border + outline at offset 0) against the light fill 4.36 / 4.17, as `lc-input` in O2 (no rule).

| # | Selector (`B`, `N` as O2) | Declarations | Why |
|---|---|---|---|
| 8 | join rule 6's `:is()`: `.lc-textarea-label, .lc-textarea-helper-text, .lc-textarea-error-message, .lc-textarea-character-count, .lc-select__label, .lc-select__helper, .lc-select__error, .checkbox-label, .checkbox-help-text, .checkbox-error-message, .radio-label, .radio-help-text, .radio-error-message, .lc-checkbox-group__legend, .lc-checkbox-group__help, .lc-checkbox-group__error, .lc-radio-group__legend, .lc-radio-group__help, .lc-radio-group__error` (0,3,0 > 0,2,0) | `color: var(--_lc-hero-ink)` | counter warning/over-limit take the ink too (as `.char-count`; the state is in „41 / 40“ and the live region) |
| 9 | `B :is(.lc-textarea-required-indicator, .lc-select__required, .lc-checkbox-group__required, .lc-radio-group__required)N`; `B :is(.checkbox-label.checkbox-required .checkbox-label-text, .radio-label.radio-required .radio-label-text)N::after` (0,5,0: a 0,4,0 form ties and loses on sheet order, as r2 deviation 1) | `color: inherit` | the `*` is `aria-hidden`; red on a band 1.00–2.31 |
| 10 | `B :is(.checkbox-label:is(.checkbox-checked, .checkbox-indeterminate) .checkbox-box, .radio-label.radio-checked .radio-circle)N` (0,5,0 > 0,4,0; disabled + indeterminate 0,6,0 keeps its look, exempt) | `border-color: var(--_lc-hero-ink)` | also with error: red 1.02 on dark bands; the error stays in the ink message, `aria-invalid` and the unchecked boxes' red border on white (8.39) |
| 11 | `B :is(.checkbox-label .checkbox-input, .radio-label .radio-input)N:is(:focus, :focus-visible) + :is(.checkbox-box, .radio-circle)` (0,6,0 > 0,5,0); FC: same selector `outline-color: Highlight` | `outline-color: var(--_lc-hero-ink)` | the ring sits 2 px off the box, on the band |
| 12 | rule 7 widened: `lc-hero :is(lc-input, lc-textarea, lc-select, lc-checkbox, lc-radio)N` (`-light-theme-colors`) | as rule 7 | groups need none (their texts: 8, their boxes: 12) |

**After** (same prototype with rules 8–12 at the real weights, `r2d-o2a2.log`, shots `r2d/o2a2/`): texts and `*` 4.60 on aurora + primary band (the O2 ink grid: ≥ 4.58 on the nine dark bands), 10.78 on the sampled pastels (≥ 10.57); fill `#fff` 4.60 / select `#f9fafb` 4.40 on dark bands (≥ 4.38); border `#6b7280` 3.55 on pastels (≥ 3.48), 4.83 / 4.62 on the fill; checked border 4.60 / 10.78, check mark unchanged (white on `#1a6a79` 6.21); ring 4.60 / 10.78. Same in both themes; `scrollWidth` = 360.

**Limits (docs + changelog):** the `lc-select` panel is a CDK overlay on the page, so it keeps the page palette; a hovered unchecked box fills primary-400 (`#84c7d4` 2.33 vs the primary band's `#1f8092` end; hover needs no 3:1); other controls (`lc-switch`, `lc-datepicker`, `lc-combobox`, `lc-number-input`, `lc-search-input` …) keep the page palette → backlog row 082-O2b.

### G. `lc-disclosure` (G-OP28, AC-23…AC-30)

```html
<details class="lc-disclosure lc-disclosure--{outlined|plain} lc-disclosure--{sm|md|lg} [lc-disclosure--grouped]" [attr.open]="open() ? '' : null">
  <summary class="lc-disclosure__summary">
    <h3 class="lc-disclosure__heading">{{ summary() }}</h3>   <!-- @switch over 1–6, HTML allows headings in summary -->
    <lc-icon class="lc-disclosure__chevron" name="chevron-down" size="sm" [decorative]="true" />
  </summary>
  <div class="lc-disclosure__body"><ng-content /></div>
</details>
```

No listener, no `aria-*`; the item reads the group through `inject(DisclosureGroupComponent, { optional: true })` (class `--grouped`, the group's variant wins). Summary layout does not rely on `display:flex` on `<summary>` (old WebKit ignored it): `display:block; position:relative`, chevron absolutely placed.

```
360 px, group outlined, DE (story canvas 328)        1280 px: same, max-width of the story wrapper 640
┌ 1 px --lc-disclosure-border, radius lg 18, surface, elevation-1 ┐
│18│Wer kann meine Daten sehen?            │chevron 20│18│  summary ≥ 44 (md 14+22.5+14 = 50.5)
├──── 1 px divider ─────────────────────────────────────┤
│18│Was kostet LifeCorner nach dem …       │  ⌃      │18│  open: chevron 180°
│18│answer 14/22.4 text-secondary, pad 14 18 16        │
└────────────────────────────────────────────────────────┘
```

| Element | md (sm / lg) | Token |
|---|---|---|
| summary | padding 14 / 18, `padding-inline-end` 18 + 20 + 12 = 50 (sm 13 / 14, end 46; lg 18 / 22, end 54); `min-height` 44; `cursor:pointer`; `list-style:none`; `::-webkit-details-marker {display:none}`; hover bg `--color-surface-hover` | `--size-min-touch-height` |
| heading | `margin:0; font: inherit; font-size` 15 (13 / 17); weight 600; letter-spacing −0.01em; `color: --color-text-primary`; `min-width:0; overflow-wrap: break-word; hyphens: auto; hyphenate-limit-chars: 12 4 3` | as accordion plain title |
| chevron | 20 px, `position:absolute; inset-inline-end` = padding-inline; `top:50%; margin-top:-10px`; `--color-text-secondary`, hover `--color-text-primary`; `details[open] > summary > .lc-disclosure__chevron { transform: rotate(180deg) }`; `@media (prefers-reduced-motion: no-preference) { transition-property: transform; transition-duration: var(--animation-duration-base) }` | |
| body | padding 14 18 16 (sm 10 14 12; lg 16 22 20); 14 px (13 / 15) / 1.6; `--color-text-secondary`; `overflow-wrap: break-word` | as accordion expanded body |
| outlined item | border 1 px `--lc-disclosure-border`, radius `--border-radius-lg`, `--color-surface`, `--elevation-1`; summary corners `calc(var(--border-radius-lg) - 1px)` on top, also bottom while closed (hover fill and ring follow the frame, no `overflow:hidden`) | |
| plain item | no frame; summary and body `padding-inline` 0 (end keeps the chevron room); hover: no fill, heading underline + chevron text-primary | |
| group | host `display:block`; outlined: the frame above on the host, items `--grouped` with no frame and `:host(:not(:first-child))` `border-top` 1 px; corner radii on the first item's summary (top) and the last closed one (bottom); plain: host `border-block` 1 px, same dividers | |
| focus | `summary:focus-visible { outline: 2px solid var(--color-primary); outline-offset: -2px }` (outlined; the outline follows the summary's radius: 17 at the frame corners, square at dividers); plain `outline-offset: 0` with `border-radius: var(--border-radius-sm)` (outside the flush box, not cut by the text). FC: `outline-color: Highlight` | |

### O9. `lc-textarea` message line without a counter (r4 change note: owner 2026-12-08 21:22, build.md obs. 9; pre-existing)

Measured on the r4 build, 360/1280 L (`tmp/story-shots/082/r4d-o9e.log`; prototype = the r4 modifier class added to every footer):

| Field (16 px page) | field → footer | footer top → text top | footer h | host h |
|---|---|---|---|---|
| `lc-input` helper / error (`<p>` 12/18) | 4 | 1 | 20 (min-height) | 93 |
| `lc-textarea` + counter (r4 build) | 8 | 1 | 18 | 153 |
| `lc-textarea` helper / error, no counter (r4 build) | 8 | **6** (inline span on the column's 16/24 strut) | 24 | 159 (157 *Feedback Form*) |
| same, prototype | 8 | **1** | 18 | **153** (151) |

| # | Decision |
|---|---|
| 1 | Move `font-size: var(--font-size-xs)` onto `.lc-textarea-messages` itself (every footer). Remove the r4 rule `.lc-textarea-footer--with-count > .lc-textarea-messages` and the `[class.lc-textarea-footer--with-count]` binding: unreleased, it would become a class that does nothing (one rule per thing). SCSS comment: 3.59 (082 N-3, obs. 9), the column's own strut put the text 6 px below the footer top (lc-input: 1). |
| 2 | Result: the helper or error text sits 1 px below the footer top in every `lc-textarea`, as in `lc-input`; without a counter the footer is 24 → 18 and the host 6 px shorter (inside an `lc-hero`: 22.39 at 360 / 28.8 at 1280 → 19.19). With a counter nothing changes against r4. Colours, FC, `role="alert"`, ids, `aria-describedby` unchanged. |
| 3 | Kept (not obs. 9): the textarea's field → footer gap 8 (`--lc-density-gap-sm`, the same gap as its label → field) vs 4 in `lc-input`, and `lc-input`'s 20 px footer min-height. Narrowing the gap moves every textarea, counters too: review r4 nit N-4 (backlog). |
| 4 | `textarea.footer-align.spec.ts`: the messages column computes/pins `--font-size-xs` with and without a counter; the class assertions go (stated reason: obs. 9 makes the rule unconditional). Changelog N-3 entry: replace „Without a counter nothing changes“ with the row-2 values; DOM note about the class goes. |

### O13. `lc-avatar` status in the accessible name (r5 change note: owner 2026-12-09 00:32, build.md obs. 13; pre-existing since the status dot)

Today (`avatar.component.html:33–37`): the box is `role="img"` with `aria-label` = `alt` ‖ `name` ‖ „Avatar“; the dot `<span>` carries `aria-label="online status"` without a role. An author `aria-label` on the `img` is its whole name and an `img`'s children are presentational, so the status is **never announced** (WCAG 1.3.1 / 4.1.2); axe `aria-prohibited-attr` in every status story (r7: *Status Variants*, *Team List*; *Online Status* and *Busy Status* have it too).

| # | Decision |
|---|---|
| 1 | The dot is visual only: remove `[attr.aria-label]` from `.lc-avatar__status`, add `aria-hidden="true"`. Classes, size, colours, border and position unchanged. |
| 2 | The status joins the box's name: `aria-label` = `<alt ‖ name ‖ 'Avatar'>, <status word>` („David Park, online“, „Lena Brandt, abwesend“), comma form (no parentheses). Without `status` the name is exactly as today. A protected `accessibleName` computed feeds the template; the public `ariaLabel()` keeps returning `alt ‖ name ‖ 'Avatar'` (no change for code that reads it). |
| 3 | New input `statusLabels` (§2), the `lc-state-strip` `stateLabels` pattern: `Partial<AvatarStatusLabels>` over `DEFAULT_AVATAR_STATUS_LABELS` = `{ online: 'online', offline: 'offline', away: 'away', busy: 'busy' }`. German (JSDoc + story): `{ online: 'online', offline: 'offline', away: 'abwesend', busy: 'beschäftigt' }`. |
| 4 | `decorative`: unchanged (no role, no name, `aria-hidden` on the box), so the status is hidden with it; the `status` JSDoc says „with `decorative`, put the status into the control's own name“. No live region: a status change updates the name, read when the avatar is next reached (presence is not urgent). |
| 5 | Visuals and default rendering: O13 itself changes no pixel (ARIA only); the DOM changes only for avatars with a `status` (name + ", word", dot `aria-hidden`). Not an API break: the old label was never exposed. No kit component passes `status` to `lc-avatar` (grep). The dot's look changes through X-1 (below), built in the same pass. |
| 6 | Tests (`avatar.component.spec.ts`, existing assertions unchanged): name „John Doe, online“ per status; `statusLabels` DE → „John Doe, abwesend“; partial labels fall back to English; dot has `aria-hidden="true"` and no `aria-label`; `decorative` + `status` → no role, no `aria-label`; no `status` → „John Doe“. Changelog Fixed: the status is now announced (obs. 13, WCAG 4.1.2), new `statusLabels`. |

### X-1. `lc-avatar` status dot: visible, ≥ 3:1, a shape per status (owner 2026-12-09 01:06; review r5 X-1; pre-existing)

Today (measured `tmp/story-shots/082/x1-probe.log`, 1280 L): the dot sits at `right/bottom: 0` **inside the box's own `overflow: hidden` + `border-radius: 50%`**, so the disc clips it: at lg only a 4.5 px sliver of the 12 px dot shows (it reaches 7.46 px past the circle). Light inks fail 1.4.11 (online 2.72, away 2.25 vs the white ring) and the four statuses differ by hue only (1.4.1; in forced colours all four are the same Canvas dot). Prototype: `tmp/story-shots/082/x1/proto.css` injected by `x1/m1.js` (1×) / `x1/m4.js` (zoom 4) into the real stories; shots `x1/p2` (360/1280 L/D), `x1/zoom`, `x1/fc` (forced colours).

| # | Decision (all in `avatar.component.scss`; template, DOM and API unchanged) |
|---|---|
| 1 | **Unclip:** `.lc-avatar--with-status { overflow: visible; }` (the class exists, `avatar.component.ts:238`). Image (`border-radius: 50%` / `inherit` on square), initials and person glyph need no clip; only status avatars change. The dot keeps `right: 0; bottom: 0` and stays round on `--square`; it now shows whole, overlapping the disc's edge (the original intent). |
| 2 | **Sizes** (border-box, ring = border; interior ≥ 6 px so the shape reads at 1×): xs `0.5rem` / 1 px (was 6), sm `0.625rem` / 1.5 px (was 8), md `0.75rem` / 2 px (was 10), lg `0.875rem` / 2 px (was 12), xl `1.125rem` / 2 px (was 16). Initials clear the dot at every size (proto 360/1280). |
| 3 | **Two private vars** on `.lc-avatar__status`: `--_lc-avatar-dot` (ink) and `--_lc-avatar-dot-gap: var(--color-surface)` (ring + cut-outs); `border: <w> solid var(--_lc-avatar-dot-gap)`; `background` (shorthand, replaces `background-color`) per status. No public hook. |
| 4 | **online** `--_lc-avatar-dot: var(--color-text-success)`; `background: var(--_lc-avatar-dot)` — solid disc. |
| 5 | **away** `var(--color-text-warning)`; `background: radial-gradient(circle at 20% 20%, var(--_lc-avatar-dot-gap) calc(34% - 0.5px), transparent calc(34% + 0.5px)), var(--_lc-avatar-dot)` — crescent (bite top-left). |
| 6 | **busy** `var(--color-error-500)` (unchanged); `background: linear-gradient(var(--_lc-avatar-dot-gap), var(--_lc-avatar-dot-gap)) center / 64% 30% no-repeat, var(--_lc-avatar-dot)` — disc with a bar (do-not-disturb). |
| 7 | **offline** `var(--color-text-tertiary)` (unchanged); `background: radial-gradient(circle closest-side, var(--_lc-avatar-dot-gap) calc(50% - 0.5px), var(--_lc-avatar-dot) calc(50% + 0.5px))` — hollow ring. |
| 8 | **Forced colours** (after the modifier rules, so it wins at equal weight): `@media (forced-colors: active) { .lc-avatar__status { forced-color-adjust: none; --_lc-avatar-dot: CanvasText; --_lc-avatar-dot-gap: Canvas; } }` — the shapes survive (gradients would be forced to `none` otherwise); proto `x1/fc`: four distinct white shapes on black. |
| 9 | Square, member colours (`--lc-avatar-bg`), images, `ring`: unchanged; the dot's ring separates it from any disc. Known limit: in dark the `--color-surface` ring (#101c26) shows as a faint halo where the dot passes the circle on the page `#0a121b` (1.08:1, decorative; same as before for the visible part). At xs (24 px) the crescent is 2–3 device px at 1×; legible from 2×. |
| 10 | Tests: new `avatar.status-dot.spec.ts` (sass-compiled `avatar.component.scss`, as `button.hero-ring.spec.ts`): `--with-status` → `overflow: visible`; the five sizes; each modifier's ink token and its `background` layers (radial at 20% 20% / linear 64% 30% / radial closest-side); the FC rule after the modifiers. `theme-contrast.spec.ts` new block „Component pairings of 3.59 (request 082 X-1)“: the four inks vs `--color-surface` and `--color-background` ≥ 3 in both palettes. Changelog: Fixed (X-1, WCAG 1.4.1 + 1.4.11) + **Compatibility: visual change** for avatars with a `status` (dot whole, larger, darker light inks, a shape per status), no API break. |

### N-5. Raw grey borders in stories (owner 2026-12-09 01:06; review r5 N-5)

Every border declaration in `src/lib/**/*.stories.ts` with a raw grey (`#ccc`, `#ddd`, `#eee`, `#e2e2e2`, `#e5e7eb`, `#d1d5db`/`#D1D5DB`, `#f0f0f0`, `#f3f4f6`; `border`, `border-top|right|bottom|left`, solid or dashed) → **`var(--color-border)`** (L `#d7ebef`, D `rgba(132,199,212,.14)`): decorative dividers and layout-demo outlines, both themes. My grep finds 76 (`border(-[a-z]+)?: *[0-9.]+px (solid|dashed|dotted) #…`; review r5 counted 58 with a narrower pattern): after the change the grep for those hexes on border declarations is 0. Coloured demo borders (`#2196f3`, `#4caf50`, `#9c27b0`, `#e91e63`, `#ff9800`, `#ffc107`, `#009688`, `#4f8ef7`; 8) stay: they are the demo's content. No library file changes.

## 4. States

| State | Footer row | Header | Hero rings |
|---|---|---|---|
| default / hover | as `.footer__link` today (ink → primary ink + underline; `current` 600 + 2 px underline) | as today | at rest unchanged |
| focus-visible | 2 px `--color-primary-500` ring, offset 2 (as today) | ring as today, on the visible copy | §3 D |
| active / disabled | links have none | — | ring kept; disabled can't focus |
| loading | — | — | focused loading button opaque in the hero |
| empty | no sections → no `<nav>`, only the bottom line; no copyright and no content → `.footer__bottom` hidden | no `navItems` → neither copy rendered (AC-14) | — |
| overflow | DE labels wrap per link; `overflow-wrap:anywhere` from `.footer__sections` breaks a word wider than the line (200 % at 320 px); © wraps under the links when the row is full | nav list wraps line by line (unchanged) | `--lc-btn-overflow-wrap:anywhere` already set on body/footer (3.56) |
| hover + focus | — | — | ghost on a light-theme band: hover fill `#f3f4f6` vs white gap 1.10 (outline still ≥ 4.58 on the band); limit L-D1, use `inverse-ghost` there |
| O2 band content | rest: ink on the band (outline on glass); hover: outline inverted (ink fill, gap-colour text), ghost glass, link underline; active: outline `brightness(.92)`, ghost glass; pressed: light pressed look; disabled: the button's opacity (exempt); field: light palette, error = ink text + red border | — | — |
| G disclosure | closed (default) · hover: fill `--color-surface-hover` (plain: underline), chevron text-primary · focus-visible: ring · open: chevron 180°, body shown · no disabled/loading/empty states (native `<details>` has none; an empty body is the consumer's) · overflow: long DE question wraps (hyphens with `lang`, `break-word` otherwise) beside the 50 px chevron room; long answers wrap; many items: the group just grows | | |

## 5. Theming (all values floored, WCAG formula, `scratchpad` Node runs 2026-12-08)

| Element | Light | Dark | Contrast |
|---|---|---|---|
| footer ring `--color-primary-500` on default bg / neutral / primary / dark variant | #208497 on #fff / #f3f4f6 / #071a1f / #0c1722 | #84c7d4 on #0a121b / #111d26 / #071a1f / #0c1722 | L 4.36 / 3.96 / 4.08 / 4.14 · D 9.95 / 9.04 / 9.43 / 9.55 (≥ 3) |
| footer inks | unchanged per variant (text-secondary 6.87 L / 12.17 D on the page, dark #93a4ad 7.02, primary-300 on primary-900 11.16) | | as 3.11+ |
| band ring outline (white / neutral-800) | white vs 9 dark bands ≥ 4.58 (accent-purple), aurora 6.21, grid 5.20; neutral-800 vs pastels ≥ 10.57 | same (bands are fixed) | ≥ 3 |
| white gap vs fills (rest / hover / active) | secondary 4.61 / 7.14 / 11.37 · danger 8.39 / 12.58 / 12.58 · info 6.17 / 10.15 · outline hover (primary-600) 6.21 · primary 6.21 / 9.13 / 13.17 | secondary 4.61 / 3.11 / 7.14 · danger 8.39 / 6.21 / 12.58 | ≥ 3 |
| warning: `#111827` gap vs `#e1a040` · white outline vs dark bands · `#111827` vs pastels | 7.85 · ≥ 4.58 · ≥ 12.77 | same | ≥ 3 |
| surface ring: `#111827` vs white card · white vs dark card `#101c26` · white vs bands (media on the band) · two tones | 17.73 · — · ≥ 4.58 · 17.73 | — · ≥ 15 · ≥ 4.58 · 17.73 | C40 (≥ 9 between tones) |

| O2 ink on the band (ghost, link, labels, outline border) · on glass (outline, ghost hover) · outline hover | white vs 9 dark bands ≥ 4.58, aurora 6.21, grid 5.20; `#1f2937` vs pastels ≥ 10.57 · ≥ 6.41 / ≥ 12.55 · `#111827` on white 17.73, white on `#1f2937` 14.67, active 14.88 / 15.24 | same (literal ink; before in dark: light band 1.00–1.46) | ≥ 4.5 |
| O2 pressed on the band (literal light values) | text `#144f5b` on `#e0f1f4` 7.85, on hover `#c1e3e9` 6.71; tint vs dark bands ≥ 3.94; border `#1a6a79` vs pastels ≥ 4.47 | same (was 3.34 / 1.03) | ≥ 4.5 / ≥ 3 |
| O2 field (light palette) | `#f9fafb` vs dark bands ≥ 4.38; border `#6b7280` vs pastels ≥ 3.48, vs field 4.62; focus `#208497` vs field 4.17 | same (was 1.08 / 1.77) | ≥ 3 |
| O2a (r2) texts / `*` · fill · checked border · box ring | ink as O2 (≥ 4.58 / ≥ 10.57) · `#fff` ≥ 4.58, `#f9fafb` ≥ 4.38 on dark bands, `#6b7280` ≥ 3.48 on pastels · ink · ink | same (light palette + literal ink; before 1.00–4.22) | ≥ 4.5 / ≥ 3 |
| G summary · body · chevron · ring (on `--color-surface` card / page bg) | `#111827` 17.73 · `#4b5563` 7.55 · 7.55 · `#208497` 4.36; on hover `#f3f4f6`: 16.11 · — · 6.86 · 3.96 | on `#101c26`: 15.85 · 11.15 · 11.15 · `#84c7d4` 9.12; page `#0a121b`: 17.28 · 12.16 · 12.16 · 9.95; hover 14.17 | 4.5 / 3; dividers decorative (as the accordion's) |
| X-1 status dot vs its ring `--color-surface` (Node, floored) | online `#5f7150` **5.29** (was `#8ea475` 2.72) · away `#855a22` **6.02** (was `#e1a040` 2.25) · busy `#9d0e0e` 8.39 · offline `#5c6672` 5.83; vs disc `#f3f4f6` ≥ 4.81 | online `#a9bb93` 8.40 (was 6.34) · away `#e1a040` 7.65 (was `#f1d3a7` 12.01) · busy `#f7a1a1` 8.68 · offline `#93a4ad` 6.70; vs page `#0a121b` ≥ 7.31 | ≥ 3 (1.4.11); the cut-outs (bite, bar, hole) are the same pair; FC CanvasText/Canvas |

No new tokens. `#111827` is `$color-neutral-900` (as the inverse rings), white is `var(--color-neutral-white)` (same in both themes).

## 6. Accessibility

- **Footer row:** one `<nav aria-label=navAriaLabel>` with one `<ul>`; no headings (section titles are not rendered; they'd announce a heading for a 4-link row). Links keep `aria-current`, `rel`, the sr-only external hint and the decorative icon. 44 px high targets; widths ≥ 49 px. Focus order = visual (row by row; © isn't focusable).
- **Header:** focus and reading order = visual at every width (AC-12); exactly one nav landmark exposed at a time (`display:none` copy). `aria-label`s unchanged. `[slot=middle]` keeps its place right after the visible inline nav from 1024 px; below 1024 px it is on row 1 and comes before the end group and the row nav — this changes the 3.45 “middle after nav” order **only at two-row widths, because there the nav is visually after it (WCAG 2.4.3 wins; stated reason for AC-13)**.
- **Hero rings:** 2.4.7 / 1.4.11 per §5; forced colours `Highlight`; prerendered (CSS only).
- **O2:** 1.4.3 for every text on the band (§5); 1.4.11 for the field on the band; pressed keeps its 2 px border; forced colours: the UA forces text and fills (no rule needed); no change to the accessibility tree.
- **G:** native semantics only: `<summary>` is the button (expanded state from the UA), its name = the question; the `hN` inside keeps the question in the heading outline (HTML allows headings in `<summary>`). Enter/Space/click toggle in every engine without JS; browsers' find-in-page opens a closed item. Focus order = DOM; summary ≥ 44 px and full width; ring §3 G; FC `Highlight`; the chevron is `aria-hidden` (`decorative`). No `aria-expanded`/`aria-controls` (they would duplicate the native state).
- **Reduced motion / forced colours:** no change (B adds no motion; footer/header colours unchanged).
- **X-1:** 1.4.1 — the status is told by shape (solid / crescent / bar / hollow, the presence convention of chat apps) and by the accessible name (O13); 1.4.11 per §5; forced colours keep the shapes (§3 X-1 row 8). The dot stays `aria-hidden`, not a target, no motion.

## 7. Texts

No new built-in strings. Stories use DE: „Impressum“, „Datenschutz“, „Kontakt“, „LinkedIn“ (external, hint „(öffnet in neuem Tab)“), nav label „Rechtliches und Kontakt“, „© 2026 LifeCorner“; EN in the variants story („Legal notice“, „Privacy“, „Contact“, „LinkedIn“, „Legal and contact“, „(opens in a new tab)“).

O2: none. G: no built-in strings (the chevron is decorative). Story texts: EN „Frequently asked questions“ with six questions („Who can see my data?“, „What does LifeCorner cost after the beta?“, „Do I need to connect my bank?“, „Can I use it with my partner?“, „Where are my data stored?“, „How do I delete my account?“); DE the same six („Wer kann meine Daten sehen?“, „Was kostet LifeCorner nach der Beta?“, „Muss ich mein Bankkonto verbinden?“, „Kann ich es mit meiner Partnerin oder meinem Partner nutzen?“, „Wo werden meine Daten gespeichert?“, „Wie lösche ich mein Konto?“); long-word story „Datenschutzgrundverordnungskonformitätsprüfung“ in the question and „Haushaltsbuchkategorienverwaltungseinstellungen“ in the answer, `lang="de"` on the wrapper.

## 8. Stories

| Story | Expected ID | Args / content | Shows |
|---|---|---|---|
| Footer: Row | `layout-footer--row` | fullscreen, `layout="row"`, `variant="dark"`, `compact` true (ignored), 1 section, 4 DE links (LinkedIn `external`, `rel="me"`), © | AC-1–4, the life-os footer |
| Footer: Row Variants | `layout-footer--row-variants` | fullscreen, default / primary / dark / neutral, EN, „Contact“ `current` | AC-4 inks and rings per variant |
| Footer: Row Gutter | `layout-footer--row-gutter` | wrapper `style="--lc-density-padding-lg: 40px"` around an `lc-header` (sm, no nav) and the row footer | AC-5: link text x = logo x = 40 |
| Footer: Row Large Text | `layout-footer--row-large-text` | as `links-large-text` (200 %), DE | AC-7, no sideways scroll at 320/360 |
| Header: Tab Order on Two Rows | `navigation-header--tab-order-on-two-rows` | 3 headers, DE: nav + end (lang, CTA); nav + `[slot=middle]` + end; `contextPlacement="below"` + nav | AC-12, AC-13 |
| Hero: Focus Ring on Every Variant | `layout-hero--focus-ring-on-every-variant` | aurora band and `variant="light"` primary band; body row with all 11 variants (`a[lcButton]` + one `lc-button`), DE | AC-15 (Tab through in the story view) |
| Hero: Focus Ring on Surfaces | `layout-hero--focus-ring-on-surfaces` | accent-purple band: `[hero-media]` with primary + secondary directly on the band and an `lc-card` with primary + outline; body with a white `div[hero-surface]` card (primary, ghost); `[hero-footer]` with an `lc-next-step-card` | AC-16, AC-17 |
| Hero: Settled on Load | `layout-hero--settled-on-load` | aurora lg, DE: 14 `lc-chip variant="quiet"`, `lc-input size="lg"` („E-Mail-Adresse“), primary `a[lcButton]` „Auf die Warteliste“, `lc-button variant="link" [inline]="true"` „So funktioniert's“ | AC-8 repro |

| Hero: Text on the Band (O2) | `layout-hero--text-on-the-band` | aurora (`grid`) and `variant="light"` primary band, DE; body: outline, outline `tone="primary"`, ghost, link, `inline` link in a sentence, pressed outline + pressed ghost (`ariaPressed`), disabled ghost; an `lc-input` „E-Mail-Adresse“ `required` with `helperText`, one with `error` and `showCharCount`; `[hero-footer]` with an `lc-card` holding an outline + ghost (stays page palette) | O2 rest values; hover by pointer in the review |
| Hero: Fields on the Band (O2a, r2) | `layout-hero--fields-on-the-band` | export `FieldsOnTheBand`; aurora (`grid`) and `variant="light" color="primary"` band, DE, `lang="de"`: `lc-textarea` „Nachricht“ `required`, `helperText` „Höchstens 200 Zeichen.“, `maxLength` 200, `showCharacterCount`; `lc-select` „Thema“ `required`, `placeholder` „Thema wählen“ (r3, deviation 5), 3 options, `helperText`; `lc-checkbox-group` legend „Was interessiert dich?“ („Finanzen“ checked, „Verträge“), `helpText`; `lc-checkbox` „Ich stimme der Datenschutzerklärung zu“ `required`, `error` + `errorMessage` „Bitte stimme zu, um fortzufahren.“; `lc-radio-group` legend „Wie dürfen wir dich erreichen?“ („E-Mail“ checked, „Telefon“); `[hero-footer]` `lc-card` with one checkbox (stays page palette). `TextOnTheBand` text and hero JSDoc drop „Other fields … keep the page palette“ | O2a rest values, focus by Tab in the review |
| Hero: Focus Ring on Every Variant (N-1) | unchanged ID | story text gains: „Outline, ghost and link take the band's ink at rest (3.59, O2); the inverse variants are made for the dark bands.“ | N-1 |
| Disclosure: Default | `components-disclosure--default` | `summary` „Who can see my data?“, md, outlined, closed, EN answer with a link | AC-23, AC-24, AC-27 |
| Disclosure: Open | `components-disclosure--open` | `[open]="true"`, DE | AC-25, AC-26 (chevron 180°, no load transition) |
| Disclosure: Sizes | `components-disclosure--sizes` | sm / md / lg, EN | 44 px floor in sm (45.5), type per size |
| Disclosure Group: FAQ (DE) | `components-disclosure--faq-group` | `lc-disclosure-group` outlined, 6 DE questions (§7), second open, wrapper `max-width: 640px`, `lang="de"` | AC-28 at 360/1024/1280; the life-os FAQ |
| Disclosure Group: FAQ (EN) | `components-disclosure--faq-group-english` | same, EN | AC-29 EN |
| Disclosure Group: Plain | `components-disclosure--plain-group` | `variant="plain"` group, 4 DE items, under an `h2` in the text column | dividers only, flush with the heading |
| Disclosure: Long German Words | `components-disclosure--long-german-words` | §7 words, `[open]="true"`, `lang="de"`, in a group | AC-29 wrap, no sideways scroll at 360 |
| Avatar: Status Labels (DE) (O13) | `data-display-avatar--status-labels-de` | export `StatusLabelsDe`; wrapper `lang="de"`, 4 rows as *Team List* (lg avatar + visible name), „Lena Brandt“ online, „Jonas Weber“ abwesend, „Aylin Demir“ beschäftigt, „Tom Ek“ offline, `[statusLabels]` DE (§3 O13 row 3); description: the status word follows the name in the avatar's accessible name | O13 names in DE, axe 0 |
| Avatar: *Status Variants*, *Team List*, *Online Status*, *Busy Status* | unchanged IDs | unchanged; the `status` argType description gains „announced after the name (`statusLabels`)“; new argType `statusLabels` (object, `table.defaultValue` `{}`) | O13 English names; X-1 dots (raster changes, §9) |
| Avatar: Status Sizes (X-1) | `data-display-avatar--status-sizes` | export `StatusSizes`; a grid with a column per status (header text „Online“, „Away“, „Busy“, „Offline“) and a row per size xs–xl, then a row of lg `shape="square"`, a row of lg with `--lc-avatar-bg: var(--color-member-3); --lc-avatar-color: var(--color-on-member)` (review r6 change note, deviation 14: a consumer bg needs its ink, axe), a row of lg images (the *Image Sizes* source); every avatar has a `name`; description: each status has its own shape and holds 3:1 in both themes | X-1 sizes, shapes, square/member/image, FC |
| N-5 stories | unchanged IDs | border colours only (§3 N-5) | no near-white lines in dark |

Story IDs come from the export names: `Row`, `RowVariants`, `RowGutter`, `RowLargeText`, `TabOrderOnTwoRows`, `FocusRingOnEveryVariant`, `FocusRingOnSurfaces`, `SettledOnLoad`, `TextOnTheBand`; disclosure (one file `disclosure.stories.ts`, `title: 'Components/Disclosure'`, both components in `moduleMetadata`): `Default`, `Open`, `Sizes`, `FaqGroup`, `FaqGroupEnglish`, `PlainGroup`, `LongGermanWords`; argTypes `summary`, `headingLevel`, `open`, `variant`, `size` with descriptions and defaults. Each argType of the new `layout` input gets a `description` and `table.defaultValue` `'columns'`. New hero stories put `--lc-btn-overflow-wrap: anywhere` where rows sit outside `.hero__body` (memory 077 r1), and check 200 % at 320/360.

## 9. Verification

Baselines (main a41402c, Storybook rebuilt 2026-12-08): `tmp/story-shots/082/baseline` — 36 header + 10 footer stories at 360/768/1024/1280 L/D, 27 hero + 36 button + 15 button-link stories at 360/1280 L/D (800 ms wait); O-1: 15 stories at 360/1280 L/D (`baseline-o1.log`, 60 shots). Before measures: `082/proto-footer.log`, `082/header-before.log`. **O2 (branch 6ca4105, Storybook of the build):** `tmp/story-shots/082/baseline-o2` — the 3 new hero stories at 360/1024/1280 L/D (18) + `ids-o2-guard.txt` 16 stories at 360/1280 L/D (64); scan of all 141 stories with an `lc-hero` in `o2-scan.log`. G is new: no baseline; reference `g-acc.log` (accordion FAQ: header 50.5, 15/22.5/600, body 14/22.4, radius 18, gap 8).

| AC | How | Expected |
|---|---|---|
| AC-1 | jest: `layout="row"` renders one `nav[aria-label]`, one `ul.footer__links--row`, no `h2–h6`, all links of all sections in order; `compact` + row → no `footer--compact`; story | 1 landmark, 0 headings |
| AC-2 | `layout-footer--row` at 360/768/1280/1600, `--measure` rects | © top = links' row-1 top + 13 and right edge = width − 24 from 768; below 768: © x = 24, top = last link bottom + 8 |
| AC-3 | same | 360: 2 link rows (3 + 1); 1280/1600: 1 row; footer height 77 (± 1) from 768, 147 at 360 |
| AC-4 | `row-variants`, focus each link in `--measure`: outline 2 px, colour, contrast vs computed bg | §5 values; 44 px heights; `rel="me"`, `target="_blank"`, hint text, icon present |
| AC-5 | `row-gutter` (r1: wrapper also sets `--lc-density-padding-md: 20px`) at 360/768/769/1280; `row` at 360/1280 | first link text x = © x = logo x: 20 at 360/768, 40 at 769/1280; `row` 16 / 24 (± 0.5) |
| AC-6 | `--compare=tmp/story-shots/082/baseline` over the 10 footer stories; footer specs unchanged | 80 identical |
| AC-7 | compat `probe-359.ts` with a row footer; `EXPECT_IN_HTML`: `class="footer footer--dark footer--bordered footer--row"` + `footer__links--row`; `row-large-text` at 320/360 | regex matches; `scrollWidth` = width |
| AC-8 | `node tools/agents/webkit-check.mjs --check=load --browsers=chromium,webkit` on `layout-hero--settled-on-load` (360 DE, 1280; light/dark) and `--serve=<life-os dist> --path=/de/` | 0 `transitionrun` from navigation to load + Angular stable + 2 frames + 1 s |
| AC-9 | same script, control step: hover the primary CTA | ≥ 1 transition, `background-color` 150 ms (as today) |
| AC-10 | AC-8 on the prerendered, JS-free life-os dist; global reduced-motion and FC rules untouched (grep) | 0; no diff in `_utilities.scss` |
| AC-11 | `sizes-animation.mdx` § “Transitions on load” + changelog (Compatibility/Fixed note, no API) | present |
| AC-12 | `tab-order-on-two-rows` + `public-site-with-short-labels` at 360/640/768/1023/1280: walk Tab (CDP key events) from the page start, record rect top/left per stop | order sorted by (row, left) equals Tab order at all 5 widths; r1: also `context-below`, `context-badge` and the third header of `tab-order-on-two-rows` at 360/640/641/1280 → 0 out of order; `--compare` of the 36 header stories against the baseline stays 288 identical |
| AC-13 | Assertions that change, each for the stated reason “the nav exists twice; the row copy follows the end group (AC-12)”: `header.middle-slot.spec.ts` l. 60/67 (children gain a trailing `lc-header__nav`), `header.phone-end-slot.spec.ts` l. 110 (DOM lists both copies: assert the inline copy's order before the end group and the row copy's after it), `header.public-site.spec.ts` l. 76/90 (scope to `nav.lc-header__nav--inline`, plus: both copies hold the same links and `aria-current`). `header.large-text.spec.ts` l. 112 passes unchanged (first copy). New jest: no `navItems` → no nav at all; `aria-label`s equal on both | specs green |
| AC-14 | `--compare` over the 36 header stories at 4 widths L/D | 288 identical (the DOM move is invisible) |
| AC-15 | jest (as `button.hero-ring.spec.ts`, from the compiled hero CSS): ink vs 18 bands + aurora, gap vs every fill/hover/active in both themes, warning pair; story `--measure` reads outlineColor/boxShadow per variant | §5 values, all ≥ 3 |
| AC-16/17 | `focus-ring-on-surfaces`, 360/1280 L/D, focus each button: computed outline `rgb(17,24,39)`, shadow `rgb(255,255,255) 0 0 0 3px` in media/cards; band rule in body | §5; no white-on-white |
| AC-18 | `--compare` hero + button + button-link (312 shots) incl. `layout-hero--primary-action-focus` (focused by play); `button.hero-ring.spec.ts` unchanged | 312 identical |
| AC-19 | 360/1280 + `--forced-colors` run of the two ring stories; compat probe has a hero with a card + button | `Highlight`, no box-shadow |
| AC-20 | grep of 5.21, 13.18, 14.68, 7.56, 8.87 in 080 `design.md` (done: only „warning 13.18“ remains, a correctly floored pastel value), `button.component.scss` comment (13.18 → 13.17), the comments of `button.hero-ring.spec.ts` (“design §5 rounds …” → “floored since 082”), button/hero stories and the 3.58.1 changelog entry | no rounded value |
| AC-21 | `webkit-check.mjs --check=focus` (WebKit; Chromium as control): `feedback-modal--return-focus-to`, `feedback-modal--initial-focus`, `feedback-confirmdialog--return-focus-to`, `feedback-confirmdialog--initial-focus-cancel-de`; desktop 1280 (click) and phone 360 (`hasTouch`, tap); each trigger × close path (×, Escape, backdrop, footer buttons) | `activeElement` = the trigger's `<button>` after close; initial focus = „Abbrechen“ `<button>`; table per story in build.md with the WebKit version |
| O-1 pins | new jest `src/styles/transition-lists.spec.ts`: compiles every `src/lib/**/*.scss`; 0 matches of `transition(-property)?:\s*all\b`; each of the 27 selectors has the list, duration and timing of §1 O-1 (the four media rules: duration 10ms only); `button.styles.spec.ts` unchanged | green |
| O-1 nothing else | build.md: (a) `git diff -U0 a41402c --` the 12 SCSS files: every changed line that doesn't name `transition` is a comment; (b) sass-compiled CSS of each file at a41402c vs branch, with `transition*` declarations stripped: identical | 12/12 identical |
| O-1 at rest | `--compare=tmp/story-shots/082/baseline` over the 15 stories of `baseline-o1.log` (input default/sizes/disabled/with-error, checkbox, radio, date-range-picker, datepicker, password, select, textarea, verification-code, stepper, gallery with-categories, nc default), 360/1280 L/D | 60 identical |
| O-1 late CSS | the probe above on the same 13 stories at 360 L (paste inline) | every element transitions only longhands of its list (P: color, background-color, 4 border-*-color, box-shadow; M/O as listed); 0 radius/width/margin/padding/font/outline |
| O2 | new jest `hero.band-ink.spec.ts` (compiled hero CSS + `_theme-light.scss`, as `button.hero-ring.spec.ts`): rules 1–7 present with the §3 O2 selectors, the `N` exclusion on each, and the §5 grid computed from the parsed band stops (ink, glass, hover, pressed, field) in both themes; `theme-modes.spec` list unchanged (own block) | green, every value ≥ §5 |
| O2 stories | `text-on-the-band`, `focus-ring-on-every-variant`, `settled-on-load` at 360/1280 L/D, `--measure` as `tmp/story-shots/082/o2-proto.js` without the injection (contrast of each band element vs the parsed stops) | §3 O2 prototype values (aurora 8.17 / 6.21 / 6.21 / 6.21; light band 13.30 / 12.03 / 12.03; dark field 5.94) |
| O2 unchanged | `--compare=tmp/story-shots/082/baseline-o2` over `ids-o2-guard.txt` (16 stories with an `lc-hero` from chip, area-map, note, character, device-frame-notes, header, icon; 360/1280 L/D) and `layout-hero--focus-ring-on-surfaces` (360/1024/1280 L/D); plus the AC-18 compare (hero/button/button-link, 312) | 64 + 6 identical; 312 identical |
| O2 changed | `focus-ring-on-every-variant`, `settled-on-load` vs `baseline-o2` | differ only where §3 O2 says (open ≤ 4 shots) |
| O2a (r2) | `hero.band-ink.spec.ts` extended: rules 8–12 with `N`, the weights of §3 O2a (each above the component rule it overrides), FC rule 11; `FIELD` pin → the widened rule 7 (stated reason: O2a). `fields-on-the-band` at 360/1280 L/D `--measure` (contrast vs the parsed stops, as O2), focus each checkbox/radio input (wait 200 ms) | §3 O2a after-values; ring = ink; `scrollWidth` = width; axe 0 |
| O2a unchanged | `--compare=tmp/story-shots/082/baseline-o2a` (16 textarea/select/checkbox/radio stories, 360/1280 L/D, no hero; `baseline-o2a.log`) + the O2 guards (`baseline-o2`: 64 + 6; `text-on-the-band` vs `r2/new`) | 64 + 70 identical; `text-on-the-band` identical |
| O9 (r4) | `--measure` as `tmp/story-shots/082/r4d-o9e.log` (no class toggle) on every textarea story + `fields-on-the-band` + the 3 input stories with textareas, 360/1280 L/D; `--compare` against `tmp/082/r4/baseline` | every message text 1 px below its footer top; counter-less footers 18 (hero 19.19), host −6 (hero −3.2 / −9.61); with-counter fields and every story without a counter-less message identical; axe 0 in `helper-and-counter-de` |
| O13 (r5) | `--compare` against `tmp/story-shots/082/baseline-o13` (21 stories: all 17 avatar, avatar-group default + member-row, list with-avatars, header avatar-trigger-names; 360/1280 L/D) with `--axe` and the measure of `baseline-o13.log` (per `.lc-avatar`: role, aria-label, aria-hidden, dot aria-label/aria-hidden); plus `status-labels-de` | 68/84 identical; the 16 shots of *Online Status*, *Busy Status*, *Status Variants*, *Team List* differ by X-1 only (checked in the X-1 row); status avatars `img` / „<name>, <word>“, dot `null/true`; every other avatar's line = baseline; axe 0 in all (was `aria-prohibited-attr` in the status stories); DE story names „…, abwesend“ / „…, beschäftigt“ |
| X-1 pins | `avatar.status-dot.spec.ts` + the `theme-contrast.spec.ts` block (§3 X-1 row 10) | green; inks ≥ §5 values |
| X-1 stories | `status-sizes`, `status-variants`, `team-list`, table `with-badges-and-avatars` at 360/1280 L/D, `--axe`, `--measure` as `tmp/story-shots/082/x1/measure.js` without the injection (per dot: size, right/bottom offset, computed `backgroundColor`, `borderTopColor`/width; box `overflow`); one `--forced-colors` run of `status-sizes` at 360 L/D | widths 8/10/12/14/18, offsets 0, box `visible`; inks L `rgb(95,113,80)` / `rgb(133,90,34)` / `rgb(157,14,14)` / `rgb(92,102,114)`, D `rgb(169,187,147)` / `rgb(225,160,64)` / `rgb(247,161,161)` / `rgb(147,164,173)`, ring = `--color-surface`; shapes as proto `x1/p2` + `x1/fc` (open ≤ 4 shots); axe 0 |
| X-1 changed / unchanged | `--compare=tmp/story-shots/082/baseline-x1` (6 status stories: avatar online-status, busy-status, status-variants, team-list; table with-badges-and-avatars, enterprise-users; 360/1024/1280 L/D, 36 shots, `baseline-x1.log`, branch 9869792); the O13 compare above for every avatar without a status | 36 differ only at the dots (open ≤ 2); O13 compare 68 identical |
| N-5 | grep of the §3 N-5 hexes on border declarations in `*.stories.ts`; `--axe` + shots of *Card Layout* and *In Table Context* at 1280 D | 0 matches; 1 px lines in the `--color-border` tone, axe 0 |
| AC-23 | jest: `<details>`/`<summary>` rendered, no `aria-expanded`, `aria-controls`, `(click)` (template grep); compat: a page with a 2-item group (`EXPECT_IN_HTML`: `<details class="lc-disclosure`, `<summary class="lc-disclosure__summary"`, `<h3 class="lc-disclosure__heading"`); `webkit-check.mjs --check=details --browsers=chromium,webkit --serve=<compat --keep prerender dir> --path=<route>` with `javaScriptEnabled: false`: click, Enter, Space each toggle `open` and back | 6/6 per engine |
| AC-24 | jest: each level 1–6 → one `hN` inside `<summary>` with the text, summary `textContent` = `summary`; `story-shots --axe` over the 7 disclosure stories, L/D | 0 violations |
| AC-25 | jest `open` → attribute `open=""`; compat page with one `[open]="true"` item | `<details … open` in the HTML |
| AC-26 | `--measure` on `open`: chevron `transform` = `matrix(-1, 0, 0, -1, 0, 0)` open / `none` closed; under `no-preference` `transition-property: transform`; `webkit-check --check=load` on `components-disclosure--open` | 0 transitions on load |
| AC-27 | `--measure` 360/1280: summary height (sm ≥ 44, md 50.5, lg 61.5 ± 0.5), width = item inner width, `::-webkit-details-marker`/`::marker` invisible (`display:block`), focused summary outline 2 px `--color-primary`, contrast §5; `--forced-colors` run on `default`: `Highlight` | as stated |
| AC-28 | `faq-group` 360/1024/1280: 5 dividers of 1 px between 6 items, frame radius 18, no gaps; open items 1 and 2 by clicking in `--measure` → both `open` | as stated |
| AC-29 | `long-german-words` + both FAQ stories at 360: `scrollWidth` = 360, every heading/body line inside its box; §5 G values | no overflow |
| AC-30 | `git diff --quiet a41402c -- libs/angular-ui-kit/src/lib/accordion`; `npm run test:tools` (manifest lists `lc-disclosure` + group with `@default`s); README rows (root + lib); CHANGELOG Added: G-OP28 | green |
| AC-22 | script header documents use, prerequisites, resolution of `playwright-core` 1.64.0 from `~/.npm/_npx` after `npx -y playwright@1.64.0 --version`, exit code 1 on any fail; `npm run test:tools` | green, `package.json` unchanged |

**Script `tools/agents/webkit-check.mjs` (AC-8/9, AC-21/22):** `node tools/agents/webkit-check.mjs --check=focus|load|details [--browsers=webkit,chromium] [--stories=<ids>] [--widths=360,1280] [--themes=light,dark] [--serve=<static dir> --path=/de/]`. Serves the static Storybook like `story-shots.mjs` (refuses a stale build), opens `iframe.html?id=…&viewMode=story&globals=theme:<t>` with `colorScheme` = theme and `reducedMotion: 'no-preference'`, installs a `transitionrun` listener with `addInitScript` (load check), and prints one JSON line per check plus a summary; exit 1 on any failure. Playwright: `npx -y playwright@1.64.0 --version` (installs into the npx cache), then `import()` of `~/.npm/_npx/*/node_modules/playwright-core/index.mjs` whose `package.json` says 1.64.0; browsers from `~/Library/Caches/ms-playwright` (WebKit 2370, Chromium 1248). If WebKit is missing it prints the `npx -y playwright@1.64.0 install webkit` line and exits 2. **r1 (G):** `--check=details` opens the `--serve` page with `javaScriptEnabled: false`, and per `details.lc-disclosure` clicks the summary, presses Enter, presses Space (focus by Tab), asserting `open` flips each time and back. Design probe (scratch, not shipped): the same listener over life-os' prerendered `/de/` gave 0 in all three engines.
