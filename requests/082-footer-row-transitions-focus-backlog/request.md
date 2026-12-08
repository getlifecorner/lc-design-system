# Request 082: lc-footer links in one row, no transitions on load, header tab order on two rows, hero band focus rings for all variants, backlog

- **From:** bundle (life-os, owner)
- **Received:** 2026-12-08
- **Gap IDs:** life-os kit-gap-footer-row; life-os one-pager transitions on load; life-os one-pager header tab order (UX review 2026-12-08); follow-ups 080-s1, 080-s2, 080-s3; backlog 054-n2, 080-n1
- **Referenced files:** /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/website-relaunch/specs/website-relaunch/kit-gap-footer-row.md, /Users/eric/Documents/Projekte/life-cockpit/lc-design-system/requests/080-hero-primary-focus-ring/release.md (Open items), /Users/eric/Documents/Projekte/life-cockpit/lc-design-system/tmp/lc-request/bundles/20261208-122637.md
- **Kit version at intake:** 3.58.1

## Requirement (verbatim)


Started by the owner on 2026-12-08 12:26: one request and one version (3.59.0), "mit gesamten Backlog": every row of requests/BACKLOG.md ships in this version too. Each item keeps its requester (from:), its directory (dir:) and its date.

## Item 1 (20261208-104524-26670)

from: life-os
dir: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/website-relaunch
date: 2026-12-08 10:45

Not blocking (life-os one-pager, kit 3.56.0): kit transition rules fire on the first style application after load, from browser defaults to the styled values, inside lc-hero bands – color on lc-chip--quiet (14 on the page), about 15 properties on .input-container.input-lg, the primary button and an inline link button; 36 transitions at 360 px DE right after load (measured by the website-creator 2026-12-08). Request: skip transitions until the first style is applied (e.g. @starting-style or a class after first paint), so pages don't animate on load and e2e can read a settled page.

## Item 2 (20261208-113514-76202)

from: life-os
dir: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/website-relaunch
date: 2026-12-08 11:35

Not blocking (life-os one-pager, kit 3.56.0, UX review 2026-12-08): lc-header with an anchor nav that moves to a second row on phones: the DOM/tab order is logo, nav links, then [slot=end] (language, CTA), but visually the end slot sits in row 1 beside the logo and the nav in row 2, so keyboard focus jumps logo → row 2 → back to row 1 (WCAG 2.4.3 borderline). Request: on the two-row layout, tab order follows the visual rows (logo, end slot, nav) or document how a consumer orders it.

## Item 3 (20261208-122320-080-followups)

from: owner
dir: /Users/eric/Documents/Projekte/life-cockpit/lc-design-system
date: 2026-12-08 12:23

Follow-ups 080-s1, 080-s2, 080-s3 of request 080: non-primary button variants (secondary, outline, ghost, danger, warning, info, link) on a dark lc-hero band keep a 1.05–2.03:1 focus ring; a primary button directly on the band inside [hero-media] keeps the default 1.05–2.03:1 ring; a primary button on a white card in the hero body or footer gets a white ring on white (1:1, new with 3.58.1) — one root: the band ring is chosen per variant rather than per surface; details in requests/080-hero-primary-focus-ring/release.md Open items.

## Item 4 (20261208-122555-7092)

from: life-os
dir: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/website-relaunch
date: 2026-12-08 12:25
file: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/website-relaunch/specs/website-relaunch/kit-gap-footer-row.md

