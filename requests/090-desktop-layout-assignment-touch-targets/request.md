# Request 090: Desktop layout (sidenav, app shell, app page, page header, next-step row), drag-and-drop assignment, sticky table column, card footer, touch targets, retiring the old docs host

- **From:** bundle (life-os, finligence, owner)
- **Received:** 2026-12-22
- **Gap IDs:** DG-1, DG-2, DG-3, DG-4, DG-5, CC-3 (life-os); V11-1, V11-2 (finligence, rows 1 and 2); B-1, B-4, B-5, B-8, B-9, 089-s1, 089-s2 (owner, from 089); retiring the old docs host (owner); desktop-2026-12-22 rows 1 to 5 (finance-intelligence, item 11)
- **Referenced files:** /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/ux-desktop-redesign/docs/ux/concepts/desktop.md (sections 5.1, 5.2, 5.4, 7); /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/005-contract-discovery/specs/010-contract-discovery/kit-gaps.md (CC-3, round 2); /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/048-column-mapping/docs/ux/gaps/quellen-2026-12-21.md (rows 1, 2); requests/089-demo-app-domain-button-target/review.md (Round 3, list B; B-13; B-15); requests/089-demo-app-domain-button-target/release.md (Open items); tmp/lc-request/bundles/20261222-111439.md
- **Added while running:** item 11, /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/desktop-konzept/docs/ux/gaps/desktop-2026-12-22.md (rows 1 to 5)
- **Kit version at intake:** 3.64.0

## Requirement (verbatim)

# Bundle of 10 collected requirements

Started by the owner on 2026-12-22 11:14: one request and one version for all items. Each item keeps its requester (from:), its directory (dir:) and its date.

## Item 1 (20261221-010416-96027)

from: finligence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/048-column-mapping
date: 2026-12-21 01:04
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/048-column-mapping/docs/ux/gaps/quellen-2026-12-21.md

Finligence, Quellen V11 (spec 048): row 1 sticky first column in lc-table; row 2 a new drag-and-drop assignment of pool items to slots with a select, tap and keyboard path. The owner waits with the concept approval for row 2.

## Item 2 (20261221-122851-089-review-list-b)

from: owner
dir: /Users/eric/Documents/Projekte/life-cockpit/lc-design-system
date: 2026-12-21 12:28

Follow-ups B-1, B-4, B-5, B-8, B-9 of request 089 (owner decision 2026-12-21: next bundle): B-1 (must-fix) the horizontal lc-stepper is unreadable at 360 px, circles cover titles and descriptions overlap, needs a short design; B-4 (should-fix) the × of an sm lc-chip in the split form fails WCAG 2.5.8; B-5 (should-fix) the scrolling body of lc-page-layout `scroll-body` can't be reached by keyboard (WCAG 2.1.1); B-8 (should-fix) lc-scatter-plot and lc-heatmap have a fixed width and make the page scroll sideways at 360 px; B-9 (should-fix) targets under 44 px below 1024 px in tabs, menu items, filter-bar, options, list rows, accordion sm, sidenav ×, stage-list and clickable chips; details in requests/089-demo-app-domain-button-target/review.md Round 3, list B.

## Item 3 (20261222-083852-21911)

from: life-os
dir: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/005-contract-discovery
date: 2026-12-22 08:38
file: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/005-contract-discovery/specs/010-contract-discovery/kit-gaps.md

CC-3: lc-card needs a footer layout that keeps two equal buttons in one row at any card width (proposal: footerLayout="equal-inline", min-width 0, labels may break to two lines before the row wraps). Today footerLayout="equal" stacks them below 480 px card width, so a 360 px phone card doubles in height. Owner decided kit first on 2026-12-22. Context: docs/ux/concepts/contract-candidates.md section 7 (CC-3) and W1/W10.

## Item 4 (20261222-103032-retire-old-docs-host)

from: owner
dir: /Users/eric/Documents/Projekte/life-cockpit/lc-design-system
date: 2026-12-22 10:30

Retire the old docs host design.life-cockpit.de (owner goal 2026-12-22: "Mein Ziel ist es, dass design.life-cockpit.de nicht mehr gibt"; the MCP moves to design.lifecorner.de completely). Preconditions, to check first: 3.64.0 is released, https://design.lifecorner.de with /demo/ and /mcp answers, and the owner confirms that every consumer's MCP configuration points at https://design.lifecorner.de/mcp. Then remove from the repository what only serves the old host: the old-host job and its serve/redirect input in .github/workflows/deploy-docs.yml, the CDK app of the old stack (tools/infra/lib/docs-stack.ts, functions/redirect-to-new-host.js, their tests, cdk-outputs.json if nothing else needs it), the old-host modes of tools/infra/check-host.mjs, the old-host checks in .claude/agents/release-manager.md, and the sentence on the old host in CLAUDE.md. The curl rule for the old host in .claude/settings.json is the owner's to remove. Historical changelog entries stay; the new entry says that the old host is gone and names the new addresses, because READMEs of already published versions still link to the old host. Write the owner's one-time steps (German, exact, with check and undo, in the git-ignored tmp/): delete the old stack in the docs account, its certificate and Route 53 zone if nothing else uses them, the organization secret AWS_ROLE_ARN if no other repository uses it, and last the entries of design.life-cockpit.de at Strato. Order: the pipeline must stop deploying to the old host before its stack is deleted. No change to the package's API or rendering.

