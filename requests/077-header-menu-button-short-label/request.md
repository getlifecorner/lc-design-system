# Request 077: lc-header without the menu in the initial bundle, short button labels on phones

- **From:** life-os
- **Received:** 2026-12-08
- **Gap IDs:** life-os kit-gap-header-menu (part 1, also item 6 of request 076); G-OP17 (part 2, added 2026-12-08); G-OP19, G-OP22 (added 2026-12-08)
- **Referenced files:** /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/website-relaunch/specs/website-relaunch/kit-gap-header-menu.md
- **Kit version at intake:** 3.55.0

## Requirement (verbatim)

Arguments after the file path:

> --from life-os Blocking: lc-header pulls lc-menu, the CDK overlay and lc-tooltip into the consumer's initial bundle (cockpit 195 kB gzip > 180 kB budget on 3.54). Defer them; details in the file. Owner 2026-12-07: run after 076 (3.55.0) is released, as the next version.

File content (`kit-gap-header-menu.md`, as read on 2026-12-08):

# Kit gap: `lc-header` puts `lc-menu`, the CDK overlay and `lc-tooltip` into every consumer's initial bundle

From life-os (LifeCorner), 2026-12-07. Owner decision: fix it in the kit ("kit first"). **Blocking:** the cockpit build fails its budget on kit 3.54, so the website relaunch cannot merge and go live.

## What we measured

The cockpit's initial JS (esbuild metafile, production build) after the bump from kit 3.40.0 to 3.54.0:

| Part of the initial JS (raw) | 3.40.0 | 3.54.0 |
|---|---|---|
| kit `menu` | 13.1 KiB | 53.9 KiB |
| `@angular/cdk` (overlay, scrolling, bidi, portal) | 0 | 66.0 KiB |
| kit `tooltip` | 0 | 8.2 KiB |
| whole kit | 199.0 KiB | 265.1 KiB |

- The initial JS is **195.3 kB gzip**. Our budget (ADR-0012, mobile first) is **180 kB gzip**.
- The raw initial JS is 763 kB. Angular's budget error is at 750 kB.

## Cause

- `fesm2022/lifecorner-angular-ui-kit-header.mjs` imports `@lifecorner/angular-ui-kit/menu` statically.
- Since 3.48.0 (the `anchor` overlay, usm-x rows 53–58), `menu` imports:
  - `@angular/cdk/overlay`, `@angular/cdk/scrolling` and `@angular/cdk/bidi`;
  - `@lifecorner/angular-ui-kit/tooltip`, which brings `@angular/cdk/portal`.
- An app shell that renders `lc-header` therefore carries all of this in its first load, even when the user menu is never opened.
- Our shell uses `lc-header` with `userMenuTrigger="avatar"`, `userMenuItems` and `userMenuAriaLabel`. It imports no `lc-menu` or tooltip of its own.

## What we need

- `lc-header` must no longer bring `lc-menu`, the CDK or `lc-tooltip` into the consumer's initial bundle.
- Possible ways (your choice):
  - the user menu inside `@defer`, loaded on the trigger's interaction or hover, or on idle;
  - `lc-menu` loading the overlay only when a popup is opened;
  - another way you find.
- Keep:
  - the header's API;
  - the rendering of the closed header;
  - the menu's keyboard and focus behaviour once it is open, so the first open from the keyboard (Enter or Space on the avatar) opens the menu and focuses the first item.
- Ideally:
  - a size test in the kit, so a later change cannot pull the overlay back into a header-only bundle;
  - a note in the header docs on what it loads lazily.

## Acceptance (in life-os)

- `cockpit:build-app:production` passes its 750 kB raw initial budget.
- `cockpit:bundle-check --budget-js 180` passes on every page.
- The menu chunk is no longer in the initial chunk list.

## Timing

Our go-live waits for 3.55.0 (request 076). If this fits into 3.55.0, good. Otherwise ship it as the next version right after it.

## Part 2 (added 2026-12-08, same header): a short label on phones (G-OP17)

The same header needs a second change. Both parts block our go-live, so one release is enough.

### What we need

`a[lcButton]` (and `lc-button`) shows a shorter visible label below a width, without JavaScript, and renders correctly in prerendered HTML. Our header uses it twice:

| Element | ≥ 768 px | Below 768 px (board at 360) |
|---|---|---|
| CTA, `a[lcButton]` primary | "Auf die Warteliste" / "Join the waitlist" | "Warteliste" / "Waitlist" |
| Language link, `a[lcButton]` ghost | "English" / "Deutsch" | "EN" / "DE" |

