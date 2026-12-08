# Spec 077: short button labels on phones and a header end slot that fits at 360 px

> **Change 2026-12-08 (owner fold-in):** the follow-up G-OP19 (text-link button on a dark band) and G-OP22 (German header row at 1024 px) is part of 077 and ships in the same version (3.56.0). Added: sections D and E, AC-17…AC-30, scope and constraints below. AC-1…16 are unchanged.

- **Status:** ready (part 1 resolved, part 2 to build)
- **Type:** extension of `a[lcButton]` / `lc-button` (short label, on-band text link) and of `lc-header` (end slot spacing, nav row at 1024 px)
- **Affected:** `lib/button/` (`button.component.{ts,html,scss}`, `button-link.component.ts`, stories, specs), `lib/header/header.component.scss` (end slot, padding below about 400 px), header stories, CHANGELOG, MCP docs through JSDoc
- **Semver impact (all items):** minor. New optional input or slot, default renders as before; the header changes only below the width where the end slot cannot fit today.

## Need

life-os website, `lc-header` with `logoSize="xs"`, an anchor nav and two `a[lcButton]` in `[slot=end]` (language link, waitlist CTA), at 360 px, DE and EN. Two things fail:

1. **(life-os `kit-gap-header-menu`, also request 076 item 6)** `lc-header` pulled `lc-menu`, the CDK overlay and `lc-tooltip` into the initial bundle (cockpit 195 kB gzip > 180 kB budget on 3.54).
2. **(G-OP17)** The CTA ("Auf die Warteliste") and the language link ("English") are too wide for one row at 360 px. life-os switches two spans in page CSS today (`interim: DS gap G-OP17`). Even with short labels the row does not fit (measured 2026-12-08): the logo xs is 116 px; size lg (49 px tall, the only size that reaches 44 px) with "EN" 74 + "Warteliste" 135 needs 421 px at comfortable density, 389 px at cosy, 365 px at compact (5 px too wide on DE). Size md fits at compact but is 42 px tall. The header has no spacing input; `--lc-header-padding-x` is internal.

## What the kit has today

- Part 1: **already shipped in 3.55.0** (request 076 item 6): user menu in a `@defer` block, look-alike trigger in the meantime, keyboard open focuses the first item, a static-chain test (`header.lazy-menu.spec.ts`, `staticMenuChain`) and a note in the header JSDoc. See *Resolution*.
- Part 2: `a[lcButton]` projects its content as is; no short-label input or slot. Sizes: `btn-md` 42 px, `btn-lg` 48.5 px, nothing at 44 px (`button.component.scss` lines 339-358). Header: `--lc-header-padding-x` is `--lc-density-padding-lg`, 16 px below 768 px (`--lc-density-padding-md`); `.lc-header__end` gap is `--lc-density-gap-md`. No tighter rule below 640 px for the end group.

## Scope

- In: (A) a short visible label on `a[lcButton]` and `lc-button` below a documented width, without JavaScript, correct in prerendered HTML; (B) the header end slot fitting logo xs plus two 44 px buttons in one row at 360 px; (C) stories, JSDoc, changelog, docs note.
- Not in: any change to the lazy user menu (done in 3.55.0); a new header input for spacing (allowed only if the designer shows the CSS route cannot work); changing the default look of buttons or header at 400 px and above.

## Acceptance criteria

### A. Short label (G-OP17)

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-1 | `a[lcButton]` and `lc-button` accept a short label (API is the designer's choice: input or slot). At and above the breakpoint the full label shows; below it only the short one. The breakpoint is documented (768 px, or the container's width) and the same for both elements. | unit test + story at 360, 768, 1280 with `--measure` of the visible text |
| AC-2 | The switch is pure CSS: the prerendered HTML contains both texts and the right one is visible at each width with JavaScript disabled. | prerendered HTML check (compat `EXPECT_IN_HTML` or a spec on the rendered markup) + story shot with JS blocked |
| AC-3 | The computed accessible name is the full label, or the explicit `aria-label` when set, at 360 and at 1280 (WCAG 2.5.3: the visible short text is contained in the name). | spec on the accessible name; axe in the story at both widths |
| AC-4 | A label without a short text renders exactly as before (DOM, classes, size). | existing button specs unchanged and green; markup snapshot |
| AC-5 | The two life-os cases render: primary "Auf die Warteliste" / "Warteliste", "Join the waitlist" / "Waitlist"; ghost "English" / "EN", "Deutsch" / "DE". | story "Short label" with these four, light and dark |
| AC-6 | With `icon-before` / `icon-after` slots, `loading`, `iconOnly` and `fullWidth`, the short label does not break layout; `iconOnly` ignores it. Forced-colors and 200 % text: no clipped or doubled text, no horizontal scroll. | stories + measurement at 360 px, 200 % |