Owner 2026-12-08: kit first. Wanted for go-live 2026-12-10: lc-footer links in one row (compact drops sections; non-compact stacks them in a column). Details in the file. (Taken over from a queued --now run on the owner's choice "Übernehmen und bündeln" 2026-12-08, to ship in the 3.59.0 bundle.)

## Item 5 (backlog, whole requests/BACKLOG.md as of 2026-12-08 12:26)

from: owner
dir: /Users/eric/Documents/Projekte/life-cockpit/lc-design-system
date: 2026-12-08 12:26

| ID | Component | Finding | Source |
|---|---|---|---|
| 054-n2 | modal, confirm-dialog | AC-6: WebKit not automated; manual Safari/iOS check of the *Focus return (3.34)* stories (`document.activeElement` = the trigger's `<button>` after close). Still open after 055, 056, 057, 065 AC-24, 068, 071, 072 AC-19 (2026-11-21): WebKit not installed here, no Playwright library in the session. Still open after 072. 2026-12-06: still no WebKit driver in the agents' environment (074; no Playwright package, `npx playwright` needs an approval); 074 adds the *initial focus* stories to the same check (modal, confirm-dialog, Chromium only). | 054 build.md, Deviations; 074 build.md |
| 080-n1 | button, hero | Contrast values are quoted two ways: design §5 rounded (5.21, 13.18, 14.68, 7.56, 8.87), spec, story and changelog floored (5.20, 13.17, 14.67, 7.55, 8.86); minimums equal. Keep the floored ones | 080 review finding 4 |

## Referenced file, verbatim (/Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/website-relaunch/specs/website-relaunch/kit-gap-footer-row.md)

# Kit gap: `lc-footer` links in one row

From life-os (LifeCorner), 2026-12-08. **Wanted for the go-live of 2026-12-10.** The owner checked the one-pager on a wide desktop: the footer "does not look good". Kit version at writing: 3.58.0.

Concept `docs/ux/concepts/website-one-pager.md` §5 row "Footer" and §9 (approved with the canvas, board op6/op7): `lc-footer compact`, `variant="dark"`, the four links (Impressum, Datenschutz, Kontakt, LinkedIn) **in one row** with the © line; on a phone they wrap to two rows.

## What the kit does today

- `compact` drops `sections` entirely: only the © line is left.
- Without `compact`, every section is a column with an uppercase heading and the links stacked (44 px each). With one section of four links on a 1600 px screen, this leaves a narrow column at the left edge, ~300 px tall, with empty space beside it.

## What we need

A documented way to show one link list as a **row**, e.g. `compact` keeping the links of a single section (or a `layout="row"` input):

- links in one row with a gap, wrapping when there is no room; the © line in the same row at the end from 768 px, below on narrow screens;
- no visible section heading in that layout, the `<nav>` keeps `navAriaLabel`;
- 44 px link targets (as today), focus ring, `dark`/`primary` variants, `rel` and `external` as today;
- the inline padding still follows `--lc-density-padding-lg` (life-os aligns header, content and footer with it).

Defaults unchanged for existing footers.

## Acceptance (in life-os)

On `/de/` and `/en/`, at 360, 1280 and 1600 px, light and dark: the four links sit in one row (two rows allowed at 360 px), the © line is in the same row from 768 px, the footer's left edge matches the header logo's, and the footer is at most ~120 px tall from 768 px.

## Timing

`--now`: the go-live is 2026-12-10. If it is not released by 2026-12-09 evening, life-os ships the current column footer, aligned to the page edge, and switches after the release.

## Item 6 (added 2026-12-08 15:05 from a queued life-os --now call, owner: "Wenn noch neue Anforderungen von life-os kommen, dann bitte mit aufnehmen")

from: life-os
dir: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/website-relaunch
date: 2026-12-08 15:05
file: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/website-relaunch/specs/website-relaunch/kit-gap-faq-disclosure.md

G-OP28: lc disclosure without JavaScript (native details/summary) for the website FAQ, wanted for go-live 2026-12-10

### Referenced file, verbatim (/Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/website-relaunch/specs/website-relaunch/kit-gap-faq-disclosure.md)

# Kit gap: a disclosure that works without JavaScript (G-OP28)

From life-os (LifeCorner), 2026-12-08. **Wanted for the go-live of 2026-12-10.** Owner decision: "kit first" (`--now`). Kit version at writing: 3.58.1.

The LifeCorner website (`apps/website`) is prerendered Angular and ships **no JavaScript** (build check: no `<script>` in the HTML). Its one-pager gets an FAQ with six questions (concept `docs/ux/concepts/website-one-pager.md`, R21, D-OP12). `lc-accordion` / `lc-accordion-group` toggle through Angular event handlers, so on this site the answers could never be opened.

## What we need

A documented way to render a question/answer list whose items open and close **without JavaScript**, e.g. a `lc-disclosure` (or an `lc-accordion` mode) that renders native `<details>` / `<summary>`:

- the summary is the question, with a heading level input (`h3` on the site) inside or as the accessible name; a chevron that turns with `[open]` (CSS only, respects `prefers-reduced-motion`);
- the answer is projected content (text, links);
- `open` input for the initial state; works in SSR/prerender, no hydration needed;
- 44 px minimum target for the summary, kit focus ring, kit tokens for borders, spacing and type; light and dark;
- an optional group style (dividers between items, as `lc-accordion-group` looks today);
- no `aria-expanded` duplication: native semantics only.

Defaults of `lc-accordion` unchanged.

## Acceptance (in life-os)

On `/de/` and `/en/` with JavaScript off (Playwright `javaScriptEnabled: false`): six FAQ items, closed by default, each opens on click/Enter/Space and closes again; the summary has an h3 or the question as its accessible name; axe clean; 360 px: no horizontal scroll, long German words wrap.

## Timing

`--now`. If it is not released by 2026-12-09 evening, life-os ships the FAQ with all answers open (typography only) and switches after the release.