- The accessible name stays the full label, or the explicit `aria-label` when one is set, so WCAG 2.5.3 (label in name) holds for both texts.
- A possible API, your choice: a `shortLabel` input, or a `[slot=label-short]`, with a documented breakpoint (768 px, or the container's width).

### What we do today (interim, never shipped)

We render two spans and switch them in our page-level CSS. The rule is marked `interim: DS gap G-OP17`.

### Also needed: the end slot must fit at 360 px

`lc-header` at 360 px must fit the logo (`logoSize` xs) and two `a[lcButton]` in `[slot=end]` in one row, at 44 px targets. In 3.54 it does not, even with the short labels. We measured on our built site (2026-12-08):

| Density on `<html>` | Padding per side / gap | Size lg, 49 px tall: "EN" 74 + "Warteliste" 135 | Size md, 42 px tall: "EN" 55 + "Warteliste" 111 |
|---|---|---|---|
| comfortable (our site) | 24 / 24 | 421 px: wraps | fits on EN pages only; below 44 px |
| cosy | 16 / 16 | 389 px: wraps | fits on EN pages only; below 44 px |
| compact | 12 / 8 | **365 px: 5 px too wide** on DE pages; EN pages fit ("DE" 73 + "Waitlist" 113) | fits on both; below 44 px |

- The logo at `logoSize` xs is 116 px wide.
- Only size lg reaches 44 px.
- The header has no spacing input: `--lc-header-padding-x` is internal and comes from the density tokens.

Possible ways, your choice:
- tighter end-slot spacing and padding below about 400 px;
- a button size between md and lg that is 44 px tall;
- a narrower logo lockup at small widths.

We need at least 5 px at compact density. With our comfortable density we need about 61 px.

### Acceptance

- At 360 px the header shows the logo, "EN" and "Warteliste" in one row, with the anchor nav in the second row.
- Every target is at least 44 px.
- At 768 px and 1280 px the header shows the full labels.
- Both the short and the full label are part of the accessible name.

## Added on 2026-12-08 (owner decision 2026-12-08 02:22): follow-up from life-os, verbatim

- **From:** life-os (`scripts/lc-request.sh --now --from life-os --file specs/website-relaunch/kit-gap-on-band-links.md`, queued 2026-12-08 ~02:19 and stopped by the dispatcher when the owner folded it into 077)
- **Referenced file:** /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/website-relaunch/specs/website-relaunch/kit-gap-on-band-links.md

Arguments after the file path:

Follow-up to 077: a text-link button variant on a dark band (G-OP19) and the German header row at 1024 px (G-OP22); details in the file. Owner 2026-12-08: kit first, run after 077 as the next version.

File content:

# Kit gap: text links on a dark band, and the header row at 1024 px

From life-os (LifeCorner), 2026-12-08. Owner decision: fix both in the kit ("kit first"); the website relaunch goes live only with them (D-OP4 B: interims never ship). Follow-up to request 077 (same header and button area); kit version at writing: 3.55.0.

Boards: the approved Claude Design canvas of the one-pager, artboards op1 (DE, 360 px) and op6 (DE, 1280 px). Concept: `docs/ux/concepts/website-one-pager.md` §7, rows G-OP19 and G-OP22.

## 1. A text-link button on a dark band (G-OP19)

### What we need

The boards draw two links as borderless text on the dark hero band:

| Where | Label | Today (3.55) |
|---|---|---|
| hero, second action next to the primary CTA | "So funktioniert's →" (icon after) | `a[lcButton] variant="inverse-outline" size="lg"`: a bordered pill |
| header on the band, language link | "English" (DE pages), "Deutsch" (EN pages) | `inverse-outline`: a bordered pill |

`a[lcButton]` `variant` ghost/link have no documented colours on a band: inside `lc-hero color="primary"` and inside `lc-header` on a dark band (`theme="dark"`, or the light theme with `--lc-header-bg` set to the band colour) they render with light-surface colours. The header's dark mapping reaches `lc-button` but not `a[lcButton]`.

A variant (or an on-band mapping of ghost/link) for `a[lcButton]` and `lc-button` that:
- renders borderless text in the band's ink, with the `[slot=icon-after]` icon;
- keeps the 44 px touch height at `size` lg and a visible focus ring on the dark band;
- has hover and active states readable on the band, contrast AA in both themes;
- works inside `lc-hero` (primary) and inside `lc-header` on a dark band.

### Acceptance (in life-os)

The hero's second action and the header's language link render as text links on the band (op1, op6), 44 px tall, with a visible focus ring; contrast checks green in light and dark.

## 2. The header row at 1024 px (G-OP22)

### What we measured

`lc-header` `size` sm, logo `xs`, five `navItems` and `[slot='end']` with the language link and the CTA (`size` lg). At 1024 px the kit shows the nav in one row. On German pages the row needs about 963 px, but 960 px are available (1024 − 2 × 32 px padding), so the header wraps to two rows (57 → 106 px tall). English pages fit.

German labels: "Fragen", "So funktioniert's", "Für wen", "Vertrauen", "Start"; end slot "English" and "Auf die Warteliste".

### What we need

At least one documented way for a consumer to keep the row in one line at 1024 px, for example:
- a documented nav gap or nav-link padding hook (today `--lc-header-nav-gap` and the link padding exist in the CSS but are not documented), or
- a documented input for the width at which the nav moves to its second row (so a consumer can keep the second row up to about 1100 px), or
- tighter default link padding between 1024 and about 1200 px.

Touch targets stay 44 px.

### Acceptance (in life-os)

At 1024 × 768 on German and English pages the header is one row (57 px), nothing overflows, and every link keeps a 44 px target.

## Timing

Queued with `--now` behind request 077; run as the next version after 077.