### B. Header end slot at 360 px

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-7 | At 360 px, `logoSize="xs"`, an anchor nav and `[slot=end]` with a ghost "EN" and a primary "Warteliste" (short labels): brand and both buttons are in one row (equal `top`, no wrap), the nav is in the second row. Holds at comfortable, cosy and compact density, DE ("DE", "Warteliste") and EN ("EN"/"DE", "Waitlist"). Needed: at least 5 px more at compact, about 61 px at comfortable. | story + `--measure` of rects, 3 densities x 2 languages |
| AC-8 | Both buttons have a hit box of at least 44 x 44 px (height from the rect, width from the rect). | `--measure` at 360 |
| AC-9 | At 768 px and 1280 px the header shows full labels, one row, and is pixel-identical to 3.55.0 for existing header stories (hash compare) except the new story. | `story-shots --compare` against the design baselines |
| AC-10 | The rule applies below about 400 px only; 400 px and above keep padding and gap unchanged. Headers without end buttons (app shell, hamburger, context-below) are unchanged at 360 px (rects equal). | hash compare of existing header stories at 360 |
| AC-11 | At 320 px and with 200 % text the end group still wraps instead of overflowing (existing AS-31 behaviour); no horizontal scroll. | story at 320 and 200 % text |

### C. Cross-cutting

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-12 | Light and dark, `forced-colors`, `prefers-reduced-motion`: focus ring visible on both buttons at 360, contrast 4.5:1 for the short text. | story shots + computed contrast |
| AC-13 | Keyboard: Tab order is logo, nav, language link, CTA; Enter follows the link. Screen reader reads the full label once (the hidden variant is not read twice). | spec + axe |
| AC-14 | The first open of the header user menu from the keyboard still focuses the first item and `header.lazy-menu.spec.ts` (including `staticMenuChain`) stays green; `lc-header` still imports no menu value, CDK or tooltip statically. | existing specs, unchanged |
| AC-15 | Every new input / slot has JSDoc with `@default` and a story with `description` and `table.defaultValue`; header JSDoc names the breakpoint and the 360 px end-slot behaviour; both READMEs and the changelog (Added, Compatibility) say so, with measured values. | review of stories, JSDoc, CHANGELOG |
| AC-16 | The MCP manifest lists the new input (`npm run test:tools` green); the Angular 21 and 22 compat check passes. | tools tests, `check-angular-majors.mjs` |

### D. Text link on a dark band (G-OP19, life-os `kit-gap-on-band-links.md` part 1)

