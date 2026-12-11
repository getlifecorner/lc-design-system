# Request 083: focus methods (timeline, page header, card), list chevron room, card chevron wrap, switch label side, sm link height, description-list muted line, responsive full-width button, horizon sun ring, 082 follow-ups

- **From:** bundle (life-os, finance-intelligence, finligence, owner)
- **Received:** 2026-12-11
- **Gap IDs:** life-os G-WP1, G-WP3; finance-intelligence regeln-2026-12-10 row 1, app-shell-2026-12-11 row 1, cockpit-2026-12-11 row 1, services-2026-12-11 row 1, datenlandkarte-build-2026-12-11 row 1; finligence datenlandkarte-prove-2026-12-10 row 1, services-prove-2026-12-10 rows 1-2; follow-ups 082-n1, 082-n2
- **Referenced files:** /Users/eric/Documents/Projekte/life-cockpit/lc-design-system/tmp/lc-request/bundles/20261211-145445.md; /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/042-data-map/docs/ux/gaps/datenlandkarte-prove-2026-12-10.md, /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/043-contract-gaps/docs/ux/gaps/services-prove-2026-12-10.md, /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/044-web-code-cleanup/docs/ux/gaps/regeln-2026-12-10.md, /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/044-web-code-cleanup/docs/ux/gaps/cockpit-2026-12-11.md, /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/035-source-precedence/docs/ux/gaps/datenlandkarte-build-2026-12-11.md, /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/044-web-code-cleanup/docs/ux/gaps/services-2026-12-11.md, /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/044-web-code-cleanup/docs/ux/gaps/app-shell-2026-12-11.md, /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/007-waitlist-pages/docs/ux/concepts/website-waitlist.md
- **Kit version at intake:** 3.59.0

## Requirement (verbatim)

Started by the owner on 2026-12-11 14:54: one request and one version for all items. Each item keeps its requester (from:), its directory (dir:) and its date.

## Item 1 (20261209-132129-082-followups)

from: owner
dir: /Users/eric/Documents/Projekte/life-cockpit/lc-design-system
date: 2026-12-09 13:21

