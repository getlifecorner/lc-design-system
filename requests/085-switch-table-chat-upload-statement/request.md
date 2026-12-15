# Request 085: switch description, table current row, agent window, chat controls, statement import

- **From:** bundle (finance-intelligence, life-os)
- **Received:** 2026-12-15
- **Gap IDs:** datenlandkarte-prove-2026-12-12 rows 1–2, kosten-prove-2026-12-14 row 1, fragen-2026-12-15 rows 2–9, ST-1…ST-9
- **Referenced files:**
  - /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/035-source-precedence/docs/ux/gaps/datenlandkarte-prove-2026-12-12.md
  - /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/045-actuals-by-supplier/docs/ux/gaps/kosten-prove-2026-12-14.md
  - /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/047-agent/docs/ux/gaps/fragen-2026-12-15.md
  - /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/008-statement-import/docs/ux/gaps/st-statement-import.md
  - Bundle file: /Users/eric/Documents/Projekte/life-cockpit/lc-design-system/tmp/lc-request/bundles/20261215-235909.md
- **Kit version at intake:** 3.60.1

## Requirement (verbatim)

## Item 1 (20261212-145418-91282)

from: 035-source-precedence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/035-source-precedence
date: 2026-12-12 14:54
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/035-source-precedence/docs/ux/gaps/datenlandkarte-prove-2026-12-12.md

rows 1–2 (gap file): ICON_ARROW_UP is missing from the icon constants; lc-switch cannot be described by a text outside it (describedBy)

## Item 2 (20261214-005355-36821)

from: 045-actuals-by-supplier
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/045-actuals-by-supplier
date: 2026-12-14 00:53
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/045-actuals-by-supplier/docs/ux/gaps/kosten-prove-2026-12-14.md

row 1 (kosten-prove-2026-12-14): lc-table has no current row; proposal currentRowKey with idKey, aria-current and a start bar

## Item 3 (20261215-152047-54688)

from: finance-intelligence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence
date: 2026-12-15 15:20
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/047-agent/docs/ux/gaps/fragen-2026-12-15.md

Rows 2–7 (fragen-2026-12-15): lc-app-page asideFill, lc-app-shell [shell-bottom-bar], lc-chat stoppable and #messageFooter, lc-toolbar inset (look request, ADR-0047), lc-drawer [drawer-header-end]; spec 047, agent window

## Item 4 (20261215-224825-42632)

from: finance-intelligence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence
date: 2026-12-15 22:48
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/047-agent/docs/ux/gaps/fragen-2026-12-15.md

Rows 8 and 9 only (rows 2 to 7 are already in the inbox as 20261215-152047-54688): lc-chat send button size input for 44 px touch targets; lc-chat character counter start threshold input and locale digit grouping.

## Item 5 (20261215-235008-80342)

from: life-os
dir: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/008-statement-import
date: 2026-12-15 23:50
file: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/008-statement-import/docs/ux/gaps/st-statement-import.md

ST-1..ST-9 statement import (spec 008): lc-file-upload per-file state, rejection reasons incl. empty file, remove label template, no duplicated accept/size; lc-month-grid; lc-next-step-card primary first when stacked, secondaryDisabled; ListItem busy docs