Need: the one-pager boards (op1 DE 360, op6 DE 1280) draw two borderless text links on the dark hero band: the hero's second action "So funktioniert's" + `[slot=icon-after]` arrow (today `inverse-outline` size lg: a bordered pill) and the header's language link "English"/"Deutsch" (same). Kit today: `variant` ghost and link have no band colours; inside `lc-hero color="primary"` and in `lc-header` on a dark band (`theme="dark"`, or light theme with `--lc-header-bg` set to the band colour) they render with light-surface colours. The header's dark mapping (`header.component.scss` ~496-514) sets `--lc-button-ghost-*` only on `lc-button`, not on `a[lcButton]`. Existing: `inverse` and `inverse-outline` are pills; `--lc-button-link-*` and `--lc-button-ghost-*` hooks exist but are documented for no band.

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-17 | `a[lcButton]` and `lc-button` have a borderless text-link look in the band's ink (new variant or documented on-band mapping of ghost/link; the designer decides), same for both elements, in `lc-hero` (primary and at least the other dark bands) and in `lc-header` on a dark band (`theme="dark"`, and light theme with `--lc-header-bg` set). | stories + computed colour of text and icon |
| AC-18 | Renders `[slot=icon-after]` and `[slot=icon-before]` in the same ink; no border, no fill at rest; at `size` lg the hit box is at least 44 px tall (rect), at 360 and 1280 px. | `--measure` rects |
| AC-19 | Text contrast at rest, hover and active is at least 4.5:1 on every dark hero band and on the dark header (computed against the band's lightest stop); hover and active differ from rest by more than colour alone (underline or a visible tint) and are readable. Light and dark root theme. | computed contrast table in design/build, story shots |
| AC-20 | A visible focus ring on the band: at least 3:1 against the band and against the button, in `forced-colors` too (CanvasText/Highlight), `:focus-visible` only. | measurement + shot |
| AC-21 | The life-os cases render as in the boards: hero second action and header language link, DE and EN text, at 360 and 1280 px, next to the primary/inverse CTA; light and dark root. | story "On a dark band" with both cases |
| AC-22 | Defaults unchanged: ghost, link, inverse, inverse-outline render as before outside the new case (hash compare of existing button, hero and header stories). Combines with the short label (AC-1) and `loading`/`disabled` without clipped text. | `--compare`, existing specs |

### E. Header row at 1024 px (G-OP22, same file, part 2)

Need: `lc-header` `size` sm, logo xs, five `navItems`, `[slot=end]` language link + CTA (size lg). At 1024 px the German row needs about 963 px, 960 px are available (1024 - 2 x 32), so it wraps (57 to 106 px tall). English fits. Kit today: nav is in the row from 1024 px (`@media (min-width: 1024px)`, `.lc-header--has-nav`), below it in a second row. `--lc-header-nav-gap` (default `--spacing-1`) exists but is not documented; link padding is fixed `0 var(--spacing-3)` with no hook. The requester accepts any of: documented gap and padding hooks, a documented input for the nav's row-switch width, or tighter default padding between 1024 and about 1200 px.

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-23 | At least one documented, optional way lets a consumer keep this header in one row at 1024 px (hooks, an input for the switch width, or tighter defaults; the designer decides and may combine). It is named in the header JSDoc, a story and the changelog, with its default. | JSDoc/story review |
| AC-24 | Story at 1024 x 768 with the DE labels ("Fragen", "So funktioniert's", "Für wen", "Vertrauen", "Start"; end "English", "Auf die Warteliste") and the EN equivalents: with the documented setting the header is one row, 57 px tall (`size` sm, 1 px border included), no horizontal overflow (`scrollWidth` = `clientWidth`), logo, nav and end group have equal vertical centre. | `--measure` rects and heights |
| AC-25 | Every nav link and end button keeps a hit box of at least 44 px (height; width at least 44 px) at 1024 px with the setting applied. | `--measure` |
| AC-26 | Without the setting, a header renders as in 3.55.0 at 360, 768, 1024, 1280 px (hash compare of all existing header stories), unless the designer chooses tighter defaults between 1024 and about 1200 px; then the changed widths and the measured gains are listed and no header that fit before wraps now. | `--compare`, rects |
| AC-27 | Row switch and spacing hold in prerendered HTML (CSS only, no `matchMedia`, no resize listener) and with the short label (AC-1) and the 360 px rule (AC-7) unchanged. | prerender check, existing AC-7 measurements |
| AC-28 | The nav still has a visible focus ring, `aria-current` underline, and keyboard order logo, nav, end buttons; at 200 % text the nav wraps to its second row instead of overflowing. | spec + story at 200 % |

### F. Cross-cutting for D and E

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-29 | Every new input, slot, variant or hook has JSDoc with `@default` and a story with `description` and `table.defaultValue`; both READMEs, the MCP manifest (`npm run test:tools`) and the changelog (Added, Compatibility, with measured values and G-OP19/G-OP22) are updated; the Angular 21 and 22 compat check passes. | review, tools tests, compat |
| AC-30 | No change to the lazy user menu: AC-14 stays green; the header still imports no menu value, CDK or tooltip statically. | `header.lazy-menu.spec.ts` |

## Constraints

- Peer range `^21.0.0 || ^22.0.0` unchanged, no new runtime dependency, no API break: the new input or slot is optional and empty by default.
- No JavaScript for the switch (no `matchMedia`, no resize listener); the layout must hold in prerendered HTML.
- Same for D and E: no JavaScript for the row switch or the colours; no change to existing variants' look; a header without the new setting keeps the 3.55.0 geometry.
- Uses tokens, no raw colours (the on-band ink follows how `inverse` and `inverse-outline` pin their values: a literal is allowed only if documented and contrast-checked); a new public CSS hook is named `--lc-button-…` or `--lc-header-…` with a documented default.

## Assumptions

- Assumption: part 1 needs no work. 3.55.0 (released, `07d38bb`) ships it; the requester wrote against 3.54. The size test and docs note they ask for exist (`header.lazy-menu.spec.ts`, header JSDoc, CHANGELOG 3.55.0).
- Assumption: the 768 px breakpoint (or the container width) is the designer's call; the requester accepts either. Viewport media query is simplest in prerendered HTML.
- Assumption: how to reach 44 px at 360 px is the designer's call among: tighter end-slot gap and padding below about 400 px, a button size of 44 px between md and lg, a narrower logo lockup. The requester accepts any. Raising `md` to 44 px for everyone is not allowed (changes defaults).
- Assumption: no backlog rows for `lc-button` or `lc-header` (grep of `requests/BACKLOG.md` found none; only 054-n2 for modal).
- Assumption: no consumer other than life-os is known to use the header's end slot with buttons at 360 px, so the rule below 400 px is a minor.

- Assumption: G-OP19 and G-OP22 need no owner decision: both are optional additions (new variant or documented hooks), minor, and the requester accepts any of the listed ways. The 1024 px header geometry (57 px, 960 px available) is taken from the requester's measurement; the designer re-measures.
- Assumption: no backlog rows for button, hero or header (grep of `requests/BACKLOG.md`).

## Open questions

None.

## Resolution

Part 1 (kit-gap-header-menu): update life-os to kit 3.55.0. Nothing to build. The header loads `lc-menu`, the CDK overlay and `lc-tooltip` as a lazy chunk (about 28 kB gzip) on first idle or first use of the trigger; a header-only app measured 148.1 to 125.0 kB gzip initial JS. No API change; `userMenuTrigger="avatar"`, `userMenuItems`, `userMenuAriaLabel` unchanged:

```html
<lc-header userMenuTrigger="avatar" [userMenuItems]="items" userMenuAriaLabel="Open user menu" />
```

life-os should re-run `cockpit:build-app:production` and `cockpit:bundle-check --budget-js 180` after the bump; if either still fails, report the metafile as a new request.