## Item 5 (20261222-103901-49423)

from: life-os
dir: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/ux-desktop-redesign
date: 2026-12-22 10:39
file: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/ux-desktop-redesign/docs/ux/concepts/desktop.md

DG-1: lc-sidenav needs a slot pinned to the rail's bottom (proposal: [sidenav-bottom]) for the member button, used with lc-app-shell navPlacement="full-height" and no header band from 1024 px. It stays at the bottom while the items scroll, has a sensible form on the collapsed rail, and works with lc-menu position="top-left" opening upwards. Also answer: can lc-app-shell drop the header from 1024 px, so that no second, hidden user menu exists? Owner decided kit first on 2026-12-22. Checked against the 3.63.1 docs. Context: docs/ux/concepts/desktop.md (branch ux/desktop-redesign), sections 5.1, 5.2 and 7. Additive, defaults unchanged, below 1024 px nothing changes.

## Item 6 (20261222-103902-49442)

from: life-os
dir: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/ux-desktop-redesign
date: 2026-12-22 10:39
file: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/ux-desktop-redesign/docs/ux/concepts/desktop.md

DG-2: lc-next-step-card needs a slim one-row form for wide pages (proposal: layout="row" or density="compact"), about 80 px high: icon bubble 40 px, title 18 px, message beside or under the title on one line, button at natural width on the right; actionsStyle="equal" with two buttons must fit too. Today variant="soft" has a 56 to 60 px bubble and a 20 to 28 px title and is too tall. Owner decided kit first on 2026-12-22. Checked against the 3.63.1 docs. Context: docs/ux/concepts/desktop.md (branch ux/desktop-redesign), sections 5.1, 5.2 and 7. Additive, defaults unchanged, below 1024 px nothing changes.

## Item 7 (20261222-103903-49461)

from: life-os
dir: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/ux-desktop-redesign
date: 2026-12-22 10:39
file: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/ux-desktop-redesign/docs/ux/concepts/desktop.md

DG-3: lc-app-shell needs the horizon as a band at the top of the page (proposal: horizonPlacement="top" with a height hook, 148 px in our design), with half sun and the [shell-horizon-figure] slot on the right; the greeting stands on it. Today the horizon exists only at the page's end. Owner decided kit first on 2026-12-22. Checked against the 3.63.1 docs. Context: docs/ux/concepts/desktop.md (branch ux/desktop-redesign), sections 5.1, 5.2 and 7. Additive, defaults unchanged, below 1024 px nothing changes.

## Item 8 (20261222-103904-49480)

from: life-os
dir: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/ux-desktop-redesign
date: 2026-12-22 10:39
file: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/ux-desktop-redesign/docs/ux/concepts/desktop.md

DG-4: lc-app-page needs a multi-column page grid from 1024 px (proposal: columns="main-side | list-detail | equal", widths as CSS hooks). Widths per window are in the table of section 5.2 and the page tables of 5.4, e.g. at 1440 px main 752 + side 344, list 304 + table 792, gap 24. DOM order stays the phone order (no CSS order), columns use minmax(0, 1fr). Today there is one centred column plus page-aside, which is 360 to 460 px, starts at 1280 px and needs a label. Replaces what life-os used from AS-35 and AS-36 (reserved empty aside, wide page). Owner decided kit first on 2026-12-22. Checked against the 3.63.1 docs. Context: docs/ux/concepts/desktop.md (branch ux/desktop-redesign), sections 5.1, 5.2 and 7. Additive, defaults unchanged, below 1024 px nothing changes.

## Item 9 (20261222-103905-49499)

from: life-os
dir: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/ux-desktop-redesign
date: 2026-12-22 10:39
file: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/ux-desktop-redesign/docs/ux/concepts/desktop.md

DG-5: lc-page-header needs a title scale that does not grow with the window (proposal: size="title-compact", 32 px on desktop) and a cap hook for size="display" (36 px at 1024, 40 px from 1280, 48 px from 1680). Today title grows to 40, 44, 48 px and display is 52 to 72 px from 1024 px. Owner decided kit first on 2026-12-22. Checked against the 3.63.1 docs. Context: docs/ux/concepts/desktop.md (branch ux/desktop-redesign), sections 5.1, 5.2 and 7. Additive, defaults unchanged, below 1024 px nothing changes.

## Item 10 (20261222-111412-089-follow-ups)

from: owner
dir: /Users/eric/Documents/Projekte/life-cockpit/lc-design-system
date: 2026-12-22 11:14

