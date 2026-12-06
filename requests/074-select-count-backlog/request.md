# Request 074: lc-select multiple count label and all backlog rows

- **From:** bundle (owner)
- **Received:** 2026-11-24
- **Gap IDs:** 073-F1; backlog 054-n2, 072-n1, 072-n2, 072-n3, 072-n4, 072-n5, 073-n1, 073-n2, 073-n3, 073-n4; added 2026-12-06 (finance-intelligence): investitionen-prove-2026-11-28 row 1, app-shell-prove-2026-11-29 rows 1–2, fragen-2026-12-04 rows 1–3, benutzer-2026-12-04 row 1, massnahmen-2026-12-04 row 1, designsprache-2-2026-12-05 rows 1–6; 074-s1 (review S-1, added 2026-12-06)
- **Referenced files:** /Users/eric/Documents/Projekte/life-cockpit/lc-design-system/tmp/lc-request/bundles/20261124-143301.md; /Users/eric/Documents/Projekte/life-cockpit/lc-design-system/requests/073-combobox-stat-trend-select/release.md (Open items); /Users/eric/Documents/Projekte/life-cockpit/lc-design-system/requests/BACKLOG.md; /Users/eric/Documents/Projekte/life-cockpit/lc-design-system/tmp/lc-request/bundles/20261206-111220.md (added 2026-12-06)
- **Kit version at intake:** 3.52.0

## Requirement (verbatim)

# Bundle of 2 collected requirements

Started by the owner on 2026-11-24 14:33: one request and one version for all items. Each item keeps its requester (from:), its directory (dir:) and its date.

## Item 1 (20261124-142700-followups-073)

from: owner
dir: /Users/eric/Documents/Projekte/life-cockpit/lc-design-system
date: 2026-11-24 14:27

Follow-ups 073-F1 of request 073: lc-select multiple shows a hard-coded English "2 selected" (select.component.ts:311) and needs a label input with an English default and German verified; details in requests/073-combobox-stat-trend-select/release.md Open items.

## Item 2 (20261124-143301-backlog-all)

from: owner
dir: /Users/eric/Documents/Projekte/life-cockpit/lc-design-system
date: 2026-11-24

All 10 rows of requests/BACKLOG.md (as of 2026-11-24): 054-n2, 072-n1, 072-n2, 072-n3, 072-n4, 072-n5, 073-n1, 073-n2, 073-n3, 073-n4. Owner decision 2026-11-24: everything in this bundle ships as one version, together with the follow-up 073-F1; the about-8-items bundle limit does not apply, so do not split the bundle or return anything to the inbox. 054-n2 stays in the backlog if WebKit cannot check it here. Details per row in requests/BACKLOG.md.

## Added on 2026-12-06 (owner decision): 6 more collected requirements, verbatim

The owner folded the whole inbox into this request so that everything ships in one release. Source: /Users/eric/Documents/Projekte/life-cockpit/lc-design-system/tmp/lc-request/bundles/20261206-111220.md (the items are numbered 3 to 8 after the two above).

Path notes (checked 2026-12-06 11:12): the worktrees of finance-intelligence specs 031 and 033 are gone; read /Users/eric/Documents/Projekte/usm/finance-intelligence/docs/ux/gaps/benutzer-2026-12-04.md and /Users/eric/Documents/Projekte/usm/finance-intelligence/docs/ux/gaps/fragen-2026-12-04.md in the main checkout instead. The other files are readable at the paths given.


### Item 3 (20261128-013234-60096)

from: finance-intelligence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence
date: 2026-11-28 01:32
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/docs/ux/gaps/investitionen-prove-2026-11-28.md

row 1 (investitionen-prove-2026-11-28): lc-description-list total row with several value lines (Plan and Ist under each other); from finance-intelligence /prove of spec 026

### Item 4 (20261129-035329-83178)

from: finance-intelligence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/027-shell-refresh
date: 2026-11-29 03:53
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/027-shell-refresh/docs/ux/gaps/app-shell-prove-2026-11-29.md

