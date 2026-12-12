# Request 084: lc-card padding and lc-page-header title at 200 % text on narrow screens

- **From:** bundle (life-os)
- **Received:** 2026-12-11
- **Gap IDs:** life-os G-WP6, G-WP7
- **Referenced files:** /Users/eric/Documents/Projekte/life-cockpit/lc-design-system/tmp/lc-request/bundles/20261212-005424.md, /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/007-waitlist-pages/docs/ux/concepts/website-waitlist.md
- **Kit version at intake:** 3.60.0

## Requirement (verbatim)

Started by the owner on 2026-12-12 00:54: one request and one version for all items. Each item keeps its requester (from:), its directory (dir:) and its date.

## Item 1 (20261211-154844-37708)

from: life-os
dir: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/007-waitlist-pages
date: 2026-12-11 15:48
file: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/007-waitlist-pages/docs/ux/concepts/website-waitlist.md

G-WP6 (spec 007, website-waitlist §7 gap table, row G-WP6): at 320 px and 200 % text in WebKit (iPhone 15) an lc-page-header size=title H1 inside an lc-card padding=lg overhangs the card by 13 px - WebKit hyphenates 'Nachricht gesendet' to 'Nach-' (172 px) where the card leaves 94 px, because the lg padding is in rem and doubles with the text; Chromium breaks inside the word and fits. Need: the title fits its box in WebKit at 200 % text (break inside a long word after hyphenation), or a card padding that does not grow with the text on narrow screens (the mail uses 24 px on the phone). Related to request 083 (G-WP1, G-WP3).

## Item 2 (20261211-225101-23626)

from: life-os
dir: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/007-waitlist-pages
date: 2026-12-11 22:51
file: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/007-waitlist-pages/docs/ux/concepts/website-waitlist.md

G-WP7 (spec 007, website-waitlist §7 gap table, row G-WP7): at 360 px and 200 % text the text column of an lc-card padding=lg inside lc-container size=sm shrinks to about 134 px, because the container gutter (1.5 rem) and the card padding (2 rem) both grow with the text; titles break into syllables, a natural-width lc-button breaks letter by letter, lc-next-step-card's field shows a few characters. Need: below 481 px the card padding (and if needed the container gutter) fixed in px (the mail uses 24 px), so the column stays about 200 px or wider at 200 % text. Bundle with G-WP6 (same root, also on the closed page) and G-WP1/G-WP3 (request 083).