Follow-ups 089-s1, 089-s2 of request 089: 089-s1 (B-13, should-fix) the three mode buttons of a disabled lc-rich-text-editor stay tab stops and still switch the mode by keyboard, faded to 0.6 so their text fails the contrast check; 089-s2 (B-15, should-fix) the lc-date-range-picker panel is part of the scrolling body in a short dialog, which shows only 113 of its 396 px, so open it in an overlay as lc-datepicker does (replaces the A-14 code); details in requests/089-demo-app-domain-button-target/release.md Open items and review.md (rounds 4 and 5).

## Item 11 (20261222-122039-40495), added 2026-12-22 12:24 while the request was running

from: finance-intelligence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/desktop-konzept
date: 2026-12-22 12:20
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/desktop-konzept/docs/ux/gaps/desktop-2026-12-22.md

rows 1 to 5: the desktop workspace of Finligence. Rows 1 and 2 first; the bottom slot of the sidenav and the page columns are already in request 090 and not asked for again.

### Content of the referenced file (verbatim, table padding removed, headings one level down)

#### Kit request from the Finligence desktop concept „Arbeitsfläche“ (2026-12-22, approved 2026-12-22)

- **From:** finance-intelligence (Finligence, IT finance controlling, Angular 22, `@lifecorner/angular-ui-kit` 3.62.0 installed; checked through the `lc-design-system` MCP on 2026-12-22, and against kit request 090, which already covers the bottom slot of the sidenav and the columns of `lc-app-page`: no request for those here)
- **Approved concept:** [docs/ux/concepts/desktop.md](../concepts/desktop.md), section 7 („Lücken im Design-System“, German), decided in [ADR-0061](../../adr/0061-the-desktop-is-a-workspace-with-its-depth-beside-the-page.md). Canvas: „Finligence – Desktop“ (private).
- **Look:** none requested. All five rows ask for a function; every default keeps its look (ADR-0009).
- **Priority:** row 1 and 2 first, they belong to the frame and to „Kosten“, which are built first. The concept has an interim way for every row, so nothing waits.
- **Status:** collected on 2026-12-22 in the design system's inbox as 20261222-122039-40495.

| #  | Component  | Gap  | Proposal  | Accepted when  |
| --- | --- | --- | --- | --- |
| 1  | `lc-sidenav`  | Items are at least 44 px high in every density. 13 to 14 targets under five fixed headings need 1,004 to 1,108 px, so the menu scrolls at 1440 × 900 px and its last targets are out of sight. | An optional item size for a fine pointer, for example `itemSize="sm"` with 36 px, for the wide menu and the rail. With a coarse pointer the items stay at 44 px. The default stays as it is.  | With the option the items are 36 px high with a fine pointer and 44 px with a coarse one; 14 items under five headings and the bottom slot fit 900 px; focus ring, badge and current mark are not cut; without the option nothing changes.  |
| 2  | New, or `lc-progress-bar` | No bar shows a value against a target on one scale. „Prognose gegen Budget“ needs actuals, forecast and budget in one bar, also when the forecast passes the budget.  | A scale bar with one or two values (a solid part and a lighter part up to the forecast) and a target tick, with `max` or a scale from the data, tone per part, and a generated text alternative that names all values through `formatValue`. | Actuals 60, forecast 104 and target 100 show both parts and the tick at the right places, with the part beyond the target visible; no value depends on colour alone; the accessible name lists every value; it works at 160 px and at full width, light, dark and in forced colours.  |
| 3  | `lc-bar-chart`  | A bar has no reference value. Actuals per month need the plan of the same month as a tick; today that takes a second bar per month.  | An optional `target` per `BarChartItem`, drawn as a tick across the bar (vertical and horizontal), with an optional legend for value and target. The scale includes the targets.  | Twelve months with actuals and plan show twelve bars with twelve ticks; a month without actuals shows its tick alone; the generated label names both values; negative values and targets work; without `target` nothing changes.  |
| 4  | `lc-table`  | A cell cannot show a bar. Lists of variances and results need length and direction at a glance, next to the amount.  | A column type `bar` with value, tone and `formatValue`, one scale per column, optional `diverging` with a common zero line, the amount as text beside the bar.  | Every row of a column shares one scale; with `diverging` negative values run to the left of the zero line and positive ones to the right; the amount stays readable text and is what assistive technology reads; the row stays within 40 px at density `compact`; sorting works on the value. |
| 5  | `lc-gantt-chart`, or new  | It draws per day and has no marker for a date. A contract row needs its term over 18 months with the last day for notice, inside a table row.  | A compact term band on a month scale: start and end of the scale, one term, markers with a label and a tone, a line for today, and a text alternative. Usable in a table cell, with the month scale once in the column head.  | A term that starts before or ends after the scale is shown as running on; the marker „Kündigung bis“ stands at its day and is named in the text alternative; ten rows share one scale and one line for today; the band fits a row of 40 px and works at 200 px width.  |