Rows 1–2 (app-shell-prove-2026-11-29, spec 027 /prove, kit 3.52.0): (1) defect: the collapsed lc-sidenav's rail tooltips (::after at left:100%) are clipped by .lc-app-shell__nav (sticky, max-height 100dvh, overflow-y:auto) from 1024 px, so hover and focus on rail items and the brand toggle show no name; (2) function: lc-header decorative logo (alt="" when the title is shown; today [alt]="logoAlt() || title() || 'Logo'" reads the name twice). The file lives in the finance-intelligence worktree .claude/worktrees/027-shell-refresh until spec 027 is merged, then at finance-intelligence/docs/ux/gaps/app-shell-prove-2026-11-29.md.

### Item 5 (20261204-000524-81874)

from: finance-intelligence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/033-questions
date: 2026-12-04 00:05
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/033-questions/docs/ux/gaps/fragen-2026-12-04.md

Rows 1–3 (fragen-2026-12-04, spec 033 „Fragen“, approved 2026-12-04; after the merge the file is docs/ux/gaps/fragen-2026-12-04.md in the main checkout of finance-intelligence): lc-chat on 3.52.0 lacks (1) an optional input maxLength with a counter near the limit, (2) a public method focusInput() to focus the message field from outside, e.g. inside lc-modal or lc-drawer, (3) an optional input sendDisabled that blocks sending while the field stays editable. Functions only, no new look (ADR-0009); without the new inputs nothing changes.

### Item 6 (20261204-104826-67720)

from: finance-intelligence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence
date: 2026-12-04 10:48
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/031-subtree-rights/docs/ux/gaps/benutzer-2026-12-04.md

row 1 (benutzer-2026-12-04): lc-confirm-dialog and lc-modal cannot name the initial focus; a confirmation should start on 'Abbrechen' (initialFocus input, default as today)

### Item 7 (20261204-124311-92206)

from: finance-intelligence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/034-measures-in-forecast
date: 2026-12-04 12:43
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/034-measures-in-forecast/docs/ux/gaps/massnahmen-2026-12-04.md

Row 1: lc-combobox has no required input (lc-input has one): an optional required (default false) that shows the kit's required mark at the label and sets aria-required. A function only, no change of look or defaults (ADR-0009). The file is on the branch feat/034-measures-in-forecast, in the worktree .claude/worktrees/034-measures-in-forecast of finance-intelligence, until spec 034 is merged.

### Item 8 (20261206-000451-60592)

from: finance-intelligence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence
date: 2026-12-06 00:04
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/039-ui-refinement/docs/ux/gaps/designsprache-2-2026-12-05.md

Rows 1–6 (designsprache-2-2026-12-05.md, spec 039 Designsprache 2): row 1 lc-money and formatMoney (function: a whole-unit form without minor units); row 5 lc-description-list (function: a status dot with its word per item, statusTone); row 6 lc-progress-bar and lc-progress-ring (function: a neutral color value for shares that are neither good nor bad); rows 2–4 look requests under ADR-0047: lc-table head without uppercase, lc-card subtitle on the kit type scale instead of 13 px, chart legend aligned to the start instead of centred. The file lives in the worktree of spec 039 until the merge, then at finance-intelligence/docs/ux/gaps/designsprache-2-2026-12-05.md.

### Item 9 (20261206-133627-chat-messages-keyboard-stop), added by the owner on 2026-12-06 13:39 to ship in 3.53.0

from: owner
dir: /Users/eric/Documents/Projekte/life-cockpit/lc-design-system
date: 2026-12-06 13:36

Follow-ups 074-s1 of request 074: lc-chat `.lc-chat__messages` has no keyboard stop when the history overflows (axe scrollable-region-focusable, WCAG 2.1.1, should-fix, pre-existing; the fix changes the default DOM and needs its own spec and design); details in requests/074-select-count-backlog/release.md Open items and review.md S-1.
