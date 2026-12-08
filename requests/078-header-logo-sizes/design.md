# Design 078: logo sizes for custom logo sources (lc-header, lc-sidenav)

- **Status:** revised
- **Change (2026-12-08, owner decision in log.md):** F-1 ships in 3.57.0. Addendum D-8, §2 private property, §3 F-1 table, §4, §8 (two stories change) and AC-16 in §9. The rest is unchanged.
- **Change (2026-12-08, review round 1, designer's error):** D-8(a) and §2 corrected. `.lc-logo { max-width: var(--_lc-logo-max-width, none) }` declares `max-width` on every `lc-logo`, so a consumer's global `img { max-width: 100% }` reset (Tailwind preflight and similar) no longer applies: a standalone lockup in a 100 px box is 100 px wide in 3.56 and 232.8 px in the build (`tmp/078/r1-reset2.log`). That breaks "defaults render as before". Now `lc-logo` declares nothing; the sidenav sets the img's `max-width` itself through `::ng-deep`. Prototyped in place: F-1 values and shots identical to the build (`tmp/078/r1-proto.log`, 6/6). Check added to AC-16.
- **Spec:** [spec.md](spec.md) — AC-1 … AC-12, plus design additions AC-13 … AC-16 (owner rule 2026-12-08: same gap in sidenav fixed in this release; F-1 by owner decision)
- **Prototypes (main 10fb402, Storybook rebuilt):** `tmp/story-shots/078/proto` (header: a fresh pending `<img>` swapped into the real layout, without and with a pair), `proto2` + `f1-today` (F-1 today), `f1-proto` (F-1 fix injected in place, compared with the baseline), `proto3` (sidenav, a fresh blob URL per probe, so no cache hit).

## 1. Approach

Extend; forward. Pattern: the `logo…` inputs both wrappers already forward to `lc-logo`, and `lc-logo`'s own 3.11.2 size pairs (G-38).

| # | Decision | Why / measured |
|---|---|---|
| D-1 | `lc-header`: `logoSrcWidth`, `logoSrcHeight`, `logoEmblemSrcWidth`, `logoEmblemSrcHeight` → `lc-logo` `srcWidth`, `srcHeight`, `emblemSrcWidth`, `emblemSrcHeight` | Name = source input + `Width`/`Height`, as `src` → `srcWidth` in `lc-logo`. Today (proto, custom file pending, no pair): logo 0 px wide, then 116.39 (xs lockup) / 48 (md emblem); the nav moves 40 → 156.39 at 1280, the title 52 → 100. With a pair: pending = loaded, Δ 0 at 360 and 1280. |
| D-2 | `lc-sidenav`: the same four inputs, same names, same forwarding | Same gap (AC-13): `showLogo` forwards the four sources and no size. Collapsed emblem: 0 → 32 px. Identical, 4 inputs + 4 bindings. |
| D-3 | `lc-sidenav`: `brandLogoSrcWidth`, `brandLogoSrcHeight`, written on the `brandLogoFit="natural"` image only | Same class of gap (AC-14): the natural image is `inline-size: auto`, pending 0 px; the brand name jumps 41 → 137 (+96, 4:1 wordmark). The tile image is fixed 24 × 24 by CSS: no attributes there, DOM unchanged. |
| D-4 | One coercion: move `toIntrinsicSize` and `pair` from `logo.component.ts` to a new internal entry `@lifecorner/angular-ui-kit/internal/image` (stub `libs/angular-ui-kit/internal/image/ng-package.json`, `src/lib/internal/image/index.ts`; not in `src/index.ts`). `lc-logo`, `lc-header` and `lc-sidenav` import it | One rule in one place: whole px > 0, `'400'` → 400; `''`, 0, negatives, NaN, null → no attribute; a pair only when both are set. `lc-logo` behaviour unchanged (a pure move; its specs stay green). Deviation from spec "lc-logo unchanged": source only, no API or DOM change. |
| D-5 | Every new input is declared exactly like `lc-logo`'s: `input<number \| undefined, number \| string \| null \| undefined>(undefined, { transform: toIntrinsicSize })` | Same write and read type in the MCP manifest for all three components; the second transform in `lc-logo` is idempotent. |
| D-6 | No dark-specific pair; no fallback to 485 × 100 | Spec. proto3: a pair with the wrong ratio shifts by itself (5:1 pair on a 4:1 file: pending 120 → loaded 96, −24 px). Documented ratio rule instead. |
| D-7 | Fix the `logo` docs (AC-15): no JSDoc today; argType says "URL to a logo image"; class `@example` uses `[logo]="'/assets/logo.svg'"`. The value is only a full-vs-emblem flag | The requester sets `logo="/assets/lifecorner-logo.svg"` (life-os `site-header.component.ts` l. 36) and got the built-in lockup, never its file. Docs only, behaviour unchanged. |
| D-8 | **F-1 (owner decision, in 3.57.0):** the sidenav's image lockup scales down, keeping its ratio, to the room its brand row leaves beside the collapse chevron (docked, expanded) or the drawer's close button. It never runs under them or past the rail. Two parts: (a) *(r1)* the sidenav caps its own logo image: `.lc-sidenav__logo-link lc-logo { min-width: 0; }` and `.lc-sidenav__logo-link lc-logo ::ng-deep .lc-logo { max-width: 100%; }` (the kit's `::ng-deep` pattern, scoped by the sidenav's attribute on the link); `lc-logo.component.scss` declares no `max-width` (as in 3.56), so consumer resets keep applying to every other `lc-logo`; (b) the drawer's image-logo row reserves the close button's room: `padding-right: calc(var(--spacing-4) + 2.5rem + var(--spacing-3))` (68 px = right 16 + close 40 + gap 12) | Today (`f1-today`): docked 1024/1280, link 165, md lockup 232.8 × 48 ends at x 249.8, under the chevron (194–224) and 9.8 px past the 240 rail; lg 310.4 in 181 (rail 256). Drawer 360: md 16–248.8 under the close button (224–264, y 16–56); lg 16–326.4, 46.4 px past the 280 drawer. Only xs/sm (≤ 155.2) fit today. Sidenav only: a percentage `max-width` makes an `<img>` compressible (min-content 0), so the shrink is switched on only where the room is fixed; no public hook and no property on `lc-logo`. Physical `padding-right`, because the close button is placed with physical `right: 1rem` (it stays right in RTL). Write both sidenav rules in `sidenav.component.scss`, **not** in the `_sidenav-docked.scss` mixins: `lc-sidenav-placeholder` includes `docked.logo`, and its logo shape must not change. |

## 2. Public API

| Kind | Name | Type | Default | Description (JSDoc) |
|---|---|---|---|---|
| input (`lc-header`, `lc-sidenav`) | `logoSrcWidth` | write `number \| string \| null \| undefined`, read `number \| undefined` | `undefined` | Intrinsic width in px of your `logoSrc` file (and `logoDarkSrc`), forwarded to `<lc-logo>` `srcWidth` and written as the `<img>` `width`. Set it together with `logoSrcHeight` so the box is reserved before the file loads (no layout shift); `logoSize` still sets the rendered height. The dark file must have the same ratio. For an SVG without `width`/`height`, give its `viewBox` size. Without both values no size attributes are written; the built-in lockup always carries its own 485 × 100. `@default undefined` |
| input | `logoSrcHeight` | as above | `undefined` | Intrinsic height in px of your `logoSrc` file (and `logoDarkSrc`). See `logoSrcWidth`. `@default undefined` |
| input | `logoEmblemSrcWidth` | as above | `undefined` | Intrinsic width in px of your `logoEmblemSrc` file (and `logoDarkEmblemSrc`), forwarded to `<lc-logo>` `emblemSrcWidth`; set it together with `logoEmblemSrcHeight`. Same rules as `logoSrcWidth`; the built-in emblem keeps the size's px square. `@default undefined` |
| input | `logoEmblemSrcHeight` | as above | `undefined` | Intrinsic height in px of your `logoEmblemSrc` file (and `logoDarkEmblemSrc`). See `logoEmblemSrcWidth`. `@default undefined` |
| input (`lc-sidenav` only) | `brandLogoSrcWidth` | as above | `undefined` | Intrinsic width in px of your `brandLogoSrc` file, written as the `<img>` `width` when `brandLogoFit="natural"`; set it with `brandLogoSrcHeight` so the brand name doesn't move when the file loads. `--lc-sidenav-brand-logo-height` still sets the rendered height. Ignored for `tile` (24 × 24 by CSS). `@default undefined` |
| input (`lc-sidenav` only) | `brandLogoSrcHeight` | as above | `undefined` | Intrinsic height in px of your `brandLogoSrc` file. See `brandLogoSrcWidth`. `@default undefined` |
| JSDoc (`lc-header`) | `logo` | `string` | `''` | "Shows the full lockup instead of the emblem: any non-empty value, e.g. `logo="full"`. The value is not loaded as an image: the lockup is the built-in LifeCorner one, or your `logoSrc` / `logoDarkSrc` (with `logoSrcWidth` / `logoSrcHeight`). `@default ''`" |
| internal | `toIntrinsicSize`, `intrinsicPair` (renamed from `pair`), type `IntrinsicSize` | — | — | `@lifecorner/angular-ui-kit/internal/image`, no semver guarantee (as `internal/url`). |
| CSS (F-1, r1) | none public, none private | — | — | No new property. `lc-logo.component.scss` unchanged from 3.56 (no `max-width`). `sidenav.component.scss` only: `.lc-sidenav__logo-link lc-logo { min-width: 0; }` + `.lc-sidenav__logo-link lc-logo ::ng-deep .lc-logo { max-width: 100%; }`, commented (why only here). |

Bindings: header `brandLogo` template and sidenav `<lc-logo>` add `[srcWidth]="logoSrcWidth()"` `[srcHeight]="logoSrcHeight()"` `[emblemSrcWidth]="logoEmblemSrcWidth()"` `[emblemSrcHeight]="logoEmblemSrcHeight()"`. Sidenav natural image: `[attr.width]="brandLogoSize()?.width ?? null"` `[attr.height]="brandLogoSize()?.height ?? null"` (`brandLogoSize = computed(() => intrinsicPair(brandLogoSrcWidth(), brandLogoSrcHeight()))`); binding order doesn't matter (no lazy loading).

Default rendering unchanged: all six inputs default to `undefined`, `lc-logo` gets `undefined` as today, `intrinsicPair` gives `null` → `[attr.*]` null → no attribute. The only CSS change is F-1 (D-8). It changes nothing where a lockup already fits its room: no `max-width` is declared outside the sidenav brand row (r1: also not `none`, so a consumer's global `img` reset still applies), and the drawer padding has no visible effect on an emblem or a short lockup. Every existing header, sidenav and logo story is hash-compared against `tmp/story-shots/078/baseline` (364 shots). Exactly 8 shots differ by design: *Sidebar-First Layout* and *Sidebar-First (Prominent Brand)*, 360 and 1280 px, light and dark (`f1-proto`: 8 different, *Sidebar-First Collapsed* identical).

Docs: `lc-header` class JSDoc (Features) and the story `component` description get one bullet: "Your own brand: `logo="full"` + `logoSrc` / `logoDarkSrc` with `logoSrcWidth` / `logoSrcHeight` (emblem: `logoEmblemSrc…`), both files the same ratio, so the box is reserved before they load (3.57, T026)". Replace the class `@example` `[logo]="'/assets/logo.svg'"` with `logo="full"` and add a second example with the four attributes (400 × 80). Sidenav: rows in the inputs table for the six inputs; the same bullet in the `showLogo` docs paragraph.

## 3. Anatomy and layout

No geometry change: the attributes only set the ratio of the box CSS already sizes (`lc-logo` `height` by `size`, `width: auto`; sidenav natural `block-size` hook, `inline-size: auto`). Story values (story SVGs below: lockup 400 × 80 = 5:1, mark 64 × 64):

### 360 px (header story, `layout: 'fullscreen'`)

```
A  size sm, logo xs lockup, end slot (phone rule < 480: 44 px touch button)
|16|[■ ▬▬▬▬]|8|·····spacer·····|[ Join the waitlist ]|16|
    120 × 24  reserved from the first paint (today 0 × 24 until load)
B  size md (64), emblem md, title, account trigger
|16|[■]|12|Acme Family        |[avatar 48]|16|
    48×48   Household book     title x = logo x + 60
```

### 1280 px

```
A  |24|[■ ▬▬▬▬] 120 × 24|············|[ Join the waitlist ]|24|   one row
B  |24|[■] 48 × 48|12|Acme Family / Household book ·········|[avatar]|24|
```

Sidenav story (three rails, 240 px, `brandRail` helper): (1) expanded, lockup `sm` 160 × 32 at rail x + 16, link room 165, chevron at x + 194, so it fits and F-1 doesn't scale it; (2) collapsed, emblem sm 32 × 32; (3) natural wordmark 96 × 24, name at img x + 108.

**F-1, brand row with an image lockup (D-8).** Room = rail − border 1 − padding 2 × 16 − gap 12 − chevron 30 (docked), or drawer − 16 − 68 (drawer). The img box keeps its `size` height; `object-fit: contain` centres the drawing in it.

```
docked 240, md, today:  |16|LifeCorne[r>under chevron]r|   past the rail at 249.8
docked 240, md, fixed:  |16|[LifeCorner 165×34 in 165×48]|12|[<]30|16|
drawer 280, md, fixed:  |16|[LifeCorner 196×40.4 in 196×48]|12|[×]40|16|
```

| Case (built-in lockup, ratio 4.85) | Room | Img box today → fixed | Drawing | Clear to the control |
|---|---|---|---|---|
| docked 240, md (*Sidebar-First Layout*, 1024/1280) | 165 | 232.8 × 48 → 165 × 48 | 165 × 34.0 | −30 (under) → 12 |
| docked 256, lg (*Prominent Brand*, 1024/1280) | 181 | 310.4 × 64 → 181 × 64 | 181 × 37.3 | under → 12 |
| drawer 280, md / lg (both stories at 360) | 196 | 232.8 / 310.4 → 196 × 48 / 64 | 196 × 40.4 | under → 12 to the close button |
| collapsed rail, emblem sm; drawer with emblem | 32 | 32 × 32, unchanged | — | — |
| xs / sm lockup, custom 5:1 at sm (160), any rail ≥ 245 px at md | ≥ width | unchanged | — | — |

| Element | Size | Rule / token |
|---|---|---|
| lockup xs / sm / md / lg / xl | h 24 / 32 / 48 / 64 / 96, w = h × 5 (120 / 160 / 240 / 320 / 480) | `lc-logo` `.size-*` heights, unchanged |
| emblem (64 × 64 file) | h = w = 24 … 96 | same |
| brand gap (header) | 12 | `--spacing-3`, unchanged |
| sidenav natural | 24 high, w = 24 × ratio | `--lc-sidenav-brand-logo-height`, unchanged |

## 4. States

| State | Behaviour |
|---|---|
| file pending | box = loaded box (Δ 0) with a correct pair; without a pair 0 px wide, as before |
| loaded | unchanged |
| wrong pair ratio | pending box from the pair, then the file's ratio (documented rule; proto3: 120 → 96) |
| dark file other ratio | width changes on a theme switch (documented rule) |
| one value only / `''` / 0 / NaN | no attributes (AC-4) |
| built-in source | own 485 × 100 / emblem square; the pair is ignored (AC-6) |
| file fails | as `lc-logo` today (browser broken image; no kit change) |
| hover / focus-visible / active / disabled / empty | unchanged (home link ring, `homeLink=false` span) |
| overflow | a wide file at a large `logoSize` follows the header's AS-31 wrap at 360, as the built-in lockup. Sidenav (F-1): a lockup wider than its room scales down to it, 12 px clear of the chevron or close button. The link's focus ring (2 px, offset 4) follows the smaller box and stays 8 px clear of the chevron. A narrower consumer rail shrinks it further: at 200 px the room is 125 (125 × 25.8) |

## 5. Theming

No token. Story SVG inks (raw hex inside the story asset only), computed on the header grounds; logos are exempt from 1.4.3, the dark partner is what makes them legible:

| Story ink | on light surface #ffffff | on dark surface #101c26 |
|---|---|---|
| light lockup: mark #208497 · bar #1f2937 · accent #7c5cc4 | 4.37 · 14.68 · 5.02 | (not shown) 3.95 · 1.18 · 3.44 |
| dark lockup: mark #84c7d4 · bar #e5e7eb · accent #b9a3f0 | (not shown) | 9.13 · 13.95 · 7.86 |

## 6. Accessibility

Unchanged: `alt` (`logoAltText`, `logoDecorative`), the home link name (`homeAriaLabel`), the natural image stays `alt=""`. `width`/`height` attributes add no semantics. forced-colors: images are not adjusted, no rule. Reduced motion: no motion. The point of the change is 2.2-adjacent stability (no shift under a pointer or reading position).

## 7. Texts

No built-in text (AC-11). Story texts English; German titles unaffected.

## 8. Stories

| Story | Expected ID | Content | Shows |
|---|---|---|---|
| `CustomLogoWithSizes`, name "Custom Logo With Sizes", `layout: 'fullscreen'` (header) | `navigation-header--custom-logo-with-sizes` | A: `<lc-header size="sm" logo="full" logoSize="xs" [logoSrc]="lockup" [logoDarkSrc]="lockupDark" logoSrcWidth="400" logoSrcHeight="80" logoAlt="Acme" homeHref="#" homeAriaLabel="Acme – Home" [sticky]="false" [showUserMenu]="false">` + `<a slot="end" lcButton size="lg" href="#waitlist">Join the waitlist</a>`. B: `<lc-header title="Acme Family" subtitle="Household book" [logoDecorative]="true" [logoEmblemSrc]="mark" [logoDarkEmblemSrc]="markDark" logoEmblemSrcWidth="64" logoEmblemSrcHeight="64" userName="Sarah Connor" userEmail="sarah@example.com" [sticky]="false" />`; 24 px gap | string attributes coerced; light/dark files swap with the theme; boxes reserved |
| `CustomLogoWithSizes` (sidenav) | `navigation-sidenav--custom-logo-with-sizes` | `brandRail` ×3, theme auto: (1) `[showLogo]="true" logoSize="sm" [logoSrc]="lockup" [logoDarkSrc]="lockupDark" logoSrcWidth="400" logoSrcHeight="80" logoAlt="Acme" ariaLabel="Acme (expanded)"`; (2) same with `[collapsed]="true"` and the mark pair 64 (frame `overflow: visible; position: relative;` as *Brand Logo Fit*); (3) `brandName="Acme" [brandLogoSrc]="wordmark" brandLogoFit="natural" brandLogoSrcWidth="96" brandLogoSrcHeight="24" brandAriaLabel="Acme – Home" ariaLabel="Acme (natural)"` | the six sidenav inputs |

Story assets (data URIs, as `WORDMARK` in sidenav.stories.ts; put the four in each stories file): lockup `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="80" viewBox="0 0 400 80"><rect x="4" y="4" width="72" height="72" rx="18" fill="M"/><circle cx="40" cy="40" r="16" fill="G"/><rect x="96" y="14" width="288" height="24" rx="12" fill="B"/><rect x="96" y="48" width="184" height="18" rx="9" fill="A"/></svg>`; mark `<svg … width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="M"/><circle cx="32" cy="32" r="14" fill="G"/></svg>`. Light: M #208497, G #ffffff, B #1f2937, A #7c5cc4. Dark: M #84c7d4, G #101c26, B #e5e7eb, A #b9a3f0.

argTypes (header and sidenav meta): the new inputs, `control: 'number'`, description = the JSDoc's first two sentences, `table: { defaultValue: { summary: 'undefined' } }`; header `logo` argType text per §2.

**Existing stories changed by F-1 (re-baselined by the review, not edited):** `navigation-sidenav--sidebar-first-layout` and `navigation-sidenav--sidebar-first-prominent-brand`. Append one sentence to each story's description: "3.57 (request 078): the lockup scales down to the room beside the chevron (165 px at a 240 px rail, 181 at 256) and, in the drawer, beside the close button (196 px)." The sidenav `logoSize` JSDoc and argType gain the same rule after "never clipped": "…and never wider than the brand row: docked and expanded it scales down, keeping its ratio, to the room beside the collapse chevron; in the drawer, to the room beside the close button." Every other story is unchanged.

## 9. Verification

| AC | How | Expected |
|---|---|---|
| AC-1 | `header.logo-size.spec.ts` (inputs exist, transform) + `npm run test:tools` | 4 inputs in the manifest with JSDoc and `@default undefined`, type as `lc-logo` |
| AC-2 | unit: `logo="full"`, custom `logoSrc` + `logoDarkSrc`, 400/80, theme auto (2 imgs) and `theme="dark"` (1 img) | every img `width="400" height="80"` |
| AC-3 | unit: emblem sources + pair 64/64, no `logo` | both imgs `width="64" height="64"` |
| AC-4 | unit: only width, only height, `''`, `0`, `'abc'` | no `width`/`height` attribute; `'400'` → 400 |
| AC-5 | unit (no new inputs): built-in lockup / emblem, custom light only, custom light + dark + full suite; `--compare=tmp/story-shots/078/baseline` on the 91 baseline stories (360/1280 L/D) | 485 × 100 / 48 × 48; custom: no attributes; 356 shots identical, the 8 F-1 shots of AC-16 different |
| AC-6 | unit: built-in lockup and emblem with the pair set | 485 × 100; emblem md 48 × 48 |
| AC-7 | measure M1 on `navigation-header--custom-logo-with-sizes` 360/1280, light/dark | per header: `pending` = `loaded` for `hdr`, `logo`, `title`, `end` (Δ 0); the control (`keep: false`) shows pending logo w 0 |
| AC-8 | M1 values + M2 (size sweep on a clone) + `header.large-text.spec.ts`, `header.phone-end-slot.spec.ts` green | A: logo 120 × 24, end slot on the logo's row at 360 and 1280; B: 48 × 48, title x = logo x + 60; M2 lockup h 24/32/48/64/96, w 120/160/240/320/480 |
| AC-9 | new `tools/compat/template/src/app/probe-357.ts` (`lc-compat-357`, in `home.ts`): `<lc-header id="compat-header-357" size="sm" logoSize="sm" [sticky]="false" [showUserMenu]="false" [homeLink]="false" logoAlt="Acme" logoEmblemSrc="/compat-logo/lifecorner-emblem-mono.svg" logoDarkEmblemSrc="/compat-logo/lifecorner-emblem-on-dark.svg" logoEmblemSrcWidth="100" logoEmblemSrcHeight="100" />` and `<lc-sidenav id="compat-sidenav-357" mode="docked" [isOpen]="true" width="240px" [mobileBreakpoint]="0" brandName="Acme" brandLogoSrc="/compat-logo/lifecorner-logo.svg" brandLogoFit="natural" brandLogoSrcWidth="485" brandLogoSrcHeight="100" ariaLabel="Navigation 357" />`; `EXPECT_IN_HTML` via `imagesCarry` | header: 2 imgs `width="100" height="100"` (built-in sm would be 32); sidenav: the `lc-sidenav__brand-logo` img `width="485" height="100"` |
| AC-10 | `header.axe.spec.ts`, `header.logo-decorative.spec.ts` unchanged; `--axe` on both new stories | green; 0 violations |
| AC-11 | build.md statement | no new text |
| AC-12 | review of CHANGELOG (Added: 6 inputs, T026, measured 0 → 116.39 / +96 px shifts now Δ 0, ratio rule, "no API break"; Migration hint for life-os: `logo` is a flag, set `logoSrc`/`logoDarkSrc` + pair) and docs (§2) | present |
| AC-13 | `sidenav.logo-size.spec.ts`: expanded (lockup pair on both imgs), collapsed (emblem pair), defaults (no attrs), built-in ignores the pair | as AC-2 … AC-6 |
| AC-14 | same spec: natural + pair → attrs; natural without pair, `tile` + pair → none; M1-S on `navigation-sidenav--custom-logo-with-sizes` | wordmark 96 × 24 pending = loaded, name x Δ 0 |
| AC-15 | review of `logo` JSDoc, argType, `@example` | text per §2 |
| AC-16 (F-1) | M3 on the two changed stories at 360/1024/1280, light/dark, plus `navigation-sidenav--sidebar-first-collapsed` and the new sidenav story; open 1280 light of *Sidebar-First Layout* and 360 dark of *Prominent Brand*; `--axe` on both. No unit test: this is layout, which jsdom does not compute. | §3 F-1 table: img box 165 × 48 / 181 × 64 docked, 196 × 48 / 64 drawer; drawing 34.0 / 37.3 / 40.4 high; `clearT` = 12 (docked), `clearC` = 12 (drawer); `hitT`/`hitC` true; img right edge < rail right edge; collapsed and the new story's sm lockup unchanged (160); axe 0. *(r1)* Reset check: measure `tmp/078/r1-reset2.log` (inject `img{max-width:100%}`, move the `components-logo--full` host into a 100 px block) reads img width 100 and computed `max-width` `100%` (build r1: 232.8, `none`); `r1-proto` M3 values unchanged; grep: no `--_lc-logo-max-width` left in `libs/`. CHANGELOG *Fixed*: "lc-sidenav: an image lockup wider than its brand row (md 232.8 px in the 165 px beside the chevron of a 240 px rail) ran under the collapse chevron or the drawer's close button and past the rail; it now scales down to that room (165 / 181 / 196 px), no API change" |

**M1** (one line; `fetch` → blob → a fresh blob URL per probe, so nothing is cached):
`(async () => { const r = e => e ? [Math.round(e.getBoundingClientRect().x*100)/100, Math.round(e.getBoundingClientRect().y*100)/100, Math.round(e.getBoundingClientRect().width*100)/100, Math.round(e.getBoundingClientRect().height*100)/100] : null; const out = []; for (const h of document.querySelectorAll("lc-header")) { const img = [...h.querySelectorAll("lc-logo img")].find(i => getComputedStyle(i).display !== "none"); const blob = await (await fetch(img.src)).blob(); const snap = c => ({ hdr: r(h.querySelector(".lc-header")), logo: r(c), title: r(h.querySelector(".lc-header__title")), end: r(h.querySelector("[slot=end]")) }); const probe = async keep => { const c = document.createElement("img"); for (const a of img.attributes) if (a.name !== "src" && (keep || (a.name !== "width" && a.name !== "height"))) c.setAttribute(a.name, a.value); img.replaceWith(c); c.src = URL.createObjectURL(blob); const pending = snap(c); await c.decode().catch(() => 0); const loaded = snap(c); c.replaceWith(img); return { keep, attrs: [img.getAttribute("width"), img.getAttribute("height")], pending, loaded }; }; out.push(await probe(true), await probe(false)); } return out; })()`

**M1-S:** M1 with `document.querySelectorAll("lc-sidenav")`, the image `.lc-sidenav__brand-logo, lc-logo img` (visible) and `snap` reading `.lc-sidenav__brand-name` and `.lc-sidenav__logo-toggle`. **M2:** on the visible header-A img: a clone with the attributes for each class `size-xs` … `size-xl` (replace the `size-*` class), read w × h after `decode()`.

**M3** (F-1, one line; `clearT`/`clearC` = gap from the img's right edge to the chevron / close button, `hitT`/`hitC` = the control is on top at its centre, `drawn` = the drawing's height inside the contained box):
`(() => { const r = e => e ? [Math.round(e.getBoundingClientRect().x*10)/10, Math.round(e.getBoundingClientRect().y*10)/10, Math.round(e.getBoundingClientRect().width*10)/10, Math.round(e.getBoundingClientRect().height*10)/10] : null; const hit = e => { if (!e) return null; const b = e.getBoundingClientRect(); const h = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return !!h && (h === e || e.contains(h)); }; return [...document.querySelectorAll("lc-sidenav")].map(s => { const a = s.querySelector(".lc-sidenav__logo"); if (!a) return null; const img = [...s.querySelectorAll("lc-logo img")].find(i => getComputedStyle(i).display !== "none"); const t = s.querySelector(".lc-sidenav__logo-toggle"); const c = s.querySelector(".lc-sidenav__close"); const imgR = img.getBoundingClientRect().right; return { area: r(a), padR: getComputedStyle(a).paddingRight, link: r(s.querySelector(".lc-sidenav__logo-link")), img: r(img), drawn: Math.round(img.getBoundingClientRect().width / img.naturalWidth * img.naturalHeight * 10) / 10, toggle: r(t), close: r(c), clearT: t && Math.round((t.getBoundingClientRect().x - imgR) * 10) / 10, clearC: c && Math.round((c.getBoundingClientRect().x - imgR) * 10) / 10, hitT: hit(t), hitC: hit(c), railR: Math.round(s.querySelector(".lc-sidenav").getBoundingClientRect().right * 10) / 10 }; }); })()`