Follow-ups 082-n1, 082-n2 of request 082 (owner 2026-12-09: next bundle, not backlog): on an lc-hero band the lc-select panel, lc-switch, lc-datepicker, lc-combobox, lc-number-input and lc-search-input keep the page palette (only input, textarea, select field, checkbox and radio take the band's ink; Known in 3.59.0); 22 raw colours left in stories (13 named white/black, 1 #fafafa, 8 coloured demo borders); details in requests/BACKLOG.md rows 082-n1, 082-n2 and requests/082-footer-row-transitions-focus-backlog/build.md (O2a, deviation 12).

## Item 2 (20261210-180027-29811)

from: finligence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/042-data-map
date: 2026-12-10 18:00
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/042-data-map/docs/ux/gaps/datenlandkarte-prove-2026-12-10.md

datenlandkarte-prove-2026-12-10 row 1 (Darstellung, ADR-0047): lc-card collapsible with headerActionWrap lets the chevron wrap alone; it should follow the action as the docs say

## Item 3 (20261210-233448-69408)

from: finligence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/043-contract-gaps
date: 2026-12-10 23:34
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/043-contract-gaps/docs/ux/gaps/services-prove-2026-12-10.md

services-prove-2026-12-10 rows 1-2: (1) lc-switch labelPosition='right' renders the label left (row-reverse in .lc-switch-wrapper--label-right), function; (2) Darstellung, ADR-0047: a flush sm link stays 44 px high on the desktop, wanted as high as an sm button by opt-in. After the merge the file is also at /Users/eric/Documents/Projekte/usm/finance-intelligence/docs/ux/gaps/services-prove-2026-12-10.md

## Item 4 (20261210-233700-81809)

from: finance-intelligence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence
date: 2026-12-10 23:37
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/044-web-code-cleanup/docs/ux/gaps/regeln-2026-12-10.md

Row 1 (regeln-2026-12-10.md, from spec 044; once merged on main it is at docs/ux/gaps/regeln-2026-12-10.md): lc-timeline has no public focusItem(idOrIndex). After 'Mehr anzeigen' the consumer has to move the focus to the first new entry's title without a tab stop (WCAG 2.4.3), and today it queries 'lc-timeline ol > li' and the heading inside it. Proposal: focusItem(idOrIndex) like lc-list focusItem. It focuses the item's title after the next render (in a selectable timeline, the item's button) and does nothing for an unknown item. Function only (ADR-0009), no look change.

## Item 5 (20261211-001640-30949)

from: finance-intelligence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence
date: 2026-12-11 00:16
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/044-web-code-cleanup/docs/ux/gaps/app-shell-2026-12-11.md

row 1 (app-shell-2026-12-11): lc-page-header has no public way to focus its heading. Request a public method focusTitle() on lc-page-header, like focusTitle() of lc-card (3.54): it gives the title's heading tabindex=-1 and focuses it at any level (1, 2, 3); without a title it does nothing; the heading gets no own tab stop, a screen reader announces the title with its level, axe passes. Occasion: on a page with numbers the focus moves to the page title once 'Erneut versuchen' has changed the state (WCAG 2.4.3). Story: a German page 'Kosten' whose title gets the focus after 'Erneut versuchen'. A function (ADR-0009), no look change, defaults unchanged.

## Item 6 (20261211-001641-30976)

from: finance-intelligence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence
date: 2026-12-11 00:16
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/044-web-code-cleanup/docs/ux/gaps/cockpit-2026-12-11.md

row 1 (cockpit-2026-12-11): lc-card focusTitle() (3.54) returns at once when the card has no title, even when the card itself is the button (clickable, clickTarget=card). Request: focusTitle() also focuses a clickable card that is itself the button when it has no title, as it does with a title; alternatively a public focus() on lc-card that focuses the card's own button. A card without a title that is not clickable still does nothing, nothing is activated. Accepted when: such a card gets the focus with its focus ring, a screen reader announces its ariaLabel, axe passes. Occasion: when the receipt of a quota closes, focus returns to the quota's clickable card around its lc-progress-ring (WCAG 2.4.3). Story: a German row of quotas whose second card gets the focus back. A function (ADR-0009), no look change, defaults unchanged.

## Item 7 (20261211-003105-47750)

from: finance-intelligence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence
date: 2026-12-11 00:31
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/044-web-code-cleanup/docs/ux/gaps/services-2026-12-11.md

row 1 (services-2026-12-11): lc-list with showChevron: an input reserveChevron (boolean, default false) keeps the chevron's room empty at the end of plain rows, so in a list that mixes href rows and plain rows, each drawn by an lcListItem template ending with an amount, every amount ends at one right edge. Plain rows show no chevron, get no focus and read nothing more; without the input every list stays as in 3.55. Accepted when a German story with mixed href and plain template rows shows one right edge for all amounts at 360 and 1280 px, axe passes. Function, not a look change (ADR-0009).

## Item 8 (20261211-115803-70216)

from: 035-source-precedence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/035-source-precedence
date: 2026-12-11 11:58
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/035-source-precedence/docs/ux/gaps/datenlandkarte-build-2026-12-11.md

row 1 (datenlandkarte-build-2026-12-11): lc-description-list has no muted line under the term; Finligence needs the role of a source under its name in the receipt, with the value and its datetime kept on the first line

## Item 9 (20261211-124134-29802)

from: life-os
dir: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/007-waitlist-pages
date: 2026-12-11 12:41
file: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/007-waitlist-pages/docs/ux/concepts/website-waitlist.md

G-WP1 and G-WP3 (website-waitlist §6.11 and the §7 gaps table, spec 007, owner decided kit first on 2026-12-11). G-WP1: lc-button needs a responsive full width: full width below 481 px, natural width from 481 px up (the rule LifeCorner's mails use); today fullWidth is a static boolean. G-WP3: .lc-horizon cuts the sun's outer ring at the top on every page, because its min-height (land + r + 22 px) is smaller than the ring's outer radius (r + 46 px); it needs min-height land + r + 46 px + 1 or an equivalent fix, so the ring shows whole.
