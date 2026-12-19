# Request 087: chart axis labels, chat stop mode, aside/drawer/modal padding, aside under a scrolling header, headless file picker, read-only steps

- **From:** bundle (finance-intelligence, life-os, owner follow-up)
- **Received:** 2026-12-19
- **Gap IDs:** ki-prove-2026-12-19 row 1, fragen-2026-12-15 rows 15–19, ST-10, ST-11, 086-s1
- **Referenced files:**
  - /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/ux-finances-flow/docs/ux/concepts/finances-flow.md
  - /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/047-agent/docs/ux/gaps/fragen-2026-12-15.md
  - /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/047-agent/docs/ux/gaps/ki-prove-2026-12-19.md
  - /Users/eric/Documents/Projekte/life-cockpit/lc-design-system/requests/086-markdown-lists-alert-chat-padding/release.md (Open items)
  - Bundle file: /Users/eric/Documents/Projekte/life-cockpit/lc-design-system/tmp/lc-request/bundles/20261219-230041.md
- **Kit version at intake:** 3.62.0

## Requirement (verbatim)

## Item 1 (20261218-083624-086-follow-ups)

from: owner
dir: /Users/eric/Documents/Projekte/life-cockpit/lc-design-system
date: 2026-12-18 08:36

Follow-ups 086-s1 of request 086: the *Five Destinations* story (navigation-bottom-nav--five-destinations) bar overhangs its bordered demo frame by about 14 px at 320 and 360 px (story-only, older than 086); details in requests/086-markdown-lists-alert-chat-padding/release.md Open items.

## Item 2 (20261219-013251-25278)

from: finance-intelligence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence
date: 2026-12-19 01:32
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/047-agent/docs/ux/gaps/ki-prove-2026-12-19.md

Row 1 (ki-prove-2026-12-19): Darstellung — y-axis labels of lc-bar-chart and lc-stacked-bar-chart overflow the chart box inside an lc-card at 1280 px

## Item 3 (20261219-040736-51437)

from: life-os
dir: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/ux-finances-flow
date: 2026-12-19 04:07
file: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/ux-finances-flow/docs/ux/concepts/finances-flow.md

ST-10 and ST-11 from the LifeCorner finances-flow concept (bank-accounts round 6, section 7 'Design system gaps'). Owner decided 2026-12-19: ask the kit for both; the app builds interims until they ship.

ST-10 - Open the file picker from a button on another page without drawing the drop zone. The entry buttons on Today and Finances ('Auszüge wählen') should open the native picker themselves, so a statement import starts with one tap less. Proposal: lc-file-upload with zone="false" (headless: renders no zone and no list, keeps accept/maxSize/maxFiles checks, open(), filesSelected, fileRejected with rejectionLabels), or an lcFilePicker directive on lc-button with the same checks and outputs. Interim in the app: the entry button opens the statements page and its 'Dateien wählen' calls open() there (3 taps instead of 2).

ST-11 - A read-only step indicator for a flow the system advances (Choose, Read, Check, Done). Steps are labels only, exactly one current, done steps marked, no buttons and no activeStepChange, four short labels must fit at 320 px, current step shown by word weight (not colour alone) and aria-current="step". Proposal: lc-stepper readonly (completed steps not clickable), or lc-steps with activeStep. Today lc-stepper is a navigation component (completed steps are buttons, linear), so it is not used. Interim in the app: a text line with the current word in bold.

## Item 4 (20261219-044248-71252)

from: finance-intelligence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence
date: 2026-12-19 04:42
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/047-agent/docs/ux/gaps/fragen-2026-12-15.md

Row 15 (fragen-2026-12-15): lc-chat stop mode independent of isStreaming. The 3.61 stop button stands only while isStreaming, which always draws the typing dots or the cursor, and disabled also disables it, so a run that shows its own working message, and a task with a locked field, cannot be stopped from the input. Proposal: stopActive (default false) turns the send button into the stop button without dots or cursor and keeps it enabled while disabled locks the field.

## Item 5 (20261219-143826-30268)

from: finance-intelligence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/047-agent
date: 2026-12-19 14:38
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/047-agent/docs/ux/gaps/fragen-2026-12-15.md

Rows 16 to 18 only (look requests, ADR-0047): 16 lc-app-page asideFill keeps the aside's block padding (bottom 40 px) and gradient — a property --lc-app-page-aside-padding-block or the last child reaching the bottom edge; 17 lc-drawer head padding fixed at 1rem 1.25rem and the panel gradient — surface 'gradient'|'plain' and --lc-drawer-header-padding-inline; 18 lc-modal sheet body padding 24 px and gradient — bodyPadding and surface. Acceptance criteria are in each row.

## Item 6 (20261219-154722-32954)

from: finance-intelligence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/047-agent
date: 2026-12-19 15:47
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/047-agent/docs/ux/gaps/fragen-2026-12-15.md

Row 19 only (fragen-2026-12-15, look request, ADR-0047): lc-app-page with asideFill under a header that scrolls away (as in the recipe Docked Agent Window DE) - the column should follow the header's visible bottom (directly below it at the top, at 0 once it is gone, always reaching the bottom edge), and the recipe's window head should meet the header's tinted column part in one colour. Measured in finance-intelligence at 1280 and 1440 px on kit 3.62.0.
